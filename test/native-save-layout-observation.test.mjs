import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeSaveLayoutObservation} from './native-save-layout-observation.mjs';
test('actual layout diagnostic groups closed states and Fo13 placement without exposing source/target text',()=>{
 const rows=[{page:1,state:'adjusted',source:'private source',translation:'private translation'},{page:1,state:'sensitive unapproved state'},{page:5,state:'diagnostic',kind:'native-fo13-boundary',placed:2,direct:false,enabled:true,fallback:false,source:'secret'}];
 const x=nativeSaveLayoutObservation(rows,6);assert.deepEqual(x[0],{page:1,states:{adjusted:1,other:1},nativeFo13:null});assert.deepEqual(x[4],{page:5,states:{diagnostic:1},nativeFo13:{placed:2,intent:false,enabled:true,direct:false,fallback:false}});assert.doesNotMatch(JSON.stringify(x),/private|secret|sensitive/u);
});

test('actual Fo13 Save refusal reports exact closed stage, gate and worker phase, not private text',()=>{
 const x=nativeSaveLayoutObservation([{page:4,state:'diagnostic',kind:'native-fo13-boundary',placed:0,intent:true,enabled:true,direct:false,fallback:false,stage:'no-worker-proof',gate:'other-rows-held',workerStage:'not-dispatched',pageStage:'fo13-native-held',host:'not-attempted',source:'private',translation:'private'}],6)[3].nativeFo13;
 assert.deepEqual(x.refusal,{stage:'no-worker-proof',gate:'other-rows-held',workerStage:'not-dispatched',pageStage:'fo13-native-held',host:'not-attempted'});
 const invalid=nativeSaveLayoutObservation([{page:5,state:'diagnostic',kind:'native-fo13-boundary',placed:0,intent:true,enabled:true,direct:false,fallback:false,stage:'private',gate:'private',workerStage:'private',pageStage:'private',host:'private'}],6)[4].nativeFo13;
 assert.doesNotMatch(JSON.stringify(invalid),/private/);
});
