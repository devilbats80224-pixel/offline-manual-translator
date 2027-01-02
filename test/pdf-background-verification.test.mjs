import test from 'node:test';import assert from 'node:assert/strict';
import {getPdfDirectPreview,getPdfPreviewOutput,verifyBackgroundPdfPage,reservePdfPreviewForSave,promotePdfPreview} from '../src/pdf-preview-scope.mjs';
const hash='a'.repeat(64);
const canvas=()=>({width:10,height:10,isConnected:false});
const allocate=()=>[canvas(),canvas()];
const fixture=()=>{
 const sections=[{p:1,units:[]},{p:2,units:[]},{p:3,units:[]}],calls=[];let behavior=null,live=true,current=true;
 const doc={fileDigest:hash,sections,export:async(_images,_repairs,p,canvases,options)=>{
  calls.push({page:p,canvases,options});
  return behavior?behavior(p,canvases,options):{direct:!!canvases,blob:null,...(options.nativeOrdinaryAdaptiveCover?{nativeOrdinaryAdaptiveCurrent:()=>live}:{})};
 }};
 const job={doc,sections:sections.map(p=>({lines:['source '+p.p],result:['中文 '+p.p]})),imageSections:[],repairs:[],glossary:'terms'};
 const cover={current:()=>live,rows:[{ordinal:0,source:'source 2',target:'中文 2'}]};
 const report={schema:'current-native-page-completion-v1',edition:hash,page:2,state:'placement-held',groups:[{kind:'row',members:[0],sourceSHA:hash,targetSHA:hash,readingState:'reading-screen-clear',associationState:'verified-current',placementState:'held',state:'placement-held',nextAction:'await-current-placement-proof'}],graphicAcceptance:'unknown',saveVerified:false,automaticPromotion:false};
 let observed=0,began=0;
 const args={current:()=>current,cover,begin:()=>{began++;return true;},observe:x=>{assert.equal(x.current(),true);assert.equal(x.page,2);observed++;return report;}};
 return {job,cover,report,args,calls,setBehavior:f=>{behavior=f;},stop:()=>{current=false;},invalidatePhysical:()=>{live=false;},observed:()=>observed,began:()=>began};
};
test('detached verification does not alter the selected direct cache; exact actual frame observation and closure current after own canvases released',async()=>{
 const f=fixture(),selected=await getPdfDirectPreview(f.job,1,allocate);const out=await verifyBackgroundPdfPage(f.job,2,allocate,f.args);
 assert.equal(out.state,'observed-current-input');assert.equal(f.observed(),1);assert.equal(out.current(),true);
 assert.deepEqual(f.calls.map(x=>x.page),[1,2]);assert.ok(f.calls[1].canvases.every(c=>c.width===0&&c.height===0));
 const cached=await getPdfDirectPreview(f.job,1,allocate);assert.equal(cached.canvases,selected.canvases);assert.ok(cached.canvases.every(c=>c.width===10));assert.equal(f.calls.length,2);
 f.job.sections[1].result[0]='changed';assert.equal(out.current(),false);f.job.sections[1].result[0]='中文 2';assert.equal(out.current(),false);
});
test('explicit user selection cancels and drains a detached incumbent before next native worker; no stale report',async()=>{
 const f=fixture();let backgroundSignal,unblock,start;const entered=new Promise(r=>{start=r;}),gate=new Promise(r=>{unblock=r;});
 f.setBehavior(async(p,canvas,o)=>{if(p===2){backgroundSignal=o.signal;start();await gate;assert.equal(o.signal.aborted,true);}return {direct:true,blob:null,...(o.nativeOrdinaryAdaptiveCover?{nativeOrdinaryAdaptiveCurrent:()=>true}:{})};});
 const old=verifyBackgroundPdfPage(f.job,2,allocate,f.args);await entered;
 assert.equal((await verifyBackgroundPdfPage(f.job,3,allocate,f.args)).state,'busy');assert.equal(f.began(),1);
 const next=getPdfDirectPreview(f.job,1,allocate);await Promise.resolve();assert.equal(backgroundSignal.aborted,true);assert.deepEqual(f.calls.map(x=>x.page),[2]);
 unblock();assert.equal((await old).state,'held');assert.equal(f.observed(),0);assert.ok((await next).pdf.direct);assert.deepEqual(f.calls.map(x=>x.page),[2,1]);
});
test('existing Save reservation only drains cancelled background; actual no Save/export in verifier, same source drift/no private proof held',async()=>{
 const f=fixture();let unblock,start;const entered=new Promise(r=>{start=r;}),gate=new Promise(r=>{unblock=r;});
 f.setBehavior(async(p,c,o)=>{start();await gate;assert.equal(o.signal.aborted,true);return {direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>true};});
 const task=verifyBackgroundPdfPage(f.job,2,allocate,f.args);await entered;
 const r=reservePdfPreviewForSave(f.job,{current:()=>true},()=>true);assert.ok(r);const ready=r.ready();unblock();assert.equal(await ready,true);assert.equal((await task).state,'held');assert.equal(f.observed(),0);r.release();assert.deepEqual(f.calls.map(x=>x.page),[2]);
 const x=fixture();x.setBehavior(async()=>({direct:true,blob:null}));assert.equal((await verifyBackgroundPdfPage(x.job,2,allocate,x.args)).state,'held');assert.equal(x.observed(),0);
 const y=fixture();y.setBehavior(async()=>{y.stop();return {direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>true};});assert.equal((await verifyBackgroundPdfPage(y.job,2,allocate,y.args)).state,'held');assert.equal(y.observed(),0);
});
test('foreign connected or reused canvases, no cover, output blob and forged raw observer never admitted',async()=>{
 const f=fixture(),foreign={width:10,height:10,isConnected:true};
 assert.equal((await verifyBackgroundPdfPage(f.job,2,()=>[foreign,canvas()],f.args)).state,'held');assert.equal(foreign.width,10);assert.equal(f.calls.length,0);
 const pair=allocate();assert.equal((await verifyBackgroundPdfPage(f.job,2,()=>pair,f.args)).state,'observed-current-input');pair[0].width=10;pair[1].width=10;assert.equal((await verifyBackgroundPdfPage(f.job,2,()=>pair,f.args)).state,'held');assert.equal(pair[0].width,10);
 const x=fixture();assert.equal((await verifyBackgroundPdfPage(x.job,2,allocate,{...x.args,cover:null})).state,'held');assert.equal(x.calls.length,0);
 x.setBehavior(async()=>({direct:true,blob:{},nativeOrdinaryAdaptiveCurrent:()=>true}));assert.equal((await verifyBackgroundPdfPage(x.job,2,allocate,x.args)).state,'held');
 const y=fixture();assert.equal((await verifyBackgroundPdfPage(y.job,2,allocate,{...y.args,observe:()=>({...y.report,raw:'private'})})).state,'held');
});

test('complete current native observation retains all actual closed owner statuses without arbitrary group, member or byte quota',async()=>{
 const f=fixture(),row=f.report.groups[0],report={...f.report,groups:Array.from({length:1501},(_,i)=>({...row,kind:i===0?'whole':'row',members:i===0?Array.from({length:25},(_,j)=>j):[24+i]}))};
 assert.ok(JSON.stringify(report).length>512000);const out=await verifyBackgroundPdfPage(f.job,2,allocate,{...f.args,observe:()=>report});assert.equal(out.state,'observed-current-input');assert.equal(out.report.groups.length,1501);assert.equal(out.report.groups[0].members.length,25);assert.equal(out.current(),true);assert.equal(out.report.saveVerified,false);
 const g=fixture(),bad={...report,groups:[{...row,members:[1,1]},...report.groups.slice(1)]};assert.equal((await verifyBackgroundPdfPage(g.job,2,allocate,{...g.args,observe:()=>bad})).state,'held');
});
