// Synthetic optical resources only. Actual pinned Chromium/PDF.js parity.
import {getDocument,version} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {PDFDocument,PDFName,PDFNumber} from 'pdf-lib';
import {copyAdaptiveOpticalImagePage} from '../src/native-original-resource-preservation.mjs';
import {readExactAdaptiveOpticalRaster,drawExactAdaptiveOpticalRaster} from '../src/adaptive-optical-direct-raster.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const N=PDFName.of,createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),need=v=>{if(!v)throw Error('synthetic-optical-held');};
globalThis.runAdaptiveDirectRasterParity=async()=>{
 need(version==='6.5.438');const rows=[];
 for(const mask of [false,true]){
  const doc=await PDFDocument.create({updateMetadata:false}),width=43,height=29,n=width*height,rgb=new Uint8Array(n*3),alpha=new Uint8Array(n);
  for(let i=0;i<n;i++){rgb[i*3]=i%191;rgb[i*3+1]=(i*7)%251;rgb[i*3+2]=(i*11)%253;alpha[i]=i%7===0?0:i%5===0?255:i%256;}
  const props={Type:'XObject',Subtype:'Image',Width:width,Height:height,BitsPerComponent:8,ColorSpace:'DeviceRGB'};
  if(mask)props.SMask=doc.context.register(doc.context.flateStream(alpha,{Type:'XObject',Subtype:'Image',Width:width,Height:height,BitsPerComponent:8,ColorSpace:'DeviceGray'}));
  const ref=doc.context.register(doc.context.flateStream(rgb,props)),name=N('LocalRoleImage0'),view=[0,0,48,40],tile={width,height,box:[9.125,8.375,9.125+width/4,8.375+height/4]};
  doc.addPage([48,40]);const source=await PDFDocument.load(await doc.save({useObjectStreams:false}),{updateMetadata:false,throwOnInvalidObject:true});const isolated=await copyAdaptiveOpticalImagePage(source,ref,name,tile,view);need(isolated);const copy=await PDFDocument.load(isolated.bytes,{updateMetadata:false,throwOnInvalidObject:true}),copyRef=copy.getPage(0).node.Resources().lookup(N('XObject')).get(name);
  const raster=readExactAdaptiveOpticalRaster(source,ref,copy,copyRef);need(raster&&raster.rgba.length===n*4&&raster.rgba.every((v,i)=>i%4===3?v===(mask?alpha[i>>2]:255):v===rgb[(i>>2)*3+i%4]));
  const task=getDocument({data:isolated.bytes.slice(),isEvalSupported:false,useWasm:false,useWorkerFetch:false,stopAtErrors:true});
  try{const pdf=await task.promise,page=await pdf.getPage(1);
   for(const scale of [.75,1,1.3,1.8])for(const bg of [[255,255,255,255],[238,231,227,255]]){
    const viewport=page.getViewport({scale}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height),canvas=createCanvas(w,h),direct=createCanvas(w,h),g=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
    await page.render({canvas,viewport,background:'rgb('+bg.slice(0,3).join(',')+')'}).promise;
    const a=g.getImageData(0,0,w,h).data,b=drawExactAdaptiveOpticalRaster({raster,tile,viewport,canvas:direct,createCanvas,background:bg,pixelRatio:devicePixelRatio});
    need(b&&a.length===b.length);let mismatched=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])mismatched++;
    rows.push({mask,scale,background:bg[0]===255?'white':'colored',equal:mismatched===0,mismatched});canvas.width=canvas.height=direct.width=direct.height=1;
   }
  }finally{await task.destroy();}
  // Unsupported image dictionary and literal raw-stream mismatch refuse.
  const stream=copy.context.lookup(copyRef);stream.dict.set(N('Interpolate'),copy.context.obj(true));need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef)===null);stream.dict.delete(N('Interpolate'));stream.getContents()[3]^=1;need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef)===null);
 }return {schema:'synthetic-optical-direct-parity-v1',rows,unsupportedHeld:true,rawMutationHeld:true};
};
