// Durable bundled complete reading relations, not writable automatic memory.
// Call only after the existing live native-ownership/override guards. The
// reviewed text must also match the current independent grammar exactly,
// preserving literals and domain meaning. No fragment or paint authorization.
import knownRecovered from './known-recovered-retained-reading-catalog.json' with {type:'json'};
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
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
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
 if(!text||sha(text)!==targetSHA)return null;
 // The previously approved TEL OXS title still contained the old English
 // Chamber literal. The current grammar now reads 腔室; independently
 // witnessed exact raw and recovered source identify the complete current
 // accepted title, not a guessed replacement or a general dictionary hit.
 if(!group&&pin[0]==='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03'&&pin[1]===1&&pin[2]===0&&
  targetSHA==='705164578e58d7b54a9940e17c3714ad26c35aa19b3866162fb73835e82cae01'&&reproved?.role==='heading'&&
  reproved.text==='*TEL OXS® 模組的真空腔室濕式清潔預防保養流程'){
  const matches=knownRecovered.witnessedRecords.filter(r=>r[0]===pin[0]&&r[1]===pin[1]&&r[2]===pin[2]&&r[4]===original&&r[5]===sourceSHA&&r[6]==='426e981b8f93136da615f417fa6fef272694f40432373063a4564c4321c97d22');
  const archive=matches.length===1?knownRecovered.targets[matches[0][6]]:null;
  if(sha(archive)!==matches[0]?.[6]||!printedNumericInvariant(source,archive).exact||translationIssues(source,archive,true).length||!admitsDomainSentence(source,archive)||!conditionScreen(source,archive)||!exactBrandOrder(source,archive))return null;
  return Object.freeze({kind:'bundled-reviewed-complete-reading',edition:pin[0],page:pin[1],ordinal:pin[2],text:archive,sourceSHA,targetSHA:matches[0][6],priorTargetSHA:targetSHA,retainedArchive:true,retainedReadingOnly:true,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }
 // The exact TEL OXS purpose note has a separately independently reviewed
 // native recovered archive reading. Preserve that current approved target,
 // not a newly regenerated paraphrase of complementary role grammar.
 if(!group&&pin[0]==='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03'&&pin[1]===1&&pin[2]===5&&
  targetSHA==='fab94b7b2f8e4a9d912e44c0f3f65a642bf510647e61e3df1e390ef6c8248351'&&reproved?.role==='operation'&&
  sha(reproved.text)==='5917a0b186034caf7eafa4c19a3845c450564d4ed5b30b1d6d690283d1833ee9'){
  const matches=knownRecovered.witnessedRecords.filter(r=>r[0]===pin[0]&&r[1]===pin[1]&&r[2]===pin[2]&&r[4]===original&&r[5]===sourceSHA&&r[6]==='f5d7402fe866a9f5aa8c1be168a549747db53606bb374f54987f26f68dc732cd');
  const archive=matches.length===1?knownRecovered.targets[matches[0][6]]:null;
  if(sha(archive)!==matches[0]?.[6]||!printedNumericInvariant(source,archive).exact||translationIssues(source,archive,true).length||!admitsDomainSentence(source,archive)||!conditionScreen(source,archive)||!exactBrandOrder(source,archive))return null;
  return Object.freeze({kind:'bundled-reviewed-complete-reading',edition:pin[0],page:pin[1],ordinal:pin[2],text:archive,sourceSHA,targetSHA:matches[0][6],priorTargetSHA:targetSHA,retainedArchive:true,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }
 if(reproved?.text!==text)return null;
 const result=Object.freeze({kind:'bundled-reviewed-complete-reading',edition:pin[0],page:pin[1],ordinal:pin[2],text,
  sourceSHA,targetSHA,sourceOnly:true,paintAuthority:false,automaticStore:false});
 priorRelations.add(result);return result;
}
// An exact independently reviewed historical whole group can become a
// single native owner when extraction joins its lines. Bind the new raw
// source and the independently recovered whole logical source to that exact
// previous approved group; no ordinal shift/fuzzy or arbitrary FFFD repair.
const mergedOwnerVariants=new Map([[key('6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',1,2),Object.freeze({
 rawSHA:'27062301e1e2a40a574a3e079ae178d35bede15f7deee1eb18ac597f0784c961',wholeSHA:'6e5c9881e23d3867f7266d8101c0a6bf09d9069c69ca0f67750e8cc712e0e7e9',oldFirst:2,priorTargetSHA:'d9d202f3065d3049f36d5c7ab9e440015297afeb7526f934ec185bf1708d0318',targetSHA:'f76c0c8b580e8e1e98abce31dda2d0b02e1645a4fb93f97385ff1f9760e793b2'
})]]);
export function hasReviewedMergedOwnerVariant({edition,page,ordinal,originalSourceSHA,source}){
 const p=mergedOwnerVariants.get(key(edition,page,ordinal));return !!p&&originalSourceSHA===p.rawSHA&&sha(source)===p.wholeSHA;
}
function mergedOwnerRelation({edition,page,ordinal,originalSourceSHA,source,terms}){
 try{
  const p=mergedOwnerVariants.get(key(edition,page,ordinal)),old=p&&adjacent.get(key(edition,page,p.oldFirst));
  if(!p||!old||originalSourceSHA!==p.rawSHA||sha(source)!==p.wholeSHA||old[3]!==p.wholeSHA||old[4]!==p.priorTargetSHA||!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype)return null;
  const prior=reviewedReadingTargets[p.priorTargetSHA],text=projectRequiredTerminology(source,prior,terms),stamp=JSON.stringify([...Map.prototype.entries.call(terms)]),descriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=descriptor?.value;
  if(sha(prior)!==p.priorTargetSHA||sha(text)!==p.targetSHA||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedBrandText(source,text)||!acceptsApprovedEtchText(source,text))return null;
  const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase());
  let valid=true;const current=()=>{if(!valid)return false;try{const d=Object.getOwnPropertyDescriptor(terms,'userKeys');return valid=JSON.stringify([...Map.prototype.entries.call(terms)])===stamp&&!!d===!!descriptor&&(!d||Object.hasOwn(d,'value')&&d.value===keys)&&(keys===undefined||keys instanceof Set&&Object.getPrototypeOf(keys)===Set.prototype&&![...Set.prototype.values.call(keys)].some(relevant))&&projectRequiredTerminology(source,text,terms)===text;}catch{return valid=false;}};
  return current()?Object.freeze({kind:'bundled-reviewed-complete-reading',edition,page,ordinal,sourceSHA:p.wholeSHA,targetSHA:p.targetSHA,priorTargetSHA:p.priorTargetSHA,text,mergedOwnerVariant:true,sourceOnly:true,paintAuthority:false,automaticStore:false,current}):null;
 }catch{return null;}
}
export function reviewedReconstructedSingle({edition,page,ordinal,originalSourceSHA,source,terms}){
 return relation(single.get(key(edition,page,ordinal)),source,originalSourceSHA,null)??mergedOwnerRelation({edition,page,ordinal,originalSourceSHA,source,terms});
}
// Pure competition predicate; absence is not a grant. A known exact
// source pin whose canonical target cannot be re-proved remains a hold.
export function reviewedReconstructedSingleTargetCompatible({edition,page,ordinal,originalSourceSHA,source,targetSHA}){
 try{
  const merged=mergedOwnerVariants.get(key(edition,page,ordinal));
  if(merged&&hasReviewedMergedOwnerVariant({edition,page,ordinal,originalSourceSHA,source}))return targetSHA===merged.targetSHA;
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
