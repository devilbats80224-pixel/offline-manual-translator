// Passive, explicitly opted-in local test observation. Never persists or
// publishes request strings, document identifiers, source or context labels.
// Object identities denote a *captured* context generation/physical source;
// different generations are deliberately not equated by text alone.
const areas=new Set(['body','body-conflict','figure','figure-uncertain','figure-conflict','region','restore','late-retry','health','other']);
const reasons=new Set(['primary','compact-retry','case-retry','anchor-retry','sentence-retry','instruction-retry','native-alternate','health','other']);
const bound=2048,maxText=65536;
let active;
export function createRequestObservation(){
 const contexts=new WeakMap(),sources=new WeakMap(),seen=new Map(),pairs=new Set(),triples=new Set(),reasonTriples=new Set(),groups=new Set(),knownInputs=new Set();
 const counts={workerRequests:0,nativeAlternateRequests:0,localFallbackRequests:0,unknownProvenance:0,unboundSourceRequests:0,untrackedRequests:0,duplicateInputRequests:0,sameCapturedContextDuplicates:0,sameSourceContextDuplicates:0,sameReasonSourceContextDuplicates:0,differentCapturedContextOnly:0,sourceGroups:0,rawFigureMemoHits:0,rawFigureMemoStores:0,areas:{},reasons:{},nativeAreas:{},localFallbackAreas:{}};
 let serial=0,chars=0;
 const id=(map,value)=>{if(!value||typeof value!=='object')return null;let n=map.get(value);if(n===undefined){n=++serial;map.set(value,n);}return n;};
 const inc=(obj,key)=>{obj[key]=(obj[key]??0)+1;};
 function record(text,meta,channel='worker'){
  const area=areas.has(meta?.area)?meta.area:'other',reason=reasons.has(meta?.reason)?meta.reason:'other';
  if(channel==='native'){counts.nativeAlternateRequests++;inc(counts.nativeAreas,area);return;}
  if(channel==='local-fallback'){counts.localFallbackRequests++;inc(counts.localFallbackAreas,area);return;}
  counts.workerRequests++;
  inc(counts.areas,area);inc(counts.reasons,reason);
  const c=id(contexts,meta?.context),s=id(sources,meta?.source);
  if(area==='other'||reason==='other')counts.unknownProvenance++;
  if(c===null||s===null)counts.unboundSourceRequests++;
  if(typeof text!=='string'||text.length>maxText||(!seen.has(text)&&(seen.size>=bound||chars+text.length>2*1024*1024))){counts.untrackedRequests++;return;}
  let t=seen.get(text);const duplicate=t!==undefined;
  if(duplicate)counts.duplicateInputRequests++;
  else{t=seen.size+1;seen.set(text,t);chars+=text.length;}
  if(c===null||s===null)return;
  if(!groups.has(s)){if(groups.size>=bound){counts.untrackedRequests++;return;}groups.add(s);counts.sourceGroups=groups.size;}
  const pair=t+':'+c,triple=pair+':'+s,reasonTriple=triple+':'+area+':'+reason;
  if(!pairs.has(pair)&&pairs.size>=bound||!triples.has(triple)&&triples.size>=bound||!reasonTriples.has(reasonTriple)&&reasonTriples.size>=bound){counts.untrackedRequests++;return;}
  if(pairs.has(pair))counts.sameCapturedContextDuplicates++;
  else if(knownInputs.has(t))counts.differentCapturedContextOnly++;
  if(triples.has(triple))counts.sameSourceContextDuplicates++;
  if(reasonTriples.has(reasonTriple))counts.sameReasonSourceContextDuplicates++;
  pairs.add(pair);triples.add(triple);reasonTriples.add(reasonTriple);knownInputs.add(t);
 }
 return {record,recordMemo:kind=>{if(kind==='hit')counts.rawFigureMemoHits++;else if(kind==='store')counts.rawFigureMemoStores++;},read:()=>({...counts,areas:{...counts.areas},reasons:{...counts.reasons},nativeAreas:{...counts.nativeAreas},localFallbackAreas:{...counts.localFallbackAreas}})};
}
function enabled(){
 try{
  if(globalThis.__observeLocalModelRequests!==true)return null;
  if(!active){active=createRequestObservation();Object.defineProperty(globalThis,'__readLocalModelRequests',{value:()=>active.read(),configurable:false});}
  return active;
 }catch{return null;}
}
export function requestMeta(area,context,source,reason='other'){
 return {area,context,source,reason};
}
export function recordLocalModelRequest(text,meta,channel){
 try{enabled()?.record(text,meta,channel);}catch{/* Observation cannot affect the request. */}
}

export function recordRawFigureModelMemo(kind){try{enabled()?.recordMemo(kind);}catch{}}

export function typedModelRequestObservation(value){
 try{
  const fields=['workerRequests','nativeAlternateRequests','localFallbackRequests','unknownProvenance','unboundSourceRequests','untrackedRequests','duplicateInputRequests','sameCapturedContextDuplicates','sameSourceContextDuplicates','sameReasonSourceContextDuplicates','differentCapturedContextOnly','sourceGroups','rawFigureMemoHits','rawFigureMemoStores'];
  const own=(obj,key)=>{const d=Object.getOwnPropertyDescriptor(obj,key);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
  const bounded=n=>Number.isSafeInteger(n)&&n>=0;
  const out={};
  for(const k of fields){const n=own(value,k);if(!bounded(n))return null;out[k]=n;}
  for(const [key,allowed,total] of [['areas',areas,out.workerRequests],['reasons',reasons,out.workerRequests],['nativeAreas',areas,out.nativeAlternateRequests],['localFallbackAreas',areas,out.localFallbackRequests]]){
   const obj=own(value,key);if(!obj||typeof obj!=='object'||Array.isArray(obj))return null;
   const entries=Object.keys(obj);if(entries.some(k=>!allowed.has(k)||!bounded(own(obj,k))))return null;
   const map=Object.fromEntries(entries.map(k=>[k,own(obj,k)]));if(Object.values(map).reduce((a,b)=>a+b,0)!==total)return null;out[key]=map;
  }
  if(out.rawFigureMemoStores>out.workerRequests||out.sameReasonSourceContextDuplicates>out.sameSourceContextDuplicates||out.sameSourceContextDuplicates>out.sameCapturedContextDuplicates||out.sameCapturedContextDuplicates+out.differentCapturedContextOnly>out.duplicateInputRequests||
   [out.unknownProvenance,out.unboundSourceRequests,out.untrackedRequests,out.duplicateInputRequests,out.sourceGroups].some(n=>n>out.workerRequests))return null;
  return out;
 }catch{return null;}
}
