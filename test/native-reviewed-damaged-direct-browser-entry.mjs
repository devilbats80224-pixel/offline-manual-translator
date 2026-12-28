// Actual Chromium test entry, exact same native source/target proof and
// direct Canvas engine as the product. No translator, OCR or Save action.
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from '../src/pdf-local-codecs.mjs';
import {PDFDocument,rgb} from 'pdf-lib';
import {scopedCjkGlyphCoverage,appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
import {prepareReviewedDirectGlyphLayerPdf} from '../src/native-authored-color-witness.mjs';
import {encodeNativeStraightAlphaPng} from '../src/native-straight-alpha-png.mjs';
import {reviewedGlyphLayerColorPixel} from '../src/native-logical-role-physical-candidate.mjs';
import {readReviewedVisiblePreviewPageAtScale} from '../src/pdf-native-display-replacement.mjs';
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
 stage='browser-setup-font';need(scopedCjkGlyphCoverage(createCanvas));
 stage='browser-setup-glyph-layer';const original=await PDFDocument.create(),op=original.addPage([140,100]);op.drawRectangle({x:2,y:2,width:12,height:9,color:rgb(.1,.3,.4)});const clean=await original.save({useObjectStreams:false}),full=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),page=full.getPage(0),w=400,h=77,c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
 stage='browser-setup-glyph-layer-alpha';const synthetic=g.createImageData(w,h);for(let y=8;y<69;y++)for(let x=12;x<360;x++){const k=(y*w+x)*4,inside=x>=20&&x<352&&y>=16&&y<61;synthetic.data[k]=44;synthetic.data[k+1]=46;synthetic.data[k+2]=53;synthetic.data[k+3]=inside?255:((x+y)%5+1)*40;}g.putImageData(synthetic,0,0);const rgba=g.getImageData(0,0,w,h).data,alpha=Uint8Array.from({length:w*h},(_,i)=>rgba[i*4+3]),tile={width:w,height:h,x:15.375,y:45.619,drawWidth:w/4,drawHeight:h/4,ink:'#2c2e35',alpha},independent={...tile,alpha:alpha.slice()};
 const png=await encodeNativeStraightAlphaPng({rgba,width:w,height:h,ink:tile.ink}),image=await full.embedPng(png);need(appendNativeLogicalRoleImageOperators(full,page,[{image,x:tile.x,y:tile.y,width:tile.drawWidth,height:tile.drawHeight}]));const final=await full.save({useObjectStreams:false});
 stage='browser-setup-glyph-layer-raw';const layer=await prepareReviewedDirectGlyphLayerPdf({actualTiles:[tile],independentTiles:[independent],view:[0,0,140,100],current:()=>true});need(layer?.current());
 const read=(b,p)=>readReviewedVisiblePreviewPageAtScale(data=>actualOpen({data,disableFontFace:false,fontExtraProperties:true}),b,p,createCanvas,undefined,1200/792);
 stage='browser-setup-glyph-layer-render';const frames=[];for(const [b,p] of [[clean,1],[final,1],[layer.bytes,1],[layer.bytes,2],[layer.bytes,3]])frames.push(await read(b,p));need(frames.every(Boolean));const [before,actual,color,repeat,mask]=frames.map(x=>x.renders[0].pixels);let count=0,core=0,partialMax=0,outsideEnvelope=0;stage='browser-setup-glyph-layer-composite';
 for(let i=0;i<color.length;i+=4){const paint=color[i]!==255||color[i+1]!==255||color[i+2]!==255;need([0,1,2,3].every(j=>color[i+j]===repeat[i+j]&&actual[i+j]===(paint?color:before)[i+j]));if(paint){count++;need(before[i]===255&&before[i+1]===255&&before[i+2]===255);need(mask[i]===mask[i+1]&&mask[i]===mask[i+2]&&mask[i]<255);if(mask[i]===0){core++;need([44,46,53].every((n,j)=>color[i+j]===n));}for(const [j,n] of [44,46,53].entries())partialMax=Math.max(partialMax,Math.abs(color[i+j]-Math.round(n+(255-n)*mask[i]/255)));if(!reviewedGlyphLayerColorPixel(mask[i],[44,46,53],[color[i],color[i+1],color[i+2]],2))outsideEnvelope++;}}
 need(count>20&&core>0&&layer.current());globalThis.readExactTelDirectSetupResult=()=>({changed:count,opaque:core,partialMax,outsideEnvelope});c.width=c.height=1;stage='browser-setup-current';return true;
};
globalThis.runExactTelDirectPage2=async(directSavePage2=false,directMultiPreview=false,directHeldFive=false,directPage5Only=false,directPage1Only=false)=>{
 stage='browser-local-source-read';await document.fonts.ready;
 const manifest=await read('/manifest.json'),source=await read('/fixtures/tel-oxs-appnote.pdf');
 try{return {report:await probeCurrentReviewedDamagedMainSourceInput({manifest,source,hashBytes,getDocument:actualOpen,
  OPS,VerbosityLevel,createCanvas,assert,directPreviewPage:directMultiPreview===true?null:2,directMultiPreview,directSavePage2,directHeldFive,directPage5Only,directPage1Only,onStage:s=>{stage=s;}})};
 }catch(e){const names=new Set(['Error','TypeError','RangeError','InvalidPDFException','MissingPDFException','UnknownErrorException','AbortException','DataCloneError','InvalidStateError','SecurityError','NetworkError','FormatError','RenderingCancelledException','NotSupportedError','OperationError']);return {error:{stage,kind:e?.message==='closed-native-source-assertion'?'closed-native-source-assertion':names.has(e?.name)?e.name:'other',messageSHA:await hashBytes(new TextEncoder().encode(String(e?.message??'unknown')))}};}
};
