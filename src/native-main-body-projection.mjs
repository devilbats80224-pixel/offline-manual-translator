import {readCurrentApprovedInterleavedNativeWholeGroups} from './approved-interleaved-native-source.mjs';
import {readCurrentApprovedNativeWholeGroups} from './approved-native-group-source.mjs';
import {currentApprovedCommittedParagraphReading,compatibleReviewedParagraphTerms} from './source-semantic-group.mjs';
import {printedLiteralPolicy,printedNumericInvariant} from './printed-literal-policy.mjs';
import {reconstructedPrintedRoleScreen} from './reconstructed-printed-role.mjs';
import {screenReading} from "./upload-coverage.mjs";
import {admitsDomainSentence} from "./domain-candidate-admission.mjs";
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {readPublicReconstructedNativeOwnerGroups,readPublicReconstructedFullRawGroups} from './public-reconstructed-body-reading.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {defaultTerms} from './glossary.mjs';
import {parseGlossary} from './core.mjs';
import {publicPrimaryBodyReadingMarkPresent} from './public-technical-phrases.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readNativeReviewedSplitBodyProjection,currentApprovedNativeReviewedSplitReadings} from './native-reviewed-split-body-projection.mjs';
// This is an exact current semantic display projection, not a new row target,
// physical owner, acceptance or saved history. Original result/unresolved/units
// never change. Empty continuation slots are display only.
const revokedByBody=new WeakMap(),mainBodyProofs=new WeakMap();
const rawNativeOwnerUnresolved=u=>{const tr=u&&Object.getOwnPropertyDescriptor(u,'tr');return !!tr&&Object.hasOwn(tr,'value')&&tr.value===null&&!publicPrimaryBodyReadingMarkPresent(u);};
// Status of this exact committed record on this exact body only. A newly
// reminted reading or other body never inherits a revoked display lease.
export const nativeMainBodyProjectionRevoked=(body,reading)=>revokedByBody.get(body)?.has(reading)===true;
// Pre-inference selection for genuinely current complete raw reconstruction.
// No per-row target is returned and no provider or memory action is performed
// here. The caller's existing independent-member preflight can only veto.
// Actual BODY display independently rebinds the same private source proof.
export async function prepareReconstructedBodyOwnerDrafts({doc,section,terms,profile,current,blocked,established,automatic}={}){
 const selected=new Map();
 try{
  if(!doc||!section||doc.sections?.[section.p-1]!==section||!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||typeof established!=='function'||typeof automatic!=='function'||current()!==true)return selected;
  const units=section.units,refs=units.slice(),page=section.p,stamp=JSON.stringify([...terms]),proof=doc.publicReconstructedBodyReadingAt?.(page);
  if(proof?.hasRawNativeOwnerGroups!==true)return selected;
  const candidates=readPublicReconstructedNativeOwnerGroups(proof,{doc,page});
  const structural=()=>doc.sections[page-1]===section&&section.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i])&&JSON.stringify([...terms])===stamp;
  const globallyCurrent=()=>structural()&&current()===true&&structural();
  for(const g of candidates){
   if(!globallyCurrent())return new Map();
   const members=g.ordinals.map(i=>units[i]),sources=[g.source,...members.map(u=>u?.orig)];
   if(members.some(u=>!u||selected.has(u))||sources.some(source=>typeof source!=='string'||!compatibleReviewedParagraphTerms(terms,profile,source)))continue;
   const intents=sources.map(source=>captureReviewedReconstructedTermIntent(terms,source));if(intents.some(f=>!f))continue;
   let valid=true;const live=()=>{if(!valid)return false;try{
    const owner=()=>globallyCurrent()&&members.every(u=>u.text===u.orig&&rawNativeOwnerUnresolved(u));
    const invoke=f=>owner()&&f()===true&&owner();
    return valid=invoke(g.current)&&intents.every(f=>invoke(f))&&members.every(u=>invoke(()=>blocked(u,u.orig)===false)&&invoke(()=>blocked(u,g.source)===false));
   }catch{return valid=false;}};
   if(!live())continue;
   let independent=false;
   for(const u of members){
    if(!live())break;const fixed=await established(u);if(!live())break;if(fixed!==false){independent=true;break;}
    const prior=await automatic(u);if(!live())break;if(prior!==false){independent=true;break;}
   }
   if(independent||!live())continue;
   const record=Object.freeze({current:live,sourceOnly:true,paintAuthority:false,automaticStore:false});
   for(const u of members)selected.set(u,record);
  }
  return globallyCurrent()&&[...selected.values()].every(r=>r.current())&&[...selected.keys()].every(rawNativeOwnerUnresolved)?selected:new Map();
 }catch{return new Map();}
}

// Local whole-source drafts are explicitly provisional. They cannot mint a row
// translation, physical receipt, association or history entry. A complete raw
// owner set is necessary even when its earlier logical slices omitted glyphs.
const fullRawDraftTokens=new WeakMap(),fullRawDraftBodies=new WeakMap(),usedFullRawDrafts=new WeakSet(),pendingCanonicalViews=new WeakMap(),exactSupplementalReceipts=new WeakMap();
function currentClosedRecipeTerms(g,terms,profile,source){
 if(g?.approvedCurrentGroup===true){const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase());return ![...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant)&&projectRequiredTerminology(g.logicalSource??g.source,g.expectedTarget,terms)===g.expectedTarget;}
 if(g?.currentClosedSemantic!==true)return compatibleReviewedParagraphTerms(terms,profile,source);
 if(g.plainTermsRole==='fo13-figure-caption')return compatibleReviewedParagraphTerms(terms,profile,source);
 if(g.plainTermsRole!=='nitride-residue-explanation')return false;
 const baseline=parseGlossary(defaultTerms(profile)),checked=new Map(terms);
 for(const [key,value] of [['nitride passivation layer','氮化物鈍化層'],['wet wipe','濕擦']])if(checked.get(key)===value){if(baseline.has(key))checked.set(key,baseline.get(key));else checked.delete(key);}
 return compatibleReviewedParagraphTerms(checked,profile,source);
}
// The generic mask ambiguity screen is a request for semantic evidence,
// not evidence that the exact approved target is wrong. Only the actual
// current native whole source and its unique lithographic scope can answer
// it. No generated, alternate target or unrelated origin enters this path.
function currentApprovedWholeScreen(g,source,target,doc,page,profile){
 const reading=screenReading(source,target,{maintenance:true});
 if(reading.state==='reading-screen-clear')return true;
 if(reading.state!=='quality-screen'||reading.issues.length!==1||reading.issues[0]!=='mask-sense-unconfirmed'||g.approvedCurrentGroup!==true||g.expectedTarget!==target||profile!=='litho'||!/光罩/u.test(target)||detectDocumentProfile(doc.sections)!=='litho'||g.current()!==true)return false;
 const canonical=g.logicalSource??g.source,scope={edition:doc.fileDigest,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source:canonical}),p=readPositiveApprovedSense(canonical,scope);
 return a?.translation===target&&a.targetSHA===sha(target)&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA&&g.current()===true;
}
export async function prepareReconstructedFullRawDrafts({doc,section,terms,profile,current,committedCurrent,committedWholeCurrent,currentApprovedGroup,blocked,blockedApprovedGroup=blocked,established,automatic,translate,lookupWhole,onCanonicalReady}={}){
 const selected=new Map();
 try{
  if(!doc||!section||doc.sections?.[section.p-1]!==section||!(terms instanceof Map)||[current,committedCurrent,blocked,established,automatic,translate].some(f=>typeof f!=='function')||current()!==true)return selected;
  const units=section.units,refs=units.slice(),page=section.p,stamp=JSON.stringify([...terms]),keys=JSON.stringify([...terms.userKeys??[]]),proof=doc.publicReconstructedBodyReadingAt?.(page);
  const candidates=readPublicReconstructedFullRawGroups(proof,{doc,page});if(!candidates.length)return selected;
  const structural=()=>doc.sections[page-1]===section&&section.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i])&&JSON.stringify([...terms])===stamp&&JSON.stringify([...terms.userKeys??[]])===keys;
  const literalContext={maintenanceContext:true,nativePageLines:units.map(u=>u.orig),documentDigest:doc.fileDigest,sourcePage:page,nativePageUnits:units,nativePageRotation:section.view?.rotation,nativePageView:section.view,nativeDocumentRef:doc,nativeSectionRef:section};
  const described=candidates.map(g=>{
   const prior=g.prior,printedRole=reconstructedPrintedRoleScreen(prior?.source,prior?.target);
   const literalCurrent=()=>{if(typeof prior?.source!=='string'||prior.source!==prior.target)return false;const p=printedLiteralPolicy(prior.source,literalContext);return p.role==='standalone-url'&&p.approved===true&&p.preserve===true;};
   const literal=literalCurrent(),logicalRole=printedRole??(literal?Object.freeze({role:'standalone-url',accepted:true}):null);
   // A private current reviewed logical role is not authority to translate
   // every raw glyph. Reuse its exact approved logical source target;
   // exact standalone URL is a preserved literal, not a Chinese translation.
   const canonical=!!(!g.exactSupplementalWhole&&logicalRole?.accepted&&prior?.sourceOnly===true&&prior.paintAuthority===false&&prior.automaticStore===false&&
    typeof prior.source==='string'&&typeof prior.target==='string'&&sha(prior.source)===prior.sourceSHA&&sha(prior.target)===prior.targetSHA&&
    prior.reviewedAssociationRequired!==true&&!proof?.supersededReadings?.includes(prior)&&
    (literal?screenReading(prior.source,prior.target,{maintenance:true}).state==='exact-printed-literal':
      screenReading(prior.source,prior.target,{maintenance:true}).state==='reading-screen-clear'&&admitsDomainSentence(prior.source,prior.target)));
   return {g,prior,logicalRole,literal,literalCurrent,canonical};
  });
  // Reuse all independently current canonical roles before asking the local
  // model about any other full raw group. Their pending card is source-only.
  let notified=false;
  const notify=()=>{
   if(notified)return true;notified=true;
   if(typeof onCanonicalReady!=='function')return true;
   const states=[...new Set(selected.values())].map(t=>fullRawDraftTokens.get(t)).filter(s=>s?.canonical);
   if(!states.length)return true;
   const receipt=createPendingCanonicalView(doc,section,states);if(!receipt)return false;
   try{onCanonicalReady(receipt);}catch{}
   return !!readPendingReconstructedCanonical({doc,section,receipt});
  };
  for(const {g,prior,logicalRole,literal,literalCurrent,canonical} of [...described.filter(r=>r.canonical),...described.filter(r=>!r.canonical)]){
   if(!canonical&&!notify())return new Map();
   // A known exact literal with refused prior custody never falls through to
   // a damaged raw-model guess. Other literal roles are not generalized.
   if(literal&&!canonical)continue;
   const admissionBlocked=g.approvedCurrentGroup===true?blockedApprovedGroup:blocked;
   const members=g.ordinals.map(i=>units[i]),sources=[g.source,...members.map(u=>u?.orig),...(logicalRole?[prior.source]:[])];
   if(members.some(u=>!u||selected.has(u))||sources.some(source=>typeof source!=='string'||!currentClosedRecipeTerms(g,terms,profile,source)))continue;
   const intents=sources.map(source=>captureReviewedReconstructedTermIntent(terms,source));if(intents.some(f=>!f))continue;
   let valid=true,committed=false,lookupLease=null;
   const passive=()=>structural()&&members.every(u=>u.text===u.orig&&rawNativeOwnerUnresolved(u));
   const sourceLive=()=>{if(!valid)return false;try{
    const invoke=f=>passive()&&f()===true&&passive();
    const lifecycle=g.approvedCurrentGroup===true&&typeof currentApprovedGroup==='function'?()=>currentApprovedGroup(g):committed?(g.exactSupplementalWhole&&typeof committedWholeCurrent==='function'?committedWholeCurrent:committedCurrent):current;
    return valid=invoke(lifecycle)&&invoke(g.current)&&(!literal||invoke(literalCurrent))&&intents.every(f=>invoke(f))&&members.every(u=>invoke(()=>admissionBlocked(u,u.orig)===false)&&invoke(()=>admissionBlocked(u,g.source)===false)&&(!logicalRole||invoke(()=>admissionBlocked(u,prior.source)===false)))&&passive();
   }catch{return valid=false;}};
   const live=()=>{if(!sourceLive())return false;try{return valid=(!lookupLease||lookupLease.current())&&sourceLive();}catch{return valid=false;}};
   if(!live())continue;
   let independent=false;
   for(const u of members){
    if(!live())break;const independentlyApproved=g.approvedCurrentGroup===true&&readAcceptedPageAssociation({edition:doc.fileDigest,page,kind:'body',source:u.orig});
    const fixed=g.approvedCurrentGroup===true?Boolean(independentlyApproved):await established(u);if(!live())break;if(fixed!==false){independent=true;break;}
    const prior=await automatic(u);if(!live())break;if(prior!==false){independent=true;break;}
   }
   if(independent||!live())continue;
   let draft,readingSource=g.source;
   if(canonical){draft={text:prior.target};readingSource=prior.source;}
   else if(g.approvedCurrentGroup===true){draft={text:g.expectedTarget,verifiedProcedure:true,review:false};}
   else try{
    const priorWhole=g.exactSupplementalWhole&&typeof lookupWhole==='function'?await lookupWhole(g,sourceLive):null;
    if(!live())continue;
    if(priorWhole){if(!priorWhole.current())continue;lookupLease=priorWhole;draft={text:priorWhole.text,verifiedProcedure:true};}
    else if(g.currentClosedSemantic===true&&g.plainTermsRole==='fo13-figure-caption')draft={text:g.expectedTarget,verifiedProcedure:true};
    else draft=await translate(g.source,live,g);
   }catch{continue;}
   const qaSource=g.approvedCurrentGroup===true&&typeof g.qaSource==='string'?g.qaSource:readingSource;
   const exactLiteral=canonical&&literal&&literalCurrent()&&draft?.text===readingSource&&screenReading(readingSource,draft.text,{maintenance:true}).state==='exact-printed-literal';
   if(!live()||!draft||draft.untranslated||draft.issue||typeof draft.text!=='string'||g.currentClosedSemantic===true&&(draft.verifiedProcedure!==true||draft.review||draft.text!==g.expectedTarget)||g.exactSupplementalWhole&&!printedNumericInvariant(qaSource,draft.text).exact||(!exactLiteral&&(draft.text===readingSource||!admitsDomainSentence(qaSource,draft.text)||!currentApprovedWholeScreen(g,qaSource,draft.text,doc,page,profile)||logicalRole&&!reconstructedPrintedRoleScreen(prior.source,draft.text)?.accepted))||!live())continue;
   const token=Object.freeze({current:live,sourceOnly:true,paintAuthority:false,automaticStore:false,approvedCurrentGroup:g.approvedCurrentGroup===true});
   const state={doc,section,units,members,approvedCurrentGroup:g.approvedCurrentGroup===true,exactSupplementalWhole:g.exactSupplementalWhole===true,source:readingSource,target:draft.text,ordinals:g.ordinals,canonical,prior:canonical?prior:null,
    role:canonical?logicalRole.role:null,rawSourceSHA:g.sourceSHA,live,passive,pending:()=>!committed,commit(){committed=true;}};
   fullRawDraftTokens.set(token,state);for(const u of members)selected.set(u,token);
  }
  if(!notify())return new Map();
  return structural()&&[...new Set(selected.values())].every(r=>r.current())&&[...selected.keys()].every(rawNativeOwnerUnresolved)?selected:new Map();
 }catch{return new Map();}
}
// Compare an already prepared, genuine current approved whole owner at
// resolution time, not each raw continuation and not the later Save frame.
// This reads the existing private token and never creates learning/paint.
export function readPendingExactApprovedWholeComparison(token,{doc,section,unit}={}){
 try{const s=fullRawDraftTokens.get(token);if(!s||s.doc!==doc||s.section!==section||!s.approvedCurrentGroup||s.canonical||!s.pending()||s.members[0]!==unit||s.live()!==true)return null;
  return Object.freeze({source:s.source,target:s.target,ordinals:s.ordinals,sourceOnly:true,paintAuthority:false,automaticStore:false,current:s.live});
 }catch{return null;}
}
function canonicalGroupMetadata(states){
 return Object.freeze(states.map(s=>Object.freeze({role:s.role,ordinals:s.ordinals,memberSourceSHAs:Object.freeze(s.members.map(u=>sha(u.orig))),rawSourceSHA:s.rawSourceSHA,logicalSourceSHA:sha(s.source),targetSHA:sha(s.target),sourceOnly:true,paintAuthority:false,automaticStore:false})));
}
function createPendingCanonicalView(doc,section,states){
 let valid=true;const current=()=>{try{return valid=valid&&states.every(s=>s.doc===doc&&s.section===section&&s.canonical&&s.pending()&&s.live())&&states.every(s=>s.pending()&&s.passive());}catch{return valid=false;}};
 if(!current())return null;
 const receipt=Object.freeze({});pendingCanonicalViews.set(receipt,{doc,section,states:Object.freeze(states.slice()),current});return receipt;
}
export function readPendingReconstructedCanonical({doc,section,receipt}={}){
 try{
  const r=pendingCanonicalViews.get(receipt);if(!r||r.doc!==doc||r.section!==section||!r.current())return null;
  const view=Object.freeze({label:section.label+' · 核對重組來源角色（原位未覆蓋；正文處理中）',lines:Object.freeze(r.states.map(s=>s.source)),result:Object.freeze(r.states.map(s=>s.target)),review:true,caution:true});
  const groups=canonicalGroupMetadata(r.states);if(!r.current())return null;
  return Object.freeze({current:r.current,section:view,groups,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}

export function commitReconstructedFullRawDrafts({doc,body,tokens}={}){
 try{
  if(!Array.isArray(tokens)||!tokens.length||new Set(tokens).size!==tokens.length||tokens.some(t=>usedFullRawDrafts.has(t))||fullRawDraftBodies.has(body))return false;
  const states=tokens.map(t=>fullRawDraftTokens.get(t));if(states.some(s=>!s||s.doc!==doc||!s.live())||new Set(states.flatMap(s=>s.ordinals)).size!==states.reduce((n,s)=>n+s.ordinals.length,0))return false;
  const section=states[0].section,lines=body.lines,result=body.result,unresolved=body.unresolved;
  if(!Array.isArray(lines)||!Array.isArray(result)||!Array.isArray(unresolved)||lines.length!==section.units.length||result.length!==lines.length||unresolved.length!==lines.length||states.some(s=>s.section!==section))return false;
  const snapshot=JSON.stringify([lines,result,unresolved]),bodyCurrent=()=>body.lines===lines&&body.result===result&&body.unresolved===unresolved&&JSON.stringify([lines,result,unresolved])===snapshot,passiveState=s=>bodyCurrent()&&s.passive()&&s.ordinals.every(i=>section.units[i].orig===lines[i]&&result[i]===lines[i]&&unresolved[i]===true),passive=()=>states.every(passiveState);
  if(!passive())return false;
  for(const state of states)state.commit();
  let valid=true;const current=()=>{try{return valid=valid&&passive()&&states.every(s=>s.live())&&passive();}catch{return valid=false;}};
  if(!current())return false;
  // Whole-card display may remain atomic, but exact disjoint committed
  // supplemental owners have their own sticky source custody. Revoking
  // one related owner does not erase another independently verified source.
  const stateLeases=new Map(states.map(s=>{let valid=true;return [s,()=>{try{return valid=valid&&passiveState(s)&&s.live()&&passiveState(s);}catch{return valid=false;}}];}));
  fullRawDraftBodies.set(body,{doc,current,states,stateLeases});for(const token of tokens)usedFullRawDrafts.add(token);return true;
 }catch{return false;}
}
export function readCommittedExactSupplementalWhole({doc,body,ordinals}={}){
 try{const value=fullRawDraftBodies.get(body);if(!value||value.doc!==doc||!Array.isArray(ordinals))return null;
  const found=value.states.filter(s=>s.exactSupplementalWhole&&!s.canonical&&s.ordinals.length===ordinals.length&&s.ordinals.every((i,k)=>i===ordinals[k]));
  if(found.length!==1||!found[0].approvedCurrentGroup&&!value.current())return null;const state=found[0],current=()=>state.approvedCurrentGroup?value.stateLeases.get(state)?.()===true:value.current()&&state.live();
  if(!current())return null;const receipt=Object.freeze({source:state.source,target:state.target,ordinals:state.ordinals,sourceSHA:state.rawSourceSHA,current,sourceOnly:true,paintAuthority:false,automaticStore:false});
  exactSupplementalReceipts.set(receipt,{doc,body,value,state});return receipt;
 }catch{return null;}
}
// Reuse only the genuine receipt just enumerated from the exact committed
// original body. A clone, another owner, stale revision or replacement
// source cannot skip the actual live semantic source proof.
export function readCurrentCommittedSupplementalReceipt(receipt,{doc,body,ordinals}={}){
 try{const r=exactSupplementalReceipts.get(receipt);return r&&r.doc===doc&&r.body===body&&r.value===fullRawDraftBodies.get(body)&&Array.isArray(ordinals)&&receipt.ordinals.length===ordinals.length&&receipt.ordinals.every((i,k)=>i===ordinals[k])&&receipt.current()?receipt:null;}catch{return null;}
}
export function readCommittedExactSupplementalGroups({doc,body}={}){
 try{const value=fullRawDraftBodies.get(body);if(!value||value.doc!==doc)return Object.freeze([]);
  const out=value.states.filter(s=>s.exactSupplementalWhole&&!s.canonical).map(s=>readCommittedExactSupplementalWhole({doc,body,ordinals:s.ordinals})).filter(Boolean);
  return Object.freeze(out.filter(r=>r.current()));
 }catch{return Object.freeze([]);}
}
export function readReconstructedFullRawDraftSection({doc,body,canonical=false}={}){
 try{
  const value=fullRawDraftBodies.get(body);if(!value||value.doc!==doc||!value.current())return null;
  const states=value.states.filter(s=>s.canonical===canonical);if(!states.length)return null;
  const readings=canonical?Object.freeze(states.map(s=>s.prior)):Object.freeze([]);
  const section=Object.freeze({label:body.label+(canonical?' · 核對重組來源角色（原位未覆蓋）':' · 原始整組文字草稿（待核對；原位未覆蓋）'),lines:Object.freeze(states.map(s=>s.source)),result:Object.freeze(states.map(s=>s.target)),review:true,caution:true});
  const groups=canonical?canonicalGroupMetadata(states):undefined;
  // Remove only an identical private prior reading actually represented by
  // this currently committed source-only card; never compare bare text or
  // suppress a different owner with the same source/target wording.
  const withoutDuplicates=reading=>{
   if(!canonical||!value.current()||!reading?.current?.()||!Array.isArray(reading.records)||reading.records.length!==reading.section?.lines?.length||reading.records.length!==reading.section?.result?.length)return reading;
   const selected=reading.records.flatMap((r,i)=>readings.includes(r)?[]:[i]);if(selected.length===reading.records.length)return reading;
   if(!value.current()||!reading.current())return reading;
   if(!selected.length)return null;
   return {...reading,current:()=>reading.current()&&value.current(),records:Object.freeze(selected.map(i=>reading.records[i])),section:{...reading.section,lines:selected.map(i=>reading.section.lines[i]),result:selected.map(i=>reading.section.result[i])}};
  };
  return Object.freeze({current:value.current,section,readings,...(canonical?{groups,withoutDuplicates}:{}),sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}

export function prepareNativeMainBodyProjection({doc,body,records,current,splitProjection=null,reconstructed=null,approvedWhole=null}={}){
 try{
  if(typeof current!=='function'||current()!==true||!Array.isArray(records)||!Array.isArray(body?.lines)||!Array.isArray(body?.result)||body.lines.length!==body.result.length)return null;
  const pages=doc?.sections?.filter(s=>s.label===body.label);if(pages?.length!==1)return null;
  const section=pages[0],page=section.p;if(doc.sections[page-1]!==section||section.units.length!==body.lines.length||section.units.some((u,i)=>u.text!==body.lines[i]))return null;
  const raw=body.result,lines=body.lines,unresolved=body.unresolved,units=section.units,snapshot=JSON.stringify([lines,raw,unresolved]),selected=[];
  const bodyCurrent=()=>doc.sections[page-1]===section&&section.units===units&&body.lines===lines&&body.result===raw&&body.unresolved===unresolved&&JSON.stringify([lines,raw,unresolved])===snapshot;
  let revoked=revokedByBody.get(body);if(!revoked){revoked=new WeakSet();revokedByBody.set(body,revoked);}
  for(const reading of records){
   if(revoked.has(reading)||(!['native-reviewed-complete-reading','native-reviewed-singleton'].includes(reading?.group?.role)&&!(reading?.group?.role==='native-continued-paragraph'&&reading.reviewedPinnedParagraph===true))||reading.reviewedWholeParagraph!==true||reading.sourceOnly!==true||reading.paintAuthority!==false||reading.automaticMemory!==false)continue;
   const proof=currentApprovedCommittedParagraphReading(reading,doc,page);
   if(!proof||reading.group.role==='native-reviewed-singleton'&&proof.singleMemberMainRole!=='reviewed-native-singleton-v1'||reading.group.role==='native-continued-paragraph'&&proof.priorReviewedParagraphRole!=='reviewed-native-paragraph-v1'||(proof.singleMemberMainRole?proof.ordinals.length!==1:proof.ordinals.length<2)||proof.ordinals.length>(proof.closedFragmentRole==='raised-degree-procedure-v1'?5:4)||proof.ordinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=units.length||k&&i!==proof.ordinals[k-1]+1||units[i].text!==lines[i]||raw[i]!==lines[i]||unresolved?.[i]!==true)||
      proof.ordinals.map(i=>lines[i]).join(' ')!==proof.source||!sha(proof.source)||!sha(proof.text)||!/\p{Script=Han}/u.test(proof.text))continue;
   if(records.some(other=>other!==reading&&other?.members?.some(n=>n.page===page&&proof.ordinals.includes(n.ordinal))))continue;
   selected.push({reading,proof});
  }
  const split=splitProjection&&readNativeReviewedSplitBodyProjection(splitProjection,{doc,body});
  if(splitProjection&&!split)return null;
  const splitOrdinals=new Set(split?.splitGroups.flatMap(g=>g.members.map(m=>m.ordinal-1))??[]);
  if(selected.some(r=>r.proof.ordinals.some(i=>splitOrdinals.has(i))))return null;
  selected.sort((a,b)=>a.proof.ordinals[0]-b.proof.ordinals[0]);
  const rawOwnerUnresolved=i=>units[i]?.orig===lines[i]&&units[i]?.text===lines[i]&&rawNativeOwnerUnresolved(units[i])&&raw[i]===lines[i]&&unresolved?.[i]===true;
  const rawSelected=[],occupied=new Set([...splitOrdinals,...records.flatMap(r=>r?.members?.filter(m=>m.page===page).map(m=>m.ordinal)??[]),...(reconstructed?.excludedOrdinals??[])]);
  if(reconstructed&&typeof reconstructed.current==='function'&&typeof reconstructed.blocked==='function'&&reconstructed.terms instanceof Map&&reconstructed.current()){
   const termStamp=JSON.stringify([...reconstructed.terms]),termCurrent=()=>JSON.stringify([...reconstructed.terms])===termStamp;
   const sourceProof=doc.publicReconstructedBodyReadingAt?.(page),candidates=readPublicReconstructedNativeOwnerGroups(sourceProof,{doc,page});
   for(const r of candidates){
    if(revoked.has(r.reading)||r.ordinals.some(i=>occupied.has(i)||!Number.isSafeInteger(i)||i<0||i>=units.length||!rawOwnerUnresolved(i)))continue;
    const sources=[r.source,...r.ordinals.map(i=>lines[i])],intents=sources.map(source=>captureReviewedReconstructedTermIntent(reconstructed.terms,source));
    if(intents.some(x=>!x)||sources.some(source=>!compatibleReviewedParagraphTerms(reconstructed.terms,reconstructed.profile,source)))continue;
    let valid=true;const live=()=>{if(!valid)return false;try{
     const check=()=>bodyCurrent()&&termCurrent()&&r.ordinals.every(rawOwnerUnresolved),invoke=f=>check()&&f()===true&&check();
     return valid=invoke(r.current)&&invoke(reconstructed.current)&&intents.every(f=>invoke(f))&&r.ordinals.every(i=>rawOwnerUnresolved(i)&&invoke(()=>reconstructed.blocked(units[i],lines[i])===false)&&invoke(()=>reconstructed.blocked(units[i],r.source)===false))&&check();
    }catch{return valid=false;}};

    if(!live())continue;
    for(const i of r.ordinals)occupied.add(i);
    rawSelected.push({r,live});
   }
  }
  // A current source-native whole approval does not require a historical
  // rendered frame or an already-produced native paragraph record. Its
  // current exclusive native owner proof licenses only the logical reading;
  // individual original/unresolved rows remain unchanged for native Save.
  const wholeSelected=[];
  if(approvedWhole?.terms instanceof Map&&typeof approvedWhole.current==='function'&&typeof approvedWhole.blocked==='function'&&approvedWhole.current()===true){
   const {terms,profile,blocked}=approvedWhole,stamp=()=>JSON.stringify([[...terms],[...terms.userKeys??[]],[...terms.conflicts??[]]]),initial=stamp();
   for(const g of [...readCurrentApprovedNativeWholeGroups(doc,page),...readCurrentApprovedInterleavedNativeWholeGroups(doc,page)]){
    if(g.ordinals.some(i=>occupied.has(i)||!rawOwnerUnresolved(i)))continue;
    const logical=g.logicalSource??g.source,qaSource=g.approvedCurrentGroup===true&&typeof g.qaSource==='string'?g.qaSource:logical,sources=[g.source,logical,...g.ordinals.map(i=>lines[i])],intents=sources.map(source=>captureReviewedReconstructedTermIntent(terms,source));
    if(intents.some(f=>!f)||sources.some(source=>!currentClosedRecipeTerms(g,terms,profile,source))||!printedNumericInvariant(qaSource,g.expectedTarget).exact||!admitsDomainSentence(qaSource,g.expectedTarget))continue;
    let valid=true;const live=()=>{if(!valid)return false;try{
     const exact=()=>bodyCurrent()&&stamp()===initial&&g.ordinals.every(rawOwnerUnresolved)&&sha(g.ordinals.map(i=>lines[i]).join(' '))===(g.actualRawSourceSHA??g.sourceSHA);
     const invoke=f=>exact()&&f()===true&&exact();
     return valid=invoke(current)&&invoke(approvedWhole.current)&&invoke(g.current)&&intents.every(f=>invoke(f))&&g.ordinals.every(i=>invoke(()=>blocked(units[i],lines[i])===false)&&invoke(()=>blocked(units[i],g.source)===false)&&invoke(()=>blocked(units[i],logical)===false))&&exact();
    }catch{return valid=false;}};
    if(!live())continue;
    g.ordinals.forEach(i=>occupied.add(i));wholeSelected.push({g,live});
   }
  }
  if(!selected.length&&!split&&!rawSelected.length&&!wholeSelected.length)return null;
  const results=split?split.result.slice():raw.slice(),groups=[],rawReconstructedGroups=[];
  for(const {r} of rawSelected){
   results[r.ordinals[0]]=r.text;for(const i of r.ordinals.slice(1))results[i]='';
   rawReconstructedGroups.push(Object.freeze({kind:'reviewed-raw-reconstructed-body',members:Object.freeze(r.ordinals.map(i=>Object.freeze({page,ordinal:i+1}))),sourceSHA:sha(r.source),targetSHA:sha(r.text)}));
  }
  for(const {g} of wholeSelected){
   results[g.ordinals[0]]=g.expectedTarget;for(const i of g.ordinals.slice(1))results[i]='';
   groups.push(Object.freeze({members:Object.freeze(g.ordinals.map(i=>Object.freeze({page,ordinal:i+1}))),sourceSHA:g.sourceSHA,actualRawSourceSHA:g.actualRawSourceSHA??g.sourceSHA,targetSHA:sha(g.expectedTarget),approvedNativeWholeSource:true}));
  }
  for(const {proof} of selected){
   results[proof.ordinals[0]]=proof.text;for(const i of proof.ordinals.slice(1))results[i]='';
   groups.push(Object.freeze({members:Object.freeze(proof.ordinals.map(i=>Object.freeze({page,ordinal:i+1}))),sourceSHA:sha(proof.source),targetSHA:sha(proof.text),...(proof.closedFragmentRole?{closedFragmentRole:proof.closedFragmentRole}:{}),...(proof.singleMemberMainRole?{singleMemberMainRole:proof.singleMemberMainRole}:{}),...(proof.priorReviewedParagraphRole?{priorReviewedParagraphRole:proof.priorReviewedParagraphRole}:{})}));
  }
  groups.sort((a,b)=>a.members[0].ordinal-b.members[0].ordinal);
  let valid=true;
  const live=()=>{if(!valid)return false;let ordinaryValid=false;try{
   ordinaryValid=current()===true&&doc.sections[page-1]===section&&section.units===units&&body.lines===lines&&body.result===raw&&body.unresolved===unresolved&&JSON.stringify([lines,raw,unresolved])===snapshot&&
    selected.every(({reading,proof})=>!revoked.has(reading)&&proof.current()&&proof.ordinals.every(i=>units[i]?.text===lines[i]&&raw[i]===lines[i]&&unresolved[i]===true));
   const splitValid=!split||split.current();let rawValid=rawSelected.every(({r,live})=>!revoked.has(r.reading)&&live());ordinaryValid=ordinaryValid&&current()===true&&bodyCurrent();rawValid=rawValid&&rawSelected.every(({r})=>r.ordinals.every(i=>rawNativeOwnerUnresolved(units[i])));valid=ordinaryValid&&splitValid&&rawValid&&wholeSelected.every(({live})=>live())&&bodyCurrent();if(!rawValid||!ordinaryValid)for(const {r} of rawSelected)revoked.add(r.reading);
  }catch{valid=false;for(const {r} of rawSelected)revoked.add(r.reading);}if(!ordinaryValid)for(const {reading} of selected)revoked.add(reading);return valid;};
  if(!live())return null;const proof=Object.freeze({current:live,records:Object.freeze(selected.map(x=>x.reading)),groups:Object.freeze(groups),...(rawSelected.length?{rawReconstructedGroups:Object.freeze(rawReconstructedGroups),rawReconstructedReadings:Object.freeze(rawSelected.map(({r})=>r.reading))}:{}),...(split?{splitGroups:split.splitGroups}:{}),raw:Object.freeze(raw.slice()),result:Object.freeze(results)});mainBodyProofs.set(proof,{doc,body,split,wholeSelected});return proof;
 }catch{return null;}
}

export function readNativeMainBodyProjection(proof,doc,body){
 try{const r=mainBodyProofs.get(proof);return r?.doc===doc&&r.body===body&&proof.current()?proof:null;}catch{return null;}
}

// This is only the independently re-proved source reading disposition;
// the raw/unresolved body and current original-position paint gates stay
// unchanged. Do not classify a caller-made group or a stale main view.
export function readNativeMainSplitReadingEvidence(proof,doc,body,page,hostCurrent){
 try{
  if(typeof hostCurrent!=='function'||hostCurrent()!==true||!readNativeMainBodyProjection(proof,doc,body)||doc.sections[page-1]?.label!==body.label)return [];
  const split=mainBodyProofs.get(proof)?.split;
  if(!split)return [];
  const readings=currentApprovedNativeReviewedSplitReadings(split,{doc,body});
  let valid=true;const current=()=>{try{return valid=valid&&hostCurrent()===true&&readNativeMainBodyProjection(proof,doc,body)===proof&&hostCurrent()===true;}catch{return valid=false;}};
  const groups=readings.map(r=>Object.freeze({page,indices:r.ordinals,sourceSHA:sha(r.source),targetSHA:sha(r.text),disposition:'reading-complete',sourceOnly:true,paintAuthority:false,automaticStore:false,saveAuthority:false,current:()=>current()&&r.current()}));
  return current()?Object.freeze(groups):[];
 }catch{return [];}
}

// This is the already-authenticated current whole logical source reading.
// It is not a physical frame row: inspection still requires original owner
// placement, source preservation and native Save evidence independently.
export function readNativeMainApprovedWholeReadingEvidence(proof,doc,body,page,hostCurrent){
 try{
  if(typeof hostCurrent!=='function'||hostCurrent()!==true||readNativeMainBodyProjection(proof,doc,body)!==proof||doc.sections[page-1]?.label!==body.label)return [];
  let valid=true;const current=()=>{try{return valid=valid&&hostCurrent()===true&&readNativeMainBodyProjection(proof,doc,body)===proof&&hostCurrent()===true;}catch{return valid=false;}};
  const groups=proof.groups.filter(g=>g.approvedNativeWholeSource===true).flatMap(g=>{
   const indices=g.members.map(m=>m.ordinal-1),source=indices.map(n=>body.lines[n]).join(' '),target=proof.result[indices[0]];
   if(g.members.some(m=>m.page!==page)||sha(source)!==(g.actualRawSourceSHA??g.sourceSHA)||sha(target)!==g.targetSHA||!indices.every((n,i)=>body.unresolved?.[n]===true&&body.lines[n]===body.result[n]&&(i===0||proof.result[n]==='')))return [];
   return [Object.freeze({page,indices:Object.freeze(indices),sourceSHA:g.sourceSHA,actualRawSourceSHA:g.actualRawSourceSHA??g.sourceSHA,targetSHA:g.targetSHA,disposition:'reading-complete',sourceOnly:true,paintAuthority:false,automaticStore:false,saveAuthority:false,current})];
  });
  return current()?Object.freeze(groups):[];
 }catch{return [];}
}

// Logical groups can be resolved only later, when the current native body
// projection first acquires its independent source receipt. Publish that
// exact already-computed source/target now, not an old replay or a model
// retry. The raw original rows stay unresolved for separate physical proof.
export function readNativeMainApprovedWholeComparisons(proof,doc,body,page,hostCurrent){
 try{
  if(typeof hostCurrent!=='function'||hostCurrent()!==true||readNativeMainBodyProjection(proof,doc,body)!==proof||doc.sections[page-1]?.label!==body.label)return [];
  const state=mainBodyProofs.get(proof),out=[];
  for(const {g,live} of state.wholeSelected??[]){
   if(sha(g.source)!==g.sourceSHA||sha(g.expectedTarget)!==sha(proof.result[g.ordinals[0]])||g.ordinals.some((n,i)=>body.unresolved?.[n]!==true||body.result[n]!==body.lines[n]||i>0&&proof.result[n]!==''))continue;
   const current=()=>hostCurrent()===true&&readNativeMainBodyProjection(proof,doc,body)===proof&&live();
   out.push(Object.freeze({page,ordinals:g.ordinals,source:g.source,target:g.expectedTarget,sourceSHA:g.sourceSHA,targetSHA:sha(g.expectedTarget),current,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}));
  }
  return hostCurrent()===true?Object.freeze(out):[];
 }catch{return [];}
}
