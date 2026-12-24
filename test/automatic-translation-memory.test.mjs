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

test('capacity stays visible and a verified conflict remains blocked even at capacity',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 let storage=[];
 for(let i=0;i<3;i++)storage=await m.learnFinishedTranslations(storage,Array.from({length:80},(_,n)=>({...proposal,source:'Inspect the shield and chamber in sample '+(80*i+n),translation:'檢查樣品 '+(80*i+n)+' 的護罩與腔室。'})),{completed:true,verify:async()=>true});
 assert.deepEqual(m.automaticMemoryStatus(storage),{eligible:240,blocked:0,remaining:0,full:true});
 const extra=await m.learnFinishedTranslations(storage,[proposal],{completed:true,verify:async()=>true});
 assert.equal(extra,storage);
 const conflict={...proposal,source:'Inspect the shield and chamber in sample 3',translation:'清潔樣品 3 的腔室。'};
 const flagged=await m.learnFinishedTranslations(storage,[conflict],{completed:true,verify:async()=>true});
 assert.deepEqual(m.automaticMemoryStatus(flagged),{eligible:239,blocked:1,remaining:0,full:true});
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
 const {parseGlossary,verifyAutomaticRelation}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 for(const mutation of ['none','nonnative','source','target','terms','corrections','scope','transaction','preexisting-selected','preexisting-distant','missing-native-original','native-mode-change']){
  const title='AMAT P5000 PE-CVD SOP',head={text:title,orig:title},unit={text:source,orig:source},doc={fileDigest:'a'.repeat(64),renderComparison:()=>{},sections:[{p:1,units:[head,unit]}]};
  if(mutation==='preexisting-selected')unit.orig='foreign original source';
  if(mutation==='preexisting-distant')head.orig='foreign distant original';
  if(mutation==='missing-native-original')delete unit.orig;
  if(mutation==='nonnative'){delete doc.renderComparison;delete head.orig;delete unit.orig;}
  const job={doc,sections:[{lines:['AMAT P5000 PE-CVD SOP',source],result:['AMAT P5000 PE-CVD SOP',translation],unresolved:[false,false]}],
   autoProposals:{rows:[{...proposal,page:0,unit:1}]},automaticScope:same,profile:'fab',docConsumables:new Map(),glossary:'known'};
  const terms=parseGlossary(defaultTerms('fab')),corrections=[],automaticMemory=[],saved=[];
  const mutate=()=>{switch(mutation){
   case 'source':unit.orig+=' changed';break;
   case 'target':job.sections[0].result[1]='其他內容';break;
   case 'terms':terms.set('wafer','錯誤對應');break;
   case 'corrections':corrections.push({scope:same,source,translation});break;
   case 'scope':job.automaticScope=other;break;
   case 'native-mode-change':delete doc.renderComparison;break;
  }};
  const bindings={fullSopOffline:false,memoryOption:{checkbox:{checked:true}},readyDocument:()=>true,cancelled:false,$:()=>({checked:false}),
   memoryNeedsRetry:false,jobs:[job],memoryScopeFor:()=>same,memoryEpoch:0,automaticMemory,termsFor:()=>terms,activeGlossary:()=>job.glossary,
   corrections,serializeCorrections:JSON.stringify,sourceConflictFor:()=>false,findScopedCorrection:()=>null,detectAutomaticMemoryScope:m.detectAutomaticMemoryScope,
   learnFinishedTranslations:m.learnFinishedTranslations,verifyAutomaticRelation:async(...args)=>{const good=await verifyAutomaticRelation(...args);mutate();return good;},
   maintenanceRenderingContext:()=>({documentScope:same}),chamberScopeFor:()=>null,serializeAutomaticMemory:m.serializeAutomaticMemory,
   vettedMemory:{save:async(patch,{allowed})=>{if(mutation==='transaction')unit.text+=' changed';if(allowed())saved.push(patch);}},queueFolderBackup:()=>{},refreshMemory:()=>{}};
  const run=new Function(...Object.keys(bindings),actual+'\nreturn learnFinishedJob;')(...Object.values(bindings));
  await run(job);
  assert.equal(saved.length,['none','nonnative'].includes(mutation)?1:0,mutation);
 }
});
