import {unzlibSync} from 'fflate';
// Exact source artwork identity, independent of PDF.js/JPEG decoder rounding.
// Ordinary adjacent reading only: source logo and existing native/graphic
// owners are retained in their entirety.
import {PDFDocument,PDFName,PDFDict,PDFRawStream,PDFRef,PDFArray} from 'pdf-lib';
import {findCaptionSpace} from './supply-labels.mjs';
const N=PDFName.of;
export const adjacentWordmarkRows=Object.freeze([
 Object.freeze({source:'Foamtec International',translation:'豐美國際',ink:'#005e94'}),
 Object.freeze({source:'Wilshire Contamination Control Division',translation:'Wilshire 污染管制部',ink:'#141414'}),
 Object.freeze({source:'cleaning critical surfaces',translation:'清潔關鍵表面',ink:'#005e94'})
]);
const records=Object.freeze([
 // Actual independently read three-band public wordmark variants.
 Object.freeze({width:355,height:172,rawSHA:'d794ee9dbf255a248c1db65e1a8d1616f45664e24c469242174a5dba131a576e',rows:adjacentWordmarkRows}),
 Object.freeze({width:353,height:173,rawSHA:'74d83799f3f584f89afd76c2c07c7be579246c4026e433d2060fd6dbea5e5606',opaqueFlate:true,rows:adjacentWordmarkRows}),
 Object.freeze({width:495,height:243,rawSHA:'328a7a344d06530a244447aaf1c163ace5e6bbcac090a914ff479e0f8396421a',rows:adjacentWordmarkRows}),
 Object.freeze({width:447,height:220,rawSHA:'0b6931d2744ef55a4e2fe16d0f15993cb55fd06d9204a2fe8dad4da3e7b4a6db',rows:adjacentWordmarkRows}),
 Object.freeze({width:333,height:162,rawSHA:'7ec59a8a75a21cc3816b5348b99239b8bec482f885e4bf3d7a7f3edbebcf8cff',rows:adjacentWordmarkRows}),
 Object.freeze({width:746,height:519,rawSHA:'2e3839e943b6967bfe9f8f806d87b6dd53fd00df52e34fb18d25825ca54390b6',hardMaskSHA:'022dd7549a0063fee249198a37780c0c2e618959fca8c8911988b085892477c1',rows:adjacentWordmarkRows}),
 Object.freeze({width:588,height:286,rawSHA:'56d0e121ca20350329a5c21d64b42db3c80230fea3eeaad721fd2858a46664ef',rows:adjacentWordmarkRows}),

 // Exact separately reviewed Fo09 compressed source, same three printed bands.
 Object.freeze({width:517,height:254,rawSHA:'19de7b1d13ba503f467db41c8f2a260e84f7c0fd33960e3443f72dc9f653c24b',rows:adjacentWordmarkRows}),
 // Same visual three-band wordmark, independently read from actual compressed
 // source JPEG bytes; display-decoder rounding and source dimensions alone
 // are never identity. These assets are reusable across exact source owners.
 Object.freeze({width:407,height:200,rawSHA:'2375083be9efa509b88b35687f02b94ad0afc9d722980393f8c33283cef14f89',rows:adjacentWordmarkRows}),
 Object.freeze({width:472,height:229,rawSHA:'f67779182349903d245684b580ab34b03baebbcb4bdace0771d0367852abcc1c',rows:adjacentWordmarkRows}),
 Object.freeze({width:353,height:174,rawSHA:'03a469a5e4a26eb175d89ae7418ed0801656313c1fd995ff4e7a7696683b6831',rows:adjacentWordmarkRows}),
 Object.freeze({width:469,height:230,rawSHA:'6338531a4770d71143028c9949ad8b96e1c84671a62ed264b3b15a83ce2f2cb6',rows:adjacentWordmarkRows}),
 Object.freeze({width:497,height:242,rawSHA:'69180eb40da38f4dd8a72a6f5190f950211ca16fe5d7c22fed31d6f2ef6e02f7',rows:adjacentWordmarkRows}),
 Object.freeze({width:518,height:252,rawSHA:'37e3126ad9bf1930b0c04cae43a51843214d2baf06318354577f169f0e8ddfdf',rows:adjacentWordmarkRows}),
 Object.freeze({width:353,height:173,rawSHA:'75ffb9e24862ab61d3fa01c21b4549c8fcb50a097f19a0380807ddb155d3bcdb',rows:adjacentWordmarkRows}),
 Object.freeze({width:614,height:154,rawSHA:'019e4512b8044741dfb1f0d8999ffa47664db0f4a748e119ace2a4e44de22860',rows:adjacentWordmarkRows}),
 Object.freeze({width:517,height:253,rawSHA:'06af07d25553da98b33f5a28df06840afad8091e5aafa1377beef2c844d14ca8',rows:adjacentWordmarkRows}),
 Object.freeze({width:354,height:172,rawSHA:'a14598c18af2cadfe47913281f42ce2aaa637991b7ef6787c142f090dc212eb5',rows:adjacentWordmarkRows}),
 // Actual decoded logo is documented in the exact source-image inspection.
 // Match compressed raw JPEG bytes, not decoder-dependent RGB rounding.
 Object.freeze({width:293,height:144,rawSHA:'ef45e5624374a77dd355dfd84385237058f1a3903b8d7d74633f34fcb8d02c57',rows:adjacentWordmarkRows}),
 Object.freeze({width:352,height:174,rawSHA:'1309344ae67069b3f4460d89c864e4bcf3be04474d2d488fdbec4ac6a751262a',rows:adjacentWordmarkRows}),
 // Actual indexed transparent wordmark: bind all independently decoded raw
 // source resources, including exact palette and soft-mask stream.
 Object.freeze({width:703,height:347,rawSHA:'9dbeeb9964d438b5d61dee126a7294365b830a0d3afca7a4e9e9d08e6b8342d7',maskSHA:'25c9debc7a1807167495c9c15019265041f0121eaf28c5bcde68eb3d21d3c20a',paletteSHA:'21aa9138535c68566d34264945ec276756598d577e3c98993bfb4b62503a5287',rows:adjacentWordmarkRows})
]);
const docs=new WeakMap();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const boxOK=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>boxOK(a)&&boxOK(b)&&a.every((v,i)=>Math.abs(v-b[i])<.001);
export const adjacentWordmarkDimensions=(w,h)=>records.some(r=>r.width===w&&r.height===h);
// Same already parsed immutable PDF: exact named original image stream,
// separately from the display decoder's RGB rounding.
export async function readAdjacentRawImageIdentity({source,page,placement,rawImage,raster,current,expectedMaskSHA=null,expectedOpaqueFlateSHA=null}={}){
 try{
  if(!(source instanceof ArrayBuffer)||!Number.isSafeInteger(page)||page<1||!current?.()||!boxOK(placement?.anchor)||!Array.isArray(raster)||raster.filter(q=>same(q,placement.anchor)).length!==1||rawImage?.width!==placement.width||rawImage?.height!==placement.height)return null;
  const id=String(rawImage.ref??'').match(/^(\d+)R(?:(\d+))?$/u);if(!id)return null;
  const ref=PDFRef.of(Number(id[1]),Number(id[2]??0));
  let read=docs.get(source);if(!read){read=PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});docs.set(source,read);}
  const doc=await read;if(!current()||page>doc.getPageCount())return null;
  const x=doc.getPage(page-1).node.Resources()?.lookup(N('XObject'));
  if(!(x instanceof PDFDict)||x.keys().filter(k=>String(x.get(k))===String(ref)).length!==1)return null;
  const image=doc.context.lookup(ref),num=k=>Number(String(image?.dict.get(N(k))));
  if(!(image instanceof PDFRawStream)||String(image.dict.get(N('Subtype')))!=='/Image'||(String(image.dict.get(N('Filter')))!=='/DCTDecode'&&!(String(image.dict.get(N('Filter')))==='/FlateDecode'&&/^[a-f0-9]{64}$/u.test(expectedOpaqueFlateSHA??'')&&!image.dict.has(N('SMask'))))||num('Width')!==placement.width||num('Height')!==placement.height||num('BitsPerComponent')!==8||image.dict.has(N('Mask')))return null;
  // An exact adjacent-only source note may preserve an original masked
  // photograph. No image replacement is involved; require the separately
  // pinned immutable alpha stream, not a relaxed opacity assumption.
  let maskSHA=null;
  if(image.dict.has(N('SMask'))){
   if(!/^[a-f0-9]{64}$/u.test(expectedMaskSHA??''))return null;
   const maskRef=image.dict.get(N('SMask')),mask=maskRef instanceof PDFRef?doc.context.lookup(maskRef):null,mnum=k=>Number(String(mask?.dict.get(N(k))));
   if(!(mask instanceof PDFRawStream)||String(mask.dict.get(N('Subtype')))!=='/Image'||String(mask.dict.get(N('ColorSpace')))!=='/DeviceGray'||String(mask.dict.get(N('Filter')))!=='/FlateDecode'||mnum('Width')!==placement.width||mnum('Height')!==placement.height||mnum('BitsPerComponent')!==8||mask.dict.has(N('SMask'))||mask.dict.has(N('Mask')))return null;
   maskSHA=await hash(mask.getContents());if(maskSHA!==expectedMaskSHA)return null;
  }else if(expectedMaskSHA!==null)return null;
  const assetSHA=await hash(image.getContents());if(expectedOpaqueFlateSHA!==null&&assetSHA!==expectedOpaqueFlateSHA)return null;return current()?Object.freeze({assetSHA,maskSHA,anchor:Object.freeze(placement.anchor.slice()),operatorIndex:placement.operatorIndex,width:placement.width,height:placement.height}):null;
 }catch{return null;}
}
// Exact source identity for separately source-reviewed indexed artwork whose
// PDF.js object omits ref metadata. Operator, geometry and original resource
// name must all agree; the indexed, hard-mask and palette stream hashes are
// independently verified. Only adjacent captions; original pixels untouched.
export async function readExactIndexedAdjacentImageIdentity({source,page,placement,rawImage,raster,current,indexedProof:p}={}){
 try{
  if(!(source instanceof ArrayBuffer)||!Number.isSafeInteger(page)||page<1||!current?.()||!boxOK(placement?.anchor)||!Array.isArray(raster)||raster.filter(q=>same(q,placement.anchor)).length!==1||
   placement.operatorIndex!==p?.operatorIndex||rawImage&&(rawImage.width!==placement.width||rawImage.height!==placement.height)||!(/^[A-Za-z][A-Za-z0-9_]*$/u.test(p.resourceName))||![p.originalXRef,p.maskXRef,p.paletteXRef].every(n=>Number.isSafeInteger(n)&&n>0)||new Set([p.originalXRef,p.maskXRef,p.paletteXRef]).size!==3||![p.originalIndexedSHA,p.maskSHA,p.paletteSHA].every(x=>/^[a-f0-9]{64}$/u.test(x)))return null;
  const ref=PDFRef.of(p.originalXRef),maskRef=PDFRef.of(p.maskXRef),paletteRef=PDFRef.of(p.paletteXRef);
  if(rawImage?.ref!=null&&String(rawImage.ref)!==p.originalXRef+'R')return null;
  let parsed=docs.get(source);if(!parsed){parsed=PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});docs.set(source,parsed);}
  const doc=await parsed;if(!current()||page>doc.getPageCount())return null;
  const x=doc.getPage(page-1).node.Resources()?.lookup(N('XObject'));
  if(!(x instanceof PDFDict)||String(x.get(N(p.resourceName)))!==String(ref)||x.keys().filter(k=>String(x.get(k))===String(ref)).length!==1)return null;
  const image=doc.context.lookup(ref),mask=doc.context.lookup(maskRef),palette=doc.context.lookup(paletteRef),num=(o,k)=>Number(String(o?.dict.get(N(k))));
  if(!(image instanceof PDFRawStream)||String(image.dict.get(N('Subtype')))!=='/Image'||String(image.dict.get(N('Filter')))!=='/FlateDecode'||num(image,'Width')!==placement.width||num(image,'Height')!==placement.height||num(image,'BitsPerComponent')!==8||String(image.dict.get(N('Mask')))!==String(maskRef)||image.dict.has(N('SMask')))return null;
  const colors=image.dict.lookup(N('ColorSpace')),params=mask?.dict?.lookup(N('DecodeParms'));
  if(!(colors instanceof PDFArray)||colors.size()!==4||String(colors.get(0))!=='/Indexed'||String(colors.get(3))!==String(paletteRef)||!(palette instanceof PDFRawStream)||String(palette.dict.get(N('Filter')))!=='/FlateDecode'||palette.dict.has(N('DecodeParms'))||image.dict.has(N('DecodeParms'))||!(mask instanceof PDFRawStream)||String(mask.dict.get(N('Subtype')))!=='/Image'||String(mask.dict.get(N('Filter')))!=='/CCITTFaxDecode'||String(mask.dict.get(N('ImageMask')))!=='true'||num(mask,'BitsPerComponent')!==1||num(mask,'Width')!==placement.width||num(mask,'Height')!==placement.height||mask.dict.has(N('Mask'))||mask.dict.has(N('SMask'))||!(params instanceof PDFDict)||Number(String(params.get(N('K'))))!==-1||Number(String(params.get(N('Columns'))))!==placement.width)return null;
  if(await hash(unzlibSync(image.getContents()))!==p.originalIndexedSHA||await hash(mask.getContents())!==p.maskSHA||await hash(unzlibSync(palette.getContents()))!==p.paletteSHA||!current())return null;
  return Object.freeze({assetSHA:p.originalIndexedSHA,maskSHA:p.maskSHA,paletteSHA:p.paletteSHA,anchor:Object.freeze(placement.anchor.slice()),operatorIndex:p.operatorIndex,width:placement.width,height:placement.height});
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
  if(!(image instanceof PDFRawStream)||String(image.dict.get(N('Subtype')))!=='/Image'||num('Width')!==placement.width||num('Height')!==placement.height||num('BitsPerComponent')!==8)return null;
  const sha=await hash(image.getContents()),record=records.find(r=>r.rawSHA===sha&&r.width===placement.width&&r.height===placement.height);
  if(!record||!current())return null;
  if(record.hardMaskSHA){
   const ref=image.dict.get(N('Mask')),mask=ref instanceof PDFRef?doc.context.lookup(ref):null,mnum=k=>Number(String(mask?.dict?.get(N(k))));
   if(String(image.dict.get(N('Filter')))!=='/DCTDecode'||image.dict.has(N('SMask'))||!(mask instanceof PDFRawStream)||String(mask.dict.get(N('Subtype')))!=='/Image'||String(mask.dict.get(N('Filter')))!=='/FlateDecode'||String(mask.dict.get(N('ImageMask')))!=='true'||mnum('Width')!==record.width||mnum('Height')!==record.height||mnum('BitsPerComponent')!==1||mask.dict.has(N('Decode'))||mask.dict.has(N('Mask'))||mask.dict.has(N('SMask'))||await hash(mask.getContents())!==record.hardMaskSHA||!current())return null;
  }else if(image.dict.has(N('Mask')))return null;
  if(record.maskSHA){
   const mask=image.dict.lookup(N('SMask')),palette=image.dict.lookup(N('ColorSpace')),numMask=k=>Number(String(mask?.dict?.get(N(k))));
   if(String(image.dict.get(N('Filter')))!=='/FlateDecode'||!(mask instanceof PDFRawStream)||String(mask.dict.get(N('Subtype')))!=='/Image'||String(mask.dict.get(N('Filter')))!=='/FlateDecode'||String(mask.dict.get(N('ColorSpace')))!=='/DeviceGray'||numMask('Width')!==record.width||numMask('Height')!==record.height||numMask('BitsPerComponent')!==8||mask.dict.has(N('SMask'))||mask.dict.has(N('Mask'))||!(palette instanceof PDFArray)||palette.size()!==4||String(palette.get(0))!=='/Indexed'||String(palette.get(1))!=='/DeviceRGB'||Number(String(palette.get(2)))!==9)return null;
   const colors=palette.lookup(3);if(!(colors instanceof PDFRawStream)||colors.getContents().length!==30||await hash(mask.getContents())!==record.maskSHA||await hash(colors.getContents())!==record.paletteSHA||!current())return null;
  }else if(record.opaqueFlate===true){
   const params=image.dict.lookup(N('DecodeParms'));
   if(String(image.dict.get(N('Filter')))!=='/FlateDecode'||String(image.dict.get(N('ColorSpace')))!=='/DeviceRGB'||image.dict.has(N('SMask'))||image.dict.has(N('Decode'))||!(params instanceof PDFDict)||Number(String(params.get(N('Columns'))))!==record.width||Number(String(params.get(N('Colors'))))!==3||Number(String(params.get(N('BitsPerComponent'))))!==8||Number(String(params.get(N('Predictor'))))!==15)return null;
  }else if(String(image.dict.get(N('Filter')))!=='/DCTDecode'||image.dict.has(N('SMask')))return null;
  return Object.freeze({anchor:Object.freeze([...placement.anchor]),rows:record.rows,current:()=>current()===true,sourceOnly:true});
 }catch{return null;}
}
// A known source wordmark may be made of thousands of tiny raster paint
// fragments. Its immutable original edition and exact current complete
// owner geometry identify one visible artwork, not thousands of OCR words.
const compositeRecords=Object.freeze([Object.freeze({edition:'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',page:1,ownerCount:2319,stripCount:2295,searchBox:Object.freeze([212,630,401,730]),anchor:Object.freeze([218.16,635.04,398.64,724.8]),geometrySHA:'6978303d9404c03eecca97095a458b0459b511787ec94a04fb19fb9e8c9d2844',rows:adjacentWordmarkRows})]);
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
   for(const gap of [4,8,12,16,20])for(const side of [1,-1])for(const offset of [0,-4,4,-8,8,-12,12].filter(v=>Math.abs(v)<=(t-b)/4)){
    const right=side===1?Math.min(maxX,r+gap+w):l-gap,left=side===1?r+gap:Math.max(minX,l-gap-w),box=[left,midY+offset-h/2,right,midY+offset+h/2];
    if(right-left<95||left<minX||right>maxX||box[1]<pageBounds[1]+8||box[3]>pageBounds[3]-8||occupied.some(q=>Math.min(box[2],q[2])>Math.max(box[0],q[0])&&Math.min(box[3],q[3])>Math.max(box[1],q[1])))continue;
    candidates.push(box);
   }
  }
  // Some source pages have a second trademark footer immediately beside
  // their logo. Try the same-size immediately above neighbor last, never
  // move an original mark or choose a disconnected whitespace region.
  if(!preferred&&boxOK(proof.anchor)){const box=[l,t+4,r,t+4+h];if(box[0]>=pageBounds[0]+8&&box[2]<=pageBounds[2]-8&&box[1]>=pageBounds[1]+8&&box[3]<=pageBounds[3]-8&&!occupied.some(q=>Math.min(box[2],q[2])>Math.max(box[0],q[0])&&Math.min(box[3],q[3])>Math.max(box[1],q[1])))candidates.push(box);}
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

// Fallback when the reviewed logo has a narrow but genuinely adjacent
// whitespace strip. Whole Latin words stay intact, Chinese can wrap at
// character boundaries, and the source reading order remains fixed.
export function planAdjacentWordmarkWrappedCaption({proof,occupied,pageBounds,measure}={}){
 try{
  if(!proof?.current()||!occupied?.every(boxOK)||!boxOK(pageBounds)||typeof measure!=='function')return null;
  const [l,b,r,t]=proof.anchor,mid=(b+t)/2,margin=3,overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  let best=null;
  for(const size of [12,11,10,9])for(const side of [-1,1]){
   let left=side===-1?Math.max(pageBounds[0]+8,l-(r-l)-4):r+4,right=side===-1?l-4:Math.min(pageBounds[2]-8,r+(r-l)+4);
   for(const q of occupied)if(q[1]<t&&b<q[3]){
    if(side===-1&&q[2]<=l+1&&q[2]>left)left=q[2]+margin;
    if(side===1&&q[0]>=r-1&&q[0]<right)right=q[0]-margin;
   }
   if(right-left<40)continue;
   const lines=[];let bad=false;
   for(const row of proof.rows){const parts=row.translation.match(/[^\s\p{Script=Han}]+|\p{Script=Han}|\s+/gu)??[];let line='';
    for(const token of parts){const text=(line+token).trim();if(measure(text,size).width>right-left-6){if(!line.trim()||measure(token.trim(),size).width>right-left-6){bad=true;break;}lines.push({...row,text:line.trim()});line=token;}else line+=token;}
    if(bad)break;if(line.trim())lines.push({...row,text:line.trim()});if(parts.join('')!==row.translation){bad=true;break;}
   }
   if(bad||!lines.length)continue;
   const lh=size*1.35,h=lh*lines.length+4,box=[left,mid-h/2,right,mid+h/2];
   if(h>t-b||box[1]<pageBounds[1]+8||box[3]>pageBounds[3]-8||occupied.some(q=>overlap(q,box)))continue;
   if(lines.every(row=>{const m=measure(row.text,size);return Number.isFinite(m?.width)&&m.width<=right-left-6&&Number.isFinite(m.actualBoundingBoxAscent)&&Number.isFinite(m.actualBoundingBoxDescent)&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=lh-1;})){const orphans=lines.filter(row=>/^\p{Script=Han}$/u.test(row.text)).length,choice={box,size,lines,rows:proof.rows,orphans};if(!best||orphans<best.orphans||orphans===best.orphans&&(lines.length<best.lines.length||lines.length===best.lines.length&&size>best.size))best=choice;}
  }
  return best;
 }catch{return null;}
}
