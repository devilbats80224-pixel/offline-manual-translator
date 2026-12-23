import {allowParallelNativeOwnership,nativeOwnershipChildReady} from './pdf-native-ownership-parallel.mjs';
import {createNativePdfWorkerClient,nativePreviewWorkerStartFailed} from './pdf-native-worker-boundary.mjs';
import {lowCoreCaptionScope} from './publisher-fo04-caption-context.mjs';

// Scope only the opportunistic byte-free preparation, not the existing
// authenticated review path. Recheck selection at the delayed invocation.
export function bindNativeWorkerPreparation(producer,isSelected){
 const review=input=>producer(input);
 if(producer.lowCoreOnly)review.lowCoreOnly=true;
 if(typeof producer.prepare==='function')review.prepare=renew=>isSelected()===true&&producer.prepare(renew);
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

// Per opened document only. The actual ready event has its own opportunity
// even if the first body page previously used both bounded offers.
export function createNativeSaveWarmOffers(prepare){
 let bodyOffered=0,readyOffered=false;
 const offer=()=>typeof prepare==='function'&&prepare(true)===true;
 return Object.freeze({
  body(){if(bodyOffered>=2)return false;bodyOffered++;return offer();},
  ready(){if(readyOffered)return false;readyOffered=offer();return readyOffered;}
 });
}

// Two bounded opportunities, only while the first eligible body is actually
// in flight. The 16-second gap is longer than the existing 15-second idle
// lease; no duplicate active Worker or indefinitely renewed process.
export function scheduleNativeWorkerBodyWarm({renew,isActive,signal,schedule=setTimeout,cancel=clearTimeout}={}){
 if(typeof renew!=='function'||typeof isActive!=='function'||signal?.aborted||!isActive())return ()=>{};
 let stopped=false,timer;
 const stop=()=>{
  if(stopped)return;
  stopped=true;cancel(timer);signal?.removeEventListener('abort',stop);
 };
 const active=()=>!stopped&&!signal?.aborted&&isActive();
 timer=schedule(()=>{
  if(!active()){stop();return;}
  renew();
  if(!active()){stop();return;}
  timer=schedule(()=>{
   const run=active();
   stop();
   if(run)renew();
  },16000);
 },8000);
 signal?.addEventListener('abort',stop,{once:true});
 return stop;
}

export function useNativePdfWorker({version,readBundle,spawn,available,deadline,prepareFor}={}){
 return createNativePdfWorkerClient({version,deadline,prepareFor,start(warming){
  if(!available?.())return null;
  const script=readBundle?.(version);
  if(typeof script!=='string'||script.length<100||script.length>8*1024*1024)return null;
  return spawn(script,warming);
 }});
}
// Keep a three-core desktop limited to the serial scoped-native path.
export function allowsNativePdfWorkerCores({cores,memory,fine,mobile,scoped}){
 return cores>=4||(cores===3&&memory>=8&&fine===true&&mobile===false&&scoped===true);
}

// This does not relax the normal worker admission. It is a separate
// bounded explicit-save route for complete independently reviewed caption
// scopes on an actual two-core browser with measured heap margin.
export function lowCoreNativeSaveCapacity({cores,memory,mobile,heapUsed,heapLimit}={}){
 return cores===2&&Number.isFinite(memory)&&memory>=8&&mobile===false&&Number.isFinite(heapUsed)&&heapUsed>=0&&Number.isFinite(heapLimit)&&
  heapLimit-heapUsed>=128*1024*1024&&heapUsed<=heapLimit*.75;
}
export function createLowCoreSaveSignal(upstream){
 const controller=new AbortController(),abort=()=>controller.abort();
 upstream?.addEventListener('abort',abort,{once:true});
 if(upstream?.aborted)abort();
 return {controller,dispose(){upstream?.removeEventListener('abort',abort);abort();}};
}
export function lowCoreNativeSaveRequest(input){
 if(input?.lowCoreExplicitSave!==true||input.directPreview===true||input.fractionalPreview===true||
    !(input.signal instanceof AbortSignal)||input.signal.aborted||typeof input.lowCoreIdle!=='function'||input.lowCoreIdle()!==true||
    !(input.source instanceof Uint8Array)||input.source.length>2*1024*1024||
    input.publicCaptionOriginal&&(!(input.publicCaptionOriginal instanceof Uint8Array)||input.publicCaptionOriginal.length>2*1024*1024||
      input.publicCaptionOriginal.length+input.source.length>4*1024*1024)||input.contextualEdition!==undefined||input.contextualOriginal!==undefined)return false;
 const page=input.scopedPage,expected=lowCoreCaptionScope(input.publicCaptionEdition,page?.pageNumber);
 if(!expected||page.displayRotation!==90||!Array.isArray(page.rows)||page.rows.length!==expected.length||page.rows.length>6)return false;
 return expected.every(({source,target})=>page.rows.filter(r=>r?.kind==='display'&&r.original===source&&r.localized===target&&r.current===target).length===1);
}
export function embeddedNativePdfWorker(version,{opaqueMobileReview=false}={}){
 const mobile=()=>navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent??'')||
  navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const ios=()=>/iPad|iPhone/iu.test(navigator.userAgent??'')||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const base=()=>globalThis.isSecureContext===true&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
   typeof MessageChannel==='function'&&typeof Blob==='function'&&typeof URL.createObjectURL==='function'&&!!globalThis.crypto?.subtle;
 const eligible=({scopedPage}={})=>base()&&allowsNativePdfWorkerCores({
   cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,
   fine:globalThis.matchMedia?.('(pointer: fine)').matches,mobile:mobile(),scoped:!!scopedPage,
  })&&(navigator.deviceMemory===undefined||navigator.deviceMemory>=8)&&(!mobile()||opaqueMobileReview===true&&ios());
 const lowCapacity=()=>base()&&lowCoreNativeSaveCapacity({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,mobile:mobile(),
   heapUsed:globalThis.performance?.memory?.usedJSHeapSize,heapLimit:globalThis.performance?.memory?.jsHeapSizeLimit});
 const lowCoreOnly=!eligible({scopedPage:true})&&lowCapacity();
 if(!eligible({scopedPage:true})&&!lowCoreOnly)return null;
 const worker=useNativePdfWorker({version,deadline:9000,prepareFor:mobile()||lowCoreOnly?0:15_000,available:()=>eligible({scopedPage:true})||lowCoreOnly&&lowCapacity(),
  readBundle(build){
   const item=document.querySelector('script[data-native-pdf-worker]');
   return item?.dataset.nativePdfWorker===build?item.textContent:null;
  },
  spawn(script,warming){
   const canParallel=()=>!lowCoreOnly&&allowParallelNativeOwnership({scope:'ordinary-save',memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,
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
 const review=input=>{
  if(lowCoreOnly?!(lowCapacity()&&lowCoreNativeSaveRequest(input)):!eligible(input)){worker.discardPrepared();return null;}
  const opaque=!input.scopedPage&&opaqueMobileReview===true&&ios();
  return worker({...input,renderMode:opaque?'opaque':'standard',fractionalPreview:opaque&&input.fractionalPreview===true});
 };
 if(lowCoreOnly)review.lowCoreOnly=true;
 if(!mobile()&&!lowCoreOnly){
  const discard=()=>worker.discardPrepared();
  globalThis.addEventListener('pagehide',discard);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')discard();});
  review.prepare=renew=>document.visibilityState==='visible'&&eligible()&&worker.prepare(renew);
  review.discardPrepared=discard;
 }
 return review;
}
