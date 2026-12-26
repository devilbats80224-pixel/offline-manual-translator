import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

test('blank or non-target protected inference can recover a complete descriptive source in a distinct full-source local retry',async()=>{
 const source='The MiraWIPE cloth is available on the workbench.';
 for(const first of ['', 'no translation available', '高纖無塵布 on the workbench']){
  const calls=[];
  const result=await renderText(source,new Map(),async(q,reason)=>{
   calls.push({q,reason});
   return reason==='whole-source-reading-retry'?'MiraWIPE 可在工作台上取得。':first;
  },{maintenanceContext:true});
  assert.equal(result.untranslated,false);
  assert.match(result.text,/高纖無塵布.*工作台/u);
  assert.equal(result.review,true);
  assert.equal(result.verifiedProcedure,false);
  assert.equal(calls.filter(c=>c.reason==='whole-source-reading-retry').length,1);
  assert.equal(calls.at(-1).q,source);
 }
});
test('new model response must preserve exact measured source and not contain leftover prose, duplicate or fragment only',async()=>{
 const source='The MiraWIPE cloth is supplied beside the 12 mm holder.';
 for(const [target,ok] of [['MiraWIPE 供應於 12 mm 固定座旁。',true],['MiraWIPE 供應於 12 nm 固定座旁。',false],['MiraWIPE 供應於 12 mm 固定座旁。 the holder',false],['MiraWIPE 12 mm。',false],['MiraWIPE 供應於 12 mm 固定座旁。 MiraWIPE',false]]){
  const result=await renderText(source,new Map(),async(q,reason)=>reason==='whole-source-reading-retry'?target:'', {maintenanceContext:true});
  assert.equal(!result.untranslated,ok,target);
 }
});
test('safety instructions and conditional or negated statements do not enter the descriptive retry',async()=>{
 for(const source of ['Do not clean the chamber using a MiraWIPE cloth.','The MiraWIPE cloth is not available on the workbench.','The MiraWIPE cloth is used only after the chamber cools.']){
  let count=0;
  const result=await renderText(source,new Map(),async(q,reason)=>{if(reason==='whole-source-reading-retry')count++;return ''},{maintenanceContext:true});
  assert.equal(count,0);
 }
});
