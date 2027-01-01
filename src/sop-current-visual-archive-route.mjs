import {readVerifiedInstalledVisualArchive,readCurrentSourceDerivedArchiveWorkspace,currentSourceDerivedWorkspaceImageOwner,readCurrentSourceArchiveOrigin} from './reviewed-results-pack.mjs';
import {exactPublicTechnicalImageClaim} from './public-technical-image.mjs';
import {hasReviewedNativeOcrPage} from './reviewed-native-ocr-reading.mjs';
import {isCapturedVisualDraftFrame} from './pdf-preview-scope.mjs';
import {dualBomEdition} from './public-dual-bom-descriptor.mjs';
import {fo17CompactEdition} from './public-fo17-compact-descriptor.mjs';
import {pairedReservationNativeEdition} from './pdf-contextual-emphasis.mjs';
import atomicCatalogue from './public-reconstructed-body-catalog.json' with {type:'json'};

// Exact source-defined dual-cell/compact-tail, paired font emphasis and
// atomic UI primary contracts require their existing strict native path.
// Exclusion grants neither native proof nor paint/Save authority.
const atomicPrimaryEditions=new Set(atomicCatalogue.filter(g=>['reticle-unload-ui-pair-v1','reticle-unload-ui-whole-v1'].includes(g.semanticRole)&&g.primaryGroups?.some(r=>r.rows?.length>=2)).map(g=>g.edition));
const strictNativeSource=edition=>edition===dualBomEdition||edition===fo17CompactEdition||edition===pairedReservationNativeEdition||atomicPrimaryEditions.has(edition);

// Admission to the separate non-native visual archive route of the existing
// authenticated full-document SOP viewer. This is not native placement or
// permission to publish arbitrary/edited source, and never admits owner
// sessions, synthetic input, or native label/step/image source-only intents.
export function eligibleFullSopVisualArchive({job,prior,authenticated,defaults,ownerSession=false,page}={}){
 return authenticated===true&&defaults===true&&!ownerSession&&eligibleCurrentInstalledVisualArchive({job,prior,page});
}
// Source contract for an immutable current installed visual archive shared
// by both entries. This is deliberately separate from SOP authentication.
export function eligibleCurrentInstalledVisualArchive({job,prior,page}={}){
 try{
  const sections=job?.doc?.sections,body=job?.sections,images=job?.imageSections;
  if(strictNativeSource(job?.doc?.fileDigest)||!prior||job.bundledDraftPrior!==prior||job.bundledDraftRevision!==prior.revision||job.reviewedPackCheck!=='draft'||job.reviewedAtlas||job.repairs?.length||job.sessionContextualEntries?.length||!Array.isArray(sections)||!sections.length||sections.length!==body?.length||sections.length!==images?.length||sections.length!==prior.body?.length||sections.length!==prior.images?.length||!Array.isArray(prior.completedFramePages))return false;
  const protectedRow=(r,i)=>r?.nativeLabelReadings?.length||r?.nativeStepReadings?.length||r?.publicImageSourceReadings?.length||!prior.completedFramePages.includes(i+1);
  if(page!==undefined){
   if(!Number.isSafeInteger(page)||page<1||page>sections.length||!readCurrentSourceArchiveOrigin(prior,job.doc.fileDigest,job.file?.size)||job.publicTechnicalImagePending!==undefined&&(!(job.publicTechnicalImagePending instanceof Set)||job.publicTechnicalImagePending.has(page)))return false;
   return ![body,images,prior.body,prior.images].some(rs=>protectedRow(rs[page-1],page-1));
  }
  return prior.completedFramePages.length===sections.length&&![body,images,prior.body,prior.images].some(rs=>rs.some(protectedRow));
 }catch{return false;}
}
// All current privately issued frame objects must survive the same live
// source/body/figure generation. No archived-looking clone, partial page,
// absent sibling or strict native owner can bypass hydration or placement.
export function currentCompleteInstalledArchiveFrames({job,queue,prior,current}={}){
 try{
  const doc=job?.doc;
  if(typeof current!=='function'||!current()||queue?.doc!==doc||queue.generation?.current()!==true||!eligibleCurrentInstalledVisualArchive({job,prior}))return null;
  if(!readCurrentSourceArchiveOrigin(prior,doc.fileDigest,job.file?.size))return null;
  const frames=doc.sections.map(({p})=>queue.complete.has(p)&&queue.strictPreviewPages?.get(p)!==true?queue.frames.get(p):null);
  return frames.length===doc.sections.length&&frames.every((f,i)=>currentFullSopVisualArchiveFrame(f,{job,page:i+1}))&&current()&&queue.generation.current()?Object.freeze(frames):null;
 }catch{return null;}
}
// An unrelated current native source variant (e.g. newly joined caption)
// requires its own fresh rendering, not repeated rendering of independent
// completed pages. This admits only a potential exact page restore. The
// actual archive page reader independently authenticates source/target and
// local override/graphic evidence before publishing anything.
export function canPrepareAuthenticatedFullSopArchivePage({job,prior,page,authenticated,defaults,ownerSession=false,current}={}){
 try{
  const doc=job?.doc,sections=doc?.sections;
  if(authenticated!==true||defaults!==true||ownerSession||strictNativeSource(doc?.fileDigest)||current?.()!==true||!prior||job.error||job.reviewedAtlas||job.repairs?.length||job.sessionContextualEntries?.length||job.sections?.length||job.imageSections?.length||doc.scannedPages?.length||!Array.isArray(sections)||!Number.isSafeInteger(page)||page<1||page>sections.length||sections.length!==prior.body?.length||sections.length!==prior.images?.length||!prior.completedFramePages?.includes(page)||!readCurrentSourceArchiveOrigin(prior,doc.fileDigest,job.file?.size))return false;
  if(job.publicTechnicalImagePending!==undefined&&(!(job.publicTechnicalImagePending instanceof Set)||job.publicTechnicalImagePending.has(page)))return false;
  return ![prior.body[page-1],prior.images[page-1]].some(r=>r?.nativeLabelReadings?.length||r?.nativeStepReadings?.length||r?.publicImageSourceReadings?.length);
 }catch{return false;}
}
// Before any per-unit historical/seed selection, an authenticated whole-SOP
// reading can use the exact complete current approved visual archive, but
// only with all live source sections and unchanged local scope. The source
// archive supplies reading, not native placement. Never partially select
// this route or bypass a genuine pending native/unknown image source.
export function prepareAuthenticatedFullSopArchiveReading({job,prior,authenticated,defaults,ownerSession=false,overrides,blocked,current}={}){
 try{
  const doc=job?.doc,sections=doc?.sections;
  if(authenticated!==true||defaults!==true||ownerSession||strictNativeSource(doc?.fileDigest)||typeof current!=='function'||current()!==true||typeof blocked!=='function'||!doc||!prior||job.error||job.reviewedAtlas||job.repairs?.length||job.sessionContextualEntries?.length||job.sections?.length||job.imageSections?.length||doc.scannedPages?.length||!Array.isArray(sections)||!sections.length||sections.length!==prior.body?.length||sections.length!==prior.images?.length||prior.completedFramePages?.length!==sections.length)return null;
  const protectedRow=(r,i)=>r?.nativeLabelReadings?.length||r?.nativeStepReadings?.length||r?.publicImageSourceReadings?.length||!prior.completedFramePages.includes(i+1);
  if([prior.body,prior.images].some(rs=>rs.some(protectedRow)))return null;
  // The prior itself must be the independently issued exact source archive.
  // All pages are checked, including stored target/source and local overrides.
  if(!readCurrentSourceArchiveOrigin(prior,doc.fileDigest,job.file?.size))return null;
  const receipt=readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:doc.fileDigest,sections,storedBody:prior.body,storedImages:prior.images,overrides,blocked,current});
  if(!receipt?.current())return null;
  const pending=job.publicTechnicalImagePending;
  if(pending!==undefined&&!(pending instanceof Set))return null;
  for(const page of pending??[]){
   if(!Number.isSafeInteger(page)||page<1||page>sections.length||hasReviewedNativeOcrPage(doc.fileDigest,page,sections[page-1].view?.rotation??0))return null;
   const claim=exactPublicTechnicalImageClaim(doc.fileDigest,page,sections[page-1].view?.rotation??0);
   if(!claim||!currentSourceDerivedWorkspaceImageOwner({workspace:receipt,prior,documentSHA:doc.fileDigest,sections,page,body:prior.body[page-1],image:prior.images[page-1],claim}))return null;
  }
  return receipt.current()&&current()===true?receipt:null;
 }catch{return null;}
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
