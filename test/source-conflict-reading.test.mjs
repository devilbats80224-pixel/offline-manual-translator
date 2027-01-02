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
test('printed Diamond ScrubTIP is a diamond abrasive tip even when the exact SKU catalogue disagrees',async()=>{
 const wrong=new Map([['ht179080','800 號碳化矽研磨頭（HT179080）']]);
 for(const id of ['HT179080','HT179080D']){
  const source=id+' 800 Grit Diamond ScrubTIP';
  const r=await resolveSourceConflictDraft(source,wrong,['ht179080','ht179080d'],noModel,context);
  assert.equal(r.text,id+' 800 Grit 鑽石研磨頭（Diamond ScrubTIP）');
  assert.ok(!r.untranslated&&r.sourceConflict&&r.review);
  assert.doesNotMatch(r.text,/灌木|碳化矽/u);
 }
 assert.equal(wrong.get('ht179080'),'800 號碳化矽研磨頭（HT179080）');
});
test('all explicit printed abrasive shapes use one grade-preserving source grammar before any catalogue substitution',async()=>{
 const {readPrintedAbrasiveRole}=await import('../src/supply-labels.mjs');
 for(const [shape,meaning] of [['PAD','研磨墊'],['BELT','研磨帶'],['TIP','研磨頭'],['DISK','研磨盤']])for(const material of ['Diamond','Silicon Carbide',''])for(const prefix of ['','(2) ','• (2) ']){
  const brand=(material?material+' ':'')+'Scrub'+shape+'®',s=prefix+'HT1234 360 Grit '+brand;
  const target=prefix+'HT1234 360 Grit '+(material==='Diamond'?'鑽石':material==='Silicon Carbide'?'碳化矽':'')+meaning+'（'+brand+'）';
  assert.equal(readPrintedAbrasiveRole(s),target);
  const normal=await renderText(s,new Map([['ht1234','錯誤產品（HT1234）']]),noModel,context);assert.equal(normal.text,target);
  const conflict=await resolveSourceConflictDraft(s,terms,['ht1234'],noModel,context);assert.equal(conflict.text,target);assert.equal(conflict.untranslated,false);
 }
 assert.equal(readPrintedAbrasiveRole('HT4580D ScrubPAD'),null,'bare SKU keeps the verified catalogue reuse workflow');
});
test('actual TEL counted bare-grade roles translate exactly without inventing a diamond material',async()=>{
 const fixtures=[['• (14) HT4528D-1 280 Grit ScrubPAD','• (14) HT4528D-1 280 Grit 研磨墊（ScrubPAD）'],['• (4) HT4536D-1 360 Grit ScrubPAD','• (4) HT4536D-1 360 Grit 研磨墊（ScrubPAD）'],['• (1) HT4536DW-5 360 Grit ScrubBELT®','• (1) HT4536DW-5 360 Grit 研磨帶（ScrubBELT®）']];
 for(const [source,target] of fixtures){const r=await renderText(source,parseGlossary(defaultTerms('fab')),noModel,context);assert.equal(r.text,target);assert.ok(!r.untranslated);assert.doesNotMatch(r.text,/鑽石|碳化矽/u);}
 const {readPrintedAbrasiveRole}=await import('../src/supply-labels.mjs');
 for(const unrelated of ['The gardener uses a scrub tip.','HT1234 360 Grit ScrubTIP browser extension','HT1234 ScrubPAD','HT1234 360 Grit ScrubTIP not approved'])assert.equal(readPrintedAbrasiveRole(unrelated),null);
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
 for(const [a,b] of [['const contradicted=sourceConflictFor','const target=restoredRow.result[k];'],['const conflict=sourceConflictFor(u.text,j.docConsumables,terms);','revisedResults[k]=result'],['async function refreshConflictImageSection','function documentMaintenanceFor'],['const conflict=sourceConflictFor(u.text,catalog,terms);','const cacheKey=JSON.stringify'],['const rawDraft=x.kind','finishRawFigureCandidate(rawFigureAttempt'],['async function renderPatch','async function recognizeRegion']]){
  const first=app.indexOf(a),last=app.indexOf(b,first);assert.ok(first>=0&&last>first,a+' → '+b);assert.match(app.slice(first,last),/readPrintedConflict\(/u,a+' → '+b);
 }
 assert.doesNotMatch(app,/conflict\?\{text:(?:u|x)\.text,.*untranslated:true/u);
 // Historical pending collection is retired; live association admission still
 // requires current verified semantics, no source conflict and genuine commit.
 assert.doesNotMatch(app,/\$\('learning-collect'\)\.checked/u);
 assert.doesNotMatch(app,/appendLearning(?:Hint|Queue)\(/u);
 const offer=app.match(/if\((!isOfficeSourceDocument\(j\.doc\)&&a\.verifiedProcedure===true&&!a\.pageBoundRecovery&&!a\.review&&!a\.issue&&remembered===null&&builtinText===null&&autoHit===null&&\s*j\.automaticScope&&memoryOption\.checkbox\.checked)\)\s*offerAutomaticProposal/u);
 assert.ok(offer,'current automatic association starts only with verified current ordinary target');
 const mayOffer=new Function('j','a','remembered','builtinText','autoHit','memoryOption','isOfficeSourceDocument','return '+offer[1]);
 const invoke=(a,remembered=null)=>mayOffer({doc:{},automaticScope:'scope'},a,remembered,null,null,{checkbox:{checked:true}},()=>false);
 assert.equal(invoke({verifiedProcedure:true}),true);
 assert.equal(invoke({verifiedProcedure:true,review:true,sourceConflict:true,issue:'source-role-disagreement'}),false);
 assert.equal(invoke({verifiedProcedure:true,pageBoundRecovery:true}),false);
 assert.equal(invoke({verifiedProcedure:true},'existing'),false);
 assert.match(app,/a\.sourceConflict===true&&a\.review===true&&a\.verifiedProcedure===true&&a\.issue==='source-role-disagreement'&&!a\.untranslated&&reviewedConflictAssociation\?\.receipt\.text===a\.text/u);
 assert.match(app,/let tr=figureNumericDraftCurrent\(x\.text,guardDomainSenseDraft\(x\.text,rawDraft\)\)/u);
 assert.match(app,/!tr\.sourceConflict&&/u);
 assert.match(app,/!sourceConflictFor\(x\.source,job\.docConsumables,terms\)/u);
});

test('exact retained Fo18 and Fo28 conflicts only affect three printed roles, not whole installed manuals',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {detectDocumentProfile}=await import('../src/document-profile.mjs'),{applyCatalogFacts}=await import('../src/public-catalog.mjs'),{reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs'),{verifiedPublicSource}=await import('../src/verified-public-query.mjs');
 const expected=new Map([['foamtec-18:1:26','• (1) HT179080 800 Grit 鑽石研磨頭（Diamond ScrubTIP®）'],['foamtec-28:1:19','• (1) HT4580D 800 Grit 鑽石研磨墊（Diamond ScrubPAD）'],['foamtec-28:1:23','• (1) HT4580DW-5 800 Grit 鑽石研磨帶（Diamond ScrubBelt®）']]);
 const found=new Map();
 for(const p of packs.filter(p=>['foamtec-18','foamtec-28'].includes(p.id))){
  const sections=p.nativeSkeleton.map(s=>({...s,units:s.units.map(u=>({...u,text:u.orig}))})),profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),r=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,p.rawSHA),reviewedAuthoritative:!!verifiedPublicSource(p.rawSHA)}),conflicts=new Set([...catalogue.conflicts,...r.conflicts]);
  for(const [i,s] of sections.entries())for(const [n,u] of s.units.entries())if(catalogConflict(u.text,catalogue)||scopedLexicalConflict(u.text,r)){
   const result=await resolveSourceConflictDraft(u.text,r.terms,conflicts,noModel,{...context,nativePageLines:s.units.map(u=>u.text)});
   assert.ok(!result.untranslated&&result.sourceConflict&&result.review);found.set(p.id+':'+(i+1)+':'+n,result.text);
  }
 }
 const corrected=expected.get('foamtec-28:1:19'),p=packs.find(p=>p.id==='foamtec-28'),source=p.nativeSkeleton[0].units[19].orig,lines=p.nativeSkeleton[0].units.map(u=>u.orig);
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs');
 assert.equal(readAcceptedPageAssociation({edition:p.rawSHA,page:1,kind:'body',source})?.translation,corrected);
 assert.equal(readApprovedDomainRelation(source,lines,{documentDigest:p.rawSHA,sourcePage:1,sourceOrdinal:19}),corrected);
 assert.equal(p.body[0].result[19],corrected);
 assert.equal(found.has('foamtec-28:1:19'),false,'retired contradictory lexical candidate no longer triggers a false conflict');
 expected.delete('foamtec-28:1:19');assert.deepEqual(found,expected);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),restore=app.slice(app.indexOf('async function restoreBundledDraftReading'),app.indexOf('async function prepareLazyDraftPage'));
 assert.doesNotMatch(restore,/return held\('(body|figure)-override'\)/u);
 assert.match(restore,/if\(!change&&sourceConflictFor\(u\.text,catalog,termMap\)\)\{\s*const fresh=await readPrintedConflict/u);
 assert.match(restore,/if\(!change&&sourceConflictFor\(line,catalog,termMap\)\)\{[\s\S]*?const fresh=await readPrintedConflict/u);
});
