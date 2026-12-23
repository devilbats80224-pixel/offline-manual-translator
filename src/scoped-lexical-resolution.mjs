import {domainCandidateIndex,markDomainCandidateIndex} from './domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {equivalentVerifiedConsumableRole} from './consumable-role-equivalence.mjs';
import {verifiedLexicalLabels} from './verified-equipment-lexical-labels.mjs';
const fixed=new Set(verifiedLexicalLabels.filter(row=>!row[2].endsWith('-context')).map(row=>row[0]));
const carrier=new Set(['wafer cassette','wafer cassettes','cassette','cassettes']);
const equivalent=(key,a,b)=>a===b||carrier.has(key)&&[a,b].every(x=>/^(?:晶圓匣|晶圓盒)$/u.test(x));
export const scopedLexicalRevision='scoped-lexical-precedence-v5';
export function resolveScopedLexicalTerms({defaults,current,catalogue,reviewed,reviewedAuthoritative=true,approvedCurrent=new Map(),catalogueValidated=false,reviewedValidated=false}){
 defaults=domainCandidateIndex(defaults);
 const approved=new Map([...current].filter(([k,v])=>defaults.get(k)===v||approvedCurrent.get(k)===v));
 current=domainCandidateIndex(current,{approved});
 catalogue=domainCandidateIndex(catalogue,{approved:catalogueValidated?undefined:new Map()});
 reviewed=domainCandidateIndex(reviewed,{approved:reviewedValidated?undefined:new Map()});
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
 return {terms:markDomainCandidateIndex(terms),conflicts,userKeys};
}
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
export function scopedLexicalConflict(source,resolution){
 return [...(resolution?.conflicts??[])].sort((a,b)=>b.length-a.length).find(x=>
   new RegExp('(?<![A-Za-z0-9])'+escaped(x)+'(?![A-Za-z0-9])','iu').test(source))??null;
}
