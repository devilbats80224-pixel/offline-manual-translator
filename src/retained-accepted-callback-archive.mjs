import {readRecoveredReviewedPreviewPage} from './recovered-reviewed-preview.mjs';
import {readReviewedAcceptedCallbackBatchPage} from './retained-accepted-callback-batch.mjs';
import {projectRequiredChamberTerminology} from './required-chamber-terminology.mjs';
// Exact installed actual completed ordinary callback evidence only. Preserve
// historical body/image receipts and true search extents; no native authority.
import proofs from './public-accepted-callback-archive-proof.json' with {type:'json'};
import approvedAssociations from './reviewed-accepted-page-associations.json' with {type:'json'};
import currentPhotos from './current-photo-source-reading-a1.json' with {type:'json'};
import additionalPhotos from './current-photo-source-reading-a1-second.json' with {type:'json'};
import nativeDuplicateSource from './foamtec-09-original-graphic-source-evidence.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {currentRequiredReadingEquivalent} from './ordinary-visual-completion.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),pins=new Map([
 ['0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a','69b0b28891d63b780b3a9d005ec1079274d44752db3f30563bf4cf254e643a92'],
 ['7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451','8b3ccbf733d8956272ad532df46e14ed7e77de1d6fc15377e2b48f6c2ac72613'],
 ['2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8','e7ef452083f7832a842f9c0a51a029ec83499bff7544187d3e8e8274cfbadb4c']
]);
const authority=p=>p.sourceOnly===true&&p.automaticStore===false&&p.paintAuthority===false&&p.saveAuthority===false;
// Independently verified historical callback records, retained without another
// translation or repaint. The exact terminal/provisional review receipt, raw
// source identity and current target rows remain bound to the saved PNGs.
const historicalCapturePins=new Set(["24402d83d09599f358102472a593b931f3681fa5733d30de94e797bcd6ae386e","8993f1476f08d66ad829a3d61a1d9ca177fa41aaa6781c468afc920953590e4a","2ccc3cf1fef2f41cc4556f004538cfc177109e3c513b91d4cf58a8cb2393deaa","86466a654d5dd1cb506991fdd43fc09c9d5fa233232a004ff5bf67dd7326f69a","a5188df3d2b057d0f2bafbcbff21fa7f5b0d3b500a1b6e9c4ecdf12548a51482","07b709509cc51772a89d1c97531ab0295ca848d341aa489dcf4823546b69ff3f","e5f2e81112abc8ff59a52acf7e0165e2219aeb887dfa2e14777d537ba8a1c939","1d347863607aca669b4977d3cfdc0f52364ae9a6a406ad25c909336c82429cc0","255e3d124bceac4a185d98e482d581d63d8a049901e89c6b41765f1efb7ee17c","6420c8a8a808c386e85e207f6a12272ff25b6208156a285aa66bd9658371cefd","fb9e6326ad4ca5d153b6a31791fe0a31cbfdfdb820574e56786561a13167c1eb","cfe15f859b9f4b5e6af1cbe8810ffcc2656dbca5612323eae8145e26ac118825","33f62f4630a30d614c5adbcca11fff083e4d7208306720c917a693e50fe94797","86b8dfd572a417dabd3262cea71fe917e6231018c97f6dfbc2df4021caf9d763","451cf70389275d91ac9e1d0d5523f2f68b75bf17c29be3c1c7a0ac5ef82f9a7a","915828b079a149de17e7c2f92d461fa66ff46cfd045e59149dc93ff0ab51474e","83fc83faea20a7485eb5f50adaa1f2291369f23a6ee2fa6f71ed17a1bb7d153a","23b29b0264c25f25d950b181d9dc3e1a083293c54670b93e9c48c4393d4cac86","5f55ab9fe71ab2c75fa412e8594179eb1bff337286b67344a9562c67e40c320e","ed5317bbe15a9094b95415e924a820d6cf50565435c9010d1ead79cb64ca0b27","8a1db0adc40e5c16c54c44b27cc3f95ad53ed8539d9ffd1171439bf347687767"]);
const historicalCaptureRecords=proofs.filter(r=>r.schema==='reviewed-existing-complete-preview-v1'&&historicalCapturePins.has(h(r)));
const historicalApprovedTargets=new Set(approvedAssociations.pairs.flatMap(a=>a.origins.filter(o=>o.kind==='body'||o.kind==='body-group').map(o=>o.edition+':'+o.page+':'+a.sourceSHA+':'+a.targetSHA)));
function readHistoricalCapturePage(pack,page){
 const q=historicalCaptureRecords.find(r=>r.edition===pack?.rawSHA&&r.page===page),native=pack?.nativeSkeleton?.[page-1],old=pack?.body?.[page-1],oldImage=pack?.images?.[page-1];
 if(!q||!native||!old||!oldImage||!authority(q)||pack.paintAuthority!==false||pack.automaticStore!==false||pack.rawBytes!==q.rawBytes||pack.pages!==q.documentPageCount||pack.captureSHA!==q.sourceCaptureSHA||pack.nativeSkeletonSHA!==q.nativeSkeletonSHA||h(native)!==q.nativePageSHA||h(old)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||!same(native.view.viewBox,q.geometry.viewBox)||native.view.rotation!==q.geometry.rotation||native.view.userUnit!==q.geometry.userUnit||!same(native.units.map(u=>u.orig),q.body.lines)||!same(native.units.map(u=>u.text),q.body.lines))return null;
 const r=q.independentReview,checks=['receipt','terminal','edition','geometry','body','images','layout','original','translated','noProvider'];
 if(!r||h(r)!==q.independentReviewSHA||![q.actualCaptureSHA,q.actualCaptureRecipe,q.independentReviewFileSHA,q.basePackageSHA,q.beforeSHA,q.afterSHA].every(hex))return null;
 if(q.custodyKind==='independent-current-complete-callback'){
  if(q.priorCaptureSchema!=='canonical-local-visual-page-capture-v1'||q.priorAccepted!==true||r.page!==page)return null;
  // Both immutable review formats explicitly accepted their real mounted
  // source/target, source owners and complete body search coverage.
  if(r.independentVisualReview){
   const v=r.independentVisualReview;if(r.accepted!==true||r.sourceSHA256!==q.edition||r.packageSHA256!==q.basePackageSHA||r.auditSHA256!==q.actualCaptureSHA||r.beforeSHA256!==q.beforeSHA||r.afterSHA256!==q.afterSHA||v.completeBody!==true||v.sourceMatch!==true||v.sourceSearchCovered!==q.sourceMemberCount||v.sourcePhotoOwners!==q.image.imageReview.images||v.imageReviewHeld!==false||v.notNativeSaveVerification!==true)return null;
  }else if(r.schema!=='independent-current-page-source-and-output-review-v1'||r.independentlyAccepted!==true||r.edition!==q.edition||r.packageSHA!==q.basePackageSHA||r.auditSHA!==q.actualCaptureSHA||r.beforeSHA!==q.beforeSHA||r.afterSHA!==q.afterSHA||r.bodySearchCovered!==q.sourceMemberCount||r.allSourceImageAndBodyReadingHolds!==0||r.actualProductTerminal!=='complete-publisher-persisted'||r.formalProductComplete!==false)return null;
 }else{
  if(r.status!=='historical-complete-archive-verified-reusable'||r.edition!==q.edition||r.page!==page||r.captureSHA!==q.actualCaptureSHA||r.before!==q.beforeSHA||r.after!==q.afterSHA||r.sourcePhotoProof!=='current-source-bound-photo-review'||r.bodyCount!==q.sourceMemberCount||!same(Object.keys(r.checks),checks)||checks.some(k=>r.checks[k]!==true)||r.flags.length)return null;
  if(q.custodyKind==='actual-current-product-capture'?(q.priorCaptureSchema!=='canonical-local-visual-page-capture-v1'||q.priorAccepted!==true):q.custodyKind!=='existing-current-provisional-revalidated-without-repaint'||q.priorCaptureSchema!=='canonical-local-provisional-visual-checkpoint-v1'||q.priorAccepted!==false)return null;
 }
 const b=q.body,i=q.image,ir=i.imageReview,seen=new Set();
 if(!Number.isSafeInteger(q.width)||!Number.isSafeInteger(q.height)||q.width<1||q.height<1||q.sourceMemberCount!==b.lines.length||b.result.length!==b.lines.length||b.unresolved.length!==b.lines.length||b.unresolved.some(Boolean)||q.rows.length!==b.lines.length||q.photoOnly!==true||q.graphics.length||ir.images!==oldImage.imageReview.images||ir.labels!==0||ir.uncertain!==0||ir.untranslated!==0||(ir.unplaced??0)!==0||i.unresolved.some(Boolean)||!(ir.graphicSourceUnknown===0||ir.graphicSourceUnknown===undefined&&same(i,oldImage)))return null;
 for(const row of q.rows){const n=row.rowId,source=b.lines[n],target=b.result[n];if(!Number.isSafeInteger(n)||n<0||n>=b.lines.length||seen.has(n)||!same(row.memberOrdinals,[n])||row.source!==source||row.translation!==target||!target.trim()||!row.boxes.length||row.boxes.some(v=>v.length!==4||!v.every(Number.isFinite)||v[0]<0||v[1]<0||v[2]>q.width||v[3]>q.height||v[2]<=v[0]||v[3]<=v[1]))return null;
 if(target!==old.result[n]&&!historicalApprovedTargets.has(pack.rawSHA+':'+page+':'+sha(source)+':'+sha(target)))return null;
 if(source!==target&&(!currentRequiredReadingEquivalent(source,target,projectRequiredTerminology(source,target,null,{retainHeldReading:true}))||!conditionScreen(source,target)||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length))return null;seen.add(n);}
 if(seen.size!==b.lines.length)return null;
 return {body:structuredClone(b),images:structuredClone(i),rows:structuredClone(q.rows),proofSHA:h(q),record:structuredClone(q),basePackageSHA:q.basePackageSHA,concealedOrdinals:[],unreadableImageOrdinals:[]};
}
export function readRetainedAcceptedCallbackPage(pack,page){
 try{
  const recovered=readRecoveredReviewedPreviewPage(pack,page);if(recovered)return recovered;
  const batch=readReviewedAcceptedCallbackBatchPage(pack,page);if(batch)return batch;
  const historical=readHistoricalCapturePage(pack,page);if(historical)return historical;
  const p=proofs.find(q=>q.schema==='exact-accepted-callback-source-derived-v1'&&q.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page),old=pack?.body?.[page-1],im=pack?.images?.[page-1],native=pack?.nativeSkeleton?.[page-1];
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
