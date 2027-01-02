import {readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';
import {isCapturedVisualDraftFrame} from './pdf-preview-scope.mjs';
import {eligibleCurrentMountedVisualDraftReading} from './current-mounted-visual-draft-save.mjs';

// Selecting a tab/page in the ordinary visual comparison is not native
// export intent. Only the privately issued current exact archive may bypass
// redundant strict-native preview probing. A fabricated flag, stale proof,
// changed body/image, or replaced pixels cannot authorize a retained mount.
export function resolveOrdinaryArchiveMountRoute({frame,page,body,image,section,edition,evidence,explicitSelection=false,nativeProofRequested=false,protectedSource=false}={}){
 try{
  if(!frame||frame.page!==page||frame.current?.()!==true)return 'stale';
  if(nativeProofRequested)return 'strict-native-probe';
  const receipt=frame.archiveReceipt;
  if(receipt&&receipt.page===page&&frame.png===receipt.after&&frame.originalPNG===receipt.before&&
   frame.pngSHA===receipt.afterSHA&&frame.originalPNGSHA===receipt.beforeSHA&&frame.canvasWidth===receipt.width&&frame.canvasHeight===receipt.height&&
   frame.rows===receipt.rows&&frame.layout===receipt.layout&&frame.overflow===receipt.overflow&&
   readVerifiedInstalledVisualArchive(receipt,{page,body,image})?.current())return 'source-derived-archive';
  // A background-produced current physical frame has the same ordinary
  // visual authority when its exact current readings and placements are
  // independently complete. A native source intent alone is not a
  // different or better Preview; native Save remains separately guarded.
  if(!protectedSource&&isCapturedVisualDraftFrame(frame)&&eligibleCurrentMountedVisualDraftReading({frame,page,body,image,section,edition,evidence}))return 'source-derived-captured';
  return explicitSelection?'strict-native-probe':'ordinary-cached';
 }catch{return 'stale';}
}

// A lazy PDF source extraction replaces its native section object. A frame
// already authenticated against the exact current lazy source must therefore
// be selected before an unrelated native geometry preparation can revoke it.
// This does not grant native proof or permit a stale/partial frame to mount.
export function canMountCompletedArchiveBeforeNativeHydration({queue,page,body,image,current}={}){
 try{
  if(current?.()!==true||queue?.generation?.current()!==true||queue.complete?.has(page)!==true)return false;
  return resolveOrdinaryArchiveMountRoute({frame:queue.frames?.get(page),page,body,image,explicitSelection:false})==='source-derived-archive';
 }catch{return false;}
}

// No drain or native hydration for an already complete ordinary captured
// reading, even if the raw native ledger intentionally remains unresolved.
// The actual current queue, frame brand, source and all placement evidence
// are rechecked by the same route before the mounted canvases are issued.
export function canMountCurrentCapturedOrdinaryBeforeNativeHydration({queue,page,body,image,section,edition,current,protectedSource=false}={}){
 try{
  if(current?.()!==true||queue?.generation?.current()!==true||queue.attempted?.has(page)!==true)return false;
  return resolveOrdinaryArchiveMountRoute({frame:queue.frames?.get(page),page,body,image,section,edition,evidence:queue.pageEvidence?.get(page),protectedSource})==='source-derived-captured';
 }catch{return false;}
}

// A completed freshly captured page can be presented as soon as its exact
// current source-owned frame has completed. This is the existing visual
// presentation only, not native output or Save permission. Prefer the
// selected plan's first page if ready; otherwise use the first completed
// actual frame without waiting for unrelated held pages.
export function readCompletedOrdinaryAutoMount({job,queue,preferred,allowFresh=false,includes=()=>true,current=()=>false}={}){
 try{
  if(allowFresh!==true||!job?.doc||queue?.doc!==job.doc||queue.generation?.current()!==true||current()!==true)return null;
  const doc=job.doc,edition=doc.fileDigest;
  for(const page of new Set([preferred,...queue.complete])){
   if(!Number.isSafeInteger(page)||page<1||doc.sections[page-1]?.p!==page||includes(page)!==true||!queue.complete.has(page))continue;
   const frame=queue.frames.get(page),evidence=queue.pageEvidence.get(page),section=doc.sections[page-1],body=job.sections[page-1],image=job.imageSections[page-1];
   if(!isCapturedVisualDraftFrame(frame)||frame.reusedArchive===true||frame.page!==page||frame.sourceSHA!==edition||frame.sourceOnly!==true||frame.saveVerified!==false||frame.partial===true||frame.current()!==true||!body||!evidence||evidence.page!==page||evidence.rendered!==true||evidence.partial===true||evidence.pngSHA!==frame.pngSHA||evidence.originalPNGSHA!==frame.originalPNGSHA||evidence.imageReviewHeld!==false||!Array.isArray(evidence.holds)||evidence.holds.length)continue;
   let valid=true;const live=()=>{try{return valid=valid&&current()===true&&job.doc===doc&&doc.sections[page-1]===section&&job.sections[page-1]===body&&job.imageSections[page-1]===image&&queue.doc===doc&&queue.generation.current()===true&&queue.complete.has(page)&&queue.frames.get(page)===frame&&queue.pageEvidence.get(page)===evidence&&frame.current()===true&&includes(page)===true;}catch{return valid=false;}};
   if(live())return Object.freeze({page,frame,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  }
 }catch{}
 return null;
}
