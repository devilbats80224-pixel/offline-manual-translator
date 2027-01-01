// Freshly reprove bundled reviewed complete source readings on history
// restore. Serialized history provides no authority: original native
// tokens, exact current contextual pin, and all competing authorities
// must be checked. A restored group owns no physical paint or memory.
import {prepareAdjacentLogicalReading,readAdjacentLogicalReading,readAdjacentLogicalIntactMember,
 readSplitClipNativeInput,translateSplitClipLogicalInput,translateAdjacentLogicalReading,hasReviewedComparisonCaptionCandidate,prepareOrdinaryExactRecoveredRoleReading} from './native-split-clip-runtime.mjs';
import {prepareExactApprovedRecoveredWholeReservations} from './exact-recovered-retained-body-reading.mjs';
import {readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {compatibleReviewedParagraphTerms} from './source-semantic-group.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {reviewedReconstructedSingle,reviewedReconstructedGroup} from './reviewed-reconstructed-reading.mjs';
const noInference=()=>{throw Error('history cannot invoke inference');};
// A same-value explicitly edited relevant term is still current user
// intent. A reviewed source-only relation must not conceal it during
// restore or subsequent display. No provider, target or memory authority.
export function captureReviewedReconstructedTermIntent(terms,source){
 try{
  if(!(terms instanceof Map)||typeof source!=='string')return null;
  const descriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=descriptor?.value;
  const normalized=source.toLowerCase();
  const relevant=k=>typeof k!=='string'||!k.trim()||normalized.includes(k.toLowerCase());
  let valid=true;const current=()=>{if(!valid)return false;try{
   const d=Object.getOwnPropertyDescriptor(terms,'userKeys');
   return valid=!!d===!!descriptor&&(!d||Object.hasOwn(d,'value')&&d.value===keys)&&
    (keys===undefined||keys instanceof Set&&Object.getPrototypeOf(keys)===Set.prototype&&![...Set.prototype.values.call(keys)].some(relevant));
  }catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}

export async function restoreReconstructedReadingPage({doc,section,byUnit,owners,terms,context,stored,current,storedCurrent,blocked,blockedIntact}){
 const records=[],units=section.units,claims=[...byUnit.values()],claimed=new Set();
 if(!claims.length||!current()||!storedCurrent()||!context)return {records,claimed};
 // A damaged original heading can defeat the maintenance heuristic. The
 // exact independently reviewed singleton recovery already requires full
 // original page/adjacent/document context when that occurs. Let that
 // existing source-bound no-inference gate decide; keep ordinary adjacent
 // paragraph recovery under its previous maintenance requirement.
 const maintenance=context.maintenanceContext||context.documentMaintenanceContext;
 // Only the saved physical-hold disposition can be reconstructed. Do not
 // replace a stored valid ordinary translation with a source-only group.
 const wasHeld=u=>{const i=units.indexOf(u);return i>=0&&stored.lines[i]===u.orig&&stored.result[i]===u.orig&&stored.unresolved?.[i]===true;};
 const proof=u=>readSplitClipNativeInput(byUnit.get(u),doc,section.p,u);
 const eligible=u=>!owners.has(u)&&!claimed.has(u)&&wasHeld(u)&&!blocked(u,u.orig);
 // Restore the same exact whole source reservation as fresh ordinary
 // reading, before considering the older grammar. Saved independent
 // translations and active corrections remain authoritative.
 const exactGroups=prepareExactApprovedRecoveredWholeReservations({doc,section,byUnit,terms,current:()=>current()&&storedCurrent(),blocked,independent:u=>owners.has(u)||!wasHeld(u)});
 for(const r of exactGroups){
  const members=r.ordinals.map(i=>units[i]),group=r.token,live=()=>r.current()&&storedCurrent();
  if(!live()||members.some(u=>!eligible(u)))continue;
  const reading=await translateAdjacentLogicalReading(group,doc,{terms,context,current:live,translate:noInference,ordinaryRetainedReading:true});
  if(!reading?.reviewedRelation||reading.targetSHA!==r.targetSHA||!live())continue;
  const owner=Object.freeze({group,reviewed:null,current:()=>live()&&!!readAdjacentLogicalReading(group,doc)});
  const groupRecords=members.map(u=>{const token=byUnit.get(u)??null,p=token?proof(u):readAdjacentLogicalIntactMember(group,doc,section.p,u);
   return p?{token,page:section.p,ordinal:units.indexOf(u),source:p.source,sourceSHA:p.sourceSHA,logicalOwner:owner}:null;});
  if(groupRecords.some(x=>!x)||!owner.current())continue;
  for(const u of members)claimed.add(u);
  records.push(...groupRecords);
 }
 if(maintenance)for(let first=0;first+1<units.length;first++)for(const count of [3,2]){
  if(first+count>units.length)continue;
  const members=units.slice(first,first+count),damaged=members.filter(u=>byUnit.has(u)),intact=members.filter(u=>!byUnit.has(u));
  if(!damaged.length||members.some(u=>!eligible(u))||damaged.some(u=>proof(u)?.kind!=='damaged-ligature'||blocked(u,proof(u).source)))continue;
  let fullSource=null,valid=true,memberCurrent=null;
  const live=()=>{try{return valid=valid&&current()&&(!fullSource||!members.some(u=>blocked(u,fullSource)))&&members.every(u=>!blocked(u,u.orig))&&
   damaged.every(u=>!!proof(u)&&!blocked(u,proof(u).source))&&(!memberCurrent||memberCurrent());}catch{return valid=false;}};
  const group=prepareAdjacentLogicalReading({doc,page:section.p,first,count,claims,current:live});
  if(!group||!reviewedReconstructedGroup({edition:doc.fileDigest,page:section.p,first,group}))continue;
  fullSource=group.source;
  memberCurrent=await blockedIntact(intact,group);
  if(!memberCurrent||!live()||!storedCurrent()||intact.some(u=>!readAdjacentLogicalIntactMember(group,doc,section.p,u)))continue;
  const reading=await translateAdjacentLogicalReading(group,doc,{terms,context,current:live,translate:noInference});
  if(!reading?.reviewedRelation||!live()||!storedCurrent())continue;
  const owner=Object.freeze({group,reviewed:null,current:()=>live()&&!!readAdjacentLogicalReading(group,doc)});
  const groupRecords=members.map(u=>{const token=byUnit.get(u)??null,p=token?proof(u):readAdjacentLogicalIntactMember(group,doc,section.p,u);
   return p?{token,page:section.p,ordinal:units.indexOf(u),source:p.source,sourceSHA:p.sourceSHA,logicalOwner:owner}:null;});
  if(groupRecords.some(x=>!x)||!owner.current())continue;
  for(const u of members)claimed.add(u);
  records.push(...groupRecords);break;
 }
 for(const [u,token] of byUnit){
  const p=proof(u);
  if(!eligible(u)||p?.kind!=='damaged-ligature'||blocked(u,p.source))continue;
  const relation=reviewedReconstructedSingle({edition:doc.fileDigest,page:section.p,ordinal:p.ordinal,originalSourceSHA:p.originalSourceSHA,source:p.source,terms}),comparison=hasReviewedComparisonCaptionCandidate(token,doc,section.p,u);
  const termIntent=captureReviewedReconstructedTermIntent(terms,p.source);if(!termIntent)continue;
  let valid=true;
  const live=()=>{try{return valid=valid&&current()&&termIntent()&&!!proof(u)&&!blocked(u,u.orig)&&!blocked(u,p.source);}catch{return valid=false;}};
  // A prior closed grammar pin can be obsolete after a confirmed source
  // reading changes. Use the existing exact local source-bound recovered
  // role transaction, never the old target or an inferred fragment.
  const priorCompatible=relation&&compatibleReviewedParagraphTerms(terms,detectDocumentProfile(doc.sections),p.source);
  const approved=readPositiveApprovedSense(u.orig,{edition:doc.fileDigest,page:section.p,kind:'body'});
  const changedExact=relation&&approved?.scope==='exact-source-origin'&&approved.targetSHA!==relation.targetSHA;
  const candidate=!comparison&&(!relation||!priorCompatible||changedExact)?prepareOrdinaryExactRecoveredRoleReading({token,doc,page:section.p,unit:u,terms,context,current:live,blocked}):null;
  const retained=candidate&&(!relation||approved?.scope==='exact-source-origin'&&approved.targetSHA===candidate.targetSHA)?candidate:null;
  if(changedExact&&!retained||!relation&&!comparison&&!retained)continue;
  const reading=await translateSplitClipLogicalInput(token,doc,section.p,u,{terms,context,current:live,translate:noInference,companionCurrent:mate=>live()&&units.includes(mate)&&!blocked(mate,mate.orig),...(retained?{ordinaryRetainedReading:true,requiredRetainedReading:retained}:{})});
  if(reading?.reviewedRelation&&live()&&storedCurrent()){claimed.add(u);records.push({token,page:section.p,ordinal:p.ordinal,source:p.source,sourceSHA:p.sourceSHA,logicalOwner:null});}
 }
 if(!current()||!storedCurrent())throw Error('原始字形來源已變更。');
 return {records,claimed};
}
