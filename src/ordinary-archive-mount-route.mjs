import {readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';

// Selecting a tab/page in the ordinary visual comparison is not native
// export intent. Only the privately issued current exact archive may bypass
// redundant strict-native preview probing. A fabricated flag, stale proof,
// changed body/image, or replaced pixels cannot authorize a retained mount.
export function resolveOrdinaryArchiveMountRoute({frame,page,body,image,explicitSelection=false,nativeProofRequested=false}={}){
 try{
  if(!frame||frame.page!==page||frame.current?.()!==true)return 'stale';
  if(nativeProofRequested)return 'strict-native-probe';
  const receipt=frame.archiveReceipt;
  if(receipt&&receipt.page===page&&frame.png===receipt.after&&frame.originalPNG===receipt.before&&
   frame.pngSHA===receipt.afterSHA&&frame.originalPNGSHA===receipt.beforeSHA&&frame.canvasWidth===receipt.width&&frame.canvasHeight===receipt.height&&
   frame.rows===receipt.rows&&frame.layout===receipt.layout&&frame.overflow===receipt.overflow&&
   readVerifiedInstalledVisualArchive(receipt,{page,body,image})?.current())return 'source-derived-archive';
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
