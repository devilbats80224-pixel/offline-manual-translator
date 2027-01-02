// Source-pinned camera date/time marks are original numerical literals,
// not prose needing a translated image label or a fabricated search box.
// Only the exact installed page proof can use this admission.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s),int=Number.isSafeInteger;
const keys=(o,k)=>o&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const box=b=>Array.isArray(b)&&b.length===4&&b.every(int)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const cameraDateTime=s=>typeof s==='string'&&(/^(?:\d{4}\/\d{1,2}\/\d{1,2} +\d{1,2}:\d{2}|\d{1,2}:\d{2})$/u.test(s)||/^\d{4}\/[01]…\/(?:0?[1-9]|[12]\d|3[01]) (?:[01]?\d|2[0-3]):[0-5]\d$/u.test(s)||/^(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (?:0?[1-9]|[12]\d|3[01]) \d{4}$/iu.test(s)||/^(?:\d{4}\/(?:\d{0,2}(?:\/\d{0,2})?)?(?: +\d{0,2}(?::\d{0,2})?)?…|… +\d{1,2}:\d{2})$/u.test(s));
const markKeys=['ordinal','source','sourceSHA','resultSHA','xref','assetSHA','rawAssetSHA','sourceCropRGBASHA','afterCropRGBASHA','sourceStampPixelBox','sourceStampRGBASHA','afterStampRGBASHA','disposition','visibleTarget','searchAuthority'];
export function readExactRetainedCameraLiterals({q,oldImage}={}){
 try{
  if(!q||!oldImage||q.photoOnly!==true||!hex(q.retrospectiveProofSHA)||!Array.isArray(q.cameraLiteralOriginal)||!Array.isArray(q.sourcePhotoReview)||!Array.isArray(q.photos)||!Array.isArray(q.graphics)||q.graphics.length!==0||!Array.isArray(oldImage.lines)||!Array.isArray(oldImage.result)||!Array.isArray(oldImage.unresolved)||oldImage.lines.length!==oldImage.result.length||oldImage.lines.length!==oldImage.unresolved.length||oldImage.unresolved.some(Boolean)||oldImage.imageReview?.uncertain!==0||oldImage.imageReview?.untranslated!==0||oldImage.imageReview?.unplaced!==0||q.cameraLiteralOriginal.length!==oldImage.imageReview?.labels||q.photos.length!==oldImage.imageReview?.images||q.sourcePhotoReview.length!==q.photos.length)return null;
  if(q.cameraLiteralOriginal.length&&(oldImage.lines.length!==q.cameraLiteralOriginal.length||oldImage.lines.some((s,i)=>s!==oldImage.result[i])))return null;
  // When no text was detected, preserve the original established
  // image reading placeholder and only accept actual reviewed photo owners.
  if(!q.cameraLiteralOriginal.length&&(oldImage.lines.length!==1||oldImage.lines[0]!=='本頁無可確認的圖中文字。'||!['已沿用既有辨識，未確認的圖形來源保留原圖。','已核對原照片可辨內容，保留原圖。'].includes(oldImage.result[0])))return null;
  const owners=new Map();
  for(const r of q.sourcePhotoReview){
   if(!keys(r,['xref','assetSHA','rawAssetSHA','disposition'])||!int(r.xref)||r.xref<1||owners.has(r.xref)||!hex(r.assetSHA)||!hex(r.rawAssetSHA)||r.disposition!=='actual-photo-with-only-camera-literal-or-no-readable-text')return null;
   const match=q.photos.filter(f=>f.xref===r.xref&&f.assetSHA===r.assetSHA&&f.sourceAssetRawSHA===r.rawAssetSHA&&f.role==='preserved-photo-tile'&&f.changedPixels===0&&hex(f.sourceCropRGBASHA)&&f.sourceCropRGBASHA===f.afterCropRGBASHA&&box(f.rect)&&box(f.interiorPixelBox)&&contains(f.rect,f.interiorPixelBox));
   if(match.length!==1)return null;owners.set(r.xref,match[0]);
  }
  const seen=new Set(),out=[];
  for(const v of q.cameraLiteralOriginal){
   const i=v.ordinal,f=owners.get(v.xref),s=oldImage.lines[i];
   // Accept partial original DATE/TIME observations only, not alphabetic
   // labels, SKU identifiers, arbitrary numbers mixed with prose or guesses.
   if(!keys(v,markKeys)||!int(i)||i<0||i>=oldImage.lines.length||seen.has(i)||typeof s!=='string'||s.length<3||s.length>32||!cameraDateTime(s)||v.source!==s||sha(s)!==v.sourceSHA||v.resultSHA!==v.sourceSHA||oldImage.result[i]!==s||oldImage.unresolved[i]!==false||!f||v.assetSHA!==f.assetSHA||v.rawAssetSHA!==f.sourceAssetRawSHA||v.sourceCropRGBASHA!==f.sourceCropRGBASHA||v.afterCropRGBASHA!==f.afterCropRGBASHA||!box(v.sourceStampPixelBox)||!contains(f.interiorPixelBox,v.sourceStampPixelBox)||!hex(v.sourceStampRGBASHA)||v.sourceStampRGBASHA!==v.afterStampRGBASHA||v.disposition!=='unchanged-camera-date-time-literal'||v.visibleTarget!==false||v.searchAuthority!==false)return null;
   seen.add(i);out.push(v);
  }
  return out;
 }catch{return null;}
}

// A clipped camera mark is source artwork, not a word to translate. The
// pinned raw/visible image proof accounts for the old OCR fragment exactly;
// only the complete independently visible date remains in the reading.
export function validateRetainedCameraFragments({q,source,oldImage,camera}={}){
 try{
  const r=q?.retainedCameraFragments,hash=x=>sha(JSON.stringify(x));
  if(!r||r.schema!=='actual-original-clipped-camera-stamps-v1'||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||source.sourceReviewEvidence?.retainedCameraFragmentsSHA!==hash(r)||r.priorImageReadingSHA!==hash(oldImage)||!Array.isArray(r.fragments)||!r.fragments.length||oldImage.lines.length!==oldImage.result.length||oldImage.lines.some((v,i)=>v!==oldImage.result[i])||oldImage.unresolved.some(Boolean))return false;
  const seen=new Set(),covered=new Set(camera.cameraLiteralOriginal.map(m=>m.ordinal));
  if(camera.cameraLiteralOriginal.some(m=>m.source!==oldImage.lines[m.ordinal]))return false;
  for(const v of r.fragments){
   const o=source.objects.find(x=>x.xref===v.xref),p=camera.photos.find(x=>x.xref===v.xref);
   if(!o||!p||seen.has(v.xref)||v.assetSHA!==o.rgbaSHA||v.rawAssetSHA!==o.rawAssetSHA||v.automaticStore!==false||v.disposition!=='original-clipped-camera-date-not-independent-label'||!(/^(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)(?: (?:0?[1-9]|[12]\d|3[01])(?: \d{1,3})?)?…$/u.test(v.visibleDateFragment))||!box(v.stampAssetBox)||!contains([0,0,o.width,o.height],v.stampAssetBox)||!hex(v.stampAssetCropSHA)||!box(v.sourceStampPixelBox)||!contains(p.interiorPixelBox,v.sourceStampPixelBox)||!hex(v.sourceStampRGBASHA)||v.sourceStampRGBASHA!==v.afterStampRGBASHA||v.sourceCropRGBASHA!==p.sourceCropRGBASHA||v.afterCropRGBASHA!==p.afterCropRGBASHA||p.changedPixels!==0)return false;
   seen.add(v.xref);
   if(v.ocrOrdinal!==null){if(!int(v.ocrOrdinal)||covered.has(v.ocrOrdinal)||oldImage.lines[v.ocrOrdinal]!==v.ocrFragment||typeof v.ocrFragment!=='string'||!v.ocrFragment||!v.visibleDateFragment.slice(0,-1).includes(v.ocrFragment))return false;covered.add(v.ocrOrdinal);}
   else if(v.ocrFragment!==null)return false;
  }
  return covered.size===oldImage.lines.length&&oldImage.imageReview.labels===oldImage.lines.length&&covered.size===q.image.imageReview.labels+r.fragments.filter(v=>v.ocrOrdinal!==null).length;
 }catch{return false;}
}
