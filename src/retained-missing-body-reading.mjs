// Reading-only recovery. Never author source, native group, placement, Save,
// or automatic learned approval. A prior held ordinary row can attempt the
// existing document-local translation provider once for this exact revision.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedLiteralPolicy,printedNumericInvariant} from './printed-literal-policy.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {translationIssues} from './translation-quality.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {renderText} from './core.mjs';
import {readCompleteRetainedProcedure,readOrdinaryReviewedSingletonProcedure,readOrdinaryReviewedCrossPageSuffix} from './complete-retained-procedure.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {readMaintenanceMethodContinuation} from './maintenance-method-continuation.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import reconstructed from './public-reconstructed-body-catalog.json' with {type:'json'};
import reviewed from './reviewed-complete-native-source-groups.json' with {type:'json'};
const attempts=new WeakMap(), exclusions=new Map();
// Conservative denial only: exact original edition/page/row hash from
// installed special catalog(s). No historical target or group authority.
function exclude(edition,page,row){
 if(!Number.isSafeInteger(row?.index)||typeof row.sourceSHA!=='string')return;
 const key=edition+':'+page+':'+row.index;
 let set=exclusions.get(key);if(!set)exclusions.set(key,set=new Set());set.add(row.sourceSHA);
}
function walk(edition,page,value){
 if(!value||typeof value!=='object')return;
 exclude(edition,page,value);for(const v of Object.values(value))walk(edition,page,v);
}
for(const p of [...reconstructed,...reviewed.pages,...(reviewed.sourceShapeVariants??[])])walk(p.edition,p.page,p);
for(const g of reviewed.crossPageGroups??[])for(const r of [g.left,g.right])if(r)walk(g.edition,r.page,r);
export function retainedSpecialRowExcluded(edition,page,ordinal,source){
 return exclusions.get(edition+':'+page+':'+ordinal)?.has(sha(source))===true;
}
// The special catalogue also names complete standalone members. A
// full deterministic grammatical reading may reuse only one such original
// native owner when its exact installed source and group metadata agree.
// Never reclassify a partial nativeIndices group or cross-page fragment.
function completeSpecialStandalone({edition,page,ordinal,source,lines}){
 const sourceSHA=sha(source);
 const native=[...reviewed.pages,...(reviewed.sourceShapeVariants??[])].filter(p=>p.edition===edition&&p.page===page).flatMap(p=>p.groups??[]);
 const exactNeighbor=g=>g.previousSHA===(lines[ordinal-1]===undefined?null:sha(lines[ordinal-1]))&&g.nextSHA===(lines[ordinal+1]===undefined?null:sha(lines[ordinal+1]));
 const nativeOwn=native.filter(g=>g.rows?.some(r=>r.index===ordinal&&r.sourceSHA===sourceSHA));
 const rec=reconstructed.filter(p=>p.edition===edition&&p.page===page&&p.nativeGroups===true&&p.affected?.some(r=>r.index===ordinal&&r.sourceSHA===sourceSHA));
 if(nativeOwn.some(g=>g.rows.length!==1)||rec.some(p=>p.members?.some(m=>m.nativeIndices?.includes(ordinal))))return false;
 return nativeOwn.some(g=>g.rows.length===1&&g.sourceSHA===sourceSHA&&exactNeighbor(g))||rec.some(p=>p.members.filter(m=>m.index===ordinal&&m.sourceSHA===sourceSHA&&!m.nativeIndices).length===1);
}
export async function resolveRetainedMissingBodyDraft({job,doc,section,ordinal,unit,owner,context,revisionKey,unresolved,excluded,recorded,qualityRejected=false,installedSourceCurrent,current,resolve}={}){
 try{
  if(!job||typeof job!=='object'||job.doc!==doc||!unit||!owner||typeof revisionKey!=='string'||typeof current!=='function'||typeof installedSourceCurrent!=='function'||typeof resolve!=='function'||unresolved!==true||excluded!==false)return null;
  const source=unit.orig,edition=doc.fileDigest,page=section.p,units=section.units,sourceSHA=sha(source);
  if(typeof source!=='string'||source!==unit.text||!/[A-Za-z]{2}/u.test(source)||/[\ufffd\u0000-\u0008]/u.test(source)||!sourceSHA||unit.tr!=null||section.view?.rotation!==0||!unit.boxes?.length||unit.boxes.some(b=>b.noOverlay===true)||printedLiteralPolicy(source,context).preserve||retainedSpecialRowExcluded(edition,page,ordinal,source))return null;
  // A current retained reading containing substantive translated prose
  // is not a blank. Leave its existing group/quality review intact rather
  // than blindly replacing a historical Chinese draft via inference.
  if(typeof recorded!=='string')return null;
  if(recorded!==source&&recorded.trim()!==''&&/\p{Script=Han}/u.test(recorded)){
   const w=printedNumericInvariant(source,recorded),concrete=guardDomainSenseDraft(source,{text:recorded}).issue||!w.identifiersMatch||!w.valuesMatch||!w.operatorsMatch||!w.measurementsMatch||!w.unitPairsMatch||!w.abrasiveGradesMatch||translationIssues(source,recorded,context.maintenanceContext).length||!admitsDomainSentence(source,recorded,context)||!exactBrandOrder(source,recorded);
   if(!qualityRejected||!concrete)return null;
  }
  let revoked=false;const live=()=>{if(revoked)return false;try{const okay=current()===true&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr==null&&section.view?.rotation===0&&owner.owner?.role==='native-extraction-source-items-only'&&owner.owner.sourceSHA===sourceSHA&&owner.current()===true&&installedSourceCurrent()===true;if(!okay)revoked=true;return okay;}catch{revoked=true;return false;}};
  if(!live())return null;
  let memo=attempts.get(job);if(!memo)attempts.set(job,memo=new WeakMap());
  const key=JSON.stringify([edition,page,ordinal,sourceSHA,owner.owner.geometrySHA]);
  let prior=memo.get(unit);
  if(!prior||prior.key!==key||prior.revisionKey!==revisionKey){
   const promise=(async()=>{
    if(!live())return null;
    let draft;try{draft=await resolve();}catch{return null;}
    if(!live()||!draft)return null;
    const checked=guardDomainSenseDraft(source,draft),text=checked?.text;
    if(typeof text!=='string'||text===source||!/\p{Script=Han}/u.test(text)||checked.issue||checked.untranslated||!printedNumericInvariant(source,text).exact||translationIssues(source,text,context.maintenanceContext).length||!admitsDomainSentence(source,text,context)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text))return null;
    return Object.freeze({text,caution:Boolean(checked.caution),review:true,sourceSHA,targetSHA:sha(text),sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
   })();
   prior={key,revisionKey,promise};memo.set(unit,prior);
  }
  const result=await prior.promise;
  return memo.get(unit)===prior&&live()?result:null;
 }catch{return null;}
}

// Previously held or rejected source-owned normal rows may already have a
// complete deterministic current reading. Reuse it before any provider;
// unlike old approximate/partial target text, it is independently rendered
// from the actual current source and checked without an inference call.
const knownAttempts=new WeakMap();
export async function resolveRetainedKnownBodyReading({job,doc,section,ordinal,unit,owner,terms,context,revisionKey,excluded,installedSourceCurrent,current,ordinary=false,crossPageBlocked}={}){
 try{
  if(!job||job.doc!==doc||!unit||!owner||!(terms instanceof Map)||typeof revisionKey!=='string'||typeof current!=='function'||typeof installedSourceCurrent!=='function'||excluded!==false)return null;
  const source=unit.orig,edition=doc.fileDigest,page=section.p,units=section.units,sourceSHA=sha(source);
  // A known complete source method may deliberately be labelled reading-only
  // by the shared translator. That limits learned/native authority, not
  // ordinary visible Chinese on the independently current native owner.
  const method=ordinary===true&&(context?.maintenanceContext||context?.documentMaintenanceContext||context?.chamberScope)?readMaintenanceMethodContinuation(source):null,methodIntent=method?captureReviewedReconstructedTermIntent(terms,source):null;
  const singleton=()=>readOrdinaryReviewedSingletonProcedure({edition,page,ordinal,source,lines:units.map(u=>u.orig===u.text?u.orig:null),terms,ordinary});
  const special=retainedSpecialRowExcluded(edition,page,ordinal,source),methodStandalone=special&&method&&completeSpecialStandalone({edition,page,ordinal,source,lines:units.map(u=>u.orig===u.text?u.orig:null)}),ordinarySingleton=special?singleton():null,ordinarySuffix=special&&!ordinarySingleton?readOrdinaryReviewedCrossPageSuffix({doc,page,ordinal,source,terms,ordinary,blocked:crossPageBlocked}):null;
  if(typeof source!=='string'||source!==unit.text||!/[A-Za-z]{2}/u.test(source)||/[\ufffd\u0000-\u0008]/u.test(source)||!sourceSHA||unit.tr!=null||section.view?.rotation!==0||!unit.boxes?.length||unit.boxes.some(b=>b.noOverlay===true)||printedLiteralPolicy(source,context).preserve||special&&!ordinarySingleton&&!ordinarySuffix&&!methodStandalone)return null;
  let revoked=false;const live=()=>{if(revoked)return false;try{const ok=current()===true&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr==null&&section.view?.rotation===0&&owner.owner?.role==='native-extraction-source-items-only'&&owner.owner.sourceSHA===sourceSHA&&owner.current()===true&&installedSourceCurrent()===true&&(!ordinarySingleton||singleton()?.text===ordinarySingleton.text)&&(!ordinarySuffix||ordinarySuffix.current())&&(!method||!!methodIntent&&methodIntent())&&(!methodStandalone||completeSpecialStandalone({edition,page,ordinal,source,lines:units.map(u=>u.orig===u.text?u.orig:null)}));if(!ok)revoked=true;return ok;}catch{revoked=true;return false;}};
  if(!live())return null;
  let memo=knownAttempts.get(job);if(!memo)knownAttempts.set(job,memo=new WeakMap());
  const key=JSON.stringify([edition,page,ordinal,sourceSHA,owner.owner.geometrySHA,ordinary===true]);let prior=memo.get(unit);
  if(!prior||prior.key!==key||prior.revisionKey!==revisionKey){
   const promise=(async()=>{
    if(!live())return null;let invoked=false,draft;
    try{draft=ordinarySingleton??ordinarySuffix??readCompleteRetainedProcedure(source,terms,context)??(method&&methodIntent?.()?{text:method,caution:true,review:true}:null)??await renderText(source,terms,()=>{invoked=true;throw Error('deterministic source only');},{...context,allowSentenceRetry:false,allowInstructionRetry:false});}catch{return null;}
    if(invoked||!live()||!draft||draft.issue||draft.untranslated)return null;
    const text=projectRequiredTerminology(source,draft.text,terms,{retainHeldReading:true});
    if(draft.review&&!(method&&methodIntent?.()&&projectRequiredTerminology(source,method,terms,{retainHeldReading:true})===text))return null;
    if(typeof text!=='string'||text===source||!/\p{Script=Han}/u.test(text)||guardDomainSenseDraft(source,{text}).issue||!printedNumericInvariant(source,text).exact||translationIssues(source,text,context.maintenanceContext).length||!admitsDomainSentence(source,text,context)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text)||!live())return null;
    return Object.freeze({text,caution:Boolean(draft.caution),review:true,sourceSHA,targetSHA:sha(text),sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
   })();prior={key,revisionKey,promise};memo.set(unit,prior);
  }
  const result=await prior.promise;return memo.get(unit)===prior&&live()?result:null;
 }catch{return null;}
}
