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
 const generic=typeof source==='string'&&source.trim().match(/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+Maintenance Kit$/iu);
 if(generic){const sku=generic[1],key=sku.toLowerCase(),row=scopedCatalogueReadings.get(terms)?.get(key);return row?.kind==='KIT'&&terms.get(key)===row.zh+'（'+row.sku+'）'&&!terms.userKeys?.has(key)?row.zh+'（'+sku+'）':null;}
 const match=typeof source==='string'&&source.trim().match(/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+(Scrub(PAD|TIP|DISK)[®™]?(?:[ \t]+Maintenance Kit)?)$/iu);
 if(!match)return null;
 const [,sku,family,kind]=match,key=sku.toLowerCase(),row=scopedCatalogueReadings.get(terms)?.get(key);
 const isKit=/Maintenance Kit$/iu.test(family),wanted=isKit?'KIT':kind.toUpperCase();
 return row&&(row.kind??'PAD')===wanted&&(!isKit||row.family===kind.toUpperCase())&&terms.get(key)===row.zh+'（'+row.sku+'）'&&!terms.userKeys?.has(key)?row.zh+'（'+sku+' '+family+'）':null;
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

// Adaptive Preview repeatedly checks one already resolved lexical context.
// Exact plain input custody is cheaper than re-parsing and re-resolving the
// full glossary on every pixel/source fence. Unsupported shapes use the
// caller's original resolver path. No result is reused across a changed input.
export function captureScopedLexicalInputCurrent(read){
 try{
  const own=(v,k)=>{const d=Object.getOwnPropertyDescriptor(v,k);if(!d||!Object.hasOwn(d,'value'))throw Error('lexical-input');return d.value;};
  const plain=(v,p)=>v&&Object.getPrototypeOf(v)===p;
  const keys=v=>Reflect.ownKeys(v);
  const exactKeys=(v,ks)=>{const now=keys(v);return now.length===ks.length&&now.every((k,i)=>k===ks[i]);};
  const primitive=v=>v===null||v===undefined||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v);
  const sealRow=v=>{if(!plain(v,Object.prototype))throw Error('lexical-row');const ks=keys(v);
   if(ks.some(k=>typeof k!=='string'))throw Error('lexical-row');
   const values=ks.map(k=>own(v,k));if(!values.every(primitive))throw Error('lexical-row');
   return ()=>plain(v,Object.prototype)&&exactKeys(v,ks)&&ks.every((k,i)=>Object.is(own(v,k),values[i]));};
  const intrinsicSetHas=Set.prototype.has;
  const sealSet=v=>{if(!plain(v,Set.prototype)||keys(v).length)throw Error('lexical-set');
   const values=Array.from(Set.prototype.values.call(v));if(values.some(k=>typeof k!=='string'))throw Error('lexical-set');
   return ()=>{if(!plain(v,Set.prototype)||keys(v).length)return false;const now=Array.from(Set.prototype.values.call(v));return now.length===values.length&&now.every((k,i)=>k===values[i]&&intrinsicSetHas.call(v,k));};};
  const sealMap=(v,rows=false)=>{
   if(v===undefined||v===null)return ()=>true;
   if(!plain(v,Map.prototype))throw Error('lexical-map');const ks=keys(v);
   if(rows?ks.length:ks.some(k=>!['conflicts','identityBySku','userKeys','canonicalConsumableKeys'].includes(k)))throw Error('lexical-map');
   const entries=Array.from(Map.prototype.entries.call(v)),rowChecks=entries.map(([k,value])=>{if(typeof k!=='string'||(!rows&&typeof value!=='string'))throw Error('lexical-map');return rows?sealRow(value):null;});
   const refs=ks.map(k=>own(v,k)),checks=ks.map((k,i)=>k==='identityBySku'?sealMap(refs[i],true):sealSet(refs[i]));
   return ()=>{if(!plain(v,Map.prototype)||!exactKeys(v,ks)||!ks.every((k,i)=>own(v,k)===refs[i]&&checks[i]()))return false;
    const now=Array.from(Map.prototype.entries.call(v));return now.length===entries.length&&now.every(([k,x],i)=>k===entries[i][0]&&x===entries[i][1]&&(!rowChecks[i]||rowChecks[i]()));};
  };
  const start=read(),{profile,defaults,current,catalogue,reviewed,edition,reviewedAuthoritative}=start;
  if(typeof profile!=='string'||typeof defaults!=='string'||typeof current!=='string'||typeof edition!=='string'||typeof reviewedAuthoritative!=='boolean')return null;
  const catalogueCurrent=sealMap(catalogue),reviewedCurrent=sealMap(reviewed);
  // The catalogue's private verified record map is populated synchronously
  // at creation; nevertheless compare the actual admitted record identities.
  const admitted=Array.from(verifiedCatalogReadingRecords(catalogue));
  let valid=true;return ()=>{if(!valid)return false;try{
   const exact=now=>now.profile===profile&&now.defaults===defaults&&now.current===current&&now.edition===edition&&now.reviewedAuthoritative===reviewedAuthoritative&&now.catalogue===catalogue&&now.reviewed===reviewed&&catalogueCurrent()&&reviewedCurrent();
   if(!exact(read()))return valid=false;
   const records=Array.from(verifiedCatalogReadingRecords(catalogue));
   if(records.length!==admitted.length||!records.every(([k,v],i)=>k===admitted[i][0]&&v===admitted[i][1]))return valid=false;
   return valid=exact(read());
  }catch{return valid=false;}};
 }catch{return null;}
}

// Seal the actual resolved Map, not a caller-defined iterator and not the
// same-size shape of a newly resolved Map. A special app-owned symbol is
// permitted only for its exact resolver record; unknown properties fail.
export function captureScopedLexicalResultCurrent(terms){
 try{
  const own=(v,k)=>{const d=Object.getOwnPropertyDescriptor(v,k);if(!d||!Object.hasOwn(d,'value'))throw Error('lexical-result');return d.value;};
  const keys=Reflect.ownKeys(terms),data=keys.map(k=>own(terms,k)),intrinsicSetHas=Set.prototype.has;
  if(Object.getPrototypeOf(terms)!==Map.prototype||keys.filter(k=>typeof k==='symbol').length>1||keys.some(k=>typeof k!=='symbol'&&!['userKeys','canonicalConsumableKeys'].includes(k)))return null;
  const entries=Array.from(Map.prototype.entries.call(terms));if(entries.some(([k,v])=>typeof k!=='string'||typeof v!=='string'))return null;
  const setSeal=v=>{
   if(Object.getPrototypeOf(v)!==Set.prototype||Reflect.ownKeys(v).length)throw Error('lexical-result-set');
   const values=Array.from(Set.prototype.values.call(v));if(values.some(k=>typeof k!=='string'))throw Error('lexical-result-set');
   return ()=>{if(Object.getPrototypeOf(v)!==Set.prototype||Reflect.ownKeys(v).length)return false;const now=Array.from(Set.prototype.values.call(v));return now.length===values.length&&now.every((k,i)=>k===values[i]&&intrinsicSetHas.call(v,k));};
  };
  const seals=keys.map((k,i)=>{
   const v=data[i];
   if(typeof k!=='symbol')return setSeal(v);
   if(Object.getPrototypeOf(v)!==Object.prototype||Reflect.ownKeys(v).length!==3||own(v,'terms')!==terms)throw Error('lexical-result-record');
   const conflicts=own(v,'conflicts'),users=own(v,'userKeys'),sealConflicts=setSeal(conflicts),sealUsers=setSeal(users);
   if(users!==own(terms,'userKeys'))throw Error('lexical-result-record');
   return ()=>Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===3&&own(v,'terms')===terms&&own(v,'conflicts')===conflicts&&own(v,'userKeys')===users&&sealConflicts()&&sealUsers();
  });
  let valid=true;return ()=>{if(!valid)return false;try{
   const now=Reflect.ownKeys(terms);if(Object.getPrototypeOf(terms)!==Map.prototype||now.length!==keys.length||!now.every((k,i)=>k===keys[i]&&own(terms,k)===data[i]&&seals[i]()))return valid=false;
   const rows=Array.from(Map.prototype.entries.call(terms));return valid=rows.length===entries.length&&rows.every(([k,v],i)=>k===entries[i][0]&&v===entries[i][1]);
  }catch{return valid=false;}};
 }catch{return null;}
}
