// Actual Chromium test entry, exact same native source/target proof and
// direct Canvas engine as the product. No translator, OCR or Save action.
import {getDocument,OPS,VerbosityLevel,GlobalWorkerOptions} from 'pdfjs-dist/build/pdf.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {probeCurrentReviewedDamagedMainSourceInput} from './native-reviewed-damaged-current-source-core.mjs';
GlobalWorkerOptions.workerSrc='/pdf-worker.mjs';
const need=(v)=>{if(!v)throw Error('closed-native-source-assertion');};
const assert=Object.freeze({ok:need,equal:(a,b)=>need(a===b),notEqual:(a,b)=>need(a!==b),deepEqual:(a,b)=>need(JSON.stringify(a)===JSON.stringify(b))});
const read=async url=>{const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('exact-local-source-read');return new Uint8Array(await response.arrayBuffer());};
const hashBytes=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const createCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
globalThis.runExactTelDirectPage2=async()=>{
 await document.fonts.ready;
 const manifest=await read('/manifest.json'),source=await read('/fixtures/tel-oxs-appnote.pdf');
 return probeCurrentReviewedDamagedMainSourceInput({manifest,source,hashBytes,
  getDocument:opts=>getDocument({isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,useSystemFonts:true,stopAtErrors:true,...opts}),
  OPS,VerbosityLevel,createCanvas,assert,directPreviewPage:2});
};
