import {exactTransitiveProof} from './pdf-native-transitive-scale.mjs';
import {prepareNativeInkGroupForReview} from './pdf-native-row-span-pilot.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';
import {buildNativeOwnershipPlanes} from './pdf-native-reopen-bridge.mjs';
import {reopenPdfInkPlanes} from './pdf-native-paint-oracle.mjs';

const scales=[1,1.8,2.7,4,5];
const sig=x=>/^[a-f0-9]{64}$/u.test(x??'');
const bytes=x=>x instanceof Uint8Array&&x.length>=14&&x.length<=32*1024*1024;
const pdf=x=>bytes(x)&&[37,80,68,70,45].every((v,i)=>x[i]===v);
const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
const latin1=s=>Uint8Array.from(s,c=>c.charCodeAt(0));

function matches(binding,out){
 return out&&Object.keys(binding).every(key=>out[key]===binding[key]);
}

// Non-active local orchestration layer. Trusted adapters must open the exact
// original/draft themselves, read real stream/glyph state (not trust a manifest
// echo), and independently build trusted raster sources with the same grid.
// Returns reviewed bytes, not approval to export or UI activation.
export async function stageVerifiedNativeInkGroup({source,profile,adapters}={}){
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
  const proofs=[];
  for await(const layer of adapters.readPlanes({sourcePdf:sealed.slice(),draftPdf:draft.slice(),binding,
   sourceRect:Object.freeze(intent.receipt.sourceRect.slice()),requiredScales:Object.freeze(scales.slice())})){
   if(proofs.length>=scales.length||!matches(binding,layer?.binding)||layer.scale!==scales[proofs.length])return null;
   const valid=exactTransitiveProof(layer,{mode:'ownership',scale:scales[proofs.length],binding:layer.binding})
    ??proveIndependentNativeInkGroup(layer);if(!valid||adapters.inspectProvenPlane&&!adapters.inspectProvenPlane(layer))return null;
   proofs.push({scale:layer.scale,...valid});
  }
  return proofs.length===scales.length?{status:'isolated-review-only',binding,proofs,bytes:draft}:null;
 }catch{return null;}
}

// The portable renderer link does not accept caller-provided planes. An
// actual admitted PDF-edit writer and separate original/draft readers are
// still needed. No UI activation or arbitrary PDF parser sandbox is implied.
export async function stageNativeInkGroupWithPdfJs({source,profile,readers,open,createCanvas,signal,onMemory,paperWitness,sourceCache}={}){
 if(typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return null;
 let intent;try{intent=structuredClone(profile);}catch{return null;}
 return stageVerifiedNativeInkGroup({source,profile:intent,adapters:{
  inspectOriginal:readers?.inspectOriginal,
  writeIsolated:readers?.writeIsolated,
  inspectDraft:readers?.inspectDraft,
  inspectProvenPlane:paperWitness?layer=>paperWitness.check(layer):undefined,
  async *readPlanes({sourcePdf,draftPdf,binding,sourceRect,requiredScales}){
   if(signal?.aborted)return;
   const independent=await buildNativeOwnershipPlanes({source:sourcePdf,profile:intent,binding});
   if(independent)yield* reopenPdfInkPlanes({source:sourcePdf,omitted:draftPdf,...independent,binding,
    sourceRect,paperRect:paperWitness?.rect,requiredScales,open,createCanvas,signal,sourceCache,onMemory:r=>onMemory?.({phase:'omission',...r})});
  }
 }});
}
