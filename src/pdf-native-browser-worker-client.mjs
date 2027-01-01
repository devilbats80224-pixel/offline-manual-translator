import {hasHostedSharedRuntime,ensureHostedNativeAsset} from './hosted-shared-runtime.mjs';
import {allowParallelNativeOwnership,nativeOwnershipChildReady} from './pdf-native-ownership-parallel.mjs';
import {createNativePdfWorkerClient,nativePreviewWorkerStartFailed,reportReviewedSingletonWorkerStage} from './pdf-native-worker-boundary.mjs';

// Scope only the opportunistic byte-free preparation, not the existing
// authenticated review path. Recheck selection at the delayed invocation.
export function bindNativeWorkerPreparation(producer,isSelected){
 const review=input=>producer(input);
 if(typeof producer.prepare==='function')review.prepare=renew=>isSelected()===true&&producer.prepare(renew);
 if(typeof producer.rebindCompleteGroupSource==='function')review.rebindCompleteGroupSource=input=>isSelected()===true?producer.rebindCompleteGroupSource(input,isSelected):null;
 return review;
}

// First selection and subsequent UI redraws share the same custody state.
export function createNativeWorkerSelectionTracker(changed){
 let previous=null;
 return next=>{
  if(previous===next)return;
  const old=previous;previous=next;changed(old,next);
 };
}

// Exactly two opportunities on the same first eligible body page.
// The existing private worker slot enforces its independent absolute cap.
export function scheduleNativeWorkerBodyWarm({renew,isActive,signal,schedule=setTimeout,cancel=clearTimeout}={}){
 if(typeof renew!=='function'||typeof isActive!=='function'||signal?.aborted||!isActive())return ()=>{};
 let stopped=false,timer,attempts=0;
 const stop=()=>{
  if(stopped)return;
  stopped=true;cancel(timer);signal?.removeEventListener('abort',stop);
 };
 const tick=()=>{
  if(stopped)return;
  if(signal?.aborted||!isActive()){stop();return;}
  attempts++;
  let retained=false;try{retained=renew()===true;}catch{stop();return;}
  if(retained&&attempts<2&&!signal?.aborted&&isActive())timer=schedule(tick,8000);
  else stop();
 };
 timer=schedule(tick,8000);
 signal?.addEventListener('abort',stop,{once:true});
 return stop;
}

export function useNativePdfWorker({version,readBundle,spawn,available,deadline,prepareFor}={}){
 return createNativePdfWorkerClient({version,deadline,prepareFor,start(warming){
  if(!available?.())return null;
  const script=readBundle?.(version);
  // The caller supplies the exact build-bound embedded worker (or the
  // SHA-verified hosted asset). Expanded code size is not source authority:
  // a fixed length ceiling silently disabled genuine native Save as the
  // verified bundle grew. Retain nonempty code and existing reply proofs.
  if(typeof script!=='string'||!(/\S/u.test(script)))return null;
  return spawn(script,warming);
 }});
}
// Keep a three-core desktop limited to the serial scoped-native path.
export function allowsNativePdfWorkerCores({cores,memory,fine,mobile,scoped}){
 return cores>=4||(cores===3&&memory>=8&&fine===true&&mobile===false&&scoped===true);
}

export function embeddedNativePdfWorker(version,{opaqueMobileReview=false}={}){
 const mobile=()=>navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent??'')||
  navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const ios=()=>/iPad|iPhone/iu.test(navigator.userAgent??'')||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const eligible=({scopedPage}={})=>{
  return globalThis.isSecureContext===true&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
   typeof MessageChannel==='function'&&typeof Blob==='function'&&typeof URL.createObjectURL==='function'&&
   !!globalThis.crypto?.subtle&&allowsNativePdfWorkerCores({
    cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,
    fine:globalThis.matchMedia?.('(pointer: fine)').matches,mobile:mobile(),scoped:!!scopedPage,
   })&&
   (navigator.deviceMemory===undefined||navigator.deviceMemory>=8)&&(!mobile()||opaqueMobileReview===true&&ios());
 };
 if(!eligible({scopedPage:true}))return null;
 const worker=useNativePdfWorker({version,deadline:9000,prepareFor:mobile()?0:15_000,available:()=>eligible({scopedPage:true}),
  readBundle(build){
   const item=document.querySelector('script[data-native-pdf-worker]');
   return item?.dataset.nativePdfWorker===build?item.textContent:null;
  },
  spawn(script,warming){
   const canParallel=()=>allowParallelNativeOwnership({scope:'ordinary-save',memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,
    pointer:globalThis.matchMedia?.('(pointer: fine)').matches?'fine':'other',mobile:mobile()});
   const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
   let worker;try{worker=new Worker(url);}catch{URL.revokeObjectURL(url);return nativePreviewWorkerStartFailed;}
   let child,childPort,childAttempt=false,childDispatched=false,childReady=false,forwardError=null;
   const stopChild=()=>{
    childReady=false;if(child){child.onerror=child.onmessageerror=child.onmessage=null;child.terminate();child=null;}
    if(childPort){try{childPort.close();}catch{}childPort=null;}
   };
   const bootChild=()=>{
    if(childAttempt||!canParallel())return;
    childAttempt=true;
    let other;
    try{
     const pair=new MessageChannel();childPort=pair.port1;other=pair.port2;
     child=new Worker(url);
     child.onmessage=({data})=>{if(nativeOwnershipChildReady(data,version))childReady=true;};
     child.onerror=child.onmessageerror=()=>{
      stopChild();
      if(childDispatched)forwardError?.();
     };
     child.postMessage({kind:'native-omission-child-channel',version,port:other},[other]);
    }catch{try{other?.close();}catch{}stopChild();}
   };
   if(warming)bootChild();
   return {postMessage(message,transfer){
     if(message?.kind==='review'&&message.renderMode==='standard'&&canParallel()){
      bootChild();
      if(childPort&&childReady){
       const port=childPort;
       worker.postMessage({...message,ownershipPort:port},[...transfer,port]);
       childDispatched=true;childPort=null;return;
      }
     }
     stopChild();
     worker.postMessage(message,transfer);
    },terminate(){
     try{stopChild();}finally{try{worker.terminate();}finally{URL.revokeObjectURL(url);}}
    },
    set onmessage(fn){worker.onmessage=fn;},set onerror(fn){forwardError=fn;worker.onerror=fn;},set onmessageerror(fn){worker.onmessageerror=fn;}};
  }
 });
 const missingHosted=()=>hasHostedSharedRuntime()&&!document.querySelector('script[data-native-pdf-worker]');
 const unavailable=input=>{worker.discardPrepared();reportReviewedSingletonWorkerStage(input,'worker-unavailable');return null;};
 const run=input=>{
  if(!eligible(input)||input.signal?.aborted)return unavailable(input);
  const opaque=!input.scopedPage&&opaqueMobileReview===true&&ios();
  return worker({...input,renderMode:opaque?'opaque':'standard',fractionalPreview:opaque&&input.fractionalPreview===true});
 };
 const review=input=>{
  if(!eligible(input)||input.signal?.aborted)return unavailable(input);
  return missingHosted()?ensureHostedNativeAsset('native-pdf').then(ok=>ok?run(input):unavailable(input),()=>unavailable(input)):run(input);
 };
 review.rebindCompleteGroupSource=(input,selectionCurrent)=>{
  const rebind=()=>{if(!eligible({scopedPage:true})||input.signal?.aborted||selectionCurrent?.()===false){worker.discardPrepared();return null;}return worker.rebindCompleteGroupSource(input,selectionCurrent);};
  if(!eligible({scopedPage:true})||input.signal?.aborted||selectionCurrent?.()===false)return null;
  return missingHosted()?ensureHostedNativeAsset('native-pdf').then(ok=>ok?rebind():null,()=>null):rebind();
 };
 if(!mobile()){
  const discard=()=>worker.discardPrepared();
  globalThis.addEventListener('pagehide',discard);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')discard();});
  review.prepare=renew=>{
   if(document.visibilityState!=='visible'||!eligible())return false;
   if(missingHosted()){void ensureHostedNativeAsset('native-pdf').catch(()=>{});return false;}
   return worker.prepare(renew);
  };
  review.discardPrepared=discard;
 }
 return review;
}
