import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const assessment='Assessment: Important to use the full Zylo™ cleaning method across 3–5 preventive maintenance cycles on the same machine to effectively meet the objectives below.';
const scope=['Vacuum Chamber preventive maintenance',assessment,'BEFORE','AFTER'];
const expected='評估：重點是在同一台機台的 3–5 次預防保養中都採用完整的 Zylo™ 清潔法，以有效達到下列目標。';

test('native evaluation preserves an intended test scope, not an already successful result or an invented cleaning instruction',async()=>{
 const r=await renderText(assessment,new Map(),async s=>s,{nativePageLines:scope,maintenanceContext:true});
 assert.equal(r.text,expected);
 assert.equal(r.review,false);
 assert.equal(r.untranslated,undefined);
 assert.equal(await verifySavedProcedure(assessment,expected,new Map(),{nativePageLines:scope}),false);
});

test('do not infer a result, guess a product brand or drop qualifiers',async()=>{
 const variants=[
  assessment.replace('Important to use','The trials proved that using'),
  assessment.replace('Important to use','Do not use'),
  assessment.replace(' 3–5 ',' 5–3 '),
  assessment.replace(' 3–5 ',' at least 3–5 '),
  assessment.replace('on the same machine','across distinct machines'),
  assessment.replace('preventive maintenance cycles','days'),
  assessment.replace('Zylo™','wet'),
  assessment.replace('the objectives below.','the objectives below (Fig. 3).'),
 ];
 for(const row of variants){
  const r=await renderText(row,new Map(),async s=>s,{nativePageLines:[scope[0],row,'BEFORE','AFTER']});
  assert.notEqual(r.text,expected,row);
 }
});

test('assessment stays page-local and its scoped override cannot trade PM range or intent for a claimed outcome',async()=>{
 const {resolveChamberEvaluationDraft}=await import('../src/chamber-context.mjs');
 const plain=assessment.replace('Zylo™ ','');
 assert.equal(resolveChamberEvaluationDraft(plain,[scope[0],plain,'BEFORE','AFTER']).draft.text,expected.replace(' Zylo™ ',''));
 for(const input of [[assessment,'BEFORE','AFTER'],[scope[0],assessment,'BEFORE'],[scope[0],assessment,'AFTER','BEFORE'],[...scope,assessment]])
  assert.equal(resolveChamberEvaluationDraft(assessment,input),null);
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const id=fileCorrectionScope('fab','c'.repeat(64));
 const pick=(translation,query=id)=>findScopedCorrection(rememberCorrection([],{scope:id,source:assessment,translation}),query,assessment);
 const valid=expected.replace('，以','；以');
 assert.equal(resolveChamberEvaluationDraft(assessment,scope,pick(valid)).draft.text,valid);
 assert.equal(resolveChamberEvaluationDraft(assessment,scope,pick(valid,fileCorrectionScope('fab','d'.repeat(64)))).draft.text,expected);
 for(const invalid of [expected.replace('重點是','測試證明'),expected.replace('同一台','不同'),expected.replace('完整的','局部的')])
  assert.equal(resolveChamberEvaluationDraft(assessment,scope,pick(invalid)).draft.text,expected);
});
