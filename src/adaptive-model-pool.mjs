// Session admission uses available device resources, not document dimensions.
// Encoded weights are immutable shared package assets. Each independent WASM
// instance needs private tensors, allocator, and runtime memory; reserve for
// those plus other page/figure work, and never start an extra on unknown RAM.
export function modelPoolCapacity({cores,memoryGiB,packedModelBytes,pressure=false}={}){
 if(pressure||!Number.isFinite(cores)||!Number.isFinite(memoryGiB)||!Number.isFinite(packedModelBytes)||packedModelBytes<=0)return 1;
 const sessionReserve=packedModelBytes*6+128*1024*1024;
 return Math.max(1,Math.min(Math.floor(cores/2),Math.floor(memoryGiB*1024**3*.25/sessionReserve)));
}
const aborted=()=>new DOMException('已暫停','AbortError');
export function createAdaptiveModelPool({resources,openAuxiliary,recoverable=()=>false}){
 const waiting=[],slots=[];let primaryBusy=false,closed=false,active=0,auxFailed=false,resolveDrain;
 function remove(t){const i=waiting.indexOf(t);if(i>=0)waiting.splice(i,1);}
 function settle(t,fn,value){t.signal?.removeEventListener('abort',t.abort);fn(value);}
 function closeSlot(slot){const i=slots.indexOf(slot);if(i>=0)slots.splice(i,1);try{slot.owner?.close();}catch{}}
 function capacity(){return modelPoolCapacity(resources());}
 function finish(){if(closed&&!active&&!waiting.length){for(const s of [...slots])closeSlot(s);resolveDrain?.();}}
 function pump(){
  if(closed){finish();return;}
  const limit=capacity();
  for(const s of [...slots].reverse())if(!s.busy&&(auxFailed||slots.length>=limit))closeSlot(s);
  if(!primaryBusy&&waiting.length){const t=waiting.shift();primaryBusy=true;run(t);}
  if(!auxFailed&&limit>1){
   for(const slot of slots)if(!slot.busy){const idx=waiting.findIndex(t=>t.aux&&!t.primaryOnly);if(idx<0)break;run(waiting.splice(idx,1)[0],slot);}
   while(slots.length+1<limit){const idx=waiting.findIndex(t=>t.aux&&!t.primaryOnly);if(idx<0)break;const slot={busy:false,owner:null};slots.push(slot);run(waiting.splice(idx,1)[0],slot);}
  }
 }
 function run(t,slot=null){
  if(slot)slot.busy=true;active++;
  Promise.resolve().then(async()=>{
   if(t.signal?.aborted)throw aborted();
   if(!slot)return t.primary();
   if(!slot.owner){try{slot.owner=await openAuxiliary();}catch(error){throw {bootFailure:true,error};}}
   if(t.signal?.aborted)throw aborted();
   return t.aux(slot.owner.client);
  }).then(value=>settle(t,t.resolve,value),error=>{
   if(slot&&(error?.bootFailure||recoverable(error))&&!t.signal?.aborted&&!closed){
    auxFailed=true;closeSlot(slot);t.primaryOnly=true;waiting.unshift(t);
   }else settle(t,t.reject,error?.bootFailure?error.error:error);
  }).finally(()=>{if(slot)slot.busy=false;else primaryBusy=false;active--;pump();});
 }
 function enqueue(primary,aux,signal){
  if(closed||signal?.aborted)return Promise.reject(aborted());
  return new Promise((resolve,reject)=>{
   const t={primary,aux,signal,resolve,reject,primaryOnly:!aux};
   t.abort=()=>{if(waiting.includes(t)){remove(t);settle(t,reject,aborted());pump();}};
   signal?.addEventListener('abort',t.abort,{once:true});waiting.push(t);pump();
  });
 }
 return {primary:(work,signal)=>enqueue(work,null,signal),body:(primary,aux,signal)=>enqueue(primary,aux,signal),close(){
  closed=true;for(const t of waiting.splice(0))settle(t,t.reject,aborted());
  return new Promise(resolve=>{resolveDrain=resolve;finish();});
 }};
}
// Use the existing immutable compressed package descriptors. No asset loading,
// decoding, or fetch is needed merely to decide whether another session fits.
export function embeddedModelBytes(nodes){
 const seen=new Set();let total=0;
 for(const n of nodes){const name=n.dataset.resource;if(!/\.onnx$/i.test(name??'')||seen.has(name))continue;
  seen.add(name);const declared=Number(n.dataset.resourceBytes);
  total+=Number.isFinite(declared)&&declared>0?declared:Math.ceil((n.textContent?.trim().length??0)*.75);
 }
 return total;
}
