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
const sealed=h(corrections)==='685eba7dd5ac9efd372bd9c352b8f13c6c8cde69661e9a56fc59dc8bb837397f';
const records=sealed?corrections:[];
const bounded=(b,w,v)=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&0<=b[0]&&0<=b[1]&&b[0]<b[2]&&b[1]<b[3]&&b[2]<=w&&b[3]<=v;
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const intersect=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
const normalizeIpa=t=>t.replace(/異丙醇（IPA）/gu,'IPA').replace(/\s+/gu,'');
// The same independently checked KLA manual paragraph has two native
// reading rows; the corrected complete source is learned as one group.
// These old partial readings are never admitted as standalone new meanings.
const cursor725Sources=['7.2.5 An average measurement may be made by splitting each cursor line into two lines each which','measures an average height between the two cursor lines.'];
const cursor725Old=['7.2.5 平均測量值可將每條游標線分割成兩條線,每個線各可進行','測量兩行游標之間的平均高度。'];
const cursor725New=['7.2.5 進行平均量測時，可將每條游標線拆分為兩條，','分別量測每組兩條游標線之間的平均高度。'];
const cursor725Page=(edition,page)=>edition==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'&&page===4||edition==='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3'&&page===5;
// This exact cross-page source sentence is continuous; the first/last rendered
// lines were corrected in place, leaving other paragraph lines unchanged.
const cornellMaskHistory={"1":{"ordinal":7,"source":"This reduced the final mask cost as only one high-precision copy of the die had to be made on a reticle, usually at a larger size, which would then be projection printed onto another photomask to form the final mask layout. The early tools were hand-operated and had limited precision compared to later versions. These evolved into programmable laser interferometer-controlled","oldTarget":"這降低了最終光罩的成本，因為只需製作一份高精度晶粒圖案，通常以較大的尺寸製成光罩，再投影曝光至另一片光罩，形成最終光罩版圖。早期機台由人工操作，精度不及後來的版本。這些機台後來發展成可程式化的雷射干涉儀控制系統","target":"這降低了最終光罩的成本，因為只需製作一份高精度晶粒圖案，通常以較大的尺寸製成光罩，再投影曝光至另一片光罩，形成最終光罩版圖。早期機台由人工操作，精度不及後來的版本。這些機台後來發展為由雷射干涉儀控制的可程式化"},"2":{"ordinal":0,"source":"exposure systems for mask making, first by using a master reticle, and eventually using a programmable rotatable multiple blade system to print rectangles of varying size; this system was called a Pattern Generator. These rectangles were stitched together to make almost any shape on the mask, although no true curves were possible; these were approximated using many overlaid rotated edges.","oldTarget":"用於製作光罩的曝光系統起初使用主光罩，最後則使用可程式化的旋轉多刀片系統，曝光出不同尺寸的矩形；此系統稱為圖案產生器。這些矩形拼接後，幾乎能在光罩形成任何形狀，但無法形成真正的曲線，需以多個疊加的旋轉邊緣近似。","target":"光罩製作曝光系統，起初使用主光罩，後來則使用可程式化的旋轉多刀片系統，曝光出不同尺寸的矩形；此系統稱為圖案產生器。這些矩形拼接後，幾乎能在光罩形成任何形狀，但無法形成真正的曲線，需以多個疊加的旋轉邊緣近似。"}};
const cornellMaskHistoryPage=(edition,page)=>edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&Object.hasOwn(cornellMaskHistory,page);
function currentTerminologyChange(source,old,target,pageLines,edition,page,ordinal){
 if(cornellMaskHistoryPage(edition,page)){const r=cornellMaskHistory[page];return ordinal===r.ordinal&&source===r.source&&pageLines[ordinal]===r.source&&old===r.oldTarget&&target===r.target&&printedNumericInvariant(source,target).exact;}
 if(cursor725Page(edition,page)&&ordinal>=17&&ordinal<=18&&same(pageLines.slice(17,19),cursor725Sources)){const i=ordinal-17;return source===cursor725Sources[i]&&old===cursor725Old[i]&&target===cursor725New[i]&&printedNumericInvariant(source,target).exact;}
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
  if(cursor725Page(pack.rawSHA,page)&&(!same(pack.body?.[page-1]?.lines?.slice(17,19),cursor725Sources)||!same(pack.nativeSkeleton?.[page-1]?.units?.slice(17,19).map(u=>u.orig),cursor725Sources)))return null;
  if(cornellMaskHistoryPage(pack.rawSHA,page)){const r=cornellMaskHistory[page];if(pack.body?.[page-1]?.lines?.[r.ordinal]!==r.source||pack.nativeSkeleton?.[page-1]?.units?.[r.ordinal]?.orig!==r.source)return null;}
  if(p.schema!=='exact-inherited-local-terminology-v1'||p.sourceOnly!==true||p.automaticStore!==false||p.paintAuthority!==false||p.saveAuthority!==false||p.productMountedAfterCorrection!==false||p.exteriorChanged!==0||p.foreignChanged!==0||!Number.isSafeInteger(p.totalChanged)||p.totalChanged<=0||p.priorArchiveProofSHA!==prior.proofSHA||p.priorBeforeSHA!==q.beforeSHA||p.priorAfterSHA!==q.afterSHA||p.afterSHA===q.afterSHA||![p.afterSHA,p.priorAfterSHA,p.priorBeforeSHA].every(digest)||W!==q.width||H!==q.height||!Array.isArray(p.rows)||!p.rows.length||prior.effectiveSourceVariant||prior.concealedOrdinals?.length||prior.body.unresolved?.some(Boolean))return null;
  const existingGroups=readOrdinaryArchiveProjectedGroups(prior.body),groupMembers=new Set((existingGroups??[]).flatMap(g=>g.ordinals));let body=structuredClone(prior.body);const rows=structuredClone(prior.rows),seen=new Set();let changes=0;
  for(const r of p.rows){
   const i=r.ordinal,rr=rows.find(a=>a.rowId===i);
   if(!Number.isSafeInteger(i)||seen.has(i)||groupMembers.has(i)||!rr||!same(rr.memberOrdinals,[i])||rr.source!==r.source||body.lines[i]!==r.source||sha(r.source)!==r.sourceSHA||rr.translation!==r.oldTarget||body.result[i]!==r.oldTarget||sha(r.oldTarget)!==r.oldTargetSHA||sha(r.target)!==r.targetSHA||!same(rr.boxes,r.oldBoxes)||!currentTerminologyChange(r.source,r.oldTarget,r.target,body.lines,pack.rawSHA,page,i)||!bounded(r.localRect,W,H)||!Array.isArray(r.boxes)||r.boxes.length!==1||r.boxes.some(b=>!bounded(b,W,H)||!contains(r.localRect,b))||![r.priorCropSHA,r.afterCropSHA,r.originalTargetCropSHA,r.targetCropSHA].every(digest)||r.priorCropSHA===r.afterCropSHA||r.originalTargetCropSHA===r.targetCropSHA||!Number.isSafeInteger(r.actualChangedPixels)||r.actualChangedPixels<=0||r.actualChangedPixels>area(r.localRect)||!Number.isSafeInteger(r.targetInkPixels)||r.targetInkPixels<8||r.targetInkPixels>area(r.boxes[0])||!Number.isSafeInteger(r.originalTargetChangedPixels)||r.originalTargetChangedPixels<=0||r.originalTargetChangedPixels>area(r.boxes[0]))return null;
   const graphicRows=Array.isArray(q.graphics)?q.graphics:(cursor725Page(pack.rawSHA,page)||cornellMaskHistoryPage(pack.rawSHA,page))&&q.graphics?.kind==='native-vector-text'?[]:q.graphics==null?[]:null;if(!graphicRows)return null;
   const occupied=rows.filter(a=>a!==rr).flatMap(a=>a.boxes),graphics=graphicRows.flatMap(a=>a.region?[a.region]:a.boxes??[]),photos=(q.photos??[]).map(a=>a.rect??a.interiorPixelBox);
   if(r.boxes.some(b=>[...occupied,...graphics,...photos].some(a=>intersect(a,b))))return null;
   changes+=r.actualChangedPixels; seen.add(i);body.result[i]=r.target;rr.translation=r.target;rr.boxes=structuredClone(r.boxes);
  }
  if(changes!==p.totalChanged)return null;
  if(existingGroups?.length){body=cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(prior.body,p.rows);if(!body)return null;}
  return {...prior,body,rows,proofSHA:h(p),record:{...q,afterSHA:p.afterSHA,localTerminologyCorrection:p,priorArchiveProofSHA:prior.proofSHA}};
 }catch{return null;}
}
