// Test-only source adapter for ordinary primary native paragraph reflow.
// No worker/host/display/save authority; caller must supply the actual live
// ordinary BODY commit lease and independent adaptive carrier proof.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {createAdaptiveIsolatedVariantReader} from './adaptive-isolated-variant-reader.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {resolveAdaptiveParagraphStyles,mergeAdaptiveUnderlineStyles} from './pdf-adaptive-paragraph-style.mjs';
import {renderText,verifySavedProcedure} from './core.mjs';
import {screenClosedSourceOnlyDraft,screenReviewedStandaloneSourceOnlyDraft,screenReconstructedConditionalWholePrimaryDraft,compatibleReviewedParagraphTerms} from './source-semantic-group.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget} from './publisher-residue-tool-relations.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForPage,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,nativeOwnedPrimaryLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner,nativeSingleLineRawSourceMatches} from './native-item-ownership.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,prepareDisplayBoundPageOmission,prepareAdaptiveMicroUnitSourceOmission,prepareAdaptiveReviewedCompletePairSourceOmission,prepareAdaptiveUnderlinedDisplayBoundPageOmission,prepareAdaptiveChunkedDisplayBoundPageOmission,proveAdaptiveChunkedOmissionGraph,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks,retainedHeadingProtectedOverlap} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
import {readReviewedNativeParagraphAdaptiveOwner} from './native-paragraph-physical-runtime.mjs';
import {captureRetainedHeadingOpticalPlan} from './native-retained-heading-optical.mjs';
import {matchesBundledApprovedCompleteNativeProse,readCurrentReviewedPairPhysicalCandidate} from './reviewed-pair-bundled.mjs';
const proofs=new WeakMap();
// Byte-only lease: no semantic, owner, target, render or placement authority.
export function captureOrdinaryAdaptiveSourceBytes(source){
 try{if(!reviewedFixedBytes(source))return null;const sealed=copyReviewedFixedBytes(source);let valid=true;
 const current=()=>{if(!valid)return false;try{return valid=equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
 return current()?Object.freeze({current,read:()=>current()?copyReviewedFixedBytes(sealed):null}):null;
 }catch{return null;}
}
const freeze=o=>{if(o&&typeof o==='object'&&!ArrayBuffer.isView(o)){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
export function ordinaryAdaptivePrimarySourceCurrent(token){try{return proofs.get(token)?.current()===true;}catch{return false;}}
export function readAdaptiveParagraphSource(token){try{const p=proofs.get(token);if(!p||p.current()!==true)return null;const data=freeze({...p.data,cleanPdf:copyReviewedFixedBytes(p.clean),isolatedCount:p.data.sourceScopes.length,readIsolatedClean:i=>p.readIsolated(i),current:()=>ordinaryAdaptivePrimarySourceCurrent(token)});return p.current()===true?data:null;}catch{return null;}}
export function readOrdinaryAdaptivePrimarySource(token){const p=proofs.get(token);return p&&!p.data.ownerRole?readAdaptiveParagraphSource(token):null;}
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const stableLine=(page,ordinal,tile,b,indices,raw)=>sha(JSON.stringify(['native-line-source-v1',page,ordinal,tile,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),indices,indices.map(i=>['str','dir','transform','width','height','hasEOL'].map(k=>own(raw.items[i],k)))]));
// Candidate selection only. Renderer must rebind the private original
// reconstructed group, exact current target and all native physical owners.
export function resolveOrdinaryPrimaryAdaptiveTarget({source,committed,mark,nativeLines,ordinal,context,terms,profile,onReason}={}){
 const held=reason=>{try{onReason?.('adaptive-primary-target-'+reason+'-held');}catch{}return null;};
 try{
  if(typeof source!=='string'||typeof committed!=='string'||!source||source===committed||
   !mark||mark.primaryOnly!==true||mark.nativeOnly===true||mark.paintAuthority!==false||mark.literal!==false)return held('scope');
  if(mark.sourceSHA!==sha(source)||mark.targetSHA!==sha(mark.text)||committed!==mark.text||!Array.isArray(nativeLines)||nativeLines[ordinal]!==source||
   nativeLines.filter(x=>typeof x==='string'&&x.replace(/\s+/gu,' ').trim()===source.replace(/\s+/gu,' ').trim()).length!==1)return held('identity');
  const relation=readApprovedDomainRelation(source,nativeLines,context),good=!translationIssues(source,committed,context?.maintenanceContext).length&&
   printedNumericInvariant(source,committed).exact&&acceptsApprovedEtchText(source,committed)&&acceptsApprovedBrandText(source,committed);
  if(!good)return held('quality');if(typeof relation==='string'&&relation!==committed)return held('relation');
  if(relation===committed)return Object.freeze({canonical:committed,target:committed,variant:false,kind:'closed-relation',retainedHeading:/^(?:[A-Za-z][A-Za-z0-9®™-]*\s+){2,8}SCHEDULED PM:$/iu.test(source)});
  // Exact reconstructed whole group, never a separate OCR fragment or
  // provider draft. Independently screen its complete original grammar
  // and current relevant glossary using only the committed exact target.
  const maintenance=context?.maintenanceContext===true||context?.documentMaintenanceContext===true;
  if(!compatibleReviewedParagraphTerms(terms,profile,source))return held('terms');
  if(screenClosedSourceOnlyDraft(source,committed,{maintenance})||screenReviewedStandaloneSourceOnlyDraft(source,committed,{maintenance})||screenReconstructedConditionalWholePrimaryDraft(source,committed,{maintenance}))
   return Object.freeze({canonical:committed,target:committed,variant:false,kind:'reviewed-whole-primary'});
  return held('grammar');
 }catch{return held('exception');}
}
export async function prepareOrdinaryPrimaryAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget}={}){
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
  if(found?.length!==1||!mark||mark.primaryOnly!==true||mark.nativeOnly===true||mark.paintAuthority!==false||u.tr!==null||u.orig!==u.text||sha(u.orig)!==owner.sourceSHA||owner.role!=='native-extraction-source-items-only'||u.boxes.length<1||u.boxes.length>20||owner.lineItemSHAs.length!==u.boxes.length||u.boxes.some(b=>b.noOverlay)||sha(mark.text)!==mark.targetSHA)return null;
  // The historical marker binds source ownership, not necessarily the
  // current chosen Chinese. Each admitted role independently reproves the
  // exact current closed relation or whole reconstructed primary reading.
  const nativeLines=section.units.map(v=>v.text),profileContext=context;
  if(!profileContext||profileContext.nativeDocumentRef!==doc||profileContext.nativeSectionRef!==section||profileContext.nativePageUnits!==section.units||profileContext.nativePageView!==section.view||profileContext.nativePageRotation!==section.view.rotation||profileContext.documentDigest!==edition||profileContext.sourcePage!==page||profileContext.sourceOrdinal!==ordinal||!same(profileContext.nativePageLines,nativeLines)||Object.getPrototypeOf(terms)!==Map.prototype||!byteLease.current())return null;
  const termDescriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),userKeys=termDescriptor?.value;
  if(termDescriptor&&!Object.hasOwn(termDescriptor,'value')||!termDescriptor&&'userKeys' in terms||userKeys!==undefined&&Object.getPrototypeOf(userKeys)!==Set.prototype)return null;
  const contextKeys=['sourcePage','sourceOrdinal','documentDigest','documentScope','nativePageRotation','maintenanceContext','chamberScope'],contextStamp=JSON.stringify(contextKeys.map(k=>own(profileContext,k)));
  const termShape=()=>JSON.stringify([...Map.prototype.entries.call(terms)]),userShape=()=>JSON.stringify(userKeys===undefined?[]:[...Set.prototype.values.call(userKeys)]),termStamp=termShape(),userStamp=userShape();
  const termsCurrent=()=>{try{const d=Object.getOwnPropertyDescriptor(terms,'userKeys');return Object.getPrototypeOf(terms)===Map.prototype&&!!d===!!termDescriptor&&(!d||Object.hasOwn(d,'value')&&d.value===userKeys)&&(!d&&!('userKeys' in terms)||!!d)&&termShape()===termStamp&&userShape()===userStamp&&!(userKeys!==undefined&&[...Set.prototype.values.call(userKeys)].some(k=>typeof k!=='string'||!k||u.orig.toLowerCase().includes(k.toLowerCase())))&&same(section.units.map(v=>v.text),nativeLines)&&profileContext.nativeDocumentRef===doc&&profileContext.nativeSectionRef===section&&profileContext.nativePageUnits===section.units&&profileContext.nativePageView===section.view&&same(profileContext.nativePageLines,nativeLines)&&JSON.stringify(contextKeys.map(k=>own(profileContext,k)))===contextStamp;}catch{return false;}};
  if(!termsCurrent())return null;
  const membership=readNativeOwnedMultilineLineIndices(nativeOwnedPrimaryLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal});if(!byteLease.current()||!membership||!same(membership.lines.flatMap(l=>l.indices),owner.indices)||membership.lines.length!==u.boxes.length)return null;
  const sourceScopes=u.boxes.map(box),sourceBoxes=u.boxes.slice(),unitRefs=section.units.slice(),scopeStamp=JSON.stringify([section.view.viewBox,sourceScopes,owner.sourceSHA,owner.geometrySHA,owner.indices,mark.sourceSHA,mark.targetSHA,membership.anchorSHA]);
  if(!sourceScopes.every(q=>valid(q)&&inside(q,section.view.viewBox)))return null;
  const live=()=>{if(!validLease)return false;try{if(!byteLease.current()||current()!==true||!byteLease.current()||!termsCurrent())return validLease=false;const checked=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal});if(!byteLease.current()||!checked)return validLease=false;const now=checked.owner,m=checked.receipt;return validLease=doc.sections[page-1]===section&&unitRefs.length===section.units.length&&unitRefs.every((v,i)=>v===section.units[i])&&section.units[ordinal]===u&&u.boxes.length===sourceBoxes.length&&sourceBoxes.every((v,i)=>v===u.boxes[i])&&u.tr===null&&readPublicPrimaryBodyReading(u)===mark&&readGroups()===groups&&m===membership&&JSON.stringify([section.view.viewBox,u.boxes.map(box),now?.sourceSHA,now?.geometrySHA,now?.indices,mark.sourceSHA,mark.targetSHA,m.anchorSHA])===scopeStamp&&byteLease.current();}catch{return validLease=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return null;
  if(!stage('ordinary-primary-current-target'))return null;
  const neighbors={prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]};
  const relation=readApprovedDomainRelation(u.orig,nativeLines,profileContext),publisher=readPublisherResidueToolRelation(u.orig.replace(/\s+/gu,' ').trim(),neighbors);
  const old=typeof relation==='string'&&relation===publisher?resolvePublisherResidueToolCommittedTarget(u.orig.replace(/\s+/gu,' ').trim(),neighbors,committedTarget??relation):null;
  const chosen=old??resolveOrdinaryPrimaryAdaptiveTarget({source:u.orig,committed:committedTarget,mark,nativeLines,ordinal,context:profileContext,terms,profile:detectDocumentProfile(doc.sections),onReason:stage});
  if(!chosen||chosen.variant&&(chosen.target!==mark.text||sha(chosen.target)!==mark.targetSHA)||!live())return null;
  if(!old){
   const proof=doc.publicReconstructedBodyReadingAt(page),readings=proof?.readings?.filter(r=>r.source===u.orig&&r.sourceSHA===owner.sourceSHA&&r.target===chosen.target&&r.targetSHA===mark.targetSHA);
   if(readings?.length!==1||readings[0].sourceOnly!==true||readings[0].paintAuthority!==false||readings[0].automaticStore!==false||!live())return null;
   if(sourceScopes.some((q,i)=>sourceScopes.some((p,j)=>i!==j&&overlap(q,p))))return null;
  }
  if(old||chosen.kind==='closed-relation'){
   let attempts=0,result;try{result=await renderText(u.orig,terms,()=>{attempts++;throw Error('ordinary adaptive target must not infer');},profileContext);}catch{return null;}
   const good=t=>!translationIssues(u.orig,t,profileContext.maintenanceContext).length&&printedNumericInvariant(u.orig,t).exact&&acceptsApprovedEtchText(u.orig,t)&&acceptsApprovedBrandText(u.orig,t);
   if(attempts||!live()||result?.text!==relation||result?.untranslated||result?.review||result?.issue||result?.verifiedProcedure!==true||!good(relation)||!good(chosen.target)||!await verifySavedProcedure(u.orig,relation,terms,profileContext)||!live())return null;
  }
  const target=chosen.target,targetSHA=sha(target);if(!targetSHA||!live())return null;
  return await prepareAdaptiveSourcePhysical({source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes}],sourceScopes,target,targetSHA,styleSource:u.orig,styleContext:neighbors,primaryTargetSHA:mark.targetSHA,allowPairDisjointRaster:!old,preserveHeadingDecoration:chosen.retainedHeading===true,open,OPS,onStage});
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Exact committed ordinary BODY reviewed-pair lane. This is not a public
// target proposal: only a freshly reminted private bundled receipt with
// the same original owner, current terms and actual unit.tr may enter.
export async function prepareReviewedCompletePairAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget,receipt}={}){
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
  return await prepareAdaptiveSourcePhysical({source,sealed,live,stage,hold,doc,section,page,edition,selectedRows:[{ordinal,owner,membership,sourceBoxes}],sourceScopes,target,targetSHA:policy.targetSHA,styleSource:sourceText,styleContext:neighbors,primaryTargetSHA:policy.targetSHA,allowPairDisjointRaster:true,prepareCompleteRawOmission:args=>live()?prepareAdaptiveReviewedCompletePairSourceOmission({...args,doc,unit:u,receipt,terms,current:()=>live()&&args.current()===true&&live()}):null,open,OPS,onStage});
 }catch{return null;}
}

// Shared physical tail: callers enter only after their distinct native semantic
// and current-owner leases have succeeded. No public arbitrary owner-plan API.
async function prepareAdaptiveSourcePhysical({source,sealed,live,stage,hold,doc,section,page,edition,selectedRows,sourceScopes,target,targetSHA,styleSource,styleContext,primaryTargetSHA,ownerRole,allowPairDisjointRaster=false,preserveHeadingDecoration=false,prepareCompleteRawOmission,open,OPS,onStage}){
 let task;try{
  if(!stage('ordinary-primary-source-style'))return null;
  task=open(copyReviewedFixedBytes(sealed),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise,pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),ex=await extractNativePdfPageText({pg,raw,view,p:page,OPS}),independent=ex.section,proofRows=nativeItemOwnershipForPage(independent)?.rows;
  if(!live()||pdf.numPages!==doc.sections.length||pg.rotate!==0||!same(view.viewBox,section.view.viewBox)||!proofRows)return hold('ordinary-primary-source-rebind-held');
  const lineRows=[],selectedIndices=[];
  for(const row of selectedRows){
   const {ordinal,owner,membership,sourceBoxes}=row,other=independent.units[ordinal],proof=proofRows[ordinal];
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
  if(!live()||lineRows.length!==sourceScopes.length||!same(lineRows.map(r=>box(r.b)),sourceScopes)||selectedIndices.some((n,i)=>i&&n<=selectedIndices[i-1]))return hold('ordinary-primary-source-rebind-held');
  const selected=new Set(selectedIndices),protectedNative=atomicSourceProtectedGeometry(raw,selected,list,view.viewBox,OPS,{fillGeometry:true,records:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),annotations=await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,paints,Array.isArray(annotations)?annotations.length:null);
  if(!protectedNative||!Array.isArray(annotations)||annotations.length||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!live())return hold('ordinary-primary-source-protected-inventory-held');
  const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);if(!trace)return hold('ordinary-primary-source-transcript-held');
  const sourceRuns=[],usedShows=new Set(),lineShowGroups=[];
  for(const [tile,{b,indices}] of lineRows.entries()){
   const scope=sourceScopes[tile],identity=compileNativeMicroUnitIdentity(b.text),needle=normal(b.text),candidates=[];if(!identity)return hold('ordinary-primary-source-line-show-missing');
   for(let i=0;i<trace.out.length;i++){let text='',runs=[];for(let j=i;j<Math.min(i+24,trace.out.length);j++){const q=trace.out[j],part=normal(q.text);if(!part){if(j===i)break;continue;}if(!q.eligible||!inside(q.bounds,scope,.25))break;text+=part;runs.push(q);if(identity.exact(text)){candidates.push(runs);break;}if(!identity.prefix(text))break;}}
   const runs=candidates.length===1?candidates[0]:null,items=indices.map(i=>raw.items[i]);
   if(!runs)return hold(candidates.length?'ordinary-primary-source-line-show-ambiguous':'ordinary-primary-source-line-show-missing');if(runs.some(r=>usedShows.has(r.i))||normal(items.map(i=>i.str).join(''))!==needle)return hold('ordinary-primary-source-line-membership-held');
   const aliases=new Set(items.map(i=>i.fontName));for(const r of runs)usedShows.add(r.i);
   lineShowGroups.push({runs,aliases,microUnits:identity.differences(runs.map(r=>r.text).join(''))});
  }
  const authoredMarks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:[...usedShows],view:view.viewBox});
  if(!authoredMarks)return hold('ordinary-primary-source-protected-inventory-held');
  const retainHeading=preserveHeadingDecoration===true&&sourceScopes.length===1&&lineRows.length===1&&retainedHeadingProtectedOverlap({sourceScope:sourceScopes[0],baseline:lineRows[0].b.y,height:lineRows[0].b.h,protectedRecords:protectedNative,raster,list,OPS});
  const marks=retainHeading?[]:authoredMarks;
  const sourceUnderlineGroups=lineShowGroups.map(({runs},i)=>marks.filter(m=>(m.selectedShowIndices??m.showIndices??[m.showIndex]).every(n=>runs.some(r=>r.i===n))&&inside(m.bounds,sourceScopes[i])).map(m=>m.pathIndex));
  if(sourceUnderlineGroups.flat().length!==marks.length)return hold('ordinary-primary-source-protected-overlap-held');
  const ownPaths=new Set(sourceUnderlineGroups.flat()),protectedScopes=[...protectedNative.filter(r=>r.kind!=='vector'||!ownPaths.has(r.index)).map(r=>r.scope),...raster];
  if(protectedScopes.some(q=>!valid(q))||!retainHeading&&sourceScopes.some(q=>protectedScopes.some(r=>overlap(q,r))))return hold('ordinary-primary-source-protected-overlap-held');
  if(retainHeading&&!stage('ordinary-primary-heading-retained-measured-required'))return null;
  // In the exact independently approved primary or pair lane, the existing
  // bounded resource closure may preserve a genuine unrelated raster
  // after the actual complete source/raster/protected inventory proved
  // disjoint. It is the same typed graph/neutral state witness, not a
  // new resource class or image paint grant; zero own marks remain zero.
  const pairDisjointRaster=allowPairDisjointRaster===true&&raster.length>0,decorationResourceProof=retainHeading||marks.length>0||pairDisjointRaster;
  if(!stage('ordinary-primary-authored-font-boundary'))return null;
  const authored=await proveAdaptiveAuthoredShowFonts({source:sealed,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:[...usedShows],adaptiveDecorationResources:decorationResourceProof,current:live,onStage:x=>stage("ordinary-primary-"+x)});
  if(!authored||authored.sourceSha!==edition||authored.pageNumber!==page||authored.sourceOnly!==true||authored.paintAuthority!==false||!Array.isArray(authored.roles)||authored.roles.length!==usedShows.size||!Number.isSafeInteger(authored.originalRefs)||authored.originalRefs<1||authored.originalRefs>1024||!live())return hold('ordinary-primary-source-font-role-held');
  let roleAt=0;
  for(const {runs,aliases} of lineShowGroups){const matched=new Set();
   for(const r of runs){const role=authored.roles[roleAt++];if(!role||role.index!==r.i||role.text!==r.text||!aliases.has(role.renderedFont)||typeof role.ink!=='string'||typeof role.bold!=='boolean'||typeof role.italic!=='boolean')return hold('ordinary-primary-source-font-membership-held');matched.add(role.renderedFont);sourceRuns.push({text:role.text,ink:role.ink,bold:role.bold,italic:role.italic});}
   if(matched.size!==aliases.size||[...aliases].some(f=>!matched.has(f)))return hold('ordinary-primary-source-font-membership-held');
  }
  // All ordered actual source show roles must map through the existing exact
  // semantic style planner. No equal-font inference, flattening or invented ink.
  const plainStylePlan=resolveAdaptiveParagraphStyles({source:styleSource,target,runs:sourceRuns,context:styleContext,edition,page,ordinal:selectedRows[0].ordinal,approvedTargetCurrent:live,committedTarget:target});
  const stylePlan=mergeAdaptiveUnderlineStyles({source:styleSource,target,plan:plainStylePlan,marks,shows:trace.out});
  if(!stylePlan||!live())return hold('ordinary-primary-source-style-semantic-held');
  const selectedItems=[];for(const [i,r] of raw.items.entries()){if(typeof r.str!=='string'||!r.str.trim())continue;const index=selectedItems.length;selectedItems.push({raw:i,item:[r.str,r.transform.slice(),r.width,r.height],index});}
  const actualSelected=selectedItems.filter(r=>selected.has(r.raw)).map(({index,item})=>({index,item}));
  if(actualSelected.length!==selected.size||!live())return hold('ordinary-primary-source-selected-items-held');
  const sourceRasterOps=Object.fromEntries(['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'].map(k=>[k,OPS[k]])),sourceRasterCount=raster.length;
  if(Object.values(sourceRasterOps).some(v=>!Number.isSafeInteger(v)))return null;
  const sourceShowGroups=lineShowGroups.map(g=>g.runs.map(r=>r.i)),sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,sourceShowGroups),sourceOperatorCount=list.fnArray.length;
  if(!sourceShowHashes||!Number.isSafeInteger(sourceOperatorCount)||sourceOperatorCount<1||sourceOperatorCount>6000||!live())return hold('ordinary-primary-source-paint-operators-held');
  const sourceUnderlineHashes=marks.length?sourceUnderlineGroups.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:OPS.constructPath},[g])?.[0]:[]):null;
  if(marks.length&&(sourceUnderlineHashes.some(g=>!g)||authored.originalRefs>512))return hold('ordinary-primary-source-paint-operators-held');
  const sourceMicroUnitRows=lineShowGroups.flatMap((r,i)=>r.microUnits>0?[i]:[]);
  if(sourceMicroUnitRows.length&&(marks.length||authored.originalRefs>512||trace.out.length>192))return hold('ordinary-primary-source-paint-operators-held');
  const useCompleteRaw=trace.out.length>192&&typeof prepareCompleteRawOmission==='function'&&(!marks.length||ownerRole==='reviewed-native-paragraph-v1')&&!pairDisjointRaster&&authored.originalRefs<=512;
  const retainedHeadingOpticalPlan=retainHeading&&!ownerRole?captureRetainedHeadingOpticalPlan({page:pg,raw,list,view:view.viewBox,OPS,sourceScope:sourceScopes[0],selectedRaw:[...selected].sort((a,b)=>a-b),selectedShows:[...usedShows].sort((a,b)=>a-b),baseline:lineRows[0].b.y,height:lineRows[0].b.h,sourceSha:edition,pageNumber:page,annotations,current:live,onStage:x=>stage('ordinary-primary-heading-optical-'+x)}):null;
  if(retainHeading&&!stage(retainedHeadingOpticalPlan?'ordinary-primary-heading-optical-plan-current':'ordinary-primary-heading-optical-plan-held'))return null;
  await task.destroy();task=null;
  const targets=lineRows.map(({b},i)=>({scope:sourceScopes[i],original:b.text}));
  let cleanRefCount=null;
  const omit=async rows=>{if(!live())return null;const chunked=authored.originalRefs>512;const rowPaths=new Set(rows.flatMap(r=>sourceUnderlineGroups[targets.indexOf(r)]??[])),rowMarks=marks.filter(m=>rowPaths.has(m.pathIndex));const microRows=rows.some(r=>sourceMicroUnitRows.includes(targets.indexOf(r)));const q=await (microRows?prepareAdaptiveMicroUnitSourceOmission:useCompleteRaw?prepareCompleteRawOmission:decorationResourceProof?prepareAdaptiveUnderlinedDisplayBoundPageOmission:chunked?prepareAdaptiveChunkedDisplayBoundPageOmission:prepareDisplayBoundPageOmission)({...(useCompleteRaw&&rows!==targets?{isolatedIndex:targets.indexOf(rows[0])}:{}),marks:rowMarks,source:sealed,sourceSha:edition,pageNumber:page,displayRotation:0,targets:rows,open,OPS,current:live,onStage:x=>stage('ordinary-primary-'+x)});if(!q||!live()||!reviewedFixedBytes(q.bytes)||q.binding.sourceSha!==edition||q.binding.pageNumber!==page||q.binding.displayRotation!==0||!same(q.binding.scopes,rows.map(t=>t.scope))||!stage("ordinary-primary-omission-hash")||await hash(q.bytes)!==q.binding.sha||!live())return null;
    if(!stage(chunked?"ordinary-primary-resource-graph-chunked":"ordinary-primary-resource-graph-direct"))return null;
    const graph=await (chunked?proveAdaptiveChunkedOmissionGraph:proveNativeOriginalResourcePreservation)({omission:q,source:sealed,sourceSha:edition,candidate:q.bytes,selectedPage:page,current:live,onRefusal:r=>{if(r&&typeof r.reason==="string"&&typeof r.phase==="string"&&Number.isSafeInteger(r.compared)&&Number.isSafeInteger(r.elapsedMs)){try{onStage?.("ordinary-primary-resource-graph-"+r.phase+"-"+r.reason);onStage?.("ordinary-primary-resource-graph-count-"+r.compared+"-ms-"+r.elapsedMs);}catch{}}}});
    if(!graph)return hold("ordinary-primary-resource-graph-held");
    if(graph.candidateSHA!==q.binding.sha)return hold("ordinary-primary-resource-graph-candidate-binding-held");
    if(graph.originalRefs!==authored.originalRefs)return hold("ordinary-primary-resource-graph-authored-ref-count-held");
    if(rows===targets&&Number.isSafeInteger(graph.candidateRefs)&&graph.candidateRefs>0&&graph.candidateRefs<=1024)cleanRefCount=graph.candidateRefs;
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
  if(!live())return null;const token=Object.freeze({});proofs.set(token,{current:live,clean:copyReviewedFixedBytes(clean.bytes),readIsolated:i=>variants.read(i),data:freeze({sourceSha:edition,...(!ownerRole?{sourceRowSha:selectedRows[0].owner.sourceSHA,sourceOrdinal:selectedRows[0].ordinal,sourceAnchorSha:selectedRows[0].membership.anchorSHA}:{}),cleanSha:clean.binding.sha,cleanRefCount,targetSha:targetSHA,target,primaryTargetSHA,...(ownerRole?{ownerRole,sourceGroupSha:sha(styleSource),members:selectedRows.map(r=>r.ordinal)}:{}),page,sourceScopes,protectedScopes,...(retainedHeadingOpticalPlan?{retainedHeadingOpticalPlan}:{}),selectedItems:actualSelected,sourceShowGroups,sourceShowHashes,sourceOperatorCount,sourceShowOpCode:OPS.showText,...(sourceMicroUnitRows.length?{sourceMicroUnitRows}:{}),...(marks.length?{sourceUnderlineGroups,sourceUnderlineHashes,sourceUnderlineOpCode:OPS.constructPath}:{}),sourceRasterOps,sourceRasterCount,baseStyle:stylePlan.baseStyle,styles:stylePlan.styles,nominalSize,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'})});return ordinaryAdaptivePrimarySourceCurrent(token)?token:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Separate verified whole-member source adaptation. Do not borrow an ordinary
// primary mark or divide the approved target into independent semantic rows.
export async function prepareReviewedNativeParagraphAdaptiveSource({token,doc,section,source,open,OPS,current,onStage}={}){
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
  return await prepareAdaptiveSourcePhysical({source,sealed,live,stage,hold,doc,section,page,edition,selectedRows,sourceScopes,target:ownerPlan.target,targetSHA:ownerPlan.targetSHA,styleSource:ownerPlan.source,styleContext,primaryTargetSHA:ownerPlan.targetSHA,ownerRole:ownerPlan.role,prepareCompleteRawOmission:ownerPlan.prepareCompleteRawOmission,open,OPS,onStage});
 }catch{return null;}
}
const validBoxInPage=(q,v)=>valid(q)&&inside(q,v);
