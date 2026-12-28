import {createNativeSourceRasterCache} from './pdf-native-source-raster-cache.mjs';
import {stageFractionalNativePreview} from './pdf-native-fractional-crop.mjs';
import {prepareNativeCjkOpaqueForeground} from './pdf-native-chinese-carrier.mjs';
import {beginOpaqueNativePaperWitness,stageGuardedOpaqueVisible} from './pdf-native-opaque-paper.mjs';
import {deriveBrowserNativeRow} from './pdf-native-browser-transcript.mjs';
import {openNativePageSource,writeNativeStageOmission} from './pdf-native-reopen-bridge.mjs';
import {stageNativeInkGroupWithPdfJs,releaseNativeFractionalReferences} from './pdf-native-group-stage.mjs';
import {reviewNativeCjkCandidate} from './pdf-native-final-review.mjs';
import {rereadNativeOmission,rereadNativeFinal,reopenFinalPagePlanes} from './pdf-native-browser-readback.mjs';

const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');

// Build one immutable reviewed result or no-op. No cached canonical PDFs,
// externally supplied content, caller-provided proofs or protected writes.
export async function produceLocalNativeReplacement({source,sourceSha,plan,allPageUnits,open,createCanvas,OPS,opaquePaperReview=false,signal,onMemory,fractionalPreview=false,onFractional,fractionalOriginalWitness,onPhase,ownershipChild}={}){
 if(signal?.aborted||!(source instanceof Uint8Array)||source.length<14||source.length>8*1024*1024)return null;
 const sealed=source.slice();
 let intent,units,sourceCache,omission;try{intent=structuredClone(plan);units=structuredClone(allPageUnits);}catch{return null;}
 const note=phase=>{try{onPhase?.(phase);}catch{/* Phase observation cannot affect acceptance. */}};
 try{
  const native=await deriveBrowserNativeRow({source:sealed,sourceSha,plan:intent,allPageUnits:units,open,createCanvas,OPS,onPhase:note,signal});
  if(!native||signal?.aborted)return null;
  note('source-bound');
  const {proof,underline}=native;
  const profile={sourceSha,pageNumber:intent.pageNumber,streamRef:proof.streamRef,
   receipt:{...proof.receipt,underline:underline.underline},native:proof.native,graphics:proof.graphics,
   nearby:proof.nearby,nativeUnderline:underline.nativeUnderline};
  const {pageNumber,pageCount,localized,placement,segments,scope,source:originalText}=intent;
  const prepared=opaquePaperReview===true?await prepareNativeCjkOpaqueForeground({box:scope,localized,placement,segments,createCanvas}):null;
  const paperWitness=prepared?beginOpaqueNativePaperWitness({foreground:prepared.foreground,profile}):null;
  if(opaquePaperReview===true&&!paperWitness)return null;
  sourceCache=createNativeSourceRasterCache({sourceSha,pageNumber,open,createCanvas,signal});
  omission=await stageNativeInkGroupWithPdfJs({source:sealed,profile,open,createCanvas,signal,onMemory,paperWitness,sourceCache,ownershipChild,onPhase:note,keepFractionalReferences:Boolean(fractionalOriginalWitness&&signal),readers:{
   async inspectOriginal({pdfBytes,pageNumber}){
    const original=await openNativePageSource(pdfBytes,pageNumber);
    return original?{sourceSha:original.sourceSha,pageNumber,streamRef:original.streamRef,decodedBytes:original.decodedBytes}:null;
   },
   writeIsolated:({pdfBytes,replacement,decodedSha})=>writeNativeStageOmission({source:pdfBytes,profile,replacement,decodedSha}),
   async inspectDraft({pdfBytes,pageNumber,streamRef}){
    const draft=await openNativePageSource(pdfBytes,pageNumber);
    if(!draft)return null;
    const seen=await rereadNativeOmission({sourcePdf:sealed,draftPdf:pdfBytes,plan:intent,open,createCanvas,signal});
    return seen?{...seen,sourceSha,pageNumber,streamRef,draftSha:draft.sourceSha,decodedSha:draft.decodedSha}:null;
   }
  }});
  if(!omission||signal?.aborted)return null;
  note('omission-proved');
  let prepainted,paper;
  if(paperWitness){
   paper=await paperWitness.finish(omission);
   prepainted=paper&&await stageGuardedOpaqueVisible({receipt:paper,placement:prepared.placement,measure:prepared.measure});
   if(!prepainted||signal?.aborted)return null;
  }
  const review=await reviewNativeCjkCandidate({source:sealed,omission,profile:{
   sourceSha,intermediateSha:omission.binding.draftSha,groupSha:omission.binding.groupSha,
   pageNumber,pageCount,localized,originalText,box:scope},underline:underline.underline.bounds,
   placement,segments,createCanvas,prepainted,readers:{
    async inspect({sourcePdf,pdfBytes,binding}){
     note('candidate-composed');
     if(await sha(pdfBytes)!==binding.finalSha||await sha(sourcePdf)!==binding.sourceSha)return null;
     const seen=await rereadNativeFinal({sourcePdf,draftPdf:pdfBytes,plan:intent,open,createCanvas,signal});
     return seen?{...binding,...seen}:null;
    },
    onVerifiedReadback:()=>note('final-readback-proved'),
    onVerifiedScale:scale=>note('final-verified-scale-'+String(scale).replace('.','-')),
    planes:args=>reopenFinalPagePlanes({...args,open,createCanvas,signal,sourceCache,timing:typeof onMemory==='function',onMemory:r=>{if(r.borrowedSourceBaseline)note('final-source-cache-scale-'+String(r.scale).replace('.','-'));onMemory?.({phase:'final',...r});}}),
   }});
  if(!review||signal?.aborted)return null;
  note('scales-proved');
  if(fractionalPreview){
   if(!paper||typeof onFractional!=='function')return null;
   const edge=await stageFractionalNativePreview({source:sealed,profile,omission,plan:intent,paper,review,open,createCanvas,signal,fractionalOriginalWitness,onPhase:note});
   if(!edge||signal?.aborted)return null;
   onFractional(edge);
  }
  return review;
 }catch{return null;}finally{if(omission)await releaseNativeFractionalReferences(omission);sourceCache?.close();}
}
