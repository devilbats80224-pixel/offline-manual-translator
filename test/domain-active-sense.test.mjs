import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary,renderText,tokens} from '../src/core.mjs';
import {domainCandidateIndex,admittedDomainCandidate,admitsDomainSentence,guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {approvedBackupDraft} from '../src/public-sentence-fallback.mjs';
import {naerEvidenceRows,naerEvidenceSource} from '../src/naer-public-evidence-data.mjs';
import {naerMaintenanceTerm} from '../src/public-maintenance-evidence.mjs';
import {readCorrections,serializeCorrections,findScopedCorrection,rememberCorrection} from '../src/translation-memory.mjs';

test('normal effective Fab/Litho lexical maps exclude unrelated dictionary senses at source and retain verified mechanical terms',()=>{
 for(const profile of ['fab','litho']){
  const defaults=parseGlossary(defaultTerms(profile)),current=new Map([...defaults,['traction tool','牽引工具'],['university','大學'],['etch tool','牽引工具'],['sample','大學'],['chamber wall','牽引工具']]);
  const old=new Map(current);
  assert.equal(old.get('etch tool'),'牽引工具');assert.equal(old.get('university'),'大學'); // prior normal raw resolver
  const {terms}=resolveScopedLexicalTerms({defaults,current});
  for(const key of ['traction tool','university','sample'])assert.equal(terms.has(key),false);
  assert.equal(terms.get('etch tool'),'蝕刻設備');assert.equal(terms.get('chamber wall'),'腔室壁');
  assert.equal(current.get('etch tool'),'牽引工具','do not overwrite historical input');
  const spans=tokens('Clean the etch tool and chamber wall.',current);
  assert.ok(spans.every(x=>!x.value.includes('牽引工具')));
  assert.equal(domainCandidateIndex(defaults),defaults,'no change to approved default maps');
 }
 assert.equal(admittedDomainCandidate('Yale University','耶魯大學'), '耶魯大學');
 assert.equal(admittedDomainCandidate('traction tool','牽引工具'),null);
});
test('actual whole-source model/fallback candidates cannot publish unsupported inserted senses, literal source names remain correct',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));
 for(const [source,bad,issue] of [
  ['Prepare the sample.','準備大學。','unsupported-institution-sense'],
  ['Inspect the sample.','檢查牽引工具。','unsupported-traction-tool-sense'],
 ]){
  assert.ok(translationIssues(source,bad).includes(issue));assert.equal(admitsDomainSentence(source,bad),false);
  const result=await renderText(source,terms,async()=>bad);
  assert.equal(result.untranslated,true);assert.equal(result.review,true);assert.equal(result.text.includes(bad),false);assert.ok(!/大學|牽引工具/u.test(result.text));
  assert.equal(approvedBackupDraft(source,bad),null);
 }
 let provider=0;const noModel=async()=>{provider++;throw Error('model must not be called for exact approved roles');};
 for(const [source,expected] of [['Etch tool','蝕刻設備'],['Chamber wall','腔室壁'],['Vacuum chamber','真空腔室'],['Wafer processing','晶圓處理'],['Vacuum pump','真空幫浦'],['Yale University Cleanroom','耶魯大學無塵室（Yale University Cleanroom）']]){
  const result=await renderText(source,terms,noModel);assert.ok(result.text.includes(expected));assert.equal(result.untranslated,undefined);
 }
 assert.equal(provider,0);
 assert.deepEqual(translationIssues('Yale University Cleanroom','耶魯大學無塵室'),[]);
 assert.ok(translationIssues('Read https://university.example/manual','閱讀大學 https://university.example/manual').includes('unsupported-institution-sense'));
 assert.deepEqual(translationIssues('Inspect the traction tool.','檢查牽引工具。'),[]);
});
test('active draft guard repairs only an approved exact atom and holds unsupported old snapshot text',()=>{
 const known=guardDomainSenseDraft('etch tool',{text:'牽引工具',verifiedProcedure:true});
 assert.equal(known.text,'蝕刻設備');assert.equal(known.verifiedProcedure,false);assert.equal(known.review,true);assert.equal(known.untranslated,false);
 for(const [source,expected] of [['Wafer','晶圓'],['MiraWIPE','高纖無塵布']]){
  const fixed=guardDomainSenseDraft(source,{text:'牽引工具',verifiedProcedure:true});
  assert.equal(fixed.text,expected);assert.equal(fixed.untranslated,false);assert.equal(fixed.verifiedProcedure,false);
 }
 const old={text:'準備大學。',verifiedProcedure:true,privateReviewedSlot:true,publicTechnicalToken:{},pageBoundRecovery:true};
 const pending=guardDomainSenseDraft('Prepare the sample.',old);
 assert.equal(pending.text,'Prepare the sample.');assert.equal(pending.untranslated,true);assert.equal(pending.verifiedProcedure,false);assert.equal(pending.privateReviewedSlot,undefined);assert.equal(pending.publicTechnicalToken,undefined);assert.equal(pending.pageBoundRecovery,undefined);
 assert.equal(old.text,'準備大學。');
});
test('legacy inactive wrong-sense corrections remain in exact archive bytes but cannot be applied or newly approved',()=>{
 const scope='fab:document-'+'a'.repeat(64),bad={scope,source:'Prepare the sample for inspection.',translation:'準備大學進行檢查。'},good={scope,source:'Inspect the wafer before cleaning.',translation:'清潔前檢查晶圓。'};
 const raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[bad,good]});
 assert.throws(()=>readCorrections(raw));
 const historical=readCorrections(raw,{contextual:'trusted-local'});
 assert.equal(historical.length,2);assert.deepEqual(JSON.parse(serializeCorrections(historical)).items,[bad,good]);
 assert.equal(findScopedCorrection(historical,scope,bad.source),null);assert.equal(findScopedCorrection(historical,scope,good.source),good.translation);
 assert.throws(()=>rememberCorrection(historical,bad));assert.equal(historical[0].translation,bad.translation);
});
test('only runtime-eligible NAER rows remain shipped; canonical dataset provenance and regeneration gate retained',async()=>{
 assert.equal(naerEvidenceRows.length,5);assert.equal(new Set(naerEvidenceRows.map(r=>r[0])).size,5);
 assert.deepEqual(naerEvidenceRows.map(r=>r[0]),['defect analysis','defect classification','defect inspection','defect reduction','vacuum seal']);
 assert.ok(naerEvidenceRows.every(([k,v,row])=>naerMaintenanceTerm(k)?.zh===v&&naerMaintenanceTerm(k)?.row===row));
 assert.equal(naerMaintenanceTerm('ammunition chamber'),null);assert.equal(naerMaintenanceTerm('university'),null);
 assert.equal(naerEvidenceSource.sha256,'c5e04a7c9d1d9dd618e89f9184f98def7986814cdbfee5b5edee3a862b90fb00');
 const approved=JSON.parse(await readFile(new URL('../src/naer-approved-maintenance-evidence.json',import.meta.url),'utf8'));assert.deepEqual(approved,naerEvidenceRows);
 const generator=await readFile(new URL('../scripts/build-naer-maintenance-evidence.py',import.meta.url),'utf8');
 assert.match(generator,/if en not in keys:/);assert.match(generator,/row_id != min\(options\[zh\]\)/);assert.match(generator,/hashlib\.sha256\(raw\)\.hexdigest\(\) != SHA/);
});

test('actual saved OCR refresh holds only unsupported historical reading, repairs exact known control, and preserves unrelated placement',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const first=app.indexOf('async function refreshConflictImageSection('),last=app.indexOf('function documentMaintenanceFor(',first);
 const actual=app.slice(first,last);
 const {refreshApprovedDomainReading}=await import('../src/approved-domain-relations.mjs');
 const {readPublicImageOcrObservations}=await import('../src/public-image-ocr-observations.mjs');
 const refresh=new Function('sourceConflictFor','readPrintedConflict','maintenanceContext','refreshApprovedDomainReading','guardDomainSenseDraft','readPublicImageOcrObservations',actual+'\nreturn refreshConflictImageSection;')
  (()=>false,()=>{throw Error('unexpected conflict route')},()=>false,refreshApprovedDomainReading,guardDomainSenseDraft,readPublicImageOcrObservations);
 const box={i:2,box:[10,10,20,20],figure:[0,0,40,40]};
 const yale={lines:['Yale University Cleanroom','Wafer'],result:['牽引工具','晶圓'],labelBoxes:[{...box,i:0},{...box,i:1}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0}};
 const refreshedYale=await refresh(yale,[],new Map(),new Map(),()=>{throw Error('no model for known correction')});
 assert.deepEqual(refreshedYale.result,['耶魯大學無塵室（Yale University Cleanroom）','晶圓']);
 assert.deepEqual(refreshedYale.labelBoxes,[yale.labelBoxes[1]],'stale Yale placement invalidated, unrelated exact placement retained');
 assert.equal(refreshedYale.review,true);assert.equal(refreshedYale.imageReview.unplaced,1);assert.equal(refreshedYale.imageReview.untranslated,0);
 assert.equal(yale.labelBoxes.length,2);

 const section={lines:['Prepare the sample.','etch tool','Wafer','Yale University Cleanroom','MiraWIPE'],result:['準備大學。','牽引工具','晶圓','牽引工具','大學'],labelBoxes:[{...box,i:0},{...box,i:1},box,{...box,i:3},{...box,i:4}],imageReview:{images:1,labels:5,uncertain:0,untranslated:0}};
 const next=await refresh(section,[],new Map(),new Map(),()=>{throw Error('no model for known correction')});
 assert.deepEqual(next.result,['Prepare the sample.','蝕刻設備','晶圓','耶魯大學無塵室（Yale University Cleanroom）','高纖無塵布']);assert.deepEqual(next.unresolved,[true,false,false,false,false]);assert.deepEqual(next.labelBoxes,[box]);
 assert.deepEqual(section.result,['準備大學。','牽引工具','晶圓','牽引工具','大學']);assert.equal(section.labelBoxes.length,5);
});
test('actual selected-region source route uses the same guarded core and marks unsupported model sense',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),first=app.indexOf('async function renderPatch('),last=app.indexOf('async function recognizeRegion(',first);
 const actual=app.slice(first,last),{splitLong}=await import('../src/core.mjs');
 const run=new Function('termsFor','activeGlossary','splitLong','sourceConflictFor','readPrintedConflict','session','maintenanceContext','renderText',actual+'\nreturn renderPatch;')(
  ()=>parseGlossary(defaultTerms('fab')),()=>'',splitLong,()=>false,()=>{throw Error('unexpected conflict')},{translate:async()=> '準備大學。'},()=>false,renderText);
 const r=await run('Prepare the sample.',{docConsumables:new Map()});assert.equal(r.review,true);assert.doesNotMatch(r.translation,/大學/u);
 assert.match(app,/const sense=guardDomainSenseDraft\(u\.text,\{text:relation/);
 assert.match(app,/if\(!sense.issue&&\(relation!==null\|\|foreignHome\)\)revisedUnresolved/);
 assert.match(app,/let a=guardDomainSenseDraft\(u\.text,text===draft.text/);
});
