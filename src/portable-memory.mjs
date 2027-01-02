import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {mergeLocalNativeActions,localNativeActionKey} from './local-native-action-format.mjs';
import {customGlossarySlotDigest} from './local-memory-recycle.mjs';
import {readOnlineDraftMemory,serializeOnlineDraftMemory,localObservedDraftRecordCurrent} from './online-draft-memory.mjs';
import {readCorrections,serializeCorrections,mergeCorrections} from './translation-memory.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from './automatic-translation-memory.mjs';
import {appendVerifiedContextualBackfill} from './verified-contextual-backfill.mjs';
import {validateLocalMemoryRecycle,validateCorrectionTombstones,filterCorrectionImport,correctionSlotDigest} from './local-memory-recycle.mjs';
import {reconfirmStoredContextualRows} from './private-contextual-reviewed-batch.mjs';
const invalid=()=>new DOMException('本機備份詞庫資料不符。','DataError');
const rows=raw=>raw?readCorrections(raw,{contextual:'transport-only',retainInactiveSense:true}):[];
const packed=list=>list.length?serializeCorrections(list):'';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function portableMemoryDTO(raw){
 if(!raw||raw.version!==1||!Number.isSafeInteger(raw.revision)||raw.revision<1||typeof raw.cleared!=='boolean'||raw.draftsCleared!==undefined&&raw.draftsCleared!==true||!raw.data)throw invalid();
 const {corrections='',automatic='',glossary=''}=raw.data;
 if(typeof corrections!=='string'||typeof automatic!=='string'||typeof glossary!=='string')throw invalid();
 const c=rows(corrections),a=automatic?readAutomaticMemory(automatic):[];
 if(automatic){const shape=JSON.parse(automatic);if(shape?.version!==1||!Array.isArray(shape.rows)||shape.rows.length!==readAutomaticMemory(automatic,{auditHistoricalShape:true}).length)throw invalid();}
 const drafts=raw.data.drafts===undefined?undefined:raw.data.drafts?serializeOnlineDraftMemory(readOnlineDraftMemory(raw.data.drafts)):'';
 let g='';if(glossary){const x=JSON.parse(glossary);if(!['auto','fab','litho'].includes(x?.preset)||typeof x.terms!=='string')throw invalid();parseGlossary(x.terms);g=JSON.stringify({preset:x.preset,terms:x.terms});}
 const recycle=validateLocalMemoryRecycle(raw.recycle),correctionTombstones=validateCorrectionTombstones(raw.correctionTombstones),customTombstones=validateCorrectionTombstones(raw.customTombstones);
 const recycleFences=raw.recycleFences??[];
 if(!Array.isArray(recycleFences)||!recycleFences.every(x=>typeof x?.folderId==='string'&&/^[a-f0-9-]{36}$/u.test(x.folderId)&&Number.isSafeInteger(x.floor)&&x.floor>=1&&sha(x.beforeDigest))||new Set(recycleFences.map(x=>x.folderId)).size!==recycleFences.length)throw invalid();
 return {version:1,revision:raw.revision,cleared:raw.cleared,data:{corrections:packed(c),automatic:a.length?serializeAutomaticMemory(a):'',glossary:g,...(drafts===undefined?{}:{drafts})},...(raw.draftsCleared?{draftsCleared:true}:{}),...(recycle.length?{recycle}:{}),...(correctionTombstones.length?{correctionTombstones}:{}),...(customTombstones.length?{customTombstones}:{}),...(recycleFences.length?{recycleFences:recycleFences.map(({folderId,floor,beforeDigest})=>({folderId,floor,beforeDigest}))}:{})};
}
const contextual=x=>x?.association?.version===2;
const contextRows=r=>[...rows(r.data.corrections),...(r.recycle??[]).filter(x=>x.kind==='correction').map(x=>x.value)].filter(contextual);
const approvals=new WeakMap();
async function validatePortableObservedDrafts(record){
 const active=record.data.drafts?readOnlineDraftMemory(record.data.drafts):[];
 const local=[...active.filter(x=>x.kind==='local-observed-v1'&&x.status==='draft'),...(record.recycle??[]).filter(x=>x.kind==='local-draft').map(x=>x.value)];
 for(const row of local)if(!await localObservedDraftRecordCurrent(row))throw invalid();
}
export async function authorizePortableMemory(raw,{confirm}={}){
 const record=portableMemoryDTO(raw),context=contextRows(record);await validatePortableObservedDrafts(record);
 if(!context.length)return {record,capability:null};
 if(typeof confirm!=='function')return null;
 // Validate each original binding using the existing exact contextual
 // verifier. Distinct previous approvals may deliberately share a source.
 const approved=new Map();
 for(const entry of context){
  const result=await reconfirmStoredContextualRows({entries:[entry],existing:[],confirm:()=>true});if(!result?.length)return null;
  approved.set(JSON.stringify(entry),result[0]);
 }
 if(await confirm({count:context.length,documents:new Set(context.map(x=>x.association.edition)).size})!==true)return null;
 const replace=x=>contextual(x)?approved.get(JSON.stringify(x)):x;
 record.data.corrections=packed(rows(record.data.corrections).map(replace));
 if(record.recycle)record.recycle=record.recycle.map(x=>x.kind==='correction'?{...x,value:replace(x.value)}:x);
 const final=portableMemoryDTO(record),capability=Object.freeze({});approvals.set(capability,JSON.stringify(final));return {record:final,capability};
}
export function consumePortableMemory(raw,capability){
 const record=portableMemoryDTO(raw);if(!contextRows(record).length)return record;
 const exact=approvals.get(capability);if(exact)approvals.delete(capability);
 return exact===JSON.stringify(record)?record:null;
}
// The normal first boot commits the independently verified immutable
// seed catalogue once (revision 1 -> 2). It is not a user's vocabulary,
// and must not convert a truly blank receiving device into a nonfresh
// destination. Require the complete canonical seed bytes (each exact key
// and target), the single bootstrap revision, and absence of every user
// data/deletion marker. Never infer freshness from a later history, a
// subset, changed target, conflict tombstone, or unknown automatic key.
function initializedDefaultSeedOnly(current){
 if(current?.version!==1||current.revision!==2||current.cleared!==false||current.draftsCleared||current.recycle?.length||current.correctionTombstones?.length||current.customTombstones?.length||current.recycleFences?.length||!current.data)return false;
 if(Object.keys(current).some(k=>!['version','revision','cleared','data','recycle','correctionTombstones','customTombstones','recycleFences','draftsCleared'].includes(k))||Object.entries(current.data).some(([k,v])=>k!=='automatic'&&Boolean(v)))return false;
 const seed=appendVerifiedContextualBackfill([]);
 return !!seed&&seed.rows.length>0&&seed.report.inserted===seed.report.eligible&&current.data.automatic===serializeAutomaticMemory(seed.rows);
}
// A custom glossary is an explicit local delta, not an alternate bundled
// dictionary. Normalize across the existing automatic profile workflow and
// never replace a receiver's own custom sense or revive its deletion.
function glossaryMerge(current,incoming){
 const before=current.data.glossary?JSON.parse(current.data.glossary):null,source=incoming.data.glossary?JSON.parse(incoming.data.glossary):null;
 const preset=before?.preset??'auto',base=parseGlossary(defaultTerms(preset)),own=parseGlossary(before?.terms??defaultTerms(preset));
 const sourceBase=source?parseGlossary(defaultTerms(source.preset)):null,delta=source?[...parseGlossary(source.terms)].filter(([k,v])=>sourceBase.get(k)!==v):[];
 const fences=new Set([...(current.customTombstones??[]),...(incoming.customTombstones??[]),...(current.recycle??[]).filter(r=>r.kind==='custom').map(r=>customGlossarySlotDigest(r.value.source)),...(incoming.recycle??[]).filter(r=>r.kind==='custom').map(r=>customGlossarySlotDigest(r.value.source))]);
 let added=0;for(const [k,v] of delta){
  if(fences.has(customGlossarySlotDigest(k))||own.has(k)&&own.get(k)!==base.get(k)||own.get(k)===v)continue;
  own.set(k,v);added++;
 }
 return {raw:added?JSON.stringify({preset,terms:[...own].map(([k,v])=>k+' = '+v).join('\n')}):current.data.glossary,added,skipped:delta.length-added,own,base};
}
// Native metadata is transported dormant by the durable import. A matching
// local target can retain independent owner evidence, never bless a different
// translation or turn a pending action into an active action.
function mergePendingOwners(prior,row){
 const active=new Set((prior.nativeActions??[]).map(localNativeActionKey));
 const pending=mergeLocalNativeActions(prior.pendingNativeActions??[],[...(row.pendingNativeActions??[]),...(row.nativeActions??[])]).filter(x=>!active.has(localNativeActionKey(x)));
 return pending.length>(prior.pendingNativeActions??[]).length?{...prior,pendingNativeActions:pending}:prior;
}
function automaticMerge(current,incoming){
 const read=raw=>raw?readAutomaticMemory(raw):[],own=read(current.data.automatic),other=read(incoming.data.automatic),map=new Map(own.map(r=>[r.key,r]));
 const trash=new Set((current.recycle??[]).filter(r=>r.kind==='automatic').map(r=>r.value.key));
 let added=0;
 for(const row of other){
  const prior=map.get(row.key);if(trash.has(row.key))continue;
  if(!prior){map.set(row.key,row);added++;continue;}
  if(!!prior.blocked!==!!row.blocked||!prior.blocked&&prior.translation!==row.translation)continue;
  const next=mergePendingOwners(prior,row);if(next!==prior){map.set(row.key,next);added++;}
 }
 return {raw:added?serializeAutomaticMemory([...map.values()]):current.data.automatic,added,skipped:other.length-added,map,existingKeys:new Set(own.map(r=>r.key))};
}
export async function mergePortableMemory(current,incoming,{restoreCleared=false}={}){
 await validatePortableObservedDrafts(incoming);
 if(current?.cleared){if(!restoreCleared)return {record:current,restored:0,skipped:1};return mergePortableMemory(null,incoming);}
 const fresh=!current||current.revision===1&&!current.draftsCleared&&!current.recycle?.length&&!current.correctionTombstones?.length&&!current.customTombstones?.length&&!current.recycleFences?.length&&!Object.values(current.data).some(Boolean)||initializedDefaultSeedOnly(current);
 if(fresh)return {record:incoming,restored:rows(incoming.data.corrections).length+(incoming.recycle?.length??0)+(incoming.data.automatic?1:0)+(incoming.data.glossary?1:0),skipped:0};
 const glossary=glossaryMerge(current,incoming),automatic=automaticMerge(current,incoming);
 const before=rows(current.data.corrections),purged=new Set(current.correctionTombstones??[]);
 const incomingActive=rows(incoming.data.corrections);
 const filtered=await filterCorrectionImport(incomingActive,current);
 let merged=before.slice(),mergedOwnerEvidence=0;
 for(const item of filtered.rows){try{
  const next=mergeCorrections(merged,[item]);
  if(next.length!==merged.length){merged=next;continue;}
  const at=merged.findIndex(r=>r.scope===item.scope&&r.source===item.source&&r.translation===item.translation&&JSON.stringify(r.association)===JSON.stringify(item.association));
  if(at>=0){const old=merged[at],combined=mergePendingOwners(old,item);if(combined!==old){merged[at]=combined;mergedOwnerEvidence++;}}
 }catch{/* Existing exact approval wins. */}}
 const remembered=await Promise.all(merged.map(correctionSlotDigest));
 const recycled=[...(current.recycle??[])],knownIds=new Set(recycled.map(x=>x.id)),recycledSlot=new Set(await Promise.all(recycled.filter(x=>x.kind==='correction').map(x=>correctionSlotDigest(x.value))));
 let addedRecycle=0;
 for(const row of incoming.recycle??[]){
  if(row.kind!=='correction'||knownIds.has(row.id))continue;
  const key=await correctionSlotDigest(row.value);
  if(purged.has(key)||recycledSlot.has(key)||remembered.includes(key))continue;
  recycled.push(row);knownIds.add(row.id);recycledSlot.add(key);addedRecycle++;
 }
 // Preserve incoming recycle records only for absent slots; an existing
 // current local approval/deletion remains authoritative.
 for(const row of incoming.recycle??[]){
  if(knownIds.has(row.id))continue;
  if(row.kind==='custom'){
   const {source}=row.value,key=customGlossarySlotDigest(source);
   if((current.customTombstones??[]).includes(key)||(incoming.customTombstones??[]).includes(key)||glossary.own.has(source)&&glossary.own.get(source)!==glossary.base.get(source)||recycled.some(x=>x.kind==='custom'&&customGlossarySlotDigest(x.value.source)===key))continue;
  }else if(row.kind==='automatic'){
   const entry=automatic.map.get(row.value.key);
   if(!entry?.blocked||automatic.existingKeys.has(row.value.key)||recycled.some(x=>x.kind==='automatic'&&x.value.key===row.value.key))continue;
  }else continue;
  recycled.push(row);knownIds.add(row.id);addedRecycle++;
 }
 const customTombstones=validateCorrectionTombstones([...new Set([...(current.customTombstones??[]),...(incoming.customTombstones??[])])]);
 const correctionTombstones=validateCorrectionTombstones([...new Set([...purged,...incoming.correctionTombstones??[]])]);
 // Imported folder fences are bound to the other device's revision. Only
 // fresh restoration can carry them verbatim; never overwrite live fences.
 const existingDrafts=current.data.drafts?readOnlineDraftMemory(current.data.drafts):[],incomingDrafts=incoming.data.drafts?readOnlineDraftMemory(incoming.data.drafts):[];
 const mergedDrafts=[...existingDrafts];let addedDrafts=0;
 if(!current.draftsCleared)for(const draft of incomingDrafts){
  if(mergedDrafts.some(x=>x.key===draft.key))continue;
  try{const test=[...mergedDrafts,draft];const result=readOnlineDraftMemory(serializeOnlineDraftMemory(test));if(result.length!==test.length)continue;mergedDrafts.push(draft);addedDrafts++;}catch{/* Preserve existing rows at the bounded capacity. */}
 }
 // A local draft trash entry may travel only with its exact incoming
 // text-free fence and only into a previously absent slot. A local live,
 // recycled, or permanently removed slot is authoritative on this device.
 if(!current.draftsCleared)for(const row of incoming.recycle??[]){
  if(row.kind!=='local-draft'||knownIds.has(row.id)||existingDrafts.some(x=>x.key===row.value.key)||recycled.some(x=>x.kind==='local-draft'&&x.value.key===row.value.key))continue;
  const fence=mergedDrafts.find(x=>x.kind==='local-observed-v1'&&x.status==='removed'&&x.key===row.value.key);
  if(!fence||!['context','scope','profile','area','sourceOnly'].every(k=>fence[k]===row.value[k]))continue;
  recycled.push(row);knownIds.add(row.id);addedRecycle++;
 }
 const drafts=existingDrafts.length||incomingDrafts.length?serializeOnlineDraftMemory(mergedDrafts):current.data.drafts;
 const record=portableMemoryDTO({...current,...(current.draftsCleared||incoming.draftsCleared?{draftsCleared:true}:{}),data:{...current.data,glossary:glossary.raw,automatic:automatic.raw,corrections:packed(merged),...(drafts===undefined?{}:{drafts})},recycle:recycled,correctionTombstones,customTombstones});
 return {record,restored:merged.length-before.length+mergedOwnerEvidence+addedRecycle+addedDrafts+glossary.added+automatic.added,skipped:incomingDrafts.length-addedDrafts+incomingActive.length-(merged.length-before.length)-mergedOwnerEvidence+(incoming.recycle?.length??0)-addedRecycle+glossary.skipped+automatic.skipped};
}
