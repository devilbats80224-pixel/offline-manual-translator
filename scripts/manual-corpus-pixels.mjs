// Verify pixels locally using the versions pinned by the existing lockfile.
// Receipts index full page captures, not a separate image for every row.
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {dirname,join,sep} from 'node:path';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
const require=createRequire(import.meta.url);
const pdfjsRoot=dirname(require.resolve('pdfjs-dist/package.json'));
const packaged=name=>join(pdfjsRoot,name)+sep;
const pixelLimit=25_000_000;
const finiteQuad=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite);
const axisBox=b=>finiteQuad(b)&&b[2]>b[0]&&b[3]>b[1];
function dimensions(width,height){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>pixelLimit)throw Error('invalid-raster-size');
}
export function assertSamePageBox(expected,actual){
 if(!axisBox(expected?.view)||!axisBox(actual?.view)||
    ![0,90,180,270].includes(expected.rotation)||expected.rotation!==actual.rotation||
    !Number.isFinite(expected.userUnit)||expected.userUnit<=0||expected.userUnit!==actual.userUnit||
    expected.view.some((n,i)=>n!==actual.view[i]))throw Error('wrong-page-geometry');
}
function cropBox(page,row,targetWidth,targetHeight){
 if(!axisBox(row)||row[0]<page.view[0]||row[1]<page.view[1]||row[2]>page.view[2]||row[3]>page.view[3])throw Error('invalid-source-roi');
 const v=page.getViewport({scale:1});
 const expectedH=Math.round(v.height*targetWidth/v.width);
 if(Math.abs(targetHeight-expectedH)>1)throw Error('wrong-raster-page-aspect');
 const [a,b,c,d,e,f]=v.transform;
 const project=(x,y)=>[(a*x+c*y+e)*targetWidth/v.width,(b*x+d*y+f)*targetHeight/v.height];
 const points=[[row[0],row[1]],[row[0],row[3]],[row[2],row[1]],[row[2],row[3]]].map(([x,y])=>project(x,y));
 const [xs,ys]=[points.map(p=>p[0]),points.map(p=>p[1])];
 const x=Math.floor(Math.min(...xs)),y=Math.floor(Math.min(...ys));
 const w=Math.ceil(Math.max(...xs))-x,h=Math.ceil(Math.max(...ys))-y;
 if(x<0||y<0||x+w>targetWidth||y+h>targetHeight||w*h>pixelLimit||w<1||h<1)throw Error('invalid-raster-roi');
 return [x,y,w,h];
}
export function manualCropSha(canvas,sourcePage,sourceRect){
 dimensions(canvas.width,canvas.height);
 const [x,y,w,h]=cropBox(sourcePage,sourceRect,canvas.width,canvas.height);
 const pixels=canvas.getContext('2d').getImageData(x,y,w,h).data;
 return createHash('sha256').update(`manual-roi-rgba-v1:${w}:${h}:`).update(pixels).digest('hex');
}
export function pageGeometry(page){return {view:[...page.view],rotation:page.rotate,userUnit:page.userUnit};}
export async function pngPageCanvas(bytes){
 if(bytes.length<33||Buffer.from(bytes.subarray(0,8)).toString('hex')!=='89504e470d0a1a0a')throw Error('invalid-png');
 const header=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 dimensions(header.readUInt32BE(16),header.readUInt32BE(20));
 const image=await loadImage(bytes);
 dimensions(image.width,image.height);
 const canvas=createCanvas(image.width,image.height);canvas.getContext('2d').drawImage(image,0,0);return canvas;
}
export function openManualPdf(bytes){
 return getDocument({data:Uint8Array.from(bytes),useSystemFonts:false,disableFontFace:true,isEvalSupported:false,stopAtErrors:true,useWorkerFetch:false,
  standardFontDataUrl:packaged('standard_fonts'),cMapUrl:packaged('cmaps'),cMapPacked:true,wasmUrl:packaged('wasm')});
}
export async function renderReopenedPage(exportPage,sourcePage){
 assertSamePageBox(pageGeometry(sourcePage),pageGeometry(exportPage));
 const viewport=exportPage.getViewport({scale:1});
 const width=Math.ceil(viewport.width),height=Math.ceil(viewport.height);
 dimensions(width,height);
 const canvas=createCanvas(width,height);const canvasContext=canvas.getContext('2d');
 await exportPage.render({canvas,canvasContext,viewport}).promise;
 return canvas;
}
