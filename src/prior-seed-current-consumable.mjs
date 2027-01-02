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
 if(typeof grade==='string'&&/^[0-9]{1,4}$/u.test(grade)&&label.startsWith(grade+' Grit '))
  labels.push(grade+' 號'+label.slice(grade.length+6));
 // For the independently identified UltraSOLV Sponge role, Sponge is
 // the translated generic noun, not part of the protected trademark.
 // Keep the exact printed trademark and the full current Chinese sponge
 // reading; do not accept a different or incomplete consumable family.
 const brands=[brand],trademark=role.family==='ultrasolv sponge'?brand.match(/^(UltraSOLV[®™]?) Sponge$/u)?.[1]:role.family==='diamond scrubbelt'&&label.endsWith('鑽石研磨帶')?brand.match(/^Diamond (ScrubBELT[®™]?)$/u)?.[1]:null;
 if(trademark)brands.push(trademark);
 const variants=labels.flatMap(zh=>brands.flatMap(b=>[sku+' '+b+' '+zh,sku+' '+zh+'（'+b+'）',zh+'（'+b+'）（'+sku+'）']));
 // The selected target occurrence must be inside exactly one complete
 // independently known slot, not an unrelated brand/role elsewhere.
 return variants.some(t=>{const at=target.indexOf(t);return at>=0&&target.indexOf(t,at+1)<0&&right[0].index>=at&&right[0].index+sku.length<=at+t.length;});
}
// Preserve the exact printed occurrence of the same independently derived
// family and SKU when a different page prints the plural or trademark mark.
function localPrintedConsumableDisplay(source,key,role,local,current){
 if(local===current)return local;
 if(typeof local!=='string'||typeof current!=='string'||role?.display!==local)return null;
 const parse=v=>v.match(/^(.+)（([^（）]+)）（([^（）]+)）$/u);
 const a=parse(local),b=parse(current);
 if(!a||!b||a[1]!==b[1]||a[3]!==b[3]||a[3].toLowerCase()!==key)return null;
 const shape=role.family==='miraswab'?/^(MiraSWABS?[®™]?)$/u:role.family==='scrubwright pen'?/^(ScrubWRIGHT[®™]?) Pen$/u:role.family==='cushionpad'?/^(CushionPAD[®™]?)$/u:role.family==='diamond scrubbelt'?/^Diamond (ScrubBELT[®™]?)$/u:null;
 const printed=shape&&a[2].match(shape)?.[1],other=shape&&b[2].match(shape)?.[1];
 if(!printed||!other)return null;
 // The same brand can also occur in another clause. Only the unique
 // printed full-SKU pair can prove the missing or different mark.
 if(role.family==='cushionpad'||role.family==='diamond scrubbelt'){
  const grade=role.grit;if(role.family==='diamond scrubbelt'&&(typeof grade!=='string'||!/^[0-9]{1,4}$/u.test(grade)))return null;
  const middle=role.family==='diamond scrubbelt'?'[\\t ]+'+grade+'[\\t ]+Diamond[\\t ]+Grit[\\t ]+':'(?:[\\t ]*:[\\t ]*|[\\t ]+)';
  const pair=new RegExp('(?<![A-Za-z0-9-])'+escape(a[3])+middle+escape(printed)+'(?![A-Za-z0-9®™-])','gu');
  return [...source.matchAll(pair)].length===1?local:null;
 }
 const found=occurrences(source,printed);
 return found.length===1&&found[0][0]===printed?local:null;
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
   const value=Map.prototype.get.call(terms,k),role=local.identityBySku.get(k);
   // A catalogue SKU prefix is not a source occurrence of that other item.
   // Only exact independently resolved product displays can qualify here.
   const sku=typeof value==='string'&&value.match(/^.+（[^（）]+）（([A-Z][A-Z0-9-]*[0-9][A-Z0-9-]*)）$/u)?.[1];
   if(sku&&sku.toLowerCase()===k&&!occurrences(source,sku).length)continue;
   const display=localPrintedConsumableDisplay(source,k,role,local.get(k),value);
   if(typeof display!=='string'||!exactConsumableSlot(source,target,k,role,display))return null;changed++;
  }
  return changed>0&&seal()?seal:null;
 }catch{return null;}
}
