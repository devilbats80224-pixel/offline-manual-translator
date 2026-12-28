// A prior reviewed complete target may keep the original printed ordering of a
// consumable SKU, brand and grade. A different resolved display string is not
// by itself a semantic disagreement. This proof requires a direct printed
// full-SKU product identity in the *same* selected source, exact actual
// current resolved role, exact unique target slot, and no user override.
import {deriveConsumableTerms} from './document-consumables.mjs';
import {captureScopedLexicalResultCurrent} from './scoped-lexical-resolution.mjs';
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const occurrences=(s,k)=>[...s.matchAll(new RegExp('(?<![A-Za-z0-9-])'+escape(k)+'(?![A-Za-z0-9-])','giu'))];
function exactConsumableSlot(source,target,key,role,value){
 if(role?.display!==value||typeof role.family!=='string'||!role.family)return false;
 const display=value.match(/^(.+)（([^（）]+)）（([^（）]+)）$/u);if(!display)return false;
 const [,label,brand,sku]=display;if(sku.toLowerCase()!==key)return false;
 const left=occurrences(source,sku),right=occurrences(target,sku);
 if(left.length!==1||right.length!==1||left[0][0]!==sku||right[0][0]!==sku)return false;
 const labels=[label],grade=role.grit;
 if(typeof grade==='string'&&/^[0-9]{1,4}$/u.test(grade)&&label.startsWith(grade+' 號'))
  labels.push(grade+' Grit '+label.slice(grade.length+2));
 // For the independently identified UltraSOLV Sponge role, Sponge is
 // the translated generic noun, not part of the protected trademark.
 // Keep the exact printed trademark and the full current Chinese sponge
 // reading; do not accept a different or incomplete consumable family.
 const brands=[brand],trademark=role.family==='ultrasolv sponge'&&brand.match(/^(UltraSOLV[®™]?) Sponge$/u)?.[1];
 if(trademark)brands.push(trademark);
 const variants=labels.flatMap(zh=>brands.flatMap(b=>[sku+' '+b+' '+zh,sku+' '+zh+'（'+b+'）',zh+'（'+b+'）（'+sku+'）']));
 // The selected target occurrence must be inside exactly one complete
 // independently known slot, not an unrelated brand/role elsewhere.
 return variants.some(t=>{const at=target.indexOf(t);return at>=0&&target.indexOf(t,at+1)<0&&right[0].index>=at&&right[0].index+sku.length<=at+t.length;});
}
export function capturePriorSeedDirectConsumableGlossary(source,target,terms,profile){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!source.trim()||!target.trim()||!['fab','litho'].includes(profile))return null;
  const users=Object.getOwnPropertyDescriptor(terms??{},'userKeys'),canonical=Object.getOwnPropertyDescriptor(terms??{},'canonicalConsumableKeys');
  if(!users||!canonical||!Object.hasOwn(users,'value')||!Object.hasOwn(canonical,'value')||Object.getPrototypeOf(users.value)!==Set.prototype||Object.getPrototypeOf(canonical.value)!==Set.prototype)return null;
  const seal=captureScopedLexicalResultCurrent(terms);if(!seal||!seal())return null;
  const normalized=source.toLowerCase(),relevant=k=>typeof k!=='string'||!k.trim()||normalized.includes(k.toLowerCase());
  if([...Set.prototype.values.call(users.value)].some(relevant))return null;
  const baseline=parseGlossary(defaultTerms(profile)),local=deriveConsumableTerms([{units:[{text:source}]}]);
  if(local.conflicts.size)return null;
  const all=new Set([...Map.prototype.keys.call(baseline),...Map.prototype.keys.call(terms)]);let changed=0;
  for(const k of all){if(typeof k!=='string'||!k.trim())return null;if(!relevant(k)||Map.prototype.get.call(terms,k)===Map.prototype.get.call(baseline,k))continue;
   const value=Map.prototype.get.call(terms,k),role=local.identityBySku.get(k);if(typeof value!=='string'||local.get(k)!==value||!exactConsumableSlot(source,target,k,role,value))return null;changed++;
  }
  return changed>0&&seal()?seal:null;
 }catch{return null;}
}
