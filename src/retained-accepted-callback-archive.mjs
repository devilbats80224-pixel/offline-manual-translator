import {readRecoveredReviewedPreviewPage} from './recovered-reviewed-preview.mjs';
import {readReviewedAcceptedCallbackBatchPage} from './retained-accepted-callback-batch.mjs';
import {projectRequiredChamberTerminology} from './required-chamber-terminology.mjs';
// Exact installed actual completed ordinary callback evidence only. Preserve
// historical body/image receipts and true search extents; no native authority.
import proofs from './public-accepted-callback-archive-proof.json' with {type:'json'};
import currentPhotos from './current-photo-source-reading-a1.json' with {type:'json'};
import additionalPhotos from './current-photo-source-reading-a1-second.json' with {type:'json'};
import nativeDuplicateSource from './foamtec-09-original-graphic-source-evidence.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),pins=new Map([
 ['0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a','69b0b28891d63b780b3a9d005ec1079274d44752db3f30563bf4cf254e643a92'],
 ['7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451','8b3ccbf733d8956272ad532df46e14ed7e77de1d6fc15377e2b48f6c2ac72613'],
 ['2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8','e7ef452083f7832a842f9c0a51a029ec83499bff7544187d3e8e8274cfbadb4c']
]);
const authority=p=>p.sourceOnly===true&&p.automaticStore===false&&p.paintAuthority===false&&p.saveAuthority===false;
export function readRetainedAcceptedCallbackPage(pack,page){
 try{
  const recovered=readRecoveredReviewedPreviewPage(pack,page);if(recovered)return recovered;
  const batch=readReviewedAcceptedCallbackBatchPage(pack,page);if(batch)return batch;
  const p=proofs.find(q=>q.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page),old=pack?.body?.[page-1],im=pack?.images?.[page-1],native=pack?.nativeSkeleton?.[page-1];
  if(!q||p.schema!=='exact-accepted-callback-source-derived-v1'||pins.get(p.edition)!==h(p)||!authority(p)||!authority(q)||!matchesRetainedArchiveRecipe(pack,p)||pack.rawBytes!==p.rawBytes||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.documentPageCount||pack.paintAuthority!==false||pack.automaticStore!==false||h(old)!==q.oldBodySHA||h(im)!==q.oldImageSHA||!native||!same(native.view.viewBox,q.geometry.viewBox)||native.view.rotation!==q.geometry.rotation||native.view.userUnit!==q.geometry.userUnit||q.sourceMemberCount!==old.lines.length||native.units.length!==old.lines.length||native.units.some((u,i)=>u.orig!==old.lines[i]||u.text!==old.lines[i])||!same(q.body.lines,old.lines)||!Array.isArray(q.body.result)||q.body.result.length!==old.result.length||q.body.unresolved?.length!==old.lines.length||q.body.unresolved.some(Boolean)||q.protectedDelta!==0||q.exteriorDelta!==0||!Number.isSafeInteger(q.actualChangedPixels)||q.actualChangedPixels<=0||q.photoOnly!==true||![q.beforeSHA,q.afterSHA,q.actualCaptureSHA,q.actualCaptureRecipe,q.receiptSHA,q.basePackageSHA].every(hex)||!Number.isSafeInteger(q.width)||!Number.isSafeInteger(q.height)||q.width*q.height>12e6)return null;
  const local=q.localCorrection;
  if(local){
   const l=local.proof,i=l?.rowId;
   if(local.kind!=='local-corrected-current-projection'||local.productMountedAfterCorrection!==false||!hex(local.proofSHA)||l?.schema!=='retained-local-target-glyph-deletion-v1'||l.scope!=='one-existing-complete-row-correction-only'||l.edition!==p.edition||l.page!==page||!Number.isSafeInteger(i)||i<0||i>=old.lines.length||l.sourceSHA!==sha(old.lines[i])||l.oldCaptureSHA!==q.actualCaptureSHA||l.packageSHA!==q.basePackageSHA||l.oldBeforeSHA!==q.beforeSHA||l.newAfterSHA!==q.afterSHA||!hex(l.oldAfterSHA)||l.oldAfterSHA===q.afterSHA||l.oldTargetSHA!==sha(l.rowBefore?.translation)||l.currentTargetSHA!==sha(l.currentTarget)||l.rowBefore?.source!==old.lines[i]||l.rowCandidate?.source!==old.lines[i]||l.rowBefore?.rowId!==i||l.rowCandidate?.rowId!==i||!same(l.rowBefore.memberOrdinals,[i])||!same(l.rowCandidate.memberOrdinals,[i])||l.rowCandidate.translation!==l.currentTarget||projectRequiredChamberTerminology(old.lines[i],l.rowBefore.translation)!==l.currentTarget||q.body.result[i]!==l.currentTarget||q.body.result.some((v,j)=>j!==i&&v!==old.result[j])||l.outsideOwnerChangedPixels!==0||l.outsideLocalGlyphOperationChangedPixels!==0||l.neighborOwnerOverlap!==false||l.sourceOriginalUnchanged!==true||l.generatedGlyphs!==0||l.pageRenderCount!==0||l.changedPixels<=0||!authority(l)||l.localCapture!==true||l.visualDraftOnly!==true||!same(q.sourceSearchSupport.find(s=>s.rowId===i)?.boxes,l.rowCandidate.boxes))return null;
  }else if(!same(q.body.result,old.result))return null;
  const review=q.sourcePhotoKind==='current-photo-source-review'?[...currentPhotos.entries,...additionalPhotos.entries].find(e=>e.edition===p.edition&&e.page===page):q.sourcePhotoKind==='native-duplicate-source-review'&&im.imageReview.nativeDuplicate>0?nativeDuplicateSource.find(e=>e.page===page):null;
  if(!review||h(review)!==q.sourcePhotoReviewSHA||!Array.isArray(review.objects)||!Array.isArray(q.photos)||q.photos.length!==review.objects.length||q.photos.length!==im.imageReview.images||!same(q.image.lines,im.lines)||q.image.lines.length!==1||q.image.unresolved?.some(Boolean)||q.image.imageReview?.labels!==0||q.image.imageReview?.graphicSourceUnknown!==0||q.image.imageReview?.images!==im.imageReview.images||q.image.imageReview?.uncertain!==0||q.image.imageReview?.untranslated!==0||q.image.imageReview?.unplaced!==0)return null;
  if(q.sourcePhotoKind==='current-photo-source-review'&&(!authority(review)||review.semanticApproved!==false||review.sourceBytes!==p.rawBytes||review.pageCount!==p.documentPageCount||q.image.result[0]!=='已核對原照片可辨內容，保留原圖。')||q.sourcePhotoKind==='native-duplicate-source-review'&&(!same(q.image.result,im.result)||q.image.imageReview.nativeDuplicate!==im.imageReview.nativeDuplicate||im.imageReview.graphicSourceUnknown!==0))return null;
  const bounded=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=q.width&&b[3]<=q.height&&b[2]>b[0]&&b[3]>b[1],seen=new Set();
  for(const [i,o] of review.objects.entries()){const a=q.photos[i],source=o.box??o.topBasedPageRects?.[0];if(a.xref!==o.xref||a.assetSHA!==o.rgbaSHA||!same(a.sourceBox,source)||!bounded(a.interiorPixelBox)||a.changedPixels!==0||!hex(a.sourceCropRGBASHA)||a.sourceCropRGBASHA!==a.afterCropRGBASHA)return null;}
  for(const row of q.rows){
   const i=row.rowId,member=row.memberOrdinals,span=q.sourceSearchSupport.find(s=>s.rowId===i);
   if(!Number.isSafeInteger(i)||i<0||i>=old.lines.length||seen.has(i)||!same(member,[i])||row.source!==old.lines[i]||row.translation!==q.body.result[i]||!span||!Array.isArray(span.boxes)||!Array.isArray(span.witnesses)||span.boxes.length!==span.witnesses.length||!Array.isArray(row.boxes)||!row.boxes.length)return null;
   for(const [j,w] of span.witnesses.entries()){const b=span.boxes[j];if(!bounded(b)||!same(w.box,b)||![w.originalCropRGBASHA,w.afterCropRGBASHA].every(hex)||!Number.isSafeInteger(w.changedPixels)||!Number.isSafeInteger(w.inkPixels)||w.inkPixels<0||w.changedPixels<0||Math.max(w.inkPixels,w.changedPixels)>(b[2]-b[0])*(b[3]-b[1])||(w.changedPixels===0)!==(w.originalCropRGBASHA===w.afterCropRGBASHA)||row.source===row.translation&&w.changedPixels!==0)return null;}
   if(!same(row.boxes,span.witnesses.filter(w=>w.inkPixels>=8).map(w=>w.box))||row.source!==row.translation&&!span.witnesses.some(w=>w.inkPixels>=8&&w.changedPixels>0))return null;
   seen.add(i);
  }
  if(seen.size!==old.lines.length||q.sourceSearchSupport.length!==q.rows.length)return null;
  return {body:structuredClone(q.body),images:structuredClone(q.image),rows:q.rows,proofSHA:h(q),record:q,basePackageSHA:q.basePackageSHA,concealedOrdinals:[],unreadableImageOrdinals:[]};
 }catch{return null;}
}
