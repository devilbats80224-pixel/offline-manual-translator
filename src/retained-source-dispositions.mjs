// Immutable installed source-proof data only. Concealed native source
// remains in reading text, never has a painted/search target or authority.
// Unreadable tiny photo text remains in the unchanged original photo.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const keys=(o,ks)=>o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const int=Number.isSafeInteger;
const concealedKeys=['ordinal','source','sourceSHA','sourceLength','resultSHA','unresolved','sourceRawOwner','sourceTextPaintSequence','sourceLetterBoxesPDF','opaqueCoverPaintSequence','opaqueCoverXref','opaqueCoverAssetSHA','opaqueCoverRawJPEGSHA','opaqueCoverPDFBox','opaqueCoverAfterCropRGBASHA','disposition','visibleTarget','searchAuthority','positionEvidenceSHA'];
const fineKeys=['xref','assetSHA','rawJPEGSHA','disposition','sourcePhotoPreserved','literalUnknownNotInferred'];
// Exact prior independent raw image-owner review can explicitly preserve
// unreadable original microprint without pretending to have a target. The
// archive pin ties this record to the old image receipt and visible frame;
// the owner must also match the current source catalogue and preserved crop.
export function readReviewedUnreadableRetainedPhotoOwners({q,oldImage,native,visualReview,page,edition,captureSHA}={}){
 try{
  const rows=q?.unreadableRetainedPhotoOwners??[],prior=visualReview?.pages?.find(r=>r.page===page),unknown=prior?.remainingUncertain??[];
  if(!Array.isArray(rows)||rows.length>64)return null;
  if(!rows.length)return unknown.length===0?[]:null;
  if(!q.photoOnly||q.graphics?.length!==0||!prior||visualReview.schema!=='exact-reviewed-source-visual-reading-v2'||visualReview.edition!==edition||visualReview.sourceCaptureSHA!==captureSHA||visualReview.sourceOnly!==true||visualReview.semanticApproved!==false||visualReview.automaticStore!==false||visualReview.paintAuthority!==false||visualReview.saveAuthority!==false||visualReview.exhaustive!==false||!hex(visualReview.sourceEvidenceSHA)||!Array.isArray(unknown)||unknown.length!==rows.length||oldImage.imageReview?.graphicSourceUnknown!==rows.length||oldImage.imageReview.labels!==0||oldImage.lines?.length!==1||oldImage.result?.length!==1||oldImage.unresolved?.length!==1||oldImage.unresolved[0]!==false||!Array.isArray(prior.sourceXObjects)||prior.sourceXObjects.length!==q.photos?.length||sha(JSON.stringify(oldImage))!==prior.readingSHA||q.retrospectiveProofSHA!==sha(JSON.stringify(prior)))return null;
  const [x,y,w,h]=native.view?.viewBox??[];
  if(x!==0||y!==0||native.view.rotation!==0||native.view.userUnit!==1||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||!int(q.width)||!int(q.height)||q.width<1||q.height<1)return null;
  const scale=q.height/h;
  if(Math.abs(q.width-w*scale)>1.5)return null;
  const matchPhoto=o=>{
   const m=q.photos.filter(p=>p.xref===o.xref&&p.assetSHA===o.rgbaSHA&&p.role==='preserved-photo-tile'&&p.changedPixels===0&&hex(p.sourceCropRGBASHA)&&p.sourceCropRGBASHA===p.afterCropRGBASHA&&box(p.rect)&&box(p.interiorPixelBox)&&contains(p.rect,p.interiorPixelBox));
   const rect=o.topBasedPageRects?.length===1?o.topBasedPageRects[0]:null;
   if(m.length!==1||!box(rect)||rect.some((v,i)=>Math.abs(v*scale-m[0].rect[i])>1.5))return null;
   return m[0];
  };
  if(new Set(prior.sourceXObjects.map(o=>o.xref)).size!==prior.sourceXObjects.length||prior.sourceXObjects.some(o=>!hex(o.rgbaSHA)||!matchPhoto(o)))return null;
  const seen=new Set(),fields=['xref','assetSHA','rawImageStreamSHA','reason','reviewPageSHA','sourceReviewEvidenceSHA','placeholderSourceSHA','placeholderTargetSHA','disposition','sourcePhotoPreserved','literalUnknownNotInferred'];
  for(const r of rows){
   const o=prior.sourceXObjects.filter(x=>x.xref===r.xref&&x.rgbaSHA===r.assetSHA),u=unknown.filter(x=>x.xref===r.xref&&x.reason===r.reason);
   if(!keys(r,fields)||!int(r.xref)||seen.has(r.xref)||o.length!==1||u.length!==1||!matchPhoto(o[0])||!hex(r.rawImageStreamSHA)||typeof r.reason!=='string'||!r.reason.trim()||r.reviewPageSHA!==q.retrospectiveProofSHA||r.sourceReviewEvidenceSHA!==visualReview.sourceEvidenceSHA||r.placeholderSourceSHA!==sha(oldImage.lines[0])||r.placeholderTargetSHA!==sha(oldImage.result[0])||r.disposition!=='reviewed-original-photo-microprint-not-reliably-readable'||r.sourcePhotoPreserved!==true||r.literalUnknownNotInferred!==true)return null;
   seen.add(r.xref);
  }
  return rows;
 }catch{return null;}
}
export function readExactRetainedSourceDispositions({q,raw,native,oldImage}={}){
 try{
  if(!q||!raw||!native||!oldImage)return null;
  const cover=q.concealedSource??[],fine=q.unreadableOriginalFinePrint??[];
  if(!Array.isArray(cover)||!Array.isArray(fine)||cover.length>64||fine.length>64)return null;
  const projection=[],concealedOrdinals=[],unreadableImageOrdinals=[],unreadableFinePrint=[];
  if(!cover.length&&!fine.length)return {projection,concealedOrdinals,unreadableImageOrdinals,unreadableFinePrint};
  if(!Array.isArray(q.photos)||!Array.isArray(q.groups)||!Array.isArray(q.graphics)||!Array.isArray(raw.lines)||!Array.isArray(raw.result)||!Array.isArray(raw.unresolved)||!Array.isArray(native.units)||!Array.isArray(oldImage.lines))return null;
  const [x,y,w,h]=native.view?.viewBox??[];
  if(x!==0||y!==0||native.view.rotation!==0||native.view.userUnit!==1||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||!int(q.width)||!int(q.height)||q.width<1||q.height<1)return null;
  const scale=q.height/h;
  if(Math.abs(q.width-w*scale)>1.5)return null;
  const visible=new Set(q.groups.flatMap(g=>g.ordinals??[]));
  const uniquePhoto=(xref,asset)=>{
   if(!int(xref)||xref<1||!hex(asset))return null;
   const matches=q.photos.filter(p=>p.xref===xref&&p.assetSHA===asset&&p.role==='preserved-photo-tile'&&p.changedPixels===0&&hex(p.sourceCropRGBASHA)&&p.sourceCropRGBASHA===p.afterCropRGBASHA&&box(p.rect)&&box(p.interiorPixelBox)&&contains(p.rect,p.interiorPixelBox));
   return matches.length===1?matches[0]:null;
  };
  for(const r of cover){
   const i=r.ordinal,u=native.units[i],o=r.sourceRawOwner;
   if(!keys(r,concealedKeys)||!int(i)||i<0||i>=raw.lines.length||visible.has(i)||concealedOrdinals.includes(i)||r.source!==raw.lines[i]||u?.orig!==r.source||u?.text!==r.source||typeof r.source!=='string'||r.sourceLength!==r.source.length||sha(r.source)!==r.sourceSHA||typeof raw.result[i]!=='string'||!raw.result[i].trim()||sha(raw.result[i])!==r.resultSHA||raw.unresolved[i]!==false||r.unresolved!==false||r.disposition!=='source-text-physically-concealed-by-later-opaque-photo'||r.visibleTarget!==false||r.searchAuthority!==false||!hex(r.positionEvidenceSHA)||!hex(r.opaqueCoverRawJPEGSHA)||!keys(o,['ordinal','role','indices','source','rawMemberSHA'])||o.ordinal!==i||o.role!=='native-extraction-source-items-only'||o.source!==r.source||!hex(o.rawMemberSHA)||!Array.isArray(o.indices)||!o.indices.length||o.indices.some(n=>!int(n)||n<0)||new Set(o.indices).size!==o.indices.length||!int(r.sourceTextPaintSequence)||r.sourceTextPaintSequence<0||!int(r.opaqueCoverPaintSequence)||r.opaqueCoverPaintSequence<=r.sourceTextPaintSequence||!box(r.opaqueCoverPDFBox)||r.opaqueCoverPDFBox[2]>w||r.opaqueCoverPDFBox[3]>h||!Array.isArray(r.sourceLetterBoxesPDF)||r.sourceLetterBoxesPDF.length!==Array.from(r.source).filter(c=>! /\s/u.test(c)).length||!r.sourceLetterBoxesPDF.length||r.sourceLetterBoxesPDF.some(b=>!box(b)||!contains(r.opaqueCoverPDFBox,b)))return null;
   const p=uniquePhoto(r.opaqueCoverXref,r.opaqueCoverAssetSHA);
   if(!p||p.afterCropRGBASHA!==r.opaqueCoverAfterCropRGBASHA||r.opaqueCoverPDFBox.some((v,k)=>Math.abs(v*scale-p.rect[k])>1.5)||r.sourceLetterBoxesPDF.some(b=>!contains(p.interiorPixelBox,b.map(v=>v*scale))))return null;
   // Independently agree with the retained PDF-native reading owner, not
   // merely a caller-supplied covered rectangle.
   if(!Array.isArray(u.boxes)||!u.boxes.length||u.boxes.some(b=>{const bounds=[b.x,h-b.y-b.h,b.x+b.w,h-b.y+b.h];return !box(bounds)||!contains(r.opaqueCoverPDFBox,bounds);}))return null;
   const member={ordinal:i,sourceSHA:r.sourceSHA,sourceLength:r.sourceLength,resultSHA:r.resultSHA,unresolved:false};
   projection.push({ordinals:[i],sourceSHA:r.sourceSHA,targetSHA:r.resultSHA,target:raw.result[i],members:[member]});concealedOrdinals.push(i);
  }
  const fineOwners=new Set();
  for(const r of fine){
   if(!uniquePhoto(r.xref,r.assetSHA)||!hex(r.rawJPEGSHA)||r.sourcePhotoPreserved!==true||r.literalUnknownNotInferred!==true||fineOwners.has(r.xref))return null;
   if(r.disposition==='original-photo-fine-print-not-reliably-readable'){
    const ids=r.knownReadableProductLabelsBoundToNativeOrdinals;
    if(!keys(r,[...fineKeys,'knownReadableProductLabelsBoundToNativeOrdinals'])||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(i=>!int(i)||!visible.has(i)))return null;
   }else if(r.disposition==='original-photo-lot-identifier-and-tiny-print-not-reliably-readable'){
    const i=r.oldImageOrdinal;
    if(!keys(r,[...fineKeys,'oldImageOrdinal','oldImageSourceSHA'])||!int(i)||i<0||i>=oldImage.lines.length||unreadableImageOrdinals.includes(i)||typeof oldImage.lines[i]!=='string'||sha(oldImage.lines[i])!==r.oldImageSourceSHA||oldImage.unresolved?.[i]!==true)return null;
    unreadableImageOrdinals.push(i);
   }else return null;
   fineOwners.add(r.xref);unreadableFinePrint.push(r);
  }
  if(fine.length&&oldImage.unresolved?.some((v,i)=>v===true&&!unreadableImageOrdinals.includes(i)))return null;
  return {projection,concealedOrdinals,unreadableImageOrdinals,unreadableFinePrint};
 }catch{return null;}
}
