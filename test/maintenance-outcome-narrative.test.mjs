import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readNarrativeZh} from '../src/narrative-zh.mjs';
const verified='MiraWIPES® are the key step for defect reduction and improved tool recovery';
const scope={documentMaintenanceContext:true};
test('the same consumable purpose is not specific to an equipment/chamber model',async()=>{
 for(const [source,label] of [[verified,'MiraWIPES®'],[verified.replace('®',''),'MiraWIPES']]){
  const r=await renderText(source,new Map(),()=>assert.fail('verified shared descriptive role should not call model'),scope);
  assert.equal(r.text,'使用高纖無塵布（'+label+'）是減少缺陷並改善復機的關鍵步驟。');
  assert.equal(r.verifiedProcedure,true);
 }
});
test('do not extend outcome wording to an instruction, different material, negative or numerical claim',()=>{
 for(const changed of [verified.replace('are','are not'),verified.replace('MiraWIPES®','MiraSWABS®'),verified+' by 5%',verified.replace('and improved tool recovery','but slower tool recovery'),'Use MiraWIPES® dampened with IPA before restart.']){
  assert.equal(readNarrativeZh(changed,{maintenanceContext:true}),null);
 }
 assert.equal(readNarrativeZh(verified),null,'a maintenance context is required');
});
