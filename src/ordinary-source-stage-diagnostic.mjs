// Actual native prepared PDF milestones, monotonic UI observation only.
export const preparedNativePreviewPhases=Object.freeze(['prepared-native-approved-source-start','prepared-native-approved-source-current','prepared-native-approved-targets-current','prepared-native-approved-compose-start','prepared-native-approved-omission-start','prepared-native-approved-omission-current','prepared-native-approved-strict-merge-current','prepared-native-approved-target-write-current','prepared-native-approved-target-reopen-current','prepared-native-approved-reopen-current','prepared-native-approved-mounted']);
// Closed first-failure names for the final adaptive proof and its exact selected
// frame custody. They report which existing predicate refused, not authority.
const adaptiveGuardRoles=Object.freeze(['atomic-supplement','atomic-primary-protected','recovered-group','selected-label','exact-recovered','wordmark','product-caption','reviewed-caption','ordinary-overlay','ordinary-fast','ordinary-carrier','adaptive-owner','adaptive-operation','retained-recovered','protected-row','caption','other']);
export const adaptiveFinalGuardStages=Object.freeze([
 ...adaptiveGuardRoles.map(role=>'ui-layout-adaptive-final-'+role+'-held'),
 ...['capture-structure','capture-input','capture-native','capture-region','capture-exception','capture-repeated','result','current-input','current-descriptor','current-canvas','current-region','current-report','current-pixels','current-exception','current-native'].map(reason=>'ui-direct-selected-'+reason+'-held'),
]);
export function finalAdaptiveGuardsCurrent(guards,roles,observe){
 return guards.every(check=>{
  const role=roles.get(check),stage='ui-layout-adaptive-final-'+(adaptiveGuardRoles.includes(role)?role:'other')+'-held';
  try{const pass=check();if(!pass)try{observe(stage);}catch{}return pass;}
  catch(e){try{observe(stage);}catch{}throw e;}
 });
}
export const atomicIntentHoldStages=Object.freeze(['section','group-role','group-proof','ownership','member','marker','translation','member-owner','wire','live','exception'].map(reason=>'ui-layout-atomic-intent-'+reason+'-held'));
// Development-only diagnostic, disabled unless the isolated test page owns
// an explicit boolean opt-in. A console event is sent immediately, before
// the next synchronous source/placement operation can block the event loop.
// Closed stage names only: no document identity, text, geometry, pixels,
// arbitrary caller-provided text, or persistence. Never changes authority.
// Exact painter stages only; shared across source/UI/test observation.
export const ordinaryFastHoldStages=Object.freeze(['ordinary-fast-source-style-refusal-reused','ordinary-fast-source-style-p4','ordinary-fast-source-style-p6','ordinary-fast-source-style-p7','ordinary-fast-input-held', 'ordinary-fast-owner-held', 'ordinary-fast-owner-current-held', 'ordinary-fast-source-page-held', 'ordinary-fast-source-compatible-cohort-held', 'ordinary-fast-source-trace-held', 'ordinary-fast-source-owner-held', 'ordinary-fast-source-line-held', 'ordinary-fast-source-show-held', 'ordinary-fast-source-link-overlap-held', 'ordinary-fast-source-order-held', 'ordinary-fast-source-marks-held', 'ordinary-fast-source-graphics-held', 'ordinary-fast-source-protection-held', 'ordinary-fast-source-roles-held', 'ordinary-fast-source-ink-held', 'ordinary-fast-source-style-held', 'ordinary-fast-viewport-held', 'ordinary-fast-recorded-source-held', 'ordinary-fast-display-binding-held', 'ordinary-fast-original-host-held', 'ordinary-fast-source-filter-held', 'ordinary-fast-source-filter-current-held', 'ordinary-fast-source-fringe-held', 'ordinary-fast-source-measured-fringe-held', 'ordinary-fast-source-scope-held', 'ordinary-fast-source-pixel-scope-held', 'ordinary-fast-source-exterior-held', 'ordinary-fast-source-line-support-held', 'ordinary-fast-source-ink-coverage-held', 'ordinary-fast-target-vacancy-held', 'ordinary-fast-target-fit-held', 'ordinary-fast-target-scope-held', 'ordinary-fast-target-count-held', 'ordinary-fast-target-glyph-held', 'ordinary-fast-target-canvas-held', 'ordinary-fast-target-style-held', 'ordinary-fast-target-text-held', 'ordinary-fast-target-mark-held', 'ordinary-fast-target-ink-held', 'ordinary-fast-target-run-geometry-held', 'ordinary-fast-target-run-empty-held', 'ordinary-fast-target-alpha-exterior-held', 'ordinary-fast-target-raster-held', 'ordinary-fast-target-mask-held', 'ordinary-fast-target-exterior-held', 'ordinary-fast-target-coverage-held', 'ordinary-fast-host-conflict-held', 'ordinary-fast-host-current-held', 'ordinary-fast-host-protection-held', 'ordinary-fast-host-final-held', 'ordinary-fast-host-receipt-held', 'ordinary-fast-host-prior-receipt-held', 'ordinary-fast-exception-held']);
// Closed ordinary retained physical boundaries, not source or paint authority.
const retainedPhysicalStages=new Set(['reviewed-ui-route-held','reviewed-ui-source-lease-held','reviewed-ui-proof-held','reviewed-ui-current-held','reviewed-ui-input-held','reviewed-ui-font-held','reviewed-ui-entered','reviewed-ui-owner-geometry-held','reviewed-ui-resource-unavailable','reviewed-ui-resource-ref-held','reviewed-ui-resource-decode-held','reviewed-ui-resource-dimensions-held','reviewed-ui-resource-transfer-dimensions-held','reviewed-ui-resource-transfer-data-held','reviewed-ui-resource-data-held','reviewed-ui-resource-rgba-rgb-held','reviewed-ui-resource-rgba-held','reviewed-ui-resource-rgb-held','reviewed-ui-resource-read-exception-held','reviewed-ui-committed','reviewed-ui-commit-held','reviewed-ui-owner-current','reviewed-ui-cell-geometry','reviewed-ui-protected-overlap','reviewed-ui-foreign-overlap','reviewed-ui-asset-crop','reviewed-ui-host-changed','reviewed-ui-backdrop','reviewed-ui-target-fit-held','reviewed-ui-prepared','reviewed-ui-no-cells','reviewed-ui-exception-held','damaged-cover-page-held','damaged-cover-body-held','damaged-cover-competing-owner-held','damaged-cover-projection-held','damaged-cover-group-role-held','damaged-cover-subset-held','damaged-cover-no-reading-held','damaged-cover-current-held','damaged-cover-exception-held','retained-physical-enter','retained-physical-scene-held','retained-physical-source-transcript-held','retained-physical-no-source-owners-held','retained-physical-raw-owner-held','retained-physical-source-raw-graph-held','retained-physical-original-raw-owner-held','retained-physical-source-raw-live-held','retained-physical-original-raw-data-held','retained-physical-current-raw-data-held','retained-physical-source-raw-count-held','retained-physical-source-raw-text-held','retained-physical-source-raw-direction-held','retained-physical-source-raw-matrix-held','retained-physical-source-raw-width-held','retained-physical-source-raw-height-held','retained-physical-source-raw-line-end-held','retained-physical-source-raw-font-held','retained-physical-source-raw-data-held','retained-physical-source-token-held','retained-physical-source-role-held','retained-physical-source-membership-held','retained-physical-show-owner-held','retained-physical-shared-owner-held','retained-physical-show-hash-held','retained-physical-protected-inventory-held','retained-physical-crop-held','retained-physical-selected-render-held','retained-physical-source-exterior-held','retained-physical-target-current-held','retained-physical-exception-held','retained-physical-prepared','retained-physical-committed','retained-physical-commit-held','reviewed-ui-reviewed-backing-current','reviewed-ui-natural-target-wrap-current','reviewed-ui-natural-target-wrap-held','reviewed-ui-source-facing-table-prepared']);
retainedPhysicalStages.add('retained-raw-cache-reopened-current');
retainedPhysicalStages.add('retained-approved-source-facing-note-current');retainedPhysicalStages.add('retained-approved-source-facing-reflow-current');
for(const reason of ['native-owners','operator-current','logical-source','paint-mode'])retainedPhysicalStages.add('retained-physical-source-transcript-'+reason+'-held');
retainedPhysicalStages.add('local-multiline-trademark-marker-source-current');
for(const phase of ['original-page-recorded-current','source-literal-recorded-start-held','source-literal-recorded-finish-held','source-literal-recorded-readback-held','original-crop-local-recorded-current','original-crop-render-terminal-held','original-crop-renderer-parity-held','original-crop-source-current-held'])retainedPhysicalStages.add('ordinary-white-label-'+phase);
for(const stage of ['fo13-right-diagram-source-label-still-visible','fo13-right-diagram-source-label-repaired','fo13-right-diagram-source-label-held','fo13-right-diagram-source-label-early-owner-held','fo13-right-diagram-source-label-early-attempted','fo13-right-diagram-source-label-early-paint-held','fo13-detached-right-label-source-held','fo13-detached-right-label-attempted','fo13-detached-right-label-paint-held','fo13-detached-right-label-current'])retainedPhysicalStages.add(stage);
for(const s of ['reviewed-visible-native-caption-group-current','reviewed-visible-native-caption-group-held'])retainedPhysicalStages.add(s);
for(const stage of ['local-multiline-shared-show-slice-current','local-multiline-shared-show-clean-held','local-multiline-shared-show-neighbor-current','local-multiline-shared-show-retained-text-current'])retainedPhysicalStages.add(stage);
retainedPhysicalStages.add('local-multiline-shared-show-clean-token-held');
for(const phase of ['separate-figure-label-source-held','separate-figure-label-target-held','separate-figure-label-target-current'])retainedPhysicalStages.add('local-multiline-'+phase);
for(const stage of ['local-multiline-shared-mark-source-current','local-multiline-shared-mark-source-current-held','local-multiline-shared-mark-source-delta-held'])retainedPhysicalStages.add(stage);
for(const reason of ['input','source-current','foreign-envelope','foreign-current','source-delta','selected-delta','source-coverage','exception'])retainedPhysicalStages.add('local-multiline-shared-show-projection-'+reason+'-held');
for(const fact of ['full-show-envelope','outside-full-show-envelope','text-plane-retained','text-plane-clean','text-plane-other','text-plane-unavailable'])retainedPhysicalStages.add('local-multiline-shared-show-projection-selected-delta-'+fact);
for(const reason of ['local-outside','opacity','protected-backing','host-selected-current','source-coverage','exception'])retainedPhysicalStages.add('local-multiline-shared-show-host-'+reason+'-held');
for(const phase of ['role-held','protected-held','current-held','source-current','source-held','fit-held','prepared'])retainedPhysicalStages.add('reviewed-ui-inner-panel-'+phase);
for(const phase of ['role-current','role-held','plan-current','same-member-held','source-facing-held','style-held','tile-held','prepare-current','commit-current','commit-held'])retainedPhysicalStages.add('reviewed-ui-target-only-'+phase);
retainedPhysicalStages.add('graphic-fragment-reviewed-ui-source-legibility-held');
for(const route of ['shared-session','retained-page-scene','retained-raw-scene','no-retained-scene'])for(const phase of ['early','final'])retainedPhysicalStages.add('retained-physical-'+phase+'-route-'+route);
for(const reason of ['session-absent','acquire-absent','retained-input','current','page','operator','viewport'])retainedPhysicalStages.add('retained-physical-source-scene-'+reason+'-held');
for(const reason of ['legacy-seal','legacy-current'])retainedPhysicalStages.add('retained-physical-source-transcript-'+reason+'-held');
for(const reason of ['rotation','raw-graph','raw-items','annotations','operator-array','operator-proof','viewport-proof','link-proof','extracted-proof','native-role','lease','structural-page','structural-fields','structural-raw','structural-viewport','structural-link','structural-operator-array','structural-operator-proof','structural-extracted','structural-exception','unavailable','owner-identity'])retainedPhysicalStages.add('retained-physical-initial-scene-'+reason+'-held');
for(const phase of ['ordinary-final-source-session-terminal-held','ordinary-final-source-retained-scene-held'])retainedPhysicalStages.add(phase);
for(const reason of ['revoked','closed','signal','document-graph','section','source-bytes','direct-lease','retained-structural','fresh-source-graph','fresh-extracted','acquire','exception','unclassified'])retainedPhysicalStages.add('ordinary-final-source-session-'+reason+'-held');
for(const origin of ['navigation','save-drain','save-reservation','resource-drain','job-clear','job-cancel','batch-finish','global-cancel','parent-abort'])retainedPhysicalStages.add('ordinary-final-source-session-signal-'+origin+'-held');
for(const reason of ['route-lease','route-generic','route-native','route-source','lease','absent','edition','page','section','source-seal','current','exception'])retainedPhysicalStages.add('retained-raw-cache-'+reason+'-held');
const retainedOwnerRefusal=/^retained-physical-owner-(0|[1-9][0-9]*)-(no-reading|raw-owner|show-owner|show-style|shared-owner|current-reading-held|protected-source|mixed-color|target-fit|rotated-source-selection-(?:occupied|blocked|source-owner|source-lease|reading-pending|target-reading|native-target|approved-scope|approved-target|approved-witness|source-witness|source-exception)|rotated-physical-(?:invalid-selected-delta|no-selected-ink|target-fit))-held$/u;
const retainedOwnerFringe=/^retained-physical-owner-(0|[1-9][0-9]*)-source-fringe-current$/u;
// Owner-local diagnostics are source ordinal plus closed reason only. No text,
// coordinates, paths or arbitrary caller strings, and no authority.
const authoredOwnerReasons=new Set(['admission-source-current','admission-source-rotation','admission-source-input','admission-source-edition','admission-reading-shape','admission-source-boxes','admission-source-overlay','admission-source-box-geometry','admission-source-box-identity','admission-reading-numeric','admission-reading-quality','admission-reading-domain','admission-reading-condition','admission-reading-brand-order','admission-reading-etch','admission-reading-brand','semantic','viewport','source-role-scene','trace','source-role-membership','source-height','raw-line','show-match','show-identity','source-current','marks','foreign-geometry','foreign-geometry-native','foreign-geometry-link-scope','foreign-geometry-link-overlap','foreign-geometry-source-current','inline-authored-source','source-role-unadmitted','authored-roles','authored-alias','crop-geometry','shared-mark-source-current','shared-mark-source-delta','shared-show-clean','inline-authored-clean','inline-authored-source-support','local-original','local-clean','host-conflict','natural-delta','natural-ink-fit','target-fit','target-current','exception','mixed-natural-fit','mixed-role','mounted-source','recorded-source-current','host-current','host-protection','target-backing','prepared-current','prior-overlap','commit-current','commit-protected-owner','commit-prior-guard','commit-transaction','trademark-marker-source','trademark-marker-target','mark-delta-input','mark-delta-mark-geometry','mark-delta-mark-owner','mark-delta-blocked','mark-delta-retained-vector','mark-delta-foreign-text','mark-delta-backing','mark-delta-ink','mark-delta-host-current','mark-delta-current','mark-delta-mark-coverage','mark-delta-exception','mark-delta-no-text-plane',...['local-outside','opacity','protected-backing','host-selected-current','source-coverage'].map(r=>'selected-omission-'+r)]);
export function ordinaryAuthoredOwnerRefusalStage(ordinal,reason){
 return Number.isSafeInteger(ordinal)&&ordinal>=0&&authoredOwnerReasons.has(reason)?'local-authored-owner-'+ordinal+'-'+reason+'-held':null;
}
function isOrdinaryAuthoredOwnerRefusal(stage){
 const m=typeof stage==='string'&&/^local-authored-owner-(0|[1-9][0-9]*)-([a-z-]+)-held$/u.exec(stage);
 return !!m&&ordinaryAuthoredOwnerRefusalStage(Number(m[1]),m[2])===stage;
}
// No original strings, RGB values or absolute coordinates leave this closed observer.
const physicalFirstRefusalReasons=new Set(['show-ineligible-exact','show-ineligible-overlap','show-eligible-scope-overlap','show-no-overlap','show-multiple','show-mode','show-raw-mismatch','show-prior-owner','protected-native','protected-raster','protected-link','protected-vector','protected-caller','protected-unclassified','protected-source-opacity','protected-source-host','protected-source-mixed-ink','protected-source-shared-owner','protected-source-backing','protected-source-ink','protected-source-fringe','protected-source-no-delta','recorded-unavailable','recorded-range-held','recorded-fringe-held','recorded-candidate-held','recorded-original-held','local-zero-support','local-multiple-support','local-foreign','local-vector','local-blocked','local-selected-ink','local-unclassified']);
export function ordinaryPhysicalFirstRefusalStage(ordinal,reason){return Number.isSafeInteger(ordinal)&&ordinal>=0&&physicalFirstRefusalReasons.has(reason)?'ordinary-first-refusal-owner-'+ordinal+'-'+reason+'-held':null;}
function physicalFirstRefusalCurrent(stage){const m=typeof stage==='string'&&/^ordinary-first-refusal-owner-(0|[1-9][0-9]*)-([a-z-]+)-held$/u.exec(stage);return !!m&&ordinaryPhysicalFirstRefusalStage(Number(m[1]),m[2])===stage;}
// Content-free exception stage: only the closed error class and the last
// observed safe local checkpoint; never an error message, stack or source.
const localExceptionCheckpoints=new Set(['begin','natural-target-current','prepared','selected-omission-recorded-show-current','selected-omission-source-current','selected-source-backing-current','separate-figure-label-target-current','shared-clean-current','shared-mark-source-current','shared-selected-clean-current','shared-show-clean-token-held','shared-show-retained-text-current','shared-show-slice-current','source-lines-current','source-neighbor-preserved','trace-nonzero-mode-held','trademark-marker-source-current','flexible-authored-current','numbered-procedure-role-current']);
const localExceptionKinds=new Set(['reference-error','type-error','range-error','syntax-error','abort-error','allocation-error','dom-error','error','unknown']);
export const ordinaryLocalExceptionCheckpoint=stage=>localExceptionCheckpoints.has(stage);
export function ordinaryLocalExceptionKind(error){
 try{if(error instanceof ReferenceError)return 'reference-error';if(error instanceof TypeError)return 'type-error';if(error instanceof RangeError)return 'range-error';if(error instanceof SyntaxError)return 'syntax-error';if(typeof DOMException==='function'&&error instanceof DOMException){return error.name==='AbortError'?'abort-error':error.name==='QuotaExceededError'?'allocation-error':'dom-error';}return error instanceof Error?'error':'unknown';}catch{return 'unknown';}
}
export function ordinaryAuthoredOwnerExceptionStage(ordinal,kind,checkpoint){
 return Number.isSafeInteger(ordinal)&&ordinal>=0&&localExceptionKinds.has(kind)&&localExceptionCheckpoints.has(checkpoint)?'local-authored-owner-'+ordinal+'-exception-'+kind+'-after-'+checkpoint+'-held':null;
}
const localExceptionStage=stage=>{const m=typeof stage==='string'&&/^local-authored-owner-(0|[1-9][0-9]*)-exception-([a-z-]+)-after-([a-z-]+)-held$/u.exec(stage);return !!m&&ordinaryAuthoredOwnerExceptionStage(Number(m[1]),m[2],m[3])===stage;};
const countedOwnerStage=/^ordinary-owner-(0|[1-9][0-9]*)-bom-(?:committed|natural-(?:reserved|committed|held)|(?:source|native-owner|link|geometry|separator|anchor|blocker|right|dimensions|white|fit|target|stamp|exception|neighbor)-held)$/u;
export const isRetainedPhysicalStage=stage=>retainedPhysicalStages.has(stage)||typeof stage==='string'&&Number.isSafeInteger(Number(countedOwnerStage.exec(stage)?.[1]))||isOrdinaryAuthoredOwnerRefusal(stage)||localExceptionStage(stage)||physicalFirstRefusalCurrent(stage)||typeof stage==='string'&&Number.isSafeInteger(Number((retainedOwnerRefusal.exec(stage)??retainedOwnerFringe.exec(stage))?.[1]));
// Exact onHold reasons emitted by reflowOrdinaryLocalTarget and prefixed
// by the actual local multiline caller. No arbitrary error/detail strings.
export const ordinaryLocalTargetFitHoldStages=Object.freeze(['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','alpha-crop-edge','alpha-protected','alpha-source-stale','alpha-no-vacancy','exception'].map(reason=>'local-multiline-target-fit-'+reason+'-held'));
const stages=new Set([...ordinaryFastHoldStages,...retainedPhysicalStages,...ordinaryLocalTargetFitHoldStages,
  'cover-enter','cover-end','cover-supplement-enter','cover-supplement-end','cover-terminal-enter','cover-terminal-end',
  'ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-native-deferred','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-compose-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end',
  'ui-layout-ordinary-bom-group-eligible','ui-layout-ordinary-bom-fit-current','ui-layout-ordinary-bom-fit-held',
  'ordinary-inline-owner-source-held','ordinary-inline-authored-owner-attempted','local-multiline-inline-authored-source-held','direct-export-enter','ordinary-fast-begin','ordinary-fast-source-ready','ordinary-fast-target-ready','ordinary-fast-committed','ordinary-fast-layout-current','adaptive-owner-loop-enter','local-multiline-start','local-multiline-end','white-paragraph-start','white-paragraph-end',
  'whole-source-enter','whole-source-end','whole-scene-enter','whole-scene-end','whole-vacancy-enter','whole-vacancy-end','whole-selected-render-enter','whole-selected-render-end','whole-source-delta-enter','whole-source-delta-end','whole-target-plan-enter','whole-target-plan-end','whole-output-proof-enter','whole-output-proof-end',
  'shared-source-enter','shared-source-end','shared-selected-render-enter','shared-selected-render-end','shared-source-delta-enter','shared-source-delta-end','shared-target-enter','shared-target-end','shared-output-proof-enter','shared-output-proof-end',
  'local-occupancy-enter','local-occupancy-end','local-plan-enter','local-plan-end','local-mask-enter','local-mask-end'
]);
export function ordinarySourceStage(stage){
 try{
  const opt=Object.getOwnPropertyDescriptor(globalThis,'__paperflowSourceStageDiagnostics');
  if(opt?.value!==true||typeof stage!=='string'||!stages.has(stage)&&!isRetainedPhysicalStage(stage)&&!preparedNativePreviewPhases.includes(stage))return;
  console.info('paperflow-source-stage',stage);
 }catch{/* Passive observation only; never changes route or current proof. */}
}

// Optional mixed-background counters only. Fixed schema excludes text, paths,
// absolute geometry, pixels, arbitrary error strings and document identity.
const mixedFitReasons=new Set(['backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','alpha-crop-edge','alpha-protected','alpha-source-stale','alpha-no-vacancy','complete','exception']);
export function ordinaryMixedFitDiagnostic({segment,reason,supports,sourceWritable,blocked,measured}={}){
 try{
  if(Object.getOwnPropertyDescriptor(globalThis,'__paperflowSourceStageDiagnostics')?.value!==true||!['white','yellow','other'].includes(segment)||!mixedFitReasons.has(reason))return;
  if(![supports,sourceWritable,blocked,measured].every(n=>Number.isSafeInteger(n)&&n>=0))return;
  console.info('paperflow-mixed-fit',JSON.stringify({segment,reason,supports,sourceWritable,blocked,measured}));
 }catch{/* observation does not change placement */}
}

// Opaque short-lived owner IDs, never source characters, targets or hashes.
export function ordinaryStyleScopeWitness(phase,detail){
 try{
  if(!/^ui-layout-ordinary-fast-source-style-(?:p[467]|refusal-reused)$/u.test(phase)||!detail||Object.keys(detail).length!==4)return null;
  const {ordinal,session,scope,selected}=detail;
  if(![ordinal,session,scope,selected].every(Number.isSafeInteger)||ordinal<0||session<1||scope<1||selected<1)return null;
  return {ordinal,session,scope,selected};
 }catch{return null;}
}

// Passive monotonic UI phase pairs for the existing ordinary owner route.
// Only ordinal and closed phase survive; no document content is emitted.
export const atomicOrdinaryAdmissionPhases=Object.freeze(['route-start','route-end','session-start','session-end'].map(r=>'ui-layout-atomic-ordinary-'+r));
const atomicOrdinarySupplementBoundaries=Object.freeze(['source','scene','vacancy','selected-render','source-delta','target-plan','target-occupancy','target-fit','target-mask','output-proof'].flatMap(kind=>['enter','end'].map(edge=>'whole-'+kind+'-'+edge)));
const atomicSupplementPhaseSet=new Set(atomicOrdinarySupplementBoundaries);
export function atomicOrdinarySupplementBoundaryPhase(stage){
 if(!atomicSupplementPhaseSet.has(stage))return null;
 return 'ui-layout-ordinary-owner-atomic-supplement-'+stage.replace(/-enter$/u,'-start');
}
export const ordinaryOwnerTimingStages=Object.freeze([...['owner','transaction','figure-caption','white-procedure','white-island','near-caption','source-plane','source-font','style','stamp','atomic-supplement'].flatMap(kind=>['start','end'].map(edge=>'ui-layout-ordinary-owner-'+kind+'-'+edge)),...atomicOrdinarySupplementBoundaries.map(atomicOrdinarySupplementBoundaryPhase)]);
const ordinaryOwnerTimingStageSet=new Set(ordinaryOwnerTimingStages);
export function ordinaryOwnerTimingWitness(phase,detail){
 try{if(!ordinaryOwnerTimingStageSet.has(phase)||!detail||Object.keys(detail).length!==1||!Number.isSafeInteger(detail.ordinal)||detail.ordinal<0)return null;return {ordinal:detail.ordinal};}catch{return null;}
}
