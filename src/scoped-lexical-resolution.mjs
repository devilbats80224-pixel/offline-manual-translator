import {verifiedCatalogReadingRecords} from './public-catalog.mjs';
import {domainCandidateIndex,excludedDomainCandidateKey} from './domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {equivalentVerifiedConsumableRole} from './consumable-role-equivalence.mjs';
import {verifiedLexicalLabels} from './verified-equipment-lexical-labels.mjs';
const fixed=new Set(verifiedLexicalLabels.filter(row=>!row[2].endsWith('-context')).map(row=>row[0]));
const carrier=new Set(['wafer cassette','wafer cassettes','cassette','cassettes']);
const equivalent=(key,a,b)=>a===b||carrier.has(key)&&[a,b].every(x=>/^(?:晶圓匣|晶圓盒)$/u.test(x));
export const scopedLexicalRevision='scoped-lexical-precedence-v3';
const scopedCatalogueReadings=new WeakMap();
// The exact bare printed family label is a complete reading, not permission
// to infer grade for prose, a foreign SKU, or a contradictory printed spec.
export function readScopedVerifiedCatalogueLabel(source,terms){
 const match=typeof source==='string'&&source.trim().match(/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+(Scrub(PAD|TIP)[®™]?)$/iu);
 if(!match)return null;
 const [,sku,family,kind]=match,key=sku.toLowerCase(),row=scopedCatalogueReadings.get(terms)?.get(key);
 return row&&(row.kind??'PAD')===kind.toUpperCase()&&terms.get(key)===row.zh+'（'+row.sku+'）'&&!terms.userKeys?.has(key)?row.zh+'（'+sku+' '+family+'）':null;
}
export function resolveScopedLexicalTerms({defaults,current,catalogue,reviewed,reviewedAuthoritative=true}){
 const admittedRecords=verifiedCatalogReadingRecords(catalogue);
 defaults=domainCandidateIndex(defaults);current=domainCandidateIndex(current);catalogue=domainCandidateIndex(catalogue);reviewed=domainCandidateIndex(reviewed);
 const terms=new Map(current);
 const conflicts=new Set(),canonicalConsumableKeys=new Set();
 const contextKeys=[...new Set([...(catalogue?.keys()??[]),...(reviewed?.keys()??[])])];
 const userKeys=new Set([...current].filter(([k,v])=>defaults.get(k)!==v).map(([k])=>k));
 for(const key of contextKeys){
  if(catalogue?.conflicts?.has(key)||userKeys.has(key)||fixed.has(key))continue;
  const a=catalogue?.get(key),b=reviewed?.get(key);
  if(!reviewedAuthoritative&&!a){if(b&&!terms.has(key))terms.set(key,b);continue;}
  if(!reviewedAuthoritative&&a){terms.set(key,a);continue;}
  const sameConsumable=a&&b&&equivalentVerifiedConsumableRole(key,catalogue,a,b);
  if(a&&b&&!equivalent(key,a,b)&&!sameConsumable){terms.delete(key);conflicts.add(key);continue;}
  if(sameConsumable)canonicalConsumableKeys.add(key);
  const chosen=a??b;
  const value=chosen&&canonicalMiraWipeReading(chosen,chosen);
  if(value&&(!terms.has(key)||defaults.get(key)===terms.get(key)))terms.set(key,value);
 }
 Object.defineProperty(terms,'userKeys',{value:userKeys});
 Object.defineProperty(terms,'canonicalConsumableKeys',{value:canonicalConsumableKeys});
 const admitted=domainCandidateIndex(terms);
 scopedCatalogueReadings.set(admitted,new Map([...admittedRecords].filter(([key,row])=>!userKeys.has(key)&&!conflicts.has(key)&&!catalogue?.conflicts?.has(key)&&admitted.get(key)===row.zh+'（'+row.sku+'）')));
 return {terms:admitted,conflicts,userKeys:admitted.userKeys??userKeys};
}
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
export function scopedLexicalConflict(source,resolution){
 return [...(resolution?.conflicts??[])].filter(x=>!excludedDomainCandidateKey(x)).sort((a,b)=>b.length-a.length).find(x=>
   new RegExp('(?<![A-Za-z0-9])'+escaped(x)+'(?![A-Za-z0-9])','iu').test(source))??null;
}
