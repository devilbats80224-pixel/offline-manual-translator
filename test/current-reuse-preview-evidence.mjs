// Current selected finished page, regardless of cache implementation.
// The ordinary completion frame has already been inspected; do not require
// the old direct painter, forced canvas eviction or exact before/after pixels.
export function currentReusePageReady({page,stage,selected,frames,evidence}={}){
 if(!stage){
  stage=document.getElementById('pdf-compare-stage')?.dataset;selected=document.getElementById('pdf-compare-page')?.value;
  frames=['pdf-compare-before','pdf-compare-after'].map(id=>{const c=document.getElementById(id);return [c?.width,c?.height];});
  try{evidence=JSON.parse(document.getElementById('count')?.dataset.ordinaryVisualPageEvidence??'[]').find(e=>e.page===page);}catch{evidence=null;}
 }
 if(!Number.isSafeInteger(page)||stage?.page!==String(page)||String(selected)!==String(page)||stage?.ready!=='true'||stage.imagesReady!=='true'||stage.updating==='true'||
    !Array.isArray(frames)||frames.length!==2||frames.some(f=>!Array.isArray(f)||f.length!==2||f.some(v=>!Number.isFinite(v)||v<=0)))return false;
 if(stage.visualDraftSnapshot==='true'){
  const missing=['bodyUnresolved','imageUnresolved','bodyPlacementMissing','bodyReadingHeld','imagePlacementMissing','imageReadingHeld','holds'];
  return evidence?.page===page&&evidence.rendered===true&&evidence.partial===false&&evidence.imageReviewHeld===false&&missing.every(k=>Array.isArray(evidence[k])&&!evidence[k].length);
 }
 return stage.nativeProofDeferred!=='true';
}
