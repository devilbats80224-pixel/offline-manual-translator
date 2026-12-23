import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalMiraWipeReading,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {rememberCorrection,isReviewedCorrection} from '../src/translation-memory.mjs';
import {renderText} from '../src/core.mjs';

test('each standalone branded consumable in an otherwise Chinese draft gets its approved reading',()=>{
 const source='Inspect the MiraWIPE® and replace the MiraWIPES if needed.';
 const draft='檢查 MiraWIPE®，必要時更換 MiraWIPES。';
 const expected='檢查 MiraWIPE® 高纖無塵布，必要時更換 MiraWIPES 高纖無塵布。';
 assert.equal(canonicalMiraWipeReading(source,draft),expected);
 assert.equal(refreshApprovedDomainReading(source,draft,[source]),expected);
 assert.equal(canonicalMiraWipeReading(source,expected),expected,'same already-correct reading must be idempotent');
 const scope='fab:amat-endura-degas';
 const memory=rememberCorrection([],{scope,source,translation:draft});
 assert.equal(isReviewedCorrection(memory,scope,source,expected),true,'memory lookup shares canonical association');
});

test('bare-brand fix retains literals, source count and existing translations without duplicating labels',()=>{
 const source='Inspect MiraWIPE® HT5790S and MiraWIPE at 2 mm. See https://example.com/MiraWIPE.';
 const draft='檢查 MiraWIPE® HT5790S 與 MiraWIPE，距離 2 mm。參閱 https://example.com/MiraWIPE.';
 const expected='檢查 MiraWIPE® 高纖無塵布 HT5790S 與 MiraWIPE 高纖無塵布，距離 2 mm。參閱 https://example.com/MiraWIPE.';
 assert.equal(canonicalMiraWipeReading(source,draft),expected);
 const paired='檢查 高纖無塵布（MiraWIPE®） HT5790S 與 MiraWIPE 高纖無塵布，距離 2 mm。參閱 https://example.com/MiraWIPE.';
 assert.equal(canonicalMiraWipeReading(source,paired),paired);
 const reversePair='檢查 高纖無塵布 MiraWIPE® HT5790S 與 MiraWIPE 高纖無塵布，距離 2 mm。參閱 https://example.com/MiraWIPE.';
 assert.equal(canonicalMiraWipeReading(source,reversePair),reversePair);
 const skuSource='Inspect MiraWIPE-ABC9 and MiraWIPE.';
 const skuDraft='檢查 MiraWIPE-ABC9 與 MiraWIPE。';
 assert.equal(canonicalMiraWipeReading(skuSource,skuDraft),'檢查 MiraWIPE-ABC9 與 MiraWIPE 高纖無塵布。');
 const extra='檢查 MiraWIPE® MiraWIPE。';
 assert.equal(canonicalMiraWipeReading('Inspect MiraWIPE®.',extra),extra,'ambiguous extra brand cannot invent an approved source relation');
 assert.equal(canonicalMiraWipeReading('Inspect a standard wiper.','檢查 MiraWIPE®。'),'檢查 MiraWIPE®。');
 assert.equal(canonicalMiraWipeReading('Inspect MiraWIPE®-ABC9 and MiraWIPE.','檢查 MiraWIPE®-ABC9 與 MiraWIPE。'),'檢查 MiraWIPE®-ABC9 與 MiraWIPE 高纖無塵布。');
 assert.equal(canonicalMiraWipeReading('Inspect MiraWIPE.','Inspect MiraWIPE.'),'Inspect MiraWIPE.','must not turn English-only fallback into a falsely translated draft');
 assert.equal(canonicalMiraWipeReading('See https://example.com/MiraWIPE','參閱 https://example.com/MiraWIPE'),'參閱 https://example.com/MiraWIPE');
});

test('fresh protected model path and restored draft converge to the same approved reading',async()=>{
 const source='Inspect the MiraWIPE® and replace the MiraWIPES if needed.';
 const oldDraft='檢查 MiraWIPE®，必要時更換 MiraWIPES。';
 const expected='檢查 MiraWIPE® 高纖無塵布，必要時更換 MiraWIPES 高纖無塵布。';
 let calls=0;
 const fresh=await renderText(source,new Map(),query=>{
  calls++;const anchors=[...query.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].map(x=>x[0]);
  assert.equal(anchors.length,2);return '檢查 '+anchors[0]+'，必要時更換 '+anchors[1]+'。';
 },{maintenanceContext:true});
 assert.equal(calls,1);assert.equal(Boolean(fresh.untranslated),false);assert.equal(fresh.text,expected);
 assert.equal(refreshApprovedDomainReading(source,oldDraft,[source]),fresh.text);
});

test('separator-bearing model IDs never acquire a Chinese suffix and both balanced parenthesis widths are idempotent',()=>{
 for(const model of ['MiraWIPE_ABC9','MiraWIPE.ABC9','ABC9_MiraWIPE','ABC9.MiraWIPE','MiraWIPE®-ABC9']){
  const source=`Inspect ${model} then MiraWIPE.`;
  const candidate=`檢查 ${model} 再檢查 MiraWIPE.`;
  assert.equal(canonicalMiraWipeReading(source,candidate),`檢查 ${model} 再檢查 MiraWIPE 高纖無塵布.`);
 }
 for(const [open,close] of [['（','）'],['(',')']]){
  const src='Inspect MiraWIPE and MiraWIPE.';
  const draft=`檢查 MiraWIPE${open}高纖無塵布${close} 與 高纖無塵布${open}MiraWIPE${close}。`;
  assert.equal(canonicalMiraWipeReading(src,draft),draft);
 }
});

test('legacy Chinese cloth synonyms in balanced label brackets normalize in place, not duplicated',()=>{
 const source='Inspect MiraWIPE® and MiraWIPE.';
 for(const [open,close] of [['（','）'],['(',')']]){
  const draft=`檢查 MiraWIPE® ${open}小型無塵擦拭布${close} 與 大型無塵布 ${open} MiraWIPE ${close}。`;
  const expected=`檢查 MiraWIPE® ${open}小型高纖無塵布${close} 與 大型高纖無塵布 ${open} MiraWIPE ${close}。`;
  assert.equal(canonicalMiraWipeReading(source,draft),expected);
  assert.equal(canonicalMiraWipeReading(source,expected),expected);
 }
 assert.equal(canonicalMiraWipeReading('Inspect MiraWIPE.','檢查 MiraWIPE（無塵布）。'),'檢查 MiraWIPE（高纖無塵布）。');
 assert.equal(canonicalMiraWipeReading('Inspect MiraWIPE.','檢查 MiraWIPE (無塵擦拭布).'),'檢查 MiraWIPE (高纖無塵布).');
});
