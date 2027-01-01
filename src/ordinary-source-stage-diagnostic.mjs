// Development-only diagnostic, disabled unless the isolated test page owns
// an explicit boolean opt-in. A console event is sent immediately, before
// the next synchronous source/placement operation can block the event loop.
// Closed stage names only: no document identity, text, geometry, pixels,
// arbitrary caller-provided text, or persistence. Never changes authority.
const stages=new Set([
  'cover-enter','cover-end','cover-supplement-enter','cover-supplement-end','cover-terminal-enter','cover-terminal-end',
  'ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-native-deferred','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-end','ui-layout-compose-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end',
  'ui-layout-ordinary-bom-group-eligible','ui-layout-ordinary-bom-fit-current','ui-layout-ordinary-bom-fit-held',
  'direct-export-enter','ordinary-fast-begin','ordinary-fast-source-ready','ordinary-fast-target-ready','ordinary-fast-committed','ordinary-fast-layout-current','adaptive-owner-loop-enter','local-multiline-start','local-multiline-end','white-paragraph-start','white-paragraph-end',
  'whole-source-enter','whole-source-end','whole-scene-enter','whole-scene-end','whole-vacancy-enter','whole-vacancy-end','whole-selected-render-enter','whole-selected-render-end','whole-source-delta-enter','whole-source-delta-end','whole-target-plan-enter','whole-target-plan-end','whole-output-proof-enter','whole-output-proof-end',
  'shared-source-enter','shared-source-end','shared-selected-render-enter','shared-selected-render-end','shared-source-delta-enter','shared-source-delta-end','shared-target-enter','shared-target-end','shared-output-proof-enter','shared-output-proof-end',
  'local-occupancy-enter','local-occupancy-end','local-plan-enter','local-plan-end','local-mask-enter','local-mask-end'
]);
export function ordinarySourceStage(stage){
 try{
  const opt=Object.getOwnPropertyDescriptor(globalThis,'__paperflowSourceStageDiagnostics');
  if(opt?.value!==true||typeof stage!=='string'||!stages.has(stage))return;
  console.info('paperflow-source-stage',stage);
 }catch{/* Passive observation only; never changes route or current proof. */}
}
