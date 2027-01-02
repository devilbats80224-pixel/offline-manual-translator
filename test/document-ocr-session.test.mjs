import test from 'node:test';
import assert from 'node:assert/strict';
import * as image from '../src/image-prefetch.mjs';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const need=()=>{assert.equal(typeof image.createDocumentOCRSession,'function');return image.createDocumentOCRSession;};

test('single same-document lane reuses one worker across all source pages; every region and mode are submitted in order',async()=>{
 const session=need();let opens=0,closes=0;const hits=[];
 for(const [last,regionCount] of [[10,29],[13,39]]){
  const owner=session(async()=>{opens++;return {recognize:async(c,mode)=>{hits.push([last,c,mode]);return c;},close:()=>{closes++;}};});
  const seen=[];let sent=0;
  try{
   await image.scanImageGroups(async(first,end,deliver,stop,lane)=>{
    for(let i=first;i<=end;i++){
     const count=i===last?regionCount-sent:2;
     for(let n=0;n<count;n++)await owner.recognize(lane,++sent,n%2?7:11);
     deliver(i,{labels:[]});
    }
   },{first:1,last,lanes:1,shouldStop:()=>false,emit:i=>seen.push(i)});
  }finally{owner.close();}
  assert.deepEqual(seen,Array.from({length:last},(_,i)=>i+1)); assert.equal(sent,regionCount);
 }
 assert.equal(opens,2);assert.equal(closes,2);
 for(const [pages,regions] of [[10,29],[13,39]]){
  const calls=hits.filter(x=>x[0]===pages);
  assert.deepEqual(calls.map(c=>c[1]),Array.from({length:regions},(_,i)=>i+1));
  assert.ok(calls.every(c=>[7,11].includes(c[2])));
 }
});

test('two admitted lanes stay separate, balance available source work and close only the acquired workers',async()=>{
 const opens=[],stops=[],visited=[],emitted=[];
 const owner=need()(async lane=>{opens.push(lane);return {recognize:async x=>[lane,x],close:()=>stops.push(lane)};});
 try{
  await image.scanImageGroups(async(first,last,deliver,stop,lane)=>{
   for(let page=first;page<=last;page++){visited.push(await owner.recognize(lane,page,7));deliver(page,{});}
  },{first:1,last:13,lanes:2,shouldStop:()=>false,emit:i=>emitted.push(i)});
 }finally{owner.close();}
 const pages=Array.from({length:13},(_,i)=>i+1);
 assert.deepEqual(emitted,pages);
 assert.deepEqual(visited.map(x=>x[1]).sort((a,b)=>a-b),pages,'every source page gets exactly one recognition');
 assert.deepEqual(opens.sort(),[0,1]);assert.deepEqual(stops.sort(),[0,1]);
 assert.notEqual(visited.find(x=>x[1]===1)[0],visited.find(x=>x[1]===2)[0]);
 const counts=[0,1].map(lane=>visited.filter(([l])=>l===lane).length);
 assert.ok(counts.every(n=>n>0));assert.ok(Math.abs(counts[0]-counts[1])<=1,'equal-cost pages remain balanced across the actual source set');
});

test('a slow first page does not idle the other OCR lane or permit unordered publication',async()=>{
 const gate=deferred(),started=[],emitted=[];
 const work=image.scanImageGroups(async(first,last,deliver,stop,lane)=>{
  assert.equal(first,last,'each available lane claims exactly one source page');
  started.push([lane,first]);if(first===1)await gate.promise;
  deliver(first,{page:first});
 },{first:1,last:9,lanes:2,shouldStop:()=>false,emit:(page,data)=>{assert.equal(data.page,page);emitted.push(page);}});
 try{
  await flush();
  const slow=started.find(([,page])=>page===1);assert.ok(slow);
  const fast=started.find(([,page])=>page===2);assert.ok(fast);assert.notEqual(slow[0],fast[0]);
  assert.deepEqual(started.filter(([lane])=>lane===fast[0]).map(([,page])=>page),[2,3,4,5,6,7,8,9],'healthy lane continues through every available page while the earlier lane is genuinely occupied');
  assert.equal(started.some(([,page])=>page===9),true,'no arbitrary band boundary strands a healthy lane');
  assert.deepEqual(emitted,[],'no later page is published before its predecessor finishes');
 }finally{gate.resolve();await work;}
 assert.deepEqual(started.map(([,page])=>page).sort((a,b)=>a-b),Array.from({length:9},(_,i)=>i+1));
 assert.deepEqual(emitted,Array.from({length:9},(_,i)=>i+1));
});

test('user cancellation rejects a pending recognition and closes its acquired worker exactly once',async()=>{
 const controller=new AbortController(),waiting=deferred();let calls=0,closed=0;
 const owner=need()(async()=>({recognize:()=>{calls++;return waiting.promise;},close:()=>{closed++;}}),controller.signal);
 const active=owner.recognize(0,1,11);
 await flush();assert.equal(calls,1);
 controller.abort();await assert.rejects(active,{name:'AbortError'});
 owner.close();assert.equal(closed,1);
 waiting.resolve('stale');await flush();
 await assert.rejects(owner.recognize(0,2,11),{name:'AbortError'});
 assert.equal(calls,1);
});

test('closing stale boot unblocks prefetch and disposes an OCR handle only if it later arrives',async()=>{
 const creating=deferred();let calls=0,closed=0;
 const pre=image.prefetchImagePages(async(_emit,signal)=>{
  const owner=need()(()=>creating.promise,signal);
  try{await owner.recognize(0,1,11);}finally{owner.close();}
 });
 await flush();await pre.close();assert.equal(await pre.take(1),null);assert.equal(closed,0);
 creating.resolve({recognize:()=>{calls++;},close:()=>{closed++;}});
 await flush();assert.equal(closed,1);assert.equal(calls,0);
});

test('rejecting one worker closes it and cannot submit later bands with a poisoned handle',async()=>{
 let opens=0,closes=0,calls=0;
 const owner=need()(async()=>{opens++;return {recognize:()=>{calls++;throw Error('engine rejected');},close:()=>{closes++;}};});
 await assert.rejects(owner.recognize(0,1,11),/engine rejected/);
 await assert.rejects(owner.recognize(0,2,7),{name:'AbortError'});
 owner.close();assert.deepEqual([opens,closes,calls],[1,1,1]);
});

test('ordinary exact crop results reuse only identical pixels and mode, clone rows, and never replace confirmation or other sessions',async()=>{
 const source=new Uint8ClampedArray(8*8*4).fill(255);
 const c=()=>({width:8,height:8,getContext(){return {getImageData:()=>({data:source.slice()})};}});
 let calls=0;
 const open=async()=>({recognize:async()=>{calls++;return [{text:'LABEL',confidence:95,bbox:{x0:1,y0:1,x1:4,y1:4}}];},close(){}});
 const owner=need()(open);
 const first=await owner.recognize(0,c(),11,true);first[0].text='changed';
 assert.equal((await owner.recognize(1,c(),undefined,true))[0].text,'LABEL');
 assert.equal(calls,1);assert.equal(owner.cropReuseHits(),1);
 source[5]=0;await owner.recognize(1,c(),11,true);assert.equal(calls,2);
 source[5]=255;await owner.recognize(0,c(),7,true);assert.equal(calls,3);
 await owner.recognize(0,c(),11,false);assert.equal(calls,4);
 owner.close();
 const other=need()(open);await other.recognize(0,c(),11,true);assert.equal(calls,5);other.close();
});
test('changed crop during inference, empty or oversized result cannot seed a later recognition',async()=>{
 const source=new Uint8ClampedArray(8*8*4).fill(255);
 const c={width:8,height:8,getContext(){return {getImageData:()=>({data:source.slice()})};}};
 let calls=0;const owner=need()(async()=>({recognize:async()=>{calls++;if(calls===1)source[9]=0;return calls===2?[]:[{text:'LABEL'}];},close(){}}));
 await owner.recognize(0,c,11,true);source[9]=255;
 await owner.recognize(0,c,11,true);
 await owner.recognize(0,c,11,true);assert.equal(calls,3);
 await owner.recognize(0,c,11,true);assert.equal(calls,3);
 const big={width:1000,height:1000,getContext(){assert.fail('oversized pixel read');}};
 await owner.recognize(0,big,11,true);assert.equal(calls,4);owner.close();
});

test('actual illustrated render prewarms same admitted lazy lane; recognition follows render and same boot only',async()=>{
 const boot=deferred(),render=deferred(),events=[];let opened=0,closed=0;
 const owner=need()(async lane=>{opened++;events.push(['open',lane]);return boot.promise;});const boots=[];
 const work=(async()=>{
  assert.equal(owner.prepare(0,()=>{boots.push('start');return ok=>boots.push(ok);}),true);assert.equal(owner.prepare(0,()=>assert.fail('duplicate boot timing')),true);
  events.push(['render-start']);
  await render.promise;events.push(['render-end']);
  return owner.recognize(0,'unchanged-source-image',11);
 })();
 await flush();assert.deepEqual(events,[['render-start'],['open',0]]);
 assert.equal(opened,1);assert.equal(owner.prepare(-1),false);assert.equal(owner.prepare(0.5),false);
 boot.resolve({recognize:async(c,mode)=>{events.push(['recognize',c,mode]);return [{text:'same'}];},close:()=>closed++});
 await flush();assert.equal(events.length,2);assert.deepEqual(boots,['start',true]);
 render.resolve();assert.deepEqual(await work,[{text:'same'}]);
 assert.deepEqual(events,[['render-start'],['open',0],['render-end'],['recognize','unchanged-source-image',11]]);
 owner.close();assert.equal(closed,1);assert.equal(owner.prepare(0),false);
});
test('prewarm remains lazy per lane and abort/failure cannot leak or reopen a worker',async()=>{
 const a=deferred(),controller=new AbortController();let opens=0,closed=0,recognizes=0;
 const owner=need()(async()=>{opens++;return a.promise;},controller.signal);
 await flush();assert.equal(opens,0);
 assert.equal(owner.prepare(1),true);await flush();assert.equal(opens,1);
 controller.abort();await assert.rejects(owner.recognize(1,'x',7),{name:'AbortError'});
 a.resolve({recognize:()=>recognizes++,close:()=>closed++});await flush();
 assert.deepEqual([opens,closed,recognizes],[1,1,0]);
 const bad=need()(async()=>{opens++;throw Error('boot failed');});
 assert.equal(bad.prepare(0),true);await flush();assert.equal(bad.prepare(0),true);
 await assert.rejects(bad.recognize(0,'x',11),/boot failed/);
 await assert.rejects(bad.recognize(0,'x',11),{name:'AbortError'});
 assert.equal(opens,2);bad.close();
});
test('current production illustrated source render starts the same session warm path before whole-image recognition, skipped pages never warm',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const lo=app.indexOf("   if(stage==='render'){renderFinish"),hi=app.indexOf("\n   if(stage==='whole-image')",lo);assert.ok(lo>0&&hi>lo);
 const line=app.slice(lo,hi),loaded=[];
 const run=new Function('stage','page','lane','ocr','timing','renderFinish',line);
 for(const stage of ['page-open','ready','crop-render','whole-image','render'])run(stage,1,0,{prepare:(n,onBoot)=>{loaded.push(n);onBoot();}},{begin:(_p,k)=>{loaded.push(k);return ()=>{};}},null);
 assert.deepEqual(loaded,['render',0,'workerBoot']);
 const start=layout.indexOf('async function scanIllustrationRange'),skip=layout.indexOf('if(!illustratedPages.includes(index))',start),render=layout.indexOf("observe?.('render',index",skip),actual=layout.indexOf('await sourceRenderTask.promise',render),whole=layout.indexOf("observe?.('whole-image',index",actual),recognize=layout.indexOf('return recognize(canvas)',whole);
 assert.ok(start<skip&&skip<render&&render<actual&&actual<whole&&whole<recognize);
});

test('failed original OCR boot remains typed through prefetch, without reopening the failed source; independent source stays healthy',async()=>{
 const {readOCRFailure}=await import('../src/ocr-first-failure.mjs');let opens=0,healthy=0;
 const failed=image.prefetchImagePages(async(emit,signal)=>{
  const owner=need()(async()=>{opens++;throw Error('private source message');},signal);
  try{owner.prepare(0);await owner.recognize(0,1,11,false,1);emit(1,{});}finally{owner.close();}
 });
 const other=image.prefetchImagePages(async(emit,signal)=>{
  const owner=need()(async()=>({recognize:()=>{healthy++;return []},close(){}}),signal);
  try{await owner.recognize(0,2,11,false,2);emit(2,{labels:[]});}finally{owner.close();}
 });
 assert.equal(await failed.take(1),null);
 assert.deepEqual(readOCRFailure(failed.failure()),{stage:'worker-initialize',kind:'error',page:1});
 assert.equal(JSON.stringify(readOCRFailure(failed.failure())).includes('private source'),false);
 await failed.close();assert.equal(opens,1);
 assert.deepEqual(await other.take(2),{labels:[]});await other.close();assert.equal(healthy,1);
});
