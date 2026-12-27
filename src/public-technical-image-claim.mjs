import {publicImageReadingCatalog,publicGraphicHeldRegions,publicImageProtectedContexts} from './public-technical-image-reading-catalog.mjs';
const cornell=Object.freeze({edition:'4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f',page:15,rotation:0,operatorIndex:203,anchor:Object.freeze([141.75,56.8069159,470.0499766,236.7959595]),width:732,height:401,rgbaSHA:'f2ecea370f192005bb0f2e49ac6017d4bf7ea6246dce5717a43b407676d48b4c',source:'List',target:'清單（List）',sourceReadingBox:Object.freeze([318,139.2,332.4,144.4])});
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const extra=freeze([{"edition":"74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c","page":5,"rotation":0,"operatorIndex":523,"anchor":[190.0268402,617.9784493,207.84035490000002,630.1933593],"width":35,"height":24,"rgbaSHA":"ddf4211555e85250dea7ccc6b05d5205cade5e535b3b68fbea3199e93007e8bf","source":"FOCUS","target":"對焦（FOCUS）","sourceReadingBox":[190.0268402,623.5769497166666,207.84035490000002,630.1933593],"regionPixels":[0,0,35,13],"regionRGBAsha":"b66734a1e680df9301a2f8e9f383af6c9e777887ac9afe9c37385ce08316827f"},{"edition":"f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793","page":5,"rotation":0,"operatorIndex":175,"anchor":[184.8000031,574.6199951,448.83399970000005,614.2799987999999],"width":550,"height":83,"rgbaSHA":"81d29756202ba5f55045db94d4165946eaecc8821a3706e618a24f8ce9ae2271","source":"Help","target":"說明（Help）","sourceReadingBox":[364.343120788,595.1667440048192,376.34466608800005,602.8120459228915],"regionPixels":[374,24,399,40],"regionRGBAsha":"580687f6c6921038c2cb2a1dac9ed2724e1fa81ca7ed3069c5e68f55abcfcbb9"},{"edition":"f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793","page":6,"rotation":0,"operatorIndex":194,"anchor":[151.9199982,642.2400055,480.2740021,691.4400024],"width":684,"height":103,"rgbaSHA":"15263b6228f23934bc3eab5675ea10b8c8beb76c4705af661e5004767be7133a","source":"LEVEL","target":"調平（LEVEL）","sourceReadingBox":[226.32770376213452,656.0924318116505,241.6892945878655,666.6011690135923],"regionPixels":[155,52,187,74],"regionRGBAsha":"e9d68a9bb5baf6a280f4bf6a8f528d7a16d4cfbd750c76e1f48ebd1b2d5bd8f0","compactPaint":{"text":"調平","pixels":[160,55,187,69],"pixelSHA":"8781b6273fafc2f83a473b7bd6e49ed2023122d7c336970daef60cb0ad0d1169","edgeSHA":"aa20ab78f8b1e29866e1d9f9844101fb7aa22b5d22604be234a17989c34c6005"}}]);

export const publicTechnicalImageClaim=cornell;
export const publicTechnicalImageClaims=Object.freeze([cornell,...extra]);
export function exactPublicTechnicalImageClaim(edition,page,rotation){return publicTechnicalImageClaims.find(x=>x.edition===edition&&x.page===page&&x.rotation===rotation)??null;}
export function publicBulkImageClaims(edition,page,rotation){return publicImageReadingCatalog.filter(x=>x.edition===edition&&x.page===page&&x.rotation===rotation);}
// Only this exact previously peer-reviewed edition carries 41 source-only
// owner readings (including the exact Lot occurrence). Other budgets are unchanged.
export const reviewedImageOwnerClaimLimit=edition=>edition==='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc'?41:16;
export function reviewedImageOwnerClaims(edition){
 const legacy=publicTechnicalImageClaims.filter(x=>x.edition===edition).map(({page,rotation,operatorIndex,anchor,width,height,rgbaSHA,regionPixels,regionRGBAsha,compactPaint})=>({page,rotation,operatorIndex,anchor:anchor.slice(),width,height,rgbaSHA,...(regionPixels?{regionPixels:regionPixels.slice(),regionRGBAsha}:{}) ,...(compactPaint?{compactPaint:{...compactPaint,pixels:compactPaint.pixels.slice()}}:{})}));
 const bulk=publicImageReadingCatalog.filter(x=>x.edition===edition&&!x.proofKind).map(({page,rotation,operatorIndex,anchor,width,height,rgbaSHA,regionPixels,regionRGBAsha,sourceGeometrySHA,sourceReadingBox,sourceSHA,targetSHA,group,contextProof,sourceAliases,nativeRegionClear,sourceReadRotation})=>({page,rotation,operatorIndex,anchor:anchor.slice(),width,height,rgbaSHA,regionPixels:regionPixels.slice(),regionRGBAsha,sourceGeometrySHA,sourceReadingBox:sourceReadingBox.slice(),sourceSHA,targetSHA,group,...(contextProof?{contextProof}:{}),...(sourceAliases?{sourceAliases}:{}),...(nativeRegionClear===true?{nativeRegionClear,sourceReadRotation}:{})}));
 return [...legacy,...bulk];
}
export function hasPublicTechnicalImagePage(edition,page,rotation){return exactPublicTechnicalImageClaim(edition,page,rotation)!==null;}
export function hasAnyPublicImageReadingPage(edition,page,rotation){return hasPublicTechnicalImagePage(edition,page,rotation)||publicBulkImageClaims(edition,page,rotation).length>0;}

// The three original controls have no verified safe paint route. Prevent an
// overlapping ordinary OCR box (including the renderer's 1.6pt backdrop
// padding) from erasing their reviewed original label or Yale focus arrow.
export function publicTechnicalControlPaintBlocked(edition,page,rotation,box){
 if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||box[2]<=box[0]||box[3]<=box[1])return false;
 const hit=z=>Math.min(box[2]+1.6,z[2])>Math.max(box[0]-1.6,z[0])&&Math.min(box[3]+1.6,z[3])>Math.max(box[1]-1.6,z[1]);
 if(publicBulkImageClaims(edition,page,rotation).some(c=>hit(c.sourceReadingBox))||[...publicGraphicHeldRegions,...publicImageProtectedContexts].some(([e,p,z])=>e===edition&&p===page&&hit(z)))return true;
 const c=exactPublicTechnicalImageClaim(edition,page,rotation);
 if(!c?.regionPixels)return false;
 const z=c.source==='FOCUS'?c.anchor:c.sourceReadingBox,pad=1.6;
 return Math.min(box[2]+pad,z[2])>Math.max(box[0]-pad,z[0])&&Math.min(box[3]+pad,z[3])>Math.max(box[1]-pad,z[1]);
}

// Do not reuse display-intent annotation caches. Print-only/hidden links
// or malformed annotations still occupy an original source region.
export async function compactControlAnnotationBoxes(page){
 try{
  if(typeof page?.getAnnotations!=='function')return null;
  const list=await page.getAnnotations({intent:'any'});
  if(!Array.isArray(list))return null;
  const boxes=[];
  for(const item of list){
   const d=item&&Object.getOwnPropertyDescriptor(item,'rect'),r=d&&Object.hasOwn(d,'value')&&d.value;
   if(!Array.isArray(r)||r.length!==4||Reflect.ownKeys(r).length!==5)return null;
   const v=[];
   for(let i=0;i<4;i++){const n=Object.getOwnPropertyDescriptor(r,String(i));if(!n||!Object.hasOwn(n,'value')||typeof n.value!=='number'||!Number.isFinite(n.value))return null;v.push(n.value);}
   if(v[2]<=v[0]||v[3]<=v[1])return null;
   boxes.push(v);
  }
  return boxes;
 }catch{return null;}
}
