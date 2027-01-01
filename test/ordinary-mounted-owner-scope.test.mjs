import test from 'node:test';import assert from 'node:assert/strict';import {createCanvas} from '@napi-rs/canvas';import {captureOrdinaryMountedOwnerScopes} from '../src/ordinary-exact-recovered-visual.mjs';
test('current mounted owner pixels ignore unrelated host paint but cannot revive after local or source mutation',()=>{const c=createCanvas(30,30),host=c.getContext('2d');host.fillStyle='#fff';host.fillRect(0,0,30,30);host.fillStyle='#222';host.fillRect(1,1,2,3);host.fillRect(9,10,2,3);host.fillRect(18,18,3,3);const final=host.getImageData(0,0,30,30).data,rows=[{ordinal:1,sourceSupports:[[1,1,4,4]],boxes:[[9,10,12,13]]},{ordinal:2,sourceSupports:[[17,17,22,22]],boxes:[[18,18,21,21]]}];let current=true;const seal=captureOrdinaryMountedOwnerScopes({host,final,placements:rows,current:()=>current});assert.ok(seal.current());host.fillRect(6,6,1,1);assert.ok(seal.current(),'unrelated painting between disjoint source and target is not a union member');host.fillRect(2,2,1,1);assert.ok(seal.current(),'unchanged color is unaffected');host.fillStyle='#f00';host.fillRect(2,2,1,1);assert.equal(seal.ownerCurrent(1),false);assert.ok(seal.ownerCurrent(2));host.fillStyle='#222';host.fillRect(2,2,1,1);assert.equal(seal.ownerCurrent(1),false,'ABA may not revive');current=false;assert.equal(seal.ownerCurrent(2),false);});

test('only verified live atomic host opens the early ordinary remainder route without selecting completed owners',async()=>{
 const {currentAtomicOrdinaryRemainder}=await import('../src/ordinary-exact-recovered-visual.mjs'),a={},b={},other={},section={p:7,units:[a,b,other]},row1={unit:a,kind:'atomic-primary',current:()=>true},row2={unit:b,kind:'atomic-primary',current:()=>true},displayRows=[row1,row2],displayPage={page:7,atomicPrimary:true,rows:displayRows};let live=true,hostCurrent=true;
 const atomicStart={section,units:[a,b],current:()=>live},scopedDirect={ranges:[[0,0,3,3],[5,5,8,8]]},ownerFootprints=[[0,0,4,4],[4,4,9,9]],verifyProtectedOwners=()=>hostCurrent;
 const args={displayPage,displayRows,atomicStart,scopedDirect,ownerFootprints,verifyProtectedOwners,width:10,height:10},route=currentAtomicOrdinaryRemainder(args);assert.ok(route.current());assert.deepEqual(section.units.filter(u=>!route.owns(u)),[other]);assert.equal(route.protectedBoxes.length,4);assert.ok(route.postCommit());
 hostCurrent=false;assert.equal(route.postCommit(),false);assert.equal(currentAtomicOrdinaryRemainder(args),null);hostCurrent=true;live=false;assert.equal(route.current(),false);assert.equal(currentAtomicOrdinaryRemainder(args),null);
 live=true;assert.equal(currentAtomicOrdinaryRemainder({...args,displayPage:{...displayPage,atomicPrimary:false}}),null);assert.equal(currentAtomicOrdinaryRemainder({...args,displayRows:[row1,{...row2}]}),null);assert.equal(currentAtomicOrdinaryRemainder({...args,ownerFootprints:[[0,0,11,11]]}),null);
});

test('whole supplemental group is offered only for current, unplaced, disjoint members on a proven atomic host',async()=>{
 const {ordinarySupplementOffer,currentAtomicOrdinaryRemainder}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const section={p:7,units:Array.from({length:10},()=>({}))},unit=section.units[4],row={unit,kind:'atomic-primary',current:()=>true},displayRows=[row],displayPage={page:7,atomicPrimary:true,rows:displayRows};let live=true,hostCurrent=true,readingCurrent=true;
 const route=currentAtomicOrdinaryRemainder({displayPage,displayRows,atomicStart:{section,units:[unit],current:()=>live},scopedDirect:{ranges:[[0,0,3,3]]},ownerFootprints:[[0,0,4,4]],verifyProtectedOwners:()=>hostCurrent,width:10,height:10});
 const reading={ordinals:[7,8],requiredWholeReading:true,current:()=>readingCurrent},args={section,placements:[],atomicRemainder:route};
 assert.ok(ordinarySupplementOffer(reading,args));assert.equal(ordinarySupplementOffer({...reading,ordinals:[4,7]},args),false);assert.equal(ordinarySupplementOffer({...reading,requiredWholeReading:false},args),false);assert.equal(ordinarySupplementOffer(reading,{...args,placements:[{rowId:6,memberOrdinals:[6,8]}]}),false);
 readingCurrent=false;assert.equal(ordinarySupplementOffer(reading,args),false);readingCurrent=true;live=false;assert.equal(ordinarySupplementOffer(reading,args),false);
});
test('prepared whole-source route prioritizes normal foreground as well as background, refusing incompatible owner and missing actual source lease',async()=>{
 const {ordinarySupplementRoute,ordinarySupplementOffer}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const section={p:5,units:Array.from({length:17},()=>({}))},reading={ordinals:[14,15],requiredWholeReading:true,current:()=>true},cover={supplementalGroups:[reading],current:()=>true};
 const input={ordinary:true,atomic:false,displayRows:0,direct:true,save:false,base:false,scoped:0,sourceLease:{},section,region:{},rotation:0,edition:'known',cover};
 assert.equal(ordinarySupplementRoute(input),'current');assert.ok(ordinarySupplementOffer(reading,{section,placements:[]}));
 assert.equal(ordinarySupplementRoute({...input,sourceLease:null}),'source-session-held');assert.equal(ordinarySupplementRoute({...input,displayRows:1}),'competing-held');assert.equal(ordinarySupplementRoute({...input,scoped:1}),'competing-held');assert.equal(ordinarySupplementRoute({...input,save:true}),'surface-held');
 assert.equal(ordinarySupplementRoute({...input,cover:{...cover,current:()=>false}}),'cover-held');assert.equal(ordinarySupplementOffer(reading,{section,placements:[{rowId:14}]}),false);
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs'),stages=[];
 for(const stage of ['complete-supplement-route-current','complete-supplement-owner-held','complete-supplement-attempted','complete-supplement-input-held','complete-supplement-committed'])appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage,privateText:'ignored'},1));
 for(let i=0;i<75;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-'+i+'-attempted'},i));
 assert.equal(stages.filter(x=>x.stage.startsWith('complete-supplement')).length,5);assert.ok(stages.every(x=>Object.keys(x).join()=== 'stage,elapsedMs'));
});
test('an unissued prepared source claim cannot open the native render path even if its source and target strings appear exact',async()=>{
 const {prepareOrdinaryCompleteSupplementSource}=await import('../src/ordinary-complete-supplement-source.mjs');
 const section={p:1,units:[{orig:'first',text:'first',tr:null},{orig:'second',text:'second',tr:null}]},edition='a'.repeat(64),doc={fileDigest:edition,sections:[section]},body={lines:['first','second'],result:['first','second'],unresolved:[true,true]},terms=new Map(),current=()=>true,preparedReading={current,source:'first second',target:'完整中文',ordinals:[0,1]};
 assert.equal(await prepareOrdinaryCompleteSupplementSource({doc,section,body,terms,current,ordinals:[0,1],target:preparedReading.target,edition,preparedReading,sourceSession:{}}),null);
});
test('combined atomic pre-body protected boundary checks actual pixels once after the stage observer, never reuses a changed witness',async()=>{
 const {inspectAtomicOrdinaryProtectedBoundary,currentAtomicOrdinaryRemainder}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const c=createCanvas(12,12),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,12,12);const before=ctx.getImageData(0,0,12,12).data;let checks=0;
 const verifyProtectedOwners=()=>{checks++;return ctx.getImageData(0,0,12,12).data.every((v,i)=>v===before[i]);};
 const unit={},section={p:7,units:[unit,{}]},row={unit,kind:'atomic-primary',current:()=>true},displayRows=[row],args={displayPage:{page:7,atomicPrimary:true,rows:displayRows},displayRows,atomicStart:{section,units:[unit],current:()=>true},scopedDirect:{ranges:[[0,0,3,3]]},ownerFootprints:[[0,0,4,4]],verifyProtectedOwners,width:12,height:12};
 assert.ok(verifyProtectedOwners());assert.ok(currentAtomicOrdinaryRemainder(args));assert.equal(checks,2,'legacy exact pre-body and atomic route inspect same current pixels twice');
 checks=0;const boundary=inspectAtomicOrdinaryProtectedBoundary(args);assert.equal(boundary.protectedCurrent,true);assert.ok(boundary.remainder.current());assert.equal(checks,1);
 ctx.fillStyle='#f00';ctx.fillRect(1,1,1,1);assert.equal(boundary.remainder.postCommit(),false);assert.equal(checks,2);
 ctx.fillStyle='#fff';ctx.fillRect(1,1,1,1);assert.equal(boundary.remainder.postCommit(),false,'detected changed witness cannot revive');
 const mutationObserver=()=>{ctx.fillStyle='#000';ctx.fillRect(2,2,1,1);};mutationObserver();checks=0;const changed=inspectAtomicOrdinaryProtectedBoundary(args);assert.equal(changed.protectedCurrent,false);assert.equal(changed.remainder,null);assert.equal(checks,1);
 ctx.fillStyle='#fff';ctx.fillRect(2,2,1,1);checks=0;const foreign=inspectAtomicOrdinaryProtectedBoundary({...args,displayRows:[{...row}]});assert.equal(foreign.protectedCurrent,true);assert.equal(foreign.remainder,null);assert.equal(checks,1);
});
