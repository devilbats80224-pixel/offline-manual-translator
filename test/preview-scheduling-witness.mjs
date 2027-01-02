import {atomicPrimaryHostPreviewPhases} from '../src/pdf-native-atomic-primary-wire.mjs';
import {preparedNativePreviewPhases,ordinaryFastHoldStages,ordinaryStyleScopeWitness,ordinaryOwnerTimingWitness,ordinaryOwnerTimingStages,atomicIntentHoldStages,atomicOrdinaryAdmissionPhases,adaptiveFinalGuardStages} from '../src/ordinary-source-stage-diagnostic.mjs';
// Passive bounded preview trace. The test collector runs outside the page,
// so a blocked renderer cannot erase its last confirmed phase by refusing
// the later evaluate. No document content or arbitrary strings pass.
export const previewSchedulingPhases=Object.freeze([...preparedNativePreviewPhases.map(stage=>'ui-layout-'+stage),...atomicPrimaryHostPreviewPhases,...ordinaryOwnerTimingStages,...atomicIntentHoldStages,...atomicOrdinaryAdmissionPhases,...adaptiveFinalGuardStages,...ordinaryFastHoldStages.map(stage=>'ui-layout-'+stage),'ui-layout-atomic-background-deferred','ui-layout-atomic-intent-current','ui-layout-atomic-intent-held','ui-layout-atomic-worker-start','ui-layout-atomic-worker-end','ui-layout-atomic-worker-held','ui-layout-atomic-host-start','ui-layout-atomic-host-proved','ui-layout-atomic-host-held','ui-layout-atomic-incompatible','ui-selected','ui-figure-start','ui-figure-end','ui-generation-start','ui-generation-end','ui-adaptive-cover-start','ui-adaptive-cover-end','ui-damaged-cover-start','ui-damaged-cover-end','ui-direct-request','ui-direct-queued','ui-direct-enter','ui-prior-retired','ui-background-drain-start','ui-background-drain-end','ui-active-drain-start','ui-active-drain-end','ui-direct-export-start','ui-direct-export-end','ui-preview-export-cancelled','ui-direct-generation-held','ui-direct-proof-descriptor-held','ui-direct-proof-adaptive-cover-held','ui-direct-proof-adaptive-current-held','ui-direct-proof-damaged-cover-held','ui-direct-proof-damaged-current-held','ui-direct-proof-exception-held','ui-direct-region-held','ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-remainder-start','ui-layout-ordinary-remainder-end','ui-layout-ordinary-initial-groups-start','ui-layout-ordinary-initial-groups-end','ui-layout-ordinary-row-loop-start','ui-layout-ordinary-row-loop-end','ui-layout-ordinary-end','ui-layout-compose-end','ui-direct-return','ui-fallback-queued','ui-fallback-export-start','ui-fallback-export-end','ui-frame-mount-start','ui-frame-mounted','ui-first-paint','ui-completion-audit-start','ui-completion-audit-end','ui-stale','ui-error','ui-finished','ui-ordinary-prior-input-held','ui-ordinary-prior-current','ui-ordinary-prior-mount-held','ui-layout-ordinary-base-context-held','ui-layout-source-plane-route-current','ui-layout-source-plane-cache-current','ui-layout-source-plane-cache-held','ui-layout-adaptive-owner-loop-enter','ui-layout-ordinary-fast-begin','ui-layout-ordinary-fast-source-ready','ui-layout-ordinary-fast-target-ready','ui-layout-ordinary-fast-committed','ui-layout-adaptive-owner-body-carry-current','ui-layout-adaptive-owner-body-carry-prior-token-held','ui-layout-adaptive-owner-prepare-current','ui-layout-adaptive-owner-prepare-held','ui-layout-adaptive-owner-compose-current','ui-layout-adaptive-owner-compose-held']);
export function installPreviewSchedulingTrace(allowedPhases){
 const allowed=new Set(allowedPhases),rows=[];
 Object.defineProperty(window,'__qaPreviewSchedulingPhases',{value:()=>rows.slice()});
 document.addEventListener('paperflow-preview-ui-phase',e=>{
  const {page,ticket,phase,at}=e.detail??{};
  if(e.target?.id!=='pdf-compare-stage'||!allowed.has(phase)||!Number.isSafeInteger(page)||page<1||page>400||!Number.isSafeInteger(ticket)||ticket<1||!Number.isSafeInteger(at)||at<0||at>Math.floor(performance.now()))return;
  const raw=e.detail?.styleOwner,rawTiming=e.detail?.timingOwner;let styleOwner=null,timingOwner=null;
  if(rawTiming!==undefined&&rawTiming&&Object.keys(rawTiming).length===1&&/^ui-layout-ordinary-owner-[a-z-]+-(?:start|end)$/u.test(phase)&&Number.isSafeInteger(rawTiming.ordinal)&&rawTiming.ordinal>=0)timingOwner={ordinal:rawTiming.ordinal};
  if(rawTiming!==undefined&&!timingOwner||phase.startsWith('ui-layout-ordinary-owner-')&&!timingOwner||raw!==undefined&&rawTiming!==undefined)return;
  if(raw!==undefined&&/^ui-layout-ordinary-fast-source-style-(?:p[467]|refusal-reused)$/u.test(phase)&&raw&&Object.keys(raw).length===4){
   const {ordinal,session,scope,selected}=raw;if([ordinal,session,scope,selected].every(Number.isSafeInteger)&&ordinal>=0&&session>=1&&scope>=1&&selected>=1)styleOwner={ordinal,session,scope,selected};
  }
  if(raw!==undefined&&!styleOwner)return;
  const row={page,ticket,phase,at,...(styleOwner?{styleOwner}:{}),...(timingOwner?{timingOwner}:{})};rows.push(row);if(rows.length>24){const pinned=[...rows.filter(r=>/^ui-layout-atomic-intent-(?!held$|current$)[a-z-]+-held$/u.test(r.phase)).slice(-2),...rows.filter(r=>/^ui-layout-atomic-proof-host-(?:proved|[a-z-]+-held|[a-z-]+-exception)$/u.test(r.phase)).slice(-1)];rows.splice(rows.findIndex(r=>!pinned.includes(r)),1);}
  try{console.debug('paperflow-qa-preview-phase:'+JSON.stringify(row));}catch{}
 },true);
}
const allowed=new Set(previewSchedulingPhases);
export function recordPreviewSchedulingConsole(rows,text){
 const prefix='paperflow-qa-preview-phase:';
 try{
  if(!Array.isArray(rows)||typeof text!=='string'||text.length>350||!text.startsWith(prefix))return false;
  const q=JSON.parse(text.slice(prefix.length));
  if(!q||![4,5].includes(Object.keys(q).length)||!allowed.has(q.phase)||!Number.isSafeInteger(q.page)||q.page<1||q.page>400||!Number.isSafeInteger(q.ticket)||q.ticket<1||!Number.isSafeInteger(q.at)||q.at<0||q.at>3600000)return false;
  const styleOwner=ordinaryStyleScopeWitness(q.phase,q.styleOwner),timingOwner=ordinaryOwnerTimingWitness(q.phase,q.timingOwner);
  if(Object.keys(q).length===5&&!styleOwner&&!timingOwner||Object.keys(q).length===4&&(q.styleOwner!==undefined||q.timingOwner!==undefined)||q.styleOwner!==undefined&&q.timingOwner!==undefined||ordinaryOwnerTimingStages.includes(q.phase)&&!timingOwner)return false;
  rows.push({page:q.page,ticket:q.ticket,phase:q.phase,at:q.at,...(styleOwner?{styleOwner}:{}),...(timingOwner?{timingOwner}:{})});if(rows.length>24){const pinned=[...rows.filter(r=>atomicIntentHoldStages.includes(r.phase)).slice(-2),...rows.filter(r=>/^ui-layout-atomic-proof-host-(?:proved|[a-z-]+-held|[a-z-]+-exception)$/u.test(r.phase)).slice(-1)];rows.splice(rows.findIndex(r=>!pinned.includes(r)),1);}return true;
 }catch{return false;}
}
