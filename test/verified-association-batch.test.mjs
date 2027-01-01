import test from 'node:test';
import assert from 'node:assert/strict';
import {newAutomaticBatchProposals,offerAutomaticProposal,learnFinishedTranslations,serializeAutomaticMemory,readAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const rows=Array.from({length:1200},(_,i)=>({scope:'fab:amat-p5000-pecvd',source:'Inspect the shield and chamber in sample '+i,translation:'檢查樣品 '+i+' 的護罩與腔室。'}));
test('completed approved occurrence batch does not silently discard the 81st and later proposal, retains exact readback without silent truncation',async()=>{
 const queue=newAutomaticBatchProposals();for(const r of rows)offerAutomaticProposal(queue,r);offerAutomaticProposal(queue,rows[0]);
 assert.equal(queue.rows.length,1200);
 let report,calls=0;
 const memory=await learnFinishedTranslations([],queue.rows,{completed:true,completeBatch:true,verify:async()=>{calls++;return true;},onReport:r=>report=r});
 assert.equal(memory.length,1200);assert.equal(calls,1200);assert.equal(report.newPairs,1200);assert.equal(report.capacityHeld,0);
 assert.deepEqual(readAutomaticMemory(serializeAutomaticMemory(memory)),memory);
 let duplicate;
 const again=await learnFinishedTranslations(memory,queue.rows,{completed:true,completeBatch:true,verify:async()=>{throw Error('no reproof needed');},onReport:r=>duplicate=r});
 assert.equal(again,memory);assert.equal(duplicate.alreadyBound,1200);assert.equal(duplicate.capacityHeld,0);
});
test('verified additions beyond the former two-million-character cap persist alongside existing rows',async()=>{
 const base=[];let used=serializeAutomaticMemory(base).length;
 for(let i=1;;i++){
  const row={key:i.toString(16).padStart(64,'0'),translation:'核'.repeat(760)},size=JSON.stringify(row).length+(base.length?1:0);
  if(used+size>2_000_000){const available=2_000_000-used-JSON.stringify({key:row.key,translation:''}).length-(base.length?1:0);if(available>=1)base.push({...row,translation:'核'.repeat(available)});break;}
  base.push(row);used+=size;
 }
 const bytes=serializeAutomaticMemory(base);assert.ok(bytes.length<=2_000_000);assert.deepEqual(readAutomaticMemory(bytes),base);
 let report,calls=0;const stored=await learnFinishedTranslations(base,[rows[0]],{completed:true,completeBatch:true,verify:async()=>{calls++;return true;},onReport:r=>report=r});
 assert.equal(calls,1);assert.equal(stored.length,base.length+1);assert.deepEqual(stored.slice(0,base.length),base);assert.equal(report.capacityHeld,0);assert.deepEqual(readAutomaticMemory(serializeAutomaticMemory(stored)),stored);
});
test('failed reproof and stale authority cannot write a partially verified batch',async()=>{
 let allowed=true,calls=0,reported=false;
 const r=await learnFinishedTranslations([],rows.slice(0,100),{completed:true,completeBatch:true,allowed:()=>allowed,verify:async()=>{if(++calls===81)allowed=false;return true;},onReport:()=>reported=true});
 assert.deepEqual(r,[]);assert.equal(reported,false);
 let report;const rejected=await learnFinishedTranslations([],rows.slice(0,90),{completed:true,completeBatch:true,verify:async(s)=>s===rows[0].source,onReport:x=>report=x});
 assert.equal(rejected.length,1);assert.equal(report.reproofRejected,89);
});

test('CAS recovery does not let stale caller overwrite another tab automatic payload',async()=>{
 const {createDurableMemory}=await import('../src/local-durable-memory.mjs');
 let actual;
 const move=async update=>{if(update){const next=update(actual);if(next!==undefined)actual=structuredClone(next);}return structuredClone(actual);};
 const make=()=>createDurableMemory({move,seed:()=>({automatic:'old',corrections:'keep'}),validate:x=>x});
 const a=make(),b=make();await a.start();await b.start();
 await b.save({automatic:'new'},{expected:{automatic:'old'}});
 await assert.rejects(a.save({automatic:'stale'},{expected:{automatic:'old'}}),/changed/);
 // The failed save recovered A's internal revision, not its stale caller data.
 await assert.rejects(a.save({automatic:'stale-again'},{expected:{automatic:'old'}}),/payload changed/);
 assert.equal(actual.data.automatic,'new');assert.equal(actual.data.corrections,'keep');
 const saved=await a.save({automatic:'next'},{expected:{automatic:'new'}});assert.equal(saved.data.automatic,'next');
});

test('same automatic bytes with a newer manual correction or glossary cannot authorize stale batch after transaction recovery',async()=>{
 const {createDurableMemory}=await import('../src/local-durable-memory.mjs');
 for(const field of ['corrections','glossary']){
  let actual;const move=async update=>{if(update){const next=update(actual);if(next!==undefined)actual=structuredClone(next);}return structuredClone(actual);};
  const make=()=>createDurableMemory({move,seed:()=>({automatic:'old',corrections:'manual-old',glossary:'terms-old'}),validate:x=>x});
  const a=make(),b=make();await a.start();await b.start();
  const old={automatic:'old',corrections:'manual-old',glossary:'terms-old'};await b.save({[field]:'new'});
  await assert.rejects(a.save({automatic:'stale'},{expected:old}),/changed/);
  await assert.rejects(a.save({automatic:'stale-again'},{expected:old}),/payload changed/);
  assert.equal(actual.data.automatic,'old');assert.equal(actual.data[field],'new');
  await a.save({automatic:'new-verified'},{expected:{...old,[field]:'new'}});assert.equal(actual.data.automatic,'new-verified');assert.equal(actual.data[field],'new');
 }
});
test('actual mergeSession loader cannot adopt newer readback correction basis with stale locally merged corrections',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function loadVettedMemory('),end=app.indexOf('\nlet learning=',start);
 assert.ok(start>=0&&end>start);
 for(const newer of [false,true]){
  const bindings={memoryEpoch:0,memoryOption:{checkbox:{checked:true}},memoryNeedsRetry:false,memoryPending:true,automaticMemory:[],automaticMemoryStoredBytes:'',automaticMemoryBasis:null,corrections:['local'],readCorrections:JSON.parse,mergeCorrections:(a,b)=>[...a,...b],serializeCorrections:JSON.stringify,readAutomaticMemory:JSON.parse,localCache:{clear(){}},setButtons(){},$:()=>({}),lastPreset:'fab',vettedMemory:{start:async()=>({data:{corrections:'["prior"]',automatic:'[]',glossary:''}}),save:async patch=>({data:{corrections:newer?'["other-tab"]':patch.corrections,automatic:'[]',glossary:''}})}};
  const cardsStart=app.indexOf('function refreshReviewedCrossPageCards('),cardsEnd=app.indexOf('function nativeParagraphCoverage(',cardsStart);assert.ok(cardsStart>=0&&cardsEnd>cardsStart);
  const pendingStart=app.indexOf('const pendingRawCanonicalCards=new Map();'),pendingEnd=app.indexOf('function mountPendingRawCanonicalCard(',pendingStart),crossStart=app.indexOf('function refreshCrossMainBodyProjections('),crossEnd=app.indexOf('// Passive hash-only current paired observation',crossStart);assert.ok(pendingStart>=0&&pendingEnd>pendingStart&&crossStart>=0&&crossEnd>crossStart);
  const run=new Function(...Object.keys(bindings),'const current=null,visibleReviewedCrossPageCards=new Map(),visibleNativeMainBodyCards=new Map(),activeCrossMainPairs=new Set(),activeCrossMainBodies=new Set(),activeCrossMainLeftBodies=new Set();'+app.slice(pendingStart,pendingEnd)+app.slice(crossStart,crossEnd)+app.slice(cardsStart,cardsEnd)+app.slice(start,end)+'\nreturn async()=>({ok:await loadVettedMemory({mergeSession:true}),basis:automaticMemoryBasis,corrections});')(...Object.values(bindings));
  const r=await run();assert.equal(r.ok,!newer);assert.deepEqual(r.corrections,['prior','local']);assert.equal(r.basis?.corrections,newer?undefined:'["prior","local"]');
 }
});

test('actual final association terminal guards nested geometry/output/revision and no-scope scanned current source',async()=>{
 const {readFileSync}=await import('node:fs'),{captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('function captureAssociationBatchTerminalCurrent('),end=app.indexOf('\nfunction updateAssociationBatchTerminal(',begin);
 assert.ok(begin>=0&&end>begin);
 const fixture=()=>{
  const u={text:'source',orig:'source',boxes:[{x:1,y:2,w:3,h:4,noOverlay:false}]};
  const doc={renderComparison(){},fileDigest:'a'.repeat(64),sections:[{p:1,units:[u],view:{x:0,y:0,w:100,h:100,rotation:0}}]};
  const job={doc,sections:[{lines:['source'],result:['譯文'],unresolved:[false]}],imageSections:[],automaticScope:null};
  const state={terms:'terms',receipt:['live'],ready:true};
  const capture=new Function('coverageRevision','captureOutputCoverageContext','outputCoverageCurrent','readTranslationAssociationEvidence','readyDocument',app.slice(begin,end)+'\nreturn captureAssociationBatchTerminalCurrent;')(()=>[state.terms],captureOutputCoverageContext,outputCoverageCurrent,()=>state.receipt,()=>state.ready);
  return {job,state,u,current:capture(job)};
 };
 for(const mutate of [x=>x.job.sections[0].result[0]='其他',x=>x.job.sections[0].lines[0]='other',x=>x.job.sections[0].unresolved[0]=true,x=>x.u.boxes[0].x++,x=>x.state.receipt=[],x=>x.state.terms='other',x=>x.state.ready=false,x=>x.job.doc={...x.job.doc},x=>x.job.imageSections.push({lines:[],result:[]})]){
  const x=fixture();assert.equal(x.current(),true);mutate(x);assert.equal(x.current(),false);
 }
 const aba=fixture();assert.equal(aba.current(),true);aba.state.terms='changed';assert.equal(aba.current(),false);aba.state.terms='terms';assert.equal(aba.current(),false,'revoked terminal cannot return after restoring earlier terms');
});
