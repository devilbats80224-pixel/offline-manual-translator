// Prior reviewed source-only context: exact current IPA chemical reading.
// Never a whole-document approval, target generator or store/paint grant.
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {captureScopedLexicalResultCurrent} from './scoped-lexical-resolution.mjs';
import {reviewedCorpusTerms} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
const hasIPA=s=>[...s.matchAll(/(?<![A-Za-z0-9-])IPA(?![A-Za-z0-9-])/gu)].length;
export function capturePriorSeedReviewedChemicalGlossary(source,target,terms,profile,doc){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!['fab','litho'].includes(profile)||(source.match(/[A-Za-z]{2,}/gu)??[]).length<3||hasIPA(source)!==1||hasIPA(target)!==1||target.split('異丙醇（IPA）').length!==2||!verifiedPublicSource(doc?.fileDigest))return null;
  const baseline=parseGlossary(defaultTerms(profile)),value='異丙醇（IPA）',edition=doc.fileDigest,sections=doc.sections;
  if(baseline.get('ipa')!=='異丙醇'||terms.get('ipa')!==value||reviewedCorpusTerms(sections,edition).get('ipa')!==value)return null;
  const users=Object.getOwnPropertyDescriptor(terms,'userKeys');if(!users||!Object.hasOwn(users,'value')||Object.getPrototypeOf(users.value)!==Set.prototype)return null;
  const seal=captureScopedLexicalResultCurrent(terms);if(!seal||!seal())return null;
  const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase());
  if([...Set.prototype.values.call(users.value)].some(relevant))return null;
  for(const k of new Set([...baseline.keys(),...terms.keys()]))if(k!=='ipa'&&relevant(k)&&baseline.get(k)!==terms.get(k))return null;
  let valid=true;return ()=>valid=valid&&doc.fileDigest===edition&&doc.sections===sections&&seal();
 }catch{return null;}
}
