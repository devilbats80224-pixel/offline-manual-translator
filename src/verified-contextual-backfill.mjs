// Immutable prior independently verified public-manual context pairs. Only
// exact Chinese and hash provenance. A stored seed never bypasses the fresh
// current source/context/term/QA reproof in verified-contextual-memory.
import pack from './verified-contextual-backfill.json' with {type:'json'};
import {bundledReviewedPairSourcePins} from './reviewed-pair-bundled.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
import {hasCurrentApprovedAssociationBinding} from './reviewed-accepted-page-associations.mjs';
import {readAutomaticMemory,serializeAutomaticMemory,retireBundledHistoricalAutomaticRows} from './automatic-translation-memory.mjs';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const keyOf=r=>JSON.stringify([r.edition,r.page,r.ordinal,r.sourceSHA,r.targetSHA,r.contextSHA,r.reviewEvidenceSHA]);
const allowedState=new Set(['verified-relation','context-verified-relation','approved-complete','page-local-context-verified']);
const fields=['key','translation','edition','page','ordinal','sourceSHA','targetSHA','contextSHA','reviewEvidenceSHA'];
let verified=null,verifiedKeyTargets=null;const emptyPage=Object.freeze([]);
// Pure index construction; only the local production wrapper below supplies
// the immutable bundled pack and canonical source authority. No caller can
// install a supplied test index or substitute it for the live registry.
export function buildVerifiedContextualBackfillIndex(pack,pins,approvedBinding){
 if(pack?.schema!=='approved-contextual-backfill-v1'||!Array.isArray(pack.rows)||!Array.isArray(pins)||typeof approvedBinding!=='function')return null;
 const source=new Map(pins.filter(r=>r.role==='complete-native-prose'&&allowedState.has(r.state)).map(r=>[keyOf(r),r]));
 const keys=new Set(),rows=[],pages=new Map();
 for(const r of pack.rows){
  if(Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k))||![r.key,r.edition,r.sourceSHA,r.targetSHA,r.contextSHA,r.reviewEvidenceSHA].every(hex)||keys.has(r.key)||
    !Number.isSafeInteger(r.page)||r.page<1||!Number.isSafeInteger(r.ordinal)||r.ordinal<0||typeof r.translation!=='string'||!/[\p{Script=Han}]/u.test(r.translation)||exactSourceSHA256(r.translation)!==r.targetSHA||!source.has(keyOf(r)))return null;
  const prior=source.get(keyOf(r));if(prior.target!==null&&prior.target!==r.translation)return null;
  if(!approvedBinding({edition:r.edition,page:r.page,kind:'body',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}))continue;
  keys.add(r.key);const row=Object.freeze({key:r.key,translation:r.translation});rows.push(row);
  const k=r.edition+':'+r.page,list=pages.get(k)??[];
  list.push(Object.freeze({ordinal:r.ordinal,row}));pages.set(k,list);
 }
 const pageRows=new Map([...pages].map(([key,list])=>[key,Object.freeze(list.slice())]));
 return Object.freeze({rows:Object.freeze(rows),page(edition,page){
  return hex(edition)&&Number.isSafeInteger(page)&&page>0?pageRows.get(edition+':'+page)??emptyPage:emptyPage;
 }});
}
function verifiedIndex(){return verified??=buildVerifiedContextualBackfillIndex(pack,bundledReviewedPairSourcePins(),hasCurrentApprovedAssociationBinding);}
const verifiedRows=()=>verifiedIndex()?.rows??null;
// Immutable application input; this does not initialize, read or write a
// browser ledger. The consumer must independently reprove every live owner.
export function readBundledVerifiedContextualBackfillPage(edition,page){
 return verifiedIndex()?.page(edition,page)??emptyPage;
}
// Equality of the current ledger to a subset of independently verified
// immutable seed entries is not evidence of a user-specific override.
// Changed targets, conflict tombstones and any unknown key stay separate.
export function hasOnlyBundledVerifiedContextualMemory(rows){
 if(!Array.isArray(rows))return false;
 if(!rows.length)return true;
 const bundled=verifiedRows();if(!bundled)return false;
 const known=verifiedKeyTargets??=new Map(bundled.map(r=>[r.key,r.translation]));
 return rows.every(r=>r&&Object.keys(r).length===2&&typeof r.translation==='string'&&known.get(r.key)===r.translation);
}
// Existing local precedence, caps and explicit clear remain intact. An
// existing different/blocked key is held, never overwritten by a seed.
export function appendVerifiedContextualBackfill(rows){
 const admitted=verifiedRows();if(!admitted||!Array.isArray(rows))return null;
 const serialized=serializeAutomaticMemory(rows);if(JSON.stringify(readAutomaticMemory(serialized,{auditHistoricalShape:true}))!==JSON.stringify(rows))return null;
 const cleaned=retireBundledHistoricalAutomaticRows(rows),seen=new Map(cleaned.rows.map(r=>[r.key,r])),next=cleaned.rows.slice();
 const report={schema:'contextual-backfill-v1',eligible:admitted.length,retired:cleaned.retired,inserted:0,alreadyBound:0,conflictHeld:0,capacityHeld:0,durableReadback:false,changed:false};
 for(const r of admitted){
  const old=seen.get(r.key);if(old){if(!old.blocked&&old.translation===r.translation)report.alreadyBound++;else report.conflictHeld++;continue;}
  next.push(r);seen.set(r.key,r);report.inserted++;
 }
 return {rows:report.inserted?next:cleaned.rows,report:Object.freeze(report)};
}
export async function installVerifiedContextualBackfill(store,record,{allowed}={}){
 try{
  if(record?.cleared!==false||typeof allowed!=='function'||!allowed())return null;
  const data=record.data,prior=data?.automatic??'',corrections=data?.corrections??'',glossary=data?.glossary??'';
  if(typeof prior!=='string'||typeof corrections!=='string'||typeof glossary!=='string')return null;
  const existing=prior?readAutomaticMemory(prior,{auditHistoricalShape:true}):[];if(prior&&serializeAutomaticMemory(existing)!==prior)return null;
  const merged=appendVerifiedContextualBackfill(existing);if(!merged||!allowed())return null;
  if(!merged.report.inserted&&!merged.report.retired)return {record,report:Object.freeze({...merged.report,durableReadback:true})};
  const exact=serializeAutomaticMemory(merged.rows),current=()=>allowed()&&record.cleared===false&&record.data===data&&(data.automatic??'')===prior&&(data.corrections??'')===corrections&&(data.glossary??'')===glossary;
  if(!current())return null;
  const next=await store.save({automatic:exact},{allowed:current,expected:{automatic:prior,corrections,glossary}});
  if(!current()||next?.data?.automatic!==exact||next.data.corrections!==corrections||next.data.glossary!==glossary||next.cleared!==false)return null;
  return {record:next,report:Object.freeze({...merged.report,durableReadback:true,changed:true})};
 }catch{return null;}
}
