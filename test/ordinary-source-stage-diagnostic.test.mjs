import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {reflowOrdinaryLocalTarget} from '../src/ordinary-local-target-reflow.mjs';
test('opted-in live ordinary target emits immediate closed stages even before a blocked host settles',async()=>{
 const flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[];
 const w=196,h=70,frame=new Uint8ClampedArray(w*h*4).fill(255),target='清潔腔室',args={target,supports:[[5,8,180,40]],width:w,height:h,sourceOriginal:frame,clean:frame.slice(),clearedHost:frame.slice(),baseStyle:{ink:'#000000',bold:false,italic:false},nominalSize:17,selectedAuthoredBacking:true,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 try{
  console.info=(...a)=>seen.push(a);
  const baseline=reflowOrdinaryLocalTarget(args);assert.ok(baseline);assert.deepEqual(seen,[]);
  Object.defineProperty(globalThis,flag,{value:true,configurable:true});
  const next=reflowOrdinaryLocalTarget(args);assert.ok(next);assert.deepEqual(next,baseline,'passive observer must not change the target or pixels');
  assert.deepEqual(seen.map(a=>a.join(' ')),['paperflow-source-stage local-occupancy-enter','paperflow-source-stage local-occupancy-end','paperflow-source-stage local-plan-enter','paperflow-source-stage local-plan-end','paperflow-source-stage local-mask-enter','paperflow-source-stage local-mask-end']);
  seen.length=0;const held=reflowOrdinaryLocalTarget({...args,blocked:()=>true});assert.equal(held,null);
  assert.deepEqual(seen.map(a=>a.join(' ')),['paperflow-source-stage local-occupancy-enter','paperflow-source-stage local-occupancy-end'],'last immediate stage identifies first held boundary, no synthetic completion');
  const {ordinarySourceStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
  seen.length=0;ordinarySourceStage('raw-private-content');ordinarySourceStage({stage:'local-plan-enter'});assert.deepEqual(seen,[],'unregistered stage and structured payload never log');
  console.info=()=>{throw Error('observer unavailable')};assert.deepEqual(reflowOrdinaryLocalTarget(args),baseline,'failed diagnostic sink cannot affect actual output');console.info=(...a)=>seen.push(a);
  // An accessor is not a trusted explicit opt-in.
  Object.defineProperty(globalThis,flag,{get(){throw Error('must not invoke flag getter')},configurable:true});seen.length=0;assert.ok(reflowOrdinaryLocalTarget(args));assert.deepEqual(seen,[]);
 }finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});

test('opt-in live ordinary diagnostic recognizes only the exact emitted local target refusal stages',async()=>{
 const {ordinarySourceStage}=await import('../src/ordinary-source-stage-diagnostic.mjs'),flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[],reasons=['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','exception'];
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);for(const reason of reasons)ordinarySourceStage('local-multiline-target-fit-'+reason+'-held');ordinarySourceStage('local-multiline-target-fit-private-held');assert.deepEqual(seen,reasons.map(r=>['paperflow-source-stage','local-multiline-target-fit-'+r+'-held']));}
 finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});

test('ordinary per-owner timing witness admits only fixed stages and opaque ordinal',async()=>{
 const {ordinaryOwnerTimingStages,ordinaryOwnerTimingWitness}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 for(const phase of ordinaryOwnerTimingStages){assert.deepEqual(ordinaryOwnerTimingWitness(phase,{ordinal:7}),{ordinal:7});assert.equal(ordinaryOwnerTimingWitness(phase,{ordinal:7,source:'secret'}),null);}
 assert.equal(ordinaryOwnerTimingWitness('ui-layout-ordinary-owner-arbitrary',{ordinal:7}),null);
 for(const ordinal of [-1,1.4,NaN,'7'])assert.equal(ordinaryOwnerTimingWitness(ordinaryOwnerTimingStages[0],{ordinal}),null);
});

test('exact target-only source placement diagnostic exposes only closed refusal/current stages',async()=>{
 const {ordinarySourceStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs'),flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[];
 const phases=['role-current','role-held','plan-current','same-member-held','source-facing-held','style-held','tile-held','prepare-current','commit-current','commit-held'];
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);for(const x of phases){const s='reviewed-ui-target-only-'+x;assert.equal(isRetainedPhysicalStage(s),true);ordinarySourceStage(s);}ordinarySourceStage('reviewed-ui-target-only-private-content');assert.deepEqual(seen,phases.map(x=>['paperflow-source-stage','reviewed-ui-target-only-'+x]));}
 finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});
test('partial retained recovered body exposes only a closed owner refusal and not source data',async()=>{
 const {ordinarySourceStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs'),flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[];
 const cases=['no-reading','raw-owner','show-owner','show-style','shared-owner','protected-source','mixed-color','target-fit'];
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);for(const x of cases){const s='retained-physical-owner-7-'+x+'-held';assert.ok(isRetainedPhysicalStage(s));ordinarySourceStage(s);}
 for(const x of ['retained-physical-owner-7-private-content-held','retained-physical-owner-NaN-target-fit-held','retained-physical-owner-9007199254740992-target-fit-held']){assert.equal(isRetainedPhysicalStage(x),false);ordinarySourceStage(x);}
 assert.deepEqual(seen,cases.map(x=>['paperflow-source-stage','retained-physical-owner-7-'+x+'-held']));}
 finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});

test('adaptive final proof emits only the first closed owner stage and never rechecks or authorizes a refusal', async()=>{
 const {finalAdaptiveGuardsCurrent,adaptiveFinalGuardStages}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const call=[],seen=[],one=()=>{call.push(1);return true;},two=()=>{call.push(2);return false;},three=()=>{call.push(3);return true;};
 const names=new WeakMap([[one,'atomic-supplement'],[two,'atomic-primary-protected'],[three,'private source']]);
 assert.equal(finalAdaptiveGuardsCurrent([one,two,three],names,x=>seen.push(x)),false);
 assert.deepEqual(call,[1,2]);assert.deepEqual(seen,['ui-layout-adaptive-final-atomic-primary-protected-held']);assert.ok(adaptiveFinalGuardStages.includes(seen[0]));
 const bad=()=>{throw Error('private raw source')};names.set(bad,'arbitrary private');
 assert.throws(()=>finalAdaptiveGuardsCurrent([bad],names,x=>seen.push(x)),/private raw source/);
 assert.equal(seen.at(-1),'ui-layout-adaptive-final-other-held');
 assert.equal(finalAdaptiveGuardsCurrent([two],names,()=>{throw Error('observer unavailable')}),false);
});

test('first held physical owner observation is closed and reports actual source omission blocker without granting paint',async()=>{
 const {ordinaryPhysicalFirstRefusalStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const {mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=3,h=2,clean=new Uint8ClampedArray(w*h*4).fill(255),original=clean.slice();original.set([0,0,0,255],4);
 const seen=[],args={mounted:original,localOriginal:original,clean,host:original,width:w,height:h,supports:[[0,0,1,1]],foreignTextBlocked:(x,y)=>x===1&&y===0,onHold:(reason,detail)=>seen.push({reason,detail})};
 assert.equal(mergeCurrentOrdinarySelectedSource(args),null);
 assert.deepEqual(seen,[{reason:'local-outside',detail:{support:'local-zero-support',category:'local-foreign'}}]);
 for(const reason of ['local-zero-support','local-foreign','show-ineligible-exact','protected-raster','protected-native','recorded-unavailable']){
  const stage=ordinaryPhysicalFirstRefusalStage(10,reason),entries=[];assert.ok(isRetainedPhysicalStage(stage));appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage},24));assert.deepEqual(entries,[{stage,elapsedMs:24}]);
 }
 assert.equal(ordinaryPhysicalFirstRefusalStage(10,'private-text-123'),null);assert.equal(ordinaryPhysicalFirstRefusalStage(-1,'local-foreign'),null);
 assert.deepEqual(original,new Uint8ClampedArray([255,255,255,255,0,0,0,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255]));
});

test('rotated source selection closed per-owner reasons pass actual logger and evidence publisher, private values refused',async()=>{
 const {ordinarySourceStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[],entries=[];
 const cases=['occupied','blocked','source-owner','source-lease','reading-pending','target-reading','native-target','approved-scope','approved-target','approved-witness','source-witness','source-exception'].map(x=>'retained-physical-owner-11-rotated-source-selection-'+x+'-held');
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);
  for(const stage of cases){assert.equal(isRetainedPhysicalStage(stage),true);ordinarySourceStage(stage);appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage},24));}
  assert.deepEqual(seen,cases.map(stage=>['paperflow-source-stage',stage]));assert.deepEqual(entries,cases.map(stage=>({stage,elapsedMs:24})));
  for(const stage of ['retained-physical-owner-11-rotated-source-selection-private-value-held','retained-physical-owner-11-rotated-source-selection-approved-scope-foreign-held','retained-physical-owner-9007199254740992-rotated-source-selection-approved-scope-held']){
   assert.equal(isRetainedPhysicalStage(stage),false);ordinarySourceStage(stage);
  }
  assert.equal(seen.length,cases.length);
 }finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});

test('final ordinary source failure split survives the production logger and evidence publisher without private details',async()=>{
 const {ordinarySourceStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[],entries=[];
 const cases=['ordinary-final-source-session-terminal-held','ordinary-final-source-retained-scene-held',...['revoked','closed','signal','document-graph','section','source-bytes','direct-lease','retained-structural','fresh-source-graph','fresh-extracted','acquire','exception','unclassified'].map(reason=>'ordinary-final-source-session-'+reason+'-held')];
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);
  for(const stage of cases){assert.ok(isRetainedPhysicalStage(stage));ordinarySourceStage(stage);appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage},24));}
  assert.deepEqual(seen,cases.map(stage=>['paperflow-source-stage',stage]));assert.deepEqual(entries,cases.map(stage=>({stage,elapsedMs:24})));
  assert.equal(isRetainedPhysicalStage('ordinary-final-source-private-held'),false);
 }finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});

test('retained recovery source route reports only closed scene acquisition and legacy operator proof refusals',async()=>{
 const {ordinarySourceStage,isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const flag='__paperflowSourceStageDiagnostics',orig=Object.getOwnPropertyDescriptor(globalThis,flag),info=console.info,seen=[],entries=[];
 const cases=[...['early','final'].flatMap(x=>['shared-session','retained-page-scene','retained-raw-scene','no-retained-scene'].map(y=>'retained-physical-'+x+'-route-'+y)),'retained-physical-source-scene-session-absent-held','retained-physical-source-scene-acquire-absent-held','retained-physical-source-scene-retained-input-held','retained-physical-source-scene-current-held','retained-physical-source-scene-page-held','retained-physical-source-scene-operator-held','retained-physical-source-scene-viewport-held','retained-physical-source-transcript-legacy-seal-held','retained-physical-source-transcript-legacy-current-held',...['rotation','raw-graph','raw-items','annotations','operator-array','operator-proof','viewport-proof','link-proof','extracted-proof','native-role','lease','structural-page','structural-fields','structural-raw','structural-viewport','structural-link','structural-operator-array','structural-operator-proof','structural-extracted','structural-exception','unavailable','owner-identity'].map(reason=>'retained-physical-initial-scene-'+reason+'-held')];
 try{Object.defineProperty(globalThis,flag,{value:true,configurable:true});console.info=(...a)=>seen.push(a);
  for(const stage of cases){assert.ok(isRetainedPhysicalStage(stage));ordinarySourceStage(stage);appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage},24));}
  assert.deepEqual(seen,cases.map(stage=>['paperflow-source-stage',stage]));assert.deepEqual(entries,cases.map(stage=>({stage,elapsedMs:24})));
  assert.equal(isRetainedPhysicalStage('retained-physical-final-route-private-token'),false);
 }finally{console.info=info;if(orig)Object.defineProperty(globalThis,flag,orig);else delete globalThis[flag];}
});
