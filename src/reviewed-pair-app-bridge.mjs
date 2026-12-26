// One application adapter for ordinary and SOP PDF jobs. The bundled reviewed
// index has its own provenance; the app cannot turn a draft, OCR or user file
// into a reviewed-pair record. Local manual/automatic memory stays separate.
import {captureReviewedPairDocument,lookupReviewedPairs} from './reviewed-pair-index.mjs';
import {preserveInstruction,verifyAutomaticRelation,verifySavedProcedure,renderText,parseGlossary,safeLabels,readNavigation} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {exactReviewedRoleReading,exactReviewedNamedHeader,exactReviewedClosedLabel,exactReviewedEquipmentNoun,exactReviewedNavigationLabel} from './reviewed-pair-role-reproof.mjs';
import {exactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {readReviewedContextualLabel,exactReviewedContextualLabel} from './reviewed-contextual-labels.mjs';
import {bundledReviewedPairRoleProof} from './reviewed-pair-bundled.mjs';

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
export async function prepareContextBatchPage(index,{doc,units,current,terms,context,overridden}={}){
 const empty=new Map();
 if(!index?.records||typeof current!=='function'||typeof overridden!=='function'||!current())return empty;
 const token=captureReviewedPairDocument(doc,{current});
 if(!token)return empty;
 const candidates=units.filter(unit=>!overridden(unit));
 if(!candidates.length)return empty;
 // One lookup per page, not one database/network request per text fragment.
 const receipts=await lookupReviewedPairs(index,token,candidates,{verifyRelation:(source,targetSHA,unit,record)=>
  reproveContextBatchRelation(source,targetSHA,terms,context,record,current)});
 if(!receipts||!current())throw Error('已核對句庫的來源或詞庫已更新，請重新翻譯此頁。');
 const result=new Map();
 for(const receipt of receipts){
  if(!receipt.current()||overridden(receipt.unit))continue;
  if(receipt.state==='approved-complete'){
   // A prior-target recovery never substitutes a changed user glossary. The
   // existing deterministic route still supports active custom terms normally.
   if(receipt.reviewedFallback){
    const profile=context?.documentScope?.startsWith('litho:')?'litho':token.profile;
    if(!['fab','litho'].includes(profile))continue;
    const baseline=parseGlossary(defaultTerms(profile));
    if(!(terms instanceof Map)||terms.size!==baseline.size||[...baseline].some(([k,v])=>terms.get(k)!==v))continue;
   }
   // Current deterministic conflict or different authoritatively verified
   // reading still wins. A reviewed complete target never invokes inference.
   let canonical=null;try{canonical=await renderText(receipt.unit.orig,terms,()=>{throw Error('Approved complete review cannot invoke inference');},
    {...context,sourceOrdinal:units.indexOf(receipt.unit),allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{}
   if(!receipt.current()||!current()||overridden(receipt.unit)||['source-context-conflict','inconsistent-procedure-source'].includes(canonical?.issue)||
     canonical?.verifiedProcedure===true&&!canonical.review&&!canonical.untranslated&&canonical.text!==receipt.text||
     receipt.reviewedFallback&&typeof canonical?.text==='string'&&!canonical.untranslated&&!canonical.review&&canonical.text!==receipt.text)continue;
  }
  result.set(receipt.unit,receipt);
 }
 return result;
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
