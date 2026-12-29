import {unrelatedDomainSenseIssues,knownPrintedEquipmentModel,approvedLithiusCatalogDescription} from './domain-source-sense.mjs';
import {readNativeDowntimeObjectiveModel} from './native-contextual-heading.mjs';
// Restrict the *candidate index* for reviewed ambiguous equipment/brand
// families. These are positive source-to-sense bindings, not a blacklist
// of Chinese words: a literal university or traction tool is a different
// source identity and must remain readable.
import {approvedEtchEquipmentTerm,acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {approvedBrandTerm,acceptsApprovedBrandText} from './approved-consumable-brands.mjs';

const equipment=/(?<![A-Za-z0-9])(?:etch(?:ing)?\s+(?:tools?|equipment|machines?)|etchers?)(?![A-Za-z0-9])/iu;
const brand=/(?<![A-Za-z0-9-])Scotch[-‑– ]?Brite[®™]?(?![A-Za-z0-9-])/iu;
// Longer catalogue/whole phrase aliases must be positively approved as a
// pair or they could consume the shorter licensed atom in longest-match
// tokenization, causing the raw phrase to reach the inference model.
const phrases=new Map([
 ['after scotchbrite','用 Scotch-Brite 清潔後'],
 ['scotch-brite residual','Scotch-Brite 留下的殘屑'],
 ['metal dry etcher','金屬乾式蝕刻機'],
]);
const admittedMaps=new WeakMap();
export function markDomainCandidateIndex(map){admittedMaps.set(map,new Map(map));return map;}
export function approvedDomainIndexPairs(map){return admittedMaps.get(map);}
// Positive conventional equipment compounds independently matched in the
// pinned public semiconductor corpus. The ambiguous shorter fragments
// (e.g. seal chamber as a verb/object boundary) are deliberately not
// standalone glossary terms. Existing exact whole-source procedure rules
// retain precedence, including previously reviewed Chinese compounds.
const mechanicalPairs=new Map([
 ['chamber liner','腔室內襯'],['chamber liners','腔室內襯'],
 ['chamber wall','腔室壁'],['chamber walls','腔室壁'],
 ['vacuum chamber','真空腔室'],['process chamber','製程腔室'],
 ['load lock chamber','真空裝載室'],
 ['vacuum valve','真空閥'],['vacuum pump','真空幫浦'],
 ['deep etch features','深蝕刻結構'],['wafer die locations','晶圓上的晶粒位置'],
 ['metal etching','金屬蝕刻'],['optical lithography','光學微影'],
 ['plasma source','電漿源'],['remote plasma source','遠端電漿源'],
 ['semiconductor manufacturing','半導體製造'],['semiconductor wafer','半導體晶圓'],
 ['silicon wafer','矽晶圓'],['silicon wafers','矽晶圓'],
 ['wafer manufacturing','晶圓製造'],['wafer processing','晶圓處理'],['wafer surface','晶圓表面'],
]);
const mechanicalMatcher=new RegExp('(?<![A-Za-z0-9])(?:'+[...mechanicalPairs.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/ /gu,'\\s+')).join('|')+')(?![A-Za-z0-9])','giu');
export function approvedMechanicalTerm(source){return mechanicalPairs.get(normalize(source));}
export function withReviewedMechanicalTerms(source,terms){
 const hits=[...source.matchAll(mechanicalMatcher)];
 if(!hits.length)return terms;
 const next=new Map(terms);
 for(const [sourceTerm] of hits)next.set(sourceTerm.toLowerCase(),approvedMechanicalTerm(sourceTerm));
 for(const name of ['userKeys','canonicalConsumableKeys'])if(terms[name] instanceof Set)Object.defineProperty(next,name,{value:terms[name]});
 return next;
}
export function hasReviewedMechanicalAtom(source){return [...source.matchAll(mechanicalMatcher)].length>0;}
const normalize=s=>s.toLowerCase().trim().replace(/\s+/gu,' ');
export function isBoundDomainCandidate(key){
 const term=normalize(key);
 return Boolean(approvedEtchEquipmentTerm(term)??approvedBrandTerm(term)??approvedMechanicalTerm(term)??phrases.get(term));
}
// Reviewed sentence-memory candidates have a source identity (unlike
// generic word senses). Enforce every bound atom before returning a saved
// candidate to downstream callers; the general numerical/context checks
// remain independently required.
const mechanicalSynonyms=new Map([
 ['chamber liner',/(?:Chamber\s*內襯|腔室內襯)/iu],
 ['chamber liners',/(?:Chamber\s*內襯|腔室內襯)/iu],
 ['chamber wall',/(?:Chamber\s*內壁|Chamber\s*壁面|腔室內壁|腔室壁面|腔壁)/iu],
 ['chamber walls',/(?:Chamber\s*內壁|Chamber\s*壁面|腔室內壁|腔室壁面|腔壁)/iu],
 ['vacuum chamber',/(?:真空腔室|真空\s*Chamber)/iu],
 ['process chamber',/(?:製程腔室|製程\s*Chamber)/iu],
 ['load lock chamber',/(?:真空裝載室|裝卸載鎖腔|真空裝載腔室|Load Lock Chamber)/iu],
 ['vacuum pump',/(?:真空幫浦|真空泵)/u],
]);
export function admitsDomainSentence(source,translation,context=null){
 if(typeof translation!=='string'||unrelatedDomainSenseIssues(source,translation).length||!acceptsApprovedEtchText(source,translation)||!acceptsApprovedBrandText(source,translation,context))return false;
 const printedModel=readNativeDowntimeObjectiveModel(source);
 for(const hit of source.matchAll(mechanicalMatcher)){
  const [part]=hit,key=normalize(part),canonical=mechanicalPairs.get(key),alternate=mechanicalSynonyms.get(key);
  // The exact independently recognized printed product name remains a
  // literal, rather than a generic untranslated process-chamber noun.
  if(key==='process chamber'&&printedModel&&translation.includes(printedModel)&&hit.index>=source.indexOf(printedModel)&&hit.index+part.length<=source.indexOf(printedModel)+printedModel.length)continue;
  if(!translation.includes(canonical)&&!alternate?.test(translation))return false;
 }
 // Source context disambiguation for the observed verb and full process
 // phrases. This does not create a standalone dictionary noun candidate.
 if(/\bseal\s+(?:the\s+)?chamber\s+lid\b/iu.test(source)&&!(translation.includes('密封')&&translation.includes('蓋')))return false;
 if(/\bchamber\s+process[- ]+(?:induced[- ]+)?residues?\b/iu.test(source)&&!/(?:製程|製程產生)[^。；]{0,12}殘留/u.test(translation))return false;
 if(/\bchamber\s+process[- ]+gases\b/iu.test(source)&&!/(?:製程|製程用)[^。；]{0,8}氣體/u.test(translation))return false;
 return true;
}
export const excludedDomainCandidateKey=key=>typeof key==='string'&&/^(?:traction tools?|towing tools?|pulling tools?|university|universities|chamber process|lock chamber|seal chamber|deep etch|wafer die|tel lithius cleantrack)$/u.test(normalize(key));
export function admittedDomainCandidate(key,value){
 const term=normalize(key);
 const atom=approvedEtchEquipmentTerm(term)??approvedBrandTerm(term)??approvedMechanicalTerm(term);
 if(atom)return atom;
 if(term==='etch'||term==='etching')return '蝕刻';
 // Unrelated generic dictionary senses are not part of this equipment
 // domain index, even if an imported glossary includes them. A literal
 // source phrase remains readable by the ordinary draft path.
 if(excludedDomainCandidateKey(term)||knownPrintedEquipmentModel(key))return null;
 // A glossary descriptor is not a sentence translation. Only the exact
 // existing official catalogue pair may carry its prior bilingual label.
 const catalogDescription=approvedLithiusCatalogDescription(key);
 if(catalogDescription)return value===catalogDescription?value:null;
 if(unrelatedDomainSenseIssues(key,value).length)return null;
 if(!equipment.test(term)&&!brand.test(term))return value;
 // For a combined alias, the approved pair must match exactly; do not
 // silently assign a longer phrase a translation which loses its modifier.
 return phrases.get(term)===value?value:null;
}
export function domainCandidateIndex(input,{approved}={}){
 if(!input)return input;
 const out=new Map();let changed=false;
 for(const [key,value] of input){
  const canonical=admittedDomainCandidate(key,value);
  const known=isBoundDomainCandidate(key)||/^(?:etch|etching)$/iu.test(key);
  const admitted=canonical!==null&&(!approved||known||approved.get(key)===canonical)?canonical:null;
  if(admitted!==null)out.set(key,admitted);
  if(admitted!==value)changed=true;
 }
 if(!changed)return input;
 if(input.identityBySku instanceof Map)Object.defineProperty(out,'identityBySku',{value:new Map([...input.identityBySku].filter(([k])=>out.has(k)))});
 for(const name of ['userKeys','canonicalConsumableKeys','conflicts']){
  if(input[name] instanceof Set)Object.defineProperty(out,name,{value:new Set([...input[name]].filter(k=>out.has(k)||name==='conflicts'&&!excludedDomainCandidateKey(k)&&!equipment.test(k)&&!brand.test(k)))});
 }
 return out;
}

// Textarea input (typing or bulk paste) is a draft, never approval. Only
// explicitly selected exact pending source/value pairs may be promoted.
const customPairValid=(key,value)=>typeof key==='string'&&typeof value==='string'&&
 key.length<=400&&value.length<=400&&/[A-Za-z]/u.test(key)&&!/[\r\n]/u.test(key+value)&&
 (/[\p{Script=Han}]/u.test(value)||key.toLowerCase()===value.toLowerCase())&&admittedDomainCandidate(key,value)===value;
export function pendingCustomPairs(current,bundled,approved=new Map()){
 return new Map([...current].filter(([k,v])=>!bundled.has(k)&&approved.get(k)!==v&&customPairValid(k,v)));
}
export function confirmSelectedCustomPairs(current,shown,selected,approved=new Map()){
 if(!selected.size)return null;
 const next=new Map(approved);
 for(const [key,value] of selected){
  if(shown.get(key)!==value||current.get(key)!==value||!customPairValid(key,value))return null;
  next.set(key,value);
 }
 return next.size<=2000?next:null;
}
export function readCustomApprovals(rows){
 if(!Array.isArray(rows)||rows.length>2000)return new Map();
 const out=new Map();
 for(const pair of rows){
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||!x.trim()||x.length>400)||out.has(pair[0]))return new Map();
  const [key,value]=pair;
  if(customPairValid(key,value))out.set(key,value);
 }
 return out;
}

// An exact approved equipment/brand/compound can replace a rejected draft;
// otherwise preserve the source for review, never retain the wrong sense.
// Standalone approved shared glossary atoms only, not guessed sentence repairs.
const sharedExactSense=new Map([['wafer','晶圓'],['wafers','晶圓'],['mirawipe','高纖無塵布'],['mirawipes','高纖無塵布']]);
export function guardDomainSenseDraft(source,draft){
 const issue=unrelatedDomainSenseIssues(source,draft?.text)[0];
 if(!issue)return draft;
 const fixed=(knownPrintedEquipmentModel(source)?source:null)??approvedEtchEquipmentTerm(source.trim())??approvedBrandTerm(source.trim())??approvedMechanicalTerm(source.trim())??sharedExactSense.get(normalize(source));
 const {privateReviewedSlot,publicTechnicalToken,pageBoundRecovery,...ordinary}=draft;
 return {...ordinary,text:fixed??source,review:true,verifiedProcedure:false,untranslated:fixed===undefined||fixed===null,issue};
}
