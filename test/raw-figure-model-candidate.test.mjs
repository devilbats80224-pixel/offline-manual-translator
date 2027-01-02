import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createRawFigureJob,closeRawFigureJob,beginRawFigureCandidate,finishRawFigureCandidate,prepareRawFigureWorkerCandidate,invalidateRawFigureGeneration} from '../src/raw-figure-model-candidate.mjs';
const setup=()=>{const ctl=new AbortController(),job=createRawFigureJob(ctl.signal),generation={},counts={},probe={calls:0};let current=true;
 const fresh=(context={},source={})=>({context,source,token:beginRawFigureCandidate(job,context,source,()=>current)});
 const opts=(a,reason='primary',area='figure-uncertain')=>({signal:ctl.signal,provenance:{area,context:a.context,source:a.source,reason},rawFigureAttempt:a.token});
 const run=async(a,input,{owner=generation,options=opts(a),reply='測試候選',fail=false}={})=>{const memo=prepareRawFigureWorkerCandidate(options,input,owner,()=>current,k=>{counts[k]=(counts[k]??0)+1;});const send=async()=>{probe.calls++;if(fail)throw Error('fixture error');return reply;};return memo?memo.run(send):send();};
 return {ctl,job,generation,counts,probe,fresh,opts,run,stop:()=>current=false,done:()=>closeRawFigureJob(job)};};
test('source-screen acceptance is required before storing; rejected/retried/failed and changed-context raw inputs never become memo',async()=>{
 const q=setup();try{
  let a=q.fresh();await q.run(a,'exact input A');assert.equal(finishRawFigureCandidate(a.token,false),false);
  a=q.fresh();await q.run(a,'exact input A');assert.equal(q.probe.calls,2);assert.equal(finishRawFigureCandidate(a.token,true),true);
  a=q.fresh();await q.run(a,'exact input A plus different context prompt');assert.equal(q.probe.calls,3);assert.equal(finishRawFigureCandidate(a.token,true),true);
  a=q.fresh();await q.run(a,'exact input A');assert.equal(q.probe.calls,3);assert.equal(finishRawFigureCandidate(a.token,false),false);
  a=q.fresh();await q.run(a,'exact input A');assert.equal(q.probe.calls,4);assert.equal(finishRawFigureCandidate(a.token,true),true);
  a=q.fresh();await q.run(a,'exact input A',{options:q.opts(a,'anchor-retry')});assert.equal(q.probe.calls,5);assert.equal(finishRawFigureCandidate(a.token,true),false);
  a=q.fresh();await assert.rejects(()=>q.run(a,'raw error',{fail:true}),/fixture error/);assert.equal(finishRawFigureCandidate(a.token,true),false);
  a=q.fresh();await q.run(a,'raw error');assert.equal(q.probe.calls,7);assert.equal(finishRawFigureCandidate(a.token,true),true);
  a=q.fresh();await q.run(a,'two-call source');await q.run(a,'retry source',{options:q.opts(a,'compact-retry')});assert.equal(finishRawFigureCandidate(a.token,true),false);
  a=q.fresh();await q.run(a,'two-call source');assert.equal(q.probe.calls,10);assert.equal(finishRawFigureCandidate(a.token,true),true);
 }finally{q.done();}
});
test('scope exact same job signal, worker generation, input, context identity, options and abort; no raw result survives invalidation',async()=>{
 const q=setup();try{
  let a=q.fresh();await q.run(a,'same complete input');assert.equal(finishRawFigureCandidate(a.token,true),true);
  for(const modify of [o=>({...o,decoderOptions:{max_new_tokens:17}}),o=>({...o,signal:new AbortController().signal}),o=>({...o,provenance:{...o.provenance,context:{}}}),o=>({...o,provenance:{...o.provenance,source:{}}}),o=>({...o,provenance:{...o.provenance,area:'body'}})]){
   a=q.fresh();await q.run(a,'same complete input',{options:modify(q.opts(a))});assert.equal(finishRawFigureCandidate(a.token,true),false);
  }
  assert.equal(q.probe.calls,6);
  const other={};a=q.fresh();await q.run(a,'same complete input',{owner:other});assert.equal(q.probe.calls,7);assert.equal(finishRawFigureCandidate(a.token,true),true);
  invalidateRawFigureGeneration(q.job,other);a=q.fresh();await q.run(a,'same complete input',{owner:other});assert.equal(q.probe.calls,8);assert.equal(finishRawFigureCandidate(a.token,true),true);
  a=q.fresh();await q.run(a,'same complete input',{owner:other});q.ctl.abort();assert.equal(finishRawFigureCandidate(a.token,true),false);assert.equal(q.fresh().token,null);assert.equal(q.probe.calls,8);
 }finally{q.done();}
 const q2=setup();try{const a=q2.fresh();await q2.run(a,'same complete input');assert.equal(q2.probe.calls,1);assert.equal(finishRawFigureCandidate(a.token,true),true);q2.stop();assert.equal(q2.fresh().token,null);}finally{q2.done();}
});
test('bounded ephemeral slots, no stored candidate on ambiguous current or oversized input',async()=>{
 const q=setup();try{for(let i=0;i<65;i++){const a=q.fresh();await q.run(a,'entry '+i);assert.equal(finishRawFigureCandidate(a.token,true),i<64);}
  let a=q.fresh();await q.run(a,'entry 64');assert.equal(q.probe.calls,66);assert.equal(finishRawFigureCandidate(a.token,true),false);
  a=q.fresh();await q.run(a,'x'.repeat(8193));assert.equal(finishRawFigureCandidate(a.token,true),false);
  q.stop();assert.equal(q.fresh().token,null);
 }finally{q.done();}
});
test('actual figure app keeps independent quality checks, primary-only provider and job disposal',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),engine=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8'),wasm=readFileSync(new URL('../src/engine-wasm-core.mjs',import.meta.url),'utf8'),worker=readFileSync(new URL('../src/engine-worker.mjs',import.meta.url),'utf8');
 const image=app.slice(app.indexOf('async function translateImages('),app.indexOf("$('ocr').onclick"));
 assert.match(image,/await renderText\(x\.text,terms,\(y,reason\)=>\{localFigureModel=true;return translateOnDemand\(y,halt\.signal,requestMeta\(figureArea,coverageContext,x,reason\),rawFigureAttempt\);\}/u);
 assert.match(image,/figureNumericDraftCurrent\(x\.text,guardDomainSenseDraft\(x\.text,rawDraft\)\);const screenedRaw=tr;[\s\S]+finishRawFigureCandidate\(rawFigureAttempt,\(\)=>tr===screenedRaw[\s\S]+regionIssues\(x\.text,tr\.text,true\)/u);
 assert.match(image,/finally\{if\(!early\)\{clearStagedFigurePreviews\(j\);if\(prefetch\)bodyFigureStageBuffers.delete\(prefetch\);\}closeRawFigureJob\(rawFigureJob\);if\(!early\)\{running=null;halt=null/u);
 assert.match(engine,/const generation=worker,send=\(\)=>call\('translate',\{text:t,\.\.\.\(trainedNative\?\{nativeScope\}:\{\}\)\},opts\?\.provenance\)/u);
 assert.match(worker,/\.translate\(data\.text, data\.nativeScope===undefined\?undefined:\{nativeScope:data\.nativeScope\}\)/u);assert.match(wasm,/forced_eos_token_id:null,do_sample:false,num_beams:1/u);
});
