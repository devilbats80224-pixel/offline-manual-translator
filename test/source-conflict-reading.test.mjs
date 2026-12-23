import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolveSourceConflictDraft,admitSourceConflictCandidate,withoutDisputedTerms} from '../src/source-conflict-reading.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const noModel=()=>assert.fail('explicit printed product role must not need inference');
const terms=new Map([['ht1234','錯誤品名（HT1234）'],['target','靶材']]);
const context={maintenanceContext:true,documentMaintenanceContext:true};
test('same SKU with separate printed product roles translates each source independently, preserving count and grit',async()=>{
 const cases=[['HT1234 UltraSOLV Sponge','無塵清潔海綿'],['HT1234 MiraWIPE','高纖無塵布'],['(2) HT1234 360 Grit Diamond ScrubPAD','鑽石研磨墊']];
 const catalog=deriveConsumableTerms([{units:cases.map(([text])=>({text}))}]);assert.equal(catalogConflict(cases[0][0],catalog),'HT1234');
 for(const [source,meaning] of cases){const r=await resolveSourceConflictDraft(source,terms,catalog.conflicts,noModel,context);
  assert.ok(!r.untranslated&&r.review&&r.sourceConflict);assert.match(r.text,new RegExp(meaning));assert.match(r.text,/HT1234/u);assert.doesNotMatch(r.text,/錯誤品名/u);
  if(source.startsWith('(2)'))assert.match(r.text,/^\(2\) HT1234 360 Grit /u);
 }
 const terse=await resolveSourceConflictDraft('HT1234 RPS23',terms,catalog.conflicts,noModel,context);
 assert.equal(terse.text,'HT1234 RPS23');assert.equal(terse.untranslated,false);assert.equal(terse.issue,'source-conflict-literal');
 assert.equal(terms.get('ht1234'),'錯誤品名（HT1234）','exact source translation does not rewrite disputed dictionary');
});
test('same-role source-equivalent approved meanings do not trigger false conflict',()=>{
 const catalogue=deriveConsumableTerms([{units:[{text:'HT1234 UltraSOLV Sponge'}]}]);
 const result=resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:new Map([['ht1234','UltraSOLV 海綿墊']])});
 assert.equal(result.conflicts.size,0);assert.equal(scopedLexicalConflict('HT1234 UltraSOLV Sponge',result),null);assert.match(result.terms.get('ht1234'),/海綿/u);
});
test('local model sees exact source sentence and not discarded lookup; numeric/code mutation is rejected',async()=>{
 const source='The HT1234 bracket is on the shelf.';let calls=0;
 const r=await resolveSourceConflictDraft(source,terms,['ht1234'],async prompt=>{calls++;assert.equal(prompt,source);return '支架 HT1234 位於架上。';},context);
 assert.equal(calls,1);assert.equal(r.text,'支架 HT1234 位於架上。');assert.equal(r.untranslated,false);assert.ok(r.review&&r.sourceConflict&&!r.verifiedProcedure);
 const safe=withoutDisputedTerms(terms,['HT1234']);assert.equal(safe.has('ht1234'),false);assert.equal(safe.get('target'),'靶材');
 assert.equal(admitSourceConflictCandidate('HT1234 360 Grit Diamond ScrubPAD',{text:'HT1234 800 Grit 鑽石研磨墊'},context),null);
 assert.equal(admitSourceConflictCandidate('HT1234 UltraSOLV Sponge',{text:'HT1235 無塵清潔海綿'},context),null);
 assert.equal(admitSourceConflictCandidate(source,{text:source},context),null);
});
const overview='Use HT4500 RPS23 MiraSWAB® Flexible Tips Swab lightly dampened w/DI water to clean the RPS unit, reducing black particle levels. Follow by HT4500 RPS23 Linear MiraWIPE® Sponge cleaner to effectively remove particles from the edge and RPS ignitor. Finish the cleaning process with HT4500 RPS23 MiraWIPE® w/ string to eliminate any remaining';
const tail="particles. Utilize an N2 gun to blow into the inlet and outlet of the RPS area for approximately 3-5 minutes to ensure comprehensive drying. Foamtec's specially designed RPS Kit products are tailored for cleaning heavy buildup, while their specialty tools make it easy to access the RPS edge and ignitor areas.";
const stepRows=[
 'From the top of the RPS unit. Utilize lightly dampened HT4500 RPS23 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit top inlet in a Top- to-Down and focusing on cleaning the plasma ignition head at the bottom of the tube. Employ a rotating motion of the swab head while doing so.',
 'From the bottom of the RPS unit. Utilize lightly dampened HT4500 RPS23 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit Outlet in a Top-to-bottom, employ a rotating motion of the swab head while doing so.',
 'Gently place a string of the lightly dampened HT4500 RPS23 Linear MiraWIPE® sponge w/DI Water on the inlet of the RPS unit. Employ an air gun to direct the string from one end to the other, preparing it for the cleaning process.',
 'Execute the final cleaning step using the HT4500 RPS23 MiraWIPE® w/string.'
];
test('all five known disputed manufacturer rows and adjacent overview continuation translate by source role; no model or SKU association',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));
 for(const [i,source] of [overview,tail,...stepRows].entries()){
  const page=i<2?['Improved Procedure:',overview,tail]:['Step 2:',source];
  const r=await resolveSourceConflictDraft(source,terms,['ht4500'],noModel,{...context,nativePageLines:page});
  assert.equal(r.untranslated,false);assert.equal(r.verifiedProcedure,true);assert.ok(r.review&&r.sourceConflict);
  assert.equal((r.text.match(/HT4500 RPS23/gu)||[]).length,i===0?3:i===1?0:1);
  if(i===0){assert.match(r.text,/可彎式清潔棉棒.*條形清潔海綿.*帶繩高纖無塵布/u);assert.match(r.text,/清除剩餘的$/u);}
  if(i===1){assert.match(r.text,/^粒子。.*N2 .*3-5 分鐘/u);}
 }
 const missing=await renderText(overview,terms,async()=>'',{...context,nativePageLines:['Improved Procedure:',overview,'unrelated adjacent line']});assert.notEqual(missing.verifiedProcedure,true);
 const duplicate=await renderText(overview,terms,async()=>'',{...context,nativePageLines:['Improved Procedure:',overview,tail,overview]});assert.notEqual(duplicate.verifiedProcedure,true);
 const restricted=await renderText(overview,terms,async()=>'',{...context,nativePageLines:['Only after approval may the RPS unit be cleaned.','Improved Procedure:',overview,tail]});assert.equal(restricted.verifiedProcedure,undefined);assert.equal(restricted.review,true);
});
test('full, restored, partial, OCR, saved OCR and manual region call the source-conflict route; old hard-English shortcut is absent',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 for(const [a,b] of [['const contradicted=sourceConflictFor','else if(receipt[i].unresolved'],['const conflict=sourceConflictFor(u.text,j.docConsumables,terms);','revisedResults[k]=result'],['async function refreshConflictImageSection','function documentMaintenanceFor'],['const conflict=sourceConflictFor(u.text,catalog,terms);','const cacheKey=JSON.stringify'],['const tr=x.kind','if(!tr.sourceConflict'],['async function renderPatch','async function recognizeRegion']]){
  const first=app.indexOf(a),last=app.indexOf(b,first);assert.ok(first>=0&&last>first);assert.match(app.slice(first,last),/readPrintedConflict\(/u);
 }
 assert.doesNotMatch(app,/conflict\?\{text:(?:u|x)\.text,.*untranslated:true/u);
 assert.match(app,/!a\.privateReviewedSlot&&!a\.sourceConflict/u);
 assert.match(app,/!tr\.sourceConflict&&/u);
 assert.match(app,/!sourceConflictFor\(x\.source,job\.docConsumables,terms\)/u);
});
