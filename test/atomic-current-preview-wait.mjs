// Browser-serialized observation of the *current selected* preview ticket.
// No elapsed duration or amount of progress grants correctness. Still use
// all existing source/visual/Save assertions after a ready terminal signal.
export function currentAtomicPreviewTerminal(page){
 const d=document.getElementById('pdf-compare-stage')?.dataset,select=document.getElementById('pdf-compare-page');if(!d||!select)return false;
 if(select.value!==String(page))return {kind:'selection-changed',ticket:null};
 const trace=window.__qaPreviewSchedulingPhases?.()??[],rows=trace.filter(r=>r.page===page&&Number.isSafeInteger(r.ticket)&&r.ticket>0),ticket=rows.length?Math.max(...rows.map(r=>r.ticket)):null;
 const phases=rows.filter(r=>r.ticket===ticket),error=phases.some(r=>r.phase==='ui-error');
 if(error)return {kind:'error',ticket};
 if(d.page===String(page)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true')return {kind:'ready',ticket};
 if(phases.some(r=>r.phase==='ui-finished')&&d.updating!=='true'){
  // A real current first-pass frame can await figures/native completion.
  // The app promises a successor for these explicit deferred states. An
  // incomplete un-deferred terminal does not get a fabricated success.
  if(d.page===String(page)&&d.ready==='true'&&d.imagesReady==='false'&&(d.nativeBodyOnly==='true'||d.nativeProofDeferred==='true'))return false;
  return {kind:'incomplete',ticket};
 }
 return false;
}
function stopped(){const e=new Error('actual preview infrastructure stopped');e.name='AtomicPreviewInfrastructureStopped';return e;}
export async function waitCurrentAtomicPreview(ui,page,signal){
 if(signal?.aborted)throw stopped();let listener,handle;const interruption=signal&&new Promise((_,reject)=>{listener=()=>reject(stopped());signal.addEventListener('abort',listener,{once:true});});
 try{
  const pending=ui.waitForFunction(currentAtomicPreviewTerminal,page,{timeout:0});handle=await (interruption?Promise.race([pending,interruption]):pending);
  const result=await handle.jsonValue();if(result?.kind==='ready')return result;
  const e=new Error('actual current preview did not mount');e.name=result?.kind==='error'?'AtomicPreviewCurrentError':result?.kind==='selection-changed'?'AtomicPreviewSelectionChanged':'AtomicPreviewIncomplete';throw e;
 }finally{if(listener)signal.removeEventListener('abort',listener);if(handle)await handle.dispose();}
}
