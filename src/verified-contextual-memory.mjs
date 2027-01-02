import {captureLocalNativeActionOwner} from './local-native-action-source.mjs';
// Exact current context-dependent complete procedures. Local bytes contain
// only a domain-separated digest and Traditional Chinese. A hit always
// independently proves the current deterministic relation before use.
import {renderText,parseGlossary,verifyAutomaticRelation} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {nativeItemOwnershipForDocument,nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {nativeSemanticGroupCurrent,reviewedNativeCompleteGroupTarget,reproveReviewedNativeSingletonContext,currentImmediateNativeWholeCandidate} from './source-semantic-group.mjs';
import {pageSourceContextCurrent} from './upload-coverage.mjs';
import {translationAssociationContextualCandidateCurrent,translationAssociationProposalCurrent,currentNativeWholeContextualLearningRows,readImmediateTranslationAssociationOwner} from './translation-time-association.mjs';
import {automaticReuseSourceEligible,captureCurrentAutomaticRelationKey,captureCurrentAutomaticSourceKey,captureAutomaticMemoryHit} from './automatic-translation-memory.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
import {captureNativeRecoveredCurrentOwner,captureReviewedRecoveredNativeTarget,proveReviewedRecoveredNativeTarget} from './reviewed-recovered-native-target.mjs';
import {readPublicReconstructedFullRawGroups} from './public-reconstructed-body-reading.mjs';
import {readCommittedExactSupplementalWhole,readCurrentCommittedSupplementalReceipt} from './native-main-body-projection.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {readPendingVerifiedAssociationCandidates} from './pending-verified-association.mjs';
import {verifiedTaiwanTechnicalLabel} from './public-taiwan-technical-evidence.mjs';
const tokens=new WeakMap(),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d:null;};
const H=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const completeSource=s=>typeof s==='string'&&s.length<=1400&&(s.match(/[A-Za-z]+/gu)??[]).length>=4&&!/[\u0000-\u001f\u007f\ufffd]/u.test(s)&&!/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|https?:\/\/|www\./iu.test(s);
const targetOK=(s,t)=>typeof t==='string'&&s!==t&&/\p{Script=Han}/u.test(t)&&admitsDomainSentence(s,t)&&printedNumericInvariant(s,t).exact&&!translationIssues(s,t,true).length;
function captureTerms(terms,source){
 try{
  if(Object.getPrototypeOf(terms)!==Map.prototype)return null;
  const descriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=descriptor?.value;
  if(descriptor&&!own(terms,'userKeys')||!descriptor&&'userKeys' in terms||keys!==undefined&&Object.getPrototypeOf(keys)!==Set.prototype)return null;
  const lower=source.toLowerCase(),relevant=k=>lower.includes(k.toLowerCase());
  const stamp=()=>{const now=Object.getOwnPropertyDescriptor(terms,'userKeys');if(Boolean(now)!==Boolean(descriptor)||now&&(!own(terms,'userKeys')||now.value!==keys)||!now&&'userKeys' in terms)return null;
   if(keys!==undefined&&(Object.getPrototypeOf(keys)!==Set.prototype||[...Set.prototype.values.call(keys)].some(k=>typeof k!=='string'||!k.trim()||relevant(k))))return null;
   const rows=[...Map.prototype.entries.call(terms)];if(rows.some(([k,v])=>typeof k!=='string'||!k.trim()||typeof v!=='string'))return null;
   return JSON.stringify(rows.filter(([k])=>relevant(k)).sort((a,b)=>a[0].localeCompare(b[0])));
  };
  const before=stamp();if(before===null)return null;let valid=true;
  return {stamp:before,current:()=>{try{return valid=valid&&stamp()===before;}catch{return valid=false;}}};
 }catch{return null;}
}
// Ordered semantic tuple, intentionally distinct from generic source memory.
// Native custody remains an adapter; Office must independently supply its
// own source proof before consuming this semantic relation on its route.
function contextBytes(doc,page,ordinal,context,profile,termStamp,label=null){
 const section=doc.sections[page-1],lines=section.units.map(u=>u.orig),first=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));
 const near=n=>{const s=doc.sections[page-1+n];return s?{page:s.p,lines:s.units.map(u=>u.orig)}:null;};
 if(context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.nativePageView!==section.view||
    context.nativePageRotation!==section.view?.rotation||context.documentDigest!==doc.fileDigest||context.sourcePage!==page||
    JSON.stringify(context.nativePageLines)!==JSON.stringify(lines)||JSON.stringify(context.nativeDocumentLines)!==JSON.stringify(first)||
    JSON.stringify(context.nativeAdjacentPageLines)!==JSON.stringify({prev:near(-1),next:near(1)})||
    context.maintenanceContext!==maintenanceContext(lines)||context.documentMaintenanceContext!==maintenanceContext(first))return null;
 const key=portableContextKey(doc,page,ordinal,context,profile,termStamp,label);
 const stamp=JSON.stringify([doc.fileDigest,page,ordinal,lines,first,near(-1),near(1),context.documentScope,context.automaticMemoryScope,context.chamberScope,context.cassetteFeedContext,context.maintenanceContext,context.documentMaintenanceContext]);
 return key?{key,stamp}:null;
}
function portableContextKey(doc,page,ordinal,context,profile,termStamp,label=null){
 try{
  const units=doc.sections[page-1].units,source=units[ordinal]?.orig;
  const previous=units[ordinal-1]?.orig??doc.sections[page-2]?.units?.at(-1)?.orig??null,next=units[ordinal+1]?.orig??doc.sections[page]?.units?.[0]?.orig??null;
  if(!completeSource(source)&&!label||previous===null&&(ordinal!==0||page!==1)||next===null&&(ordinal!==units.length-1||page!==doc.sections.length))return null;
  const normalized=t=>typeof t==='string'?t.trim().replace(/\s+/gu,' '):null;
  const domain=s=>typeof s==='string'&&!/^(?:fab|litho):(?:edition-local-|document-)[a-f0-9]{64}$/u.test(s)?s:null;
  return JSON.stringify([label?'verified-contextual-technical-label-v1':'verified-contextual-complete-v2','en','zh-Hant-TW',label?label.role:'complete-procedure',normalized(source),previous===null?['document-start']:['previous',normalized(previous)],next===null?['document-end']:['next',normalized(next)],
   [profile,domain(context.documentScope),domain(context.automaticMemoryScope),context.chamberScope,context.cassetteFeedContext,context.maintenanceContext,context.documentMaintenanceContext],termStamp]);
 }catch{return null;}
}
async function sourceContext({doc,page,unit,profile,terms,context,sourceProof,readRevision,current,blocked}){
 try{
  if(!doc?.renderComparison||!hex(doc.fileDigest)||!Number.isSafeInteger(page)||page<1||doc.scannedPages?.includes(page)||
    !['fab','litho'].includes(profile)||detectDocumentProfile(doc.sections)!==profile||typeof current!=='function'||typeof blocked!=='function'||typeof readRevision!=='function')return null;
  const edition=doc.fileDigest,section=doc.sections[page-1],ordinal=section?.units.indexOf(unit),source=unit?.orig;
  const label=verifiedTaiwanTechnicalLabel(source,context?.nativePageLines,terms);
  if(ordinal<0||!completeSource(source)&&!label||unit.text!==source||readNativeTypedRole(source)?.occurrenceOnly===true)return null;
  const lexical=captureTerms(terms,source),bytes=lexical&&contextBytes(doc,page,ordinal,context,profile,lexical.stamp,label);
  if(!lexical||!bytes||bytes.key.length>65536||bytes.stamp.length>262144)return null;
  let valid=true;
  const sourceStill=()=>lexical.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&verifiedTaiwanTechnicalLabel(source,context?.nativePageLines,terms)===label&&contextBytes(doc,page,ordinal,context,profile,lexical.stamp,label)?.stamp===bytes.stamp;
  const base=()=>{if(!valid)return false;try{if(!sourceStill())return valid=false;const selected=current();if(!sourceStill()||selected!==true)return valid=false;const denied=blocked();return valid=sourceStill()&&denied===false;}catch{return valid=false;}};
  if(!base())return null;const key=await H(bytes.key);if(!base())return null;
  const recovered=captureNativeRecoveredCurrentOwner({doc,page,unit,context}),priorRecovered=recovered?captureReviewedRecoveredNativeTarget({doc,page,unit,profile,terms,context}):null;
  let ownerStamp=null;const owner=()=>recovered?recovered.current()?{role:recovered.role,sourceSHA:recovered.sourceSHA,rawOwnerSHA:recovered.rawOwnerSHA,geometrySHA:recovered.geometrySHA}:null:nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];
  // Callback-free terminal custody. A revision or association callback
  // may mutate the relevant terms/source while returning a valid revision.
  const terminal=()=>{if(!valid)return false;try{return valid=sourceStill()&&ownerStamp!==null&&JSON.stringify(owner())===ownerStamp;}catch{return valid=false;}};
  const live=()=>{if(!base()||!terminal())return false;try{const revision=readRevision();if(!terminal())return false;const proof=pageSourceContextCurrent(sourceProof,doc,page,revision);return valid=terminal()&&proof===true;}catch{return valid=false;}};
  const activate=()=>{if(!base())return false;const o=owner();if(!o||!hex(o.sourceSHA)||(!recovered&&(o.role!=='native-extraction-source-items-only'||!Array.isArray(o.indices)||!o.indices.length))||(recovered&&o.role!==recovered.role))return false;ownerStamp=JSON.stringify(o);return live();};
  const prove=async target=>{
   if(!targetOK(source,target)||!live())return false;
   if(priorRecovered?.text===target&&await proveReviewedRecoveredNativeTarget(priorRecovered,live)&&live())return true;
   if(!live())return false;
   for(const map of [terms,parseGlossary(defaultTerms(profile))]){
    let inferred=false;const r=await renderText(source,map,()=>{inferred=true;throw Error('Verified context never infers');},{...context,sourceOrdinal:ordinal,allowSentenceRetry:false,allowInstructionRetry:false});
    if(inferred||!live()||r?.verifiedProcedure!==true||r.review||r.issue||r.untranslated||r.pageBoundRecovery||r.sourceOnlyCandidate||r.text!==target)return false;
   }
   return live();
  };
  return {key,source,ordinal,activate,live,terminal,prove};
 }catch{return null;}
}
export async function prepareVerifiedContextualLearning(input,{entry,target,immediateOwnerReceipt=null}={}){
 try{
  const r=await sourceContext(input);if(!r||!r.activate())return null;
  const ownerCurrent=()=>!!readImmediateTranslationAssociationOwner(immediateOwnerReceipt,{doc:input.doc,page:input.page,ordinal:r.ordinal,unit:input.unit,source:r.source,target});
  const entryStill=()=>immediateOwnerReceipt?ownerCurrent():entry?.unresolved?.[r.ordinal]!==true&&entry?.lines?.[r.ordinal]===r.source&&entry?.result?.[r.ordinal]===target;
  let valid=true;const exact=()=>{if(!valid)return false;try{if(!entryStill()||!r.live()||!entryStill())return valid=false;const approved=immediateOwnerReceipt?ownerCurrent():translationAssociationContextualCandidateCurrent({doc:input.doc,entry,page:input.page,ordinal:r.ordinal,source:r.source,target});return valid=r.terminal()&&entryStill()&&approved===true;}catch{return valid=false;}};
  if(!exact())return null;
  // Existing generic authority wins, but the current page must mint the
  // same durable key now instead of waiting for whole-document completion.
  const generic=automaticReuseSourceEligible(input.context.automaticMemoryScope,r.source)&&(immediateOwnerReceipt?ownerCurrent():translationAssociationProposalCurrent({doc:input.doc,entry,page:input.page,ordinal:r.ordinal,source:r.source,target}));
  if(!exact())return null;
  if(generic&&await verifyAutomaticRelation(r.source,target,input.terms,{...input.context,sourceOrdinal:r.ordinal})){
   if(!exact())return null;const lease=await captureCurrentAutomaticRelationKey(input.doc,input.context.automaticMemoryScope,r.source,target);
   if(!lease||!exact())return null;
   let currentValid=true;const current=()=>currentValid=currentValid&&lease.current()&&exact()&&lease.current();
   if(!current())return null;const token=Object.freeze({});tokens.set(token,Object.freeze({key:lease.key,text:target,genericSource:r.source,nativeAction:captureLocalNativeActionOwner({doc:input.doc,page:input.page,ordinals:[r.ordinal],source:r.source,profile:input.profile,terms:input.terms}),current}));return token;
  }
  // A reused generic target is deliberately not a fresh proposal receipt.
  // Re-prove the existing exact durable key before suppressing a redundant
  // contextual candidate. No key/target match or semantic proof is not a hit.
  if(!generic&&automaticReuseSourceEligible(input.context.automaticMemoryScope,r.source)&&typeof input.existingGenericMemory==='function'){
   const stored=input.existingGenericMemory(),rows=stored.rows,storedCurrent=stored.current;
   if(!Array.isArray(rows)||typeof storedCurrent!=='function'||!storedCurrent()||!exact())return null;
   const lease=await captureCurrentAutomaticRelationKey(input.doc,input.context.automaticMemoryScope,r.source,target);
   if(!exact()||!storedCurrent())return null;
   if(lease){
    const matches=rows.filter(row=>own(row,'key')?.value===lease.key);
    const row=matches.length===1?matches[0]:null;
    const match=()=>row&&rows.filter(x=>own(x,'key')?.value===lease.key).length===1&&rows.includes(row)&&own(row,'key')?.value===lease.key&&own(row,'translation')?.value===target&&!own(row,'blocked')?.value;
    if(match()){
     const live=()=>match()&&storedCurrent()&&lease.current()&&exact()&&lease.current()&&storedCurrent()&&match();
     if(!live())return null;
     const proved=await verifyAutomaticRelation(r.source,target,input.terms,{...input.context,sourceOrdinal:r.ordinal});
     if(!live())return null;
     if(proved===true){
      // The original durable generic target is already approved. Its
      // independently re-proved current native occurrence belongs on that
      // SAME row, not a second contextual key or a new proposed meaning.
      const nativeAction=captureLocalNativeActionOwner({doc:input.doc,page:input.page,ordinals:[r.ordinal],source:r.source,profile:input.profile,terms:input.terms});
      if(!nativeAction||!live())return null;
      const already=row.nativeActions?.some(a=>JSON.stringify(a)===JSON.stringify(nativeAction));
      if(already)return null;
      const current=()=>lease.current()&&exact()&&lease.current();
      if(!current())return null;const token=Object.freeze({});tokens.set(token,Object.freeze({key:lease.key,text:target,genericSource:r.source,nativeAction,existingGenericOnly:true,current}));return token;
     }
    }
   }
  }
  if(!exact()||!await r.prove(target)||!exact())return null;
  const token=Object.freeze({});tokens.set(token,Object.freeze({key:r.key,text:target,nativeAction:captureLocalNativeActionOwner({doc:input.doc,page:input.page,ordinals:[r.ordinal],source:r.source,profile:input.profile,terms:input.terms}),current:exact}));return token;
 }catch{return null;}
}
export function readVerifiedContextualLearning(token){const r=tokens.get(token);return r?.current()?r:null;}
// A pending local write is not a memory hit or automatic approval. Read
// only proposals for the independently current exact source key; verify
// current semantics first, then the normal page commit creates authority.
function pendingKeyCompatible(memory,key,target){
 try{if(!Array.isArray(memory))return false;let count=0;
  for(let i=0;i<memory.length;i++){const row=own(memory,String(i))?.value,k=own(row,'key')?.value;if(typeof k!=='string')return false;if(k!==key)continue;
   if(++count>1||own(row,'blocked')?.value===true||own(row,'translation')?.value!==target)return false;
  }return true;
 }catch{return false;}
}
export async function reprovePendingVerifiedContextualProposal(storage,memory,input,canonical=null){
 try{const r=await sourceContext(input);if(!r||!r.activate())return null;
  const scope=input.context.automaticMemoryScope,genre=automaticReuseSourceEligible(scope,r.source)?await captureCurrentAutomaticSourceKey(input.doc,scope,r.source):null;
  if(!r.live())return null;
  const matches=[],keys=[{key:r.key,generic:false},...(genre?[{key:genre.key,generic:true}]:[])];
  for(const route of keys){
   if(!r.live()||route.generic&&!genre.current())return null;
   const rows=await readPendingVerifiedAssociationCandidates(storage,route.key);
   if(!r.live()||route.generic&&!genre.current())return null;
   for(const candidate of rows){
    const current=()=>r.live()&&candidate.current()&&(!route.generic||genre.current())&&pendingKeyCompatible(memory,route.key,candidate.text)&&r.live()&&candidate.current()&&pendingKeyCompatible(memory,route.key,candidate.text);
    if(!current()||canonical!==null&&candidate.text!==canonical||!targetOK(r.source,candidate.text))continue;
    const proved=route.generic?await verifyAutomaticRelation(r.source,candidate.text,input.terms,{...input.context,sourceOrdinal:r.ordinal}):await r.prove(candidate.text);
    if(proved&&current())matches.push({text:candidate.text,current});
   }
  }
  if(!matches.length||new Set(matches.map(m=>m.text)).size!==1||!r.live())return null;
  const match=matches[0];return match.current()?Object.freeze({text:match.text,current:match.current,pendingProposal:true,automaticStore:false,paintAuthority:false}):null;
 }catch{return null;}
}
export async function lookupVerifiedContextualMemory(memory,input,canonical=null){
 try{
  if(!Array.isArray(memory)||!memory.length)return null;
  const {doc,page,unit,profile,terms,context}=input,ordinal=doc?.sections?.[page-1]?.units?.indexOf(unit),lexical=captureTerms(terms,unit?.orig??'');
  const label=verifiedTaiwanTechnicalLabel(unit?.orig,context?.nativePageLines,terms);
  const keyBytes=lexical&&portableContextKey(doc,page,ordinal,context,profile,lexical.stamp,label);if(!keyBytes||keyBytes.length>65536)return null;
  const key=await H(keyBytes);if(!lexical.current())return null;
  const hit=captureAutomaticMemoryHit(memory,key,input.readMemory??(()=>memory));if(!hit||canonical!==null&&hit.text!==canonical)return null;
  const r=await sourceContext({...input,current:()=>input.current()&&hit.current()&&input.current()});if(!r||r.key!==key||!r.activate())return null;
  const text=hit.text;if(!await r.prove(text)||!r.live())return null;
  return {text,current:r.live};
 }catch{return null;}
}

// Whole current native reconstruction uses a distinct contextual key. It is
// never a phantom single row, a prior source-only approval, or a physical
// receipt. Only the same independently current ordered owner group and
// deterministic complete semantic relation can reuse/store it.
function groupContextBytes(doc,page,ordinals,source,context,profile,termStamp){
 try{
  const section=doc.sections[page-1],units=section.units,lines=units.map(u=>u.orig),first=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));
  const near=n=>{const s=doc.sections[page-1+n];return s?{page:s.p,lines:s.units.map(u=>u.orig)}:null;};
  if(context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==units||context.nativePageView!==section.view||context.nativePageRotation!==section.view?.rotation||
     context.documentDigest!==doc.fileDigest||context.sourcePage!==page||JSON.stringify(context.nativePageLines)!==JSON.stringify(lines)||JSON.stringify(context.nativeDocumentLines)!==JSON.stringify(first)||
     JSON.stringify(context.nativeAdjacentPageLines)!==JSON.stringify({prev:near(-1),next:near(1)})||context.maintenanceContext!==maintenanceContext(lines)||context.documentMaintenanceContext!==maintenanceContext(first))return null;
  if(!completeSource(source)||!Array.isArray(ordinals)||!ordinals.length||ordinals.length>20||ordinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=units.length||k&&i!==ordinals[k-1]+1)||ordinals.map(i=>lines[i]).join(' ')!==source)return null;
  const a=ordinals[0],b=ordinals.at(-1),previous=lines[a-1]??doc.sections[page-2]?.units?.at(-1)?.orig??null,next=lines[b+1]??doc.sections[page]?.units?.[0]?.orig??null;
  if(previous===null&&(a!==0||page!==1)||next===null&&(b!==units.length-1||page!==doc.sections.length))return null;
  const norm=t=>typeof t==='string'?t.trim().replace(/\s+/gu,' '):null;
  const domain=s=>typeof s==='string'&&!/^(?:fab|litho):(?:edition-local-|document-)[a-f0-9]{64}$/u.test(s)?s:null;
  const key=JSON.stringify(['verified-contextual-complete-group-v1','en','zh-Hant-TW','complete-procedure-group',norm(source),previous===null?['document-start']:['previous',norm(previous)],next===null?['document-end']:['next',norm(next)],
   [profile,domain(context.documentScope),domain(context.automaticMemoryScope),context.chamberScope,context.cassetteFeedContext,context.maintenanceContext,context.documentMaintenanceContext],termStamp]);
  const stamp=JSON.stringify([doc.fileDigest,page,ordinals,lines,first,near(-1),near(1),context.documentScope,context.automaticMemoryScope,context.chamberScope,context.cassetteFeedContext,context.maintenanceContext,context.documentMaintenanceContext]);
  return {key,stamp};
 }catch{return null;}
}
// Capture the actual raw membership of each ordered native member, once.
// An equal-looking source from another owner or a raw replacement is held.
function nativeWholeOwnerCurrent(doc,page,list,reviewedSingleton=false){
 try{
  const roster=nativeItemOwnershipForDocument(doc,page),owners=list.map(n=>roster?.rows[n]),raw=owners.flatMap(o=>o?.indices??[]);
  if(list.length<(reviewedSingleton?1:2)||owners.some(o=>o?.role!=='native-extraction-source-items-only'||!o.indices.length)||raw.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=raw[i-1])||
    roster.rows.some((o,i)=>!list.includes(i)&&o?.indices?.some(n=>raw.includes(n))))return null;
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const receipts=list.map(n=>nativeOwnedOrdinaryLineIndicesForDocument(doc,page,n));
  if(receipts.some((r,i)=>!r||!same(r.lines.flatMap(l=>l.indices),owners[i].indices)))return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=receipts.every((r,i)=>{
   const now=readNativeOwnedMultilineLineIndicesAndOwner(r,{doc,page,ordinal:list[i]});return now?.owner?.sourceSHA===owners[i].sourceSHA&&same(now.owner.indices,owners[i].indices);
  })&&(()=>{const now=nativeItemOwnershipForDocument(doc,page);return !!now&&!now.rows.some((o,i)=>!list.includes(i)&&o?.indices?.some(n=>raw.includes(n)));})();}catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}
// Derive only the current candidate keys that can affect this paragraph's
// member/whole semantic lookup. This is a negative revision fence, NOT
// source admission, a memory hit, learning, or paint authority. The existing
// exact source/lexical/owner lookup still independently proves every use.
export async function contextualParagraphRevisionKeys({doc,page,ordinals,source,profile,terms,context}={}){
 try{
  const units=doc?.sections?.[page-1]?.units;if(!Array.isArray(units)||!Array.isArray(ordinals)||!ordinals.length||ordinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=units.length||k&&i!==ordinals[k-1]+1)||ordinals.map(i=>units[i].orig).join(' ')!==source)return [];
  const candidates=[];
  for(const i of ordinals){const member=units[i].orig,label=verifiedTaiwanTechnicalLabel(member,context?.nativePageLines,terms),lexical=captureTerms(terms,member),bytes=lexical&&contextBytes(doc,page,i,context,profile,lexical.stamp,label);if(bytes?.key)candidates.push(bytes.key);}
  const lexical=captureTerms(terms,source),whole=lexical&&groupContextBytes(doc,page,ordinals,source,context,profile,lexical.stamp);if(whole?.key)candidates.push(whole.key);
  // Reviewed singleton uses the exact ordinary member key in some routes.
  // Both source-qualified candidate forms stay within this one owner.
  if(lexical&&ordinals.length===1){const key=contextBytes(doc,page,ordinals[0],context,profile,lexical.stamp)?.key;if(key)candidates.push(key);}
  return await Promise.all([...new Set(candidates.filter(k=>k.length<=65536))].map(H));
 }catch{return [];}
}
async function exactGroupSourceContext({doc,page,ordinals,source,profile,terms,context,sourceProof,readRevision,current,blocked,nativeGroup}={},committedNative=null){
 try{
  if(!doc?.renderComparison||!hex(doc.fileDigest)||!Number.isSafeInteger(page)||page<1||doc.scannedPages?.includes(page)||!['fab','litho'].includes(profile)||detectDocumentProfile(doc.sections)!==profile||
     [readRevision,current,blocked].some(f=>typeof f!=='function'))return null;
  const section=doc.sections[page-1],units=section?.units,edition=doc.fileDigest,lexical=captureTerms(terms,source),groupBytes=lexical&&groupContextBytes(doc,page,ordinals,source,context,profile,lexical.stamp);
  if(!groupBytes||groupBytes.key.length>65536||groupBytes.stamp.length>262144)return null;
  const list=Object.freeze(ordinals.slice()),refs=list.map(i=>units[i]),proof=doc.publicReconstructedBodyReadingAt?.(page);
  const match=readPublicReconstructedFullRawGroups(proof,{doc,page}).filter(g=>g.exactSupplementalWhole===true&&g.source===source&&g.ordinals.length===list.length&&g.ordinals.every((i,k)=>i===list[k]));
  if(match.length>1)return null;
  const ordinary=committedNative??(nativeGroup&&nativeGroup.sourceProvenance==='native-item-bound'&&nativeGroup.source===source&&nativeGroup.members.length===list.length&&nativeGroup.members.every((m,i)=>m.page===page&&m.ordinal===list[i])&&nativeSemanticGroupCurrent(nativeGroup,doc)?{current:()=>nativeSemanticGroupCurrent(nativeGroup,doc)}:null);
  // A previously authenticated reviewed singleton uses the existing one-row
  // portable semantic key. Legacy supplemental and multi-owner keys stay
  // byte-identical; an unapproved one-member candidate cannot enter.
  const reviewedSingleton=!match.length&&list.length===1&&!!ordinary&&
   (committedNative?.approved===true&&typeof committedNative.approvedTermsCurrent==='function'&&committedNative.current()===true||
    nativeGroup&&['native-reviewed-singleton','native-reviewed-complete-reading'].includes(nativeGroup.role)&&nativeSemanticGroupCurrent(nativeGroup,doc));
  const bytes=reviewedSingleton?{...groupBytes,key:portableContextKey(doc,page,list[0],context,profile,lexical.stamp)}:groupBytes;
  if(!bytes.key||bytes.key.length>65536)return null;
  const ownerCurrent=!match.length&&ordinary?nativeWholeOwnerCurrent(doc,page,list,reviewedSingleton):null;
  const group=match[0]??(ownerCurrent?{current:()=>ownerCurrent()&&ordinary.current()&&ownerCurrent()}:null);
  if(!group)return null;let valid=true,extra=()=>true,extraBound=false;
  const fixed=()=>{if(!valid)return false;try{return valid=extra()&&lexical.current()&&group.current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&ordinals.length===list.length&&list.every((i,k)=>ordinals[k]===i&&units[i]===refs[k]&&units[i].text===units[i].orig)&&groupContextBytes(doc,page,list,source,context,profile,lexical.stamp)?.stamp===bytes.stamp&&extra();}catch{return valid=false;}};
  const live=()=>{if(!fixed())return false;try{
   if(current()!==true||!fixed())return valid=false;
   for(const u of refs)if(blocked(u,u.orig)!==false||!fixed()||blocked(u,source)!==false||!fixed())return valid=false;
   const revision=readRevision();if(!fixed())return valid=false;
   return valid=pageSourceContextCurrent(sourceProof,doc,page,revision)===true&&fixed();
  }catch{return valid=false;}};
  if(!live())return null;const key=await H(bytes.key);if(!live())return null;
  const prove=async target=>{
   if(!targetOK(source,target)||!live())return false;
   // An already independently reviewed complete group can re-prove the
   // exact durable target through its actual private reviewed current role.
   if(reviewedSingleton&&nativeGroup?.role==='native-reviewed-singleton'){
    const prior=await reproveReviewedNativeSingletonContext(nativeGroup,doc,{profile,terms,context,current:live,blocked:()=>!live()});
    return !!prior&&prior.text===target&&prior.current()&&live();
   }
   const prior=nativeGroup&&reviewedNativeCompleteGroupTarget(nativeGroup,doc);
   if(prior&&prior.source===source&&prior.text===target&&typeof prior.approvedTermsCurrent==='function'&&live()&&prior.approvedTermsCurrent(terms)&&prior.current()&&live()&&prior.approvedTermsCurrent(terms))return true;
   for(const map of [terms,parseGlossary(defaultTerms(profile))]){
    let inferred=false;const r=await renderText(source,map,()=>{inferred=true;throw Error('Verified whole context never infers');},{...context,sourceOrdinal:list[0],allowSentenceRetry:false,allowInstructionRetry:false});
    if(inferred||!live()||r?.verifiedProcedure!==true||r.review||r.issue||r.untranslated||r.pageBoundRecovery||r.sourceOnlyCandidate||r.text!==target)return false;
   }
   return live();
  };
  const bindExtraCurrent=fn=>{if(extraBound||typeof fn!=='function')return false;extraBound=true;extra=fn;return fixed();};
  return {key,source,list,live,prove,bindExtraCurrent};
 }catch{return null;}
}
// Exact existing own-data memory row and unique membership are captured
// before the independent semantic await. An observed changed target/key,
// blocked flag, foreign equivalent row or duplicate key stays revoked.
function captureGroupMemoryTarget(memory,key){
 try{
  if(!Array.isArray(memory)||Object.getPrototypeOf(memory)!==Array.prototype)return null;
  const refs=[],keys=[];let match=null,index=-1;
  for(let i=0;i<memory.length;i++){
   const d=own(memory,String(i)),row=d?.value,k=own(row,'key');if(!d||!k||!hex(k.value))return null;
   refs.push(row);keys.push(k.value);
   if(k.value===key){if(match)return null;match=row;index=i;}
  }
  if(!match)return null;const target=own(match,'translation'),blocked=Object.getOwnPropertyDescriptor(match,'blocked');
  if(!target||typeof target.value!=='string'||blocked&&(!Object.hasOwn(blocked,'value')||blocked.value!==false&&blocked.value!==undefined))return null;
  const text=target.value;let valid=true;
  const current=()=>{if(!valid)return false;try{
   const now=Object.getOwnPropertyDescriptor(match,'blocked');
   return valid=Object.getPrototypeOf(memory)===Array.prototype&&memory.length===refs.length&&refs.every((r,i)=>own(memory,String(i))?.value===r&&own(r,'key')?.value===keys[i])&&
    own(memory,String(index))?.value===match&&own(match,'translation')?.value===text&&!!now===!!blocked&&(!blocked||Object.hasOwn(now,'value')&&Object.is(now.value,blocked.value));
  }catch{return valid=false;}};
  return current()?Object.freeze({text,current}):null;
 }catch{return null;}
}
export async function reprovePendingVerifiedContextualGroupProposal(storage,memory,input){
 try{const r=await exactGroupSourceContext(input);if(!r)return null;const candidates=await readPendingVerifiedAssociationCandidates(storage,r.key);if(!r.live())return null;const matches=[];
  for(const c of candidates){const current=()=>r.live()&&c.current()&&pendingKeyCompatible(memory,r.key,c.text)&&r.live()&&c.current()&&pendingKeyCompatible(memory,r.key,c.text);if(current()&&await r.prove(c.text)&&current())matches.push({text:c.text,current});}
  if(!matches.length||new Set(matches.map(m=>m.text)).size!==1)return null;const match=matches[0];return match.current()?Object.freeze({text:match.text,current:match.current,pendingProposal:true,automaticStore:false,paintAuthority:false}):null;
 }catch{return null;}
}
export async function lookupVerifiedContextualGroupMemory(memory,input){
 try{
  if(!Array.isArray(memory)||!memory.length)return null;
  const r=await exactGroupSourceContext(input);if(!r)return null;
  const lease=captureGroupMemoryTarget(memory,r.key);
  if(!lease||!r.bindExtraCurrent(lease.current)||!await r.prove(lease.text)||!r.live()||!lease.current())return null;
  return Object.freeze({text:lease.text,current:r.live,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}
export async function prepareVerifiedContextualGroupLearning(input,{body,target,immediateReading=null,committedSupplemental=null}={}){
 try{
  const immediate=immediateReading?currentImmediateNativeWholeCandidate(immediateReading,input.doc,input.page):null;
  const supplemental=immediateReading?null:committedSupplemental===null?readCommittedExactSupplementalWhole({doc:input.doc,body,ordinals:input.ordinals}):readCurrentCommittedSupplementalReceipt(committedSupplemental,{doc:input.doc,body,ordinals:input.ordinals});
  if(committedSupplemental!==null&&!supplemental)return null;
  // The exact committed supplemental role already takes precedence in this
  // route. Do not enumerate unrelated native whole candidates only to
  // discard all of them. The selected original group and its independent
  // local source/target semantic proof still run at every required boundary.
  const native=supplemental?[]:(immediateReading?(immediate?[immediate]:[]):currentNativeWholeContextualLearningRows(input.doc,body,input.page)).filter(g=>g.source===input.source&&g.target===target&&g.ordinals.length===input.ordinals.length&&g.ordinals.every((n,i)=>n===input.ordinals[i]));
  const committed=supplemental??(native.length===1?native[0]:null);
  if(!committed||committed.source!==input.source||committed.target!==target||!committed.current())return null;
  const r=await exactGroupSourceContext(input,supplemental?null:committed);
  if(!r||!committed.current()||!targetOK(input.source,target)||!(committed.approved===true&&typeof committed.approvedTermsCurrent==='function'&&committed.approvedTermsCurrent(input.terms)&&committed.current()&&r.live()&&committed.approvedTermsCurrent(input.terms)||await r.prove(target))||!committed.current()||!r.live())return null;
  let valid=true;const usedApproved=committed.approved===true&&typeof committed.approvedTermsCurrent==='function'&&committed.approvedTermsCurrent(input.terms);
  const live=()=>{try{return valid=valid&&committed.current()&&r.live()&&committed.current()&&(!usedApproved||committed.approvedTermsCurrent(input.terms));}catch{return valid=false;}};
  if(!live())return null;const token=Object.freeze({});tokens.set(token,Object.freeze({key:r.key,text:target,nativeAction:captureLocalNativeActionOwner({doc:input.doc,page:input.page,ordinals:input.ordinals,source:input.source,profile:input.profile,terms:input.terms}),current:live}));return token;
 }catch{return null;}
}
