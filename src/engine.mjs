import {exactSourceSHA256} from './bounded-source-sha.mjs';
import {captureLocalNativeActionInventory,currentLocalNativeActionInventory,captureLocalNativeRequestScope} from './local-native-action-source.mjs';
import {trainedMozillaNativeScope,resolveTrainedMozillaResult} from './trained-mozilla-product-authority.mjs';
const trainedNative=typeof __TRAINED_MOZILLA_NATIVE__!=='undefined'&&__TRAINED_MOZILLA_NATIVE__;
import {recordLocalModelRequest,recordRawFigureModelMemo,recordLocalModelBatchDispatch,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';
import {prepareRawFigureWorkerCandidate,invalidateRawFigureGeneration} from './raw-figure-model-candidate.mjs';
import {decodePackedResource,packedResources} from './packed-resource.mjs';
import {getPrivatePortableModel,usesPrivatePortableModel} from './portable-private-model.mjs';
const decoded=s=>Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function createEngineOwner({auxiliary=false}={}){
let worker=null,ready=null,serial=0,waiting=new Map(),progressReporter,workerURL=null;
let pageEpoch=0,bootTimer=null,localFallback=null,rawFigureJob=null;
const bootIdle=20000;
const reopenKey='paperflow.webkit-engine-owner.v1';
function reopenedWebKit(){
 if(!usesWebKit())return false;
 try{return sessionStorage.getItem(reopenKey)==='ready';}catch{return false;}
}
const silenceCode='EMBEDDED_WASM_NO_PROGRESS', inferenceSilence='EMBEDDED_WASM_TRANSLATE_NO_REPLY';
function closeWorker(reason,{release=true}={}){
 const previous=worker;worker=null;
 invalidateRawFigureGeneration(rawFigureJob,previous);rawFigureJob=null;
 if(release)ready=null;
 clearTimeout(bootTimer);bootTimer=null;
 previous?.terminate();
 if(workerURL)URL.revokeObjectURL(workerURL);workerURL=null;
 for(const p of waiting.values())p.reject(reason instanceof Error?reason:Error(reason));
 waiting.clear();
}
function shutDown(){
 pageEpoch++;closeWorker('頁面已關閉或離開。');
 const previous=localFallback;localFallback=null;
 if(previous)void Promise.resolve(previous.dispose?.()).catch(()=>{});
}
addEventListener('pagehide',shutDown);
function call(type,rest={},provenance){
 const id=++serial;
 return new Promise((resolve,reject)=>{
  const owner=worker;
  const inference=type==='translate'||type==='translate-batch';
  const inferenceLength=type==='translate-batch'?rest.sources.reduce((n,s)=>n+s.length,0):rest.text?.length??0;
  const giveUp=inference?setTimeout(()=>{
   if(owner!==worker||!waiting.has(id))return;
   const error=Error('本機翻譯執行緒已啟動，但譯文未回傳，已保留原稿。');
   error.name='TimeoutError';error.code=inferenceSilence;
   closeWorker(error);
  },Math.min(26000,12000+inferenceLength*40)):null;
  const settle=fn=>value=>{clearTimeout(giveUp);fn(value);};
  waiting.set(id,{resolve:settle(resolve),reject:settle(reject)});
  try{owner.postMessage({type,id,...rest});if(type==='translate')recordLocalModelRequest(rest.text,provenance);else if(type==='translate-batch'){recordLocalModelBatchDispatch(rest.sources.length);for(let i=0;i<rest.sources.length;i++)recordLocalModelRequest(rest.sources[i],provenance[i]);}}catch(err){waiting.delete(id);settle(reject)(err);}
 });
}
function startAttempt(progress){
 const portable=getPrivatePortableModel(),assets=portable?new Map(portable.names.map(n=>[n,true])):packedResources(document.querySelectorAll('script[data-resource]'));
 const script=document.querySelector('script[data-translation-worker]');
 if(!script||!assets.size)throw Error('找不到單檔內嵌的翻譯引擎。');
 progressReporter=progress;
 const url=URL.createObjectURL(new Blob([script.textContent],{type:'text/javascript'}));
 try{worker=new Worker(url,{name:auxiliary?'offline-translation-aux':'offline-translation'});workerURL=url;}
 catch(err){URL.revokeObjectURL(url);throw err;}
 const current=worker;
 let initializing=true,lastPhase='worker-message';
 const watch=()=>{
  clearTimeout(bootTimer);
  bootTimer=setTimeout(()=>{
   if(current===worker&&initializing){
    const failure=Error('本機翻譯引擎啟動未回應，已保留原稿。（'+lastPhase+'）');
    failure.code=silenceCode;
    closeWorker(failure,{release:false});
   }
  },bootIdle);
 };
 watch();
 current.onmessage=async({data})=>{
  if(current!==worker)return;
  if(initializing)watch();
  // Keep the worker's source reachable for deferred startup/import work.
  // closeWorker revokes the single URL after terminating its owner.
  if(data.type==='asset'){
   if(assets.has(data.name))lastPhase='asset-'+data.name.replace(/[^a-z0-9.-]/giu,'-');
   let raw;
   try{if(portable)raw=await portable.read(data.name);else {const n=assets.get(data.name);if(n)raw=decodePackedResource(n,decoded).buffer;}}catch{}
   if(current!==worker)return;
   if(raw)current.postMessage({type:'asset-result',id:data.id,asset:raw,...(portable?{encoding:'identity'}:{})},[raw]);
   else current.postMessage({type:'asset-result',id:data.id,failure:true});
  }else if(data.type==='progress'){
   if(typeof data.phase==='string'&&/^[a-z-]{1,35}$/u.test(data.phase))lastPhase=data.phase;
   progressReporter?.(data.phase,data.name);
  }
  else if(data.type==='result'){
   const p=waiting.get(data.id);if(!p)return;
   waiting.delete(data.id);if(data.error){const e=Error(data.error);if(['MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT','MARIAN_MODEL_CONTRACT','MOZILLA_EMPTY_TARGET','MOZILLA_NATIVE_SOURCE_HELD'].includes(data.errorCode))e.code=data.errorCode;p.reject(e);}else p.resolve(data.value);
  }
 };
 // The Worker error event is a transport failure, not a model result.
 // Keep ordinary semantic error replies (including explicit model error
 // codes) untyped so only a vanished auxiliary request may be retried.
 current.onerror=()=>{if(current===worker){const error=Error('本機翻譯執行緒無法啟動。');error.name='NetworkError';closeWorker(error,{release:!initializing});}};
 return call('prepare',{resources:[...assets.keys()]}).then(result=>{
  initializing=false;
  if(current===worker){clearTimeout(bootTimer);bootTimer=null;}
  return result;
 },error=>{
  if(current===worker)closeWorker(error,{release:false});
  throw error;
 });
}
function usesWebKit(){
 const ua=globalThis.navigator?.userAgent??'';
 return /AppleWebKit/iu.test(ua)&&(/iPhone|iPad|iPod/iu.test(ua)||!/Chrome|Chromium|Edg|OPR/iu.test(ua));
}
function serializeAssetReads(read){
 let tail=Promise.resolve();
 return name=>{
  const next=tail.then(()=>read(name));
  tail=next.catch(()=>{});
  return next;
 };
}
async function startLocalFallback(progress,epoch){
 const portable=getPrivatePortableModel(),elements=portable?new Map(portable.names.map(n=>[n,true])):packedResources(document.querySelectorAll('script[data-resource]'));
 let idleTimer=null,hardTimer=null,expired=false,lastPhase='module-import',invalidate;
 const expiry=new Promise((_,reject)=>{invalidate=reject;});
 const expire=kind=>{
  expired=true;
  invalidate(Error('本機翻譯備援未回應，已保留原稿。（'+kind+'-'+lastPhase+'）'));
 };
 const advance=(phase,name)=>{
  if(expired||epoch!==pageEpoch)return;
  if(typeof phase==='string'&&/^[a-z0-9.-]{1,65}$/u.test(phase))lastPhase=phase;
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>expire('idle'),22000);
  progress?.(phase,name);
 };
 const load=serializeAssetReads(async name=>{
  if(expired||epoch!==pageEpoch)throw Error('本機翻譯啟動已取消。');
  const e=elements.get(name);
  if(!e)throw Error('內嵌翻譯資源無法載入。');
  const marker=name.replace(/[^a-z0-9.-]/giu,'-');
  advance('asset-'+marker);
  if(portable){const result=new Uint8Array(await portable.read(name));advance('unpacked-'+marker);return result;}
  const compressed=decodePackedResource(e,decoded);
  const result=new Uint8Array(await new Response(new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  advance('unpacked-'+marker);
  return result;
 });
 advance('module-import');
 hardTimer=setTimeout(()=>expire('limit'),52000);
 const loadHere=(async()=>{
  const {loadWasmEngine}=await import('./engine-wasm-core.mjs');
  const instance=await loadWasmEngine(load,new Set(elements.keys()),advance);
  if(expired||epoch!==pageEpoch){
   await instance.dispose?.();
   throw Error('頁面已關閉或本機翻譯啟動已逾時。');
  }
  localFallback=instance;
  return true;
 })();
 try{
  return await Promise.race([loadHere,expiry]);
 }finally{clearTimeout(idleTimer);clearTimeout(hardTimer);}
}
function prepare(progress){
 if(usesPrivatePortableModel())getPrivatePortableModel();
 if(ready)return ready;
 const epoch=pageEpoch;
 const loading=(async()=>{
  // Reopening WebKit must not run WASM inference on the page's UI thread.
  // Start one worker; retain the existing bounded recovery if it goes silent.
  if(reopenedWebKit())progress?.('reopened-worker','重新開啟頁面，使用本機背景翻譯引擎');
  try{return await startAttempt(progress);}
  catch(e){
   if(auxiliary||e.code!==silenceCode||epoch!==pageEpoch)throw e;
   progress?.('retry','本機引擎重新啟動一次');
   return usesWebKit()?startLocalFallback(progress,epoch):startAttempt(progress);
  }
 })();
 ready=loading.catch(e=>{if(epoch===pageEpoch)ready=null;throw e;});
 return ready;
}
let installedLocalInventory=null,inventoryTail=Promise.resolve();
async function ensureLocalInventory(snapshot){
 if(!trainedNative)return;
 const owner=localFallback??worker,revision=snapshot.revision;
 const work=inventoryTail.then(async()=>{
  if(owner!==(localFallback??worker)||!currentLocalNativeActionInventory(snapshot))throw new DOMException('原生核准關聯已變更。','AbortError');
  if(installedLocalInventory?.owner===owner&&installedLocalInventory.revision===revision)return;
  const actual=localFallback?await localFallback.installLocalNativeActions(snapshot):await call('native-inventory',{snapshot});
  if(actual!==revision||owner!==(localFallback??worker)||!currentLocalNativeActionInventory(snapshot))throw new DOMException('原生核准關聯已變更。','AbortError');
  installedLocalInventory={owner,revision};
 });
 inventoryTail=work.catch(()=>{});return work;
}
function nativeScopeFor(source,provenance,snapshot){
 const base=trainedMozillaNativeScope(source,provenance),localNativeAction=captureLocalNativeRequestScope(source,provenance,snapshot);
 return {...(base??{}),localInventoryRevision:snapshot.revision,...(localNativeAction?{localNativeAction}:{})};
}
const session={async translateBatch(rows,opts){
 if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');await prepare(progressReporter);
 const epoch=pageEpoch,owner=worker,sources=rows.map(r=>r.text),provenance=rows.map(r=>r.provenance);
 if(opts?.signal?.aborted||epoch!==pageEpoch)throw new DOMException('已暫停','AbortError');
 const snapshot=trainedNative?captureLocalNativeActionInventory():null;if(snapshot)await ensureLocalInventory(snapshot);
 const nativeScopes=trainedNative?sources.map((s,i)=>nativeScopeFor(s,provenance[i],snapshot)):undefined;if(snapshot&&!currentLocalNativeActionInventory(snapshot))throw new DOMException('原生核准關聯已變更。','AbortError');
 const unwrapBatch=v=>trainedNative?v.map((row,i)=>{if(row?.ok===false)return row;try{if(snapshot&&(!currentLocalNativeActionInventory(snapshot)&&captureLocalNativeRequestScope(sources[i],provenance[i],captureLocalNativeActionInventory())||nativeScopes[i]?.localNativeAction&&(!currentLocalNativeActionInventory(snapshot)||row.targetRef?.kind!=='local-approved-native')))throw Error('local native approval stale');return {ok:true,target:resolveTrainedMozillaResult(sources[i],row,nativeScopes[i])};}catch{return {ok:false,code:'MOZILLA_VECTOR_ITEM_HELD'};}}):v;
 if(localFallback){if(typeof localFallback.translateBatch!=='function')throw Error('本機引擎不支援批次翻譯。');for(let i=0;i<sources.length;i++)recordLocalModelRequest(sources[i],provenance[i],'local-fallback');return unwrapBatch(await localFallback.translateBatch(sources,{...opts,nativeScopes}));}
 const value=await call('translate-batch',{sources,...(trainedNative?{nativeScopes}:{})},provenance);if(opts?.signal?.aborted||owner!==worker||epoch!==pageEpoch)throw new DOMException('已暫停','AbortError');return unwrapBatch(value);
},async translate(t,opts){
 if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
 await prepare(progressReporter);
 const epoch=pageEpoch;
 let result;const snapshot=trainedNative?captureLocalNativeActionInventory():null;if(snapshot)await ensureLocalInventory(snapshot);const nativeScope=trainedNative?nativeScopeFor(t,opts?.provenance,snapshot):undefined;if(snapshot&&!currentLocalNativeActionInventory(snapshot))throw new DOMException('原生核准關聯已變更。','AbortError');
 if(localFallback){recordLocalModelRequest(t,opts?.provenance,'local-fallback');result=await localFallback.translate(t,{...opts,nativeScope});}
 else try{
  const generation=worker,send=()=>call('translate',{text:t,...(trainedNative?{nativeScope}:{})},opts?.provenance);
  const memo=auxiliary?null:prepareRawFigureWorkerCandidate(opts,t,generation,()=>worker===generation&&!localFallback&&epoch===pageEpoch,recordRawFigureModelMemo);
  if(memo){if(rawFigureJob&&rawFigureJob!==memo.job)invalidateRawFigureGeneration(rawFigureJob,generation);rawFigureJob=memo.job;result=await memo.run(send);}else result=await send();
 }
 catch(e){
  if(auxiliary||e.code!==inferenceSilence||epoch!==pageEpoch||!usesWebKit()||opts?.signal?.aborted)throw e;
  if(!ready){
   progressReporter?.('inference-retry','本機引擎已啟動但未回傳譯文，切換本機備援');
   ready=startLocalFallback(progressReporter,epoch).catch(error=>{if(epoch===pageEpoch)ready=null;throw error;});
  }
  await ready;
  if(epoch!==pageEpoch||opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
  if(snapshot)await ensureLocalInventory(snapshot);recordLocalModelRequest(t,opts?.provenance,'local-fallback');result=await localFallback.translate(t,{...opts,nativeScope});
 }
 if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
 if(snapshot&&(!currentLocalNativeActionInventory(snapshot)&&captureLocalNativeRequestScope(t,opts?.provenance,captureLocalNativeActionInventory())||nativeScope?.localNativeAction&&(!currentLocalNativeActionInventory(snapshot)||result?.targetRef?.kind!=='local-approved-native')))throw Error('原生核准關聯已變更或未完成。');
 const resolved=trainedNative?resolveTrainedMozillaResult(t,result,nativeScope):result;
 if(trainedNative&&reviewedPairEligibilityObservationEnabled()&&typeof opts?.nativeApprovalObservation==='function'){
  const ref=result?.targetRef,proof=result?.nativeActionProof;
  // Closed hashes/counts from the actual decoder result, never raw source or target.
  const observed={sourceSHA:exactSourceSHA256(t),targetSHA:exactSourceSHA256(resolved),kind:ref?.kind==='local-approved-native'?'local-approved-native':result?.exactNativeAction===true?'release-approved-native':result?.provisional===true?'provisional':'unknown',nativeSteps:Number.isSafeInteger(result?.nativeSteps)?result.nativeSteps:null,...(ref?.kind==='local-approved-native'?{ownerKey:ref.ownerKey,revision:ref.revision,sourceTokenSHA:proof?.sourceTokenSHA,targetTokenSHA:proof?.targetTokenSHA,sourceTokens:proof?.sourceTokens,targetTokens:proof?.targetTokens,allowedMeaningCount:proof?.allowedMeaningCount}:{}),transport:localFallback?'local-fallback':'worker'};
  opts.nativeApprovalObservation(Object.freeze(observed));
 }
 return resolved;
}};
 async function open(progress){
  await prepare(progress);
  if(!auxiliary&&usesWebKit())try{sessionStorage.setItem(reopenKey,'ready');}catch{}
  return session;
 }
 return {open,close(){removeEventListener('pagehide',shutDown);shutDown();}};
}
const mainEngine=createEngineOwner();
export const openEngine=mainEngine.open;
export function createAuxiliaryEngine(){
 if(typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__)return {open:mainEngine.open,close(){}};
 return createEngineOwner({auxiliary:true});
}
