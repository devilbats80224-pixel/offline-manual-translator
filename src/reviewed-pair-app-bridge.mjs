// One application adapter for ordinary and SOP PDF jobs. The bundled reviewed
// index has its own provenance; the app cannot turn a draft, OCR or user file
// into a reviewed-pair record. Local manual/automatic memory stays separate.
import {recordReviewedPairEligibility,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';
import {captureReviewedPairDocument,lookupReviewedPairs,beginReviewedPairCommit} from './reviewed-pair-index.mjs';
import {verifiedPriorTargetOccurrence} from './reviewed-pair-reviewed-target-fallback.mjs';
import {preserveInstruction,verifyAutomaticRelation,verifySavedProcedure,renderText,parseGlossary,safeLabels,readNavigation} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {exactReviewedRoleReading,exactReviewedNamedHeader,exactReviewedClosedLabel,exactReviewedEquipmentNoun,exactReviewedNavigationLabel} from './reviewed-pair-role-reproof.mjs';
import {exactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {readReviewedContextualLabel,exactReviewedContextualLabel} from './reviewed-contextual-labels.mjs';
import {bundledReviewedPairRoleProof} from './reviewed-pair-bundled.mjs';
import {isSupersededCurrentNativeBodyTarget} from './reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';

// Reproduce the deterministic reading from current live vocabulary; SHA-only
// bundled rows never disclose or manufacture a translation. A contextual
// relation is independently reproduced with the bundled glossary using the
// same current original context, but never certifies context-free learning.
export async function reproveLocalContextBatchRelation(source,targetSHA,terms,context,record,current=()=>true){
 try{
  if(!current()||!record||targetSHA!==record.targetSHA||!Array.isArray(record.profilesReproved))return null;
  const lines=context?.nativePageLines;
  if(!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
  const local={maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:false,chamberScope:null,documentScope:null,documentDigest:null,sourcePage:null,nativePageLines:lines,nativeDocumentLines:null,nativeAdjacentPageLines:null};
  const prove=async(map,ctx)=>{let provider=false;try{
   const result=await renderText(source,map,()=>{provider=true;throw Error('Local reviewed role may not use inference');},ctx);
   return !provider&&current()&&result?.verifiedProcedure===true&&!result.review&&!result.issue&&!result.untranslated&&!result.pageBoundRecovery&&typeof result.text==='string'?result.text:null;
  }catch{return null;}};
  const exact=await prove(terms,context);
  if(!exact||!current()||!admitsDomainSentence(source,exact)||!printedNumericInvariant(source,exact).exact||translationIssues(source,exact,true).length)return null;
  const maps=[terms,...record.profilesReproved.map(p=>parseGlossary(defaultTerms(p))),new Map()];
  for(const map of maps){
   if(await prove(map,local)!==exact||!current()||!await verifySavedProcedure(source,exact,map,local)||!current())return null;
   if(record.role!=='complete-native-prose'&&!exactReviewedRoleReading(source,exact,record,map,local))return null;
  }
  // Current complete runtime context must agree with the separately proven
  // page-local deterministic relation; no fallback to a detached page.
  if(!await verifySavedProcedure(source,exact,terms,context)||!current())return null;
  if(record.state==='named-header-verified'&&await prove(new Map())!==exact)return null;
  return exact;
 }catch{return null;}
}
export async function reproveContextBatchRelation(source,targetSHA,terms,context,record,current=()=>true){
 try{
  if(record?.state==='typed-role-verified'||record?.state==='page-local-context-verified'){
   const proof=bundledReviewedPairRoleProof(record);
   return proof?reproveLocalContextBatchRelation(source,targetSHA,terms,context,{...record,...proof},current):null;
  }
  if(record?.state==='typed-label-verified'){
   const proof=bundledReviewedPairRoleProof(record),equipment=proof?.roleReader==='exactVerifiedEquipmentLabel',navigation=proof?.roleReader==='readNavigation',contextual=proof?.roleReader==='readReviewedContextualLabel';
   if(!current()||targetSHA!==record.targetSHA||!equipment&&!navigation&&!contextual&&proof?.roleReader!=='safeLabels')return null;
   const exact=equipment?exactVerifiedEquipmentLabel(source,terms,context?.nativePageLines):navigation?readNavigation(source):contextual?readReviewedContextualLabel(source,terms,context?.nativePageLines):safeLabels(source,{maintenanceContext:context?.maintenanceContext===true});
   if(typeof exact!=='string'||!(equipment?exactReviewedEquipmentNoun(source,exact,record.role,terms,context?.nativePageLines):navigation?exactReviewedNavigationLabel(source,exact,record.role):contextual?exactReviewedContextualLabel(source,exact,record.role):exactReviewedClosedLabel(source,exact,record.role))||!current()||!admitsDomainSentence(source,exact)||!printedNumericInvariant(source,exact).exact||translationIssues(source,exact,true).length)return null;
   let called=false;const prove=async(map,ctx)=>{try{const r=await renderText(source,map,()=>{called=true;throw Error('Closed label may not invoke inference');},ctx);return !called&&current()&&r.text===exact&&!r.review&&!r.issue&&!r.untranslated&&!r.sourceOnlyCandidate;}catch{return false;}};
   if(!await prove(terms,context))return null;
   for(const profile of ['fab','litho'])for(const maintenanceContext of [false,true])if(!await prove(parseGlossary(defaultTerms(profile)),contextual?{...context,profile,maintenanceContext}:{maintenanceContext}))return null;
   return current()?exact:null;
  }
  if(record?.state==='structural-role-verified'){
   if(!current()||targetSHA!==record.targetSHA||record.role!=='printed-step-heading'||!/^Step [0-9]{1,3}[a-z]?:$/u.test(source))return null;
   const proof=bundledReviewedPairRoleProof(record);if(proof?.roleReader!=='safeLabels')return null;
   const exact=safeLabels(source,{maintenanceContext:context?.maintenanceContext===true});
   if(typeof exact!=='string'||!current()||!admitsDomainSentence(source,exact)||!printedNumericInvariant(source,exact).exact||translationIssues(source,exact,true).length)return null;
   // Actual current core output must agree; user terms and any new rule
   // still win, and a heading is never marked verifiedProcedure.
   let called=false;const r=await renderText(source,terms,()=>{called=true;throw Error('Heading proof cannot invoke inference');},context);
   return !called&&current()&&r.text===exact&&!r.review&&!r.issue&&!r.untranslated?exact:null;
  }
  if(!current()||!record||record.scope!==context?.documentScope||targetSHA!==record.targetSHA)return null;
  const prove=async map=>{let provider=false;try{
   const result=await renderText(source,map,()=>{provider=true;throw Error('Reviewed relation may not use inference');},context);
   return !provider&&current()&&result?.verifiedProcedure===true&&!result.review&&!result.issue&&!result.untranslated&&!result.pageBoundRecovery&&typeof result.text==='string'?result.text:null;
  }catch{return null;}};
  const exact=await prove(terms);
  if(!exact||!current()||!admitsDomainSentence(source,exact)||!printedNumericInvariant(source,exact).exact||translationIssues(source,exact,true).length)return null;
  if(record.state==='verified-relation')return await verifyAutomaticRelation(source,exact,terms,context)&&current()?exact:null;
  if(!['context-verified-relation','named-header-verified'].includes(record.state))return null;
  if(record.state==='named-header-verified'&&!exactReviewedNamedHeader(source,exact,record.role))return null;
  const profile=record.state==='named-header-verified'?record.profile:record.scope?.startsWith('litho:')?'litho':record.profile;
  if(await prove(parseGlossary(defaultTerms(profile)))!==exact||!current())return null;
  if(!await verifySavedProcedure(source,exact,terms,context)||!current())return null;
  if(record.state==='named-header-verified'&&await prove(new Map())!==exact)return null;
  return exact;
 }catch{return null;}
}
// A separately reviewed fallback target is immutable and source-context
// specific. Unrelated catalogue vocabulary is not evidence against it;
// changed or explicitly user-edited relevant vocabulary always holds it.
// The policy travels with the original private occurrence through commit
// and durable history readback, independently of the active batch flag.
export function captureReviewedFallbackGlossary(source,terms,profile){
 try{
  if(typeof source!=='string'||!source.trim()||!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||!['fab','litho'].includes(profile))return null;
  const baseline=parseGlossary(defaultTerms(profile)),normalized=source.toLowerCase(),relevant=k=>typeof k!=='string'||!k.trim()||normalized.includes(k.toLowerCase());
  const descriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=descriptor?.value;
  if(descriptor&&!Object.hasOwn(descriptor,'value')||!descriptor&&'userKeys' in terms||keys!==undefined&&(!(keys instanceof Set)||Object.getPrototypeOf(keys)!==Set.prototype))return null;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const now=Object.getOwnPropertyDescriptor(terms,'userKeys');
   if(Object.getPrototypeOf(terms)!==Map.prototype||!!now!==!!descriptor||now&&(!Object.hasOwn(now,'value')||now.value!==keys)||!now&&'userKeys' in terms||keys!==undefined&&(Object.getPrototypeOf(keys)!==Set.prototype||[...Set.prototype.values.call(keys)].some(relevant)))return valid=false;
   const all=new Set([...Map.prototype.keys.call(baseline),...Map.prototype.keys.call(terms)]);
   return valid=[...all].every(k=>typeof k==='string'&&!!k.trim()&&(!relevant(k)||Map.prototype.get.call(terms,k)===Map.prototype.get.call(baseline,k)));
  }catch{return valid=false;}};
  return live()?live:null;
 }catch{return null;}
}
export async function prepareContextBatchPage(index,{doc,units,current,terms,context,overridden,observeEligibility=false}={}){
 const empty=new Map(),observing=observeEligibility&&reviewedPairEligibilityObservationEnabled();
 if(!index?.records||typeof current!=='function'||typeof overridden!=='function'||!current())return empty;
 const token=captureReviewedPairDocument(doc,{current});
 if(!token)return empty;
 const candidates=units.filter(unit=>!overridden(unit));
 if(!candidates.length)return empty;
 // One lookup per page, not one database/network request per text fragment.
 const receipts=await lookupReviewedPairs(index,token,candidates,{terms,verifyRelation:(source,targetSHA,unit,record)=>
  isSupersededCurrentNativeBodyTarget({edition:record.edition,page:record.page,source,targetSHA})?null:reproveContextBatchRelation(source,targetSHA,terms,context,record,current),
  verifyFallbackPolicy:source=>captureReviewedFallbackGlossary(source,terms,token.profile),...(observing?{observeContext:context}:{})});
 if(!receipts||!current())throw Error('已核對句庫的來源或詞庫已更新，請重新翻譯此頁。');
 const result=new Map(),note=(receipt,kind)=>{try{if(observing)recordReviewedPairEligibility(context,receipt.unit,kind);}catch{}};
 for(const receipt of receipts){
  if(!receipt.current()||overridden(receipt.unit)||isSupersededCurrentNativeBodyTarget({edition:doc.fileDigest,page:context.sourcePage,source:receipt.unit.orig,targetSHA:sourceHash(receipt.text)})){note(receipt,'held-current-policy');continue;}
  if(receipt.state==='approved-complete'){
   // Current deterministic conflict or different authoritatively verified
   // reading still wins. A reviewed complete target never invokes inference.
   let canonical=null;try{canonical=await renderText(receipt.unit.orig,terms,()=>{throw Error('Approved complete review cannot invoke inference');},
    {...context,sourceOrdinal:units.indexOf(receipt.unit),allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{}
   if(!receipt.current()||!current()||overridden(receipt.unit)||['source-context-conflict','inconsistent-procedure-source'].includes(canonical?.issue)||
     canonical?.verifiedProcedure===true&&!canonical.review&&!canonical.untranslated&&canonical.text!==receipt.text||
     receipt.reviewedFallback&&typeof canonical?.text==='string'&&!canonical.untranslated&&!canonical.review&&canonical.text!==receipt.text){note(receipt,'held-current-policy');continue;}
  }
  result.set(receipt.unit,receipt);note(receipt,receipt.state==='approved-complete'?'approved-current':'reviewed-role-current');
 }
 return result;
}
const conflictAssociations=new WeakMap(),conflictCommits=new WeakMap();
// A disputed catalogue label remains disputed. Observe only an already
// produced exact source-role reading if the independently reviewed prior
// target and the current no-provider deterministic relation agree. Never
// use this observation to supply a draft, learn a SKU, or clear review.
export async function prepareReviewedConflictAssociation(index,{doc,unit,draft,terms,context,current,committedCurrent,blocked,conflict}={}){
 try{
  if(!index||typeof current!=='function'||typeof committedCurrent!=='function'||typeof blocked!=='function'||typeof conflict!=='function'||
    Object.getPrototypeOf(terms)!==Map.prototype||draft?.sourceConflict!==true||draft?.review!==true||draft?.verifiedProcedure!==true||draft?.issue!=='source-role-disagreement'||draft?.untranslated===true)return null;
  const userDescriptor=Object.getOwnPropertyDescriptor(terms,'userKeys');
  if(userDescriptor&&!Object.hasOwn(userDescriptor,'value')||!userDescriptor&&'userKeys' in terms)return null;
  const termBytes=()=>JSON.stringify([...Map.prototype.entries.call(terms)]),source=unit?.orig,target=draft.text,page=context?.sourcePage,ordinal=doc?.sections?.[page-1]?.units?.indexOf(unit),claim=conflict(),termStamp=termBytes(),userKeys=userDescriptor?.value;
  if(typeof source!=='string'||unit.text!==source||typeof target!=='string'||!target||!Number.isSafeInteger(ordinal)||ordinal<0||typeof claim!=='string'||!claim||
    userKeys!==undefined&&Object.getPrototypeOf(userKeys)!==Set.prototype)return null;
  const userValues=()=>userKeys===undefined?[]:[...Set.prototype.values.call(userKeys)],userStamp=JSON.stringify(userValues()),normalized=source.toLowerCase();
  if(userValues().some(k=>typeof k!=='string'||!k||normalized.includes(k.toLowerCase())))return null;
  let valid=true;const sourceCurrent=()=>{if(!valid)return false;try{return valid=committedCurrent()===true&&blocked()===false&&conflict()===claim&&
   doc.sections[page-1].units[ordinal]===unit&&unit.orig===source&&unit.text===source&&termBytes()===termStamp&&Object.getOwnPropertyDescriptor(terms,'userKeys')?.value===userKeys&&
   (userDescriptor?Object.hasOwn(Object.getOwnPropertyDescriptor(terms,'userKeys')??{},'value'):!('userKeys' in terms))&&JSON.stringify(userValues())===userStamp;}catch{return valid=false;}};
  const pending=()=>current()===true&&sourceCurrent()&&draft.text===target&&draft.verifiedProcedure===true&&draft.issue==='source-role-disagreement'&&draft.review===true&&draft.sourceConflict===true&&draft.untranslated!==true;
  if(!pending())return null;const token=captureReviewedPairDocument(doc,{current:pending});if(!token)return null;
  let proof=null;
  const hits=await lookupReviewedPairs(index,token,[unit],{verifyRelation:async(s,sha,u,r)=>{
   if(s!==source||u!==unit||r.edition!==doc.fileDigest||r.page!==page||r.ordinal!==ordinal+1||r.role!=='complete-native-prose'||!pending())return null;
   const prior=await verifiedPriorTargetOccurrence(r,doc,u);
   if(!prior?.current()||prior.text!==target||!pending())return null;
   const exact=await reproveContextBatchRelation(s,sha,terms,context,r,pending);
   if(exact!==target||!pending()||!prior.current())return null;
   proof=prior;return exact;
  }});
  const receipt=hits?.[0];
  if(hits?.length!==1||!receipt?.current()||receipt.reviewedFallback||receipt.text!==target||!proof?.current()||!pending())return null;
  const association=Object.freeze({receipt,current:()=>sourceCurrent()&&proof.sourceCurrent()});
  conflictAssociations.set(association,{doc,unit,source,target,receipt});return association;
 }catch{return null;}
}
// Brand only the genuine exact source-role association's one-use row
// handoff. An arbitrary proofCurrent callback cannot mint this row state.
export function beginReviewedConflictAssociationCommit(association,{doc,unit,target}={}){
 try{
  const r=conflictAssociations.get(association);
  if(!r||r.doc!==doc||r.unit!==unit||r.target!==target)return null;
  const finish=beginReviewedPairCommit(r.receipt,{doc,unit,target,current:association.current});if(!finish)return null;
  return placement=>{const result=finish(placement);if(result)conflictCommits.set(result.current,r);return result;};
 }catch{return null;}
}
export function reviewedConflictCommitCurrent(proof,{doc,unit,source,target,entry}={}){
 try{
  const r=conflictCommits.get(proof);
  if(!r||!entry||r.doc!==doc||r.unit!==unit||r.source!==source||r.target!==target||r.entry&&r.entry!==entry||proof()!==true)return false;
  r.entry=entry;return true;
 }catch{return false;}
}
// No additional placement or learning authority. A verified relation uses the
// existing native procedure rules; a separately approved complete reading
// still enters ordinary safety/fit checks (caution may keep original ink).
export function contextBatchDraft(receipt,unit,canonical=null){
 if(!receipt||receipt.unit!==unit||!receipt.current()||canonical!==null&&canonical!==receipt.text||
    receipt.automaticStore!==false||receipt.paintAuthority!==false||receipt.sourceOnly!==false)return null;
 return {u:unit,a:{text:receipt.text,caution:preserveInstruction(unit.text),review:false,
  verifiedProcedure:receipt.state==='verified-relation'||receipt.state==='context-verified-relation'||receipt.state==='typed-role-verified'||receipt.state==='page-local-context-verified',pageBoundRecovery:true,reviewedPair:true},
  remembered:null,builtinText:null,autoHit:null,reviewedPairReceipt:receipt};
}
