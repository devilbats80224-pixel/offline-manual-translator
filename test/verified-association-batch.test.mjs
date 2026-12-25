import test from 'node:test';
import assert from 'node:assert/strict';
import {newAutomaticBatchProposals,offerAutomaticProposal,learnFinishedTranslations,serializeAutomaticMemory,readAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const rows=Array.from({length:260},(_,i)=>({scope:'fab:amat-p5000-pecvd',source:'Inspect the shield and chamber in sample '+i,translation:'檢查樣品 '+i+' 的護罩與腔室。'}));
test('completed approved occurrence batch does not silently discard the 81st and later proposal, retains storage cap and exact readback',async()=>{
 const queue=newAutomaticBatchProposals();for(const r of rows)offerAutomaticProposal(queue,r);offerAutomaticProposal(queue,rows[0]);
 assert.equal(queue.rows.length,260);
 let report,calls=0;
 const memory=await learnFinishedTranslations([],queue.rows,{completed:true,completeBatch:true,verify:async()=>{calls++;return true;},onReport:r=>report=r});
 assert.equal(memory.length,240);assert.equal(calls,240);assert.equal(report.newPairs,240);assert.equal(report.capacityHeld,20);
 assert.deepEqual(readAutomaticMemory(serializeAutomaticMemory(memory)),memory);
 let duplicate;
 const again=await learnFinishedTranslations(memory,queue.rows,{completed:true,completeBatch:true,verify:async()=>{throw Error('no reproof needed');},onReport:r=>duplicate=r});
 assert.equal(again,memory);assert.equal(duplicate.alreadyBound,240);assert.equal(duplicate.capacityHeld,20);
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
  const run=new Function(...Object.keys(bindings),app.slice(start,end)+'\nreturn async()=>({ok:await loadVettedMemory({mergeSession:true}),basis:automaticMemoryBasis,corrections});')(...Object.values(bindings));
  const r=await run();assert.equal(r.ok,!newer);assert.deepEqual(r.corrections,['prior','local']);assert.equal(r.basis?.corrections,newer?undefined:'["prior","local"]');
 }
});
