import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';

const terms = new Map([['scan data','掃描資料'],['measurement data','量測資料']]);
const approvedSource='7.2.6 Save your scan data if you want to export it or access it later.';
// Same closed grammar with a previously unseen section number, so the
// actual retry path is exercised independently of an already approved row.
const knownSource=approvedSource.replace('7.2.6','7.2.8');
const knownRealOutput='7.2.8 如果您想匯出或稍後存取您的掃描資料，請儲存它。';

test('approved KLA exact independent reading reuses source meaning without a model or contextual retry',async()=>{
 const unexpected=()=>{throw Error('approved source should not call model or retry');};
 const r=await renderText(approvedSource,terms,unexpected,{maintenanceContext:true,contextualRetry:unexpected});
 assert.match(r.text,/^7\.2\.6 若您想匯出或稍後存取[,，]請儲存您的掃描資料。$/u);
 assert.notEqual(r.untranslated,true);assert.equal(r.sourceOnlyCandidate,true);assert.notEqual(r.verifiedProcedure,true);
});
test('unseen same-grammar preserve-source failure uses one contextual call without placeholder text', async ()=>{
  const baseCalls=[], fallback=[];
  const r=await renderText(knownSource,terms,async s=>{baseCalls.push(s);return s;},{
    maintenanceContext:true,
    contextualRetry:async x=>{fallback.push(x);return knownRealOutput;},
  });
  assert.equal(r.text,'7.2.8 如果您想匯出或稍後存取您的掃描資料，請儲存它。');
  assert.equal(r.untranslated,false);
  assert.equal(r.review,true);
  assert.equal(r.retryKind,'contextual-data-retention');
  assert.equal(baseCalls.length,1);
  assert.match(baseCalls[0],/^QZXMNAB\d{4}CDXZQ\.QZXMNAB\d{4}CDXZQ Save your QZXMNAB\d{4}CDXZQ if you want to export it or access it later\.$/u);
  assert.doesNotMatch(baseCalls[0],/scan data|7\.2\.8/u);
  assert.equal(fallback.length,1);
  assert.equal(fallback[0].source,knownSource);
  assert.deepEqual(fallback[0].protected,['7.2.8','scan data']);
  assert.deepEqual(fallback[0].role,{action:'save',object:'scan data',intent:['export','access'],later:'access'});
  assert.doesNotMatch(JSON.stringify(fallback),/QZXMN/u);
});

test('number, condition, object, both operations, timing and action are all independently demanded', async ()=>{
 for(const bad of [
  '7.2.9 如果您想匯出或稍後存取您的掃描資料，請儲存它。',
  '7.2.8 請儲存掃描資料，務必匯出或稍後存取它。',
  '7.2.8 如果您想匯出或稍後存取您的掃描資料，請刪除它。',
  '7.2.8 如果您想匯出或稍後存取您的掃描資料，請勿儲存。',
  '7.2.8 如果您想匯出或稍後存取您的掃描資料，請儲存設定。',
  '7.2.8 如果您想匯出並稍後存取您的掃描資料，請儲存它。',
  '7.2.8 如果您想匯出或現在存取您的掃描資料，請儲存它。',
  '7.2.8 如果您想匯出或稍後存取您的量測資料，請儲存它。',
  '7.2.8 如果您想匯出或稍後存取您的掃描資料，請儲存它。之後請刪除。',
 ]) {
   const r=await renderText(knownSource,terms,async s=>s,{maintenanceContext:true,contextualRetry:async()=>bad});
   assert.equal(r.untranslated,false,bad);
   assert.equal(r.retryKind,'verified-data-retention',bad);
   assert.match(r.text,/^7\.2\.8 如想匯出或稍後存取掃描資料，請儲存這份資料。$/u,bad);
 }
});

test('reuses another glossary object/verb pair and retains section-prefix order', async ()=>{
 const source='A.2 Save the measurement data if you need to print it or review it later.';
 const r=await renderText(source,terms,s=>s,{maintenanceContext:true,contextualRetry:async()=>'A.2 若您需要列印或稍後查看量測資料，請儲存它。'});
 assert.equal(r.untranslated,false);
 assert.match(r.text,/^A\.2 若您需要列印或稍後查看量測資料，請儲存它。$/u);
});

test('closed grammar works without runtime; unknown and safety cases do not enter it', async()=>{
 let retries=0;
 for(const source of [
  'Close the chamber cover before rotating the valve.',
  '7.2.8 Do not save the scan data if you want to export it or access it later.',
  '7.2.8 Save your unidentified calibration preset if you want to export it or access it later.',
  '7.2.8 Save your scan data if you want to export it or access it later unless the chamber is open.',
  '7.2.8 Save your scan data if you want to export it or access it later. Wait 5 s.',
 ])await renderText(source,terms,s=>s,{maintenanceContext:true,contextualRetry:async()=>{retries++;return knownRealOutput;}});
 assert.equal(retries,0);
 const old=await renderText(knownSource,terms,s=>s,{maintenanceContext:true});
 assert.equal(old.retryKind,'verified-data-retention');
 const bad=await renderText(knownSource,terms,s=>s,{maintenanceContext:true,contextualRetry:async()=>{throw Error('not available');}});
 assert.equal(bad.retryKind,'verified-data-retention');
});

test('already valid primary is not sent to the contextual backend', async ()=>{
 let retry=0;
 const r=await renderText(knownSource,terms,async input=>{
  const markers=input.match(/QZXMNAB\d{4}CDXZQ/gu);assert.equal(markers?.length,3);
  return `${markers[0]}.${markers[1]} 如果您想匯出或稍後存取您的${markers[2]}，請儲存它。`;
 },{maintenanceContext:true,contextualRetry:async()=>{retry++;return knownRealOutput;}});
 assert.equal(r.text,knownRealOutput);assert.notEqual(r.untranslated,true);
 assert.equal(retry,0);
});

test('also rejects weak primary that previously passed token and number checks', async()=>{
 const prior='7.2.8 如要匯出或稍後存取掃描資料，請刪除它。';
 const r=await renderText(knownSource,terms,async()=>prior,{maintenanceContext:true});
 assert.equal(r.retryKind,'verified-data-retention');
 assert.doesNotMatch(r.text,/刪除/u);
});

test('fixed UI object is inferred only in its closed grammatical scope, never overwrites custom vocabulary', async ()=>{
 const source='3.4 Save the measurement data if you need to print it or review it later.';
 assert.equal((await renderText(source,new Map(),s=>s)).retryKind,'verified-data-retention');
 let contextCount=0;
 const r=await renderText(source,new Map([['measurement data','用戶限定名稱']]),s=>s,{contextualRetry:async()=>{contextCount++;return knownRealOutput;}});
 assert.equal(contextCount,0);
 assert.equal(r.untranslated,true);
 assert.match(r.text,/用戶限定名稱/u);
});
