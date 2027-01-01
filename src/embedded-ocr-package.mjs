import {hasHostedSharedRuntime,loadHostedAssetGroup} from './hosted-shared-runtime.mjs';
// A partial script node is not proof that the HTTP stream contains all OCR bytes.
// Finish before the caller's bounded 90-second region deadline; never start OCR
// or download replacement resources based on partially parsed input.
export function waitForPackedOCR({doc=document,Observe=globalThis.MutationObserver,deadline=70000}={}){
 const marker=()=>Boolean(doc.querySelector('template[data-ocr-assets-ready]'));
 const complete=()=>Boolean(marker()&&
   globalThis.Tesseract?.createWorker&&['eng.gz','core.js','worker.js'].every(name=>
    doc.querySelector('script[data-ocr="'+name+'"]')?.textContent.trim()));
 const incomplete=()=>new DOMException('內嵌 OCR 資源未完整讀入','NotFoundError');
 if(complete())return Promise.resolve();
 if(doc===globalThis.document&&hasHostedSharedRuntime())return loadHostedAssetGroup('ocr').then(()=>{if(!complete())throw incomplete();});
 if(marker()||doc.readyState!=='loading')return Promise.reject(incomplete());
 return new Promise((resolve,reject)=>{
  let finished=false;
  const finish=error=>{
   if(finished)return;finished=true;
   if(timer!==null)clearTimeout(timer);observer.disconnect();
   doc.removeEventListener('DOMContentLoaded',read);
   doc.removeEventListener('readystatechange',read);
   doc.defaultView?.removeEventListener('pagehide',leave);
   if(error)reject(error);else resolve();
  };
  const read=()=>{
   if(complete())finish();
   else if(marker()||doc.readyState!=='loading')finish(incomplete());
  };
  const leave=()=>finish(new DOMException('頁面已關閉或離開','AbortError'));
  const observer=new Observe(read);
  const timer=deadline===null?null:setTimeout(()=>finish(incomplete()),deadline);
  observer.observe(doc.body,{childList:true,subtree:true});
  doc.addEventListener('DOMContentLoaded',read,{once:true});
  doc.addEventListener('readystatechange',read);
  doc.defaultView?.addEventListener('pagehide',leave,{once:true});
  read();
 });
}
