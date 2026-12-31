// Exact independently reviewed local updates of already-authenticated archive
// pixels. The historical source receipt is immutable. No native/Save/store
// approval; any stale source, row, local proof or image aborts reuse.
import corrections from './retained-local-terminology-corrections.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {repairPrintedAbrasiveGrades,normalizeEmbeddedDiamondGrade} from './printed-abrasive-grade.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {readOrdinaryArchiveProjectedGroups,cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits} from './ordinary-archive-body.mjs';

const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sealed=h(corrections)==='9cc57562d79a1988699234a874f843930117497c60d7e29b50090acb6b202620';
const records=sealed?corrections:[];
const bounded=(b,w,v)=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&0<=b[0]&&0<=b[1]&&b[0]<b[2]&&b[1]<b[3]&&b[2]<=w&&b[3]<=v;
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const intersect=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
const normalizeIpa=t=>t.replace(/異丙醇（IPA）/gu,'IPA').replace(/\s+/gu,'');
function currentTerminologyChange(source,old,target,pageLines){
 // The exact paired cleaning photo label is source contextual, not a
 // global translation of temporal Before. Preserve all prior evidence.
 if(source==='Before'&&old==='之前'&&target==='清潔前'&&projectRequiredTerminology(source,old,new Map(),{nativePageLines:pageLines})===target&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&exactBrandOrder(source,old)===exactBrandOrder(source,target))return true;
 if(source===old||old===target||projectRequiredTerminology(source,old,new Map())!==target||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target)||!admitsDomainSentence(source,target))return false;
 // Only the requested printed-grade spelling and already-required chemical
 // expansion may change. The old authenticated reading (including exact
 // model/SKU/brand occurrence order) is otherwise retained. This also permits
 // a prior natural second reference to the same branded cloth in Chinese.
 const grades=normalizeEmbeddedDiamondGrade(source,repairPrintedAbrasiveGrades(source,old));
 return normalizeIpa(grades)===normalizeIpa(target)&&exactBrandOrder(source,old)===exactBrandOrder(source,target);
}
export function applyInheritedLocalTerminologyCorrection(pack,page,prior){
 try{
  if(!sealed)return null;
  const matches=records.filter(r=>r.edition===pack?.rawSHA&&r.page===page);
  if(!matches.length)return prior;
  if(matches.length!==1||!prior)return null;
  const p=matches[0],q=prior.record,W=p.width,H=p.height;
  if(p.schema!=='exact-inherited-local-terminology-v1'||p.sourceOnly!==true||p.automaticStore!==false||p.paintAuthority!==false||p.saveAuthority!==false||p.productMountedAfterCorrection!==false||p.exteriorChanged!==0||p.foreignChanged!==0||!Number.isSafeInteger(p.totalChanged)||p.totalChanged<=0||p.priorArchiveProofSHA!==prior.proofSHA||p.priorBeforeSHA!==q.beforeSHA||p.priorAfterSHA!==q.afterSHA||p.afterSHA===q.afterSHA||![p.afterSHA,p.priorAfterSHA,p.priorBeforeSHA].every(digest)||W!==q.width||H!==q.height||!Array.isArray(p.rows)||!p.rows.length||prior.effectiveSourceVariant||prior.concealedOrdinals?.length||prior.body.unresolved?.some(Boolean))return null;
  const existingGroups=readOrdinaryArchiveProjectedGroups(prior.body),groupMembers=new Set((existingGroups??[]).flatMap(g=>g.ordinals));let body=structuredClone(prior.body);const rows=structuredClone(prior.rows),seen=new Set();let changes=0;
  for(const r of p.rows){
   const i=r.ordinal,rr=rows.find(a=>a.rowId===i);
   if(!Number.isSafeInteger(i)||seen.has(i)||groupMembers.has(i)||!rr||!same(rr.memberOrdinals,[i])||rr.source!==r.source||body.lines[i]!==r.source||sha(r.source)!==r.sourceSHA||rr.translation!==r.oldTarget||body.result[i]!==r.oldTarget||sha(r.oldTarget)!==r.oldTargetSHA||sha(r.target)!==r.targetSHA||!same(rr.boxes,r.oldBoxes)||!currentTerminologyChange(r.source,r.oldTarget,r.target,body.lines)||!bounded(r.localRect,W,H)||!Array.isArray(r.boxes)||r.boxes.length!==1||r.boxes.some(b=>!bounded(b,W,H)||!contains(r.localRect,b))||![r.priorCropSHA,r.afterCropSHA,r.originalTargetCropSHA,r.targetCropSHA].every(digest)||r.priorCropSHA===r.afterCropSHA||r.originalTargetCropSHA===r.targetCropSHA||!Number.isSafeInteger(r.actualChangedPixels)||r.actualChangedPixels<=0||r.actualChangedPixels>area(r.localRect)||!Number.isSafeInteger(r.targetInkPixels)||r.targetInkPixels<8||r.targetInkPixels>area(r.boxes[0])||!Number.isSafeInteger(r.originalTargetChangedPixels)||r.originalTargetChangedPixels<=0||r.originalTargetChangedPixels>area(r.boxes[0]))return null;
   const occupied=rows.filter(a=>a!==rr).flatMap(a=>a.boxes),graphics=(q.graphics??[]).flatMap(a=>a.region?[a.region]:a.boxes??[]),photos=(q.photos??[]).map(a=>a.rect??a.interiorPixelBox);
   if(r.boxes.some(b=>[...occupied,...graphics,...photos].some(a=>intersect(a,b))))return null;
   changes+=r.actualChangedPixels; seen.add(i);body.result[i]=r.target;rr.translation=r.target;rr.boxes=structuredClone(r.boxes);
  }
  if(changes!==p.totalChanged)return null;
  if(existingGroups?.length){body=cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(prior.body,p.rows);if(!body)return null;}
  return {...prior,body,rows,proofSHA:h(p),record:{...q,afterSHA:p.afterSHA,localTerminologyCorrection:p,priorArchiveProofSHA:prior.proofSHA}};
 }catch{return null;}
}
