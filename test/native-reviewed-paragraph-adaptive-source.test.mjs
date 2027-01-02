import {ordinarySourceStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {captureNativeOwnedOrdinaryLineMemberships} from '../src/native-item-ownership.mjs';
import {currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {captureCurrentLocalMultilineReadings} from '../src/pdf-local-multiline-preview.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {captureOrdinaryAdaptiveSourceBytes} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from '../src/native-run-in-celsius-source.mjs';
import {captureOrdinaryDraftNativeOwner,captureOrdinarySingleLineDraftNativeOwner,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation} from '../src/ordinary-native-draft-owner.mjs';
import {findScopedCorrection,isReviewedCorrection,fileCorrectionScope} from '../src/translation-memory.mjs';
import {matchesBundledApprovedCompleteNativeProse} from '../src/reviewed-pair-bundled.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from '../src/pdf-native-atomic-removal-proof.mjs';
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
 const helper=carrier.indexOf('function bindAdaptiveBodyArtifactInput('),a=carrier.indexOf('export function bindAdaptiveGroupPlacementObservation'),b=carrier.indexOf('// Transfer an already independently proved current adaptive owner',a),helperEnd=carrier.indexOf('export function bindAdaptivePlacementObservation',helper);assert.ok(helper>=0&&helperEnd>helper&&a>=helperEnd&&b>a);
 const code=carrier.slice(helper,helperEnd)+carrier.slice(a,b).replace(/export function/g,'function');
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
 const helper=carrier.indexOf('function bindAdaptiveBodyArtifactInput('),a=carrier.indexOf('export function bindAdaptivePlacementObservation'),b=carrier.indexOf('// Only a genuine completed whole-group',a);assert.ok(helper>=0&&a>helper&&b>a);
 const code=carrier.slice(helper,a)+carrier.slice(a,b).replace(/export function/g,'function');
 const gp=new WeakMap(),op=new WeakMap(),frames=new WeakMap(),records=new WeakMap(),edition='a'.repeat(64),before={width:4,height:4},after={width:4,height:4};let scopeLive=true,frameLive=true;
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
 const deps={ordinarySourceStage,currentOrdinaryCompleteSupplementGroups,fullSopOffline:false,currentApprovedCommittedParagraphReading,captureOrdinarySingleLineDraftNativeOwner,captureCurrentLocalMultilineReadings,readPublicPrimaryBodyReading:()=>null,termsFor:()=>new Map(),captureScopedLexicalInputCurrent:()=>()=>true,captureScopedLexicalResultCurrent:()=>()=>true,defaultTerms:()=>'',activeGlossary:()=>'',verifiedPublicSource:()=>true,maintenanceRenderingContext:()=>({}),chamberScopeFor:()=>null,documentMaintenanceFor:()=>null,__LITE__:false,nativeParagraphReadings:records,bindNativeParagraphPhysicalReading:()=>({}),readReviewedNativeParagraphAdaptiveOwner:()=>owner,resolvePublisherResidueToolCommittedTarget:()=>null,matchesBundledApprovedCompleteNativeProse,readNativeRunInCelsiusPhysicalGroup,captureOrdinaryDraftNativeOwner,captureNativeOwnedOrdinaryLineMemberships,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation,coverageRevision:()=>['same-current-terms'],memoryScopeFor:()=> 'fab',fileCorrectionScope,scopeFor:()=> 'fab',reviewedMemoryOverride:()=>false,sourceConflictFor:()=>false,findScopedCorrection,isReviewedCorrection,corrections:[]};
 const make=over=>{const x={...deps,...over};return new Function(...Object.keys(x),app.slice(a,b)+'return prepareOrdinaryAdaptivePreviewCover;')(...Object.values(x));};
 const run=over=>{const trace=[],cover=make(over)(j,1,'normal',phase=>trace.push(phase));return {trace,cover};};
 const good=run();assert.ok(good.cover?.current());assert.deepEqual(good.trace,['adaptive-cover-group-records-current','adaptive-cover-group-selected']);
 const held=run({bindNativeParagraphPhysicalReading:()=>null});assert.equal(held.cover,null);assert.deepEqual(held.trace,['adaptive-cover-group-records-current','adaptive-cover-group-commit-held','adaptive-cover-no-owner-held']);
 const badRole=run({readReviewedNativeParagraphAdaptiveOwner:()=>null});assert.equal(badRole.cover,null);assert.deepEqual(badRole.trace,['adaptive-cover-group-records-current','adaptive-cover-group-approved-role-held','adaptive-cover-no-owner-held']);
 const competing=run({readPublicPrimaryBodyReading:()=>({primaryOnly:false})});assert.equal(competing.cover,null);assert.deepEqual(competing.trace,['adaptive-cover-group-records-current','adaptive-cover-group-competing-owner-held','adaptive-cover-no-owner-held']);
});

test('true fill geometry excludes stroke miter padding; exact default-black selected underline remains source-only',()=>{
 const OPS={save:1,restore:2,transform:3,setLineWidth:4,setMiterLimit:5,constructPath:6,fill:7,eoFill:8,stroke:9,beginText:10,showText:11,endText:12,setFillRGBColor:13,setFillGray:14,setFillColorSpace:15,setGState:16};
 const rect=[0,10,17.4,1,30,17.4,1,30,18,1,10,18,4],bounds=[10,17.4,30,18],args=[OPS.fill,[rect],bounds],list={fnArray:[OPS.beginText,OPS.showText,OPS.endText,OPS.constructPath],argsArray:[[],[[{unicode:'Synthetic'}]],[],args]},raw={items:[]},view=[0,0,100,100],trace={out:[{i:1,text:'Synthetic',eligible:true,bounds:[10,17.36,30,30.56]}]};
 const old=atomicSourceProtectedGeometry(raw,new Set(),list,view,OPS),actual=atomicSourceProtectedGeometry(raw,new Set(),list,view,OPS,{fillGeometry:true});
 assert.deepEqual(old,[[-1,6.399999999999999,41,29]]);assert.deepEqual(actual,[[9,16.4,31,19]]);
 const proof=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:[1],view});assert.equal(proof.length,1);assert.equal(proof[0].sourceSpanSHA,sha('Synthetic'));assert.equal(proof[0].paintAuthority,false);
 assert.deepEqual(proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:[0],view}),[]);
 assert.deepEqual(proveAtomicSelectedUnderlineMarks({list:{...list,argsArray:[[],[[{unicode:'Other'}]],[],args]},OPS,trace,selectedShows:[1],view}),[]);
 const stroke={...list,argsArray:[[],[[{unicode:'Synthetic'}]],[],[OPS.stroke,[rect],bounds]]};assert.deepEqual(atomicSourceProtectedGeometry(raw,new Set(),stroke,view,OPS,{fillGeometry:true}),old);assert.deepEqual(proveAtomicSelectedUnderlineMarks({list:stroke,OPS,trace,selectedShows:[1],view}),[]);
 const color={fnArray:[OPS.setFillRGBColor,...list.fnArray],argsArray:[['#ff0000'],...list.argsArray]},otherTrace={out:[{...trace.out[0],i:2}]};assert.deepEqual(proveAtomicSelectedUnderlineMarks({list:color,OPS,trace:otherTrace,selectedShows:[2],view}),[]);
});

test('owner-bound underline changes only the one raw fill terminal and exact independent vector transcript',async()=>{
 const {atomicUnderlineRawFillSlots,verifyAtomicUnderlineOperatorDelta,verifyAtomicUnderlineVectorReadback}=await import('../src/pdf-native-scoped-omission.mjs');
 const OPS={constructPath:6,fill:7,endPath:8},bounds=[10,20,30,21],rect=[0,10,20,1,30,20,1,30,21,1,10,21,4],mark={sourceOnly:true,paintAuthority:false,ink:'#000000',bounds,pathIndex:1,showIndex:0,sourceSpanSHA:sha('Synthetic')};
 const bytes=new TextEncoder().encode('BT ET 10 20 20 1 re f 50 60 20 1 re f'),edits=atomicUnderlineRawFillSlots(bytes,[mark]);assert.equal(edits?.length,1);assert.equal(bytes[edits[0].offset],102);assert.equal(edits[0].value,'n');
 assert.equal(atomicUnderlineRawFillSlots(new TextEncoder().encode('BT ET 10 20 20 1 re f 10 20 20 1 re f'),[mark]),null);
 const first=[7,[rect],bounds],other=[7,[rect],[50,60,70,61]],a={fnArray:[6,6],argsArray:[other,first]},b={fnArray:[6,6],argsArray:[other,[8,[rect],bounds]]};
 assert.equal(verifyAtomicUnderlineOperatorDelta(a,b,OPS,[mark]),true);assert.equal(verifyAtomicUnderlineVectorReadback(a,b,OPS,[mark]),true);
 const foreign={fnArray:[6,6],argsArray:[[8,...other.slice(1)],b.argsArray[1]]};assert.equal(verifyAtomicUnderlineOperatorDelta(a,foreign,OPS,[mark]),false);assert.equal(verifyAtomicUnderlineVectorReadback(a,foreign,OPS,[mark]),false);
});

test('exact contiguous authored underline permits only a genuine untouched space between all selected visible shows',()=>{
 const OPS={save:1,restore:2,transform:3,setLineWidth:4,setMiterLimit:5,constructPath:6,fill:7,eoFill:8,stroke:9,beginText:10,showText:11,endText:12,setFillRGBColor:13,setFillGray:14,setFillColorSpace:15,setGState:16};
 const rect=[0,10,17.4,1,30,17.4,1,30,18,1,10,18,4],bounds=[10,17.4,30,18],args=[OPS.fill,[rect],bounds],
 list={fnArray:[10,11,11,11,12,6],argsArray:[[],[[{unicode:'A'}]],[[{unicode:' ',isSpace:true}]],[[{unicode:'B'}]],[],args]},
 trace={out:[{i:1,text:'A',eligible:true,bounds:[10,17.36,18,30.56]},{i:2,text:' ',eligible:true,bounds:[18,17.36,20,30.56]},{i:3,text:'B',eligible:true,bounds:[20,17.36,30,30.56]}]},
 proof=(selected,over={})=>proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:selected,view:[0,0,100,100],...over});
 const good=proof([1,3]);assert.equal(good.length,1);assert.deepEqual(good[0].showIndices,[1,2,3]);assert.deepEqual(good[0].selectedShowIndices,[1,3]);assert.equal(good[0].sourceSpanSHA,sha('A B'));assert.equal(good[0].paintAuthority,false);
 assert.deepEqual(proof([1]),[],'foreign visible show cannot be taken into selected owner');
 const fake=structuredClone(list);fake.argsArray[2][0][0].isSpace=false;assert.deepEqual(proof([1,3],{list:fake}),[]);
 const gap=structuredClone(trace);gap.out[2].bounds[0]+=.2;assert.deepEqual(proof([1,3],{trace:gap}),[]);
 const shifted=structuredClone(trace);shifted.out[2].bounds[1]+=.2;assert.deepEqual(proof([1,3],{trace:shifted}),[]);
 const glyph=structuredClone(list);glyph.argsArray[3][0][0].unicode='C';assert.deepEqual(proof([1,3],{list:glyph}),[]);
 const foreign=atomicSourceProtectedGeometry({items:[]},new Set(),list,[0,0,100,100],OPS,{fillGeometry:true,records:true});assert.deepEqual(foreign,[{kind:'vector',index:5,scope:[9,16.4,31,19]}]);
});

test('numeric reference micro unit admits only the same raw micro sign at exact contextual offsets',async()=>{
 const {compileNativeMicroUnitIdentity}=await import('../src/native-micro-unit-identity.mjs');
 const ref=compileNativeMicroUnitIdentity('24 μm, then 5μm.');assert.equal(ref.unitCount,2);assert.equal(ref.prefix('24µ'),true);assert.equal(ref.exact('24µm,then5µm.'),true);assert.equal(ref.differences('24µm,then5μm.'),1);
 for(const wrong of ['25µm,then5µm.','24nm,then5µm.','24mm,then5µm.','24µM,then5µm.','24µm,then5µn.','24µm,then5µm.extra'])assert.equal(ref.exact(wrong),false);
 assert.equal(compileNativeMicroUnitIdentity('μm').exact('µm'),false);assert.equal(compileNativeMicroUnitIdentity('aμm').exact('aµm'),false);assert.equal(compileNativeMicroUnitIdentity('24 μmeter').exact('24 µmeter'),false);
 assert.equal(compileNativeMicroUnitIdentity('24 μm').exact('24µm'),true);
});

test('prior reviewed large decorated source lease stays private and passes the exact full or isolated line request, no unrelated group grant',async()=>{
 const f=fixture(),reading={source:f.approval.source,text:f.approval.target,members:[{page:1,ordinal:0},{page:1,ordinal:1}],group:{role:'native-continued-paragraph',sourceProvenance:'native-item-bound'}};
 const map=new WeakMap([[f.token,{doc:f.doc,reading}]]);let alive=true,calls=0,got;
 const fn=bodyOf(runtime,'export function readReviewedNativeParagraphAdaptiveOwner','const candidates=new WeakMap()');
 const deps={owned:map,nativeParagraphPhysicalReadingCurrent:t=>map.has(t)&&alive,currentApprovedCommittedParagraphReading:()=>({priorReviewedParagraphRole:'reviewed-native-paragraph-v1',source:reading.source,text:reading.text,ordinals:[0,1],current:()=>alive}),reviewedNativeCompleteGroupTarget:()=>null,exact:same,boundedSourceSHA256:sha,prepareAdaptiveReviewedCompleteGroupSourceOmission:async args=>{calls++;got=args;return args.current()?{sourceOnly:true}:null;}};
 const read=new Function(...Object.keys(deps),fn+'\nreturn readReviewedNativeParagraphAdaptiveOwner;')(...Object.values(deps));
 const owner=read(f.token,f.doc),marks=[{pathIndex:7}],args={sourceSha:f.doc.fileDigest,pageNumber:1,marks,current:()=>true};
 assert.equal(typeof owner?.prepareCompleteRawOmission,'function');assert.deepEqual(await owner.prepareCompleteRawOmission(args),{sourceOnly:true});assert.equal(got.reading,reading);assert.equal(got.group,reading.group);assert.equal(got.marks,marks);
 assert.equal(owner.prepareCompleteRawOmission({...args,pageNumber:2}),null);assert.equal(owner.prepareCompleteRawOmission({...args,sourceSha:'0'.repeat(64)}),null);assert.equal(calls,1);
 alive=false;assert.equal(owner.prepareCompleteRawOmission(args),null);alive=true;assert.equal(owner.prepareCompleteRawOmission(args),null);
});

test('bounded current preview trace retains earlier source refusal when later owner completes many independent rows',()=>{
 const source=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),code=bodyOf(source,'function appendAdaptivePreviewTrace','function prepareOrdinaryAdaptivePreviewCover');
 const append=new Function(code+'\nreturn appendAdaptivePreviewTrace')(),initial=Array.from({length:8},(_,i)=>'initial-'+i),critical=['adaptive-group-hook-enter','adaptive-preview-source-paint-measured-protected-delta-held','asp-'+'a'.repeat(64),'asp-delta-128-0-1-0','adaptive-owner-prepare-held','adaptive-group-hook-enter'];
 const rows=Array.from({length:90},(_,i)=>'adaptive-row-'+i),tail=['adaptive-owner-prepare-current','adaptive-owner-compose-current','adaptive-owner-accepted','direct-adaptive-committed'];
 const old=initial.slice(),actual=initial.slice();
 for(const value of [...critical,...rows,...tail]){if(old.at(-1)!==value){if(old.length>=48)old.splice(8,1);old.push(value);}assert.equal(append(actual,value),true);}
 assert.equal(old.includes(critical[1]),false);assert.equal(old.includes(critical[2]),false);
 assert.equal(actual.length,48);assert.deepEqual(actual.slice(0,8),initial);assert.ok(critical.every(s=>actual.includes(s)));assert.deepEqual(actual.slice(-4),tail);
 assert.equal(append(actual,tail.at(-1)),false);assert.equal(append(actual,'untrusted raw'),false);assert.equal(actual.length,48);
});

test('current approved ordinary pair cover remints exact postcommit target; foreign, overrides and observed ABA held',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const ordinaryAdaptivePreviewCovers='),b=app.indexOf('function prepareReviewedDamagedExportCover',a);
 const unit={orig:'Invented complete source.',text:'Invented complete source.',tr:'虛構完整譯文。',boxes:[{},{}]},section={p:1,units:[unit]},body={lines:[unit.orig],result:[unit.tr],unresolved:[false]},doc={sections:[section],fileDigest:'a'.repeat(64),prepareOrdinaryAdaptiveParagraphPreview(){}},j={doc,sections:[body]};
 let rev=1,blocked=false,reads=0;const receipt={state:'approved-complete',text:unit.tr},deps={ordinarySourceStage,currentOrdinaryCompleteSupplementGroups,fullSopOffline:false,currentApprovedCommittedParagraphReading,captureOrdinarySingleLineDraftNativeOwner,captureCurrentLocalMultilineReadings,readPublicPrimaryBodyReading:()=>null,termsFor:()=>new Map(),captureScopedLexicalInputCurrent:()=>()=>true,captureScopedLexicalResultCurrent:()=>()=>true,defaultTerms:()=>'',activeGlossary:()=>'',verifiedPublicSource:()=>true,maintenanceRenderingContext:()=>({}),chamberScopeFor:()=>null,documentMaintenanceFor:()=>null,__LITE__:false,nativeParagraphReadings:new WeakMap(),resolvePublisherResidueToolCommittedTarget:()=>null,matchesBundledApprovedCompleteNativeProse:({edition,page,ordinal,source,target})=>edition===doc.fileDigest&&page===1&&ordinal===0&&source===unit.orig&&target===receipt.text,coverageRevision:()=>[rev],memoryScopeFor:()=> 'litho',fileCorrectionScope:()=> 'exact',scopeFor:()=> 'litho',reviewedMemoryOverride:()=>blocked,sourceConflictFor:()=>false,activePrivateEntriesFor:()=>[],reviewedMemoryOverridePresent:()=>false,findScopedCorrection:()=>null,corrections:[],bundledReviewedPairIndex:async()=>({}),prepareContextBatchPage:async(_index,args)=>{reads++;return args.current()&&!args.overridden(unit)?new Map([[unit,receipt]]):new Map();},readNativeRunInCelsiusPhysicalGroup,captureOrdinaryDraftNativeOwner,captureNativeOwnedOrdinaryLineMemberships,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation,isReviewedCorrection};
 const make=()=>new Function(...Object.keys(deps),app.slice(a,b)+'return prepareOrdinaryAdaptivePreviewCover;')(...Object.values(deps));
 assert.equal(make()(j,1,'normal')?.rows[0]?.reviewedCompletePair,true);
 const cover=make()(j,1,'normal');assert.ok(cover?.current());assert.equal(await cover.rows[0].readReviewedPair(cover.current),receipt);assert.equal(reads,1);
 blocked=true;assert.equal(cover.current(),false);blocked=false;assert.equal(cover.current(),false);assert.equal(await cover.rows[0].readReviewedPair(cover.current),null);assert.equal(reads,1);
 const second=make()(j,1,'normal');assert.ok(second?.current());rev++;assert.equal(second.current(),false);rev--;assert.equal(second.current(),false);
 const sameUnit=make()(j,1,'normal');assert.ok(sameUnit?.current());section.units[0]={...unit};assert.equal(sameUnit.current(),false);section.units[0]=unit;assert.equal(sameUnit.current(),false);assert.equal(await sameUnit.rows[0].readReviewedPair(sameUnit.current),null);assert.equal(reads,1);
 unit.tr='另一個中文';body.result[0]=unit.tr;
 // The new ordinary local-draft lane can display a different committed
 // draft, but cannot remint the approved-complete pair or source owner.
 const changed=make()(j,1,'normal');assert.ok(changed?.current());
 assert.deepEqual(changed.rows,[]);assert.equal(changed.localMultilineRows.length,1);
 assert.equal(changed.localMultilineRows[0].target,unit.tr);
 assert.equal(Object.hasOwn(changed.localMultilineRows[0],'readReviewedPair'),false);
 assert.equal(Object.hasOwn(changed.localMultilineRows[0],'reviewedCompletePair'),false);
 assert.equal(reads,1,'foreign target never requests or acquires the reviewed pair');
});
