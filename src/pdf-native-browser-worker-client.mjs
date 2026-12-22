import {createNativePdfWorkerClient,nativePreviewWorkerStartFailed} from './pdf-native-worker-boundary.mjs';

export function useNativePdfWorker({version,readBundle,spawn,available,deadline}={}){
 return createNativePdfWorkerClient({version,deadline,start(){
  if(!available?.())return null;
  const script=readBundle?.(version);
  if(typeof script!=='string'||script.length<100||script.length>8*1024*1024)return null;
  return spawn(script);
 }});
}
export function embeddedNativePdfWorker(version,{opaqueMobileReview=false}={}){
 const mobile=()=>navigator.userAgentData?.mobile===true||/Android|iPad|iPhone|Mobile/iu.test(navigator.userAgent??'')||
  navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const ios=()=>/iPad|iPhone/iu.test(navigator.userAgent??'')||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const eligible=()=>{
  return globalThis.isSecureContext===true&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
   typeof MessageChannel==='function'&&typeof Blob==='function'&&typeof URL.createObjectURL==='function'&&
   !!globalThis.crypto?.subtle&&navigator.hardwareConcurrency>=4&&
   (navigator.deviceMemory===undefined||navigator.deviceMemory>=8)&&(!mobile()||opaqueMobileReview===true&&ios());
 };
 if(!eligible())return null;
 const worker=useNativePdfWorker({version,deadline:9000,available:eligible,
  readBundle(build){
   const item=document.querySelector('script[data-native-pdf-worker]');
   return item?.dataset.nativePdfWorker===build?item.textContent:null;
  },
  spawn(script){
   const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
   let worker;try{worker=new Worker(url);}catch{URL.revokeObjectURL(url);return nativePreviewWorkerStartFailed;}
   return {postMessage:(...v)=>worker.postMessage(...v),terminate(){worker.terminate();URL.revokeObjectURL(url);},
    set onmessage(fn){worker.onmessage=fn;},set onerror(fn){worker.onerror=fn;},set onmessageerror(fn){worker.onmessageerror=fn;}};
  }
 });
 return input=>{
  const opaque=!input.scopedPage&&opaqueMobileReview===true&&ios();
  return worker({...input,renderMode:opaque?'opaque':'standard',fractionalPreview:opaque&&input.fractionalPreview===true});
 };
}
