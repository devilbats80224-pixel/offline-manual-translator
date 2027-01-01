import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
import {readOrdinaryDraftNativeOwner} from './ordinary-native-draft-owner.mjs';
import {captureNativeVectorOpticalSelection} from './native-vector-optical-protection.mjs';
import {matchRecoveredPhysicalLineShows,matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from './native-recovered-line-matching.mjs';
import {captureNativeProtectedNeighborPlan,readNativeProtectedNeighborEnvelopeScopes} from './native-protected-neighbor-optical.mjs';
import {readNativeRunInCelsiusPhysicalGroup,projectNativeRunInCelsiusStyleRuns} from './native-run-in-celsius-source.mjs';
import {captureNativeRecoveredCurrentOwner} from './reviewed-recovered-native-target.mjs';
import {resolveCompleteChamberWipePair} from './wipe-action-roles.mjs';
// Test-only source adapter for ordinary primary native paragraph reflow.
// No worker/host/display/save authority; caller must supply the actual live
// ordinary BODY commit lease and independent adaptive carrier proof.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {createAdaptiveIsolatedVariantReader} from './adaptive-isolated-variant-reader.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {resolveAdaptiveParagraphStyles,mergeAdaptiveUnderlineStyles,resolveRecoveredAdaptiveParagraphStyles,resolveUniformAdaptiveParagraphStyles,resolveExactAuthoredLiteralStyles,readRecoveredAuthoredInkPolicy} from './pdf-adaptive-paragraph-style.mjs';
import {renderText,verifySavedProcedure} from './core.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget} from './publisher-residue-tool-relations.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForPage,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner,nativeSingleLineRawSourceMatches} from './native-item-ownership.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,prepareDisplayBoundPageOmission,prepareAdaptiveOrdinaryExactAdvanceOmission,prepareAdaptiveMicroUnitSourceOmission,prepareAdaptiveReviewedCompletePairSourceOmission,prepareAdaptiveOrdinaryDraftSourceOmission,prepareAdaptiveUnderlinedDisplayBoundPageOmission,prepareAdaptiveOrdinaryDisjointRasterExactAdvanceOmission,prepareAdaptiveChunkedDisplayBoundPageOmission,proveAdaptiveChunkedOmissionGraph,reviewedSingletonSelectedRawSHAs,captureAdaptiveRecoveredCompleteRawPlan,prepareAdaptiveRecoveredCompleteGroupSourceOmission} from './pdf-native-scoped-omission.mjs';
import {proveAdaptiveAuthoredShowFonts,hasAdaptiveAuthoredOriginalWitness,readAdaptiveAuthoredSoleOverprintScope} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {acquireAdaptivePreviewSourcePage} from './adaptive-preview-source-session.mjs';
import {proveNativeOriginalResourcePreservation,readNativeCertifiedCleanGraphWitness} from './native-original-resource-preservation.mjs';
import {readReviewedNativeParagraphAdaptiveOwner} from './native-paragraph-physical-runtime.mjs';
import {matchesBundledApprovedCompleteNativeProse,readCurrentReviewedPairPhysicalCandidate} from './reviewed-pair-bundled.mjs';
const proofs=new WeakMap(),issuedSourceReads=new WeakMap();
// Byte-only lease: no semantic, owner, target, render or placement authority.
export function captureOrdinaryAdaptiveSourceBytes(source){
 try{if(!reviewedFixedBytes(source))return null;const sealed=copyReviewedFixedBytes(source);let valid=true;
 const current=()=>{if(!valid)return false;try{return valid=equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
 return current()?Object.freeze({current,read:()=>current()?copyReviewedFixedBytes(sealed):null}):null;
 }catch{return null;}
}
const freeze=o=>{if(o&&typeof o==='object'&&!ArrayBuffer.isView(o)){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
export function ordinaryAdaptivePrimarySourceCurrent(token){try{return proofs.get(token)?.current()===true;}catch{return false;}}
export function readAdaptiveParagraphSource(token){try{const p=proofs.get(token);if(!p||p.current()!==true)return null;const data=freeze({...p.data,...(p.sourceSession?{sourceSession:p.sourceSession}:{}),...(p.recoveredNeighborPlan?{recoveredNeighborPlan:p.recoveredNeighborPlan}:{}),...(p.recoveredVectorPlan?{recoveredVectorPlan:p.recoveredVectorPlan,recoveredVectorEnvelopes:p.recoveredVectorEnvelopes}:{}),...(p.authoredInkPolicy?{authoredInkPolicy:p.authoredInkPolicy}:{}),...(p.cleanGraphWitness?{cleanGraphWitness:p.cleanGraphWitness}:{}),cleanPdf:copyReviewedFixedBytes(p.clean),isolatedCount:p.data.sourceScopes.length,readIsolatedClean:i=>p.readIsolated(i),current:()=>ordinaryAdaptivePrimarySourceCurrent(token)});if(p.current()!==true)return null;issuedSourceReads.set(data,token);return data;}catch{return null;}}
// Only an actually issued frozen recovered source view can identify the
// current callback used by both its authored roles and its physical carrier.
// Identity is not currentness; callers still execute the real guarded lease.
export function recoveredCarrierIssuedSourceCurrent(proof){
 try{const token=issuedSourceReads.get(proof),p=proofs.get(token);
  return p&&p.data.ownerRole==='native-run-in-celsius-complete-source'&&p.authoredInkPolicy&&proof.authoredInkPolicy===p.authoredInkPolicy&&typeof p.current==='function'?p.current:null;
 }catch{return null;}
}
// Neutral ordinary display mapping requires an actual private issued source read,
// not shape-compatible caller metadata or merely matching target text.
export function ordinaryNeutralRecordedSourceCurrent(proof){try{const token=issuedSourceReads.get(proof),p=proofs.get(token);return !!p&&p.data.draftOnly===true&&p.data.semanticApproved===false&&!p.data.ownerRole&&!p.authoredInkPolicy&&!p.data.sourceUnderlineGroups?.flat().length&&!p.data.sourceMicroUnitRows?.length&&p.data.sourceOnly===true&&p.data.paintAuthority===false&&p.data.baseStyle?.ink==='#000000'&&Array.isArray(p.data.styles)&&p.data.styles.every(r=>r.ink==='#000000')&&Number.isSafeInteger(p.data.sourceDisplayDependencyOpCode)&&p.current()===true;}catch{return false;}}
// A private, current ordinary single-line exact authored literal policy
// may use the same independent source→finished DISPLAY ordinal binding as
// neutral/uniform owners. This authorizes only recording source glyph bounds,
// not a color collapse, placement, semantic approval or Save.
export function ordinaryExactLiteralRecordedSourceCurrent(proof){
 try{
  const token=issuedSourceReads.get(proof),p=proofs.get(token),data=p?.data;
  if(!p||!data||data.draftOnly!==true||data.semanticApproved!==false||data.ownerRole||data.recoveredSourceRole||data.sourceOnly!==true||data.paintAuthority!==false||!p.authoredInkPolicy||
     data.sourceScopes.length!==1||data.sourceShowGroups.length!==1||!data.sourceShowGroups[0].length||data.sourceUnderlineGroups?.flat().length||data.sourceMicroUnitRows?.length||
     !/^[a-f0-9]{64}$/u.test(data.sourceRowSha??'')||!Number.isSafeInteger(data.sourceDisplayDependencyOpCode)||p.current()!==true)return false;
  const ink=readRecoveredAuthoredInkPolicy(p.authoredInkPolicy,data.target);
  return ink?.styleProjection==='authored-exact-literal-owner'&&ink.sourceOnly===true&&ink.paintAuthority===false&&p.current()===true;
 }catch{return false;}
}
export function ordinaryDraftAdaptiveSourceMatches(token,target,count){try{const p=proofs.get(token);return Boolean(p?.data.draftOnly===true&&p.data.semanticApproved===false&&p.data.target===target&&p.data.sourceScopes.length===count&&p.current()===true);}catch{return false;}}
// Only the actual ordinary draft owner can authorize the uniform authored
// optical route. Another private authored policy with identical text is
// not this owner, and reviewed groups/Save or stale tokens do not qualify.
export function ordinaryUniformAuthoredSourceMatches(token,target,count,authoredInkPolicy){try{const p=proofs.get(token);return Boolean(authoredInkPolicy&&p?.authoredInkPolicy===authoredInkPolicy&&p.data.sourceOnly===true&&p.data.paintAuthority===false&&!p.data.ownerRole&&ordinaryDraftAdaptiveSourceMatches(token,target,count)&&p.current()===true);}catch{return false;}}
export function adaptivePreviewMeasuredSourceMatches(token,target,count){try{const p=proofs.get(token);return Boolean(ordinaryDraftAdaptiveSourceMatches(token,target,count)||p?.data.previewMeasuredOverlap===true&&(p.recoveredNeighborPlan||p.recoveredVectorPlan)&&p.data.target===target&&p.data.sourceScopes.length===count&&p.current()===true);}catch{return false;}}
export function readOrdinaryAdaptivePrimarySource(token){const p=proofs.get(token);return p&&!p.data.ownerRole&&p.data.draftOnly!==true&&p.data.previewMeasuredOverlap!==true?readAdaptiveParagraphSource(token):null;}
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const stableLine=(page,ordinal,tile,b,indices,raw)=>sha(JSON.stringify(['native-line-source-v1',page,ordinal,tile,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),indices,indices.map(i=>['str','dir','transform','width','height','hasEOL'].map(k=>own(raw.items[i],k)))]));
export async function prepareOrdinaryPrimaryAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget,sourceSession=null}={}){
 let task,validLease=true,stageCurrent=()=>true;const stage=s=>{try{if(!stageCurrent())return validLease=false;try{onStage?.(s);}catch{}return validLease=stageCurrent()===true;}catch{return validLease=false;}};
 const hold=s=>{stage(s);return null;};
 try{
  const byteLease=captureOrdinaryAdaptiveSourceBytes(source),sealed=byteLease?.read();if(!sealed||sealed.length<14||sealed.length>8*1024*1024)return null;stageCurrent=()=>byteLease.current();
  if(typeof current!=='function'||current()!==true||!byteLease.current()||typeof open!=='function'||!OPS||!Number.isSafeInteger(ordinal)||doc?.sections?.[section?.p-1]!==section||section.view.rotation!==0||!byteLease.current())return null;
  const edition=doc.fileDigest,page=section.p,u=section.units[ordinal];if(!byteLease.current())return null;
  const mark=readPublicPrimaryBodyReading(u);if(!byteLease.current())return null;
  const readGroups=()=>{if(!byteLease.current())return null;const x=readPublicReconstructedPrimaryGroups(doc.publicReconstructedBodyReadingAt(page),{edition,section,sections:doc.sections});return byteLease.current()?x:null;};
  const groups=readGroups();if(!byteLease.current())return null;const owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];if(!byteLease.current())return null;
  const found=groups?.filter(g=>!g.legacyCompletePrimary&&g.nativeOnly!==true&&g.rows.length===1&&g.rows[0].literal===false&&g.rows[0].index===ordinal&&g.rows[0].sourceSHA===owner?.sourceSHA&&g.rows[0].targetSHA===mark?.targetSHA&&g.rows[0].target===mark?.text&&g.group===mark?.group);
  if(found?.length!==1||!mark||mark.primaryOnly!==true||mark.nativeOnly===true||mark.paintAuthority!==false||u.tr!==null||u.orig!==u.text||sha(u.orig)!==owner.sourceSHA||owner.role!=='native-extraction-source-items-only'||u.boxes.length<2||u.boxes.length>20||owner.lineItemSHAs.length!==u.boxes.length||u.boxes.some(b=>b.noOverlay)||sha(mark.text)!==mark.targetSHA)return null;
  // The historical marker binds source ownership, not necessarily the
  // current chosen Chinese. For this first narrow role only, independently
  // reprove the exact existing closed publisher relation under current terms.
  const nativeLines=section.units.map(v=>v.text),profileContext=context;
  if(!profileContext||profileContext.nativeDocumentRef!==doc||profileContext.nativeSectionRef!==section||profileContext.nativePageUnits!==section.units||profileContext.nativePageView!==section.view||profileContext.nativePageRotation!==section.view.rotation||profileContext.documentDigest!==edition||profileContext.sourcePage!==page||profileContext.sourceOrdinal!==ordinal||!same(profileContext.nativePageLines,nativeLines)||Object.getPrototypeOf(terms)!==Map.prototype||!byteLease.current())return null;
  const termDescriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),userKeys=termDescriptor?.value;
  if(termDescriptor&&!Object.hasOwn(termDescriptor,'value')||!termDescriptor&&'userKeys' in terms||userKeys!==undefined&&Object.getPrototypeOf(userKeys)!==Set.prototype)return null;
  const contextKeys=['sourcePage','sourceOrdinal','documentDigest','documentScope','nativePageRotation','maintenanceContext','chamberScope'],contextStamp=JSON.stringify(contextKeys.map(k=>own(profileContext,k)));
  const termShape=()=>JSON.stringify([...Map.prototype.entries.call(terms)]),userShape=()=>JSON.stringify(userKeys===undefined?[]:[...Set.prototype.values.call(userKeys)]),termStamp=termShape(),userStamp=userShape();
  const termsCurrent=()=>{try{const d=Object.getOwnPropertyDescriptor(terms,'userKeys');return Object.getPrototypeOf(terms)===Map.prototype&&!!d===!!termDescriptor&&(!d||Object.hasOwn(d,'value')&&d.value===userKeys)&&(!d&&!('userKeys' in terms)||!!d)&&termShape()===termStamp&&userShape()===userStamp&&!(userKeys!==undefined&&[...Set.prototype.values.call(userKeys)].some(k=>typeof k!=='string'||!k||u.orig.toLowerCase().includes(k.toLowerCase())))&&same(section.units.map(v=>v.text),nativeLines)&&profileContext.nativeDocumentRef===doc&&profileContext.nativeSectionRef===section&&profileContext.nativePageUnits===section.units&&profileContext.nativePageView===section.view&&same(profileContext.nativePageLines,nativeLines)&&JSON.stringify(contextKeys.map(k=>own(profileContext,k)))===contextStamp;}catch{return false;}};
  if(!termsCurrent())return null;
  const membership=readNativeOwnedMultilineLineIndices(nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal});if(!byteLease.current()||!membership||!same(membership.lines.flatMap(l=>l.indices),owner.indices)||membership.lines.length!==u.boxes.length)return null;
  const sourceScopes=u.boxes.map(box),sourceBoxes=u.boxes.slice(),unitRefs=section.units.slice(),scopeStamp=JSON.stringify([section.view.viewBox,sourceScopes,owner.sourceSHA,owner.geometrySHA,owner.indices,mark.sourceSHA,mark.targetSHA,membership.anchorSHA]);
  if(!sourceScopes.every(q=>valid(q)&&inside(q,section.view.viewBox)))return null;
  const live=()=>{if(!validLease)return false;try{if(!byteLease.current()||current()!==true||!byteLease.current()||!termsCurrent())return validLease=false;const checked=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal});if(!byteLease.current()||!checked)return validLease=false;const now=checked.owner,m=checked.receipt;return validLease=doc.sections[page-1]===section&&unitRefs.length===section.units.length&&unitRefs.every((v,i)=>v===section.units[i])&&section.units[ordinal]===u&&u.boxes.length===sourceBoxes.length&&sourceBoxes.every((v,i)=>v===u.boxes[i])&&u.tr===null&&readPublicPrimaryBodyReading(u)===mark&&readGroups()===groups&&m===membership&&JSON.stringify([section.view.viewBox,u.boxes.map(box),now?.sourceSHA,now?.geometrySHA,now?.indices,mark.sourceSHA,mark.targetSHA,m.anchorSHA])===scopeStamp&&byteLease.current();}catch{return validLease=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return null;
  if(!stage('ordinary-primary-current-target'))return null;
  const neighbors={prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]};
  const relation=readApprovedDomainRelation(u.orig,nativeLines,profileContext),publisher=readPublisherResidueToolRelation(u.orig.replace(/\s+/gu,' ').trim(),neighbors);
  if(typeof relation!=='string'||relation!==publisher||!relation.trim()||!live())return null;
  const chosen=resolvePublisherResidueToolCommittedTarget(u.orig.replace(/\s+/gu,' ').trim(),neighbors,committedTarget??relation);
  // Alternate wording requires the actual live primary marker, not merely
  // semantically similar caller text. Canonical relation remains verified.
  if(!chosen||chosen.variant&&(chosen.target!==mark.text||sha(chosen.target)!==mark.targetSHA)||!live())return null;
  let attempts=0,result;try{result=await renderText(u.orig,terms,()=>{attempts++;throw Error('ordinary adaptive target must not infer');},profileContext);}catch{return null;}
  const good=t=>!translationIssues(u.orig,t,profileContext.maintenanceContext).length&&printedNumericInvariant(u.orig,t).exact&&acceptsApprovedEtchText(u.orig,t)&&acceptsApprovedBrandText(u.orig,t);
  if(attempts||!live()||result?.text!==relation||result?.untranslated||result?.review||result?.issue||result?.verifiedProcedure!==true||!good(relation)||!good(chosen.target)||!await verifySavedProcedure(u.orig,relation,terms,profileContext)||!live())return null;
  const target=chosen.target,targetSHA=sha(target);if(!targetSHA||!live())return null;
  return await prepareAdaptiveSourcePhysical({sourceSession,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes}],sourceScopes,target,targetSHA,styleSource:u.orig,styleContext:neighbors,primaryTargetSHA:mark.targetSHA,open,OPS,onStage});
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Exact committed ordinary BODY reviewed-pair lane. This is not a public
// target proposal: only a freshly reminted private bundled receipt with
// the same original owner, current terms and actual unit.tr may enter.
export async function prepareReviewedCompletePairAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget,receipt,sourceSession=null}={}){
 let validLease=true,stageCurrent=()=>true;
 const stage=s=>{try{if(!stageCurrent())return validLease=false;try{onStage?.(s);}catch{}return validLease=stageCurrent()===true;}catch{return validLease=false;}},hold=s=>{stage(s);return null;};
 try{
  const bytes=captureOrdinaryAdaptiveSourceBytes(source),sealed=bytes?.read();if(!sealed||sealed.length<14||sealed.length>8*1024*1024)return null;stageCurrent=()=>bytes.current();
  if(typeof current!=='function'||current()!==true||!bytes.current()||typeof open!=='function'||!OPS||!Number.isSafeInteger(ordinal)||doc?.sections?.[section?.p-1]!==section||section.view.rotation!==0)return null;
  const edition=doc.fileDigest,page=section.p,u=section.units[ordinal],target=u?.tr;
  if(!u||typeof target!=='string'||target!==committedTarget||u.orig!==u.text||u.boxes.length<2||u.boxes.length>20||u.boxes.some(b=>b.noOverlay)||!matchesBundledApprovedCompleteNativeProse({edition,page,ordinal,source:u.orig,target})||readPublicPrimaryBodyReading(u))return null;
  const nativeLines=section.units.map(v=>v.text),sourceText=u.orig,owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal],sourceBoxes=u.boxes.slice(),sourceScopes=sourceBoxes.map(box),unitRefs=section.units.slice(),view=section.view;
  if(owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==sha(sourceText)||owner.lineItemSHAs.length!==sourceBoxes.length||!sourceScopes.every(q=>valid(q)&&inside(q,view.viewBox))||sourceScopes.some((q,i)=>sourceScopes.some((r,j)=>i!==j&&overlap(q,r))))return null;
  const membership=readNativeOwnedMultilineLineIndices(nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal});
  if(!membership||!same(membership.lines.flatMap(l=>l.indices),owner.indices)||membership.lines.length!==sourceBoxes.length)return null;
  if(!context||context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.nativePageView!==view||context.nativePageRotation!==view.rotation||context.documentDigest!==edition||context.sourcePage!==page||context.sourceOrdinal!==ordinal||!same(context.nativePageLines,nativeLines))return null;
  const scopeStamp=JSON.stringify([view.viewBox,sourceScopes,owner,membership.anchorSHA]),contextStamp=JSON.stringify([context.documentScope,context.maintenanceContext,context.chamberScope]);let policy=null;
  const structural=()=>{try{const checked=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal});return bytes.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.view===view&&section.units.length===unitRefs.length&&unitRefs.every((v,i)=>v===section.units[i])&&section.units[ordinal]===u&&u.tr===target&&u.text===sourceText&&u.orig===sourceText&&!readPublicPrimaryBodyReading(u)&&u.boxes.length===sourceBoxes.length&&sourceBoxes.every((b,i)=>b===u.boxes[i])&&checked?.receipt===membership&&JSON.stringify([view.viewBox,u.boxes.map(box),checked.owner,checked.receipt.anchorSHA])===scopeStamp&&context.nativeDocumentRef===doc&&context.nativeSectionRef===section&&context.nativePageUnits===section.units&&context.nativePageView===view&&context.nativePageRotation===view.rotation&&context.documentDigest===edition&&context.sourcePage===page&&context.sourceOrdinal===ordinal&&same(nativeLines,section.units.map(v=>v.text))&&same(nativeLines,context.nativePageLines)&&contextStamp===JSON.stringify([context.documentScope,context.maintenanceContext,context.chamberScope])&&bytes.current();}catch{return false;}};
  const live=()=>{try{return validLease=validLease&&structural()&&current()===true&&structural()&&(!policy||policy.current()===true)&&structural();}catch{return validLease=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return null;
  if(!stage('ordinary-primary-current-target'))return null;
  policy=await readCurrentReviewedPairPhysicalCandidate(receipt,{doc,unit:u,target,terms});
  if(!policy||policy.sourceOnly!==true||policy.paintAuthority!==false||policy.doc!==doc||policy.unit!==u||policy.page!==page||policy.ordinal!==ordinal||policy.sourceSHA!==owner.sourceSHA||policy.targetSHA!==sha(target)||policy.target!==target||!live())return null;
  if(translationIssues(sourceText,target,context.maintenanceContext).length||!printedNumericInvariant(sourceText,target).exact||!acceptsApprovedEtchText(sourceText,target)||!acceptsApprovedBrandText(sourceText,target)||!live())return null;
  const neighbors={prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]};
  return await prepareAdaptiveSourcePhysical({sourceSession,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes}],sourceScopes,target,targetSHA:policy.targetSHA,styleSource:sourceText,styleContext:neighbors,primaryTargetSHA:policy.targetSHA,allowPairDisjointRaster:true,prepareCompleteRawOmission:args=>live()?prepareAdaptiveReviewedCompletePairSourceOmission({...args,doc,unit:u,receipt,terms,current:()=>live()&&args.current()===true&&live()}):null,open,OPS,onStage});
 }catch{return null;}
}

// Current ordinary BODY draft, independently source-bound. This is only
// a physical Preview candidate, never semantic approval or PDF Save.
export async function prepareOrdinaryDraftNativeParagraphAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget,ordinaryDraftOwner,sourceSession=null}={}){
 let validLease=true,stageCurrent=()=>true;
 const stage=s=>{try{if(!stageCurrent())return validLease=false;try{onStage?.(s);}catch{}return validLease=stageCurrent()===true;}catch{return validLease=false;}},hold=s=>{stage(s);return null;};
 try{
  const bytes=captureOrdinaryAdaptiveSourceBytes(source),sealed=bytes?.read(),page=section?.p,edition=doc?.fileDigest,u=section?.units?.[ordinal];
  if(!sealed||sealed.length<14||sealed.length>8*1024*1024||!u||doc?.sections?.[page-1]!==section||section.view.rotation!==0||typeof open!=='function'||typeof current!=='function'||!OPS)return null;
  const args={doc,section,ordinal,target:committedTarget,terms,context},policy=readOrdinaryDraftNativeOwner(ordinaryDraftOwner,args);
  if(!policy||policy.unit!==u||policy.page!==page||policy.target!==u.tr||policy.source!==u.orig||u.text!==u.orig||policy.previewOnly!==true||policy.paintAuthority!==false||policy.semanticApproved!==false||policy.saveVerified!==false||readPublicPrimaryBodyReading(u))return null;
  const membership=policy.membership,checked=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal}),owner=checked?.owner,sourceBoxes=u.boxes.slice(),sourceScopes=sourceBoxes.map(box),view=section.view,nativeLines=section.units.map(q=>q.text),sourceText=policy.source,target=policy.target;
  if(!owner||owner!==policy.owner||owner.role!=='native-extraction-source-items-only'||owner.sourceSHA!==policy.sourceSHA||policy.sourceSHA!==sha(sourceText)||policy.targetSHA!==sha(target)||checked.receipt!==membership||membership.lines.length!==sourceBoxes.length||!same(membership.lines.flatMap(q=>q.indices),owner.indices)||!sourceScopes.length||!sourceScopes.every(q=>valid(q)&&inside(q,view.viewBox)))return null;
  const unitRefs=section.units.slice(),scopeStamp=JSON.stringify([view.viewBox,sourceScopes,owner,membership.anchorSHA]);
  const fixed=()=>{try{const read=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal});return bytes.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.view===view&&section.units.length===unitRefs.length&&unitRefs.every((v,i)=>v===section.units[i])&&section.units[ordinal]===u&&u.tr===target&&u.text===sourceText&&u.orig===sourceText&&!readPublicPrimaryBodyReading(u)&&u.boxes.length===sourceBoxes.length&&sourceBoxes.every((b,i)=>b===u.boxes[i])&&read?.receipt===membership&&read.owner===owner&&JSON.stringify([view.viewBox,u.boxes.map(box),read.owner,membership.anchorSHA])===scopeStamp&&same(nativeLines,section.units.map(q=>q.text));}catch{return false;}};
  const live=()=>{try{return validLease=validLease&&fixed()&&readOrdinaryDraftNativeOwner(ordinaryDraftOwner,args)===policy&&fixed()&&current()===true&&fixed();}catch{return validLease=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return null;
  if(!stage('ordinary-primary-current-target'))return null;
  const neighbors={prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]};
  return await prepareAdaptiveSourcePhysical({sourceSession,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes}],sourceScopes,target,targetSHA:policy.targetSHA,styleSource:sourceText,styleContext:neighbors,primaryTargetSHA:policy.targetSHA,draftOnly:true,allowPairDisjointRaster:true,prepareCompleteRawOmission:args0=>live()?prepareAdaptiveOrdinaryDraftSourceOmission({...args0,doc,section,ordinal,ordinaryDraftOwner,committedTarget:target,terms,context,sourceSession,current:()=>live()&&args0.current()===true&&live()}):null,open,OPS,onStage});
 }catch{return null;}
}
// Shared physical tail: callers enter only after their distinct native semantic
// and current-owner leases have succeeded. No public arbitrary owner-plan API.
// Current complete recovered native prose: reprove the actual committed
// translation and the exact raw physical source separately. This is a
// distinct source-only adapter, not a noOverlay relaxation or Save route.
export async function prepareRecoveredRunInAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget,sourceSession=null}={}){
 let leaseValid=true,stageCurrent=()=>true;const stage=s=>{try{if(!stageCurrent())return leaseValid=false;try{onStage?.(s);}catch{}return leaseValid=stageCurrent()===true;}catch{return leaseValid=false;}},hold=s=>{stage(s);return null;};
 try{
  const byteLease=captureOrdinaryAdaptiveSourceBytes(source),sealed=byteLease?.read(),page=section?.p,edition=doc?.fileDigest,u=section?.units?.[ordinal];
  if(!sealed||sealed.length<14||sealed.length>8*1024*1024||!u||doc.sections?.[page-1]!==section||section.view.rotation!==0||typeof open!=='function'||typeof current!=='function'||Object.getPrototypeOf(terms)!==Map.prototype||!OPS)return null;
  const physical=readNativeRunInCelsiusPhysicalGroup(section,ordinal);
  if(!physical?.current()||physical.ordinal!==ordinal)return null;
  const members=physical.members,units=members.map(i=>section.units[i]),targets=units.map(q=>q.tr),sourceText=physical.source,target=targets.join(' ');
  const contexts=members.map(i=>Object.freeze({...context,sourceOrdinal:i})),boundaries=members.map((i,k)=>captureNativeRecoveredCurrentOwner({doc,page,unit:units[k],context:contexts[k]}));
  if(target!==committedTarget||boundaries.some((r,k)=>!r?.current()||r.sourceSHA!==sha(physical.sources[k]))||units.some((q,k)=>typeof targets[k]!=='string'||targets[k]===physical.sources[k]||readPublicPrimaryBodyReading(q)))return null;
  const nativeLines=section.units.map(r=>r.text);
  if(!physical.rows.every(r=>valid(r.scope)&&inside(r.scope,section.view.viewBox)))return null;
  const keys=['userKeys','conflicts'],descriptors=keys.map(k=>Object.getOwnPropertyDescriptor(terms,k)),sets=descriptors.map(d=>d?.value);
  if(descriptors.some((d,i)=>d?!Object.hasOwn(d,'value')||sets[i]!==undefined&&Object.getPrototypeOf(sets[i])!==Set.prototype:keys[i] in terms))return null;
  const shape=()=>{try{
   if(Object.getPrototypeOf(terms)!==Map.prototype||descriptors.some((d,i)=>{const q=Object.getOwnPropertyDescriptor(terms,keys[i]);return d?(!q||!Object.hasOwn(q,'value')||q.value!==sets[i]):!!q||keys[i] in terms;}))return null;
   const entries=[...Map.prototype.entries.call(terms)],values=sets.map(v=>v===undefined?[]:[...Set.prototype.values.call(v)]);
   return entries.every(([k,v])=>typeof k==='string'&&typeof v==='string')&&values.every(q=>q.every(v=>typeof v==='string'))?JSON.stringify([entries,...values]):null;
  }catch{return null;}},termStamp=shape();
  const fixed=()=>byteLease.current()&&boundaries.every(r=>r.current())&&physical.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&members.every((i,k)=>section.units[i]===units[k]&&units[k].orig===physical.sources[k]&&units[k].text===physical.sources[k]&&units[k].tr===targets[k]&&!readPublicPrimaryBodyReading(units[k]))&&termStamp!==null&&shape()===termStamp&&same(nativeLines,section.units.map(r=>r.text));
  const live=()=>{if(!leaseValid)return false;try{return leaseValid=fixed()&&current()===true&&fixed();}catch{return leaseValid=false;}};
  stageCurrent=live;if(!live()||physical.sources.some((src,k)=>resolveCompleteChamberWipePair(src,nativeLines,terms)?.text!==targets[k])||!live()||await hash(sealed)!==edition||!live())return null;
  for(const [k,src] of physical.sources.entries()){
   let attempts=0;const tr=targets[k],ctx=contexts[k],draft=await renderText(src,terms,()=>{attempts++;throw Error('recovered source target must not infer');},ctx);
   if(attempts||!live()||draft?.text!==tr||draft.review||draft.untranslated||draft.issue||draft.verifiedProcedure!==true||
    !printedNumericInvariant(src,tr).exact||translationIssues(src,tr,ctx.maintenanceContext).length||!acceptsApprovedEtchText(src,tr)||!acceptsApprovedBrandText(src,tr)||!await verifySavedProcedure(src,tr,terms,ctx)||!live())return null;
  }
  const targetSHA=sha(target),sourceScopes=physical.rows.map(r=>r.scope);
  const owner=Object.freeze({sourceSHA:physical.sourceSHA,indices:physical.indices}),membership=Object.freeze({anchorSHA:physical.anchorSHA});
  return await prepareAdaptiveSourcePhysical({sourceSession,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes:physical.rows,physical}],sourceScopes,target,targetSHA,styleSource:sourceText,styleContext:{prev:nativeLines[ordinal-1],next:nativeLines[members.at(-1)+1]},primaryTargetSHA:targetSHA,ownerRole:physical.role,groupMembers:members,allowPairDisjointRaster:true,open,OPS,onStage});
 }catch{return null;}
}

// Source-only exact crossed inventory. It deliberately has no owner-role policy,
// and grants no paint authority. Current caller has independently bound the
// actual source before this plan; all foreign pixels are proved again in Preview.
export function captureAdaptiveProtectedOverlapPlans({pdfPage,raw,list,view,OPS,sourceScopes,protectedNative,protectedScopes,ownPaths,selectedRaw,selectedShows,sourceSha,pageNumber,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||!Array.isArray(sourceScopes)||!sourceScopes.every(valid)||!Array.isArray(protectedScopes)||!protectedScopes.every(valid)||!Array.isArray(protectedNative)||!(ownPaths instanceof Set)||!Array.isArray(selectedRaw)||!Array.isArray(selectedShows))return null;
  let recoveredNeighborPlan=null,recoveredVectorPlan=null,recoveredVectorEnvelopes=null;
  const crossed=protectedScopes.filter(r=>sourceScopes.some(q=>overlap(q,r)));
  if(crossed.length){
   // Coarse native/vector envelopes can intersect without any real foreign
   // ink overlap. Generic current owners use the same independent measured
   // Preview only; an actual raster overlap or unsupported owner still holds.
   const crossedRecords=protectedNative.filter(r=>(r.kind!=='vector'||!ownPaths.has(r.index))&&sourceScopes.some(q=>overlap(q,r.scope))),nativeCrossed=crossedRecords.filter(r=>r.kind==='native'),vectorCrossed=crossedRecords.filter(r=>r.kind==='vector');
   if(crossedRecords.length!==crossed.length||crossed.some(r=>crossedRecords.filter(n=>same(n.scope,r)).length!==1)||crossedRecords.length!==nativeCrossed.length+vectorCrossed.length)return null;
   if(nativeCrossed.length){
    recoveredNeighborPlan=captureNativeProtectedNeighborPlan({page:pdfPage,raw,list,view,OPS,sourceScopes,selectedRaw,selectedShows,sourceSha,pageNumber,current});
    const envelopes=recoveredNeighborPlan&&readNativeProtectedNeighborEnvelopeScopes(recoveredNeighborPlan);
    if(!envelopes||envelopes.length!==nativeCrossed.length||nativeCrossed.some(r=>envelopes.filter(n=>same(n,r.scope)).length!==1))return null;
   }
   if(vectorCrossed.length){
    // A genuine original painter is never removed. Only independently
    // selected true paint operations can later refine their coarse bounds
    // via original AND numeric-clean counterfactual ink.
    recoveredVectorPlan=captureNativeVectorOpticalSelection({list,OPS,view,indices:vectorCrossed.map(r=>r.index),current});
    if(!recoveredVectorPlan||current()!==true)return null;
    recoveredVectorEnvelopes=freeze(vectorCrossed.map(r=>r.scope.slice()));
   }
  }
  return current()===true?Object.freeze({crossed:crossed.length,recoveredNeighborPlan,recoveredVectorPlan,recoveredVectorEnvelopes,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
async function prepareAdaptiveSourcePhysical({sourceSession=null,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows,sourceScopes,target,targetSHA,styleSource,styleContext,primaryTargetSHA,ownerRole,groupMembers,draftOnly=false,allowPairDisjointRaster=false,prepareCompleteRawOmission,open,OPS,onStage}){
 let task;try{
  const outerLive=live,rebound=[];let reboundValid=true;if(selectedRows.some(r=>r.physical))live=()=>{if(!reboundValid)return false;try{return reboundValid=rebound.every(p=>p.current())&&outerLive()===true&&rebound.every(p=>p.current());}catch{return reboundValid=false;}};
  // Terminal-only passive observation. Keep the original aggregate hold and
  // attach a single closed subpredicate to the same still-current owner. No
  // source/target strings, paths, run text or paint/Save authority are emitted.
  const scopedHold=(aggregate,code,detail=null)=>{
   const result=hold(aggregate);
   try{const ownerOrdinal=selectedRows[0]?.ordinal,ownerSHA=sha(styleSource),ownerKind=selectedRows.length>1||Array.isArray(groupMembers)&&groupMembers.length>1?'g':'o';if(/^(?:l[1-5]|m[1-9]|s1|p[1-8]|r[1-9]|u[1-7])$/u.test(code)&&Number.isSafeInteger(ownerOrdinal)&&ownerOrdinal>=0&&ownerOrdinal<6000&&/^[a-f0-9]{64}$/u.test(ownerSHA)&&live()){const suffix=ownerKind+'-'+(ownerOrdinal+1)+'-'+ownerSHA;stage('asp-'+code+suffix);if((code==='m6'||code==='m7')&&/^n(?:0[1-9a-f]|[1-7][0-9a-f])$/u.test(detail)&&live())stage('asp-'+detail+suffix);}}catch{}
   return result;
  };
  if(!stage('ordinary-primary-source-style'))return null;
  const shared=sourceSession?await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc}):null;
  if(sourceSession&&!shared)return hold('ordinary-primary-source-session-held');
  if(!shared)task=open(copyReviewedFixedBytes(sealed),{disableFontFace:true,fontExtraProperties:true});
  const pdf=shared?.pdf??await task.promise,pg=shared?.page??await pdf.getPage(page),raw=shared?.raw??await pg.getTextContent(),list=shared?.list??await pg.getOperatorList(),view=shared?.view??pg.getViewport({scale:1}),ex=shared?null:await extractNativePdfPageText({pg,raw,view,p:page,OPS}),independent=shared?.independent??ex.section,proofRows=shared?.proofRows??nativeItemOwnershipForPage(independent)?.rows;
  if(!live()||pdf.numPages!==doc.sections.length||pg.rotate!==0||!same(view.viewBox,section.view.viewBox)||!proofRows)return hold('ordinary-primary-source-rebind-held');
  const lineRows=[],selectedIndices=[];
  for(const row of selectedRows){
   const {ordinal,owner,membership,sourceBoxes}=row,other=independent.units[ordinal],proof=proofRows[ordinal];
   if(row.physical){
    const independentPhysical=readNativeRunInCelsiusPhysicalGroup(independent,ordinal);
    if(!other||!row.physical.current()||!independentPhysical?.current()||independentPhysical.sourceSHA!==row.physical.sourceSHA||independentPhysical.anchorSHA!==row.physical.anchorSHA||
       !same(independentPhysical.indices,row.physical.indices)||!same(independentPhysical.rows,row.physical.rows)||independentPhysical.raisedOffset!==row.physical.raisedOffset||independentPhysical.rawSource!==row.physical.rawSource)return hold('ordinary-primary-source-rebind-held');
    rebound.push(independentPhysical);if(!live())return hold('ordinary-primary-source-rebind-held');
    for(const b of independentPhysical.rows)lineRows.push({b,indices:b.indices,scope:b.scope});selectedIndices.push(...independentPhysical.indices);continue;
   }
   if(!other||proof?.sourceSHA!==owner.sourceSHA||proof?.geometrySHA!==owner.geometrySHA||!same(proof.indices,owner.indices)||!same(other.boxes.map(box),sourceBoxes.map(box)))return hold('ordinary-primary-source-rebind-held');
   if(membership){
    if(membership.lines.length!==other.boxes.length||membership.lines.some((l,i)=>stableLine(page,ordinal,i,other.boxes[i],l.indices,raw)!==l.stableLineSHA))return hold('ordinary-primary-source-rebind-held');
    for(const [i,b] of other.boxes.entries())lineRows.push({b,indices:membership.lines[i].indices});
   }else{
    if(other.boxes.length!==1||!nativeSingleLineRawSourceMatches(doc,page,ordinal,raw.items))return hold('ordinary-primary-source-rebind-held');
    lineRows.push({b:other.boxes[0],indices:owner.indices});
   }
   selectedIndices.push(...owner.indices);
  }
  if(!live()||lineRows.length!==sourceScopes.length||!same(lineRows.map(r=>r.scope??box(r.b)),sourceScopes)||selectedIndices.some((n,i)=>i&&n<=selectedIndices[i-1]))return hold('ordinary-primary-source-rebind-held');
  const selected=new Set(selectedIndices),protectedNative=atomicSourceProtectedGeometry(raw,selected,list,view.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),annotations=shared?.annotations??await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,paints,Array.isArray(annotations)?annotations.length:null);
  const linkProof=capturePassivePreviewLinkScopes(annotations,view.viewBox);
  if(!protectedNative||!linkProof?.current()||annotations.length&&(!draftOnly||!linkProof.disjoint(sourceScopes))||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!live())return hold('ordinary-primary-source-protected-inventory-held');
  sourceScopes=sourceScopes.map(q=>q.slice());const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);if(!trace)return hold('ordinary-primary-source-transcript-held');
  const sourceRuns=[],usedShows=new Set(),lineShowGroups=[];
  for(const [tile,{b,indices}] of lineRows.entries()){
   let scope=sourceScopes[tile];const identity=compileNativeMicroUnitIdentity(b.text),needle=normal(b.text),candidates=[];if(!identity)return scopedHold('ordinary-primary-source-line-show-missing','l1');
   const matcher=ownerRole==='native-run-in-celsius-complete-source'&&selectedRows[0].physical?matchRecoveredPhysicalLineShows:matchBoundedNativeLineShows;
   let matchRefusal=null,matchDetail=null;let matched=matcher(trace.out,scope,b.text,{microIdentity:true,onRefusal:(code,detail)=>{matchRefusal=code;matchDetail=detail;}});if(draftOnly&&!ownerRole&&matched?.length===0&&matchRefusal==='m7'&&matchDetail==='n10'){
    const owned=matchOwnedShiftedNativeLineShows(trace.out,scope,b,raw.items,indices);
    if(owned&&inside(owned.scope,view.viewBox)&&linkProof.disjoint([owned.scope])&&!sourceScopes.some((q,i)=>i!==tile&&overlap(q,owned.scope))){scope=owned.scope;sourceScopes[tile]=scope;matched=owned.matches;}
   }if(!matched)return scopedHold('ordinary-primary-source-line-show-missing',matchRefusal??'l2');
   candidates.push(...matched.map(g=>g.map(i=>trace.out[i])));
   const runs=candidates.length===1?candidates[0]:null,items=indices.map(i=>raw.items[i]);
   if(!runs)return scopedHold(candidates.length?'ordinary-primary-source-line-show-ambiguous':'ordinary-primary-source-line-show-missing',candidates.length?'l4':matchRefusal??'l3',matchDetail);if(runs.some(r=>usedShows.has(r.i))||normal(items.map(i=>i.str).join(''))!==needle)return scopedHold('ordinary-primary-source-line-membership-held','l5');
   const aliases=new Set(items.map(i=>i.fontName));for(const r of runs)usedShows.add(r.i);
   lineShowGroups.push({runs,aliases,microUnits:identity.differences(runs.map(r=>r.text).join(''))});
  }
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:[...usedShows],view:view.viewBox});
  if(!marks)return hold('ordinary-primary-source-protected-inventory-held');
  const sourceUnderlineGroups=lineShowGroups.map(({runs},i)=>marks.filter(m=>(m.selectedShowIndices??m.showIndices??[m.showIndex]).every(n=>runs.some(r=>r.i===n))&&inside(m.bounds,sourceScopes[i])).map(m=>m.pathIndex));
  if(sourceUnderlineGroups.flat().length!==marks.length)return hold('ordinary-primary-source-protected-overlap-held');
  const ownPaths=new Set(sourceUnderlineGroups.flat());
  if(protectedNative.some(r=>r.kind==='vector'&&r.retainsOrthogonalText===true&&ownPaths.has(r.index)))return hold('ordinary-primary-source-protected-overlap-held');
  const protectedScopes=[...protectedNative.filter(r=>r.kind!=='vector'||!ownPaths.has(r.index)).map(r=>r.scope),...raster,...linkProof.scopes];
  if(protectedScopes.some(q=>!valid(q)))return hold('ordinary-primary-source-protected-overlap-held');
  const overlapPlan=captureAdaptiveProtectedOverlapPlans({pdfPage:pg,raw,list,view:view.viewBox,OPS,sourceScopes,protectedNative,protectedScopes,ownPaths,selectedRaw:selectedIndices,selectedShows:[...usedShows],sourceSha:edition,pageNumber:page,current:live});
  if(!overlapPlan)return hold('ordinary-primary-source-protected-overlap-held');
  const {recoveredNeighborPlan,recoveredVectorPlan,recoveredVectorEnvelopes}=overlapPlan;
  const previewMeasuredOverlap=overlapPlan.crossed>0&&!draftOnly&&!(ownerRole==='native-run-in-celsius-complete-source'&&selectedRows[0].physical&&groupMembers?.length===2);
  // In the exact independently approved pair lane only, the existing
  // bounded resource closure may preserve a genuine unrelated raster
  // after the actual complete source/raster/protected inventory proved
  // disjoint. It is the same typed graph/neutral state witness, not a
  // new resource class or image paint grant; zero own marks remain zero.
  const pairDisjointRaster=allowPairDisjointRaster===true&&raster.length>0,decorationResourceProof=marks.length>0||pairDisjointRaster;
  if(!stage('ordinary-primary-authored-font-boundary'))return null;
  const recoveredComplete=trace.out.length>192&&ownerRole==='native-run-in-celsius-complete-source'&&!!selectedRows[0].physical&&groupMembers?.length===2&&marks.length===0;
  const expectedComplete=recoveredComplete||trace.out.length>192&&typeof prepareCompleteRawOmission==='function'&&(!marks.length||ownerRole==='reviewed-native-paragraph-v1'||draftOnly)&&(!pairDisjointRaster||draftOnly);
  const expectedMicro=lineShowGroups.some(r=>r.microUnits>0);
  const retainOriginalMode=expectedMicro?false:recoveredComplete?decorationResourceProof:expectedComplete?ownerRole==='reviewed-native-paragraph-v1'||draftOnly&&decorationResourceProof:decorationResourceProof;
  const authored=await proveAdaptiveAuthoredShowFonts({source:sealed,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:[...usedShows],sourceSession:shared?sourceSession:null,...(ownerRole==='native-run-in-celsius-complete-source'&&selectedRows[0].physical?{recoveredOwner:{doc,section,physical:selectedRows[0].physical}}:{}),adaptiveDecorationResources:decorationResourceProof,retainOriginalMode,retainOriginalTargets:lineRows.map(({b},i)=>({scope:sourceScopes[i],original:b.text})),current:live,onStage:x=>stage("ordinary-primary-"+x)});
  if(!authored||authored.sourceSha!==edition||authored.pageNumber!==page||authored.sourceOnly!==true||authored.paintAuthority!==false||!Array.isArray(authored.roles)||authored.roles.length!==usedShows.size||!Number.isSafeInteger(authored.originalRefs)||authored.originalRefs<1||authored.originalRefs>1024||!live())return hold('ordinary-primary-source-font-role-held');
  let roleAt=0;const sourceRunsByLine=[];
  for(const {runs,aliases} of lineShowGroups){const matched=new Set(),lineRoles=[];
   for(const r of runs){const role=authored.roles[roleAt++];if(!role||role.index!==r.i||role.text!==r.text||!aliases.has(role.renderedFont)||typeof role.ink!=='string'||typeof role.bold!=='boolean'||typeof role.italic!=='boolean')return hold('ordinary-primary-source-font-membership-held');matched.add(role.renderedFont);const styled={text:role.text,ink:role.ink,bold:role.bold,italic:role.italic};sourceRuns.push(styled);lineRoles.push(styled);}
   if(matched.size!==aliases.size||[...aliases].some(f=>!matched.has(f)))return hold('ordinary-primary-source-font-membership-held');sourceRunsByLine.push(lineRoles);
  }
  // All ordered actual source show roles must map through the existing exact
  // semantic style planner. No equal-font inference, flattening or invented ink.
  const semanticRuns=selectedRows[0].physical?projectNativeRunInCelsiusStyleRuns(selectedRows[0].physical,sourceRuns):sourceRuns;
  if(!semanticRuns)return scopedHold('ordinary-primary-source-style-semantic-held','s1');
  let plainRefusal=null,recoveredRefusal=null,underlineRefusal=null;
  let plainStylePlan=resolveAdaptiveParagraphStyles({source:styleSource,target,runs:semanticRuns,context:styleContext,edition,page,ordinal:selectedRows[0].ordinal,approvedTargetCurrent:live,committedTarget:target,onRefusal:code=>{plainRefusal=code;}}),authoredInkPolicy=null;
  // Exact uniform authored foreground is a distinct private Preview-only
  // path. Do not replace mixed roles, underlines or protected overlaps.
  if(!plainStylePlan&&plainRefusal==='p5'&&!ownerRole&&!selectedRows[0].physical&&!marks.length&&overlapPlan.crossed===0){
   const reading=resolveUniformAdaptiveParagraphStyles({source:styleSource,target,authoredProof:authored,current:live});
   if(reading){plainStylePlan=reading.plan;authoredInkPolicy=reading.token;}
  }
  if(!plainStylePlan&&plainRefusal==='p5'&&draftOnly&&!ownerRole&&!selectedRows[0].physical&&!marks.length){
   const reading=resolveExactAuthoredLiteralStyles({source:styleSource,target,authoredProof:authored,current:live});
   if(reading){plainStylePlan=reading.plan;authoredInkPolicy=reading.token;}
  }
  if(!plainStylePlan&&ownerRole==='native-run-in-celsius-complete-source'&&selectedRows[0].physical&&groupMembers?.length===2&&!marks.length){
   const reading=resolveRecoveredAdaptiveParagraphStyles({physical:selectedRows[0].physical,authoredProof:authored,sourceRunsByLine,targets:groupMembers.map(i=>section.units[i].tr),current:live,onRefusal:code=>{recoveredRefusal=code;}});
   if(reading){plainStylePlan=reading.plan;authoredInkPolicy=reading.token;}
  }
  const stylePlan=mergeAdaptiveUnderlineStyles({source:styleSource,target,plan:plainStylePlan,marks,shows:trace.out,onRefusal:code=>{underlineRefusal=code;}});
  if(!stylePlan)return scopedHold('ordinary-primary-source-style-semantic-held',plainStylePlan?underlineRefusal??'u1':recoveredRefusal??plainRefusal??'p1');
  if(!live())return hold('ordinary-primary-source-style-semantic-held');
  const selectedItems=[];for(const [i,r] of raw.items.entries()){if(typeof r.str!=='string'||!r.str.trim())continue;const index=selectedItems.length;selectedItems.push({raw:i,item:[r.str,r.transform.slice(),r.width,r.height],index});}
  const actualSelected=selectedItems.filter(r=>selected.has(r.raw)).map(({index,item})=>({index,item}));
  if(actualSelected.length!==selected.size||!live())return hold('ordinary-primary-source-selected-items-held');
  const neutralRecordedDraft=draftOnly&&!ownerRole&&!authoredInkPolicy&&!marks.length&&!lineShowGroups.some(r=>r.microUnits>0)&&stylePlan.baseStyle?.ink==='#000000'&&Array.isArray(stylePlan.styles)&&stylePlan.styles.every(r=>r.ink==='#000000');
  const sourceRasterOps=Object.fromEntries(['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat',...((ownerRole==='native-run-in-celsius-complete-source'||recoveredVectorPlan||!ownerRole&&authoredInkPolicy||neutralRecordedDraft)?['constructPath','fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke']:[])].map(k=>[k,OPS[k]])),sourceRasterCount=raster.length;
  if(Object.values(sourceRasterOps).some(v=>!Number.isSafeInteger(v)))return null;
  const sourceShowGroups=lineShowGroups.map(g=>g.runs.map(r=>r.i)),sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,sourceShowGroups),sourceOperatorCount=list.fnArray.length;
  if(!sourceShowHashes||!Number.isSafeInteger(sourceOperatorCount)||sourceOperatorCount<1||sourceOperatorCount>6000||!live())return hold('ordinary-primary-source-paint-operators-held');
  const sourceUnderlineHashes=marks.length?sourceUnderlineGroups.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:OPS.constructPath},[g])?.[0]:[]):null;
  if(marks.length&&(sourceUnderlineHashes.some(g=>!g)||authored.originalRefs>512))return hold('ordinary-primary-source-paint-operators-held');
  const sourceMicroUnitRows=lineShowGroups.flatMap((r,i)=>r.microUnits>0?[i]:[]);
  if(sourceMicroUnitRows.length&&(marks.length||authored.originalRefs>512||trace.out.length>192))return hold('ordinary-primary-source-paint-operators-held');
  const recoveredRawPlan=recoveredComplete&&authored.originalRefs<=512?captureAdaptiveRecoveredCompleteRawPlan({doc,section,physical:selectedRows[0].physical,source:sealed,sourceSha:edition,page:pg,raw,list,OPS,annotations,sourceShowGroups,sourceShowHashes,current:live,...(authoredInkPolicy?{authoredColorProof:authored}:{})}):null;
  if(recoveredComplete&&!recoveredRawPlan)return hold('ordinary-primary-source-transcript-held');
  const useCompleteRaw=!!recoveredRawPlan||trace.out.length>192&&typeof prepareCompleteRawOmission==='function'&&(!marks.length||ownerRole==='reviewed-native-paragraph-v1'||draftOnly)&&(!pairDisjointRaster||draftOnly)&&authored.originalRefs<=512;
  const completeOmission=recoveredRawPlan?args=>prepareAdaptiveRecoveredCompleteGroupSourceOmission({...args,plan:recoveredRawPlan}):prepareCompleteRawOmission;
  if(shared&&!shared.current())return null;
  if(task){await task.destroy();task=null;}
  const targets=lineRows.map(({b},i)=>({scope:sourceScopes[i],original:b.text}));
  const soleScope=draftOnly&&!decorationResourceProof&&!sourceMicroUnitRows.length&&readAdaptiveAuthoredSoleOverprintScope(authored,{source:sealed,sourceSha:edition,pageNumber:page,targets,current:live});
  let cleanRefCount=null,cleanGraphWitness=null;
  const omit=async rows=>{if(!live())return null;const chunked=authored.originalRefs>512;const rowPaths=new Set(rows.flatMap(r=>sourceUnderlineGroups[targets.indexOf(r)]??[])),rowMarks=marks.filter(m=>rowPaths.has(m.pathIndex));const microRows=rows.some(r=>sourceMicroUnitRows.includes(targets.indexOf(r)));const q=await (microRows?prepareAdaptiveMicroUnitSourceOmission:useCompleteRaw?completeOmission:decorationResourceProof?(draftOnly&&pairDisjointRaster&&!marks.length&&hasAdaptiveAuthoredOriginalWitness(authored,true)?prepareAdaptiveOrdinaryDisjointRasterExactAdvanceOmission:prepareAdaptiveUnderlinedDisplayBoundPageOmission):chunked?prepareAdaptiveChunkedDisplayBoundPageOmission:draftOnly?prepareAdaptiveOrdinaryExactAdvanceOmission:prepareDisplayBoundPageOmission)({...(useCompleteRaw&&rows!==targets?{isolatedIndex:targets.indexOf(rows[0])}:{}),marks:rowMarks,...(draftOnly?{preserveDisjointRaster:pairDisjointRaster}:{}),...(rows===targets&&!chunked&&hasAdaptiveAuthoredOriginalWitness(authored,microRows?false:recoveredRawPlan?decorationResourceProof:useCompleteRaw?ownerRole==='reviewed-native-paragraph-v1'||draftOnly&&decorationResourceProof:decorationResourceProof)?{authoredOriginal:authored}:{}),...(soleScope?{authoredSoleOverprint:authored}:{}),source:sealed,sourceSha:edition,pageNumber:page,displayRotation:0,targets:rows,open,OPS,current:live,onStage:(x,detail)=>{if(x==='native-readback-drift'&&detail?.field&&/^[a-z-]+$/u.test(detail.field))stage('ordinary-primary-native-readback-drift-'+detail.field);if(typeof x==='string'&&x.startsWith('asp-probe-')){const ownerOrdinal=selectedRows[0]?.ordinal,ownerSHA=sha(styleSource);if(Number.isSafeInteger(ownerOrdinal)&&ownerOrdinal>=0&&ownerOrdinal<6000&&typeof ownerSHA==='string'&&/^[a-f0-9]{64}$/u.test(ownerSHA)&&live()){stage('asp-owner-'+(ownerOrdinal+1)+'-'+ownerSHA);stage(x);}return;}stage('ordinary-primary-'+x);}});if(!q||!live()||!reviewedFixedBytes(q.bytes)||q.binding.sourceSha!==edition||q.binding.pageNumber!==page||q.binding.displayRotation!==0||!same(q.binding.scopes,rows.map(t=>t.scope))||!stage("ordinary-primary-omission-hash")||await hash(q.bytes)!==q.binding.sha||!live())return null;
    if(!stage(chunked?"ordinary-primary-resource-graph-chunked":"ordinary-primary-resource-graph-direct"))return null;
    const graph=await (chunked?proveAdaptiveChunkedOmissionGraph:proveNativeOriginalResourcePreservation)({omission:q,source:sealed,sourceSha:edition,candidate:q.bytes,selectedPage:page,current:live,onRefusal:r=>{if(r&&typeof r.reason==="string"&&typeof r.phase==="string"&&Number.isSafeInteger(r.compared)&&Number.isSafeInteger(r.elapsedMs)){try{onStage?.("ordinary-primary-resource-graph-"+r.phase+"-"+r.reason);onStage?.("ordinary-primary-resource-graph-count-"+r.compared+"-ms-"+r.elapsedMs);}catch{}}}});
    if(!graph)return hold("ordinary-primary-resource-graph-held");
    if(graph.candidateSHA!==q.binding.sha)return hold("ordinary-primary-resource-graph-candidate-binding-held");
    if(graph.originalRefs!==authored.originalRefs)return hold("ordinary-primary-resource-graph-authored-ref-count-held");
    if(rows===targets&&Number.isSafeInteger(graph.candidateRefs)&&graph.candidateRefs>0&&graph.candidateRefs<=1024){cleanRefCount=graph.candidateRefs;cleanGraphWitness=readNativeCertifiedCleanGraphWitness(graph);}
    return stage("ordinary-primary-resource-graph-current")?q:hold("ordinary-primary-resource-graph-current-held");};
  if(!stage('ordinary-primary-combined-omission'))return null;const clean=await omit(targets);if(!clean||!live())return null;
  if(!live()||!reviewedFixedBytes(clean.bytes)||await hash(clean.bytes)!==clean.binding.sha||!live())return null;
  const heights=selectedRows.flatMap(r=>r.sourceBoxes.map(b=>b.h)),nominalSize=Math.min(...heights);
  // One exact independently bound isolated full PDF at a time. Keep its
  // immutable digest, not another whole-document clone per source line.
  const variants=createAdaptiveIsolatedVariantReader({count:targets.length,current:live,produce:async i=>{
   if(!stage('ordinary-primary-isolated-omission'))return null;
   const q=await omit([targets[i]]);return q&&live()&&await hash(q.bytes)===q.binding.sha&&live()?q.bytes:null;
  }});if(!variants)return null;
  if(!live()||shared&&!shared.current())return null;const token=Object.freeze({});proofs.set(token,{current:live,sourceSession:shared?sourceSession:null,recoveredNeighborPlan,recoveredVectorPlan,recoveredVectorEnvelopes,authoredInkPolicy,cleanGraphWitness,clean:copyReviewedFixedBytes(clean.bytes),readIsolated:i=>variants.read(i),data:freeze({sourceSha:edition,...(previewMeasuredOverlap?{previewMeasuredOverlap:true}:{}),...(draftOnly?{draftOnly:true,semanticApproved:false}:{}),...(!ownerRole?{sourceRowSha:selectedRows[0].owner.sourceSHA,sourceOrdinal:selectedRows[0].ordinal,sourceAnchorSha:selectedRows[0].membership.anchorSHA,...(selectedRows[0].physical?{recoveredSourceRole:selectedRows[0].physical.role}:{})}:{}),cleanSha:clean.binding.sha,cleanRefCount,targetSha:targetSHA,target,primaryTargetSHA,...(ownerRole?{ownerRole,sourceGroupSha:sha(styleSource),members:groupMembers??selectedRows.map(r=>r.ordinal),...(groupMembers?{recoveredGroupAnchorSha:selectedRows[0].membership.anchorSHA}: {})}:{}),page,sourceScopes,protectedScopes,selectedItems:actualSelected,sourceShowGroups,sourceShowHashes,sourceOperatorCount,sourceShowOpCode:OPS.showText,...(sourceMicroUnitRows.length?{sourceMicroUnitRows}:{}),...(marks.length?{sourceUnderlineGroups,sourceUnderlineHashes,sourceUnderlineOpCode:OPS.constructPath}:{}),sourceRasterOps,sourceRasterCount,...(groupMembers||!ownerRole&&authoredInkPolicy||neutralRecordedDraft?{sourceDisplayDependencyOpCode:OPS.dependency}:{}),baseStyle:stylePlan.baseStyle,styles:stylePlan.styles,nominalSize,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'})});return ordinaryAdaptivePrimarySourceCurrent(token)?token:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Separate verified whole-member source adaptation. Do not borrow an ordinary
// primary mark or divide the approved target into independent semantic rows.
export async function prepareReviewedNativeParagraphAdaptiveSource({token,doc,section,source,open,OPS,current,onStage,sourceSession=null}={}){
 let valid=true;let stageCurrent=()=>false;
 const stage=s=>{try{if(!stageCurrent())return valid=false;try{onStage?.(s);}catch{}return valid=stageCurrent()===true;}catch{return valid=false;}},hold=s=>{stage(s);return null;};
 try{
  const bytes=captureOrdinaryAdaptiveSourceBytes(source),sealed=bytes?.read();if(!sealed||sealed.length<14||sealed.length>8*1024*1024||typeof current!=='function'||typeof open!=='function'||!OPS)return null;
  stageCurrent=()=>bytes.current();if(!bytes.current()||current()!==true||!bytes.current())return null;
  const ownerPlan=readReviewedNativeParagraphAdaptiveOwner(token,doc);if(!ownerPlan||!bytes.current()||ownerPlan.page!==section?.p||doc.sections[section.p-1]!==section||section.view.rotation!==0)return hold('adaptive-group-source-owner-held');
  const edition=doc.fileDigest,page=section.p,units=section.units,unitRefs=units.slice(),view=section.view,selectedRows=[];
  const nativeOwners=nativeItemOwnershipForDocument(doc,page)?.rows;if(!nativeOwners||!ownerPlan.current()||!bytes.current())return hold('adaptive-group-source-native-owner-held');
  for(const ordinal of ownerPlan.ordinals){
   const u=units[ordinal],owner=nativeOwners[ordinal];
   if(!u||u.tr!==null||u.text!==u.orig||owner?.role!=='native-extraction-source-items-only'||sha(u.orig)!==owner.sourceSHA||!Array.isArray(u.boxes)||!u.boxes.length||u.boxes.length>20||u.boxes.some(b=>b.noOverlay)||owner.lineItemSHAs.length!==u.boxes.length)return hold('adaptive-group-source-member-held');
   const sourceBoxes=u.boxes.slice(),membership=sourceBoxes.length>1?readNativeOwnedMultilineLineIndices(nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal}):null;
   if(sourceBoxes.length>1&&(!membership||!same(membership.lines.flatMap(l=>l.indices),owner.indices)))return hold('adaptive-group-source-multiline-held');
   selectedRows.push({ordinal,u,owner,membership,sourceBoxes,stamp:JSON.stringify(owner),source:u.orig});
  }
  const sourceScopes=selectedRows.flatMap(r=>r.sourceBoxes.map(box)),sourceIndices=selectedRows.flatMap(r=>r.owner.indices);
  if(sourceScopes.length<2||sourceScopes.length>24||!sourceScopes.every(q=>validBoxInPage(q,view.viewBox))||sourceScopes.some((q,i)=>sourceScopes.some((v,j)=>j!==i&&overlap(q,v)))||sourceIndices.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=sourceIndices[i-1])||selectedRows.map(r=>r.source).join(' ')!==ownerPlan.source)return hold('adaptive-group-source-union-held');
  const stamp=JSON.stringify([view.viewBox,sourceScopes,ownerPlan.role,ownerPlan.ordinals,ownerPlan.sourceSHA,ownerPlan.targetSHA]);
  const structural=()=>{try{
   const rows=nativeItemOwnershipForDocument(doc,page)?.rows;
   return bytes.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.view===view&&section.units===units&&units.length===unitRefs.length&&unitRefs.every((v,i)=>v===units[i])&&selectedRows.every(r=>{
    const u=units[r.ordinal],m=r.membership?readNativeOwnedMultilineLineIndicesAndOwner(r.membership,{doc,page,ordinal:r.ordinal}):null;
    return u===r.u&&u.tr===null&&u.orig===r.source&&u.text===r.source&&u.boxes.length===r.sourceBoxes.length&&r.sourceBoxes.every((v,i)=>v===u.boxes[i])&&JSON.stringify(rows?.[r.ordinal])===r.stamp&&(!r.membership||m?.receipt===r.membership&&JSON.stringify(m.owner)===r.stamp);
   })&&JSON.stringify([view.viewBox,selectedRows.flatMap(r=>r.u.boxes.map(box)),ownerPlan.role,ownerPlan.ordinals,ownerPlan.sourceSHA,ownerPlan.targetSHA])===stamp&&bytes.current();
  }catch{return false;}};
  const live=()=>{try{return valid=valid&&structural()&&current()===true&&structural()&&ownerPlan.current()===true&&structural();}catch{return valid=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return hold('adaptive-group-source-binding-held');
  if(!stage('adaptive-group-source-current'))return null;
  const first=ownerPlan.ordinals[0],last=ownerPlan.ordinals.at(-1),lines=units.map(u=>u.text),styleContext={prev:lines[first-1],prev2:lines[first-2],next:lines[last+1],next2:lines[last+2]};
  return await prepareAdaptiveSourcePhysical({sourceSession,source,sealed,live,stage,hold,doc,section,page,edition,selectedRows,sourceScopes,target:ownerPlan.target,targetSHA:ownerPlan.targetSHA,styleSource:ownerPlan.source,styleContext,primaryTargetSHA:ownerPlan.targetSHA,ownerRole:ownerPlan.role,prepareCompleteRawOmission:ownerPlan.prepareCompleteRawOmission,open,OPS,onStage});
 }catch{return null;}
}
const validBoxInPage=(q,v)=>valid(q)&&inside(q,v);
