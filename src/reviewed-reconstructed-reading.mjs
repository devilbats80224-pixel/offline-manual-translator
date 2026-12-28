// Durable bundled complete reading relations, not writable automatic memory.
// Call only after the existing live native-ownership/override guards. The
// reviewed text must also match the current independent grammar exactly,
// preserving literals and domain meaning. No fragment or paint authorization.
import {singleReadingPins,adjacentReadingPins,reviewedReadingTargets,currentCatalogueReadingPins,currentCatalogueReadingTargets} from './reviewed-reconstructed-reading-pins.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {deriveConsumableTerms} from './document-consumables.mjs';
import {applyCatalogFacts} from './public-catalog.mjs';
import {reviewedCorpusTerms} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {resolveScopedLexicalTerms} from './scoped-lexical-resolution.mjs';
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {admitsDomainSentence,domainCandidateIndex} from './domain-candidate-admission.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
const key=(edition,page,ordinal)=>JSON.stringify([edition,page,ordinal]);
const single=new Map(singleReadingPins.map(r=>[key(...r.slice(0,3)),r]));
const adjacent=new Map(adjacentReadingPins.map(r=>[key(...r.slice(0,3)),r]));
const priorRelations=new WeakSet(),catalogueRelations=new Map(currentCatalogueReadingPins.map(r=>[key(r.edition,r.page,r.ordinal),r]));
function relation(pin,source,original,group){
 if(!pin||typeof source!=='string')return null;
 const sourceSHA=sha(source),targetSHA=group?pin[4]:pin[5];
 if(group){
  if(pin[3]!==sourceSHA||JSON.stringify(group.members.map(m=>[m.ordinal,m.sourceSHA,m.logicalSourceSHA,m.geometrySHA]))!==JSON.stringify(pin[5]))return null;
 }else if(pin[3]!==original||pin[4]!==sourceSHA)return null;
 const text=reviewedReadingTargets[targetSHA],reproved=recoveredMaintenanceReading(source);
 if(!text||sha(text)!==targetSHA||reproved?.text!==text)return null;
 const result=Object.freeze({kind:'bundled-reviewed-complete-reading',edition:pin[0],page:pin[1],ordinal:pin[2],text,
  sourceSHA,targetSHA,sourceOnly:true,paintAuthority:false,automaticStore:false});
 priorRelations.add(result);return result;
}
export function reviewedReconstructedSingle({edition,page,ordinal,originalSourceSHA,source}){
 return relation(single.get(key(edition,page,ordinal)),source,originalSourceSHA,null);
}
// Pure competition predicate; absence is not a grant. A known exact
// source pin whose canonical target cannot be re-proved remains a hold.
export function reviewedReconstructedSingleTargetCompatible({edition,page,ordinal,originalSourceSHA,source,targetSHA}){
 try{
  const pin=single.get(key(edition,page,ordinal));
  if(!pin||pin[3]!==originalSourceSHA||pin[4]!==sha(source))return true;
  return relation(pin,source,originalSourceSHA,null)?.targetSHA===targetSHA;
 }catch{return false;}
}
export function reviewedReconstructedGroup({edition,page,first,group}){
 return relation(adjacent.get(key(edition,page,first)),group?.source,null,group);
}

// Current catalogue descriptions can include unprinted stock metadata. Only
// an independently approved whole target and its exact prior source pin may
// retain a shorter essential identity or supersede older terminology. Never
// infer a new target from a catalogue phrase, a SKU prefix or a caller map.
export function currentReviewedReconstructedCatalogue(prior,{doc,source,terms,current}={}){
 try{
  if(!priorRelations.has(prior)||typeof current!=='function'||!(terms instanceof Map)||doc?.fileDigest!==prior.edition||sha(source)!==prior.sourceSHA||current()!==true)return null;
  const pin=catalogueRelations.get(key(prior.edition,prior.page,prior.ordinal));
  if(!pin||pin.sourceSHA!==prior.sourceSHA||pin.priorTargetSHA!==prior.targetSHA)return null;
  const target=pin.targetSHA===prior.targetSHA?prior.text:currentCatalogueReadingTargets[pin.targetSHA];
  if(!target||sha(target)!==pin.targetSHA||recoveredMaintenanceReading(source)?.text!==prior.text)return null;
  const profile=detectDocumentProfile(doc.sections),defaults=parseGlossary(defaultTerms(profile)),baseline=domainCandidateIndex(defaults),catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),trusted=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
  const normalized=source.toLowerCase(),relevant=k=>typeof k==='string'&&k.length&&normalized.includes(k.toLowerCase()),seen=new Set(),stamp=JSON.stringify([...terms]);
  const userKeys=terms.userKeys,userStamp=userKeys===undefined?null:JSON.stringify([...Set.prototype.values.call(userKeys)]);
  const currentUserKeys=()=>terms.userKeys===userKeys&&(userKeys===undefined||JSON.stringify([...Set.prototype.values.call(userKeys)])===userStamp);
  const keys=new Set([...baseline.keys(),...trusted.terms.keys(),...terms.keys()]);
  for(const k of keys){
   if(!relevant(k))continue;
   const value=trusted.terms.get(k),base=baseline.get(k);
   if(trusted.conflicts.has(k)||terms.get(k)!==value||terms.userKeys?.has(k))return null;
   if(value===base)continue;
   const evidence=pin.terms.find(p=>p[0]===sha(k));
   if(!evidence||seen.has(evidence)||typeof value!=='string'||evidence[1]!==sha(value)||evidence[2]!== (base===undefined?null:sha(base)))return null;
   // SKU identities require the exact printed, whole identifier in the
   // approved target as well. Current metadata is independently looked up,
   // never copied into prose (numeric and brand parity remain mandatory).
   if(/^[a-z]{2,8}[-_]?\d[a-z0-9-]{0,20}$/iu.test(k)){
    const escaped=k.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&'),sku=new RegExp('(?<![A-Za-z0-9-])'+escaped+'(?![A-Za-z0-9-])','giu');
    const original=[...source.matchAll(sku)].map(m=>m[0]),translated=[...target.matchAll(sku)].map(m=>m[0]);
    if(!original.length||JSON.stringify(original)!==JSON.stringify(translated))return null;
   }
   seen.add(evidence);
  }
  if(seen.size!==pin.terms.length||!seen.size||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!admitsDomainSentence(source,target)||!acceptsApprovedBrandText(source,target)||!acceptsApprovedEtchText(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target))return null;
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()===true&&JSON.stringify([...terms])===stamp&&currentUserKeys();}catch{return valid=false;}};
  if(!live())return null;
  return Object.freeze({...prior,text:target,targetSHA:pin.targetSHA,currentCatalogue:true,current:live});
 }catch{return null;}
}
