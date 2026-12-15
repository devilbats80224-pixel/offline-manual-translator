import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

test('translate the complete trigger, move direction and destination without consulting the noun-only model',async()=>{
 let calls=0;const model=async s=>{calls++;return s;};
 for(const [source,expected] of [
   ['24. Once the etch is complete, transfer the wafers back into the cassette.',
    '24. 蝕刻完成後，將這些晶圓移回晶圓盒。'],
   ['When deposition is complete, move the wafer back into the load lock.',
    '薄膜沉積完成後，將晶圓移回真空裝載室。'],
   ['Once the wafers have returned to the wafer tray, close the vacuum valve to the load lock.',
    '晶圓回到晶圓承盤後，再關閉真空裝載室的真空閥。'],
 ]){
  const result=await renderText(source,new Map(),model);
  assert.equal(result.text,expected);assert.equal(result.verifiedProcedure,true);
 }
 assert.equal(calls,0);
});

test('never force this positive transfer rule on omitted directions, incomplete actions or interlocks',async()=>{
 let calls=0;const model=async s=>{calls++;return s;};
 for(const source of [
  'Never transfer the wafer back into the cassette until etch is done.',
  'When the etch is not complete, move the wafer back into the cassette.',
  'Once the wafers are back in the wafer tray, open the vacuum valve to the load lock unless the alarm is active.',
  'When the etch is done, move the wafer out of the load lock.',
  'Once the wafers have returned to the wafer tray, close the valve if permitted.',
 ]){
  const before=calls;
  const result=await renderText(source,new Map(),model);
  assert.ok(calls>before);assert.notEqual(result.verifiedProcedure,true);
 }
});
