import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {captureOrdinaryAdaptiveSourceBytes} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
// Controlled semantic seam only: actual private native extraction owner and
// actual group admission code; synthetic two-member raw source. No physical
// renderer or carrier is simulated as accepted.
const sourceCode=readFileSync(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8');
const runtime=readFileSync(new URL('../src/native-paragraph-physical-runtime.mjs',import.meta.url),'utf8');
const bodyOf=(s,start,end)=>{const a=s.indexOf(start),b=s.indexOf(end,a);assert.ok(a>=0&&b>a);return s.slice(a,b).replace(/^export /,'');};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const hash=async b=>createHash('sha256').update(b).digest('hex');
function fixture(){
 const bytes=new Uint8Array(20);bytes.set([37,80,68,70,45]);const edition=createHash('sha256').update(bytes).digest('hex');
 const run=(str,y)=>({str,dir:'ltr',transform:[10,0,0,10,12,y],width:str.length*5,height:10,hasEOL:true,fontName:'synthetic-font'});
 const items=[run('Invented first line',98),run('and second line.',82),run('Next complete member.',55),run('Unrelated row.',25)],raw={items};
 const boxes=items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false}));
 const unit=b=>({text:b.map(x=>x.text).join(' '),orig:b.map(x=>x.text).join(' '),boxes:b,tr:null});
 const section={p:1,view:{width:240,height:120,rotation:0,viewBox:[0,0,240,120],transform:[1,0,0,-1,0,120]},units:[unit(boxes.slice(0,2)),unit([boxes[2]]),unit([boxes[3]])]},sections=[section];
 recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},token=Object.freeze({}),source=section.units.slice(0,2).map(u=>u.orig).join(' '),target='虛構完整中文段落，保留兩個原始成員。',ordinals=Object.freeze([0,1]);
 let alive=true;const approval=Object.freeze({role:'reviewed-native-paragraph-v1',page:1,ordinals,source,target,sourceSHA:sha(source),targetSHA:sha(target),current:()=>alive,sourceOnly:true,paintAuthority:false});
 return {doc,section,bytes,token,approval,raw,revoke:()=>{alive=false;}};
}
function adapter(f,onPhysical){
 const fn=bodyOf(sourceCode,'export async function prepareReviewedNativeParagraphAdaptiveSource','const validBoxInPage');
 const deps={captureOrdinaryAdaptiveSourceBytes,readReviewedNativeParagraphAdaptiveOwner:(token,doc)=>token===f.token&&doc===f.doc?f.approval:null,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner,sha,box,overlap,same,hash,validBoxInPage:(q,v)=>valid(q)&&inside(q,v),prepareAdaptiveSourcePhysical:onPhysical};
 return new Function(...Object.keys(deps),fn+'\nreturn prepareReviewedNativeParagraphAdaptiveSource;')(...Object.values(deps));
}
test('group source adapter routes verified union into the same physical tail, exact whole target, no member tr',async()=>{
 const f=fixture();let calls=0,saved;
 const run=adapter(f,async p=>{calls++;saved=p;assert.equal(p.live(),true);return {sourceOnly:true,paintAuthority:false};});
 const value=await run({token:f.token,doc:f.doc,section:f.section,source:f.bytes,open(){throw Error('not a real render');},OPS:{},current:()=>true});
 assert.deepEqual(value,{sourceOnly:true,paintAuthority:false});assert.equal(calls,1);
 assert.deepEqual(saved.selectedRows.map(r=>r.ordinal),[0,1]);assert.deepEqual(saved.selectedRows.flatMap(r=>r.owner.indices),[0,1,2]);assert.equal(saved.sourceScopes.length,3);assert.equal(saved.target,f.approval.target);assert.equal(saved.styleSource,f.approval.source);assert.equal(saved.ownerRole,'reviewed-native-paragraph-v1');assert.ok(f.section.units.every(u=>u.tr===null));
 f.section.units[1].tr='獨立譯文';assert.equal(saved.live(),false);f.section.units[1].tr=null;assert.equal(saved.live(),false);
});
test('foreign token, missing owner, raw/geometry/source drift and overlap never dispatch physical tail',async()=>{
 const args=f=>({token:f.token,doc:f.doc,section:f.section,source:f.bytes,OPS:{},open(){throw Error('unexpected render');},current:()=>true});
 let calls=0;
 for(const mut of [
  f=>({...args(f),token:{}}),
  f=>{f.section.units[1].tr='獨立中文';return args(f);},
  f=>{f.section.units[1].boxes[0].y=f.section.units[0].boxes[0].y;return args(f);},
  f=>{f.raw.items[1].fontName='foreign';return args(f);},
  f=>({...args(f),current:()=>{f.bytes[0]=0;return true;}}),
  f=>{f.revoke();return args(f);}
 ]){const f=fixture(),run=adapter(f,()=>{calls++;return null;});assert.equal(await run(mut(f)),null);}
 assert.equal(calls,0);
});
test('physical owner selector requires actual private committed role, source/target and contiguous exact members',()=>{
 const f=fixture(),reading={source:f.approval.source,text:f.approval.target,members:[{page:1,ordinal:0},{page:1,ordinal:1}],group:{role:'native-continued-paragraph',sourceProvenance:'native-item-bound'}};
 const map=new WeakMap([[f.token,{doc:f.doc,reading}]]);let alive=true,role='reviewed-native-paragraph-v1';
 const fn=bodyOf(runtime,'export function readReviewedNativeParagraphAdaptiveOwner','const candidates=new WeakMap()');
 const deps={owned:map,nativeParagraphPhysicalReadingCurrent:t=>map.has(t)&&alive,currentApprovedCommittedParagraphReading:()=>({priorReviewedParagraphRole:role,source:reading.source,text:reading.text,ordinals:[0,1],current:()=>alive}),reviewedNativeCompleteGroupTarget:()=>null,exact:same,boundedSourceSHA256:sha};
 const read=new Function(...Object.keys(deps),fn+'\nreturn readReviewedNativeParagraphAdaptiveOwner;')(...Object.values(deps));
 const owner=read(f.token,f.doc);assert.ok(owner?.current());assert.equal(owner.target,f.approval.target);assert.equal(read({},f.doc),null);assert.equal(read(f.token,{}),null);
 role=null;assert.equal(read(f.token,f.doc),null);role='reviewed-native-paragraph-v1';reading.members[1].ordinal=0;assert.equal(read(f.token,f.doc),null);reading.members[1].ordinal=1;
 alive=false;assert.equal(owner.current(),false);alive=true;assert.equal(owner.current(),false);
});

test('whole-group terminal observation is separate from ordinary row evidence, exact genuine scope and frame',()=>{
 const carrier=readFileSync(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 const a=carrier.indexOf('export function bindAdaptiveGroupPlacementObservation'),b=carrier.indexOf('// Actual Save host must reopen',a);assert.ok(a>=0&&b>a);
 const code=carrier.slice(a,b).replace(/export function/g,'function');
 const gp=new WeakMap(),op=new WeakMap(),frames=new WeakMap(),records=new WeakMap(),edition='a'.repeat(64),before={},after={};let frameLive=true,scopeLive=true;
 const record={composedSurfaces:new Set(['mobile'])},candidate={binding:{sourceSha:edition,pageNumber:1}},group=Object.freeze({role:'reviewed-native-paragraph-v1',members:Object.freeze([0,1]),sourceSHA:'b'.repeat(64),targetSHA:'c'.repeat(64),previewOnly:true,saveVerified:false});
 const proof={current:()=>frameLive,scopeCurrent:()=>scopeLive},terminal={current:()=>frameLive},source={};
 records.set(candidate,record);gp.set(proof,{before,after,source,record,candidate,surface:'mobile',group});op.set(terminal,{before,after,source,record,candidate,surface:'mobile'});
 const bind=new Function('adaptiveGroupPlacementProofs','adaptivePlacementProofs','adaptiveGroupPlacementFrames','currentRecord','hash',code+'\nreturn {bindAdaptiveGroupPlacementObservation,readAdaptiveGroupPlacementObservation};')(gp,op,frames,c=>records.get(c),x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x));
 const args={before,after,edition,page:1,proofs:[proof],terminal};
 assert.equal(bind.bindAdaptiveGroupPlacementObservation({...args,proofs:[{}]}),false);
 assert.equal(bind.bindAdaptiveGroupPlacementObservation({...args,terminal:{}}),false);
 assert.equal(bind.bindAdaptiveGroupPlacementObservation({...args,proofs:[proof,proof]}),false);
 assert.equal(bind.bindAdaptiveGroupPlacementObservation({...args,after:{}}),false);
 assert.equal(bind.bindAdaptiveGroupPlacementObservation(args),true);
 const read=()=>bind.readAdaptiveGroupPlacementObservation({before,after,edition,page:1});assert.deepEqual(read()?.groups,[group]);assert.equal(read().schema,'adaptive-reviewed-paragraph-preview-placement-v1');
 assert.equal(bind.readAdaptiveGroupPlacementObservation({before,after,edition,page:2}),null);
 scopeLive=false;assert.equal(read(),null);scopeLive=true;assert.equal(read(),null);
 assert.equal(bind.bindAdaptiveGroupPlacementObservation(args),false);
});

test('mixed final group frame preserves genuine ordinary owner region observation without falsely completing foreign scope',()=>{
 const carrier=readFileSync(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 const a=carrier.indexOf('export function bindAdaptivePlacementObservation'),b=carrier.indexOf('// Only a genuine completed whole-group',a);assert.ok(a>=0&&b>a);
 const code=carrier.slice(a,b).replace(/export function/g,'function');
 const gp=new WeakMap(),op=new WeakMap(),frames=new WeakMap(),records=new WeakMap(),edition='a'.repeat(64),before={},after={};let scopeLive=true,frameLive=true;
 const record={composedSurfaces:new Set(['mobile'])},candidate={binding:{sourceSha:edition,pageNumber:1}},row=Object.freeze({ordinal:3});
 const proof={current:()=>false,scopeCurrent:()=>scopeLive},terminal={current:()=>frameLive},source={};
 records.set(candidate,record);op.set(proof,{before,after,source,record,candidate,surface:'mobile',row});gp.set(terminal,{before,after,source,record,candidate,surface:'mobile'});
 const run=new Function('adaptivePlacementProofs','adaptiveGroupPlacementProofs','adaptivePlacementFrames','currentRecord','hash',code+'\nreturn {bindAdaptivePlacementObservation,readAdaptivePlacementObservation};')(op,gp,frames,c=>records.get(c),x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x));
 const args={before,after,edition,page:1,proofs:[proof]};
 assert.equal(run.bindAdaptivePlacementObservation(args),false,'old last ordinary whole-frame guard correctly red after group commit');
 assert.equal(run.bindAdaptivePlacementObservation({...args,terminal:{}}),false);
 assert.equal(run.bindAdaptivePlacementObservation({...args,terminal}),true);
 const read=()=>run.readAdaptivePlacementObservation({before,after,edition,page:1});assert.deepEqual(read()?.rows,[row]);
 frameLive=false;assert.equal(read(),null);frameLive=true;assert.equal(read(),null);
});

test('actual cover emits closed first native group admission stage, without granting an unapproved member',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const ordinaryAdaptivePreviewCovers='),b=app.indexOf('function prepareReviewedDamagedExportCover',a);assert.ok(a>=0&&b>a);
 const section={units:[{orig:'Invented source one',text:'Invented source one',tr:null},{orig:'Invented source two',text:'Invented source two',tr:null}]},body={lines:section.units.map(u=>u.text),result:section.units.map(u=>u.text),unresolved:[true,true]},doc={sections:[section],fileDigest:'a'.repeat(64),prepareOrdinaryAdaptiveParagraphPreview(){},prepareReviewedNativeParagraphAdaptivePreview(){}},j={doc,sections:[body]};
 const reading={group:{role:'native-continued-paragraph'},reviewedWholeParagraph:true,members:[{page:1,ordinal:0},{page:1,ordinal:1}]},records=new WeakMap([[body,[reading]]]),owner={page:1,ordinals:[0,1],source:'Invented source one Invented source two',target:'虛構中文',current:()=>true};
 const deps={readPublicPrimaryBodyReading:()=>null,termsFor:()=>new Map(),captureScopedLexicalInputCurrent:()=>()=>true,captureScopedLexicalResultCurrent:()=>()=>true,defaultTerms:()=>'',activeGlossary:()=>'',verifiedPublicSource:()=>true,maintenanceRenderingContext:()=>({}),chamberScopeFor:()=>null,documentMaintenanceFor:()=>null,__LITE__:false,nativeParagraphReadings:records,bindNativeParagraphPhysicalReading:()=>({}),readReviewedNativeParagraphAdaptiveOwner:()=>owner,resolvePublisherResidueToolCommittedTarget:()=>null};
 const make=over=>{const x={...deps,...over};return new Function(...Object.keys(x),app.slice(a,b)+'return prepareOrdinaryAdaptivePreviewCover;')(...Object.values(x));};
 const run=over=>{const trace=[],cover=make(over)(j,1,'normal',phase=>trace.push(phase));return {trace,cover};};
 const good=run();assert.ok(good.cover?.current());assert.deepEqual(good.trace,['adaptive-cover-group-records-current','adaptive-cover-group-selected']);
 const held=run({bindNativeParagraphPhysicalReading:()=>null});assert.equal(held.cover,null);assert.deepEqual(held.trace,['adaptive-cover-group-records-current','adaptive-cover-group-commit-held','adaptive-cover-no-owner-held']);
 const badRole=run({readReviewedNativeParagraphAdaptiveOwner:()=>null});assert.equal(badRole.cover,null);assert.deepEqual(badRole.trace,['adaptive-cover-group-records-current','adaptive-cover-group-approved-role-held','adaptive-cover-no-owner-held']);
 const competing=run({readPublicPrimaryBodyReading:()=>({primaryOnly:false})});assert.equal(competing.cover,null);assert.deepEqual(competing.trace,['adaptive-cover-group-records-current','adaptive-cover-group-competing-owner-held','adaptive-cover-no-owner-held']);
});
