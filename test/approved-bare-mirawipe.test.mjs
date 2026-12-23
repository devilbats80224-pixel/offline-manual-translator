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

test('exact source Linear sponge and with-string subtypes do not gain an additional generic cloth noun',()=>{
 const source='Use Linear MiraWIPE® sponge, then MiraWIPE® w/string, and compare MiraWIPE®.';
 const draft='使用 Linear MiraWIPE® 條形清潔海綿，再使用 MiraWIPE® 帶繩高纖無塵布，並比較 MiraWIPE®。';
 const expected='使用 Linear MiraWIPE® 條形清潔海綿，再使用 MiraWIPE® 帶繩高纖無塵布，並比較 MiraWIPE® 高纖無塵布。';
 assert.equal(canonicalMiraWipeReading(source,draft),expected);
 assert.equal(canonicalMiraWipeReading(source,expected),expected);
 // Exact source subtype, not merely a Chinese substring, licenses the role.
 assert.equal(canonicalMiraWipeReading('Use MiraWIPE® and MiraWIPE® w/string.','使用 MiraWIPE®，再使用 MiraWIPE® 帶繩高纖無塵布。'),'使用 MiraWIPE® 高纖無塵布，再使用 MiraWIPE® 帶繩高纖無塵布。');
 const reordered='先比較 MiraWIPE®，再使用 MiraWIPE® 條形清潔海綿。';
 assert.equal(canonicalMiraWipeReading('Use Linear MiraWIPE® sponge and compare MiraWIPE®.',reordered),reordered);
 const missing='使用 Linear MiraWIPE®，再比較 MiraWIPE®。';
 assert.equal(canonicalMiraWipeReading('Use Linear MiraWIPE® sponge and compare MiraWIPE®.',missing),missing);
 const missingString='使用 MiraWIPE®。';
 assert.equal(canonicalMiraWipeReading('Use MiraWIPE® w/string.',missingString),missingString);
});

test('fresh model protects the exact printed subtype and bare neighboring brand, and retries whole source at most once',async()=>{
 const source='Inspect Linear MiraWIPE® sponge and MiraWIPE® w/string, then compare MiraWIPE®.';
 const modelText=query=>{
  const anchors=[...query.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].map(x=>x[0]);
  assert.equal(anchors.length,3);
  assert.doesNotMatch(query,/\b(?:Linear|sponge|MiraWIPE|w\/string)\b/iu,'complete subtype and ordinary brand anchored before inference');
  return '檢查 '+anchors[0]+' 和 '+anchors[1]+'，再比較 '+anchors[2]+'。';
 };
 const expected='檢查 Linear MiraWIPE® 條形清潔海綿 和 MiraWIPE® 帶繩高纖無塵布，再比較 MiraWIPE® 高纖無塵布。';
 let calls=0;const fresh=await renderText(source,new Map(),query=>{calls++;return modelText(query);},{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls,1);assert.equal(fresh.text,expected);assert.equal(Boolean(fresh.untranslated),false);
 calls=0;const retried=await renderText(source,new Map(),query=>{calls++;return calls===1?'檢查耗材。':modelText(query);},{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls,2);assert.equal(retried.text,expected);assert.equal(retried.untranslated,false);assert.equal(retried.retryKind,'mira-wipe-source-subtype');assert.equal(retried.verifiedProcedure,false);assert.equal(retried.issue,undefined);
 calls=0;const refused=await renderText(source,new Map(),()=>{calls++;return '檢查耗材。';},{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls,2);assert.equal(refused.untranslated,true);assert.equal(refused.verifiedProcedure,false);assert.equal(refused.issue,'mira-wipe-subtype-unverified');
 assert.match(refused.text,/條形清潔海綿.*帶繩高纖無塵布/u,'handled subtype even on unresolved whole-sentence attempt');
});

test('source subtype retry uses the same admitted term index rather than trusting an arbitrary caller Map',async()=>{
 const {markDomainCandidateIndex}=await import('../src/domain-candidate-admission.mjs');
 const source='Inspect Linear MiraWIPE® sponge and the pump assembly.';
 let calls=0;
 const raw=await renderText(source,new Map([['pump assembly','舞蹈社']]),q=>{
  calls++;const anchors=[...q.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].map(m=>m[0]);
  assert.equal(anchors.length,1,'unapproved caller atom is never anchored, including retry');
  return calls===1?'檢查零件。':'檢查 '+anchors[0]+' 與幫浦組件。';
 },{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls,2);assert.equal(raw.untranslated,false);assert.match(raw.text,/條形清潔海綿.*幫浦組件/u);assert.doesNotMatch(raw.text,/舞蹈社/u);
 calls=0;const approved=markDomainCandidateIndex(new Map([['pump assembly','幫浦組件']]));
 const known=await renderText(source,approved,q=>{
  calls++;const anchors=[...q.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].map(m=>m[0]);
  assert.equal(anchors.length,2,'explicit approved custom atom retained');
  return calls===1?'檢查零件。':'檢查 '+anchors[0]+' 與 '+anchors[1]+'。';
 },{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls,2);assert.equal(known.untranslated,false);assert.match(known.text,/條形清潔海綿.*幫浦組件/u);
});
