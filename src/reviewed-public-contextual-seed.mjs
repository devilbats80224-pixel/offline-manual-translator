import {isSupersededFo13Page4Target} from './current-fo13-figure-source.mjs';
// Code-packaged exact prior public-manual context approvals, not a transport
// file and not private owner-approved corrections. No raw source, geometry,
// neighbors, reviewer notes or images are included in the packaged seed.
import pack from './reviewed-public-contextual-seed.json' with {type:'json'};
import {acceptedReviewedContextualSeedsForPage,hasCurrentApprovedAssociationBinding} from './reviewed-accepted-page-associations.mjs';
import {verifyReviewedContextualSeedPageBindings} from './private-contextual-reviewed-batch.mjs';
import {captureNativeItemOwnershipRowsForDocument} from './native-item-ownership.mjs';
import {ownPageSourceContextCurrent,sealedOwnPageSourceContextCurrent} from './upload-coverage.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {captureReviewedFallbackGlossary} from './reviewed-pair-app-bridge.mjs';
import {capturePriorSeedDirectConsumableGlossary} from './prior-seed-current-consumable.mjs';
import {capturePriorSeedReviewedChemicalGlossary,capturePriorSeedReviewedScopedGlossary} from './prior-seed-reviewed-chemical.mjs';
import {renderText} from './core.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {maintenanceContext,translationIssues} from './translation-quality.mjs';
import {recordPriorReviewedSeedPage,recordPriorReviewedSeedUnit,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const fields=['scope','edition','page','unitSha','targetSha','pageSha','reviewSha','translation'];
const key=r=>JSON.stringify([r.edition,r.page,r.unitSha]);
let checked=null;
const seedReceipts=new WeakMap(),committedSeedAssociations=new WeakMap();
// Source extraction grouping changed the same MIT edition's logical page
// digest. The already reviewed target remains byte-identical; actual current
// native source boxes and both neighbors independently reprove this binding.
// Leave the historic row intact for provenance; no inherited paint authority.
export function currentReviewedPublicSeedBinding(r){
 if(r?.edition==='27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b'&&r.page===1&&r.scope==='fab:document-'+r.edition&&r.unitSha==='e05993064adc5028dd852cb959d0de806e526f5d9831ba8fb84b902b21fe20d2'&&r.targetSha==='f7dd735324009cc9ec9a50f9e53299f38a4e7492ac4c52b5a91a9b2cb628a5ec'&&r.pageSha==='b592a14ac17a18ae9be9cd1c18e35c0f937e0eb0d8e06c63e5582d1ba069c00e'&&r.reviewSha==='ebd82d8c577dceaee97b790e885892271dfa8558440826bcaa37e74e855a9a70'&&boundedSourceSHA256(r.translation)===r.targetSha)return Object.freeze({...r,pageSha:'d44990730d795b276f284a288bb9a4b1f908e122756dc52a0cb4f6258198b846',reviewSha:'4b66ee8df2c5653838d78c0147f74074523f505b38207995f28cdc7b0b9a1b2b'});
 return r;
}

function compiled(){
 if(checked!==null)return checked;
 const index=new Map(),seen=new Set();if(pack?.schema!=='reviewed-public-contextual-seed-v1'||!Array.isArray(pack.rows))return checked=false;
 for(const r of pack.rows){
  if(Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k))||![r.edition,r.unitSha,r.targetSha,r.pageSha,r.reviewSha].every(hex)||!['fab:document-','litho:document-'].some(s=>r.scope===s+r.edition)||!Number.isSafeInteger(r.page)||r.page<1||r.page>400||typeof r.translation!=='string'||r.translation.length>2200||!/[\p{Script=Han}]/u.test(r.translation)||boundedSourceSHA256(r.translation)!==r.targetSha||seen.has(key(r)))return checked=false;
  seen.add(key(r));if(!hasCurrentApprovedAssociationBinding({edition:r.edition,page:r.page,kind:'body',sourceSHA:r.unitSha,targetSHA:r.targetSha})||isSupersededFo13Page4Target({edition:r.edition,page:r.page,sourceSHA:r.unitSha,targetSHA:r.targetSha}))continue;const row=Object.freeze({...currentReviewedPublicSeedBinding(r)}),k=r.edition+':'+r.page,list=index.get(k)??[];list.push(row);index.set(k,list);
 }
 return checked=index;
}
// Keep the actual prior target in independent sticky per-row custody.
// Updating a different row after its commit does not poison the others.
function priorSeedCanonicalAllows(canonical,target){
 return !['source-context-conflict','inconsistent-procedure-source'].includes(canonical?.issue)&&!(canonical&&typeof canonical.text==='string'&&!canonical.review&&!canonical.untranslated&&canonical.text!==target);
}
function capturePriorSeedTargetLeases(units){
 const records=units.map(u=>({u,d:Object.getOwnPropertyDescriptor(u,'tr'),valid:true,used:false}));
 const current=i=>{const r=records[i];if(!r?.valid)return false;try{
  const now=Object.getOwnPropertyDescriptor(r.u,'tr');
  return r.valid=!!r.d&&Object.hasOwn(r.d,'value')&&!!now&&Object.hasOwn(now,'value')&&Object.is(r.d.value,now.value);
 }catch{return r.valid=false;}};
 let selected=records.map((_,i)=>i);
 const observe=()=>{for(const i of selected)current(i);};
 const select=ordinals=>{observe();selected=ordinals.slice();observe();};
 // Only the synchronous ordinary put may transition this one row from
 // its captured prior target to the exact independently reviewed target.
 // Any observed mutation before this handoff sticks as a refusal.
 const begin=(i,target)=>{
  const r=records[i];if(!r||r.used||typeof target!=='string'||!current(i))return null;
  r.used=true;const prior=r.d;let finished=false;
  return placed=>{if(finished)return false;finished=true;
   if(!r.valid||typeof placed!=='boolean')return r.valid=false;
   try{const now=Object.getOwnPropertyDescriptor(r.u,'tr'),expected=placed?target:prior.value;
    if(!now||!Object.hasOwn(now,'value')||now.value!==expected||['writable','configurable','enumerable'].some(k=>now[k]!==prior[k]))return r.valid=false;
    r.d=now;return current(i);
   }catch{return r.valid=false;}
  };
 };
 return Object.freeze({current,observe,select,begin});
}
// Bind current native source/target once for the requested page. The public
// package is immutable code input, never a caller-provided approval pack.
// Missing/foreign/ambiguous/changed sources or user-term conflicts remain
// ordinary translation candidates. This returns no paint or Save authority.
export async function readReviewedPublicContextualSeedPage({doc,section,scope,profile,terms,context,sourceProof,revision,readRevision,current,blocked,committedCurrent=null}={}){
 const out=new Map();try{
  const edition=doc?.fileDigest,page=section?.p,oldRows=compiled()?.get?.(edition+':'+page)??[],oldSources=new Set(oldRows.map(r=>r.unitSha)),rows=[...oldRows,...acceptedReviewedContextualSeedsForPage(edition,page).filter(r=>!oldSources.has(r.unitSha))];
  if(!rows?.length||!verifiedPublicSource(edition)||!doc.renderComparison||doc.scannedPages?.includes(page)||scope!==profile+':document-'+edition||typeof current!=='function'||typeof readRevision!=='function'||typeof blocked!=='function')return out;
  const units=section.units,refs=units.slice(),source=units.map(u=>u.orig),view=section.view,targets=capturePriorSeedTargetLeases(units);targets.observe();
  const expected=Array.isArray(revision)?revision.slice():null;if(!expected||!ownPageSourceContextCurrent(sourceProof,doc,page,expected)||!sealedOwnPageSourceContextCurrent(sourceProof,doc,page,expected))return out;
  // A previously admitted exact own-data source graph is sticky and checked
  // before and after each external policy/revision callback. No equivalent
  // source graph or mutated-then-restored witness can remint this lease.
  const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
  const contextFields=['profile','documentScope','automaticMemoryScope','documentDigest','sourcePage','chamberScope','cassetteFeedContext','maintenanceContext','documentMaintenanceContext','nativePageLines','nativeDocumentLines','nativeAdjacentPageLines'];
  const contextRefs=contextFields.map(k=>[k,Object.getOwnPropertyDescriptor(context,k)]),contextNodes=[],seen=new Set();
  let nodeCount=0;const visit=(v,depth=0)=>{
   if(v===null||v===undefined||typeof v==='boolean'||typeof v==='string'||typeof v==='number'&&Number.isFinite(v))return true;
   if(!v||typeof v!=='object'||depth>8||++nodeCount>32768||seen.has(v))return false;
   const array=Array.isArray(v),proto=Object.getPrototypeOf(v),keys=Reflect.ownKeys(v);
   if(proto!==(array?Array.prototype:Object.prototype)||array&&(keys.length!==v.length+1||keys.some((k,i)=>k!==(i===v.length?'length':String(i)))))return false;
   seen.add(v);const entries=keys.map(k=>{const d=Object.getOwnPropertyDescriptor(v,k);if(typeof k!=='string'||!d||!Object.hasOwn(d,'value')||!visit(d.value,depth+1))throw Error('context-own');return [k,d.value];});seen.delete(v);contextNodes.push({v,proto,entries});return true;
  };
  if(contextRefs.some(([,d])=>d&&(!Object.hasOwn(d,'value')||!visit(d.value))))return out;
  const contextExact=()=>own(context,'nativeDocumentRef')===doc&&own(context,'nativeSectionRef')===section&&own(context,'nativePageUnits')===units&&own(context,'nativePageView')===view&&own(context,'nativePageRotation')===0&&own(context,'documentDigest')===edition&&own(context,'sourcePage')===page&&contextRefs.every(([k,d])=>{const now=Object.getOwnPropertyDescriptor(context,k);return !!now===!!d&&(!d||Object.hasOwn(now,'value')&&Object.is(now.value,d.value));})&&contextNodes.every(({v,proto,entries})=>Object.getPrototypeOf(v)===proto&&Reflect.ownKeys(v).length===entries.length&&entries.every(([k,x])=>{const d=Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')&&Object.is(d.value,x);}));
  const front=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig)),near=n=>{const s=doc.sections[page-1+n];return s?{page:s.p,lines:s.units.map(u=>u.orig)}:null;};
  if(!contextExact()||JSON.stringify(own(context,'nativePageLines'))!==JSON.stringify(source)||JSON.stringify(own(context,'nativeDocumentLines'))!==JSON.stringify(front)||JSON.stringify(own(context,'nativeAdjacentPageLines'))!==JSON.stringify({prev:near(-1),next:near(1)})||own(context,'maintenanceContext')!==maintenanceContext(source)||own(context,'documentMaintenanceContext')!==maintenanceContext(front))return out;
  let valid=true;const fixed=()=>doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&section.view===view&&units.length===refs.length&&refs.every((u,i)=>units[i]===u&&u.orig===source[i]&&u.text===source[i])&&contextExact()&&sealedOwnPageSourceContextCurrent(sourceProof,doc,page,expected);
  const live=()=>{if(!valid)return false;try{targets.observe();if(!fixed())return valid=false;
   const active=current();targets.observe();if(active!==true||!fixed())return valid=false;
   const now=readRevision();targets.observe();return valid=fixed()&&Array.isArray(now)&&now.length===expected.length&&expected.every((v,i)=>Object.is(own(now,String(i)),v))&&fixed();
  }catch{return valid=false;}};
  if(!live())return out;
  const owners=captureNativeItemOwnershipRowsForDocument(doc,page,units.map((_,i)=>i));
  if(!owners||!live())return new Map();
  const seedSources=new Set(rows.map(r=>r.unitSha)),ordinals=[...owners].filter(([,x])=>seedSources.has(x.owner.sourceSHA)).map(([i])=>i);
  targets.select(ordinals);
  const bindings=await verifyReviewedContextualSeedPageBindings(rows.filter(r=>r.scope===scope),{doc,section,ordinals});
  if(!live())return out;
  for(let i=0;i<units.length;i++){
   const unit=units[i],selected=owners.get(i),owner=selected?.owner;if(owner?.role!=='native-extraction-source-items-only'||!owner.indices?.length)continue;
   const seed=bindings.get(unit);if(!seed||seed.scope!==scope||seed.unitSha!==owner.sourceSHA)continue;
   const lexical=captureReviewedFallbackGlossary(unit.orig,terms,profile)??capturePriorSeedDirectConsumableGlossary(unit.orig,seed.translation,terms,profile)??capturePriorSeedReviewedChemicalGlossary(unit.orig,seed.translation,terms,profile,doc)??capturePriorSeedReviewedScopedGlossary(unit.orig,seed.translation,terms,profile,doc,page);if(!lexical)continue;
   let rowValid=true;
   const rowFixed=()=>targets.current(i)&&selected.current()&&unit.orig===source[i]&&unit.text===source[i]&&lexical()&&targets.current(i);
   let reserved=false;
   const rowLive=()=>{if(!rowValid||reserved)return false;try{
    if(!rowFixed()||!live()||!rowFixed())return rowValid=false;
    const override=blocked(unit);targets.observe();return rowValid=override===false&&rowFixed()&&live()&&rowFixed();
   }catch{return rowValid=false;}};
   if(!rowLive())continue;
   const target=seed.translation;if(!admitsDomainSentence(unit.orig,target)||!printedNumericInvariant(unit.orig,target).exact||translationIssues(unit.orig,target,true).length)continue;
   let canonical=null;try{canonical=await renderText(unit.orig,terms,()=>{throw Error('A prior reviewed public seed cannot invoke inference');},{...context,sourceOrdinal:i,allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{}
   if(!rowLive()||!priorSeedCanonicalAllows(canonical,target))continue;
   const receipt=Object.freeze({text:target,current:rowLive,sourceOnly:false,automaticStore:false,paintAuthority:false,
    observeCommittedDraft:actual=>{if(actual===target)recordPriorReviewedSeedUnit(context,unit,'committed-draft',source[i]);}});
   out.set(unit,receipt);
   // The semantic association is a separate live proof, not the prior
   // receipt itself. It carries no automatic memory or paint authority.
   if(typeof committedCurrent==='function'){
    let postValid=true;
    const postCurrent=()=>{if(!postValid)return false;try{
     if(!fixed()||!rowFixed())return postValid=false;
     const active=committedCurrent(unit);if(active!==true||!fixed()||!rowFixed())return postValid=false;
     const override=blocked(unit);if(override!==false||!fixed()||!rowFixed())return postValid=false;
     const now=readRevision();return postValid=fixed()&&rowFixed()&&Array.isArray(now)&&now.length===expected.length&&expected.every((v,k)=>Object.is(own(now,String(k)),v));
    }catch{return postValid=false;}};
    const begin=()=>{if(!rowLive())return null;const finish=targets.begin(i,target);if(!finish)return null;reserved=true;return placed=>finish(placed)&&postCurrent();};
    const contextSHA=boundedSourceSHA256(JSON.stringify(['reviewed-public-contextual-seed-v1',seed.scope,edition,page,i,seed.unitSha,seed.pageSha,seed.reviewSha]));
    seedReceipts.set(receipt,{doc,unit,page,ordinal:i,source:unit.orig,target,sourceSHA:seed.unitSha,targetSHA:seed.targetSha,reviewEvidenceSHA:seed.reviewSha,contextSHA,begin,postCurrent});
   }
  }
  if(!live())return new Map();
  if(reviewedPairEligibilityObservationEnabled()){
   const matched=new Set(ordinals.map(i=>owners.get(i).owner.sourceSHA));
   recordPriorReviewedSeedPage(context,{staged:rows.length,sourceMissing:rows.length-matched.size,reviewHeld:matched.size-bindings.size,sourceBound:bindings.size,policyHeld:bindings.size-out.size,ready:out.size});
   for(const i of ordinals)recordPriorReviewedSeedUnit(context,units[i],out.has(units[i])?'ready':bindings.has(units[i])?'policy-held':'review-held',source[i]);
  }
  return out;
 }catch{return new Map();}
}

// One-use handoff before the actual ordinary row commit. This cannot mint
// authority from caller-shaped objects, a historical page or a changed
// lexical target. Even placed:false is semantic-only; no renderer proof.
export function beginReviewedPublicSeedCommit(receipt,{doc,unit,target}={}){
 try{
  const r=seedReceipts.get(receipt);
  if(!r||r.doc!==doc||r.unit!==unit||r.target!==target)return null;
  const finish=r.begin();if(!finish)return null;
  let used=false;
  return ({placed}={})=>{
   if(used)return null;used=true;
   if(typeof placed!=='boolean'||!finish(placed))return null;
   const current=()=>r.postCurrent();
   if(!current())return null;
   committedSeedAssociations.set(current,{...r,entry:null});
   return Object.freeze({current,automaticStore:false,paintAuthority:false});
  };
 }catch{return null;}
}
// Only the genuine live one-use commit can bind the exact page-entry row.
// History is evidence only; this type is intentionally NOT a learning grant.
export function readCommittedPublicSeedAssociation(proof,{doc,unit,source,target,entry,page,ordinal,sourceSHA,targetSHA}={}){
 try{
  const r=committedSeedAssociations.get(proof);
  if(!r||r.doc!==doc||r.unit!==unit||r.source!==source||r.target!==target||r.page!==page||r.ordinal!==ordinal||r.sourceSHA!==sourceSHA||r.targetSHA!==targetSHA||!entry||typeof entry!=='object'||r.entry!==null&&r.entry!==entry||proof()!==true||r.entry!==null&&r.entry!==entry)return null;
  r.entry=entry;return Object.freeze({contextSHA:r.contextSHA,reviewEvidenceSHA:r.reviewEvidenceSHA});
 }catch{return null;}
}
