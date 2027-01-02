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
import {readCorrections,serializeCorrections,findScopedCorrection,rememberCorrection,isReviewedCorrection} from '../src/translation-memory.mjs';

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
 const actual=app.slice(first,last),{splitLong}=await import('../src/core.mjs'),{requestMeta}=await import('../src/local-model-request-observation.mjs'),{modelInputForOwnedSource}=await import('../src/source-semantic-group.mjs');
 const {actualMarianCapacityHold}=await import('../src/actual-model-capacity-source.mjs');
 const run=new Function('actualMarianCapacityHold','termsFor','activeGlossary','splitLong','modelInputForOwnedSource','sourceConflictFor','readPrintedConflict','session','maintenanceContext','renderText','requestMeta',actual+'\nreturn renderPatch;')(
  actualMarianCapacityHold,()=>parseGlossary(defaultTerms('fab')),()=>'',splitLong,modelInputForOwnedSource,()=>false,()=>{throw Error('unexpected conflict')},{translate:async()=> '準備大學。'},()=>false,renderText,requestMeta);
 const r=await run('Prepare the sample.',{docConsumables:new Map()});assert.equal(r.review,true);assert.doesNotMatch(r.translation,/大學/u);
 assert.match(app,/const sense=guardDomainSenseDraft\(u\.text,\{text:relation/);
 assert.match(app,/if\(!sense.issue&&\(relation!==null\|\|foreignHome\)\)revisedUnresolved/);
 // The only commit-time special route is the actual native split/clip
 // source-only held record. Execute the real current row-selection seam;
 // ordinary drafts must still pass through the domain guard.
 const start=app.indexOf('const originalTarget=draft.untranslated?draft.text:canonicalMiraWipeReading(u.text,draft.text);'),
  end=app.indexOf('const publicTechnicalValid=',start);
 assert.ok(start>=0&&end>start);
 const {canonicalMiraWipeReading}=await import('../src/approved-domain-relations.mjs');
 const {splitClipHeldPhysicalDraft}=await import('../src/native-split-clip-runtime.mjs');
 const guardedCalls=[];
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const commit=new Function('canonicalMiraWipeReading','guardDomainSenseDraft','u','draft','syntheticPublic','remembered','reviewedMemoryOverride','j','terms','projectRequiredTerminology',app.slice(start,end)+'\nreturn a;');
 const apply=(u,draft)=>commit(canonicalMiraWipeReading,(source,value)=>{guardedCalls.push([source,value]);return guardDomainSenseDraft(source,value);},u,draft,false,null,()=>false,{},parseGlossary(defaultTerms('fab')),projectRequiredTerminology);
 const ordinary={text:'Prepare the sample.'},bad={text:'準備大學。',verifiedProcedure:true};
 const checked=apply(ordinary,bad);
 assert.equal(guardedCalls.length,1);assert.deepEqual(guardedCalls[0],[ordinary.text,bad]);
 assert.equal(checked.text,ordinary.text);assert.equal(checked.issue,'unsupported-institution-sense');assert.equal(checked.untranslated,true);assert.equal(checked.verifiedProcedure,false);
 const safe={text:'晶圓',review:false},good={text:'Wafer'};
 assert.equal(apply(good,safe),safe);assert.equal(guardedCalls.length,2);
 const physical={text:'PrintedPrinted'},held=splitClipHeldPhysicalDraft(physical,null,null,1).a;
 assert.equal(apply(physical,held),held);assert.equal(guardedCalls.length,2);
 assert.equal(held.text,physical.text);assert.equal(held.untranslated,true);assert.equal(held.review,true);assert.equal(held.sourceOnlyCandidate,true);
 assert.match(app,/if\(!splitClipPageCurrent\(\)\)throw Error/);
 assert.match(app,/if\(a\.nativeContinuedParagraph\|\|a\.nativeSplitClip\|\|a\.nativeRawReconstructedBody\)u\.put\(null\)/);
});

test('official TEL LITHIUS CLEANTRACK identity is literal only, not a wrong chemical or generic procedure',async()=>{
 const source='TEL LITHIUS CLEANTRACK',bad='TEL 利硫磷清潔軌道',issue='printed-equipment-model-identity',scope='fab:document-'+'a'.repeat(64);
 const {safeLabels,verifyAutomaticRelation}=await import('../src/core.mjs'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs'),{screenReading}=await import('../src/upload-coverage.mjs');
 assert.equal(safeLabels(source),source);assert.deepEqual(printedLiteralPolicy(source),{role:'known-equipment-model',preserve:true,approved:true});
 assert.equal(screenReading(source,source).state,'exact-printed-literal');
 assert.deepEqual(translationIssues(source,bad),[issue]);assert.equal(screenReading(source,bad).state,'quality-screen');
 assert.equal(admitsDomainSentence(source,bad),false);assert.equal(approvedBackupDraft(source,bad),null);assert.equal(admittedDomainCandidate(source,bad),null);
 const terms=new Map([...parseGlossary(defaultTerms('fab')),['tel lithius cleantrack',bad],['lithius','利硫磷'],['cleantrack','清潔軌道']]);
 const approved=domainCandidateIndex(terms);
 for(const k of ['tel lithius cleantrack','lithius','cleantrack'])assert.equal(approved.has(k),false);
 assert.equal(terms.get('tel lithius cleantrack'),bad);
 let called=0;const fresh=await renderText(source,terms,()=>{called++;return bad;},{maintenanceContext:true});
 assert.equal(fresh.text,source);assert.equal(called,0);assert.equal(fresh.review,false);assert.notEqual(fresh.verifiedProcedure,true);
 assert.equal(await verifyAutomaticRelation(source,source,terms,{documentScope:scope}),false);
 const restored=guardDomainSenseDraft(source,{text:bad,verifiedProcedure:true,privateReviewedSlot:true,pageBoundRecovery:true});
 assert.equal(restored.text,source);assert.equal(restored.untranslated,false);assert.equal(restored.verifiedProcedure,false);assert.equal(restored.privateReviewedSlot,undefined);assert.equal(restored.issue,issue);
 const item={scope,source:'Inspect the TEL LITHIUS CLEANTRACK before maintenance.',translation:'保養前檢查 TEL 利硫磷清潔軌道。'},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[item]});
 assert.throws(()=>readCorrections(raw));const archived=readCorrections(raw,{contextual:'trusted-local'});assert.equal(archived.length,1);
 assert.equal(findScopedCorrection(archived,scope,item.source),null);assert.throws(()=>rememberCorrection(archived,item));assert.equal(archived[0].translation,item.translation);
 for(const text of ['TEL LITHIUS CLEANTRACK inspection','Inspect the TEL LITHIUS CLEANTRACK.', 'TEL LITHIUS CLEANTRACK PM','TEL LITHIUS CLEANTRACK2','LITHIUS CLEANTRACK','UNKNOWN MODEL'])assert.equal(printedLiteralPolicy(text).approved,false);
 const prose='The TEL LITHIUS CLEANTRACK is idle.',good='TEL LITHIUS CLEANTRACK 處於閒置狀態。';
 assert.equal(screenReading(prose,prose).state,'unchanged-needs-role-review');assert.equal(screenReading(prose,good).state,'reading-screen-clear');
 for(const wrong of ['TEL 利硫磷清潔軌道處於閒置狀態。','TEL LITHIUS CLEAN TRACK 處於閒置狀態。','TEL LITHIUS CLEANTRACK TEL LITHIUS CLEANTRACK 處於閒置狀態。','設備處於閒置狀態。']){
  assert.ok(translationIssues(prose,wrong).includes(issue));assert.equal(admitsDomainSentence(prose,wrong),false);
  const result=guardDomainSenseDraft(prose,{text:wrong,verifiedProcedure:true});assert.equal(result.text,prose);assert.equal(result.untranslated,true);assert.equal(result.verifiedProcedure,false);
 }
 called=0;const rendered=await renderText(prose,new Map(),prompt=>{called++;assert.ok(!prompt.includes(source));const marker=prompt.match(/QZXMNAB\d{4}CDXZQ/u)?.[0];assert.ok(marker);return good.replace(source,marker);},{allowSentenceRetry:false,allowInstructionRetry:false});
 assert.ok(called>0);assert.equal(rendered.text,good);assert.notEqual(rendered.untranslated,true);
});

test('Lithius and CLEANTRACK model context survives normalized term, active correction and token retrieval',async()=>{
 const issue='printed-equipment-model-identity',scope='fab:document-'+'a'.repeat(64);
 const {screenReading}=await import('../src/upload-coverage.mjs');
 for(const [source,bad] of [
  ['lithius inspection','利硫磷檢查'],
  ['cleantrack inspection','清潔軌道檢查'],
  ['tel lithius cleantrack inspection','設備檢查'],
  ['Lithius model is idle.','設備型號處於閒置狀態。'],
  ['CLEANTRACK model is idle.','設備型號處於閒置狀態。'],
  ['Lithius tools are idle.','設備處於閒置狀態。'],

  ['Inspect the Lithius before maintenance.','保養前檢查利硫磷。'],
  ['Inspect the CLEANTRACK before maintenance.','保養前檢查清潔軌道。'],
  ['Inspect TEL Lithius Cleantrack before maintenance.','保養前檢查設備。'],
  ['Inspect TEL Lithius Cleantrack before maintenance.','保養前檢查 TEL LITHIUS CLEANTRACK。'],
  ['Inspect TEL Lithius Cleantrack before maintenance.','保養前檢查 TEL Lithius Cleantrack TEL Lithius Cleantrack。'],
 ]){
  assert.ok(translationIssues(source,bad).includes(issue));assert.equal(admitsDomainSentence(source,bad),false);assert.equal(screenReading(source,bad).state,'quality-screen');
  const map=new Map([[source.toLowerCase(),bad]]);assert.equal(domainCandidateIndex(map).size,0);assert.equal(admittedDomainCandidate(source,bad),null);
  const spans=tokens(source,map);assert.ok(spans.length>0);assert.ok(spans.every(x=>x.value===x.old),'only exact source identity survives, not contaminated glossary token');
  const draft=guardDomainSenseDraft(source,{text:bad,verifiedProcedure:true});assert.equal(draft.text,source);assert.equal(draft.untranslated,true);
  if(source.match(/[A-Za-z]+/gu).length>=4){
   const entry={scope,source,translation:bad},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[entry]});
   assert.throws(()=>readCorrections(raw));const saved=readCorrections(raw,{contextual:'trusted-local'});
   assert.equal(saved.length,1);assert.equal(findScopedCorrection(saved,scope,source),null);assert.throws(()=>rememberCorrection(saved,entry));
  }
 }
 for(const [source,good] of [
  ['Inspect the Lithius before maintenance.','保養前檢查 Lithius。'],
  ['Lithius model is idle.','Lithius 型號處於閒置狀態。'],
  ['CLEANTRACK model is idle.','CLEANTRACK 型號處於閒置狀態。'],
  ['Lithius tools are idle.','Lithius 設備處於閒置狀態。'],

  ['Inspect the CLEANTRACK before maintenance.','保養前檢查 CLEANTRACK。'],
  ['Inspect TEL Lithius Cleantrack before maintenance.','保養前檢查 TEL Lithius Cleantrack。'],
  ['Inspect CLEANTRACK and clean the track.','檢查 CLEANTRACK 並清潔軌道。'],
  ['Clean the track before maintenance.','保養前清潔軌道。'],
  ['Inspect the chemical before maintenance.','保養前檢查化學品。'],
 ]){
  assert.deepEqual(translationIssues(source,good),[]);assert.equal(admitsDomainSentence(source,good),true);assert.equal(screenReading(source,good).state,'reading-screen-clear');
  const stored=rememberCorrection([],{scope,source,translation:good});assert.equal(findScopedCorrection(stored,scope,source),good);
 }
 // Standard singular/plural role nouns are closed words, not a substring
 // guess or a blanket exemption for a partial name.
 for(const role of ['model','models','machine','machines','tool','tools','coater','coaters','developer','developers','chamber','chambers','module','modules']){
  const source='Lithius '+role+' remains idle.',wrong='設備處於閒置狀態。',good='Lithius 設備處於閒置狀態。';
  assert.ok(translationIssues(source,wrong).includes(issue));assert.equal(admitsDomainSentence(source,wrong),false);
  assert.equal(admittedDomainCandidate(source,wrong),null);assert.deepEqual(tokens(source,new Map([[source.toLowerCase(),wrong]])).map(t=>t.value),['Lithius']);
  assert.equal(admitsDomainSentence(source,good),true);
 }
 assert.ok(translationIssues('Inspect CLEANTRACK and clean the track.','檢查清潔軌道（CLEANTRACK）並清潔軌道。').includes(issue));
 assert.equal(tokens('Read https://example.test/Lithius before maintenance.',new Map()).length,0);
 assert.equal(tokens('Inspect TEL Lithius Cleantrack before maintenance.',new Map([['tel lithius cleantrack inspection','設備檢查']]))[0].value,'TEL Lithius Cleantrack');
});

test('prior exact official LITHIUS Pro Z catalogue entity outranks a partial model token',()=>{
 const issue='printed-equipment-model-identity',terms=parseGlossary(defaultTerms('fab'));
 for(const name of ['LITHIUS Pro™ Z','LITHIUS Pro Z','Lithius Pro™ Z']){
  const source='Inspect the '+name+' before maintenance.',value='塗布顯影設備（'+name+'）',correct='保養前檢查 '+value+'。';
  assert.deepEqual(tokens(source,terms).filter(x=>x.old.toLowerCase().startsWith('lithius')).map(x=>[x.old,x.value]),[[name,value]]);
  assert.equal(admittedDomainCandidate(name,'塗布顯影設備'),'塗布顯影設備');
  assert.equal(admittedDomainCandidate(name,'利硫磷'),null);
  assert.deepEqual(translationIssues(source,correct),[]);
  assert.equal(admitsDomainSentence(source,correct),true);
  const contaminated=new Map([[name.toLowerCase(),'利硫磷']]);
  assert.equal(domainCandidateIndex(contaminated).size,0);
  assert.deepEqual(tokens(source,contaminated).filter(x=>x.old.toLowerCase().startsWith('lithius')).map(x=>[x.old,x.value]),[[name,value]]);
  for(const bad of ['保養前檢查塗布顯影設備。','保養前檢查 LITHIUS。','保養前檢查 '+name.replace(/Z$/u,'V')+'。','保養前檢查 '+name+' '+name+'。']){
   assert.ok(translationIssues(source,bad).includes(issue));assert.equal(admitsDomainSentence(source,bad),false);
  }
 }
});

test('attached unknown model variants remain whole opaque unresolved identities, never catalogue prefixes or active memory',async()=>{
 const issue='printed-equipment-model-identity',terms=parseGlossary(defaultTerms('fab')),scope='fab:document-'+'a'.repeat(64);
 const {equipmentModelSpans}=await import('../src/domain-source-sense.mjs');
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');
 for(const name of ['LITHIUS Pro Z-300','LITHIUS Pro Z_300','LITHIUS Pro Z/300','LITHIUS Pro Z.300','LITHIUS Pro Z300','LITHIUS Pro Z™','LITHIUS Pro Z®','ABC-LITHIUS Pro Z','ABC_LITHIUS Pro Z','ABC/LITHIUS Pro Z','ABC™LITHIUS Pro Z','LITHIUS Pro Z Z','LITHIUS Pro Z Pro Z','TEL LITHIUS CLEANTRACK Pro Z']){
  const source='Inspect '+name+' before maintenance.',good='保養前檢查 '+name+'。';
  assert.equal(printedLiteralPolicy(name).approved,false);
  assert.deepEqual(equipmentModelSpans(name).map(x=>[x.old,x.value]),[[name,name]]);
  // The bundled exact catalogue key must not be recovered as a shorter
  // prefix by ordinary glossary tokenization.
  assert.deepEqual(tokens(source,terms).filter(x=>/lithius/iu.test(x.old)).map(x=>[x.old,x.value]),[[name,name]]);
  assert.ok(translationIssues(source,good).includes(issue));assert.equal(admitsDomainSentence(source,good),false);
  assert.equal(admittedDomainCandidate(name,'塗布顯影設備'),null);
  assert.equal(admittedDomainCandidate(name,name),null);
  const entry={scope,source,translation:good},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[entry]});
  assert.throws(()=>readCorrections(raw));assert.equal(findScopedCorrection(readCorrections(raw,{contextual:'trusted-local'}),scope,source),null);
  assert.throws(()=>rememberCorrection([],entry));
 }
 for(const source of ['Inspect LITHIUS Pro Z, then stop.','Inspect LITHIUS Pro Z.','Inspect (LITHIUS Pro Z) before maintenance.','Inspect LITHIUS Pro Z before maintenance.']){
  assert.deepEqual(equipmentModelSpans(source).map(t=>[t.old,t.value]),[['LITHIUS Pro Z','塗布顯影設備（LITHIUS Pro Z）']]);
  assert.ok(!translationIssues(source,'檢查 LITHIUS Pro Z。').includes(issue));
 }
 for(const name of ['TEL LITHIUS CLEANTRACK','LITHIUS Pro Z','LITHIUS Pro™ Z']){
  const source='Inspect '+name+' before maintenance.';
  for(const suffix of [' Z',' Pro Z','™','-300','_300','/300','300']) {
   const altered='保養前檢查 '+name+suffix+'。';
   assert.ok(translationIssues(source,altered).includes(issue));assert.equal(admitsDomainSentence(source,altered),false);
   assert.equal(admittedDomainCandidate(source,altered),null);
  }
 }
});

test('first mixed equipment prose inference protects exact model, rejects corrupt markers and unchanged surrounding prose',async()=>{
 const model='TEL Lithius Cleantrack',source='The '+model+' is idle.',options={allowSentenceRetry:false,allowInstructionRetry:false};
 const seen=[];const marker=q=>{assert.ok(!q.includes(model));const names=q.match(/QZXMN(?:AB\d{4}CD|\d{4})XZQ/gu);assert.equal(names?.length,1);return names[0];};
 const good=await renderText(source,new Map(),q=>{seen.push(q);return marker(q)+' 處於閒置狀態。';},options);
 assert.equal(seen.length,1);assert.equal(good.text,model+' 處於閒置狀態。');assert.notEqual(good.verifiedProcedure,true);assert.notEqual(good.untranslated,true);
 // The compact retry is a distinct full-source encoding, never a
 // permission to accept a missing or corrupted entity. Cases that fail only
 // surrounding-prose validation must still take exactly one call. The exact
 // provider echo takes the single compact retry but remains rejected if echoed again.
 for(const [reply,expectedCalls] of [
  [q=>{marker(q);return '設備處於閒置狀態。';},2],
  [q=>marker(q).replace('QZXMN','QZXMX')+' 處於閒置狀態。',2],
  [q=>marker(q)+' '+marker(q)+' 處於閒置狀態。',2],
  [q=>marker(q)+' '+model+' 處於閒置狀態。',1],
  [q=>{marker(q);return model+' 處於閒置狀態。';},2],
  [q=>{marker(q);return q+' 中文。';},1],
  [q=>marker(q)+'（The is idle.）中文。',1],
  [q=>marker(q)+' (The is idle.) 中文。',1],
  [q=>marker(q)+'（The）is idle. 中文。',1],
  [q=>{marker(q);return q;},2],
 ]){
  const calls=[];const bad=await renderText(source,new Map(),q=>{calls.push(q);return reply(q);},options);
  assert.equal(calls.length,expectedCalls);assert.match(calls[0],/QZXMNAB\d{4}CDXZQ/u);
  if(expectedCalls===2){assert.match(calls[1],/QZXMN\d{4}XZQ/u);assert.equal(calls[1].replace(marker(calls[1]),model),source);}
  assert.equal(bad.text,source);assert.equal(bad.untranslated,true);assert.equal(bad.review,true);assert.notEqual(bad.verifiedProcedure,true);
 }
 const upper='INSPECT THE TEL LITHIUS CLEANTRACK BEFORE MAINTENANCE.',retryPrompts=[];
 const retry=await renderText(upper,new Map(),q=>{retryPrompts.push(q);const m=q.match(/QZXMN(?:AB\d{4}CD|\d{4})XZQ/u)?.[0];assert.ok(m);assert.ok(!q.includes('TEL LITHIUS CLEANTRACK'));return retryPrompts.length===1?'設備':('保養前檢查 '+m+'。');},{...options,maintenanceContext:true});
 assert.equal(retryPrompts.length,2);assert.match(retryPrompts[0],/QZXMNAB\d{4}CDXZQ/u);assert.match(retryPrompts[1],/QZXMN\d{4}XZQ/u);assert.equal(retry.text,'保養前檢查 TEL LITHIUS CLEANTRACK。');assert.equal(retry.review,true);assert.equal(retry.retryKind,'compact-protected-whole');assert.equal(retry.verifiedProcedure,false);
 // If compact inference fails, retain the prior bounded case-normalized
 // original-marker retry and its exact entity/whole-prose gate.
 retryPrompts.length=0;
 const normalized=await renderText(upper,new Map(),q=>{retryPrompts.push(q);const m=q.match(/QZXMN(?:AB\d{4}CD|\d{4})XZQ/u)?.[0];assert.ok(m);assert.ok(!q.includes('TEL LITHIUS CLEANTRACK'));return retryPrompts.length<=2?'設備':('保養前檢查 '+m+'。');},{...options,maintenanceContext:true});
 assert.equal(retryPrompts.length,3);assert.match(retryPrompts[2],/QZXMNAB\d{4}CDXZQ/u);assert.notEqual(retryPrompts[0],retryPrompts[2]);assert.equal(normalized.text,retry.text);assert.equal(normalized.review,true);assert.notEqual(normalized.verifiedProcedure,true);
 const bilingualTerms=new Map([['wafer','晶圓']]),bilingualSource='The '+model+' transports a wafer.';
 const bilingual=await renderText(bilingualSource,bilingualTerms,q=>{
  const restored=q.match(/QZXMNAB\d{4}CDXZQ/gu);assert.equal(restored.length,2);
  return restored[0]+' 搬送 '+restored[1]+'。';
 },options);
 assert.equal(bilingual.text,model+' 搬送 晶圓。');assert.notEqual(bilingual.untranslated,true);
 // Genuine restored source-linked term cannot mask an otherwise echoed
 // surrounding sentence: only its exact source-linked token is ignored.
 const bilingualEcho=await renderText(bilingualSource,bilingualTerms,q=>{
  const restored=q.match(/QZXMNAB\d{4}CDXZQ/gu);return restored[0]+'（The transports a）'+restored[1]+' 中文。';
 },options);
 assert.equal(bilingualEcho.untranslated,true);assert.equal(bilingualEcho.review,true);assert.notEqual(bilingualEcho.verifiedProcedure,true);assert.ok(bilingualEcho.text.includes(model));assert.doesNotMatch(bilingualEcho.text,/（The transports a）/u);
 let unknownCalls=0;const unknown='Inspect LITHIUS Pro Z-300 before maintenance.';
 const held=await renderText(unknown,new Map(),()=>{unknownCalls++;return 'wrong';},options);
 assert.equal(unknownCalls,0);assert.equal(held.text,unknown);assert.equal(held.untranslated,true);
});

test('official spaced CLEAN TRACK LITHIUS entities are longest exact names, not ordinary track instructions',async()=>{
 const {equipmentModelSpans}=await import('../src/domain-source-sense.mjs'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs'),{screenReading}=await import('../src/upload-coverage.mjs'),{verifyAutomaticRelation}=await import('../src/core.mjs');
 const issue='printed-equipment-model-identity',scope='fab:document-'+'a'.repeat(64),canonicalNames=[
  'TEL CLEAN TRACK LITHIUS','CLEAN TRACK™ LITHIUS™','CLEAN TRACK™ LITHIUS Pro DICE™',
  'CLEAN TRACK LITHIUS Pro DICE','LITHIUS Pro DICE™','CLEAN TRACK™ LITHIUS Pro™ AP',
  'CLEAN TRACK™ LITHIUS Pro™ Z','CLEAN TRACK™ LITHIUS Pro™ V','LITHIUS Pro™ V-i',
  'CLEAN TRACK™ LITHIUS Pro™','LITHIUS™ i+','Clean Track Lithius Pro DICE™',
  // Every named series in the official model headings/comparison table.
  'LITHIUS Pro™ AP','LITHIUS Pro™ V','CLEAN TRACK™ LITHIUS Pro™ V-i',
  'LITHIUS Pro™','LITHIUS™','CLEAN TRACK™ LITHIUS™ i+',
  'LITHIUS Pro™ ｰi','LITHIUS Pro™ -i','CLEAN TRACK™ LITHIUS Pro™ ｰi','CLEAN TRACK™ LITHIUS Pro™ -i'
 ];
 for(const model of canonicalNames){
  const source='Inspect the '+model+' module.',good='檢查 '+model+' 模組。';
  assert.deepEqual(equipmentModelSpans(source).map(x=>[x.old,x.value]),[[model,model]]);
  assert.deepEqual(tokens(source,new Map([[model.toLowerCase(),'清潔軌道']])).map(x=>x.value),[model]);
  assert.equal(printedLiteralPolicy(source).approved,false);assert.equal(screenReading(source,source).state,'unchanged-needs-role-review');assert.equal(screenReading(source,good).state,'reading-screen-clear');assert.deepEqual(translationIssues(source,good),[]);
  assert.equal(admitsDomainSentence(source,good),true);
  assert.equal(await verifyAutomaticRelation(source,good,new Map(),{documentScope:scope}),false);
  for(const bad of ['檢查設備模組。','檢查 '+model.toLowerCase()+' '+model+' 模組。','檢查 '+model+'-200 模組。','檢查 '+model+' Z 模組。']){
   assert.ok(translationIssues(source,bad).includes(issue));assert.equal(admitsDomainSentence(source,bad),false);assert.equal(admittedDomainCandidate(source,bad),null);
   const entry={scope,source,translation:bad},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[entry]});assert.throws(()=>readCorrections(raw));if(translationIssues(source,bad).some(x=>x!==issue))assert.throws(()=>readCorrections(raw,{contextual:'trusted-local'}));else assert.equal(findScopedCorrection(readCorrections(raw,{contextual:'trusted-local'}),scope,source),null);assert.throws(()=>rememberCorrection([],entry));
  }
  assert.equal(printedLiteralPolicy(model).approved,true);assert.equal(admittedDomainCandidate(model,model),null);
 }
 const source='Inspect the TEL CLEAN TRACK LITHIUS module.',wrong='檢查 TEL 清潔軌道 LITHIUS 模組。';
 assert.ok(translationIssues(source,wrong).includes(issue));assert.equal(admitsDomainSentence(source,wrong),false);
 assert.equal(screenReading(source,wrong).state,'quality-screen');
 assert.deepEqual(translationIssues('Inspect TEL CLEAN TRACK LITHIUS and clean the track.','檢查 TEL CLEAN TRACK LITHIUS 並清潔軌道。'),[]);
 assert.deepEqual(translationIssues('Clean the track before maintenance.','保養前清潔軌道。'),[]);
 assert.equal(printedLiteralPolicy('clean track').approved,false);
 for(const model of ['LITHIUS Pro™ ｰi','LITHIUS Pro™ -i','CLEAN TRACK™ LITHIUS Pro™ ｰi','CLEAN TRACK™ LITHIUS Pro™ -i']){
  const source='Inspect '+model+' before maintenance.';
  for(const mutation of [model.slice(0,-3),model.replace(/[-ｰ]i$/u,'-I'),model.replace(/[-ｰ]i$/u,model.endsWith('ｰi')?'-i':'ｰi'),model.replace(/ [-ｰ]i$/u,'  -i'),model+' -i',model+' ｰi']){
   const bad='保養前檢查 '+mutation+'。';
   assert.ok(translationIssues(source,bad).includes(issue),mutation);
   assert.equal(admitsDomainSentence(source,bad),false);assert.equal(admittedDomainCandidate(source,bad),null);
   const entry={scope,source,translation:bad},raw=JSON.stringify({schema:'paperflow-corrections-v1',items:[entry]});
   assert.throws(()=>readCorrections(raw));assert.equal(findScopedCorrection(readCorrections(raw,{contextual:'trusted-local'}),scope,source),null);
  }
  const valid={scope,source,translation:'保養前檢查 '+model+'。'};
  const saved=rememberCorrection([],valid);
  assert.equal(findScopedCorrection(saved,scope,source),valid.translation);
  for(const spacing of ['  ','\t']){
   const variant=source.replace(/ ([-ｰ]i)/u,spacing+'$1'),variantTarget=valid.translation.replace(/ ([-ｰ]i)/u,spacing+'$1');
   const variantEntry={scope,source:variant,translation:variantTarget};
   const stored=rememberCorrection([],variantEntry);
   assert.equal(findScopedCorrection(stored,scope,variant),variantTarget);
   assert.equal(isReviewedCorrection(stored,scope,variant,variantTarget),true);
   assert.equal(findScopedCorrection(stored,scope,source),null);
   assert.equal(findScopedCorrection(saved,scope,variant),null);
   assert.throws(()=>rememberCorrection([], {...variantEntry,translation:valid.translation}));
   const both=rememberCorrection(saved,variantEntry);assert.equal(both.length,2);
   const reopened=readCorrections(serializeCorrections(both));assert.equal(findScopedCorrection(reopened,scope,source),valid.translation);assert.equal(findScopedCorrection(reopened,scope,variant),variantTarget);
  }
  // The normalized memory lookup key cannot authorize a differently
  // spaced original model, even though it lands in the same key.
  assert.equal(findScopedCorrection(saved,scope,source.replace(/ [-ｰ]i/u,m=>' '+m)),null);
 }
 for(const unknown of ['LITHIUS Pro™ ｰi ｰi','LITHIUS Pro™ -i -i','LITHIUS Pro™ ｰi-300','LITHIUS Pro™ ｰiｰ300','CLEAN TRACK™ LITHIUS Pro™ -i/300','CLEAN TRACK™ LITHIUS Pro DICE™-300','TEL CLEAN TRACK LITHIUS/300','CLEAN TRACK™ LITHIUS Pro DICE™ Pro Z','ABC-CLEAN TRACK™ LITHIUS Pro DICE™']){
  assert.deepEqual(equipmentModelSpans(unknown).map(x=>[x.old,x.value]),[[unknown,unknown]]);
  assert.equal(printedLiteralPolicy(unknown).approved,false);assert.equal(admittedDomainCandidate(unknown,unknown),null);assert.equal(guardDomainSenseDraft(unknown,{text:unknown}).untranslated,true);
 }
 assert.deepEqual(tokens('Inspect CLEAN TRACK™ LITHIUS Pro DICE™, then stop.',new Map()).map(x=>x.old),['CLEAN TRACK™ LITHIUS Pro DICE™']);
});
