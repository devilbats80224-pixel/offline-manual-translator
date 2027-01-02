import {readAutomaticMemory,serializeAutomaticMemory} from './automatic-translation-memory.mjs';
import {readCorrections,serializeCorrections} from './translation-memory.mjs';
import {mergeLocalNativeActions} from './local-native-action-format.mjs';
import {portableMemoryDTO,consumePortableMemory,mergePortableMemory} from './portable-memory.mjs';
import {consumeContextualFolderRestore} from './private-contextual-reviewed-batch.mjs';
import {validateLocalMemoryRecycle,validateCorrectionTombstones,guardCorrectionPatch,guardLocalDraftPatch,guardAutomaticPatch} from './local-memory-recycle.mjs';
export const durableMemoryName='paperflow-vetted-memory-v1';
// Opaque evidence from the actual guarded native CAS and its independent
// exact own readback. Never issued by a load, import, rebase or later read.
const ownAutomaticMemoryReadbacks=new WeakMap();
export function readOwnAutomaticMemoryReadback(token){const receipt=ownAutomaticMemoryReadbacks.get(token);return receipt??null;}

const store='memory', key='vetted', version=1;
// Imported backup retains all source/action metadata but does not mint a new
// locally verified action. Existing reproof/explicit confirmation promotes it.
function dormantNativeActions(record){
 const dormant=r=>{if(!r?.nativeActions)return r;const {nativeActions,...base}=r;return {...base,pendingNativeActions:mergeLocalNativeActions(r.pendingNativeActions??[],nativeActions)};};
 const data={...record.data};
 if(data.automatic){const rows=readAutomaticMemory(data.automatic);if(rows.some(r=>r.nativeActions))data.automatic=serializeAutomaticMemory(rows.map(dormant));}
 if(data.corrections){const rows=readCorrections(data.corrections,{contextual:'trusted-local',retainInactiveSense:true});if(rows.some(r=>r.nativeActions))data.corrections=serializeCorrections(rows.map(dormant));}
 const recycle=record.recycle?.map(r=>['automatic','correction'].includes(r.kind)?{...r,value:dormant(r.value)}:r);
 return {...record,data,...(recycle?{recycle}:{})};
}

const folderId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/u.test(x),sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
function checkedFences(raw){if(raw===undefined)return [];if(!Array.isArray(raw)||!raw.every(x=>folderId(x.folderId)&&Number.isSafeInteger(x.floor)&&x.floor>=1&&sha(x.beforeDigest))||new Set(raw.map(x=>x.folderId)).size!==raw.length)throw Error('Invalid recycle backup fence');return raw.map(({folderId,floor,beforeDigest})=>({folderId,floor,beforeDigest}));}

export function indexedMemoryIO(factory,{projectApproved}={}){
 const open=()=>new Promise((ok,no)=>{
  if(!factory){no(Error('IndexedDB unavailable'));return;}
  const probe=factory.open(durableMemoryName,version);
  let failed=false;
  const fail=error=>{failed=true;no(error??Error('IndexedDB unavailable'));};
  const timer=setTimeout(()=>fail(new DOMException('Timed out opening the local vetted memory.','TimeoutError')),2500);
  probe.onblocked=()=>{clearTimeout(timer);fail();};
  probe.onerror=()=>{clearTimeout(timer);fail();};
  probe.onupgradeneeded=()=>{if(!probe.result.objectStoreNames.contains(store))probe.result.createObjectStore(store);};
  probe.onsuccess=()=>{clearTimeout(timer);if(failed)probe.result.close();else ok(probe.result);};
 });
 return async function move(update){
  const db=await open();
  try{return await new Promise((ok,no)=>{
   const tx=db.transaction(store,update?'readwrite':'readonly');
   const os=tx.objectStore(store),read=os.get(key);let value,problem,changedProjection=false;
   read.onsuccess=()=>{
    value=read.result;
    if(update)try{const next=update(value);if(next!==undefined){os.put(next,key);value=next;}
     if(typeof projectApproved==='function'&&value!==undefined){const receipt=os.get('sop-approved');receipt.onsuccess=()=>{try{if(next!==undefined||receipt.result?.revision!==value.revision){os.put(projectApproved(value,receipt.result),'sop-approved');changedProjection=true;}}catch(e){problem=e;tx.abort();}};}
    }
    catch(e){problem=e;tx.abort();}
   };
   tx.oncomplete=()=>{if(changedProjection&&typeof window!=='undefined')try{const channel=new BroadcastChannel('paperflow-local-approved-revision-v1');channel.postMessage(value.revision);channel.close();}catch{}ok(value);};
   tx.onabort=tx.onerror=()=>no(problem??Error('IndexedDB transaction failed'));
  });}finally{db.close();}
 };
}
// Replace only validated vetted payloads. A failed compare-and-swap never silently
// overwrites another tab, including a clear tombstone.
export function createDurableMemory({move,seed,validate}){
 let state,tail=Promise.resolve();
 const enqueue=f=>{const p=tail.then(f);tail=p.catch(()=>{});return p;};
 const checked=r=>{
  if(!r||r.version!==version||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.cleared!=='boolean'||r.draftsCleared!==undefined&&r.draftsCleared!==true)throw Error('Invalid memory record');
  const recycle=validateLocalMemoryRecycle(r.recycle),recycleFences=checkedFences(r.recycleFences),correctionTombstones=validateCorrectionTombstones(r.correctionTombstones),customTombstones=validateCorrectionTombstones(r.customTombstones);
  const {recycle:ignored,recycleFences:ignoredFences,correctionTombstones:ignoredTombstones,customTombstones:ignoredCustomTombstones,...base}=r;
  return {...base,data:validate(r.data),...(recycle.length?{recycle}:{}),...(recycleFences.length?{recycleFences}:{}),...(correctionTombstones.length?{correctionTombstones}:{}),...(customTombstones.length?{customTombstones}:{})};
 };
 const read=async candidate=>{
  const next=checked(await move());
  if(!candidate||next.revision<candidate.revision||
     next.revision===candidate.revision&&JSON.stringify(next)!==JSON.stringify(candidate))throw Error('Invalid durable memory readback');
  state=next;return state;
 };
 const recover=async()=>{state=checked(await move());return state;};
 return {
  // Size of the last independently read-back durable record. An unopened
  // or unavailable store is unknown, not an empty data set.
  usage(){try{return state?new TextEncoder().encode(JSON.stringify(state)).byteLength:null;}catch{return null;}},
  start:()=>enqueue(async()=>{
   const existing=await move(r=>r===undefined?{version,revision:1,cleared:false,data:validate(seed())}:undefined);
   return read(checked(existing));
  }),
  // Read-only backup and recycle listings must not adopt another tab's write CAS.
  peek:()=>enqueue(async()=>{const record=await move();return record===undefined?null:checked(record);}),
  save:(patch,{allowed=()=>true,approvedCorrection,expected=null,onOwnAutomaticReadback=null,onOwnAutomaticReadbackRefusal=null}={})=>enqueue(async()=>{
   const refuse=reason=>{if(typeof onOwnAutomaticReadbackRefusal==='function')try{onOwnAutomaticReadbackRefusal(reason);}catch{}};
   if(!allowed()){refuse('writer-precondition-held');throw new DOMException('Local memory permission changed.','AbortError');}
   if(!state){refuse('writer-precondition-held');throw Error('Memory not ready');}
   if(patch?.corrections!==undefined&&(state.correctionTombstones?.length||state.recycle?.some(x=>x.kind==='correction')))await guardCorrectionPatch(patch.corrections,state,approvedCorrection);
   try{
    let ownAutomatic=null;
    const committed=await move(old=>{
     if(!allowed()){refuse('writer-cas-held');throw new DOMException('Local memory permission changed.','AbortError');}
     const current=checked(old);
     if(patch?.drafts!==undefined)guardLocalDraftPatch(patch.drafts,current);
     if(patch?.automatic!==undefined)guardAutomaticPatch(patch.automatic,current);
     if(current.revision!==state.revision)throw Error('Memory changed in another tab');
     if(expected!==null&&(!expected||typeof expected!=='object'||Object.keys(expected).some(k=>!Object.hasOwn(current.data,k)||current.data[k]!==expected[k])))throw Error('Memory payload changed in another tab');
     const next={...current,revision:current.revision+1,cleared:false,data:validate({...current.data,...patch})};
     if(typeof onOwnAutomaticReadback==='function'&&Object.keys(patch).length===1&&typeof patch.automatic==='string'&&
       expected&&['automatic','corrections','glossary'].every(k=>Object.hasOwn(expected,k)&&typeof expected[k]==='string'&&expected[k]===current.data[k])&&expected.automatic!==next.data.automatic){
      // A guarded own write can deterministically retire a historical
      // key/target during validation. Only the canonical automatic reader
      // may alter the proposed bytes; arbitrary validator changes are not proof.
      const exact=next.data.automatic===patch.automatic,canonical=()=>{const rows=readAutomaticMemory(patch.automatic,{auditHistoricalShape:true});return serializeAutomaticMemory(rows)===patch.automatic&&serializeAutomaticMemory(readAutomaticMemory(patch.automatic))===next.data.automatic;};
      if(exact||canonical())ownAutomatic=Object.freeze({beforeAutomatic:expected.automatic,proposedAutomatic:patch.automatic,afterAutomatic:next.data.automatic,beforeRevision:current.revision,afterRevision:next.revision});
     }
     return next;
    });
    const candidate=checked(committed),readback=await read(candidate);
    if(ownAutomatic&&readback.revision===ownAutomatic.afterRevision&&readback.revision===candidate.revision&&readback.data.automatic===ownAutomatic.afterAutomatic&&
      JSON.stringify(readback)===JSON.stringify(candidate)){
     const token=Object.freeze({});ownAutomaticMemoryReadbacks.set(token,ownAutomatic);
     try{onOwnAutomaticReadback(token);}catch{/* Readback observer cannot alter the successful durable transaction. */}
    }
    else if(typeof onOwnAutomaticReadback==='function')refuse(ownAutomatic?'writer-readback-not-own':'writer-own-proof-shape-held');
    return readback;
   }catch(e){refuse('writer-error');try{await recover();}catch{}throw e;}
  }),
  changeRecycle:(transform,{allowed=()=>true,backupFence=null}={})=>enqueue(async()=>{
   if(!allowed()||!state)throw Error('Memory not ready');
   try{
    const committed=await move(old=>{
     if(!allowed())throw new DOMException('Local memory permission changed.','AbortError');
     const current=checked(old);if(current.revision!==state.revision)throw Error('Memory changed in another tab');
     const next=transform(current),recycle=validateLocalMemoryRecycle(next?.recycle),data=validate(next?.data),correctionTombstones=validateCorrectionTombstones(next?.correctionTombstones??current.correctionTombstones),customTombstones=validateCorrectionTombstones(next?.customTombstones??current.customTombstones);
     let recycleFences=current.recycleFences??[];
     if(backupFence){if(backupFence.floor!==current.revision)throw Error('Stale recycle backup fence');recycleFences=checkedFences([...recycleFences.filter(x=>x.folderId!==backupFence.folderId),backupFence]);}
     const {recycle:ignored,recycleFences:ignoredFences,correctionTombstones:ignoredTombstones,customTombstones:ignoredCustomTombstones,...base}=current;
     return {...base,revision:current.revision+1,cleared:false,data,...(recycle.length?{recycle}:{}),...(recycleFences.length?{recycleFences}:{}),...(correctionTombstones.length?{correctionTombstones}:{}),...(customTombstones.length?{customTombstones}:{}),...(next.draftsCleared===true?{draftsCleared:true}:{})};
    });return await read(checked(committed));
   }catch(e){try{await recover();}catch{}throw e;}
  }),
  confirmRecycleBackupFence:(folderId,floor,{revision=state?.revision,readOnly=false}={})=>enqueue(async()=>{
   try{const prior=state;const committed=await move(old=>{
    const current=checked(old);if(current.revision!==revision)throw Error('Memory changed in another tab');
    const previous=current.recycleFences??[];if(!previous.some(x=>x.folderId===folderId&&x.floor===floor))return undefined;
    const recycleFences=previous.filter(x=>x.folderId!==folderId||x.floor!==floor),{recycleFences:ignored,...base}=current;
    return {...base,revision:current.revision+1,...(recycleFences.length?{recycleFences}:{})};
   });const candidate=checked(committed);if(!readOnly||prior?.revision===revision)return await read(candidate);const next=checked(await move());if(next.revision<candidate.revision)throw Error('Invalid durable memory readback');return next;}catch(e){if(!readOnly)try{await recover();}catch{}throw e;}
  }),
  exportPortable:()=>enqueue(async()=>{const r=await move();return r===undefined?null:portableMemoryDTO(checked(r));}),
  importPortable:(raw,{contextualApproval,restoreCleared=false}={})=>enqueue(async()=>{
   const approved=consumePortableMemory(raw,contextualApproval);if(!approved)throw new DOMException('尚未確認原文件位置譯文。','DataError');
   const incoming=dormantNativeActions(approved);
   // Async slot digest/merge preparation precedes the native synchronous CAS.
   const previous=await move(),current=previous===undefined?null:checked(previous);
   const plan=await mergePortableMemory(current,incoming,{restoreCleared});
   const committed=await move(old=>{
    const actual=old===undefined?null:checked(old);
    if(JSON.stringify(actual)!==JSON.stringify(current))throw Error('Memory changed in another tab');
    if(plan.record===current)return undefined;
    const revision=Math.max(current?.revision??0,incoming.revision)+1;
    if(!Number.isSafeInteger(revision))throw Error('Memory revision outside safe range');
    return checked({...plan.record,revision});
   });
   const result=await read(checked(committed));return {...plan,record:result};
  }),
  restoreIfEmpty:(record,{contextualApproval}={})=>enqueue(async()=>{
   if(!consumeContextualFolderRestore(record,contextualApproval))return false;
   const candidate=checked(dormantNativeActions(record));
   // Recycle is a local recovery store, never an external approval channel.
   if(candidate.cleared||candidate.draftsCleared||candidate.recycle?.length||candidate.recycleFences?.length||candidate.correctionTombstones?.length||candidate.customTombstones?.length)return false;
   let restored=false;
   const saved=await move(old=>{
    if(old!==undefined){
     const current=checked(old);
     if(current.cleared||current.draftsCleared||current.recycle?.length||current.recycleFences?.length||current.correctionTombstones?.length||current.customTombstones?.length||Object.values(current.data).some(Boolean))return undefined;
     candidate.revision=Math.max(candidate.revision,current.revision+1);
    }
    if(!Number.isSafeInteger(candidate.revision))throw Error('Memory revision outside safe range');
    restored=true;return candidate;
   });
   if(restored)await read(checked(saved));
   return restored;
  }),
  clear:()=>enqueue(async()=>{
   const committed=await move(old=>({version,revision:old===undefined?1:checked(old).revision+1,cleared:true,draftsCleared:true,data:validate({})}));
   return read(checked(committed));
  })
 };
}
