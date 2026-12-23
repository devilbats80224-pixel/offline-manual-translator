import {exactTransitiveProof} from './pdf-native-transitive-scale.mjs';
import {prepareNativeInkGroupForReview} from './pdf-native-row-span-pilot.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';
import {buildNativeOwnershipPlanes} from './pdf-native-reopen-bridge.mjs';
import {reopenPdfInkPlanes,provePdfInkScalePartition,releasePreparedNativeReferencePages} from './pdf-native-paint-oracle.mjs';

import {ownershipScales as scales,isNativeOwnershipChild,canPartitionOwnership,mergeNativeOwnershipProofs} from './pdf-native-ownership-parallel.mjs';
const sig=x=>/^[a-f0-9]{64}$/u.test(x??'');
const bytes=x=>x instanceof Uint8Array&&x.length>=14&&x.length<=32*1024*1024;
const pdf=x=>bytes(x)&&[37,80,68,70,45].every((v,i)=>x[i]===v);
const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
const retainedReferences=new WeakMap(),referenceDisposals=new WeakMap();
const shapeKey=x=>JSON.stringify(x);
// Only this producer may install a lease, after its five independent scales
// and native readback succeeded. It contains PDF reference bytes, never pixels.
function detachNativeFractionalReferences(omission){
 const lease=retainedReferences.get(omission);if(!lease)return null;
 retainedReferences.delete(omission);lease.signal.removeEventListener('abort',lease.release);return lease;
}
export async function releaseNativeFractionalReferences(omission){
 const lease=detachNativeFractionalReferences(omission);if(!lease)return referenceDisposals.get(omission);
 if(lease.prepared){const disposal=releasePreparedNativeReferencePages(lease.prepared);referenceDisposals.set(omission,disposal);await disposal;}
}
export async function takeNativeFractionalReferences(omission,{profile,binding,signal,open,createCanvas}={}){
 const lease=detachNativeFractionalReferences(omission);if(!lease)return null; // single use even on mismatch
 let handed=false;
 try{if(!signal||signal.aborted||signal!==lease.signal||open!==lease.open||createCanvas!==lease.createCanvas||
   shapeKey(profile)!==lease.profile||shapeKey(binding)!==lease.binding||shapeKey(omission.binding)!==lease.binding||
   await digest(omission.bytes)!==binding.draftSha||signal.aborted)return null;
  const {owned,retained}=lease.planes;
  if(await digest(owned)!==lease.ownedSha||await digest(retained)!==lease.retainedSha||signal.aborted)return null;
  handed=true;return {owned,retained,prepared:lease.prepared};
 }catch{return null;}finally{if(!handed&&lease.prepared)await releasePreparedNativeReferencePages(lease.prepared);}
}
const latin1=s=>Uint8Array.from(s,c=>c.charCodeAt(0));

function matches(binding,out){
 return out&&Object.keys(binding).every(key=>out[key]===binding[key]);
}

// Non-active local orchestration layer. Trusted adapters must open the exact
// original/draft themselves, read real stream/glyph state (not trust a manifest
// echo), and independently build trusted raster sources with the same grid.
// Returns reviewed bytes, not approval to export or UI activation.
export function stageVerifiedNativeInkGroup(input){return stageInkGroup(input);}
async function stageInkGroup({source,profile,adapters}={},parallel){
 if(!pdf(source)||!profile||!adapters||!globalThis.crypto?.subtle||
    ['inspectOriginal','writeIsolated','inspectDraft','readPlanes'].some(k=>typeof adapters[k]!=='function'))return null;
 const sealed=new Uint8Array(source);
 let intent;try{intent=structuredClone(profile);}catch{return null;}
 if(!sig(intent.sourceSha)||!Number.isSafeInteger(intent.pageNumber)||intent.pageNumber<1||intent.pageNumber>2048||
    !sig(intent.receipt?.sha256)||intent.receipt.streamRef!==intent.streamRef||
    !Array.isArray(intent.receipt.spans)||intent.receipt.spans.length<2||intent.receipt.spans.length>16)return null;
 try{
  const sourceSha=await digest(sealed);if(sourceSha!==intent.sourceSha)return null;
  const identity=Object.freeze({sourceSha,pageNumber:intent.pageNumber,streamRef:intent.streamRef});
  const raw=await adapters.inspectOriginal({pdfBytes:sealed.slice(),...identity});
  if(!matches(identity,raw)||!(raw.decodedBytes instanceof Uint8Array)||raw.decodedBytes.length>65536)return null;
  const decoded=new Uint8Array(raw.decodedBytes);
  if(await digest(decoded)!==intent.receipt.sha256)return null;
  const replacement=await prepareNativeInkGroupForReview({...intent,decodedBytes:decoded});
  if(typeof replacement!=='string')return null;
  const decodedSha=await digest(latin1(replacement));
  const out=await adapters.writeIsolated({pdfBytes:sealed.slice(),...identity,replacement,decodedSha});
  if(!pdf(out))return null;
  const draft=new Uint8Array(out),draftSha=await digest(draft);if(draftSha===sourceSha)return null;
  const groupSha=await digest(new TextEncoder().encode(JSON.stringify([intent.receipt.sourceRect,intent.receipt.spans,intent.receipt.underline])));
  const binding=Object.freeze({...identity,draftSha,decodedSha,groupSha,spans:intent.receipt.spans.length});
  const reopened=await adapters.inspectDraft({pdfBytes:draft.slice(),...identity});
  if(!matches({...identity,draftSha,decodedSha},reopened)||reopened.oldOwnedTextAbsent!==true||reopened.foreignGeometryExact!==true)return null;
  const args={sourcePdf:sealed.slice(),draftPdf:draft.slice(),binding,
   sourceRect:Object.freeze(intent.receipt.sourceRect.slice()),requiredScales:Object.freeze(scales.slice())};
  const joined=parallel?await parallel(args):undefined;
  if(joined!==undefined){
   return joined?{status:'isolated-review-only',binding,proofs:joined,bytes:draft}:null;
  }
  const proofs=[];
  for await(const layer of adapters.readPlanes(args)){
   if(proofs.length>=scales.length||!matches(binding,layer?.binding)||layer.scale!==scales[proofs.length])return null;
   const valid=exactTransitiveProof(layer,{mode:'ownership',scale:scales[proofs.length],binding:layer.binding})
    ??proveIndependentNativeInkGroup(layer);if(!valid||adapters.inspectProvenPlane&&!adapters.inspectProvenPlane(layer))return null;
   proofs.push({scale:layer.scale,...valid});
   try{adapters.onVerifiedScale?.(layer.scale);}catch{/* Timing observation is not proof. */}
  }
  return proofs.length===scales.length?{status:'isolated-review-only',binding,proofs,bytes:draft}:null;
 }catch{return null;}
}

// The portable renderer link does not accept caller-provided planes. An
// actual admitted PDF-edit writer and separate original/draft readers are
// still needed. No UI activation or arbitrary PDF parser sandbox is implied.
export async function stageNativeInkGroupWithPdfJs({source,profile,readers,open,createCanvas,signal,onMemory,paperWitness,sourceCache,ownershipChild,onPhase,keepFractionalReferences=false}={}){
 if(typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return null;
 let intent;try{intent=structuredClone(profile);}catch{return null;}
 let referencePlanes,prepared;
 const observe=phase=>{try{onPhase?.(phase);}catch{}};
 const split=!paperWitness&&isNativeOwnershipChild(ownershipChild)?async({sourcePdf,draftPdf,binding,sourceRect})=>{
  if(signal?.aborted)return null;
  const independent=await buildNativeOwnershipPlanes({source:sourcePdf,profile:intent,binding});
  if(!independent)return null;
  const input={source:sourcePdf,omitted:draftPdf,...independent,binding,sourceRect};
  if(!canPartitionOwnership(input))return undefined; // no child dispatch, old route still available
  const controller=new AbortController(),stop=()=>{controller.abort();ownershipChild.close();};
  const lane=async(promise,who)=>{try{const result=await promise;if(result){observe('omission-'+who+'-complete');return result;}}catch{}observe('omission-'+who+'-refused');stop();return null;};
  signal?.addEventListener('abort',stop,{once:true});
  try{
   if(signal?.aborted){stop();return null;}
   observe('omission-two-lanes');
   const [a,b]=await Promise.all([
    lane(provePdfInkScalePartition({...input,open,createCanvas,signal:controller.signal,sourceCache,
     onMemory:r=>onMemory?.({phase:'omission',...r})},'owner',observe),'owner'),
    lane(ownershipChild.run(input),'child'),
   ]);
   return signal?.aborted?null:mergeNativeOwnershipProofs(a,b);
  }finally{signal?.removeEventListener('abort',stop);}
 }:undefined;
 const result=await stageInkGroup({source,profile:intent,adapters:{
  inspectOriginal:readers?.inspectOriginal,
  writeIsolated:readers?.writeIsolated,
  inspectDraft:readers?.inspectDraft,
  inspectProvenPlane:paperWitness?layer=>paperWitness.check(layer):undefined,
  onVerifiedScale:scale=>observe('omission-serial-scale-'+String(scale).replace('.','-')),
  async *readPlanes({sourcePdf,draftPdf,binding,sourceRect,requiredScales}){
   if(signal?.aborted)return;
   observe('omission-cache-local-serial');
   const independent=await buildNativeOwnershipPlanes({source:sourcePdf,profile:intent,binding});
   if(independent&&keepFractionalReferences===true&&paperWitness&&signal&&
      independent.owned.byteLength+independent.retained.byteLength<=2*1024*1024)referencePlanes=independent;
   if(independent)yield* reopenPdfInkPlanes({source:sourcePdf,omitted:draftPdf,...independent,binding,
    sourceRect,paperRect:paperWitness?.rect,requiredScales,open,createCanvas,signal,sourceCache,timing:typeof onMemory==='function',
    adaptiveOriginalReadback:keepFractionalReferences===true&&Boolean(referencePlanes),
    onPreparedReferences:referencePlanes?token=>{if(prepared||signal.aborted)return false;prepared=token;return true;}:undefined,onMemory:r=>onMemory?.({phase:'omission',...r})});
  }
 }},split);
 if(result&&referencePlanes&&!signal?.aborted){
  try{const {owned,retained}=referencePlanes,lease={signal,open,createCanvas,profile:shapeKey(intent),binding:shapeKey(result.binding),
   planes:referencePlanes,ownedSha:await digest(owned),retainedSha:await digest(retained),prepared,release:()=>{void releaseNativeFractionalReferences(result);}};
   if(!signal.aborted){retainedReferences.set(result,lease);signal.addEventListener('abort',lease.release,{once:true});prepared=null;}
  }catch{/* Reference optimization is optional; the original proof is intact. */}
 }
 if(prepared)await releasePreparedNativeReferencePages(prepared);
 return result;
}
