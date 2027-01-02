import {exactSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForDocument,captureNativeOwnedOrdinaryLineMemberships,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {localNativeActionIdentity,localNativeActionKey,createLocalNativeActionSnapshot} from './local-native-action-format.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function termIdentity(terms,source){
 if(!(terms instanceof Map))return null;
 const lower=source.toLowerCase(),relevant=k=>typeof k==='string'&&lower.includes(k.toLowerCase());
 if([...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant))return null;
 return sha(JSON.stringify([...terms].filter(([k])=>relevant(k)).sort((a,b)=>a[0].localeCompare(b[0]))));
}
export function captureLocalNativeActionOwner({doc,page,ordinals,source,profile,terms}){
 try{
  const section=doc?.sections?.[page-1],units=section?.units,role=ordinals?.length===1?'body':'body-group';
  if(typeof doc?.renderComparison!=='function'||doc.scannedPages?.includes(page)||!section||!Array.isArray(ordinals)||!ordinals.length||ordinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||k&&i!==ordinals[k-1]+1||units?.[i]?.text!==units?.[i]?.orig)||ordinals.map(i=>units[i].orig).join(' ')!==source||typeof source!=='string'||source.includes('\ufffd'))return null;
  const termsSHA=termIdentity(terms,source),census=nativeItemOwnershipForDocument(doc,page),memberships=captureNativeOwnedOrdinaryLineMemberships(doc,page,ordinals);
  if(!termsSHA||!census||!memberships)return null;
  const owners=ordinals.map(i=>readNativeOwnedMultilineLineIndicesAndOwner(memberships.get(i),{doc,page,ordinal:i})?.owner);
  if(owners.some((r,i)=>!r||!same(r,census.rows[ordinals[i]])||r.sourceSHA!==sha(units[ordinals[i]].orig)))return null;
  const raw=owners.flatMap(o=>o.indices);if(!raw.length||new Set(raw).size!==raw.length||raw.some((i,k)=>k&&i<=raw[k-1])||census.rows.some((o,i)=>!ordinals.includes(i)&&o?.indices?.some(n=>raw.includes(n))))return null;
  // A live membership proves the exact full raw font alias, but PDF.js
  // prefixes that alias with a new extraction/document session identifier
  // each time the identical PDF is opened. Persist only the independently
  // verified source anchor (includes ordered raw member indices, exact
  // line contents and geometry, never the ephemeral font alias).
  const anchors=ordinals.map(i=>memberships.get(i).anchorSHA);
  const owner=localNativeActionIdentity({schema:'local-native-approved-owner-v1',edition:doc.fileDigest,page,profile,role,ordinals,sourceSHA:sha(source),ownerSHA:sha(JSON.stringify(['native-local-stable-source-owner-v1',anchors])),termsSHA});
  return owner&&memberships.size===ordinals.length&&[...memberships.values()].every(m=>m.current())?owner:null;
 }catch{return null;}
}
// Provider is the existing read-back canonical store, not a second database.
// No inference is started or model assets loaded merely to publish approval.
let provider=()=>({automatic:[],corrections:[]}),last=null;
export function configureLocalNativeActionInventory(read){if(typeof read!=='function')throw Error('local native action provider');provider=read;last=null;}
export function captureLocalNativeActionInventory(){
 const a=provider()??{},automatic=a.automatic??[],corrections=a.corrections??[];
 if(last?.automatic===automatic&&last?.corrections===corrections)return last.value;
 const value=createLocalNativeActionSnapshot(automatic,corrections);last={automatic,corrections,value};return value;
}
export function currentLocalNativeActionInventory(snapshot){return snapshot?.revision===captureLocalNativeActionInventory().revision;}
export function captureLocalNativeRequestScope(source,provenance,inventory){
 const c=provenance?.context,doc=c?.nativeDocumentRef,page=c?.sourcePage,section=c?.nativeSectionRef,a=provenance?.source;
 if(!section||doc?.sections?.[page-1]!==section||c.nativePageUnits!==section.units||doc.fileDigest!==c.documentDigest||!(a?.orig===source&&a?.text===source||a?.source===source&&Array.isArray(a.members))||!['body','body-group','body-conflict'].includes(provenance.area)||!(c.nativeActiveTerms instanceof Map))return null;
 const sourceSHA=sha(source),exactUnit=section.units.indexOf(a),candidate=inventory.rows.filter(r=>r.owner.edition===doc.fileDigest&&r.owner.page===page&&r.owner.sourceSHA===sourceSHA&&(exactUnit>=0?r.owner.role==='body'&&r.owner.ordinals[0]===exactUnit:r.owner.role==='body-group'&&(!Array.isArray(a.members)||same(a.members.map(m=>[m.page,m.ordinal]),r.owner.ordinals.map(i=>[page,i])))));
 const verified=candidate.filter(r=>{const o=captureLocalNativeActionOwner({doc,page,ordinals:r.owner.ordinals,source,profile:r.owner.profile,terms:c.nativeActiveTerms});return o&&localNativeActionKey(o)===localNativeActionKey(r.owner);});
 return verified.length===1?{schema:'local-native-approved-request-v1',revision:inventory.revision,owner:verified[0].owner}:candidate.length?{schema:'local-native-approved-request-v1',revision:inventory.revision,state:'held'}:null;
}
