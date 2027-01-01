import {tagOCRFailure} from './ocr-first-failure.mjs';
import {waitForPackedOCR} from './embedded-ocr-package.mjs';
import {hasHostedSharedRuntime,loadHostedAssetGroup} from './hosted-shared-runtime.mjs';
const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const asset=name=>{
 const n=document.querySelector('script[data-ocr="'+name+'"]');
 if(!n)throw Error('單檔沒有內嵌 OCR 資源');
 return n.textContent.trim();
};
async function textAsset(name){
 const stream=new Blob([decode(asset(name))]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).text();
}
let sharedWorkerPackage=null;
async function buildWorkerPackage(){
 const root='https://paperflow-ocr.invalid/resources', url=root+'/eng.traineddata.gz';
 // Tesseract expects a fetch-shaped asset loader; only the exact in-memory asset is accepted.
 const load=`Object.defineProperty(globalThis,'fetch',{value:async function(raw){
   const key=typeof raw==='string'?raw:raw?.url??String(raw);
   if(key!==${JSON.stringify(url)})throw new Error('外部 OCR 資源已封鎖');
   return new Response(Uint8Array.from(atob(${JSON.stringify(asset('eng.gz'))}),c=>c.charCodeAt(0)),{status:200});
 },writable:false,configurable:false});\n`;
 const [core,worker]=await Promise.all([textAsset('core.js'),textAsset('worker.js')]);
 return {root,blob:URL.createObjectURL(new Blob([load,core,'\n',worker],{type:'application/javascript'}))};
}
async function acquireWorkerPackage(){
 const slot=sharedWorkerPackage??={users:0,ready:buildWorkerPackage()};
 slot.users++;let released=false;
 const release=()=>{
  if(released)return;released=true;
  if(--slot.users===0){if(sharedWorkerPackage===slot)sharedWorkerPackage=null;slot.ready.then(x=>URL.revokeObjectURL(x.blob),()=>{});}
 };
 try{return {...await slot.ready,release};}catch(error){release();throw error;}
}
// One parser-owned readiness wait per current standalone document. The
// ordinary route has no guessed transfer duration; actual parser completion
// or the build marker with missing bytes is the terminal package boundary.
const standaloneWaits=new WeakMap();
function waitForStandaloneOCR(doc){
 let pending=standaloneWaits.get(doc);if(pending)return pending;
 pending=waitForPackedOCR({doc,deadline:null}).finally(()=>{if(standaloneWaits.get(doc)===pending)standaloneWaits.delete(doc);});
 standaloneWaits.set(doc,pending);return pending;
}
export async function openOCR(){
 if(hasHostedSharedRuntime())try{await loadHostedAssetGroup('ocr');}catch(error){throw tagOCRFailure(error,'runtime-assets');}
 else try{await waitForStandaloneOCR(document);}catch(error){throw tagOCRFailure(error,globalThis.Tesseract?.createWorker?'embedded-package':'frontend-unavailable');}
 if(!globalThis.Tesseract?.createWorker)throw tagOCRFailure(Error('這一版未附離線圖片辨識'),'frontend-unavailable');
 let packet;try{packet=await acquireWorkerPackage();}catch(error){throw tagOCRFailure(error,'embedded-package');}
 const {root,blob,release}=packet;
 try{
  const w=await globalThis.Tesseract.createWorker('eng',1,{workerPath:blob,workerBlobURL:false,langPath:root,cacheMethod:'none'});
  return {async recognize(canvas,mode=11){
    await w.setParameters({tessedit_pageseg_mode:mode===7?7:11});
    const {data}=await w.recognize(canvas,undefined,{blocks:true,text:false});
    return (data.blocks??[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
   },async close(){try{await w.terminate();}finally{release();}}
  };
 }catch(e){release();throw tagOCRFailure(e,'worker-initialize');}
}
