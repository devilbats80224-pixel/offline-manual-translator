import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nativeSaveLayoutObservation} from './native-save-layout-observation.mjs';
test('actual layout diagnostic groups closed states and Fo13 placement without exposing source/target text',()=>{
 const rows=[{page:1,state:'adjusted',source:'private source',translation:'private translation'},{page:1,state:'sensitive unapproved state'},{page:5,state:'diagnostic',kind:'native-fo13-boundary',placed:2,direct:false,enabled:true,fallback:false,source:'secret'}];
 const x=nativeSaveLayoutObservation(rows,6);assert.deepEqual(x[0],{page:1,states:{adjusted:1,other:1},nativeFo13:null});assert.deepEqual(x[4],{page:5,states:{diagnostic:1},nativeFo13:{placed:2,intent:false,enabled:true,direct:false,fallback:false}});assert.doesNotMatch(JSON.stringify(x),/private|secret|sensitive/u);
});
