// Private first cancellation owner; keep native AbortError semantics.
const origins=new WeakMap(),allowed=new Set(['navigation','save-drain','save-reservation','resource-drain','job-clear','job-cancel','batch-finish','global-cancel','parent-abort']);
export function ordinaryPreviewAbortOrigin(signal){try{return origins.get(signal)??null;}catch{return null;}}
export function abortOrdinaryPreview(controller,origin){
 if(!controller.signal.aborted&&allowed.has(origin))origins.set(controller.signal,origin);
 controller.abort();
}
