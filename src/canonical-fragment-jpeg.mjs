// The single-file product uses PDF.js's shared fake-worker realm. Its
// JpegStream native ImageDecoder capability is memoized after first use,
// so opening another document with false decoder options is not isolation.
// Decode only an independently pinned original direct DCT XObject here.
// Nothing from this source-only decoder authorizes placement or Save.
import {PDFDocument,PDFName,PDFDict,PDFRawStream,PDFRef,PDFArray,PDFNumber} from 'pdf-lib';
import {JpegImage} from 'pdfjs-dist/image_decoders/pdf.image_decoders.mjs';
const name=x=>PDFName.of(x),sameName=(v,x)=>v instanceof PDFName&&v.toString()===`/${x}`;
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const value=(dict,key)=>dict.lookup(name(key));
const number=(dict,key)=>{const n=value(dict,key);return n instanceof PDFNumber?n.asNumber():null;};
function isDctRgb(dict,width,height){
 const filter=value(dict,'Filter'),dct=filter instanceof PDFArray?filter.size()===1&&sameName(filter.lookup(0),'DCTDecode'):sameName(filter,'DCTDecode');
 const parms=value(dict,'DecodeParms'),empty=v=>v instanceof PDFDict&&v.entries().length===0;
 if(!dct||!sameName(value(dict,'Subtype'),'Image')||!sameName(value(dict,'ColorSpace'),'DeviceRGB')||number(dict,'BitsPerComponent')!==8||number(dict,'Width')!==width||number(dict,'Height')!==height||
    (parms!==undefined&&!(parms instanceof PDFArray?parms.size()===1&&empty(parms.lookup(0)):empty(parms))))return false;
 // This narrow lane only supports the original unmodified RGB JPEG. Never
 // guess color transforms, alpha/masks, indexed/swapped channels or filters.
 return ['Decode','Mask','SMask','ImageMask','Alternates','Matte','SMaskInData'].every(k=>!dict.has(name(k)));
}
export async function decodeCanonicalFragmentJpeg({source,edition,page,claim,current}={}){
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||typeof current!=='function'||current()!==true||!(source instanceof Uint8Array)||source.byteLength<14||source.byteLength>8*1024*1024||!digest(edition)||!Number.isSafeInteger(page)||page<1||!digest(claim?.rawImageSHA))return null;
  const {width,height}=claim,n=width*height;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(n*4))return null;
  const bytes=new Uint8Array(source),live=()=>current()===true&&source.length===bytes.length&&source.every((v,i)=>v===bytes[i]);
  if(await sha(bytes)!==edition||!live())return null;
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||page>doc.getPageCount())return null;
  const p=doc.getPage(page-1),resources=p.node.Resources(),x=resources?.lookup(name('XObject'));
  // Exactly one direct named original XObject: a form, indirect alias,
  // duplicate image, foreign resource or ambiguous owner is not inferred.
  if(!(x instanceof PDFDict)||x.entries().length!==1||p.getRotation().angle!==0)return null;
  const [key,ref]=x.entries()[0];if(!(key instanceof PDFName)||!(ref instanceof PDFRef))return null;
  const image=doc.context.lookup(ref);if(!(image instanceof PDFRawStream)||!isDctRgb(image.dict,width,height)||!live())return null;
  const jpeg=image.getContents();if(!(jpeg instanceof Uint8Array)||jpeg.length<16||jpeg.length>bytes.length||jpeg[0]!==255||jpeg[1]!==216)return null;
  const decoder=new JpegImage({});decoder.parse(jpeg);
  if(decoder.width!==width||decoder.height!==height||decoder.numComponents!==3||!live())return null;
  const rgb=decoder.getData({width,height,forceRGB:true,forceRGBA:false});if(!(rgb instanceof Uint8Array||rgb instanceof Uint8ClampedArray)||rgb.length!==n*3)return null;
  const rgba=new Uint8Array(n*4);for(let i=0;i<n;i++){rgba.set(rgb.subarray(i*3,i*3+3),i*4);rgba[i*4+3]=255;}
  // Reject even a valid DCT source if the entire exact installed decoded
  // asset differs. The caller separately verifies every crop and current row.
  if(await sha(rgba)!==claim.rawImageSHA||!live())return null;
  return {width,height,data:new Uint8Array(rgb)};
 }catch{return null;}
}
