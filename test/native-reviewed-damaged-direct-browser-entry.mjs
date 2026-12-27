// Actual Chromium test entry, exact same native source/target proof and
// direct Canvas engine as the product. No translator, OCR or Save action.
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {PDFDocument,rgb} from 'pdf-lib';
import {scopedCjkGlyphCoverage} from '../src/pdf-native-chinese-carrier.mjs';
import {probeCurrentReviewedDamagedMainSourceInput} from './native-reviewed-damaged-current-source-core.mjs';
// The actual single-file product uses this exact embedded legacy host
// worker binding (src/app.mjs), not a separate Worker transfer path.
globalThis.pdfjsWorker={WorkerMessageHandler};
const need=(v)=>{if(!v)throw Error('closed-native-source-assertion');};
const assert=Object.freeze({ok:need,equal:(a,b)=>need(a===b),notEqual:(a,b)=>need(a!==b),deepEqual:(a,b)=>need(JSON.stringify(a)===JSON.stringify(b))});
const read=async url=>{const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('exact-local-source-read');return new Uint8Array(await response.arrayBuffer());};
const hashBytes=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const createCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const actualOpen=opts=>getDocument({isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,useSystemFonts:true,stopAtErrors:true,...opts});
let stage='browser-entry-ready';globalThis.readExactTelDirectStage=()=>stage;
globalThis.proveExactTelDirectBrowserSetup=async()=>{
 stage='browser-setup-pdf';const doc=await PDFDocument.create(),p=doc.addPage([32,32]);p.drawRectangle({x:4,y:4,width:10,height:10,color:rgb(0,0,0)});const bytes=await doc.save({useObjectStreams:false}),task=actualOpen({data:bytes.slice()});
 try{const pdf=await task.promise,page=await pdf.getPage(1),v=page.getViewport({scale:1}),c=createCanvas(32,32),g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});await page.render({canvas:c,viewport:v,background:'white'}).promise;const rgba=g.getImageData(0,0,32,32).data,attrs=g.getContextAttributes();need(attrs.alpha===true&&attrs.colorSpace==='srgb'&&rgba[(22*32+8)*4]===0&&rgba[(1*32+1)*4]===255);c.width=c.height=1;page.cleanup();}finally{await task.destroy();}
 stage='browser-setup-font';need(scopedCjkGlyphCoverage(createCanvas));stage='browser-setup-current';return true;
};
globalThis.runExactTelDirectPage2=async(directSavePage2=false)=>{
 stage='browser-local-source-read';await document.fonts.ready;
 const manifest=await read('/manifest.json'),source=await read('/fixtures/tel-oxs-appnote.pdf');
 try{return {report:await probeCurrentReviewedDamagedMainSourceInput({manifest,source,hashBytes,getDocument:actualOpen,
  OPS,VerbosityLevel,createCanvas,assert,directPreviewPage:2,directSavePage2,onStage:s=>{stage=s;}})};
 }catch(e){const names=new Set(['Error','TypeError','RangeError','InvalidPDFException','MissingPDFException','UnknownErrorException','AbortException','DataCloneError','InvalidStateError','SecurityError','NetworkError','FormatError','RenderingCancelledException','NotSupportedError','OperationError']);return {error:{stage,kind:e?.message==='closed-native-source-assertion'?'closed-native-source-assertion':names.has(e?.name)?e.name:'other',messageSHA:await hashBytes(new TextEncoder().encode(String(e?.message??'unknown')))}};}
};
