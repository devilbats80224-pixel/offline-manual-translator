// Bounded, content-free phase observation only. Never an acceptance input.
const hostPhases=new Set(['host-budget-started','host-source-plan-prebound','host-observed-match','host-observed-mismatch','host-observed-invalid','host-admitted','host-original-reopened','host-original-mismatch','host-source-bound','host-omission-cache-local-serial','host-final-source-cache-scale-5','host-omission-proved','host-candidate-composed','host-final-readback-proved','host-scales-proved','host-fractional-reference-bytes-reused','host-fractional-owned-rendered','host-fractional-omitted-rendered','host-fractional-retained-rendered','host-fractional-prepared-reference-pages-reused','host-fractional-ownership-proved','host-fractional-final-reopened','host-fractional-ink-reference-built','host-fractional-fresh-ink-rendered','host-fractional-proved','host-candidate-matched','host-stage-painted','host-stage-adopted','host-no-op']);
export function hostNativePhaseObserver(emit){
 const seen=new Set();return phase=>{
  if(!hostPhases.has(phase)||seen.has(phase))return;
  seen.add(phase);try{emit?.(phase);}catch{/* Observation never affects proof. */}
 };
}
