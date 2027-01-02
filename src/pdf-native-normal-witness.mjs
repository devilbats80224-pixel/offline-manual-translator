// Opt-in timing evidence for the synthetic normal-Save CI request only.
// This data cannot approve a reply or participate in the worker deadline.
export const normalSavePhaseTag='native-normal-save-phase';
const stages=Object.freeze(['bundle-ready','request-delivered','request-shaped','source-digest-dispatched','source-digest-resolved','request-admitted',
 'source-open','source-baseline-operators','source-baseline-rendered','source-baseline-text',
 'source-baseline-pixels-start', 'source-baseline-pixels-end', 'source-baseline-hash-start', 'source-baseline-hash-end', 'source-baseline-cleanup-start', 'source-baseline-cleanup-end', 'source-baseline-destroy-start', 'source-baseline-destroy-end', 'source-probe-pixels-start', 'source-probe-pixels-end', 'source-probe-hash-start', 'source-probe-hash-end', 'source-probe-cleanup-start', 'source-probe-cleanup-end', 'source-probe-destroy-start', 'source-probe-destroy-end',
 'source-provenance-start','source-provenance-read-start','source-provenance-read-end','source-marker-await-start','source-marker-await-end',
 'source-probe-reopened','source-probe-operators','source-probe-rendered','source-probe-text','source-provenance-verified',
 'source-bound','omission-cache-local-serial','omission-serial-scale-1','omission-serial-scale-1-8','omission-serial-scale-2-7','omission-serial-scale-4','omission-serial-scale-5','omission-two-lanes','omission-owner-start','omission-owner-scale-1-8','omission-owner-scale-2-7','omission-owner-scale-4','omission-owner-complete','omission-owner-refused','omission-child-dispatched','omission-child-start','omission-child-scale-1','omission-child-scale-5','omission-child-complete','omission-child-refused','omission-proved','candidate-composed',
 'final-readback-proved','final-source-cache-scale-1','final-source-cache-scale-1-8','final-source-cache-scale-2-7','final-source-cache-scale-4','final-source-cache-scale-5','scales-proved','reply-attempt','reply-enqueued','no-op']);

export function recordNormalSavePhases({clock,emit}={}){
 if(typeof clock!=='function'||typeof emit!=='function')return ()=>{};
 const seen=new Set();
 return phase=>{
  if(!stages.includes(phase)||seen.has(phase))return;
  seen.add(phase);
  try{
   const at=Math.round(clock());
   if(Number.isSafeInteger(at)&&at>=1e12&&at<1e13)emit(normalSavePhaseTag,JSON.stringify({phase,at}));
  }catch{/* Exactly the same review if observation is unavailable. */}
 };
}
export function readNormalSavePhase(raw){
 if(!raw||Object.keys(raw).sort().join(',')!=='at,phase'||!stages.includes(raw.phase)||
    !Number.isSafeInteger(raw.at)||raw.at<1e12||raw.at>=1e13)return null;
 return {phase:raw.phase,at:raw.at};
}

export function normalSaveDispatchPhases(records,{origin,matchedSentAt}={}){
 if(!Number.isFinite(origin)||!Number.isSafeInteger(matchedSentAt)||matchedSentAt<0)return [];
 const out=[],seen=new Set();
 for(const record of records){
  const row=readNormalSavePhase(record);
  if(!row||seen.has(row.phase))continue;
  const dispatchRelativeMs=Math.round(row.at-origin-matchedSentAt);
  if(dispatchRelativeMs<(row.phase==='bundle-ready'?-30_000:-2)||dispatchRelativeMs>120000)continue;
  seen.add(row.phase);
  out.push({phase:row.phase,dispatchRelativeMs});
 }
 return out;
}

// Same exact original admission gate, split only for the opt-in synthetic
// witness so the actual failed worker can distinguish synchronous shape/copy
// from a submitted but unresolved WebCrypto operation. No fallback, extra
// hash, private metadata, alternate authority, or deadline change.
export async function verifyNormalNativeRequestSource({safe,hash,allowOpaque,note}){
 if(!safe||safe.renderMode==='opaque'&&!allowOpaque)return false;
 note?.('request-shaped');
 note?.('source-digest-dispatched');
 const actual=await hash(safe.source);
 note?.('source-digest-resolved');
 return actual===safe.sourceSha;
}

export const normalSaveScaleTag='native-normal-save-scale';
export function readNormalSaveScaleTiming(raw){
 const keys=['archiveAddMs','baselineReadMs','compareMs','exteriorCompareMs','interiorCompareMs','phase','readbackMs','renderMs','renderedPlanes','roiMaterializeMs','scale'];
 if(!raw||Object.keys(raw).sort().join(',')!==keys.join(',')||!['omission','final'].includes(raw.phase)||![1,1.8,2.7,4,5].includes(raw.scale)||
    !Number.isSafeInteger(raw.renderedPlanes)||raw.renderedPlanes<1||raw.renderedPlanes>4||
    !['archiveAddMs','baselineReadMs','compareMs','exteriorCompareMs','interiorCompareMs','readbackMs','renderMs','roiMaterializeMs'].every(k=>Number.isSafeInteger(raw[k])&&raw[k]>=0&&raw[k]<120000))return null;
 return Object.fromEntries(keys.map(k=>[k,raw[k]]));
}
