import {readNativeTypedRole} from '../src/native-typed-role-source.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {detectCorrectionScope} from '../src/translation-memory.mjs';
const same=detectCorrectionScope([{units:[{text:'AMAT P5000 PE-CVD SOP'}]}],'fab');
const other=detectCorrectionScope([{units:[{text:'P5000 Chamber A TEOS SOP'}]}],'fab');
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const translation='蝕刻完成後，將這些晶圓移回晶圓盒。';
const proposal={scope:same,source,translation,page:1,unit:0};
const proof=async(a,b)=>a===source&&b===translation;
test('the end-of-document flow must write a separate reusable library',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/await learnFinishedJob\(job\)/u);
});
test('a completed validated sentence is stored without English source or a manual file',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const saved=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:proof});
 assert.equal(saved.length,1);
 const snapshot=m.serializeAutomaticMemory(saved);
 assert.ok(!snapshot.includes(source));
 assert.ok(!snapshot.includes('.pdf'));
 const loaded=m.readAutomaticMemory(snapshot);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source,proof),translation);
 assert.equal(await m.getAutomaticTranslation(loaded,other,source,proof),null);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source.replace('complete','not complete'),proof),null);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source,async()=>false),null);
});
test('drafts, unfinished work, general scope, invalid stored content and conflicts never become trusted',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 assert.deepEqual(await m.learnFinishedTranslations([], [proposal],{completed:false,verify:proof}),[]);
 assert.deepEqual(await m.learnFinishedTranslations([], [{...proposal,scope:'fab'},proposal],{completed:true,verify:async()=>false}),[]);
 const one=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:proof});
 const conflicting={...proposal,translation:'先把晶圓盒取出。'};
 const now=await m.learnFinishedTranslations(one,[conflicting],{completed:true,verify:async()=>true});
 assert.equal(await m.getAutomaticTranslation(now,same,source,proof),null);
 assert.deepEqual(m.readAutomaticMemory('{"version":1,"rows":[{"key":"x","translation":"malformed"}]}'),[]);
});

test('strict new vendor titles bind independent equipment and a later competing chapter blocks reuse',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const sections=(...lines)=>lines.map(text=>({units:[{text}]}));
 const tel='TFT-LCD G5 TEL RIE-PC CHAMBER';
 const kla='KLA Tencor P15 Step Profilometer';
 for(const [title,expected] of [[tel,'fab:tel-g5-rie-pc'],[kla,'litho:kla-tencor-p15'],
  ['AMAT WXZ/WXP','fab:amat-wxz-wxp'],['ASML PAS5500/300 Stepper','litho:asml-pas5500-300-stepper']]){
  assert.equal(m.detectAutomaticMemoryScope(sections(title,'Maintenance procedure','Appendix')),expected);
  assert.equal(m.detectAutomaticMemoryScope(sections(title,'Part A','Part B','P5000 Chamber A TEOS SOP')),null);
 }
 for(const unsupported of ['KLA Tencor P15A Step Profilometer','TEL RIE-PC SOP','ASML Stepper SOP','See the KLA Tencor P15 Step Profilometer for the result.']){
  assert.equal(m.detectAutomaticMemoryScope(sections(unsupported)),null,unsupported);
 }
 const base=sections('AMAT P5000 PE-CVD SOP','Chapter I','Chapter II');
 base.push({units:[...Array.from({length:38},()=>({text:'Supplemental step'})),{text:'P5000 Chamber A TEOS SOP'}]});
 assert.equal(m.detectAutomaticMemoryScope(base),null,'second recognized context must not disappear after page 3 or unit 35');
 assert.equal(m.detectAutomaticMemoryScope(sections(kla,'Column values','Chapter IV','KLA Tencor P16 Step Profilometer')),null);
});

test('known equipment titles are classification clues, not reusable phrases',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const original='TFT-LCD G5 TEL RIE-PC CHAMBER',translated='TFT-LCD G5 TEL RIE-PC 腔室';
 const rows=await m.learnFinishedTranslations([], [{scope:'fab:tel-g5-rie-pc',source:original,translation:translated}],{completed:true,verify:async()=>true});
 assert.deepEqual(rows,[]);
});

test('repeat occurrences cannot consume the candidate budget for a new verified phrase',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const unique={...proposal,source:'After cleaning the chamber, examine the shield for residue.',translation:'清潔腔室後，檢查護罩是否有沉積物。'};
 const inputs=[...Array.from({length:80},(_,i)=>({...proposal,page:i,source:' '+source+' '})),unique];
 const queue=m.newAutomaticProposals();
 for(const item of inputs)m.offerAutomaticProposal(queue,item);
 assert.equal(queue.rows.length,2);
 const verify=async(a,b)=>[proposal,unique].some(x=>a.trim()===x.source&&b===x.translation);
 const memory=await m.learnFinishedTranslations([], inputs,{completed:true,verify});
 assert.equal(memory.length,2);
 assert.equal(await m.getAutomaticTranslation(memory,same,unique.source,verify),unique.translation);
});

test('verified rows grow beyond old capacity; conflicting exact key remains blocked',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 let storage=[];
 for(let i=0;i<3;i++)storage=await m.learnFinishedTranslations(storage,Array.from({length:80},(_,n)=>({...proposal,source:'Inspect the shield and chamber in sample '+(80*i+n),translation:'檢查樣品 '+(80*i+n)+' 的護罩與腔室。'})),{completed:true,verify:async()=>true});
 assert.deepEqual(m.automaticMemoryStatus(storage),{eligible:240,blocked:0,remaining:null,full:false});
 // Existing verified rows and a full valid synthetic backing bank. No
 // unnoticed eviction at the expanded backup-compatible row limit.
 storage=[...storage,...Array.from({length:4760},(_,i)=>({key:(i+1).toString(16).padStart(64,'0'),translation:'既有核對譯文'}))];
 assert.deepEqual(m.automaticMemoryStatus(storage),{eligible:5000,blocked:0,remaining:null,full:false});
 const extra=await m.learnFinishedTranslations(storage,[proposal],{completed:true,verify:async()=>true});
 assert.equal(extra.length,5001);assert.equal(m.readAutomaticMemory(m.serializeAutomaticMemory(extra)).length,5001);
 const conflict={...proposal,source:'Inspect the shield and chamber in sample 3',translation:'清潔樣品 3 的腔室。'};
 const flagged=await m.learnFinishedTranslations(extra,[conflict],{completed:true,verify:async()=>true});
 assert.deepEqual(m.automaticMemoryStatus(flagged),{eligible:5000,blocked:1,remaining:null,full:false});
 assert.equal(await m.getAutomaticTranslation(flagged,same,conflict.source,async()=>true),null);
});

test('identical Home labels do not migrate between screen navigation and equipment motion',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const ambiguous='Press the Home button.';
 const navigation={...proposal,source:'Open the Home page from the main menu.',translation:'從主選單開啟首頁。'};
 const motion={...proposal,source:'Select Home all Robot Axes and confirm.',translation:'選擇讓機器人所有軸歸原點，然後確認。'};
 const verified=async(a,b)=>[navigation,motion].some(q=>q.source===a&&q.translation===b);
 const wrongCandidate={...proposal,source:ambiguous,translation:'按下回首頁按鈕。'};
 const isolated=await m.learnFinishedTranslations([], [wrongCandidate],{completed:true,verify:async()=>true});
 assert.deepEqual(isolated,[]);
 const library=await m.learnFinishedTranslations([], [navigation,motion],{completed:true,verify:verified});
 assert.equal(library.length,2);
 for(const row of [navigation,motion])assert.equal(await m.getAutomaticTranslation(library,same,row.source,verified),row.translation);
 for(const source of [ambiguous,'Home',navigation.source.replace('main menu','robot control'),motion.source.replace('Robot Axes','Home page')]){
  assert.equal(await m.getAutomaticTranslation(library,same,source,async()=>assert.fail('no-hit must not invoke validation or inference')),null);
 }
 assert.equal(await m.getAutomaticTranslation(library,other,navigation.source,verified),null);
});

test('actual deterministic auto-relation verifier rejects self-consistent custom semantics, drafts and numeric drift',async()=>{
 const {renderText,verifySavedProcedure,verifyAutomaticRelation,parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const m=await import('../src/automatic-translation-memory.mjs');
 const terms=parseGlossary(defaultTerms('fab'));terms.set('settings','關閉機械手臂');
 const context={documentScope:same},noInference=()=>{throw Error('no inference');};
 const custom='Select the "Settings" tab.',draft=await renderText(custom,terms,noInference,context);
 assert.equal(draft.verifiedProcedure,true);assert.equal(await verifySavedProcedure(custom,draft.text,terms,context),true);
 assert.equal(await verifyAutomaticRelation(custom,draft.text,terms,context),false);
 assert.equal(await verifyAutomaticRelation(source,translation,terms,context),true);
 assert.equal(await verifyAutomaticRelation(source,'將晶圓移回大學。',terms,context),false);
 assert.equal(await verifyAutomaticRelation('Prepare the sample for examination.','準備樣品供檢查。',terms,context),false);
 assert.equal(await verifyAutomaticRelation('Press the Home button.','按下首頁按鈕。',terms,context),false);
 const rejected={...proposal,source:'Inspect the shield and chamber in sample 3',translation};
 assert.deepEqual(await m.learnFinishedTranslations([], [rejected],{completed:true,verify:async()=>true}),[]);
 const proof=async(a,b)=>verifyAutomaticRelation(a,b,terms,context);
 const bad={...proposal,source:custom,translation:draft.text};
 assert.deepEqual(await m.learnFinishedTranslations([], [bad],{completed:true,verify:proof}),[]);
 const stored=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:proof});
 assert.equal(stored.length,1);
 let allowed=true;const delayed=Promise.withResolvers(),started=Promise.withResolvers();
 const write=m.learnFinishedTranslations([], [proposal],{completed:true,allowed:()=>allowed,verify:async()=>{started.resolve();await delayed.promise;return true;}});
 await started.promise;allowed=false;delayed.resolve();assert.deepEqual(await write,[]);
});

test('actual app durable auto-learning fences source/result/terms/corrections and scope through async validation and transaction',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const actual=app.slice(app.indexOf('async function learnFinishedJob('),app.indexOf('async function runBatch(',app.indexOf('async function learnFinishedJob(')));
 const m=await import('../src/automatic-translation-memory.mjs');
 const {parseGlossary,verifyAutomaticRelation,verifySavedProcedure}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {sealTranslationAssociationPage,translationAssociationProposalsCurrent}=await import('../src/translation-time-association.mjs');
 const {captureImageCoverageContext}=await import('../src/upload-coverage.mjs');
 for(const mutation of ['none','nonnative','source','target','terms','corrections','scope','transaction','preexisting-selected','preexisting-distant','missing-native-original','native-mode-change','missing-receipt','context-only-receipt','revoked-receipt','partial-committed','partial-unsealed','resumed-current','resumed-unsealed','resumed-nonnative']){
  const title='AMAT P5000 PE-CVD SOP',head={text:title,orig:title},unit={text:source,orig:source},doc={fileDigest:'a'.repeat(64),renderComparison:()=>{},sections:[{p:1,units:[head,unit]}]};
  if(mutation==='preexisting-selected')unit.orig='foreign original source';
  if(mutation==='preexisting-distant')head.orig='foreign distant original';
  if(mutation==='missing-native-original')delete unit.orig;
  if(mutation==='nonnative'||mutation==='resumed-nonnative'){delete doc.renderComparison;delete head.orig;delete unit.orig;}
  const job={doc,sections:[{lines:['AMAT P5000 PE-CVD SOP',source],result:['AMAT P5000 PE-CVD SOP',translation],unresolved:[false,false]}],
   autoProposals:{rows:[{...proposal,page:0,unit:1}]},automaticScope:same,profile:'fab',docConsumables:new Map(),glossary:'known'};
  const terms=parseGlossary(defaultTerms('fab')),corrections=[],automaticMemory=[],saved=[];
  let receiptLive=true;
  if(mutation.startsWith('resumed-'))job.resumed=true;
  // A restored first page is an ordinary serialized entry, never a live
  // association receipt. Only the newly translated page gets its current seal.
  const resumedNative=mutation==='resumed-current'||mutation==='resumed-unsealed';
  if(resumedNative){
   const restored={text:'Reference information',orig:'Reference information'};
   doc.sections[0].p=2;doc.sections.unshift({p:1,units:[restored]});
   job.sections.unshift({lines:[restored.text],result:['參考資訊'],unresolved:[false]});
   job.autoProposals.rows[0].page=1;
  }
  if(mutation.startsWith('partial-'))doc.sections.push({p:2,units:[{text:'Next page still pending.',orig:'Next page still pending.'}]});
  if(doc.renderComparison&&mutation!=='missing-receipt'&&mutation!=='partial-unsealed'&&mutation!=='resumed-unsealed'){
   const pageIndex=resumedNative?1:0,revision=['terms-current'],entry=job.sections[pageIndex],rows=[{unit:head,source:title,target:title,disposition:'not-verified'},{unit,source,target:translation,disposition:mutation==='context-only-receipt'?'existing-reviewed-context':'verified-current-relation',proofCurrent:()=>receiptLive}];
   await sealTranslationAssociationPage({doc,section:doc.sections[pageIndex],entry,rows,token:captureImageCoverageContext(doc,pageIndex+1,revision),revision,readRevision:()=>revision,current:()=>true,verify:(s,t)=>verifySavedProcedure(s,t,terms,{documentScope:same})});
   if(mutation==='revoked-receipt')entry.result[1]='changed after receipt';
  }

  const mutate=()=>{switch(mutation){
   case 'source':unit.orig+=' changed';break;
   case 'target':job.sections[0].result[1]='其他內容';break;
   case 'terms':terms.set('wafer','錯誤對應');break;
   case 'corrections':corrections.push({scope:same,source,translation});break;
   case 'scope':job.automaticScope=other;break;
   case 'native-mode-change':delete doc.renderComparison;break;
  }};
  const bindings={flushCommittedContextualPages:async()=>{},readNativeTypedRole,automaticReuseSourceEligible:m.automaticReuseSourceEligible,fullSopOffline:false,memoryOption:{checkbox:{checked:true}},readyDocument:()=>!mutation.startsWith('partial-'),cancelled:false,$:()=>({checked:false}),
   memoryNeedsRetry:false,jobs:[job],memoryScopeFor:()=>same,memoryEpoch:0,automaticMemory,automaticMemoryStoredBytes:'',automaticMemoryBasis:{corrections:'',glossary:''},termsFor:()=>terms,activeGlossary:()=>job.glossary,
   corrections,serializeCorrections:JSON.stringify,sourceConflictFor:()=>false,findScopedCorrection:()=>null,detectAutomaticMemoryScope:m.detectAutomaticMemoryScope,captureAutomaticSourceGraph:m.captureAutomaticSourceGraph,translationAssociationProposalsCurrent,
   learnFinishedTranslations:m.learnFinishedTranslations,verifyAutomaticRelation:async(...args)=>{const good=await verifyAutomaticRelation(...args);mutate();return good;},
   maintenanceRenderingContext:()=>({documentScope:same}),chamberScopeFor:()=>null,serializeAutomaticMemory:m.serializeAutomaticMemory,
   vettedMemory:{save:async(patch,{allowed})=>{if(mutation==='transaction')unit.text+=' changed';if(allowed())saved.push(patch);}},queueFolderBackup:()=>{},refreshMemory:()=>{}};
  const run=new Function(...Object.keys(bindings),actual+'\nreturn learnFinishedJob;')(...Object.values(bindings));
  await run(job);
  assert.equal(saved.length,['none','nonnative','partial-committed','resumed-current'].includes(mutation)?1:0,mutation);
 }
});

test('actual approved-domain renderer reuses an independently verified durable axis relation without admitting page-only Wiper meaning',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const domainReading=readApprovedDomainRelation(u.text,renderContext.nativePageLines,{...renderContext,sourceOrdinal:s.units.indexOf(u),activeSourceUserOverride:batchOverridden(u)});',app.indexOf('async function resolveDraft(')),end=app.indexOf('const foreignHome=',start);
 assert.ok(start>0&&end>start);
 const helperStart=app.indexOf('async function currentAutomaticHit(');
 const helperEnd=app.indexOf('// Select only exact current native paragraph runs',helperStart);assert.ok(helperStart>=0&&helperEnd>helperStart);
 const helper=app.slice(helperStart,helperEnd);
 const actual=helper+app.slice(start,end)+'return null;';
 const {readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs');
 const {renderText,verifyAutomaticRelation,verifySavedProcedure,parseGlossary,preserveInstruction}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs'),m=await import('../src/automatic-translation-memory.mjs');
 const {guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs'),{canonicalMiraWipeReading}=await import('../src/approved-domain-relations.mjs');
 const {isOfficeSourceDocument,readOfficeSourceUnit}=await import('../src/office-source.mjs');
 const {reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs'),{fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const {printedSafeLabelRole}=await import('../src/printed-literal-policy.mjs');
 const axis='4.3.7 Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.',axisTarget='4.3.7 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
 const wiper='MiraWIPES® are the key step for defect reduction and improved tool recovery',wiperTarget='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
 const terms=parseGlossary(defaultTerms('fab')),lines=['P5000 Chamber A TEOS SOP','Preventive maintenance procedure',axis,wiper];
 const scope=m.detectAutomaticMemoryScope([{units:lines.map(text=>({text}))}]),context={documentScope:scope,nativePageLines:lines,nativeDocumentLines:lines,maintenanceContext:true,documentMaintenanceContext:true};
 const proof=(a,b)=>verifyAutomaticRelation(a,b,terms,context);
 assert.equal(await proof(axis,axisTarget),true);assert.equal(await verifySavedProcedure(wiper,wiperTarget,terms,context),true);assert.equal(await proof(wiper,wiperTarget),false);
 const memory=await m.learnFinishedTranslations([], [{scope,source:axis,translation:axisTarget},{scope,source:wiper,translation:wiperTarget}],{completed:true,verify:proof});
 assert.equal(memory.length,1);
 const run=async({row=axis,renderContext=context,automaticMemory=memory,correction=null,enabled=true,mutate=null,generic=false,postMutate=null}={})=>{
  const heading={text:renderContext.nativePageLines[0],orig:renderContext.nativePageLines[0]},u={text:row,orig:row},s={p:1,units:[heading,{text:lines[1],orig:lines[1]},u,{text:wiper,orig:wiper}]},distant={text:'Reference information',orig:'Reference information'},second={p:2,units:[distant]},revision=['current'],j={automaticScope:renderContext.documentScope,doc:{fileDigest:'a'.repeat(64),sections:[s,second],renderComparison:()=>{}}},correctionSnapshot=[],exactScope='fab:document-'+'a'.repeat(64);
  if(mutate==='prior-distant-orig')distant.orig='foreign original';
  let currentRevision=revision,currentCoverage=['current'],automaticRevision=currentCoverage.slice();
  const memoryOption={checkbox:{checked:enabled}};
  const lookup=async(...args)=>{const hit=await m.lookupCurrentAutomaticTranslation(...args);if(mutate==='source')u.orig='foreign';if(mutate==='scope')j.automaticScope=j.automaticScope===same?other:same;if(mutate==='revision')currentRevision=['changed'];if(mutate==='digest')j.doc.fileDigest='b'.repeat(64);if(mutate==='distant-title')distant.orig=distant.text=j.automaticScope===same?lines[0]:'AMAT P5000 PE-CVD SOP';if(mutate==='distant-orig')distant.orig='foreign original';if(mutate==='reorder')s.units.reverse();return hit;};
  const genericStart=app.indexOf('const automaticReading=conflict||abrasiveBath||nativeObjective||remembered!==null||lexicalLabel||builtinText!==null',end),genericEnd=app.indexOf('// Context-sensitive verified rules',genericStart);
  assert.ok(genericStart>0&&genericEnd>genericStart);
  const body=generic?helper+'const conflict=false,abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null;'+app.slice(genericStart,genericEnd)+'return {autoHit,automaticCurrent:automaticReading?.current};':actual;
  const overrideStart=app.indexOf('function reviewedMemoryOverride(j,u)'),overrideEnd=app.indexOf('function reviewedMemorySource(',overrideStart);assert.ok(overrideStart>0&&overrideEnd>overrideStart);
  const reviewedMemoryOverride=new Function('reviewedMemoryOverridePresent','corrections','memoryScopeFor','scopeFor','fileCorrectionScope',app.slice(overrideStart,overrideEnd)+'return reviewedMemoryOverride;')(reviewedMemoryOverridePresent,correctionSnapshot,()=>scope,()=> 'fab',fileCorrectionScope);
  const fn=new Function('u','j','renderContext','terms','readApprovedDomainRelation','lookupCurrentAutomaticTranslation','verifyAutomaticRelation','automaticMemory','memoryOption','findScopedCorrection','correctionSnapshot','scope','exactScope','preserveInstruction','index','s','revision','pageRevision','captureAutomaticSourceGraph','automaticReuseSourceEligible','coverageRevision','automaticRevision','serializeAutomaticMemory','batchDraft','syntheticPublic','fullSopOffline','coverageDoc','alternatePageContext','batchOverridden','readNativeTypedRole','reviewedMemoryOverride','printedSafeLabelRole','return (async()=>{'+body+'})().then(draft=>({draft,replaceMemory:rows=>automaticMemory=rows}));');
  const {draft,replaceMemory}=await fn(u,j,renderContext,terms,readApprovedDomainRelation,lookup,verifyAutomaticRelation,automaticMemory,memoryOption,()=>correction,correctionSnapshot,scope,exactScope,preserveInstruction,0,s,revision,()=>currentRevision,m.captureAutomaticSourceGraph,m.automaticReuseSourceEligible,()=>currentCoverage,automaticRevision,m.serializeAutomaticMemory,()=>null,false,false,j.doc,null,()=>false,readNativeTypedRole,reviewedMemoryOverride,printedSafeLabelRole);
  if(postMutate!==null){
   // Another actual row finishes after this verified lookup but before page commit.
   await Promise.resolve();
   switch(postMutate){
    case 'source':u.text=u.orig='Prepare the sample.';break;
    case 'digest':j.doc.fileDigest='b'.repeat(64);break;
    case 'title':distant.text=distant.orig=lines[0];break;
    case 'orig':distant.orig='foreign';break;
    case 'reorder':s.units.reverse();break;
    case 'scope':j.automaticScope=j.automaticScope===same?other:same;break;
    case 'terms':currentCoverage=['changed glossary'];break;
    case 'correction':correction='人工修正';break;
    case 'checkbox':memoryOption.checkbox.checked=false;break;
    case 'ledger':automaticMemory[0].translation='其他譯文';break;
    case 'unrelated-ledger':replaceMemory([...automaticMemory.map(r=>({...r})),{key:'e'.repeat(64),translation:'其他獨立核對譯文'}]);break;
    case 'blocked-ledger':replaceMemory([{key:automaticMemory[0].key,blocked:true}]);break;
    case 'removed-ledger':replaceMemory([]);break;
   }
   const gateStart=app.indexOf('const automaticPage=drafts.some('),gateEnd=app.indexOf(';',gateStart)+1;
   const checkStart=app.indexOf('if(automaticPage&&drafts.some(',gateEnd),checkEnd=app.indexOf(';',checkStart)+1;
   const revokeStart=app.lastIndexOf('drafts=revokeStaleFallbackOwnerDrafts(',gateStart),revokeEnd=app.indexOf(';',revokeStart)+1;assert.ok(revokeStart>=0);
   const gate=gateStart<0||checkStart<0?'':app.slice(revokeStart,revokeEnd)+app.slice(gateStart,gateEnd)+app.slice(checkStart,checkEnd);
   const writes=[],observed=[],phases=[],holds=[];u.put=text=>writes.push(text);
   const earlier={text:'Unrelated earlier row',put:text=>writes.push(text)};
   const actualDraft={u,a:draft.a??{text:draft.autoHit,verifiedProcedure:true,review:false,caution:true},remembered:null,builtinText:null,...draft};
   const earlierDraft={u:earlier,a:{text:'其他文字',review:false,caution:false},remembered:null,builtinText:null,autoHit:null};
   // Extract the actual commit loop, not its exact optional receipt field list.
   // A newly added independent observation receipt must not bypass this test.
   const loopHeader=/for\(let ordinal=0;ordinal<drafts\.length;ordinal\+\+\)\{[\s\S]*?const \{u,a:draft,[^{}\r\n]+\}=drafts\[ordinal\];/gu,headers=[...app.slice(checkEnd).matchAll(loopHeader)];
   assert.equal(headers.length,1,'actual draft commit loop must be unique');
   const loopStart=checkEnd+headers[0].index,loopEnd=app.indexOf('if(!focus&&exactPrivateSlotsFor(j))',loopStart);
   assert.ok(loopStart>0&&loopEnd>loopStart);
   const {staleFallbackOwnerDraft,holdStaleFallbackOwner,revokeStaleFallbackOwnerDrafts}=await import('../src/current-fallback-owner-draft.mjs');
   const bindings={s,immediateWholeOwners:new Set(),staleFallbackOwnerDraft,holdStaleFallbackOwner,revokeStaleFallbackOwnerDrafts,updateBodyProgress:(kind,page,ordinal)=>holds.push([kind,page,ordinal]),nativeLabelReadings:[],nativeStepReadings:[],reviewedMemoryPage:false,contextBatchPage:false,paragraphPage:false,splitClipDrafts:[],footerPageDrafts:[],labelGroupDrafts:[],knownPrivateHeldDrafts:[],observeBodyCommitPhase:(phase,page)=>{assert.equal(page,s.p);assert.equal(phase,'owner-commit-end');phases.push(phase);},drafts:[earlierDraft,actualDraft],evidence:{officeCurrent:null,association:null},isOfficeSourceDocument,readOfficeSourceUnit,j,$:()=>({checked:false,dataset:{}}),publicPageCurrent:true,publicPageDrafts:[],syntheticPublic:false,speculative:false,focus:false,i:0,associationToken:null,associationRows:[],
    liveReader:(job,{row})=>{assert.equal(job,j);observed.push([row[0],row[1],row[2].text,row[3],row[4]]);},
    clearReviewedContextualNative:()=>{},reviewedMemoryOverride,projectRequiredTerminology,terms,canonicalMiraWipeReading,guardDomainSenseDraft,publicTechnicalPhraseReading:()=>null,proposeNativePaperSafetyLabel:()=>false,
    isReviewedCorrection:()=>false,memoryOption,lines:[],texts:[],unresolved:[],semanticOnly:[],hints:[],corrections:[],memoryScopeFor:()=>same};
   const commit=new Function(...Object.keys(bindings),'return (async()=>{let review=false,caution=false,keptOriginal=0;'+gate+app.slice(loopStart,loopEnd)+'})()');
   try{await commit(...Object.values(bindings));}catch(e){throw new Error(postMutate+': '+e.message,{cause:e});}
   if(!['none','unrelated-ledger'].includes(postMutate)){
    assert.deepEqual(writes,['其他文字']);
    assert.deepEqual(observed,[[0,0,earlier.text,'其他文字',false],[0,1,u.text,u.text,true]]);
    assert.deepEqual(phases,['owner-commit-end']);assert.ok(holds.some(h=>h[2]===1));assert.equal(j.autoMemoryHits??0,0);
    return writes;
   }
   assert.equal(j.autoMemoryHits,1);assert.deepEqual(phases,['owner-commit-end']);
   assert.deepEqual(observed,[[0,0,earlier.text,'其他文字',false],[0,1,row,translation,false]]);
   return writes;

  }
  return draft;

 };
 const positive=await run();assert.equal(positive.autoHit,axisTarget);assert.equal(positive.a.text,axisTarget);
 const first=await run({automaticMemory:[]});assert.equal(first.autoHit,null);assert.equal(first.a.text,axisTarget);
 const blocked=await run({correction:'人工修正'});assert.equal(blocked.autoHit,null);
 assert.equal((await run({enabled:false})).autoHit,null);
 assert.equal((await run({automaticMemory:memory.map(r=>({...r,translation:'歸原點後接近機器人。'}))})).autoHit,null);
 assert.equal(await run({renderContext:{...context,documentScope:same}}),null);
 assert.equal(await run({row:wiper}),null);
 for(const mutate of ['source','scope','revision','digest','distant-title','distant-orig','reorder','prior-distant-orig'])await assert.rejects(()=>run({mutate}),/查證資料在翻譯中更新/u,mutate);
 const genericLines=['AMAT P5000 PE-CVD SOP',lines[1],source,wiper],genericContext={...context,documentScope:same,nativePageLines:genericLines,nativeDocumentLines:genericLines};
 assert.equal(readApprovedDomainRelation(source,genericLines,genericContext),null);
 const genericMemory=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:(a,b)=>verifyAutomaticRelation(a,b,terms,genericContext)});
 assert.equal(genericMemory.length,1);
 const generic=opts=>run({row:source,renderContext:genericContext,automaticMemory:genericMemory,generic:true,...opts});
 assert.equal((await generic()).autoHit,translation);
 assert.equal((await generic({enabled:false})).autoHit,null);
 assert.equal((await generic({correction:'人工修正'})).autoHit,null);
 for(const mutate of ['source','scope','revision','digest','distant-title','distant-orig','reorder','prior-distant-orig'])await assert.rejects(()=>generic({mutate}),/查證資料在翻譯中更新/u,mutate);
 for(const postMutate of ['source','digest','title','orig','reorder','scope','terms','correction','checkbox','ledger','blocked-ledger','removed-ledger']){
  const options={postMutate,automaticMemory:genericMemory.map(r=>({...r}))};
  assert.deepEqual(await generic(options),['其他文字'],postMutate);
 }
 assert.deepEqual(await generic({postMutate:'none'}),['其他文字',translation]);
 assert.deepEqual(await generic({postMutate:'unrelated-ledger'}),['其他文字',translation]);
 const correct=await renderText(wiper,terms,()=>{throw Error('no inference');},context);assert.equal(correct.text,wiperTarget);
});

test('group postcommit memory projection preserves unrelated CAS but rejects exact relevant added or blocked relation',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const member=await m.captureAutomaticMemberMemory([],same,[source]);
 assert.ok(member);assert.equal(member([]),true);
 const unrelated=await m.learnFinishedTranslations([], [{...proposal,scope:other}],{completed:true,verify:proof});
 assert.equal(unrelated.length,1);assert.equal(member(unrelated),true);
 const relevant=await m.learnFinishedTranslations(unrelated,[proposal],{completed:true,verify:proof});
 assert.equal(relevant.length,2);assert.equal(member(relevant),false);
 assert.equal(member([{key:relevant[1].key,blocked:true}]),false);
 assert.equal(member(m.readAutomaticMemory(m.serializeAutomaticMemory(unrelated))),true);
});

test('actual batch overlaps validated body association learning with ready figures, once, and retains final durable history receipt',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('async function runBatch('),b=app.indexOf("$('file').addEventListener",a);assert.ok(a>=0&&b>a);
 for(const scenario of ['ordinary','body-failed','stale-body','reenter']){
  const bodyFailed=scenario==='body-failed';
  const calls=[],events=new Map(),wait=Promise.withResolvers(),started=Promise.withResolvers(),learningWait=Promise.withResolvers(),learningStarted=Promise.withResolvers();
  const job={doc:{fileDigest:'a'.repeat(64),hasEnglish:false,sections:[{}],renderComparison:()=>{}},sections:[],imageSections:[]};
  let imagesDone=false; const revision=['current'];
  const node=id=>{if(!events.has(id))events.set(id,{dataset:{},checked:false});return events.get(id);};
  const {chooseBatchImagePrefetchOwner}=await import('../src/image-prefetch.mjs'),{clearOrdinaryFigureFailure}=await import('../src/ordinary-terminal-page-capture.mjs');
  const env={chooseBatchImagePrefetchOwner,clearOrdinaryFigureFailure,flushCommittedContextualPages:async()=>{},memoryBootstrap:Promise.resolve(),loading:false,running:null,current:job,cancelled:false,pendingImagePrefetch:null,activeBatch:null,queuedExport:null,jobs:[job],__LITE__:false,$:node,setButtons:()=>{},redraw:()=>{},coverageRevision:()=>revision,readTranslationAssociationEvidence:()=>[{rows:[{sourceSHA:'a',targetSHA:'b'}]}],
   refreshDocumentCatalog:()=>{},finished:()=>false,awaitingImages:()=>!imagesDone,activeGlossary:()=>'',startPublicFor:()=>{},publicCatalog:{startFor(){}},createImageRecognitionCounter:()=>({snapshot:()=>({})}),startImagePipelineTiming:()=>{},
   translateJobs:async()=>{calls.push('body');job.sections=[{lines:['A'],result:['甲'],unresolved:[false]}];if(bodyFailed)node('status').dataset.bad='true';},
   learnFinishedJob:async()=>{calls.push('learning');learningStarted.resolve();if(scenario==='reenter'&&calls.filter(x=>x==='learning').length===1)await learningWait.promise;job.associationBatchState='readback-confirmed';job.automaticBatchSummary={durableReadback:true};},
   translateImages:async()=>{calls.push('figures');started.resolve();await wait.promise;if(scenario==='stale-body')job.sections[0].result[0]='乙';imagesDone=true;},readyDocument:()=>imagesDone,
   offerProgressivePreview:()=>{},saveOnlineDraftProposals:async target=>{assert.equal(target,job);calls.push('online-drafts');},saveHistory:async()=>{calls.push('history');return true;},saveRepeat:async()=>{},captureAssociationBatchTerminalCurrent:()=>()=>true,updateAssociationBatchTerminal:()=>{},retrySettledEvidence:async()=>{}};
  const fn=new Function(...Object.keys(env),app.slice(a,b)+'return runBatch;')(...Object.values(env));
  const work=fn([job]);let duplicate=null;
  if(scenario==='reenter'){
   await learningStarted.promise;duplicate=fn([job]);await Promise.resolve();
   try{assert.ok(calls.includes('figures'),'figure consumer starts while the actual learning write is still held');wait.resolve();await Promise.resolve();await Promise.resolve();assert.ok(!calls.includes('history'),'terminal history cannot outrun durable learning');}
   finally{learningWait.resolve();wait.resolve();}
  }
  if(!bodyFailed){await started.promise;await learningStarted.promise;try{assert.deepEqual(new Set(calls.slice(0,3)),new Set(['body','learning','figures']));}finally{wait.resolve();}}
  await work;await duplicate;
  assert.deepEqual(bodyFailed?calls:calls.slice(3),bodyFailed?['body','learning','online-drafts']:['online-drafts','history']);
  if(bodyFailed){assert.ok(!calls.includes('history'),'partial live draft persistence must not certify complete history');assert.equal(job.associationBatchTerminal,null);}
  if(!bodyFailed)assert.equal(calls.filter(x=>x==='learning').length,1);
  if(scenario==='stale-body'){assert.equal(job.associationBatchTerminal.state,'held');assert.equal(job.associationBatchTerminal.batch,null);}
  else if(!bodyFailed)assert.equal(job.associationBatchTerminal.batch.durableReadback,true);
 }
});

test('ongoing batch still allows deliberate memory revocation and read-only completed OCR download',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const find=id=>{const m=app.match(new RegExp("\\$\\('"+id+"'\\)\\.disabled=[^;]+;","u"));assert.ok(m,id);return m[0];};
 const actual=new Function('activeBatch','fullSopOffline','memoryPending','loading','running','$',find('memory-clear')+find('ocr-save'));
 const run=({activeBatch={},fullSopOffline=false,memoryPending=false,loading=false,running=null}={})=>{const controls=new Map();actual(activeBatch,fullSopOffline,memoryPending,loading,running,id=>{if(!controls.has(id))controls.set(id,{});return controls.get(id);});return [...controls.values()].map(x=>Boolean(x.disabled));};
 assert.deepEqual(run(),[false,false],'intentional revoke remains live; OCR reading download is read-only after OCR itself stops');
 assert.deepEqual(run({running:{}}),[false,true],'never block explicit stale-draft invalidation; do not export unfinished OCR');
 assert.deepEqual(run({loading:true}),[true,true]);
 assert.deepEqual(run({memoryPending:true}),[true,false]);
 assert.deepEqual(run({fullSopOffline:true}),[true,false]);
});

test('automatic hit currentness is scoped to exact durable source key across unrelated owner writes',async()=>{
 const {captureAutomaticMemoryHit}=await import('../src/automatic-translation-memory.mjs');
 const key='a'.repeat(64),other='b'.repeat(64),target='保留已核對譯文';
 const base=[{key,translation:target}],stored={rows:base};
 const hit=captureAutomaticMemoryHit(base,key,()=>stored.rows);assert.equal(hit?.text,target);assert.ok(hit.current());
 stored.rows=[{key,translation:target},{key:other,translation:'其他已核對譯文'}];assert.equal(hit.current(),true,'unrelated durable write replaces the entire array');
 assert.equal(captureAutomaticMemoryHit(base,key,()=>[{key,blocked:true}]),null);
 const changed=captureAutomaticMemoryHit(stored.rows,key,()=>stored.rows);stored.rows=[{key,translation:'不同譯文'}];assert.equal(changed.current(),false);stored.rows=base;assert.equal(changed.current(),false,'observed same-key replacement permanently revokes');
 const duplicate=captureAutomaticMemoryHit(base,key,()=>stored.rows);stored.rows=[...base,...base];assert.equal(duplicate.current(),false);
 stored.rows=base;const revoked=captureAutomaticMemoryHit(base,key,()=>stored.rows);stored.rows=[];assert.equal(revoked.current(),false);
 stored.rows=base;const blocked=captureAutomaticMemoryHit(base,key,()=>stored.rows);stored.rows=[{key,blocked:true}];assert.equal(blocked.current(),false);
});
test('complete whole approved relation may own every actual ordered source member beyond old 24 member gate',async()=>{
 const {validWholeRelationOrdinals}=await import('../src/translation-time-association.mjs');
 const ids=Array.from({length:27},(_,i)=>({sourceSHA:String(i)})),members=ids.map((_,i)=>i);
 assert.equal(validWholeRelationOrdinals(members,ids),true);
 assert.equal(validWholeRelationOrdinals([...members,27],ids),false);
 assert.equal(validWholeRelationOrdinals([...members,26],ids),false);
 assert.equal(validWholeRelationOrdinals(members.toReversed(),ids),false);
 const malicious=[...members];Object.defineProperty(malicious,0,{get(){throw Error('getter not allowed')}});assert.equal(validWholeRelationOrdinals(malicious,ids),false);
});

test('complete long document scope is inspected rather than rejected by arbitrary size',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const first={units:[{text:'AMAT P5000 PE-CVD SOP'}]},blank={units:[{text:'Ordinary material'}]},large={units:[{text:'Ordinary material\n'.repeat(180005)}]};
 const sections=[first,...Array(1201).fill(blank),large];
 assert.equal(m.detectAutomaticMemoryScope(sections),same);
 assert.equal(m.detectAutomaticMemoryScope([...sections,{units:[{text:'P5000 Chamber A TEOS SOP'}]}]),null,'late conflicting title still rejects');
});
