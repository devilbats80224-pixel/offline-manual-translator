import {hasHostedSharedRuntime,loadHostedAssetGroup} from './hosted-shared-runtime.mjs';
// A partial script node is not proof that the HTTP stream contains all OCR bytes.
// Finish before the caller's bounded 90-second region deadline; never start OCR
// or download replacement resources based on partially parsed input.
export function waitForPackedOCR({doc=document,Observe=MutationObserver,deadline=70000}={}){
 const complete=()=>Boolean(doc.querySelector('template[data-ocr-assets-ready]')&&
   globalThis.Tesseract?.createWorker&&['eng.gz','core.js','worker.js'].every(name=>
    doc.querySelector('script[data-ocr="'+name+'"]')?.textContent.trim()));
 const incomplete=()=>new DOMException('內嵌 OCR 資源未完整讀入','NotFoundError');
 if(complete())return Promise.resolve();
 if(doc===globalThis.document&&hasHostedSharedRuntime())return loadHostedAssetGroup('ocr').then(()=>{if(!complete())throw incomplete();});
 if(doc.readyState!=='loading')return Promise.reject(incomplete());
 return new Promise((resolve,reject)=>{
  const finish=error=>{
   clearTimeout(timer); observer.disconnect();
   doc.removeEventListener('DOMContentLoaded',read);
   if(error)reject(error);else resolve();
  };
  const read=()=>{
   if(complete())finish();
   else if(doc.readyState!=='loading')finish(incomplete());
  };
  const observer=new Observe(read);
  const timer=setTimeout(()=>finish(incomplete()),deadline);
  observer.observe(doc.body,{childList:true,subtree:true});
  doc.addEventListener('DOMContentLoaded',read,{once:true});
  read();
 });
}
