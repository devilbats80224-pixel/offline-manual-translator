import {recordNormalSavePhases} from './pdf-native-normal-witness.mjs';
import {wireFractionalNativeRegion} from './pdf-native-fractional-region.mjs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from './pdf-local-codecs.mjs';
import {produceLocalNativeReplacement} from './pdf-native-local-provider.mjs';
import {prepareScopedNativePageReplacement} from './pdf-native-scoped-replacement.mjs';
import {bindScopedSavePage} from './pdf-native-scoped-layout.mjs';
import {boundedNativeWorkerRequest,boundedScopedSaveWorkerRequest} from './pdf-native-worker-boundary.mjs';
import {boundedNativeCanvasFactory,nativeCanvasFits} from './pdf-native-worker-canvas.mjs';

globalThis.pdfjsWorker={WorkerMessageHandler};
// The worker receives bytes, not URLs. Browser page CSP allows unrelated
// optional lookups; this isolated renderer must never inherit that behavior.
const offline=()=>{throw Error('native PDF worker has no network access');};
for(const k of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts']){
 if(k in globalThis)Object.defineProperty(globalThis,k,{value:offline,writable:false,configurable:false});
}
const build=__NATIVE_PDF_WORKER_VERSION__;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
function makeCanvas(width,height){
 if(!nativeCanvasFits(width,height))throw Error('native PDF canvas limit');
 const c=new OffscreenCanvas(width,height);
 c.toBlob=(fn,type)=>{void c.convertToBlob({type}).then(fn,()=>fn(null));};
 return c;
}
const CanvasFactory=boundedNativeCanvasFactory(makeCanvas);
const opts={isEvalSupported:false,useWasm:true,useWorkerFetch:false,disableFontFace:true,useSystemFonts:true,
 isOffscreenCanvasSupported:true,stopAtErrors:true,maxImageSize:16_000_000,BinaryDataFactory:EmbeddedPdfBinaryData,CanvasFactory};
const bundleReady=performance.timeOrigin+performance.now();
let accepted=false;
self.onmessage=async({data,ports})=>{
 if(!['review','scoped-review'].includes(data?.kind)||!Array.isArray(ports)||ports.length!==1||
    !(data.replyPort instanceof MessagePort)||data.replyPort!==ports[0])return;
 const channel=ports[0];
 if(accepted){channel.close();return;}
 accepted=true;
 let phaseTime=bundleReady;
 const record=data.kind==='review'&&data.normalSaveSyntheticPhaseTrace===true?
  recordNormalSavePhases({clock:()=>phaseTime,emit:(...parts)=>console.info(...parts)}):undefined;
 record?.('bundle-ready');
 const note=record?phase=>{phaseTime=performance.timeOrigin+performance.now();record(phase);}:undefined;
 note?.('request-delivered');
 const nonce=typeof data?.nonce==='string'&&/^[0-9a-f]{32}$/u.test(data.nonce)?data.nonce:null;
 const reply=(value,transfer=[])=>{
  try{channel.postMessage(value,transfer);}finally{channel.close();}
 };
 let scopedStage='worker-request',scopedIdentity;
 const miss=()=>{note?.('no-op');return reply(scopedIdentity?{kind:'scoped-no-op',version:build,nonce,stage:scopedStage,...scopedIdentity}:
  {kind:'no-op',version:build,nonce});};
 try{
  if(!nonce||data.version!==build||typeof OffscreenCanvas!=='function')return miss();
  if(data.kind==='scoped-review'){
   const safe=boundedScopedSaveWorkerRequest(data,build);
   if(!safe||await hash(safe.source)!==safe.sourceSha)return miss();
   scopedIdentity={sourceSha:safe.sourceSha,pageNumber:safe.scopedPage.pageNumber};
   scopedStage='source-page';
   const open=(bytes,extra={})=>pdfjs.getDocument({...opts,...extra,data:bytes});
   const intent=safe.scopedPage,task=open(safe.source.slice());
   let targets;
   try{
    const page=await (await task.promise).getPage(intent.pageNumber);
    if(page.rotate||JSON.stringify(page.view)!==JSON.stringify(intent.view))return miss();
    scopedStage='source-layout-bind';
    targets=bindScopedSavePage(intent,(await page.getTextContent()).items);
   }finally{await task.destroy();}
   if(!targets)return miss();
   const result=await prepareScopedNativePageReplacement({source:safe.source,sourceSha:safe.sourceSha,
    pageNumber:intent.pageNumber,targets,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}});
   if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
   return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,
    finalSha:result.binding.sha,pageNumber:intent.pageNumber,scopes:result.binding.scopes,proofs:result.binding.changes},[result.bytes.buffer]);
  }
  const safe=boundedNativeWorkerRequest(data,build);
  if(!safe||safe.renderMode==='opaque'&&!__NATIVE_PDF_OPAQUE_REVIEW__||await hash(safe.source)!==safe.sourceSha)return miss();
  note?.('request-admitted');
  let fractional;
  const review=await produceLocalNativeReplacement({...safe,onFractional:r=>{fractional=wireFractionalNativeRegion(r.receipt,r.view);},open:(data,extra={})=>pdfjs.getDocument({...opts,...extra,data}),
   OPS:pdfjs.OPS,createCanvas:makeCanvas,onPhase:note,opaquePaperReview:safe.renderMode==='opaque'});
  if(!review||review.status!=='isolated-replacement-review-only'||review.binding.sourceSha!==safe.sourceSha||
     review.binding.pageNumber!==safe.plan.pageNumber)return miss();
  const bytes=review.read('export');
  if(await hash(bytes)!==review.binding.finalSha)return miss();
  if(safe.fractionalPreview&&!fractional)return miss();
  note?.('reply-attempt');
  reply({kind:'reviewed',version:build,nonce,bytes,sourceSha:safe.sourceSha,finalSha:review.binding.finalSha,
   pageNumber:safe.plan.pageNumber,renderMode:safe.renderMode,proofs:review.proofs,...(fractional?{fractional}:{})},
   [bytes.buffer,...(fractional?[fractional.host.buffer,fractional.rgba.buffer]:[])]);
  note?.('reply-enqueued');
 }catch{return miss();}
};
