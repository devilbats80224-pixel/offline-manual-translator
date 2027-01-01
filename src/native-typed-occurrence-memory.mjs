// Separate exact-edition occurrence memory, never a generic phrase scope.
// Only a privately proved original native selected role may mint a key.
import {nativeTypedRoleOwnershipForDocument} from './native-item-ownership.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
import {pageSourceContextCurrent} from './upload-coverage.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {parseGlossary,renderText} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {captureAutomaticMemoryHit} from './automatic-translation-memory.mjs';
const tokens=new WeakMap(),hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
export async function prepareNativeTypedOccurrence({doc,page,unit,profile,terms,context,sourceContext,readRevision,current,blocked}={}){
 try{
  if(!doc?.renderComparison||!hex(doc.fileDigest)||!Number.isSafeInteger(page)||page<1||doc.scannedPages?.includes(page)||
    !['fab','litho'].includes(profile)||detectDocumentProfile(doc.sections)!==profile||Object.getPrototypeOf(terms??{})!==Map.prototype||typeof current!=='function'||typeof blocked!=='function'||typeof readRevision!=='function')return null;
  const edition=doc.fileDigest,section=doc.sections[page-1],ordinal=section?.units.indexOf(unit),source=unit?.text,role=readNativeTypedRole(source);
  if(!role||!Number.isSafeInteger(ordinal)||ordinal<0||unit.orig!==source||context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||
    context.nativePageUnits!==section.units||context.nativePageView!==section.view||context.nativePageRotation!==section.view?.rotation||context.documentDigest!==edition||context.sourcePage!==page)return null;
  const proof=nativeTypedRoleOwnershipForDocument(doc,page,ordinal);if(!proof||!hex(proof.geometrySHA)||!hex(proof.sourceSHA))return null;
  const termStamp=JSON.stringify([...Map.prototype.entries.call(terms)]),userKeys=terms.userKeys;if(userKeys!==undefined&&Object.getPrototypeOf(userKeys)!==Set.prototype)return null;const userStamp=userKeys===undefined?null:JSON.stringify([...Set.prototype.values.call(userKeys)]);
  const relevantUser=()=>userKeys!==undefined&&[...Set.prototype.values.call(userKeys)].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase()));
  const lines=section.units.map(u=>u.text),pageSHA=boundedSourceSHA256(JSON.stringify(lines));
  const documentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  const neighbor=delta=>{const p=doc.sections[page-1+delta];return p?{page:p.p,lines:p.units.map(u=>u.text)}:null;};
  if(!pageSHA||JSON.stringify(context.nativePageLines)!==JSON.stringify(lines)||JSON.stringify(context.nativeDocumentLines)!==JSON.stringify(documentLines)||
    JSON.stringify(context.nativeAdjacentPageLines)!==JSON.stringify({prev:neighbor(-1),next:neighbor(1)})||context.maintenanceContext!==maintenanceContext(lines)||context.documentMaintenanceContext!==maintenanceContext(documentLines))return null;
  const proofStamp=JSON.stringify(proof),contextStamp=JSON.stringify([context.nativePageLines,context.nativeDocumentLines,context.nativeAdjacentPageLines,context.documentScope,context.automaticMemoryScope,context.maintenanceContext,context.documentMaintenanceContext,context.chamberScope,context.cassetteFeedContext]);
  const contextSHA=boundedSourceSHA256(contextStamp);if(!contextSHA)return null;
  const key=boundedSourceSHA256(JSON.stringify(['verified-native-typed-occurrence-v1',edition,page,ordinal,role.role,profile,proof.sourceSHA,proof.geometrySHA,proof.indices,pageSHA,contextSHA]));
  if(!key)return null;
  let valid=true;const live=()=>{if(!valid)return false;try{
   valid=current()===true&&blocked()===false&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.text===source&&unit.orig===source&&
    !doc.scannedPages?.includes(page)&&pageSourceContextCurrent(sourceContext,doc,page,readRevision())&&JSON.stringify(nativeTypedRoleOwnershipForDocument(doc,page,ordinal))===proofStamp&&
    JSON.stringify([...Map.prototype.entries.call(terms)])===termStamp&&terms.userKeys===userKeys&&(userKeys===undefined||JSON.stringify([...Set.prototype.values.call(userKeys)])===userStamp)&&!relevantUser()&&
    contextStamp===JSON.stringify([context.nativePageLines,context.nativeDocumentLines,context.nativeAdjacentPageLines,context.documentScope,context.automaticMemoryScope,context.maintenanceContext,context.documentMaintenanceContext,context.chamberScope,context.cassetteFeedContext]);
  }catch{valid=false;}return valid;};
  if(!live()||!admitsDomainSentence(source,role.target)||translationIssues(source,role.target,true).length||!printedNumericInvariant(source,role.target).exact||!acceptsApprovedBrandText(source,role.target))return null;
  const verify=async map=>{let attempted=false;try{const a=await renderText(source,map,()=>{attempted=true;throw Error('Typed exact occurrence cannot infer');},{...context,sourceOrdinal:ordinal});return !attempted&&a.text===role.target&&a.verifiedProcedure===true&&!a.review&&!a.issue&&!a.untranslated&&!a.pageBoundRecovery;}catch{return false;}};
  if(!await verify(terms)||!live()||!await verify(parseGlossary(defaultTerms(profile)))||!live())return null;
  const token=Object.freeze({});tokens.set(token,Object.freeze({key,text:role.target,source,role:role.role,current:live}));return token;
 }catch{return null;}
}
export function readNativeTypedOccurrence(token){
 const r=tokens.get(token);return r?.current()?r:null;
}
export function lookupNativeTypedOccurrence(memory,token,readMemory=()=>memory){
 const r=readNativeTypedOccurrence(token);if(!r||!Array.isArray(memory))return null;
 const hit=captureAutomaticMemoryHit(memory,r.key,readMemory);if(!hit||hit.text!==r.text||!r.current())return null;
 return {text:r.text,current:()=>r.current()&&hit.current()&&r.current()};
}
