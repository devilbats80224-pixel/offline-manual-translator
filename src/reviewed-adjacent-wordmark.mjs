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
 Object.freeze({width:354,height:172,rawSHA:'a14598c18af2cadfe47913281f42ce2aaa637991b7ef6787c142f090dc212eb5',rows:wordmarkRows}),
 // Actual decoded logo is documented in the exact source-image inspection.
 // Match compressed raw JPEG bytes, not decoder-dependent RGB rounding.
 Object.freeze({width:293,height:144,rawSHA:'ef45e5624374a77dd355dfd84385237058f1a3903b8d7d74633f34fcb8d02c57',rows:wordmarkRows}),
 Object.freeze({width:352,height:174,rawSHA:'1309344ae67069b3f4460d89c864e4bcf3be04474d2d488fdbec4ac6a751262a',rows:wordmarkRows})
]);
const docs=new WeakMap();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const boxOK=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>boxOK(a)&&boxOK(b)&&a.every((v,i)=>Math.abs(v-b[i])<.001);
export const adjacentWordmarkDimensions=(w,h)=>records.some(r=>r.width===w&&r.height===h);
// Same already parsed immutable PDF: exact named original image stream,
// separately from the display decoder's RGB rounding.
export async function readAdjacentRawImageIdentity({source,page,placement,rawImage,raster,current}={}){
 try{
  if(!(source instanceof ArrayBuffer)||!Number.isSafeInteger(page)||page<1||!current?.()||!boxOK(placement?.anchor)||!Array.isArray(raster)||raster.filter(q=>same(q,placement.anchor)).length!==1||rawImage?.width!==placement.width||rawImage?.height!==placement.height)return null;
  const id=String(rawImage.ref??'').match(/^(\d+)R(?:(\d+))?$/u);if(!id)return null;
  const ref=PDFRef.of(Number(id[1]),Number(id[2]??0));
  let read=docs.get(source);if(!read){read=PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});docs.set(source,read);}
  const doc=await read;if(!current()||page>doc.getPageCount())return null;
  const x=doc.getPage(page-1).node.Resources()?.lookup(N('XObject'));
  if(!(x instanceof PDFDict)||x.keys().filter(k=>String(x.get(k))===String(ref)).length!==1)return null;
  const image=doc.context.lookup(ref),num=k=>Number(String(image?.dict.get(N(k))));
  if(!(image instanceof PDFRawStream)||String(image.dict.get(N('Subtype')))!=='/Image'||String(image.dict.get(N('Filter')))!=='/DCTDecode'||num('Width')!==placement.width||num('Height')!==placement.height||num('BitsPerComponent')!==8||image.dict.has(N('SMask'))||image.dict.has(N('Mask')))return null;
  const assetSHA=await hash(image.getContents());return current()?Object.freeze({assetSHA,anchor:Object.freeze(placement.anchor.slice()),operatorIndex:placement.operatorIndex,width:placement.width,height:placement.height}):null;
 }catch{return null;}
}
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
// A known source wordmark may be made of thousands of tiny raster paint
// fragments. Its immutable original edition and exact current complete
// owner geometry identify one visible artwork, not thousands of OCR words.
const compositeRecords=Object.freeze([Object.freeze({edition:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',page:1,ownerCount:2319,stripCount:2295,searchBox:Object.freeze([212,630,401,730]),anchor:Object.freeze([218.16,635.04,398.64,724.8]),geometrySHA:'6978303d9404c03eecca97095a458b0459b511787ec94a04fb19fb9e8c9d2844',rows:wordmarkRows})]);
export const hasCompositeWordmark=(edition,page)=>compositeRecords.some(r=>r.edition===edition&&r.page===page);
export async function bindCompositeWordmarkArtwork({source,edition,page,named,raster,current}={}){
 try{const r=compositeRecords.find(q=>q.edition===edition&&q.page===page);if(!r||!(source instanceof ArrayBuffer)||!Array.isArray(named)||!Array.isArray(raster)||!current?.()||await hash(source)!==edition)return null;
  const range=r.searchBox,near=(a,b)=>Math.abs(a-b)<=.0001,within=b=>boxOK(b)&&b[0]>=range[0]&&b[1]>=range[1]&&b[2]<=range[2]&&b[3]<=range[3],intersect=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
  const owners=named.filter(q=>within(q.anchor)),q=n=>Math.round(n*10000),keys=owners.map(x=>[x.operatorIndex,x.width,x.height,...x.anchor.map(q)]),selectedRaster=raster.filter(within);
  if(owners.length!==r.ownerCount||owners.filter(x=>x.height===1).length!==r.stripCount||keys.some((x,i)=>x.some(n=>!Number.isSafeInteger(n))||i&&x[0]<=keys[i-1][0])||selectedRaster.length!==owners.length)return null;
  // This one measured artwork roster has >65,536 JSON characters. Keep
  // all exact original descriptor keys and the original pin; hash its
  // bounded UTF-8 bytes through existing WebCrypto rather than widening
  // the general synchronous source-text hash cap.
  const serialized=JSON.stringify(keys),descriptorBytes=new TextEncoder().encode(serialized);
  if(!current()||descriptorBytes.length>262144||await hash(descriptorBytes)!==r.geometrySHA||!current()||
     JSON.stringify(owners.map(x=>[x.operatorIndex,x.width,x.height,...x.anchor.map(q)]))!==serialized)return null;
  const rectKey=b=>b.map(q).join(','),counts=new Map();for(const b of selectedRaster){const k=rectKey(b);counts.set(k,(counts.get(k)??0)+1);}for(const o of owners){const k=rectKey(o.anchor),n=counts.get(k)??0;if(!n)return null;counts.set(k,n-1);}if([...counts.values()].some(Boolean))return null;
  const a=[Math.min(...owners.map(x=>x.anchor[0])),Math.min(...owners.map(x=>x.anchor[1])),Math.max(...owners.map(x=>x.anchor[2])),Math.max(...owners.map(x=>x.anchor[3]))];if(!a.every((v,i)=>near(v,r.anchor[i]))||raster.some(b=>!within(b)&&intersect(a,b))||!current())return null;
  const refs=owners.slice(),live=()=>current()===true&&refs.every((o,i)=>o.operatorIndex===keys[i][0]&&o.width===keys[i][1]&&o.height===keys[i][2]&&o.anchor.every((v,k)=>q(v)===keys[i][k+3]));return Object.freeze({anchor:Object.freeze(a),rows:r.rows,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,compositeOwnerCount:r.ownerCount});
 }catch{return null;}
}
export function planAdjacentWordmarkCaption({proof,occupied,pageBounds,measure}={}){
 try{
  if(!proof?.current()||!Array.isArray(occupied)||!occupied.every(boxOK)||!boxOK(pageBounds)||typeof measure!=='function')return null;
  const preferred=findCaptionSpace(proof.anchor,occupied,pageBounds,45),[l,b,r,t]=proof.anchor;
  // Prefer the ordinary below-caption. A logo near a native title or rule
  // can instead use a same-height neighboring strip, without covering
  // original artwork or borrowing arbitrary full-page whitespace.
  const candidates=preferred?[preferred]:[],w=r-l,h=45,minX=pageBounds[0]+8,maxX=pageBounds[2]-8,midY=(b+t)/2;
  if(!preferred&&boxOK(proof.anchor)&&w>=95&&t-b>=h&&l>=pageBounds[0]&&r<=pageBounds[2]&&b>=pageBounds[1]&&t<=pageBounds[3]&&occupied.some(q=>same(q,proof.anchor))){
   for(const gap of [4,8,12,16,20])for(const side of [1,-1]){
    const right=side===1?Math.min(maxX,r+gap+w):l-gap,left=side===1?r+gap:Math.max(minX,l-gap-w),box=[left,midY-h/2,right,midY+h/2];
    if(right-left<95||left<minX||right>maxX||box[1]<pageBounds[1]+8||box[3]>pageBounds[3]-8||occupied.some(q=>Math.min(box[2],q[2])>Math.max(box[0],q[0])&&Math.min(box[3],q[3])>Math.max(box[1],q[1])))continue;
    candidates.push(box);
   }
  }
  for(const box of candidates){
   const w=box[2]-box[0],h=box[3]-box[1],lineHeight=h/proof.rows.length;
   for(const size of [12,11,10,9]){
    if(size>lineHeight-2)continue;
    if(proof.rows.every(r=>{const m=measure(r.translation,size);return Number.isFinite(m?.width)&&m.width<=w-6&&Number.isFinite(m?.actualBoundingBoxAscent)&&Number.isFinite(m?.actualBoundingBoxDescent)&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=lineHeight-2;}))return {box,size,rows:proof.rows};
   }
  }
  return null;
 }catch{return null;}
}
