import {atomicOrdinaryAdmissionPhases,ordinaryOwnerTimingStages,ordinaryOwnerTimingWitness} from '../src/ordinary-source-stage-diagnostic.mjs';
import {atomicPrimaryHostRasterEvidence,atomicPrimaryHostStage} from '../src/pdf-native-atomic-primary-wire.mjs';

// Failure-only projection for the existing RIT actual renderer assertion.
// No source, pixel values, arbitrary diagnostic text or additional acceptance.
export function atomicIndependentRasterFailure(diagnostic){
 const hostStage=atomicPrimaryHostStage(diagnostic?.hostStage);
 const failure=(reason,details={})=>({case:'atomic-independent-renderer-exterior',page:7,expected:'host-proved; both existing independent renderer scales with protected exterior',actual:{reason,hostStage,...details}});
 if(!diagnostic||typeof diagnostic!=='object')return failure('diagnostic-missing');
 if(diagnostic.hostStage==null)return failure('host-stage-missing');
 if(diagnostic.hostStage!=='host-proved')return failure('host-stage-not-proved');
 if(diagnostic.rasterEvidence==null)return failure('raster-evidence-missing');
 const evidence=atomicPrimaryHostRasterEvidence(diagnostic.rasterEvidence);
 if(!evidence)return failure('raster-evidence-invalid');
 for(const [i,r] of evidence.entries()){
  const {state,outside,shared}=r.defaultCandidate,detail={scale:r.scale,state,outside,shared};
  if(shared!==0)return failure('candidate-shared',detail);
  if(state==='pass'&&outside===0)continue;
  if(r.sourceRemoval?.unexplainedExterior===0&&outside===r.sourceRemoval.fringe.reduce((a,b)=>a+b,0)&&(i===0||outside===0))continue;
  return failure(outside?'candidate-exterior-unproved':state==='ink-count'?'candidate-ink-unproved':'candidate-shape-unproved',detail);
 }
 return null;
}

// The existing browser wait can reject independently of the underlying
// native host computation. Do not turn that into an invented host fault,
// print arbitrary Playwright messages, or extend/retry the original wait.
export function atomicPreviewWaitFailure({error,phase,stages,state}={}){
 const phases=new Set(['exact-source-plan','ui-open-and-select','wait-current-preview','read-direct-receipt','project-owner-scopes','independent-owner-and-halo']);
 const message=typeof error?.message==='string'?error.message:'';
 const reason=state?.crashed===true||/\bpage crashed\b|\btarget crashed\b/iu.test(message)?'page-crash':
   state?.browserConnected===false?'browser-disconnected':state?.contextClosed===true?'context-closed':
   state?.frameDetached===true||/\bframe (?:was |has been )?detached\b|\bframe is detached\b/iu.test(message)?'frame-detached':
   state?.pageClosed===true&&state?.browserConnected===true?'page-closed':
   state?.pageClosed===true||/\btarget page, context or browser has been closed\b|\btarget closed\b|\bpage is closed\b/iu.test(message)?'target-closed':
   error?.name==='AtomicPreviewInfrastructureStopped'?'infrastructure-stopped':error?.name==='AtomicPreviewCurrentError'?'current-preview-error':error?.name==='AtomicPreviewSelectionChanged'?'selection-changed':error?.name==='AtomicPreviewIncomplete'?'current-preview-incomplete':error?.name==='TimeoutError'?'timeout':
   /\bexecution context (?:was destroyed|is not available)\b|\bcannot find context with specified id\b/iu.test(message)?'execution-context-destroyed':
   /\bevaluation failed\b|\bevaluation error\b|\bjavascript error\b/iu.test(message)?'evaluation-failed':'other-runtime-error';
 const source=Array.isArray(stages)?stages.filter(r=>r?.page===7&&Number.isSafeInteger(r.ticket)&&r.ticket>0):[],ticket=source.length?Math.max(...source.map(r=>r.ticket)):null;
 const prefix='ui-layout-atomic-proof-',steps=source.filter(r=>r.ticket===ticket&&typeof r.phase==='string'&&r.phase.startsWith(prefix)).map(r=>atomicPrimaryHostStage(r.phase.slice(prefix.length))).filter(r=>r!=='unknown');
 const ordinary=source.filter(r=>r.ticket===ticket&&(atomicOrdinaryAdmissionPhases.includes(r.phase)||ordinaryOwnerTimingStages.includes(r.phase)&&r.phase.startsWith('ui-layout-ordinary-owner-atomic-supplement-')&&ordinaryOwnerTimingWitness(r.phase,r.timingOwner))).at(-1);
 const lastOrdinary=ordinary?{phase:ordinary.phase,...(ordinary.timingOwner?{ordinal:ordinary.timingOwner.ordinal}:{})}:null;
 const lifecycle=atomicBrowserLifecycle(state?.lifecycle);
 return {case:'atomic-preview-stage',page:7,phase:phases.has(phase)?phase:'unknown',reason,lastHostStage:steps.at(-1)??'unknown',ticket,...(lastOrdinary?{lastOrdinary}:{}),...(lifecycle.length?{lifecycle}:{}),...(typeof state?.browserConnected==='boolean'?{browserConnected:state.browserConnected}:{}),...(typeof state?.contextClosed==='boolean'?{contextClosed:state.contextClosed}:{}),...(Number.isSafeInteger(state?.elapsedMs)&&state.elapsedMs>=0?{elapsedMs:state.elapsedMs}:{})};
}

// Typed observations from the existing actual browser lifecycle. Never
// include error messages, paths, arbitrary console text, or source data.
const browserLifecycleKinds=new Set(['browser-launched','browser-disconnected','context-created','context-closed','page-created','page-closed','page-crashed','frame-detached','fixture-context-close','fixture-browser-close']);
export function atomicBrowserLifecycle(rows){
 if(!Array.isArray(rows))return [];
 return rows.filter(r=>r&&Object.keys(r).length===2&&browserLifecycleKinds.has(r.kind)&&Number.isSafeInteger(r.elapsedMs)&&r.elapsedMs>=0).slice(-24).map(({kind,elapsedMs})=>({kind,elapsedMs}));
}
