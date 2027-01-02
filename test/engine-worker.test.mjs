import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {exactTransportProjection,anchorEngineCustody,readAnchorEngineRoster} from './anchor-engine-custody.mjs';
import {decodePackedResource,packedResources} from '../src/packed-resource.mjs';
import {createRawFigureJob,closeRawFigureJob,beginRawFigureCandidate,finishRawFigureCandidate,prepareRawFigureWorkerCandidate,invalidateRawFigureGeneration} from '../src/raw-figure-model-candidate.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {getPrivatePortableModel,usesPrivatePortableModel} from '../src/portable-private-model.mjs';
import {trainedMozillaNativeScope,resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
import {exactSourceSHA256} from '../src/bounded-source-sha.mjs';
import {captureLocalNativeActionInventory,currentLocalNativeActionInventory,captureLocalNativeRequestScope} from '../src/local-native-action-source.mjs';

function context(webKit=false,{holdFallback=false,reopened=false,observe=false,engineSource=null,trainedNative=false}={}){
 const events={},workers=[],revoked=[],timers=new Map();let nextTimer=0;
 const url={createObjectURL:()=> 'blob:offline',revokeObjectURL:x=>revoked.push(x)};
 class WorkerStub{
  constructor(){this.sent=[];workers.push(this);}
  postMessage(m,transfer=[]){if(this.failNext){this.failNext=false;throw Error('fixture post failed');}this.sent.push({m,transfer});}
  emit(data){this.onmessage({data});}
  terminate(){this.terminated=true;}
 }
 const el={dataset:{resource:'runtime.wasm'},textContent:'YQ=='};
 const doc={querySelectorAll:()=>[el],querySelector:()=>({textContent:'worker fixture'})};
 const src=engineSource??readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8');
 const observationSource=readFileSync(new URL('../src/local-model-request-observation.mjs',import.meta.url),'utf8').replace(/^export /gmu,'');
 const srcForTest=observationSource+'\n'+src.replace("import {exactSourceSHA256} from './bounded-source-sha.mjs';",'').replace("import {captureLocalNativeActionInventory,currentLocalNativeActionInventory,captureLocalNativeRequestScope} from './local-native-action-source.mjs';",'').replace("import {recordLocalModelRequest,recordRawFigureModelMemo,recordLocalModelBatchDispatch,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';",'').replace("import {trainedMozillaNativeScope,resolveTrainedMozillaResult} from './trained-mozilla-product-authority.mjs';",'').replace("import {getPrivatePortableModel,usesPrivatePortableModel} from './portable-private-model.mjs';",'').replace("import {recordLocalModelRequest} from './local-model-request-observation.mjs';",'').replace("import {recordLocalModelRequest,recordRawFigureModelMemo} from './local-model-request-observation.mjs';",'').replace("import {recordLocalModelRequest,recordRawFigureModelMemo,recordLocalModelBatchDispatch} from './local-model-request-observation.mjs';",'').replace("import {prepareRawFigureWorkerCandidate,invalidateRawFigureGeneration} from './raw-figure-model-candidate.mjs';",'').replace("import {decodePackedResource,packedResources} from './packed-resource.mjs';",'').replace(/^export (?:async )?(?=(?:const|function) )/gmu,m=>m.replace('export ','')).replace("await import('./engine-wasm-core.mjs')",'await loadCore()')+'\n({openEngine,createAuxiliaryEngine,readObservation:()=>globalThis.__readLocalModelRequests?.()});';
 let fallbackStarts=0,fallbackDisposals=0,fallbackProgress,finishFallback;
 const loadCore=async()=>({loadWasmEngine:async(_read,_keys,progress)=>{fallbackStarts++;fallbackProgress=progress;if(holdFallback)await new Promise(r=>{finishFallback=r;});return {translate:async t=>'本機：'+t,dispose(){fallbackDisposals++;}};}});
 const {openEngine:load,createAuxiliaryEngine:auxiliary,readObservation}=runInNewContext(srcForTest,{__TRAINED_MOZILLA_NATIVE__:trainedNative,__observeLocalModelRequests:observe,document:doc,loadCore,exactSourceSHA256,captureLocalNativeActionInventory,currentLocalNativeActionInventory,captureLocalNativeRequestScope,getPrivatePortableModel,usesPrivatePortableModel,trainedMozillaNativeScope,resolveTrainedMozillaResult,decodePackedResource,packedResources,prepareRawFigureWorkerCandidate,invalidateRawFigureGeneration,sessionStorage:{getItem:()=>reopened?"ready":null,setItem:()=>{}},navigator:{userAgent:webKit?'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile Safari/604.1':''},addEventListener:(k,v)=>events[k]=v,removeEventListener:(k,v)=>{if(events[k]===v)delete events[k];},Uint8Array,atob,Blob,DOMException,URL:url,Worker:WorkerStub,setTimeout:(f,ms)=>{const i=++nextTimer;timers.set(i,{f,ms});return i;},clearTimeout:i=>timers.delete(i)});
 return {load,auxiliary,readObservation,events,workers,revoked,fallbackStarts:()=>fallbackStarts,fallbackDisposals:()=>fallbackDisposals,progress:p=>fallbackProgress(p),finish:()=>finishFallback(),inspect:()=>[...timers].map(([id,{ms}])=>({id,ms})),fire:()=>{const [i,{f}]=timers.entries().next().value;timers.delete(i);f();}};
}
test('offline WASM worker serves only embedded assets and coalesces starts',async()=>{
 const {load,workers}=context();
 const a=load(),b=load();
 assert.equal(workers.length,1);
 const w=workers[0],prep=w.sent.shift().m;
 assert.equal(prep.type,'prepare');
 w.emit({type:'asset',id:11,name:'runtime.wasm'});
 assert.equal(w.sent[0].m.asset.byteLength,1);
 assert.equal(w.sent[0].transfer[0],w.sent[0].m.asset);
 w.emit({type:'asset',id:12,name:'https://untrusted.invalid/'});
 assert.equal(w.sent[1].m.failure,true);
 w.emit({type:'result',id:prep.id,value:true});
 assert.equal(await a,await b);
});
test('page replacement ends old WASM ownership and rejects pending calls',async()=>{
 const {load,events,workers,revoked}=context();
 const first=load(),w=workers[0];
 const prep=w.sent.shift().m;
 w.emit({type:'result',id:prep.id,value:true});
 const session=await first;
 const active=session.translate('A test string');
 await Promise.resolve();
 assert.ok(w.sent.some(({m})=>m.type==='translate'));
 events.pagehide();
 await assert.rejects(active,/已關閉或離開/);
 assert.equal(w.terminated,true);
 assert.ok(revoked.includes('blob:offline'));
 const next=load();
 assert.equal(workers.length,2);
 const now=workers[1],p=now.sent.shift().m;
 w.emit({type:'result',id:p.id,value:false});
 now.emit({type:'result',id:p.id,value:true});
 assert.equal(await next,session);
});

test('a silent cold worker is replaced once and simultaneous callers share the recovered engine',async()=>{
 const {load,workers,fire}=context(),steps=[];
 const a=load((phase)=>steps.push(phase));
 const b=load();
 const old=workers[0],attempt=old.sent[0].m;
 fire();
 for(let i=0;i<4;i++)await Promise.resolve();
 const current=workers[1];
 assert.equal(old.terminated,true);
 assert.ok(current,'must retry automatically after a cold worker never replies');
 assert.equal(workers.length,2);
 old.emit({type:'result',id:attempt.id,value:true});
 current.emit({type:'result',id:current.sent[0].m.id,value:true});
 assert.equal(await a,await b);
 assert.deepEqual(steps,['retry']);
});
test('two silent boot workers fail visibly and never start a third in that attempt',async()=>{
 const {load,workers,fire}=context();
 const flight=load();
 const caught=assert.rejects(flight,/未回應/u);
 fire();for(let i=0;i<4;i++)await Promise.resolve();fire();
 await caught;
 assert.equal(workers.length,2);
 assert.ok(workers.every(w=>w.terminated));
});

test('worker blob remains available throughout instance ownership and is revoked on close',async()=>{
 const {load,events,workers,revoked}=context();
 const opening=load();
 const w=workers[0],prep=w.sent[0].m;
 w.emit({type:'asset',id:1,name:'runtime.wasm'});
 assert.deepEqual(revoked,[],'a first asset message does not prove all deferred worker loading has finished');
 w.emit({type:'result',id:prep.id,value:true});
 await opening;
 assert.deepEqual(revoked,[],'the current worker owns one blob URL until termination');
 events.pagehide();
 assert.deepEqual(revoked,['blob:offline']);
});

test('WebKit recovers from a silent worker through one local independent runtime',async()=>{
 const {load,workers,events,fire,fallbackStarts,fallbackDisposals}=context(true);
 const pending=load(),same=load();
 assert.equal(workers.length,1);
 fire();
 const winner=await Promise.race([pending,new Promise((_,reject)=>setTimeout(()=>reject(Error('WebKit used the same silent worker owner again')),100))]);
 assert.equal(await same,winner);
 assert.equal(workers.length,1);assert.equal(workers[0].terminated,true);
 assert.equal(fallbackStarts(),1);assert.equal(await winner.translate('review line'),'本機：review line');
 events.pagehide();assert.equal(fallbackDisposals(),1);
});

test('working WebKit fallback gets an idle renewal but still has a fixed maximum boot budget',async()=>{
 const c=context(true,{holdFallback:true});
 const promise=c.load();
 c.fire();for(let i=0;i<8;i++)await Promise.resolve();
 assert.equal(c.fallbackStarts(),1);
 const first=c.inspect();
 assert.deepEqual(first.map(v=>v.ms).sort((a,b)=>a-b),[22000,52000]);
 c.progress('runtime-module-ready');
 const later=c.inspect();
 assert.equal(later.find(x=>x.ms===52000).id,first.find(x=>x.ms===52000).id);
 assert.notEqual(later.find(x=>x.ms===22000).id,first.find(x=>x.ms===22000).id);
 c.finish();
 const session=await promise;
 assert.equal(await session.translate('retained result'),'本機：retained result');
 assert.equal(c.inspect().length,0);
});

test('WebKit retries an unanswered translation once in the independent local runtime after a successful probe',async()=>{
 const {load,workers,fire,fallbackStarts}=context(true);
 const opening=load(),w=workers[0];
 w.emit({type:'result',id:w.sent[0].m.id,value:true});
 const session=await opening;
 const probe=session.translate('Safety check');
 await Promise.resolve();
 w.emit({type:'result',id:w.sent.at(-1).m.id,value:'安全檢查'});
 assert.equal(await probe,'安全檢查');
 const waiting=session.translate('second fixture');
 await Promise.resolve();
 assert.equal(w.sent.at(-1).m.type,'translate');
 fire();
 assert.equal(await waiting,'本機：second fixture');
 assert.equal(w.terminated,true);
 assert.equal(workers.length,1);
 assert.equal(fallbackStarts(),1);
});

test('WebKit same-tab reload keeps inference off the page and never starts a second engine on success',async()=>{
 const c=context(true,{reopened:true});
 const phases=[];
 const a=c.load(phase=>phases.push(phase)),b=c.load();
 assert.equal(c.workers.length,1,'A WebKit reload must be able to keep inference off its UI thread');
 const owner=c.workers[0],prep=owner.sent.shift().m;
 owner.emit({type:'result',id:prep.id,value:true});
 const session=await a;assert.equal(await b,session);
 const translation=session.translate('scan bounds');
 await Promise.resolve();
 const call=owner.sent.shift().m;
 assert.equal(call.type,'translate');
 owner.emit({type:'result',id:call.id,value:'掃描範圍'});
 assert.equal(await translation,'掃描範圍');
 assert.equal(c.fallbackStarts(),0);
 assert.ok(phases.includes('reopened-worker'));
});

test('in-page WebKit fallback decompresses one embedded asset at a time',async()=>{
 const source=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function serializeAssetReads('),end=source.indexOf('async function startLocalFallback');
 assert.ok(start>=0&&end>start);
 const serialize=runInNewContext(source.slice(start,end)+'\nserializeAssetReads;');
 const begun=[];let release;
 const read=serialize(async asset=>{
  begun.push(asset);
  if(asset==='encoder')await new Promise(r=>{release=r;});
  return asset;
 });
 const one=read('encoder'),two=read('decoder');
 await Promise.resolve();
 assert.deepEqual(begun,['encoder']);
 release();assert.deepEqual(await Promise.all([one,two]),['encoder','decoder']);
 assert.deepEqual(begun,['encoder','decoder']);
});

test('actual auxiliary worker transport loss recovers through primary once, not a semantic result',async()=>{
 const c=context(),first=c.load(),main=c.workers[0];main.emit({type:'result',id:main.sent[0].m.id,value:true});const primary=await first;
 const {createAdaptiveModelPool}=await import('../src/adaptive-model-pool.mjs');
 const pool=createAdaptiveModelPool({resources:()=>({cores:8,memoryGiB:8,packedModelBytes:80*1024*1024}),openAuxiliary:async()=>{
  const owner=c.auxiliary(),opening=owner.open(),w=c.workers.at(-1);w.emit({type:'result',id:w.sent[0].m.id,value:true});return {client:await opening,close:owner.close};
 },recoverable:e=>['NetworkError','InvalidStateError','TimeoutError'].includes(e.name)});
 const tick=()=>new Promise(r=>setImmediate(r));
 const wait=pool.primary(()=>primary.translate('primary'));await tick();
 const work=pool.body(()=>primary.translate('retry exact owner'),aux=>aux.translate('retry exact owner'));const caught=work.catch(e=>e);await tick();
 const aux=c.workers.at(-1);assert.notEqual(aux,main);assert.equal(aux.sent.at(-1).m.text,'retry exact owner');
 aux.onerror();await tick();assert.equal(aux.terminated,true);
 main.emit({type:'result',id:main.sent.at(-1).m.id,value:'先完成'});await wait;await tick();
 assert.equal(main.sent.at(-1).m.text,'retry exact owner','actual channel failure must retry only the exact unresolved owner');
 main.emit({type:'result',id:main.sent.at(-1).m.id,value:'完成'});assert.equal(await caught,'完成');await pool.close();
 const separate=c.auxiliary(),opening=separate.open(),w=c.workers.at(-1);w.emit({type:'result',id:w.sent[0].m.id,value:true});const semantic=await opening;
 const bad=semantic.translate('semantic owner');await tick();w.emit({type:'result',id:w.sent.at(-1).m.id,error:'semantic failure',errorCode:'MARIAN_TARGET_TOKEN_CONFLICT'});
 await assert.rejects(bad,{name:'Error',code:'MARIAN_TARGET_TOKEN_CONFLICT'});assert.equal(w.terminated,undefined,'a semantic reply is not a dead transport');
 const silent=semantic.translate('unanswered owner');await tick();c.fire();await assert.rejects(silent,{name:'TimeoutError',code:'EMBEDDED_WASM_TRANSLATE_NO_REPLY'});assert.equal(w.terminated,true);separate.close();assert.equal(main.terminated,undefined);
});
test('an auxiliary timeout does not start a third worker or kill the primary',async()=>{
 const c=context(true);
 const main=c.load(),primary=c.workers[0],p=primary.sent.shift().m;
 primary.emit({type:'result',id:p.id,value:true});
 const live=await main;
 const aux=c.auxiliary(),pending=aux.open();
 const secondary=c.workers[1];
 c.fire();await assert.rejects(pending,/未回應/u);
 assert.equal(c.workers.length,2);assert.equal(c.fallbackStarts(),0);
 aux.close();
 assert.equal(secondary.terminated,true);assert.equal(primary.terminated,undefined);
 const query=live.translate('original');
 await Promise.resolve();
 const d=primary.sent.shift().m;
 primary.emit({type:'result',id:d.id,value:'原文'});
 assert.equal(await query,'原文');
});

test('actual owner records exact successful Worker dispatch without adding provenance to its wire message',async()=>{
 const {load,workers,readObservation}=context(false,{observe:true}),first=load(),w=workers[0],prep=w.sent.shift().m;
 w.emit({type:'result',id:prep.id,value:true});const session=await first,contextKey={},source={};
 for(let i=0;i<2;i++){
  const pending=session.translate('invented input',{provenance:{area:'body',context:contextKey,source,reason:'primary'}});await Promise.resolve();
  const msg=w.sent.shift().m;assert.deepEqual(Object.keys(msg).sort(),['id','text','type']);assert.equal(msg.text,'invented input');
  w.emit({type:'result',id:msg.id,value:'測試'});await pending;
 }
 const report=readObservation();assert.equal(report.workerRequests,2);assert.equal(report.sameSourceContextDuplicates,1);assert.equal(report.areas.body,2);assert.doesNotMatch(JSON.stringify(report),/invented input/);
});

test('exact telemetry transport projection preserves old worker wire, results, failure and deadline; never activates new stamp',async()=>{
 const engine=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8'),observation=readFileSync(new URL('../src/local-model-request-observation.mjs',import.meta.url),'utf8');
 const custody=await anchorEngineCustody(),previous=exactTransportProjection(engine,observation);
 assert.match(custody.candidateStamp,/^[a-f0-9]{64}$/u);assert.notEqual(custody.candidateStamp,custody.engineStamp);assert.equal(custody.candidateApproved,false);
 // Later source changes have no projection authority and require fresh
 // independent model evidence; don't silently treat a new hash as this patch.
 assert.equal(exactTransportProjection(engine+'\n',observation),null);
 assert.equal(exactTransportProjection(engine,observation+'\n'),null);
 if(custody.engineStamp!=='9a0d20c1fc66ff9802f152e36c12787ab94fc431d7c01056e067aa08ec4a849a'){
  assert.equal(previous,null);return;
 }
 assert.ok(previous);assert.equal(custody.projectedStamp,'fd375803eb9b0ebe89ecb9abf9d894f1054a4d951ea0ffb76d9da93ea907a81a');
 assert.equal(custody.transportProjection,true);assert.equal(custody.approved,false);assert.equal(custody.actualModelReplayRequired,true);
 assert.equal(custody.requiredKnownRequests,25);assert.equal(custody.requiredPositiveControls,1);
 async function run(source,observe){
  const c=context(false,{observe,engineSource:source}),start=c.load(),w=c.workers[0],wire=[];
  const prep=w.sent.shift().m;wire.push(prep);w.emit({type:'result',id:prep.id,value:true});
  const session=await start,meta={area:'body',context:{},source:{},reason:'anchor-retry'},options={provenance:meta};
  const p=session.translate('invented masked sentence',options);await Promise.resolve();
  const first=w.sent.shift().m;wire.push(first);const deadlines=c.inspect();w.emit({type:'result',id:first.id,value:'測試'});const result=await p;
  const error=session.translate('invented error sentence',options);await Promise.resolve();
  const message=w.sent.shift().m;wire.push(message);w.emit({type:'result',id:message.id,error:'fixture engine failed'});await assert.rejects(error,/fixture engine failed/u);
  w.failNext=true;await assert.rejects(session.translate('invented failed dispatch',options),/fixture post failed/u);
  const pending=session.translate('invented timeout',options);await Promise.resolve();wire.push(w.sent.shift().m);const timeout=c.inspect();const failure=assert.rejects(pending,/譯文未回傳/u);c.fire();await failure;
  c.events.pagehide();
  if(observe&&source===engine){const o=c.readObservation();assert.equal(o.workerRequests,3);assert.equal(o.reasons['anchor-retry'],3);}
  return JSON.stringify({wire,result,deadlines,timeout,terminated:w.terminated,workers:c.workers.length});
 }
 const old=await run(previous,false);
 assert.equal(await run(engine,false),old);assert.equal(await run(engine,true),old);
 async function fallback(source,observe){
  const c=context(true,{observe,engineSource:source}),opening=c.load(),w=c.workers[0];c.fire();
  const live=await opening;
  const result=await live.translate('invented fallback',{provenance:{area:'body',context:{},source:{},reason:'anchor-retry'}});
  c.events.pagehide();
  if(observe&&source===engine){const report=c.readObservation();assert.equal(report.localFallbackRequests,1);assert.equal(report.workerRequests,0);}
  return JSON.stringify({result,terminated:w.terminated,starts:c.fallbackStarts(),disposed:c.fallbackDisposals(),workers:c.workers.length});
 }
 const oldFallback=await fallback(previous,false);
 assert.equal(await fallback(engine,false),oldFallback);assert.equal(await fallback(engine,true),oldFallback);
});

test('exact Marian input/output holds survive worker transport without retry or untrusted error codes',async()=>{
 const c=context(),opening=c.load(),w=c.workers[0],prep=w.sent.shift().m;w.emit({type:'result',id:prep.id,value:true});const engine=await opening;
 for(const code of ['MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT','MARIAN_MODEL_CONTRACT','MOZILLA_EMPTY_TARGET','MOZILLA_NATIVE_SOURCE_HELD','UNTRUSTED']){
  const result=engine.translate('invented sentence');await Promise.resolve();const req=w.sent.shift().m;
  w.emit({type:'result',id:req.id,error:'typed held',errorCode:code});
  await assert.rejects(result,e=>e.message==='typed held'&&e.code===(code==='UNTRUSTED'?undefined:code));
  assert.equal(c.workers.length,1);assert.equal(w.sent.length,0);
 }
});

test('same complete raw local model input across distinct current figure owners avoids only second computation; both independently screen',async()=>{
 const {load,workers,readObservation}=context(false,{observe:true}),opening=load(),w=workers[0];
 w.emit({type:'result',id:w.sent.shift().m.id,value:true});const session=await opening;
 const ctl=new AbortController(),job=createRawFigureJob(ctl.signal),terms=parseGlossary(defaultTerms('fab'));
 const sources=[10,20].map(n=>'Use a MiraWIPE cloth and wait for '+n+' s.');
 const contexts=[{nativePageLines:['One synthetic context']},{nativePageLines:['A different synthetic context']}],owners=[{},{}],committed=[],inputs=[];let verified=0,wire=0;
 try{
  for(let i=0;i<2;i++){
   const attempt=beginRawFigureCandidate(job,contexts[i],owners[i],()=>true);
   const source=sources[i],draft=await renderText(source,terms,async(t,reason)=>{
    inputs.push(t);
    assert.equal(reason,'primary');const pending=session.translate(t,{signal:ctl.signal,provenance:{area:'figure-uncertain',context:contexts[i],source:owners[i],reason},rawFigureAttempt:attempt});
    await Promise.resolve();const msg=w.sent.shift()?.m;if(msg){wire++;assert.deepEqual(Object.keys(msg).sort(),['id','text','type']);w.emit({type:'result',id:msg.id,value:'使用 QZXMNAB0000CDXZQ，並等待 QZXMNAB0001CDXZQ。'});}return pending;
   },contexts[i]);
   const screened=guardDomainSenseDraft(source,draft);assert.equal(screened.text,'使用 MiraWIPE 高纖無塵布，並等待 '+(i?20:10)+' s。');assert.equal(printedNumericInvariant(source,screened.text).exact,true);assert.equal(screened.review,false);assert.equal(!!screened.untranslated,false);assert.deepEqual(translationIssues(source,screened.text,true),[]);verified++;
   committed.push(finishRawFigureCandidate(attempt,true));
  }
  assert.equal(verified,2);assert.equal(inputs.length,2);assert.equal(inputs[0],inputs[1]);assert.equal(wire,1);assert.deepEqual(committed,[true,true]);const r=readObservation();assert.equal(r.workerRequests,1);assert.equal(r.rawFigureMemoHits,1);assert.equal(r.rawFigureMemoStores,1);assert.doesNotMatch(JSON.stringify(r),/MiraWIPE|QZXMN|等待/u);
 }finally{closeRawFigureJob(job);}
});

test('actual worker generation replacement and independent local fallback never retain or reuse raw candidate',async()=>{
 const ctl=new AbortController(),job=createRawFigureJob(ctl.signal),source={},contextKey={};
 const make=()=>{const token=beginRawFigureCandidate(job,contextKey,source,()=>true);return {token,options:{signal:ctl.signal,provenance:{area:'figure-uncertain',context:contextKey,source,reason:'primary'},rawFigureAttempt:token}};};
 try{
  const c=context(false),pending=c.load();let w=c.workers[0];w.emit({type:'result',id:w.sent.shift().m.id,value:true});let session=await pending;
  let a=make(),p=session.translate('same raw generation',a.options);await Promise.resolve();w.emit({type:'result',id:w.sent.shift().m.id,value:'測試候選'});assert.equal(await p,'測試候選');assert.equal(finishRawFigureCandidate(a.token,true),true);
  c.events.pagehide();const next=c.load();w=c.workers[1];w.emit({type:'result',id:w.sent.shift().m.id,value:true});session=await next;
  a=make();p=session.translate('same raw generation',a.options);await Promise.resolve();const msg=w.sent.shift().m;assert.equal(msg.type,'translate');w.emit({type:'result',id:msg.id,value:'新世代候選'});assert.equal(await p,'新世代候選');assert.equal(finishRawFigureCandidate(a.token,true),true);
  const f=context(true),start=f.load(),fw=f.workers[0];fw.emit({type:'result',id:fw.sent.shift().m.id,value:true});const other=await start;
  a=make();p=other.translate('same raw generation',a.options);await Promise.resolve();assert.equal(fw.sent.at(-1).m.type,'translate');f.fire();assert.equal(await p,'本機：same raw generation');assert.equal(finishRawFigureCandidate(a.token,true),false);
  a=make();assert.equal(await other.translate('same raw generation',a.options),'本機：same raw generation');assert.equal(finishRawFigureCandidate(a.token,true),false);
 }finally{closeRawFigureJob(job);}
});

test('trained native worker transports the current exact source scope, never arbitrary host provenance or target',async()=>{
 const c=context(false,{observe:true,trainedNative:true}),opening=c.load(),w=c.workers[0];
 w.emit({type:'result',id:w.sent.shift().m.id,value:true});const session=await opening;
 const exact='Synthetic source for trained native owner',contextKey={documentScope:'fab:reviewed-synthetic'},owner={text:exact,orig:exact};
 const provenance={area:'body',context:contextKey,source:owner,reason:'primary'};
 const nextRequest=async()=>{while(!w.sent.length)await new Promise(r=>setImmediate(r));return w.sent.shift().m;};
 const pending=session.translate(exact,{provenance});const inventory=await nextRequest();assert.equal(inventory.type,'native-inventory');assert.equal(inventory.snapshot.revision,captureLocalNativeActionInventory().revision);w.emit({type:'result',id:inventory.id,value:inventory.snapshot.revision});const req=await nextRequest();
 assert.deepEqual(Object.keys(req).sort(),['id','nativeScope','text','type']);
 assert.deepEqual(JSON.parse(JSON.stringify(req.nativeScope)),{kind:'verified-semiconductor-profile',profile:'fab',localInventoryRevision:inventory.snapshot.revision});
 assert.equal(req.text,exact);assert.equal(req.provenance,undefined);assert.equal(req.target,undefined);
 w.emit({type:'result',id:req.id,value:{text:'本機測試'}});assert.equal(await pending,'本機測試');
 const unknown=session.translate('Different source',{provenance:{...provenance,context:{documentScope:'unknown:unreviewed'}}});
 const other=await nextRequest();assert.deepEqual(JSON.parse(JSON.stringify(other.nativeScope)),{localInventoryRevision:inventory.snapshot.revision});
 w.emit({type:'result',id:other.id,value:{text:'其他來源'}});assert.equal(await unknown,'其他來源');
 const rejected=session.translate(exact,{provenance});const bad=await nextRequest();
 w.emit({type:'result',id:bad.id,value:{exactNativeAction:true,text:'錯誤證據',targetRef:{sourceSHA:'0'.repeat(64)}}});
 await assert.rejects(rejected,/source reference mismatch/u);
 const report=c.readObservation();assert.equal(report.workerRequests,3);assert.doesNotMatch(JSON.stringify(report),/Synthetic source|Different source/u);
});

test('current anchor identity accepts exact declared additional source roles but never arbitrary or missing sources',async()=>{
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8'),expression=build.match(/^const anchorEngineFiles=(.+);$/mu)?.[1];
 const roster=readAnchorEngineRoster(expression);
 assert.ok(roster.primaryFiles.includes('src/trained-mozilla-native-equipment-state.mjs'));
 assert.ok(roster.primaryFiles.includes('src/trained-mozilla-public-term-actions.mjs'));
 assert(!roster.candidateScope.includes('src/trained-mozilla-public-term-actions.mjs'));
 const extra=expression.replace("'src/trained-mozilla-native-equipment-state.mjs'","'src/trained-mozilla-native-equipment-state.mjs','src/new-reviewed-role.mjs'");
 assert.equal(readAnchorEngineRoster(extra).primaryFiles.length,roster.primaryFiles.length+1);
 for(const bad of [
   expression.replace("'src/engine.mjs',",''),
   expression.replace("'src/trained-mozilla-native-equipment-state.mjs'","'src/../engine.mjs'"),
   expression.replace("'src/trained-mozilla-native-equipment-state.mjs'","'src/trained-mozilla-native-session.mjs'"),
   expression.replace("'src/trained-mozilla-native-equipment-state.mjs'","readCandidate()"),
   expression.replace('trainedNative?','arbitraryFlag?')
 ])assert.throws(()=>readAnchorEngineRoster(bad),/identity/u);
 const proof=await anchorEngineCustody(),policy=readFileSync(new URL('../src/anchor-retry-proof.mjs',import.meta.url),'utf8');
 const approved=['provenEngine','reviewedChunkedEngine'].map(k=>policy.match(new RegExp("const "+k+"='([a-f0-9]{64})';","u"))?.[1]);
 assert.equal(proof.approved,approved.includes(proof.engineStamp));
 assert.equal(proof.actualModelReplayRequired,!proof.approved);
});
