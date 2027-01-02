import {hasHostedSharedRuntime,loadHostedAssetGroup,waitForHostedBoot} from './hosted-shared-runtime.mjs';
// The visible controls load before the ONNX scripts in a streamed single
// file. A script element can already exist with only a partial textContent.
// Only the build-owned marker after both ONNX blocks proves the bytes arrived.
const packedAssetsReady=()=>Boolean(document.querySelector('template[data-translation-assets-ready]'));
const incompletePackage=()=>Error('離線翻譯模型尚未完整讀入。請重新開啟完整離線版，原稿未變更。');
let packageWait;
function waitForEmbeddedPackage(){
 if(packageWait)return packageWait;
 if(document.readyState!=='loading')return Promise.reject(incompletePackage());
 const pending=new Promise((resolve,reject)=>{
  const done=error=>{
   clearTimeout(timer);observer.disconnect();
   document.removeEventListener('DOMContentLoaded',read);
   document.removeEventListener('readystatechange',read);
   if(error)reject(error);else resolve();
  };
  const read=()=>{
   if(packedAssetsReady())done();
   else if(document.readyState!=='loading')done(incompletePackage());
  };
  const observer=new MutationObserver(read);
  const timer=setTimeout(()=>done(incompletePackage()),120000);
  observer.observe(document.body,{childList:true});
  document.addEventListener('DOMContentLoaded',read,{once:true});
  // The parser may become interactive before DOMContentLoaded dispatches.
  // An absent end-of-package marker at that native boundary is already
  // conclusive: never wait for later script/job scheduling to reject it.
  document.addEventListener('readystatechange',read);
  read();
 });
 packageWait=pending.finally(()=>{packageWait=null;});
 return packageWait;
}
// This is a package/app boundary, not part of model/query semantics.
export function openPackagedEngine(open,progress,signal){
 if(signal?.aborted)return Promise.reject(new DOMException('已暫停','AbortError'));
 if(packedAssetsReady())return open(progress);
 if(hasHostedSharedRuntime()){progress?.('waiting-for-package');return loadHostedAssetGroup('translation').then(()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');return open(progress);});}
 progress?.('waiting-for-package');
 return new Promise((resolve,reject)=>{
  let cancelled=false;
  const cleanup=()=>{
   removeEventListener('pagehide',onPage);
   signal?.removeEventListener('abort',onRun);
  };
  const onPage=()=>{cancelled=true;cleanup();reject(Error('頁面已關閉或離開。'));};
  const onRun=()=>{cancelled=true;cleanup();reject(new DOMException('已暫停','AbortError'));};
  addEventListener('pagehide',onPage,{once:true});
  signal?.addEventListener('abort',onRun,{once:true});
  waitForEmbeddedPackage().then(()=>{
   cleanup();if(cancelled)return;
   try{resolve(open(progress));}catch(error){reject(error);}
  },error=>{cleanup();reject(error);});
 });
}

// Optional visual-cache rendering uses PDF.js display intent, which requires
// requestAnimationFrame. Native WebKit cannot dispatch it while a large HTML
// stream is paused. Exact byte/history lookup does not use this gate. Wait
// for the existing package marker and the parser to finish before painting;
// never create a model worker merely to check an alias.
export function waitForVisualReusePackage(progress){
 if(hasHostedSharedRuntime())return waitForHostedBoot();
 if(document.readyState!=='loading')return Promise.resolve();
 progress?.('waiting-for-package');
 return openPackagedEngine(()=>{
  if(document.readyState!=='loading')return;
  return new Promise((resolve,reject)=>{
   const finish=error=>{
    clearTimeout(timer);document.removeEventListener('DOMContentLoaded',ready);
    removeEventListener('pagehide',leave);
    if(error)reject(error);else resolve();
   };
   const ready=()=>finish(packedAssetsReady()?null:incompletePackage());
   const leave=()=>finish(Error('頁面已關閉或離開。'));
   const timer=setTimeout(()=>finish(incompletePackage()),120000);
   document.addEventListener('DOMContentLoaded',ready,{once:true});
   addEventListener('pagehide',leave,{once:true});
   if(document.readyState!=='loading')ready();
  });
 });
}
