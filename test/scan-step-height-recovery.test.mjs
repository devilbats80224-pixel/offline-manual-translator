import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readScanStepHeightContract,acceptsScanStepHeight,renderScanStepHeight} from '../src/scan-step-height-recovery.mjs';

const source="1. Once the scan recipe and position have been set, double-check to ensure that the scan path won't pass over any vertical steps higher than 440 μm (e.g., deep etch features).";
const recordedPrimary="1. 掃描食譜和位置一旦確定,應進行重複檢查,以確保掃描路徑不會越過任何垂直步驟,高於440微米(例如深延特徵)。";
const recordedProtected="QZXMNAB000CDXZQ. 掃描食譜和位置一旦確定,將進行重複檢查,以確保掃描路徑不會越過任何垂直步驟,而高於QZXMNAB0001CDXZQ(例如深延特性)。";
test('marker-free step-height recovery protects exact printed unit, comparator, prohibition and example', async()=>{
 const calls=[];
 const t=await renderText(source,new Map(),s=>{
  calls.push(s);return /QZXMN/u.test(s)?recordedProtected:recordedPrimary;
 },{maintenanceContext:true});
 assert.equal(t.text,'1. 設定好掃描配方及位置後，請再次確認掃描路徑不會越過任何高度超過 440 μm 的垂直階差（例如深蝕刻結構）。');
 assert.equal(t.retryKind,'verified-scan-step-height');
 assert.equal(t.review,true);
 assert.equal(t.caution,true);
 assert.equal(t.untranslated,false);
 assert.deepEqual(calls,[],'independently verified complete canonical instruction never needs a model witness');
});
test('new source wording and a different choice of number, symbol and step preserves the bound', async()=>{
 const input="A.4 After the measurement recipe and measurement position are configured, verify that the measurement path must not cross any vertical steps taller than 125.5µm.";
 const t=await renderText(input,new Map(),s=>s);
 assert.equal(t.text,'A.4 設定好量測配方及位置後，請確認量測路徑不得越過任何高度超過 125.5µm 的垂直階差。');
 assert.equal(t.retryKind,'verified-scan-step-height');
});
test('qualified scope: never assume a negation, comparator, recipe or unsupported tail', async()=>{
 for(const input of [
  source.replace("won't","will"),
  source.replace('higher than','at least'),
  source.replace('scan path','wafer transfer path'),
  source.replace('scan path','measurement path'),
  source.replace('vertical steps','vertical grooves'),
  source.replace('Once','Before'),
  source.replace('have been set','have not been set'),
  source.replace('440 μm','+440 μm'),
  source.replace('440 μm','440'),
  source.replace('deep etch features','raised guides'),
  source+' Continue.',
 ]){
   const t=await renderText(input,new Map(),s=>s);
   assert.equal(t.retryKind,undefined,input);
   assert.equal(t.untranslated,true,input);
 }
});

test('independent target gate rejects candidate with same Han and numeral but flipped condition, action, quantity or object', ()=>{
 const spec=readScanStepHeightContract(source), ok=renderScanStepHeight(spec);
 assert.equal(acceptsScanStepHeight(spec,ok),true);
 for(const wrong of [
   ok.replace('位置後','位置前'),
   ok.replace('再次確認','確認'),
   ok.replace('不會越過','會越過'),
   ok.replace('垂直階差','垂直步驟'),
   ok.replace('高度超過','高度至少'),
   ok.replace('440 μm','440微米'),
   ok.replace('440 μm','400 μm'),
   ok.replace('深蝕刻結構','淺蝕刻結構'),
   ok.replace('掃描路徑','量測路徑'),
   ok.replace('（例如深蝕刻結構）',''),
 ])assert.equal(acceptsScanStepHeight(spec,wrong),false,wrong);
});

test('closed proof is renderable and can be reconstructed on reopen without trusting stored text', async()=>{
 const {preserveInstruction,verifySavedProcedure}=await import('../src/core.mjs');
 const t=await renderText(source,new Map(),()=>recordedPrimary);
 assert.equal(t.verifiedProcedure,true,'caution paint requires a typed independent proof');
 assert.equal(t.review,true,'proof is not a completed human review');
 assert.equal(preserveInstruction(source),true,'snapshot revalidation must not skip exact source');
 assert.equal(await verifySavedProcedure(source,t.text,new Map()),true);
 for(const candidate of [
   t.text.replace('超過','達到'),
   t.text.replace('不會越過','會越過'),
   t.text.replace('440 μm','440µm'),
   t.text+' 可以忽略前述限制。',
 ])assert.equal(await verifySavedProcedure(source,candidate,new Map()),false,candidate);
 assert.equal(await verifySavedProcedure(source.replace('higher than','lower than'),t.text,new Map()),false);
});

test('canonical short circuit never bypasses unknown nearby source',async()=>{
 let calls=0;
 const accepted=await renderText(source,new Map(),()=>{calls++;throw Error('unnecessary local model');},{maintenanceContext:true});
 assert.equal(accepted.verifiedProcedure,true);assert.equal(calls,0);
 const changed=source.replace('higher than','at least');
 const held=await renderText(changed,new Map(),text=>{calls++;return text;},{maintenanceContext:true});
 assert.ok(calls>0);assert.notEqual(held.retryKind,'verified-scan-step-height');
});
