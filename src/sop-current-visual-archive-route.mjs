import {readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';
import {isCapturedVisualDraftFrame} from './pdf-preview-scope.mjs';

// Admission to the separate non-native visual archive route of the existing
// authenticated full-document SOP viewer. This is not native placement or
// permission to publish arbitrary/edited source, and never admits owner
// sessions, synthetic input, or native label/step/image source-only intents.
export function eligibleFullSopVisualArchive({job,prior,authenticated,defaults,ownerSession=false,page}={}){
 try{
  const sections=job?.doc?.sections,body=job?.sections,images=job?.imageSections;
  if(authenticated!==true||defaults!==true||ownerSession||!prior||job.bundledDraftPrior!==prior||job.bundledDraftRevision!==prior.revision||job.reviewedPackCheck!=='draft'||job.reviewedAtlas||job.repairs?.length||job.sessionContextualEntries?.length||!Array.isArray(sections)||!sections.length||sections.length!==body?.length||sections.length!==images?.length||sections.length!==prior.body?.length||sections.length!==prior.images?.length||prior.completedFramePages?.length!==sections.length)return false;
  if(page!==undefined&&(!Number.isSafeInteger(page)||page<1||page>sections.length))return false;
  const protectedRow=(r,i)=>r?.nativeLabelReadings?.length||r?.nativeStepReadings?.length||r?.publicImageSourceReadings?.length||!prior.completedFramePages.includes(i+1);
  return ![body,images,prior.body,prior.images].some(rs=>rs.some(protectedRow));
 }catch{return false;}
}
// The same exact original/target bytes and independently searchable current
// owner receipt are mandatory. The private installed frame cannot be replaced
// with an equivalent-looking ordinary render, a clone or a caller assertion.
export function currentFullSopVisualArchiveFrame(frame,{job,page}={}){
 try{
  if(!isCapturedVisualDraftFrame(frame)||frame?.page!==page||frame.sourceOnly!==true||frame.saveVerified!==false||frame.current?.()!==true||frame.reusedArchive!==true||!frame.archiveReceipt)return false;
  const receipt=frame.archiveReceipt;
  return receipt.edition===job.doc.fileDigest&&receipt.rawBytes===job.file.size&&receipt.recipe===job.bundledDraftRevision&&receipt.sourceOnly===true&&receipt.paintAuthority===false&&receipt.saveAuthority===false&&receipt.saveVerified===false&&
   frame.png===receipt.after&&frame.originalPNG===receipt.before&&frame.pngSHA===receipt.afterSHA&&frame.originalPNGSHA===receipt.beforeSHA&&Array.isArray(receipt.rows)&&frame.rows===receipt.rows&&readVerifiedInstalledVisualArchive(receipt,{page,body:job.sections[page-1],image:job.imageSections[page-1]})?.current()===true;
 }catch{return false;}
}
