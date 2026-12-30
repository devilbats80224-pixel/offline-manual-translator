// Exact source artwork identity, independent of PDF.js/JPEG decoder rounding.
// Ordinary adjacent reading only: source logo and existing native/graphic
// owners are retained in their entirety.
import {PDFDocument,PDFName,PDFDict,PDFRawStream,PDFRef} from 'pdf-lib';
import {findCaptionSpace} from './supply-labels.mjs';
const N=PDFName.of;
const wordmarkRows=Object.freeze([
 Object.freeze({source:'Foamtec International',translation:'豐美國際',ink:'#005e94'}),
 Object.freeze({source:'Wilshire Contamination Control Division',translation:'Wilshire 污染管制部',ink:'#141414'}),
 Object.freeze({source:'cleaning critical surfaces',translation:'清潔關鍵表面',ink:'#005e94'})
]);
const records=Object.freeze([
 Object.freeze({width:517,height:253,rawSHA:'06af07d25553da98b33f5a28df06840afad8091e5aafa1377beef2c844d14ca8',rows:wordmarkRows}),
 Object.freeze({width:354,height:172,rawSHA:'a14598c18af2cadfe47913281f42ce2aaa637991b7ef6787c142f090dc212eb5',rows:wordmarkRows})
]);
const docs=new WeakMap();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const boxOK=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>boxOK(a)&&boxOK(b)&&a.every((v,i)=>Math.abs(v-b[i])<.001);
export const adjacentWordmarkDimensions=(w,h)=>records.some(r=>r.width===w&&r.height===h);
export async function bindAdjacentWordmarkArtwork({source,page,placement,rawImage,raster,occupied,current}={}){
 try{
  if(!(source instanceof ArrayBuffer)||!Number.isSafeInteger(page)||page<1||typeof current!=='function'||current()!==true||!boxOK(placement?.anchor)||!Array.isArray(raster)||!Array.isArray(occupied)||!raster.every(boxOK)||!occupied.every(boxOK)||raster.filter(q=>same(q,placement.anchor)).length!==1||!adjacentWordmarkDimensions(placement.width,placement.height)||rawImage?.width!==placement.width||rawImage?.height!==placement.height)return null;
  const id=String(rawImage.ref??'').match(/^(\d+)R(?:(\d+))?$/u);if(!id)return null;
  const ref=PDFRef.of(Number(id[1]),Number(id[2]??0));
  let read=docs.get(source);if(!read){read=PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});docs.set(source,read);}
  const doc=await read;if(!current()||page>doc.getPageCount())return null;
  const x=doc.getPage(page-1).node.Resources()?.lookup(N('XObject'));
  if(!(x instanceof PDFDict)||x.keys().filter(k=>String(x.get(k))===String(ref)).length!==1)return null;
  const image=doc.context.lookup(ref),num=k=>Number(String(image?.dict.get(N(k))));
  if(!(image instanceof PDFRawStream)||String(image.dict.get(N('Subtype')))!=='/Image'||String(image.dict.get(N('Filter')))!=='/DCTDecode'||num('Width')!==placement.width||num('Height')!==placement.height||num('BitsPerComponent')!==8||image.dict.has(N('SMask'))||image.dict.has(N('Mask')))return null;
  const sha=await hash(image.getContents()),record=records.find(r=>r.rawSHA===sha&&r.width===placement.width&&r.height===placement.height);
  if(!record||!current())return null;
  return Object.freeze({anchor:Object.freeze([...placement.anchor]),rows:record.rows,current:()=>current()===true,sourceOnly:true});
 }catch{return null;}
}
export function planAdjacentWordmarkCaption({proof,occupied,pageBounds,measure}={}){
 try{
  if(!proof?.current()||!Array.isArray(occupied)||!occupied.every(boxOK)||!boxOK(pageBounds)||typeof measure!=='function')return null;
  const box=findCaptionSpace(proof.anchor,occupied,pageBounds,45);if(!box)return null;
  const w=box[2]-box[0],h=box[3]-box[1],lineHeight=h/proof.rows.length;
  for(const size of [12,11,10,9]){
   if(size>lineHeight-2)continue;
   if(proof.rows.every(r=>{const m=measure(r.translation,size);return Number.isFinite(m?.width)&&m.width<=w-6&&Number.isFinite(m?.actualBoundingBoxAscent)&&Number.isFinite(m?.actualBoundingBoxDescent)&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=lineHeight-2;}))return {box,size,rows:proof.rows};
  }
  return null;
 }catch{return null;}
}
