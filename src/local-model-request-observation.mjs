// Passive, explicitly opted-in local test observation. Never persists or
// publishes request strings, document identifiers, source or context labels.
// Object identities denote a *captured* context generation/physical source;
// different generations are deliberately not equated by text alone.
const areas=new Set(['body','body-conflict','figure','figure-uncertain','figure-conflict','region','restore','late-retry','health','other']);
const reasons=new Set(['primary','compact-retry','case-retry','anchor-retry','sentence-retry','instruction-retry','native-alternate','health','other']);
const bound=2048,maxText=65536;
const reviewedKinds=new Set(['source-ineligible','no-catalogue','context-mismatch','occurrence-held','exact-conflict','review-held','reproof-held','eligible-unfinalized','held-current-policy','approved-current','reviewed-role-current','ambiguous']);
let active;
export function createRequestObservation(){
 const contexts=new WeakMap(),sources=new WeakMap(),seen=new Map(),pairs=new Set(),triples=new Set(),reasonTriples=new Set(),groups=new Set(),knownInputs=new Set();
 const counts={workerRequests:0,nativeAlternateRequests:0,localFallbackRequests:0,unknownProvenance:0,unboundSourceRequests:0,untrackedRequests:0,duplicateInputRequests:0,sameCapturedContextDuplicates:0,sameSourceContextDuplicates:0,sameReasonSourceContextDuplicates:0,differentCapturedContextOnly:0,sourceGroups:0,rawFigureMemoHits:0,rawFigureMemoStores:0,areas:{},reasons:{},nativeAreas:{},localFallbackAreas:{}};
 let serial=0,chars=0;
 const reviewedContexts=new WeakMap(),reviewedEligible={},reviewedRequests={};let reviewedUnits=0,untrackedReviewedUnits=0,unboundReviewedBodyRequests=0,reviewedBodyRequests=0;
 const sourceOwn=(u,source)=>{try{const a=Object.getOwnPropertyDescriptor(u,'orig'),b=Object.getOwnPropertyDescriptor(u,'text');return !!a&&!!b&&Object.hasOwn(a,'value')&&Object.hasOwn(b,'value')&&a.value===source&&b.value===source;}catch{return false;}};
 const recordEligibility=(context,unit,kind,source)=>{
  if(!reviewedKinds.has(kind)||!context||typeof context!=='object'||!unit||typeof unit!=='object')return;
  let rows=reviewedContexts.get(context);if(!rows){if(typeof source!=='string')return;rows=new WeakMap();reviewedContexts.set(context,rows);}
  const prior=rows.get(unit);if(source===undefined){if(!prior)return;source=prior.source;}if(typeof source!=='string'||source.length>1400)return; // already checked exact source at lookup; no observer source reads
  if(prior){
   if(prior.source!==source){kind='ambiguous';}
   else if(prior.kind===kind)return;
   else if(!(prior.kind==='eligible-unfinalized'&&['held-current-policy','approved-current','reviewed-role-current'].includes(kind)))kind='ambiguous';
   if(prior.kind===kind)return;reviewedEligible[prior.kind]--;if(reviewedEligible[prior.kind]===0)delete reviewedEligible[prior.kind];
  }else{if(reviewedUnits>=bound){untrackedReviewedUnits++;return;}reviewedUnits++;}
  rows.set(unit,{source,kind});inc(reviewedEligible,kind);
 };
 // Staged prior cohort stays separate from baseline reviewed eligibility.
 // The page counts describe only actual observed source/context attempts.
 const priorContexts=new WeakMap(),priorPages=new WeakSet(),priorRequests={},prior={pages:0,staged:0,sourceMissing:0,reviewHeld:0,sourceBound:0,policyHeld:0,ready:0,committedDrafts:0,untracked:0,unboundBodyRequests:0,bodyRequests:0};let priorRows=0;
 const priorKinds=new Set(['review-held','policy-held','ready','committed-draft','ambiguous']);
 const recordPriorPage=(context,counts)=>{
  if(!context||typeof context!=='object'||priorPages.has(context)||prior.pages>=bound)return;
  const keys=['staged','sourceMissing','reviewHeld','sourceBound','policyHeld','ready'];
  if(!keys.every(k=>Number.isSafeInteger(counts?.[k])&&counts[k]>=0&&counts[k]<=500)||counts.staged!==counts.sourceMissing+counts.reviewHeld+counts.sourceBound||counts.sourceBound!==counts.policyHeld+counts.ready)return;
  priorPages.add(context);prior.pages++;for(const k of keys)prior[k]+=counts[k];
 };
 const recordPriorUnit=(context,unit,kind,source)=>{
  if(!priorKinds.has(kind)||!context||typeof context!=='object'||!unit||typeof unit!=='object'||typeof source!=='string'||source.length>1400)return;
  let rows=priorContexts.get(context);if(!rows){rows=new WeakMap();priorContexts.set(context,rows);}
  const old=rows.get(unit);if(old){if(old.source!==source||old.kind!==kind&&!(old.kind==='ready'&&kind==='committed-draft'))kind='ambiguous';if(old.kind===kind)return;}
  else{if(priorRows>=bound){prior.untracked++;return;}priorRows++;}
  if(kind==='committed-draft'){if(old?.kind!=='ready')return;prior.committedDrafts++;}
  rows.set(unit,{kind,source});
 };
 const readPrior=()=>({schema:'prior-reviewed-seed-observation-v1',...prior,sameCapturedOwnerContextRequests:{...priorRequests}});
 const observeReviewedRequest=(meta,area)=>{
  if(area!=='body'&&area!=='body-conflict')return;
  prior.bodyRequests++;const seed=priorContexts.get(meta?.context)?.get(meta?.source);
  if(seed&&sourceOwn(meta.source,seed.source))inc(priorRequests,seed.kind);else prior.unboundBodyRequests++;
  reviewedBodyRequests++;
  const row=reviewedContexts.get(meta?.context)?.get(meta?.source);
  if(!row||!sourceOwn(meta.source,row.source)){unboundReviewedBodyRequests++;return;}
  inc(reviewedRequests,row.kind);
 };
 const readReviewedEligibility=()=>({schema:'reviewed-owner-request-observation-v1',observedUnits:reviewedUnits,untrackedEligibility:untrackedReviewedUnits,bodyRequests:reviewedBodyRequests,unboundBodyRequests:unboundReviewedBodyRequests,eligible:{...reviewedEligible},sameCapturedOwnerContextRequests:{...reviewedRequests}});

 const id=(map,value)=>{if(!value||typeof value!=='object')return null;let n=map.get(value);if(n===undefined){n=++serial;map.set(value,n);}return n;};
 const inc=(obj,key)=>{obj[key]=(obj[key]??0)+1;};
 function record(text,meta,channel='worker'){
  const area=areas.has(meta?.area)?meta.area:'other',reason=reasons.has(meta?.reason)?meta.reason:'other';
  observeReviewedRequest(meta,area);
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
 return {record,recordEligibility,readReviewedEligibility,recordPriorPage,recordPriorUnit,readPrior,recordMemo:kind=>{if(kind==='hit')counts.rawFigureMemoHits++;else if(kind==='store')counts.rawFigureMemoStores++;},read:()=>({...counts,areas:{...counts.areas},reasons:{...counts.reasons},nativeAreas:{...counts.nativeAreas},localFallbackAreas:{...counts.localFallbackAreas}})};
}
function enabled(){
 try{
  if(globalThis.__observeLocalModelRequests!==true)return null;
  if(!active){active=createRequestObservation();Object.defineProperty(globalThis,'__readLocalModelRequests',{value:()=>active.read(),configurable:false});Object.defineProperty(globalThis,'__readReviewedPairEligibility',{value:()=>active.readReviewedEligibility(),configurable:false});Object.defineProperty(globalThis,'__readPriorReviewedSeed',{value:()=>active.readPrior(),configurable:false});}
  return active;
 }catch{return null;}
}
export function requestMeta(area,context,source,reason='other'){
 return {area,context,source,reason};
}
export function recordLocalModelRequest(text,meta,channel){
 try{enabled()?.record(text,meta,channel);}catch{/* Observation cannot affect the request. */}
}

// Passive count only for actual independently computed lookup eligibility
// and the same captured model-request owner/context. Not a current proof.
export function reviewedPairEligibilityObservationEnabled(){try{const d=Object.getOwnPropertyDescriptor(globalThis,'__observeLocalModelRequests');return !!d&&Object.hasOwn(d,'value')&&d.value===true;}catch{return false;}}
export function recordReviewedPairEligibility(context,unit,kind,source){try{if(reviewedPairEligibilityObservationEnabled())enabled()?.recordEligibility(context,unit,kind,source);}catch{}}

export function recordPriorReviewedSeedPage(context,counts){try{if(reviewedPairEligibilityObservationEnabled())enabled()?.recordPriorPage(context,counts);}catch{}}
export function recordPriorReviewedSeedUnit(context,unit,kind,source){try{if(reviewedPairEligibilityObservationEnabled())enabled()?.recordPriorUnit(context,unit,kind,source);}catch{}}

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

// The same captured source/context request category is observational, not a
// claim that a later external policy or completed page is current.
export function typedReviewedPairEligibilityObservation(value){
 try{
  const keys=['schema','observedUnits','untrackedEligibility','bodyRequests','unboundBodyRequests','eligible','sameCapturedOwnerContextRequests'],own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;},integer=n=>Number.isSafeInteger(n)&&n>=0;
  if(!value||Object.keys(value).length!==keys.length||!keys.every(k=>Object.hasOwn(value,k))||own(value,'schema')!=='reviewed-owner-request-observation-v1')return null;
  const out={schema:own(value,'schema')};for(const k of keys.slice(1,5)){if(!integer(own(value,k)))return null;out[k]=own(value,k);}
  if(out.observedUnits>bound)return null;
  for(const k of keys.slice(5)){const map=own(value,k);if(!map||Object.getPrototypeOf(map)!==Object.prototype)return null;const entries=Object.keys(map);if(entries.some(x=>!reviewedKinds.has(x)||!integer(own(map,x))))return null;out[k]=Object.fromEntries(entries.map(x=>[x,own(map,x)]));}
  const total=o=>Object.values(o).reduce((s,n)=>s+n,0);
  if(total(out.eligible)!==out.observedUnits||total(out.sameCapturedOwnerContextRequests)+out.unboundBodyRequests!==out.bodyRequests)return null;return out;
 }catch{return null;}
}

// Separate transport counts: per-owner model requests remain exactly the
// existing schema, while actual vector sends are visible independently.
let batchSends=0,batchMembers=0,maxBatchMembers=0;
export function recordLocalModelBatchDispatch(size){try{if(!reviewedPairEligibilityObservationEnabled()||!Number.isSafeInteger(size)||size<1||size>8)return;if(!Object.hasOwn(globalThis,'__readLocalModelBatchObservation'))Object.defineProperty(globalThis,'__readLocalModelBatchObservation',{value:()=>({schema:'local-model-vector-transport-v1',batchSends,batchMembers,maxBatchMembers}),configurable:false});batchSends++;batchMembers+=size;maxBatchMembers=Math.max(maxBatchMembers,size);}catch{}}
