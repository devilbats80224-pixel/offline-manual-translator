import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

test('natural complete descriptive source succeeds once without marker-encoded inference',async()=>{
 const source='The MiraWIPE cloth is available on the workbench.';
 for(const first of ['', 'no translation available', '高纖無塵布 on the workbench']){
  const calls=[];
  const result=await renderText(source,new Map(),async(q,reason)=>{
   calls.push({q,reason});
   return q===source&&reason==='primary'?'MiraWIPE 可在工作台上取得。':first;
  },{maintenanceContext:true});
  assert.equal(result.untranslated,false);
  assert.match(result.text,/高纖無塵布.*工作台/u);
  assert.equal(result.review,true);
  assert.equal(result.verifiedProcedure,false);
  assert.equal(calls.filter(c=>c.q===source&&c.reason==='primary').length,1);
  assert.equal(calls[0].q,source);assert.equal(calls.length,1);
 }
});
test('new model response must preserve exact measured source and not contain leftover prose, duplicate or fragment only',async()=>{
 const source='The MiraWIPE cloth is supplied beside the 12 mm holder.';
 for(const [target,ok] of [['MiraWIPE 供應於 12 mm 固定座旁。',true],['MiraWIPE 供應於 12 nm 固定座旁。',false],['MiraWIPE 供應於 12 mm 固定座旁。 the holder',false],['MiraWIPE 12 mm。',false],['MiraWIPE 供應於 12 mm 固定座旁。 MiraWIPE',false]]){
  const result=await renderText(source,new Map(),async(q,reason)=>q===source&&reason==='primary'?target:'', {maintenanceContext:true});
  assert.equal(!result.untranslated,ok,target);
 }
});
test('safety instructions and conditional or negated statements do not enter the descriptive retry',async()=>{
 for(const source of ['Do not clean the chamber using a MiraWIPE cloth.','The MiraWIPE cloth is not available on the workbench.','The MiraWIPE cloth is used only after the chamber cools.']){
  let count=0;
  const result=await renderText(source,new Map(),async(q,reason)=>{if(q===source&&reason==='primary')count++;return ''},{maintenanceContext:true});
  assert.equal(count,0);
 }
});
test('a previously blank protected operation gets one whole compact retry with explicit time condition and prohibition',async()=>{
 const cases=[
  ['Use a MiraWIPE cloth after 12 s.','在 QZXMN0001XZQ 之後使用 QZXMN0000XZQ。',false], // source anchor order is deliberately protected
  ['Use a MiraWIPE cloth after 12 s.','使用 QZXMN0000XZQ，須在 QZXMN0001XZQ 之後。',true],
  ['Use a MiraWIPE cloth after 12 s.','使用 QZXMN0000XZQ，須在 QZXMN0001XZQ 之前。',false],
  ['Use a MiraWIPE cloth after 12 s.','不要使用 QZXMN0000XZQ，在 QZXMN0001XZQ 之後。',false],
  ['Use a MiraWIPE cloth after 12 s.','使用 QZXMN0000XZQ，須在 QZXMN0001XZQ 之後，額外 15 s。',false],
  ['Do not inspect the chamber wall before 12 s.','不得檢查 QZXMN0000XZQ（在 QZXMN0001XZQ 之前）。',true],
  ['Do not inspect the chamber wall before 12 s.','檢查 QZXMN0000XZQ，須在 QZXMN0001XZQ 之前。',false],
  ['Do not inspect the chamber wall before 12 s.','不得檢查 QZXMN0000XZQ，須在 QZXMN0001XZQ 之後。',false],
  ['Inspect a MiraWIPE cloth, then use it after 12 s.','檢查 QZXMN0000XZQ，再使用它，須在 QZXMN0001XZQ 之後。',false] // ambiguous cross-action timing remains held
 ];
 for(const [source,target,accepted] of cases){
  const calls=[];
  const result=await renderText(source,new Map(),async(q,reason)=>{calls.push(reason);return reason==='compact-retry'?target:''},{maintenanceContext:true});
  assert.equal(!result.untranslated,accepted,source+' '+target);
  if(accepted){assert.equal(result.review,true);assert.equal(result.verifiedProcedure,false);assert.equal(calls.filter(r=>r==='compact-retry').length,1);}
 }
});
test('closed timed operation gets one complete natural first inference with exact anchors, no retry on success',async()=>{
 for(const [source,target] of [
  ['Use a MiraWIPE cloth after 12 s.','使用 MiraWIPE，須在 12 s 之後。'],
  ['Do not inspect the chamber wall before 12 s.','不得檢查腔室壁（在 12 s 之前）。']
 ]){
  const calls=[];
  const result=await renderText(source,new Map(),async(q,k)=>{calls.push({q,k});return q===source?target:''},{maintenanceContext:true});
  assert.equal(result.untranslated,false,source);
  assert.equal(result.review,true);assert.equal(result.verifiedProcedure,false);
  assert.deepEqual(calls,[{q:source,k:'primary'}]);
 }
});
test('unsafe natural response never advances closed timed operation, even if a compact fallback also fails',async()=>{
 const source='Do not inspect the chamber wall before 12 s.';
 for(const target of ['檢查腔室壁（在 12 s 之前）。','不得檢查腔室壁（在 12 s 之後）。','不得檢查腔室壁（在 12 S 之前）。','不得安裝腔室壁（在 12 s 之前）。','不得檢查腔室壁（在 12 s 之前）。 Stop now']){
  const calls=[];
  const r=await renderText(source,new Map(),async(q,k)=>{calls.push(k);return q===source&&k==='primary'?target:''},{maintenanceContext:true});
  assert.equal(r.untranslated,true,target);
  assert.deepEqual(calls,['primary','compact-retry']);
 }
});
