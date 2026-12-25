// Refusal-only observation. No source text, URLs, geometry, pixel bytes,
// model output or new placement authority is exposed through this channel.
const workerHeadingStages=new Set([
 'heading-reading-held','heading-single-row-held','heading-source-bound','heading-scope-held','heading-omission-resource-held',
 'heading-omission-frame-held','heading-visible-resource-held','heading-carrier-resource-held','heading-visible-pixel-held','heading-final-pixel-held','heading-carrier-pixel-held','heading-backing-held','heading-ink-role-held',
 ...['shape','foreign','shared','ink-count'].flatMap(r=>['heading-omission-'+r,'heading-visible-'+r,'heading-final-'+r])
]);
export const isRasterHeadingWorkerStage=v=>typeof v==='string'&&workerHeadingStages.has(v);
const workerStages=new Set(['not-dispatched','request-admission','worker-request','source-page','source-layout-bind','typed-reading','source-omission','omission-source-seal','omission-source-resource','omission-raw-slot-budget','omission-native-transcript','omission-native-transcript-unavailable','omission-source-glyph-group','omission-raw-slot-probe','omission-numeric-omission','omission-native-omission-proved','omission-raster','visible-paint','visible-source-font-probe','visible-fit-floor','visible-ink-boundary','visible-ink-density','visible-encoding','search-layer','independent-reopen','native-readback','pixel-proof','worker-timeout','worker-reply-admission']);
const pageStages=new Set(['not-dispatched','source-frame','source-frame-rejected','worker-verified','display-worker-proof-unavailable','mixed-legacy-source-transaction','mixed-scoped-plan-drift','display-work-unit-budget','display-worker-source-size']);
const hostStages=new Set(['not-attempted','direct-witness-held','direct-witness-shape','direct-witness-geometry','direct-witness-foreign-exterior','direct-witness-row-ink','direct-witness-readback','direct-witness-proved','post-stamp-witness-held','generic-stamp-overlap','host-composition-exception','host-reopen','host-native-transcript-drift','host-protected-pixels','host-reproof-verified','host-reproof-exception']);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
export function publicRasterHeadingDiagnostic(value){
 try{
  const page=own(value,'page'),fallback=own(value,'fallback'),enabled=own(value,'enabled'),direct=own(value,'direct');
  if(!Number.isSafeInteger(page)||page<1||page>24||[fallback,enabled,direct].some(v=>typeof v!=='boolean'))return null;
  const out={page,fallback,enabled,direct};
  for(const k of ['closed','targetMatch','candidates','matched','rawFailed','sourceBound','retained','placed']){
   const v=own(value,k);if(!Number.isSafeInteger(v)||v<0||v>300)return null;out[k]=v;
  }
  if(out.targetMatch>out.closed||out.sourceBound>out.rawFailed||out.retained>out.sourceBound||out.placed>out.retained)return null;
  const pick=(k,set)=>set.has(own(value,k))?own(value,k):'other-held';
  out.pageStage=pick('pageStage',pageStages);out.host=pick('host',hostStages);
  out.workerStage=isRasterHeadingWorkerStage(own(value,'workerStage'))?own(value,'workerStage'):pick('workerStage',workerStages);
  return out;
 }catch{return null;}
}
