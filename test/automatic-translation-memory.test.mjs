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
 for(let i=0;i<3;i++)storage=await m.learnFinishedTranslations(storage,Array.from({length:80},(_,n)=>({...proposal,source:'Inspect the shield and chamber in sample '+(80*i+n)})),{completed:true,verify:async()=>true});
 assert.deepEqual(m.automaticMemoryStatus(storage),{eligible:240,blocked:0,remaining:0,full:true});
 const extra=await m.learnFinishedTranslations(storage,[proposal],{completed:true,verify:async()=>true});
 assert.equal(extra,storage);
 const conflict={...proposal,source:'Inspect the shield and chamber in sample 3',translation:'清潔腔室。'};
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
