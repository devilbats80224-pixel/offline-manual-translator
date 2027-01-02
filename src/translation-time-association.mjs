// Exact local translation-time observations, not a second translation memory
// or owner/paint grant. The actual renderer's final guarded rows are sealed
// before publishing that page; the history writer stores only hashes.
import {nativeSourceGraph,denseOwnDataArray} from './source-graphic-inventory.mjs';
import {pageSourceContextCurrent,ownPageSourceContextCurrent,pageSourceContextsEvaluation,nativeAssociationGraphOwn} from './upload-coverage.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {currentApprovedCompleteAssociationReadings,currentApprovedCommittedParagraphReading,currentCommittedNativeWholeCandidate} from './source-semantic-group.mjs';
import {currentApprovedNativeReviewedSplitReadings} from './native-reviewed-split-body-projection.mjs';
import {readCommittedReviewedPairAssociation} from './reviewed-pair-index.mjs';
import {readCommittedPublicSeedAssociation} from './reviewed-public-contextual-seed.mjs';
import {reviewedConflictCommitCurrent} from './reviewed-pair-app-bridge.mjs';
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const receipts=new WeakMap(),liveWholeHistoryReads=new WeakMap();
const stateNames=new Set(['verified-current-relation','existing-reviewed-context','existing-reviewed-seed-context','existing-reviewed-conflict-context','target-reproof-held','review-required','source-only','untranslated','not-verified']);
const exactContextState=s=>s==='existing-reviewed-context'||s==='existing-reviewed-seed-context';
const reviewedState=s=>exactContextState(s)||s==='existing-reviewed-conflict-context';
const snap=e=>JSON.stringify([e.lines,e.result,e.unresolved]);
const ownData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d:null;};
const arrayShell=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype;
const cleanArray=a=>arrayShell(a)&&denseOwnDataArray(a)&&!('toJSON' in a)&&Reflect.ownKeys(a).every(k=>typeof k==='string'&&(k==='length'||/^\d+$/u.test(k)));
// External containers are read only via validated own descriptors. The
// final admission uses these private snapshots, not caller array methods,
// accessors or repeated reads of proposal fields after the source proof.
function arraySnapshot(array){
 if(!cleanArray(array))return null;
 const refs=[];for(let i=0;i<array.length;i++)refs.push(ownData(array,String(i)).value);
 return {refs,current:()=>cleanArray(array)&&array.length===refs.length&&refs.every((v,i)=>ownData(array,String(i))?.value===v)};
}
function proposalSnapshot(value){
 if(!value||![Object.prototype,null].includes(Object.getPrototypeOf(value))||Reflect.ownKeys(value).some(k=>typeof k!=='string'||!ownData(value,k)))return null;
 const fields=['page','unit','source','translation'],descriptors=fields.map(k=>ownData(value,k));
 if(descriptors.some(d=>!d))return null;
 const [page,unit,source,translation]=descriptors.map(d=>d.value);
 if(!Number.isSafeInteger(page)||page<0||!Number.isSafeInteger(unit)||unit<0||typeof source!=='string'||typeof translation!=='string')return null;
 const current=()=>[Object.prototype,null].includes(Object.getPrototypeOf(value))&&Reflect.ownKeys(value).every(k=>typeof k==='string'&&!!ownData(value,k))&&fields.every((k,i)=>ownData(value,k)?.value===descriptors[i].value);
 return {page,unit,source,translation,current};
}

const rowDataOwn=(entry,rows)=>{
 const lines=ownData(entry,'lines'),targets=ownData(entry,'result'),unresolved=ownData(entry,'unresolved');
 return !!lines&&!!targets&&cleanArray(lines.value)&&cleanArray(targets.value)&&lines.value.every(v=>typeof v==='string')&&targets.value.every(v=>typeof v==='string')&&
  (unresolved?unresolved.value===undefined||cleanArray(unresolved.value)&&unresolved.value.every(v=>typeof v==='boolean'):!('unresolved' in entry))&&
  cleanArray(rows)&&rows.every(r=>r&&['unit','source','target','disposition'].every(k=>!!ownData(r,k))&&(!('proofCurrent' in r)||!!ownData(r,'proofCurrent')));
};

// A source-only group is recorded separately from its physical rows. The
// member rows may still be original/unplaced; no target split is invented.
// Only private live readers authenticate the independently reviewed target.
export function validWholeRelationOrdinals(ordinals,identities){
 return Array.isArray(identities)&&cleanArray(ordinals)&&ordinals.length>0&&ordinals.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<identities.length&&(i===0||n>ordinals[i-1]));
}
async function sealApprovedWholeRelations({doc,section,entry,identities,pageSHA,approvedAssociations,committedReadings,splitProjection,live}){
 const page=section.p,approved=currentApprovedCompleteAssociationReadings(approvedAssociations,doc,page),committed=arraySnapshot(committedReadings);
 if(!committed)return [];
 const candidates=[...approved,...committed.refs.flatMap(r=>{const a=currentApprovedCommittedParagraphReading(r,doc,page);return a&&a.ordinals.every(n=>entry.lines[n]===entry.result[n]&&entry.unresolved?.[n]===true)?[a]:[];}),...currentApprovedNativeReviewedSplitReadings(splitProjection,{doc,body:entry})];
 const groups=[];
 for(const a of candidates){
  if(!live()||!committed.current())return [];
  const ordinals=a.ordinals,source=a.source,target=a.text;
  if(!validWholeRelationOrdinals(ordinals,identities)||
    typeof source!=='string'||typeof target!=='string'||target===source||!a.current())continue;
  const members=Object.freeze(ordinals.map(ordinal=>Object.freeze({ordinal,sourceSHA:identities[ordinal].sourceSHA})));
  const [sourceSHA,targetSHA]=await Promise.all([hash(source),hash(target)]);
  const previous=section.units[ordinals[0]-1]??doc.sections[page-2]?.units?.at(-1),next=section.units[ordinals.at(-1)+1]??doc.sections[page]?.units?.[0];
  const contextSHA=await hash(JSON.stringify([doc.fileDigest,page,pageSHA,members,sourceSHA,previous?.text??null,next?.text??null]));
  if(!live()||!committed.current())return [];
  if(!a.current())continue;
  const evidence=Object.freeze({state:'approved-current-whole-reading',sourceSHA,targetSHA,contextSHA,members,automaticStore:false,paintAuthority:false,...(a.sourceRole==='reviewed-damaged-logical-reading'?{sourceRole:a.sourceRole}:{})});
  groups.push({evidence,current:a.current,source,target,ordinals,approvedTermsCurrent:a.approvedTermsCurrent});
 }
 return disjointApprovedWholeRelations(groups).filter(r=>r.current()===true);
}
// Pure disjoint-set reduction. This does not mint approval or a receipt:
// admission above still requires authentic private current source proof.
export function disjointApprovedWholeRelations(groups){
 const distinct=new Map(),conflicts=new Set(),byMember=new Map();
 for(const r of groups){
  const key=JSON.stringify(r.evidence);
  if(distinct.has(key))continue;
  distinct.set(key,r);
  for(const {ordinal} of r.evidence.members){
   const previous=byMember.get(ordinal);
   if(previous&&previous!==key){conflicts.add(previous);conflicts.add(key);}
   else byMember.set(ordinal,key);
  }
 }
 return [...distinct].filter(([key])=>!conflicts.has(key)).map(([,r])=>r);
}
// A completed whole atomic source may be validated before unrelated owners
// resolve. This private receipt has no page, placement, Save or approval for
// any sibling. The normal page seal later consumes the same exact proof.
const immediateOwners=new WeakMap();
export async function sealImmediateTranslationAssociationOwner({doc,section,unit,ordinal,source,target,token,readRevision,current,verify}={}){
 try{
  if(!hex(doc?.fileDigest)||!Number.isSafeInteger(ordinal)||ordinal<0||typeof source!=='string'||typeof target!=='string'||source===target||typeof verify!=='function'||typeof current!=='function'||typeof readRevision!=='function')return null;
  const edition=doc.fileDigest,page=section.p,owner=nativeItemOwnershipForDocument(doc,page)?.rows?.[ordinal];
  if(owner?.role!=='native-extraction-source-items-only'||!owner.indices?.length||!hex(owner.sourceSHA)||!hex(owner.geometrySHA))return null;
  const ownership=JSON.stringify(owner),units=section.units,lines=Object.freeze(units.map(u=>u.text));
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.text===source&&unit.orig===source&&ownPageSourceContextCurrent(token,doc,page,readRevision())&&JSON.stringify(nativeItemOwnershipForDocument(doc,page)?.rows?.[ordinal])===ownership;}catch{return valid=false;}};
  if(!live()||!admitsDomainSentence(source,target,{nativePageLines:lines,sourceOrdinal:ordinal})||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length)return null;
  const proved=await verify(source,target,ordinal)===true;if(!proved||!live())return null;
  const receipt=Object.freeze({});const [sourceSHA,targetSHA]=await Promise.all([hash(source),hash(target)]);
  if(!live())return null;
  const evidence=Object.freeze({edition,page,ordinal,sourceSHA,targetSHA,state:'verified-current-relation',sourceOnly:true,paintAuthority:false,automaticStore:false});
  immediateOwners.set(receipt,{doc,section,unit,source,target,ordinal,page,live,evidence});return receipt;
 }catch{return null;}
}
export function readImmediateTranslationAssociationOwner(receipt,{doc,page,ordinal,unit,source,target}={}){
 try{const r=immediateOwners.get(receipt);return r&&r.doc===doc&&r.page===page&&r.ordinal===ordinal&&r.unit===unit&&r.source===source&&r.target===target&&r.live()?r.evidence:null;}catch{return null;}
}
export async function sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision,current,verify,approvedAssociations=null,committedReadings=[],splitProjection=null}={}){
 try{
  if(!hex(doc?.fileDigest)||!denseOwnDataArray(rows)||rows.length!==section?.units?.length||!denseOwnDataArray(entry?.lines)||!denseOwnDataArray(entry?.result)||entry.lines.length!==rows.length||entry.result.length!==rows.length||typeof verify!=='function')return false;
  const edition=doc.fileDigest,page=section.p,stamp=snap(entry),refs=rows.slice(),rowStamp=JSON.stringify(rows.map(r=>[r.source,r.target,r.disposition])),sourceGraph=JSON.stringify(nativeSourceGraph(section));
  const rowCurrent=()=>doc.fileDigest===edition&&doc.sections[page-1]===section&&snap(entry)===stamp&&JSON.stringify(rows.map(r=>[r.source,r.target,r.disposition]))===rowStamp&&rows.every((r,i)=>r===refs[i]&&r.unit===section.units[i]&&r.source===entry.lines[i]&&r.source===r.unit.text&&r.target===entry.result[i]);
  // Exact context receipts bind the actual row and all relevant own-data
  // identities. A live callback must not replace its own proof or any
  // sibling's proof during evaluation and leave byte-identical row strings.
  const contextClaims=new Map();
  const linesRef=ownData(entry,'lines')?.value,resultRef=ownData(entry,'result')?.value,unitsRef=ownData(section,'units')?.value;
  for(const [i,r] of rows.entries())if(exactContextState(ownData(r,'disposition')?.value)){
   const keys=['unit','source','target','disposition','proofCurrent'],data=keys.map(k=>ownData(r,k));
   if(data.every(Boolean))contextClaims.set(i,{proof:data[4].value,current:()=>ownData(rows,String(i))?.value===r&&keys.every((k,j)=>ownData(r,k)?.value===data[j].value)&&ownData(entry,'lines')?.value===linesRef&&ownData(entry,'result')?.value===resultRef&&ownData(section,'units')?.value===unitsRef&&ownData(linesRef,String(i))?.value===data[1].value&&ownData(resultRef,String(i))?.value===data[2].value&&ownData(unitsRef,String(i))?.value===data[0].value});
  }
  const sourceCurrent=()=>pageSourceContextCurrent(token,doc,page,readRevision())&&rowCurrent();
  const live=()=>current()===true&&sourceCurrent();
  if(!live())return false;
  const pageSHA=await hash(sourceGraph),out=[],contextProofs=[];let contextProofsLive=true;
  const contextDataCurrent=()=>{if(!contextProofsLive)return false;try{return contextProofsLive=contextProofs.every(c=>c.current());}catch{return contextProofsLive=false;}};
  const reviewedRowCurrent=(r,state)=>state==='existing-reviewed-conflict-context'?
   reviewedConflictCommitCurrent(r.proofCurrent,{doc,unit:r.unit,source:r.source,target:r.target,entry}):r.proofCurrent?.()===true;
  if(!live())return false;
  // Hash-only rows are batched once. Only the existing exact procedure
  // reproof calls require a live check before/after each await.
  const identities=await Promise.all(rows.map(async r=>({sourceSHA:await hash(r.source),targetSHA:await hash(r.target)})));
  const nativePageLines=Object.freeze(rows.map(r=>r.source));
  if(!live())return false;
  for(const [ordinal,r] of rows.entries()){
   if(typeof r.source!=='string'||typeof r.target!=='string')return false;
   let state=r.disposition;
   if(state==='verified-current-relation'){
    let proof=!!readImmediateTranslationAssociationOwner(ownData(r,'immediateOwnerReceipt')?.value,{doc,page,ordinal,unit:r.unit,source:r.source,target:r.target});
    if(!proof){const clean=r.source!==r.target&&admitsDomainSentence(r.source,r.target,{nativePageLines,sourceOrdinal:ordinal})&&printedNumericInvariant(r.source,r.target).exact&&!translationIssues(r.source,r.target,true).length;
     if(clean){if(!live())return false;try{proof=await verify(r.source,r.target,ordinal)===true;}catch{}if(!live())return false;}
    }
    if(!proof)state='target-reproof-held';
   }else if(reviewedState(state)){
    if(exactContextState(state)&&contextClaims.has(ordinal)&&!contextClaims.get(ordinal).current())return false;
    if(typeof r.proofCurrent!=='function'||!reviewedRowCurrent(r,state))state='target-reproof-held';
   }
   if(!stateNames.has(state))return false;
   const claim=contextClaims.get(ordinal);
   if(exactContextState(state)&&claim&&!claim.current())return false;
   const identity={doc,unit:r.unit,source:r.source,target:r.target,entry,page,ordinal,...identities[ordinal]};
   const reviewedContext=!claim?null:state==='existing-reviewed-context'?readCommittedReviewedPairAssociation(claim.proof,identity):state==='existing-reviewed-seed-context'?readCommittedPublicSeedAssociation(claim.proof,identity):null;
   // A bundled seed state cannot be fabricated by an arbitrary callback.
   // Keep historical-proof and current deterministic learning lanes separate.
   if(state==='existing-reviewed-seed-context'&&!reviewedContext)state='target-reproof-held';
   if(reviewedContext){contextProofs.push(claim);if(!contextDataCurrent())return false;}
   out.push(Object.freeze({ordinal,...identities[ordinal],state,...(reviewedContext?{reviewedContext}:{})}));
  }
  const reviewedCurrent=()=>{
   if(!contextDataCurrent())return false;
   for(const [i,r] of rows.entries())if(reviewedState(out[i].state)){
    const ok=reviewedRowCurrent(r,out[i].state);
    if(!contextDataCurrent()||!ok)return false;
   }
   return contextDataCurrent();
  };
  if(!live()||!reviewedCurrent())return false;
  const evidence=Object.freeze({edition,page,pageSHA,rows:Object.freeze(out),automaticStore:false,paintAuthority:false});
  const whole=approvedAssociations||committedReadings.length||splitProjection?await sealApprovedWholeRelations({doc,section,entry,identities,pageSHA,approvedAssociations,committedReadings,splitProjection,live}):[];
  if(!live())return false;
  const receiptCurrent=()=>sourceCurrent()&&reviewedCurrent()&&contextDataCurrent();
  const committedInput=arraySnapshot(committedReadings);if(!committedInput)return false;
  const candidates=committedInput.refs.flatMap(reading=>{
   const a=currentCommittedNativeWholeCandidate(reading,doc,page);
   return a&&a.ordinals.every(n=>entry.lines[n]===entry.result[n]&&entry.unresolved?.[n]===true)?[a]:[];
  });
  if(!committedInput.current()||!receiptCurrent())return false;receipts.set(entry,{doc,evidence,whole,candidates,current:receiptCurrent,refs,rowCurrent,rowDataCurrent:()=>rowDataOwn(entry,rows),reviewedCurrent,contextDataCurrent,hasContext:contextProofs.length>0,request:()=>({token,page,revision:readRevision()}),hasReviewed:out.some(r=>reviewedState(r.state))});return true;
 }catch{return false;}
}
// No marker callback is memoized or repeated for final source proof.
// All reviewed checks run first. Then every candidate (including earlier
// pure receipts) gets a fresh exact row/revision/whole-source check after
// the last callback. Own-data source checks reject accessor graphs.
function receiptSequenceEvaluation(doc,records,inputCurrent=()=>true){
 if(!nativeAssociationGraphOwn(doc))return {current:records.map(()=>false),graphScans:0};
 const markerOK=new Map();
 const allRecords=[...new Set(records.filter(Boolean))],contextRecords=allRecords.filter(r=>r.hasContext);
 // Recheck earlier pages after a later callback. This step reads only the
 // retained own-data identities and never invokes a second marker callback.
 for(const r of allRecords){
  markerOK.set(r,r.rowDataCurrent()&&(!r.hasReviewed||r.reviewedCurrent()===true));
  for(const p of contextRecords)p.contextDataCurrent();
 }
 const unique=[...new Set(records.filter(r=>r&&markerOK.get(r)))];
 const requests=unique.map(r=>r.request()),rowsOK=unique.map(r=>r.rowDataCurrent()&&r.rowCurrent());
 if(!inputCurrent())return {current:records.map(()=>false),graphScans:0};
 const evaluated=pageSourceContextsEvaluation(doc,requests),valid=new Set();
 unique.forEach((r,i)=>{if(rowsOK[i]&&evaluated.current[i]&&r.rowDataCurrent()&&r.rowCurrent()&&r.contextDataCurrent())valid.add(r);});
 for(const r of contextRecords)if(!r.contextDataCurrent())valid.delete(r);
 return {current:records.map(r=>!!r&&markerOK.get(r)===true&&valid.has(r)),graphScans:evaluated.graphScans};
}
export function readTranslationAssociationEvidence(doc,entries){
 try{
  const entryInput=arraySnapshot(entries);if(!entryInput)return [];
  const records=entryInput.refs.map((entry,i)=>{const r=receipts.get(entry);return r?.doc===doc&&r.evidence.edition===ownData(doc,'fileDigest')?.value&&r.evidence.page===i+1?r:null;});
  // Run approved group current predicates before the terminal row/source
  // evaluation. A held group never grants or revokes the generic proposal.
  const whole=records.map(r=>r?.whole?.filter(g=>g.current()===true).map(g=>g.evidence)??[]);
  const {current}=receiptSequenceEvaluation(doc,records,entryInput.current);
  const evidence=records.flatMap((r,i)=>r&&current[i]?[whole[i].length?Object.freeze({...r.evidence,whole:Object.freeze(whole[i])}):r.evidence]:[]);
  if(evidence.some(p=>p.whole?.length||p.rows.some(r=>r.state==='existing-reviewed-conflict-context'||r.reviewedContext))){
   Object.freeze(evidence);
   liveWholeHistoryReads.set(evidence,{doc,entries,stamp:JSON.stringify(evidence)});
  }
  return evidence;
 }catch{return [];}
}
// Current page-only observer reads the exact existing private commit receipt.
// It never adds a history brand or persists any candidate.
// Distinguish a never-sealed archived page from an existing stale/held
// time-of-translation record, without re-running or exposing that receipt.
export const hasTranslationAssociationPageReceipt=entry=>receipts.has(entry);
export function readTranslationAssociationPageEvidence(doc,entry,page){
 try{
  const r=receipts.get(entry);if(!r||r.doc!==doc||r.evidence.edition!==ownData(doc,'fileDigest')?.value||r.evidence.page!==page)return null;
  const whole=r.whole?.filter(g=>g.current()===true).map(g=>g.evidence)??[];
  const inputCurrent=()=>receipts.get(entry)===r&&r.doc===doc&&r.evidence.page===page;
  const evaluated=receiptSequenceEvaluation(doc,[r],inputCurrent);
  if(evaluated.current[0]!==true||!inputCurrent())return null;
  return whole.length?Object.freeze({...r.evidence,whole:Object.freeze(whole)}):r.evidence;
 }catch{return null;}
}
// This is a save-time identity gate only. Serializing/copying history
// does not mint the private read brand. Check the actual original body
// reference and independently re-read the current live receipt.
export function liveWholeHistoryEvidenceCurrent(evidence,edition,body){
 try{
  const r=liveWholeHistoryReads.get(evidence);
  return !!r&&r.entries===body&&r.doc.fileDigest===edition&&JSON.stringify(evidence)===r.stamp&&
   JSON.stringify(readTranslationAssociationEvidence(r.doc,body))===r.stamp;
 }catch{return false;}
}
// Only the original live observation may feed the existing verified generic
// proposal gate. The contextual reviewed record remains its separate source
// authority; a serialized/history receipt is deliberately not grantable.
function exactProposalRecord(doc,entry,page,ordinal,source,target,contextual=false,candidate=false){
 const r=receipts.get(entry);
 if(!r||r.doc!==doc||r.evidence.edition!==ownData(doc,'fileDigest')?.value||r.evidence.page!==page||!Number.isSafeInteger(ordinal)||ordinal<0)return null;
 const row=r.refs[ordinal],proof=r.evidence.rows[ordinal],lines=ownData(entry,'lines')?.value,targets=ownData(entry,'result')?.value;
 const sections=ownData(doc,'sections')?.value;
 if(!arrayShell(lines)||!arrayShell(targets)||!arrayShell(sections))return null;
 const section=ownData(sections,String(page-1))?.value,units=ownData(section,'units')?.value;
 if(!arrayShell(units))return null;
 return ownData(row,'unit')?.value===ownData(units,String(ordinal))?.value&&ownData(row,'source')?.value===source&&ownData(row,'target')?.value===target&&
   ownData(lines,String(ordinal))?.value===source&&ownData(targets,String(ordinal))?.value===target&&proof?.ordinal===ordinal&&(proof.state==='verified-current-relation'||contextual===true&&proof.state==='existing-reviewed-context'&&!!proof.reviewedContext||candidate===true&&proof.state==='not-verified'&&cleanContextualCandidate(source,target)&&entry.unresolved?.[ordinal]!==true)?r:null;
}
// A clean unverified reading is only a reproof input, never a generic
// association or an approval. Its actual semantic proof is performed by
// verified-contextual-memory before any durable token is minted.
const cleanContextualCandidate=(source,target)=>typeof source==='string'&&typeof target==='string'&&source!==target&&/\p{Script=Han}/u.test(target)&&admitsDomainSentence(source,target)&&printedNumericInvariant(source,target).exact&&!translationIssues(source,target,true).length;
export function translationAssociationContextualCandidateCurrent({doc,entry,page,ordinal,source,target}={}){
 try{return exactProposalRecord(doc,entry,page,ordinal,source,target,true,true)?.current()===true;}catch{return false;}
}
// Incremental page admission: no scan of already-published earlier pages.
export function currentContextualLearningRows(doc,entry,page){
 try{
  const r=receipts.get(entry);if(!r||r.doc!==doc||r.evidence.page!==page||!r.current())return [];
  return r.evidence.rows.flatMap((proof,ordinal)=>{
   const row=r.refs[ordinal],source=ownData(row,'source')?.value,target=ownData(row,'target')?.value;
   return (proof.state==='verified-current-relation'||proof.state==='existing-reviewed-context'&&proof.reviewedContext||proof.state==='not-verified'&&cleanContextualCandidate(source,target))&&entry.unresolved?.[ordinal]!==true&&typeof source==='string'&&typeof target==='string'?[Object.freeze({unit:ordinal,source,translation:target})]:[];
  });
 }catch{return [];}
}
// Only authenticated committed page readings or independently approved
// complete source relations are candidates. Every native owner and semantic
// term/target is re-proved by the contextual learner before durable insertion.
export function currentNativeWholeContextualLearningRows(doc,entry,page){
 try{
  const r=receipts.get(entry);if(!r||r.doc!==doc||r.evidence.page!==page||!r.current())return [];
  const candidates=[...(r.whole??[]).filter(a=>!a.evidence.sourceRole).map(a=>({...a,approved:true})),...(r.candidates??[])];
  const valid=[],section=doc.sections[page-1];
  for(const a of candidates){
   if(!r.current()||!a.current())continue;
   const {ordinals,source,target}=a;
   if(!cleanArray(ordinals)||!ordinals.length||ordinals.length===1&&(a.approved!==true||typeof a.approvedTermsCurrent!=='function')||ordinals.some((n,k)=>k&&n!==ordinals[k-1]+1)||
      ordinals.some(n=>entry.lines[n]!==entry.result[n]||entry.unresolved?.[n]!==true)||ordinals.map(n=>section.units[n]?.orig).join(' ')!==source||!cleanContextualCandidate(source,target))continue;
   let live=true;const current=()=>{try{return live=live&&r.current()&&a.current()&&r.current();}catch{return live=false;}};
   if(current())valid.push(Object.freeze({ordinals,source,target,group:a.group,approved:a.approved===true,approvedTermsCurrent:typeof a.approvedTermsCurrent==='function'?a.approvedTermsCurrent:null,current}));
  }
  const same=(a,b)=>a.source===b.source&&a.target===b.target&&a.ordinals.length===b.ordinals.length&&a.ordinals.every((n,i)=>n===b.ordinals[i]);
  const disjoint=valid.filter(a=>!valid.some(b=>a!==b&&a.ordinals.some(n=>b.ordinals.includes(n))&&!same(a,b)));
  return Object.freeze(disjoint.filter((a,i)=>!disjoint.slice(0,i).some(b=>same(a,b))));
 }catch{return [];}
}
export function translationAssociationContextualLearningCurrent({doc,entry,page,ordinal,source,target}={}){
 try{return exactProposalRecord(doc,entry,page,ordinal,source,target,true)?.current()===true;}catch{return false;}
}
export function translationAssociationProposalCurrent({doc,entry,page,ordinal,source,target}={}){
 try{return exactProposalRecord(doc,entry,page,ordinal,source,target)?.current()===true;}catch{return false;}
}
export function translationAssociationProposalsEvaluation(doc,entries,proposals){
 try{
  const entryInput=arraySnapshot(entries),proposalInput=arraySnapshot(proposals);
  if(!entryInput||!proposalInput)return {current:[],graphScans:0};
  const snapshots=proposalInput.refs.map(proposalSnapshot);
  if(snapshots.some(x=>!x))return {current:proposalInput.refs.map(()=>false),graphScans:0};
  const inputCurrent=()=>entryInput.current()&&proposalInput.current()&&snapshots.every(x=>x.current());
  const records=snapshots.map(x=>exactProposalRecord(doc,entryInput.refs[x.page],x.page+1,x.unit,x.source,x.translation));
  // Every callback and captured input identity is checked before the
  // terminal source graph. No caller field is read again after that proof.
  return receiptSequenceEvaluation(doc,records,inputCurrent);
 }catch{return {current:[],graphScans:0};}
}
export function translationAssociationProposalsCurrent(doc,entries,proposals){
 return translationAssociationProposalsEvaluation(doc,entries,proposals).current;
}
// Durable history is only an observation. Restored or edited metadata never
// recreates the private live receipt and cannot approve or reuse a reading.
export function historyAssociationEvidence(value,edition,body){
 if(value===undefined)return undefined;
 if(!denseOwnDataArray(value))return undefined;
 const seen=new Set(),out=[];
 for(const p of value){
  if(!p||p.edition!==edition||!hex(p.pageSHA)||!Number.isSafeInteger(p.page)||p.page<1||p.page>body.length||seen.has(p.page)||p.automaticStore!==false||p.paintAuthority!==false||!denseOwnDataArray(p.rows)||p.rows.length!==body[p.page-1]?.result?.length)return undefined;
  seen.add(p.page);const rows=[];
  for(const [i,r] of p.rows.entries()){if(!r||r.ordinal!==i||!hex(r.sourceSHA)||!hex(r.targetSHA)||!stateNames.has(r.state))return undefined;const reviewedContext=ownData(r,'reviewedContext')?.value;
   if(r.state==='existing-reviewed-seed-context'&&!reviewedContext)return undefined;
   if('reviewedContext' in r&&(!reviewedContext||!exactContextState(r.state)||Object.getPrototypeOf(reviewedContext)!==Object.prototype||Reflect.ownKeys(reviewedContext).length!==2||!hex(ownData(reviewedContext,'contextSHA')?.value)||!hex(ownData(reviewedContext,'reviewEvidenceSHA')?.value)))return undefined;
   rows.push({ordinal:i,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,state:r.state,...(reviewedContext?{reviewedContext:{contextSHA:reviewedContext.contextSHA,reviewEvidenceSHA:reviewedContext.reviewEvidenceSHA}}:{})});}
  const whole=[];
  if(Object.hasOwn(p,'whole')){
   if(!cleanArray(p.whole))return undefined;
   const seenGroups=new Set(),seenMembers=new Set();
   for(const g of p.whole){
    if(!g||g.state!=='approved-current-whole-reading'||!hex(g.sourceSHA)||!hex(g.targetSHA)||!hex(g.contextSHA)||g.sourceSHA===g.targetSHA||
      g.automaticStore!==false||g.paintAuthority!==false||('sourceRole' in g&&ownData(g,'sourceRole')?.value!=='reviewed-damaged-logical-reading')||!cleanArray(g.members)||!g.members.length||g.members.length>rows.length)return undefined;
    const members=[];
    for(const m of g.members){if(!m||!Number.isSafeInteger(m.ordinal)||m.ordinal<0||m.ordinal>=rows.length||m.sourceSHA!==rows[m.ordinal].sourceSHA||members.length&&m.ordinal<=members.at(-1).ordinal)return undefined;members.push({ordinal:m.ordinal,sourceSHA:m.sourceSHA});}
    const key=JSON.stringify(members);if(seenGroups.has(key)||members.some(m=>seenMembers.has(m.ordinal)))return undefined;seenGroups.add(key);for(const m of members)seenMembers.add(m.ordinal);
    whole.push({state:g.state,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,contextSHA:g.contextSHA,members,automaticStore:false,paintAuthority:false,...(Object.hasOwn(g,'sourceRole')?{sourceRole:g.sourceRole}:{})});
   }
  }
  out.push({edition,page:p.page,pageSHA:p.pageSHA,rows,automaticStore:false,paintAuthority:false,...(whole.length?{whole}:{})});
 }
 return out;
}
export async function historyAssociationTargetsMatch(evidence,body,sourceBody){
 try{
  for(const p of evidence??[]){
   const targets=body[p.page-1].result;
   const digests=await Promise.all(targets.map(t=>hash(t)));
   if(p.rows.some((r,i)=>r.targetSHA!==digests[i]))return false;
   if(p.whole?.length||p.rows.some(r=>r.reviewedContext)){
    const lines=sourceBody?.[p.page-1]?.lines;if(!cleanArray(lines)||lines.length!==targets.length||lines.some(t=>typeof t!=='string'))return false;
    const sourceDigests=await Promise.all(lines.map(t=>hash(t)));
    if(p.whole?.some(g=>g.members.some(m=>sourceDigests[m.ordinal]!==m.sourceSHA))||p.rows.some(r=>r.reviewedContext&&sourceDigests[r.ordinal]!==r.sourceSHA))return false;
   }
  }
  return true;
 }catch{return false;}
}
