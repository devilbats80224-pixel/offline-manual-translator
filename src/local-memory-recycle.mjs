import {exactSourceSHA256} from './bounded-source-sha.mjs';
// Only local editable deltas and validated local records may be recycled.
// Existing original-file/contextual approval bindings travel unchanged within
// the same durable revision. An external backup is not a source of approval.
import {readOnlineDraftMemory,serializeOnlineDraftMemory} from './online-draft-memory.mjs';
import {customGlossaryRows,updateGlossaryText} from './manual-glossary-editor.mjs';
import {readCorrections,serializeCorrections,correctionSourceSlotKey} from './translation-memory.mjs';
import {hasOnlyBundledVerifiedContextualMemory} from './verified-contextual-backfill.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from './automatic-translation-memory.mjs';
const presets=new Set(['auto','fab','litho']);
const uid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u;
const invalid=message=>new DOMException(message,'InvalidStateError');
const text=value=>typeof value==='string'&&value.length>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const correctionSlot=x=>JSON.stringify([x.scope,Boolean(x.association),x.association?.page,correctionSourceSlotKey(x),x.association?.role==='rotated-raster'?['rotated-raster',x.association.box]:null]);
const normalizedCorrection=x=>readCorrections(serializeCorrections([x]),{contextual:'trusted-local'})[0];
const normalizedAutomatic=x=>readAutomaticMemory(serializeAutomaticMemory([x]))[0];
// Permanent deletion retains only a digest of the existing normalized scoped
// slot, not its original text or translation. A different equipment/page is
// a different slot even when the visible text matches.
export async function correctionSlotDigest(record){
 const row=normalizedCorrection(record);if(!row)throw invalid('核對譯句格式不符。');
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(correctionSlot(row)));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
export const customGlossarySlotDigest=source=>exactSourceSHA256(JSON.stringify(['custom-glossary-source-v1',source.trim().toLowerCase()]));
const slotHash=/^[a-f0-9]{64}$/u;
export function validateCorrectionTombstones(raw){
 if(raw===undefined)return [];
 if(!Array.isArray(raw)||!raw.every(x=>typeof x==='string'&&slotHash.test(x))||new Set(raw).size!==raw.length)throw invalid('永久刪除記錄容量或格式不符。');
 return [...raw];
}
export async function filterCorrectionImport(records,state){
 const purgedKeys=new Set(validateCorrectionTombstones(state?.correctionTombstones)),recycledSlots=new Set(validateLocalMemoryRecycle(state?.recycle).filter(x=>x.kind==='correction').map(x=>correctionSlot(x.value)));
 if(!purgedKeys.size&&!recycledSlots.size)return {rows:records,purged:0,recycled:0};
 const rows=[];let purged=0,recycled=0;
 for(const record of records){
  const normalized=normalizedCorrection(record);if(!normalized)throw invalid('核對譯句格式不符。');
  if(purgedKeys.has(await correctionSlotDigest(normalized))){purged++;continue;}
  if(recycledSlots.has(correctionSlot(normalized))){recycled++;continue;}
  rows.push(record);
 }
 return {rows,purged,recycled};
}

const unpackCorrections=raw=>raw?readCorrections(raw,{contextual:'trusted-local'}):[];
// Ordinary whole-array saves may retain an already active, explicitly approved
// record. A stale array/transport may not revive a deleted or recycled slot;
// only the exact newly reviewed ordinary sentence from the live editor is an
// explicit new approval (bound approvals still require their own import path).
export async function guardCorrectionPatch(raw,state,approvedCorrection){
 const records=unpackCorrections(raw),active=unpackCorrections(state.data?.corrections);
 const approved=approvedCorrection?normalizedCorrection(approvedCorrection):null;
 const kept=await filterCorrectionImport(records,state),allowed=new Set(kept.rows);
 for(const record of records){
  if(allowed.has(record)||active.some(x=>same(x,record)))continue;
  if(approved&&!approved.association&&same(approved,record))continue;
  throw invalid('永久刪除或回收中的譯句不得由舊資料復活。');
 }
}

const unpackDrafts=raw=>raw?readOnlineDraftMemory(raw):[];
const normalizedLocalDraft=x=>{const row=readOnlineDraftMemory(serializeOnlineDraftMemory([x]))[0];return row?.kind==='local-observed-v1'&&row.status==='draft'?row:null;};
const localDraftFence=x=>({kind:x.kind,key:x.key,context:x.context,scope:x.scope,profile:x.profile,area:x.area,sourceOnly:true,status:'removed'});
export function guardLocalDraftPatch(raw,state){
 const next=unpackDrafts(raw),previous=unpackDrafts(state.data?.drafts);
 for(const fence of previous.filter(x=>x.kind==='local-observed-v1'&&x.status==='removed')){
  if(!next.some(x=>same(x,fence)))throw invalid('已移除的本機譯文草稿不得由舊資料復活。');
 }
}
const unpackAutomatic=raw=>raw?readAutomaticMemory(raw):[];
const automaticFence=row=>({key:row.key,blocked:true});
export const isRemovableLocalAutomatic=row=>!!row&&!row.blocked&&typeof row.translation==='string'&&!hasOnlyBundledVerifiedContextualMemory([row]);
export const fenceRemovableAutomaticRows=rows=>rows.map(x=>isRemovableLocalAutomatic(x)?automaticFence(x):x);
export function guardAutomaticPatch(raw,state){
 const next=new Map(unpackAutomatic(raw).map(r=>[r.key,r]));
 for(const row of unpackAutomatic(state.data?.automatic))if(row.blocked&&!next.get(row.key)?.blocked)throw invalid('已撤銷或衝突的本機自動詞句不得由舊資料復活。');
}
function checked(row){
 if(!row||!uid.test(row.id??'')||!Number.isSafeInteger(row.deletedAt)||row.deletedAt<0)throw invalid('回收紀錄格式不符。');
 let value;
 if(row.kind==='custom'){
  const x=row.value;if(!presets.has(x?.preset)||!text(x.source)||!text(x.target)||/[=\r\n]/u.test(x.source)||/[\r\n]/u.test(x.target))throw invalid('自訂詞回收格式不符。');
  value={preset:x.preset,source:x.source,target:x.target};
 }else if(row.kind==='correction'){
  value=normalizedCorrection(row.value);if(!value)throw invalid('核對譯句格式不符。');
 }else if(row.kind==='automatic'){
  value=normalizedAutomatic(row.value);if(!value||value.blocked)throw invalid('未核對的自動詞句不得加入回收。');
 }else if(row.kind==='local-draft'){
  value=normalizedLocalDraft(row.value);if(!value)throw invalid('本機觀察譯文草稿格式不符。');
 }else throw invalid('回收區僅接受本機譯詞、核對譯句或本機草稿。');
 return {id:row.id,deletedAt:row.deletedAt,kind:row.kind,value};
}
export function validateLocalMemoryRecycle(raw){
 if(raw===undefined)return [];
 if(!Array.isArray(raw))throw invalid('回收區容量或格式不符。');
 const rows=raw.map(checked);if(new Set(rows.map(x=>x.id)).size!==rows.length)throw invalid('回收區包含重複紀錄；尚未刪除原資料。');return rows;
}
function append(rows,kind,value,{uuid,now}){return validateLocalMemoryRecycle([...rows,{id:uuid(),deletedAt:now(),kind,value}]);}
function selected(rows,id,deletedAt){const row=rows.find(x=>x.id===id&&x.deletedAt===deletedAt);if(!row)throw invalid('回收紀錄已變更。');return row;}
function glossary(data,{parse,baseline,preset}){
 if(data.glossary){const x=JSON.parse(data.glossary);if(!presets.has(x?.preset)||typeof x.terms!=='string')throw invalid('無法核對原自訂詞庫。');return x;}
 return {preset,terms:baseline(preset)};
}
const defaults={uuid:()=>crypto.randomUUID(),now:Date.now};
/** Transform in one durable CAS; never mutate inputs or perform storage I/O. */
export function changeLocalMemoryRecycle(state,action,{parse,baseline,preset='auto',uuid=defaults.uuid,now=defaults.now}={}){
 const data={...state.data},recycle=validateLocalMemoryRecycle(state.recycle),clock={uuid,now};
 let next=recycle,correctionTombstones=validateCorrectionTombstones(state.correctionTombstones),draftsCleared=state.draftsCleared===true,customTombstones=validateCorrectionTombstones(state.customTombstones);
 if(action.type==='move-custom'){
  const g=glossary(data,{parse,baseline,preset});
  const row=customGlossaryRows(g.terms,baseline(g.preset),parse).find(x=>x.source===action.source&&x.target===action.target);
  if(g.preset!==preset||!row)throw invalid('內建詞、未儲存或不同用語範圍的譯法不能回收。');
  const terms=updateGlossaryText({raw:g.terms,baseline:baseline(g.preset),parse,action:'delete',source:row.source,target:row.target});
  data.glossary=JSON.stringify({preset:g.preset,terms});next=append(recycle,'custom',{preset:g.preset,source:row.source,target:row.target},clock);
 }else if(action.type==='move-correction'){
  const records=unpackCorrections(data.corrections),value=normalizedCorrection(action.record),row=records.find(x=>same(x,value));if(!row)throw invalid('核對譯句已變更。');
  data.corrections=serializeCorrections(records.filter(x=>!same(x,row)));next=append(recycle,'correction',row,clock);
 }else if(action.type==='move-local-draft'){
  const records=unpackDrafts(data.drafts),value=normalizedLocalDraft(action.record),row=records.find(x=>same(x,value));if(!row)throw invalid('本機譯文草稿已變更。');
  data.drafts=serializeOnlineDraftMemory(records.map(x=>x===row?localDraftFence(row):x));next=append(recycle,'local-draft',row,clock);
 }else if(action.type==='move-automatic'){
  const records=unpackAutomatic(data.automatic),value=normalizedAutomatic(action.record),row=records.find(x=>same(x,value));
  if(!row||!isRemovableLocalAutomatic(row))throw invalid('內建共用核對句庫或已變更紀錄不能回收。');
  data.automatic=serializeAutomaticMemory(records.map(x=>x===row?automaticFence(row):x));next=append(recycle,'automatic',row,clock);
 }else if(action.type==='delete-online-cache'){
  const records=unpackDrafts(data.drafts),row=records.find(x=>x.provider==='MyMemory'&&same(x,action.record));
  if(!row)throw invalid('這筆補譯暫存已變更。');
  data.drafts=serializeOnlineDraftMemory(records.filter(x=>x!==row));
 }else if(action.type==='move-all'){
  const g=glossary(data,{parse,baseline,preset}),custom=customGlossaryRows(g.terms,baseline(g.preset),parse),records=unpackCorrections(data.corrections),auto=unpackAutomatic(data.automatic);
  // Blocked automatic rows are safety fences, not confirmed translations.
  const local=unpackDrafts(data.drafts).filter(x=>x.kind==='local-observed-v1');
  const all=[...local.filter(x=>x.status==='draft').map(value=>({kind:'local-draft',value})),...custom.map(x=>({kind:'custom',value:{preset:g.preset,source:x.source,target:x.target}})),...records.map(value=>({kind:'correction',value})),...auto.filter(isRemovableLocalAutomatic).map(value=>({kind:'automatic',value}))];
  next=validateLocalMemoryRecycle([...recycle,...all.map(x=>({...x,id:uuid(),deletedAt:now()}))]);
  data.glossary=JSON.stringify({preset,terms:baseline(preset)});data.corrections='';data.automatic=auto.length?serializeAutomaticMemory(fenceRemovableAutomaticRows(auto)):'';
  // Unreviewed online drafts are disposable, not verified corrections.
  if(Object.hasOwn(data,'drafts'))data.drafts=local.length?serializeOnlineDraftMemory(local.map(localDraftFence)):'';draftsCleared=true;
 }else if(action.type==='restore'||action.type==='purge'){
  const row=selected(recycle,action.id,action.deletedAt);
  if(action.type==='purge'){
   if(action.confirmed!==true)throw invalid('尚未確認永久刪除。');
   if(row.kind==='custom')customTombstones=validateCorrectionTombstones([...new Set([...customTombstones,customGlossarySlotDigest(row.value.source)])]);
   if(row.kind==='correction'){
    // The digest was computed on the exact read-back recycle row before the
    // synchronous IndexedDB CAS. Recheck the selected full record here.
    if(!slotHash.test(action.slotDigest??'')||!same(row.value,action.slotRecord))throw invalid('永久刪除譯句身分不符。');
    correctionTombstones=validateCorrectionTombstones([...new Set([...correctionTombstones,action.slotDigest])]);
   }
  }
  else if(row.kind==='custom'){
   const g=glossary(data,{parse,baseline,preset});
   if(g.preset!==preset||g.preset!==row.value.preset)throw invalid('請切回原用語範圍再還原。');
   const {source,target}=row.value,current=parse(g.terms),base=parse(baseline(g.preset));
   if(current.has(source)&&current.get(source)!==base.get(source)&&current.get(source)!==target)throw invalid('現有自訂詞已有不同譯法，原回收紀錄保留。');
   if(current.get(source)!==target)data.glossary=JSON.stringify({preset:g.preset,terms:updateGlossaryText({raw:g.terms,baseline:baseline(g.preset),parse,action:'add',source,target})});
  }else if(row.kind==='correction'){
   const records=unpackCorrections(data.corrections),existing=records.find(x=>correctionSlot(x)===correctionSlot(row.value));
   if(existing&&!same(existing,row.value))throw invalid('相同情境已有不同核對譯句，原回收紀錄保留。');
   if(!existing){const raw=serializeCorrections([...records,row.value]);const valid=unpackCorrections(raw);if(!valid.some(x=>same(x,row.value)))throw invalid('核對譯句還原不符。');data.corrections=raw;}
  }else if(row.kind==='local-draft'){
   const records=unpackDrafts(data.drafts),existing=records.find(x=>x.key===row.value.key);
   if(!existing||!same(existing,localDraftFence(row.value)))throw invalid('本機譯文草稿已變更，原回收紀錄保留。');
   data.drafts=serializeOnlineDraftMemory(readOnlineDraftMemory(serializeOnlineDraftMemory(records.map(x=>x===existing?row.value:x))));
  }else{
   const records=unpackAutomatic(data.automatic),existing=records.find(x=>x.key===row.value.key);
   if(existing&&!same(existing,row.value)&&!same(existing,automaticFence(row.value)))throw invalid('現有核對狀態有衝突，原回收紀錄保留。');
   if(!existing||same(existing,automaticFence(row.value))){const raw=serializeAutomaticMemory(existing?records.map(x=>x===existing?row.value:x):[...records,row.value]);if(!unpackAutomatic(raw).some(x=>same(x,row.value)))throw invalid('自動核對詞句容量已滿。');data.automatic=raw;}
  }
  next=recycle.filter(x=>x.id!==row.id);
 }else throw invalid('回收區操作不符。');
 return {data,recycle:next,correctionTombstones,...(customTombstones.length?{customTombstones}:{}),...(draftsCleared?{draftsCleared:true}:{})};
}
