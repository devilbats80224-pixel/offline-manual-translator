import {readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
// Scheduling only: snapshots and current source custody are supplied by the
// independent page renderer. No translation, paint, or native Save authority.
export async function runOrdinaryVisualCompletion({pages,controller,costAt,capture,current,onPage}={}){
 if(!Array.isArray(pages)||!pages.length||new Set(pages).size!==pages.length||pages.some(p=>!Number.isSafeInteger(p)||p<1)||typeof capture!=='function'||typeof current!=='function'||!controller?.available||!controller?.observe)return null;
 let next=0,peak=0;const pending=new Map(),results=new Map();
 const live=()=>current()===true&&controller.current()===true;
 const activeBytes=()=>[...pending.keys()].reduce((n,i)=>n+(costAt?.(pages[i])?.bytes??0),0);
 try{
  while(live()&&(next<pages.length||pending.size)){
   const count=next<pages.length?controller.available({first:next,last:pages.length-1,costAt:i=>costAt?.(pages[i]),activeBytes:activeBytes(),activeCount:pending.size}):0;
   for(let n=0;n<count&&next<pages.length&&live();n++){
    const i=next++,page=pages[i],start=controller.now();
    pending.set(i,Promise.resolve().then(()=>capture(page,live)).then(frame=>({i,page,frame,elapsedMs:controller.now()-start}),()=>({i,page,frame:null,elapsedMs:controller.now()-start})));
   }
   peak=Math.max(peak,pending.size);if(!pending.size)break;
   const completed=await Promise.race(pending.values());pending.delete(completed.i);
   if(!live())break;
   let frame=completed.frame;try{if(frame?.page!==completed.page||frame.current()!==true)frame=null;}catch{frame=null;}
   results.set(completed.page,frame);await onPage?.(completed.page,frame,{peak,active:pending.size,elapsedMs:completed.elapsedMs});
   if(live())await controller.observe({elapsedMs:completed.elapsedMs,costs:[costAt?.(completed.page)],activeBytes:activeBytes()});
  }
 }finally{await Promise.allSettled(pending.values());}
 return {results,peak,stopped:!live()};
}
// Only genuine captured region search rows are supplied by the current frame.
// Exact joined members may represent a single translated paragraph. Reject
// ambiguous/overlapping membership and empty or malformed physical boxes.
const visualNorm=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
const physicalBoxes=boxes=>Array.isArray(boxes)&&boxes.length>0&&boxes.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3]);
export function ordinaryVisualBodyCoverage(rows,body){
 const matched=new Map(),search=new Set(),valid=i=>Number.isSafeInteger(i)&&i>=0&&i<(body?.lines?.length??0);
 for(const row of rows??[]){
  const members=row?.memberOrdinals??[row?.rowId];
  if(!Array.isArray(members)||!members.length||new Set(members).size!==members.length||!members.includes(row.rowId)||!members.every(valid)||!physicalBoxes(row.boxes)||typeof row.source!=='string'||typeof row.translation!=='string'||visualNorm(row.source)!==visualNorm(members.map(i=>body.lines[i]).join(' ')))continue;
  members.forEach(i=>search.add(i));
  if(visualNorm(row.translation)!==visualNorm(members.map(i=>body.result?.[i]).join(' ')))continue;
  for(const i of members)matched.set(i,matched.has(i)?null:row);
 }
 return {matched,search};
}
function ordinaryVisualBlockStatus(frame,body,image){
 const coverage=ordinaryVisualBodyCoverage(frame?.rows,body),layout=Array.isArray(frame?.layout)?frame.layout:[],overflow=Array.isArray(frame?.overflow)?frame.overflow:[],bodyMissing=[],bodyPlaced=[],bodyUnknown=[],bodyReadingHeld=[],imageMissing=[],imageUnknown=[],imageReadingHeld=[];
 const readingHeld=(source,target)=>{if(typeof target!=='string'||!visualNorm(target))return true;if(visualNorm(source)===visualNorm(target))return false;if(/[A-Za-z]/u.test(source)&&!/\p{Script=Han}/u.test(target))return true;const w=printedNumericInvariant(source,target);return !w.identifiersMatch||!w.valuesMatch||!w.operatorsMatch||!w.unitPairsMatch||!w.measurementsMatch;};
 const aligned=s=>Array.isArray(s?.lines)&&Array.isArray(s?.result)&&s.lines.length===s.result.length;
 const isUnknown=(s,i)=>s.unresolved?.[i]===true&&/[A-Za-z]/u.test(s.lines[i]??'');
 const pending=(source,target)=>overflow.filter(r=>r.page===frame?.page&&r.source===source&&r.translation===target&&r.state==='search-pending').length===1&&layout.filter(r=>r.page===frame?.page&&r.source===source&&r.translation===target&&r.state==='preview-only').length===1;
 if(aligned(body))for(const [i,source] of body.lines.entries()){
  const target=body.result[i];if(isUnknown(body,i)){bodyUnknown.push(i);continue;}
  if(!visualNorm(source))continue;
  const owner=coverage.matched.get(i),translated=visualNorm(source)!==visualNorm(target)&&/\p{Script=Han}/u.test(target??'');
  if(owner){if(readingHeld(owner.source,owner.translation)){bodyReadingHeld.push(i);continue;}if(visualNorm(owner.source)!==visualNorm(owner.translation)&&/\p{Script=Han}/u.test(owner.translation))bodyPlaced.push(i);continue;}
  if(frame?.hiddenBodyOrdinals?.includes(i))continue;
  if(readingHeld(source,target)){bodyReadingHeld.push(i);continue;}
  if(translated&&body.lines.filter((s,k)=>s===source&&body.result[k]===target).length===1&&pending(source,target)){bodyPlaced.push(i);continue;}
  bodyMissing.push(i);
 }
 const imageGroups=new Map();
 if(aligned(image))for(const [i,source] of image.lines.entries()){
  const target=image.result[i];if(isUnknown(image,i)){imageUnknown.push(i);continue;}
  if(!/[A-Za-z]/u.test(source)||source===target)continue;
  if(readingHeld(source,target)){imageReadingHeld.push(i);continue;}
  if(!/\p{Script=Han}/u.test(target??''))continue;
  const key=JSON.stringify([source,target]);if(!imageGroups.has(key))imageGroups.set(key,[]);imageGroups.get(key).push(i);
 }
 for(const [key,ordinals] of imageGroups){
  const [source,target]=JSON.parse(key),placed=layout.filter(r=>r.page===frame?.page&&['ocr-image-text-replaced','image-caption','verified-native-figure-caption'].includes(r.state)&&r.source===source&&r.translation===target);
  // One placement cannot satisfy two independent equal source labels. For
  // duplicates require distinct actual geometry (snapshot retains boxes).
  const owners=new Set(placed.flatMap(r=>physicalBoxes([r.sourceBox??r.box])?[JSON.stringify(r.sourceBox??r.box)]:[]));
  if(ordinals.length===1?placed.length<1:owners.size!==ordinals.length)imageMissing.push(...ordinals);
 }
 const review=image?.imageReview,reviewHeld=!!review&&(review.uncertain>0||review.untranslated>0||review.graphicSourceUnknown>0);
 const holds=overflow.filter(r=>r.state!=='search-pending'||!pending(r.source,r.translation));
 return {aligned:aligned(body)&&aligned(image),bodyMissing,bodyPlaced,bodyUnknown,bodyReadingHeld,imageMissing,imageUnknown,imageReadingHeld,coverage,reviewHeld,holds};
}
// Visible completion is not approval or native Save. Search-only pending
// requires the unique current visible record, not merely desired text.
export function ordinaryVisualPageComplete(frame,body,image){
 try{
  if(!frame||frame.partial===true||frame.current()!==true||!Array.isArray(frame.rows)||!Array.isArray(frame.overflow))return false;
  if(frame.archiveReceipt&&readVerifiedInstalledVisualArchive(frame.archiveReceipt,{page:frame.page,body,image})?.current())return true;
  const b=ordinaryVisualBlockStatus(frame,body,image);
  return b.aligned&&!b.reviewHeld&&!b.holds.length&&!b.bodyMissing.length&&!b.bodyUnknown.length&&!b.bodyReadingHeld.length&&!b.imageMissing.length&&!b.imageUnknown.length&&!b.imageReadingHeld.length;
 }catch{return false;}
}


// Bounded, content-free evidence of actual completed or held page work.
// The visible document remains the authority; these observations only identify
// the next source/placement work without needing another full render.
export function ordinaryVisualPageEvidence(page,frame,body,image,elapsedMs,stages=[],retainedReading=[]){
 const unknown=(section)=>Array.isArray(section?.lines)?section.lines.flatMap((s,i)=>section.unresolved?.[i]===true&&/[A-Za-z]/u.test(s)?[i]:[]):[];
 const match=(section,r)=>{if(!Array.isArray(section?.lines)||typeof r?.source!=='string')return [];return section.lines.flatMap((s,i)=>s===r.source&&section.result?.[i]===r.translation?[i]:[]);};
 const state=r=>['search-pending','output-reading-pending','unsupported-layout','image-overlap','style-unresolved','unresolved','image-caption-unplaced','native-paper-safety-unplaced'].includes(r?.state)?r.state:'other';
 const holdCount=Array.isArray(frame?.overflow)?frame.overflow.length:0,holds=Array.isArray(frame?.overflow)?frame.overflow.slice(0,256).map(r=>({state:state(r),body:match(body,r).slice(0,256),image:match(image,r).slice(0,256)})):[];
 const blocks=ordinaryVisualBlockStatus(frame,body,image),bodyUnknown=unknown(body),imageUnknown=unknown(image),covered=[...blocks.coverage.search].sort((a,b)=>a-b),placed=blocks.bodyPlaced;
 const retained=Array.isArray(retainedReading)?retainedReading.filter(g=>g?.current?.()===true&&g.page===page&&Array.isArray(g.indices)&&g.indices.every(i=>bodyUnknown.includes(i))):[],known=new Set(),review=new Set(),literal=new Set(),placement=new Set();
 for(const g of retained){const set=g.disposition==='reading-complete'?known:g.disposition==='reading-needs-review'?review:g.disposition==='literal'?literal:null;if(!set)continue;for(const i of g.indices){set.add(i);if(!blocks.coverage.matched.get(i))placement.add(i);}}
 const translationMissing=bodyUnknown.filter(i=>!known.has(i)&&!review.has(i)&&!literal.has(i));
 return {bodyTranslationMissing:translationMissing.slice(0,256),retainedReadingComplete:[...known],retainedReadingNeedsReview:[...review],retainedPrintedLiteral:[...literal],retainedPlacementPending:[...placement],page,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null,rendered:!!frame,partial:frame?.partial===true,...(frame&&/^[a-f0-9]{64}$/u.test(frame.pngSHA??'')&&/^[a-f0-9]{64}$/u.test(frame.originalPNGSHA??'')?{pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,width:frame.canvasWidth,height:frame.canvasHeight}:{}),bodyUnresolved:bodyUnknown.slice(0,256),imageUnresolved:imageUnknown.slice(0,256),bodyPlaced:placed.slice(0,256),bodySearchCovered:covered.slice(0,256),bodyPlacementMissing:blocks.bodyMissing.slice(0,256),bodyReadingHeld:blocks.bodyReadingHeld.slice(0,256),imageReadingHeld:blocks.imageReadingHeld.slice(0,256),imagePlacementMissing:blocks.imageMissing.slice(0,256),imageReviewHeld:blocks.reviewHeld,counts:{bodyUnresolved:bodyUnknown.length,imageUnresolved:imageUnknown.length,bodyPlaced:placed.length,bodySearchCovered:covered.length,holds:holdCount},holds,stages:stages.slice(0,48)};
}
export function ordinaryVisualStageEvidence(event,elapsedMs){
 const stage=event?.stage??event?.phase;
 if(typeof stage!=='string'||!Number.isFinite(elapsedMs))return null;
 const known=/^ui-layout-(?:enter|host-admitted|legacy-start|legacy-end|native-deferred|admission-end|compose-start|original-ready|ordinary-start|ordinary-end|compose-end|damaged-prepare-start|damaged-prepare-end|damaged-merge-start|damaged-merge-end)$/u;
 // Accept only closed categories; do not copy adaptive diagnostic payloads.
 const local=/^(?:ordinary-host-clean-(?:start|end|held)|ordinary-(?:native-carrier-deferred|progress-snapshot-(?:end|held)|final-(?:source|procedure|owner|worker|region|snapshot)-held)|white-paragraph-(?:ready|committed|target-ink-held|target-repeat-held|target-optical-(?:shape|backing|color-or-protected|source-scope|target-scope|counts|current)-held)|adaptive-target-fit(?:-current|-held)?|adaptive-owner-(?:prepare-current|prepare-held|compose-current|compose-held))$/u;
 const group=/^(?:selected-label-group|recovered-group|complete-supplement)-(?:source-ready|source-held|local-render-start|local-render-end|natural-fit-held|prepared|reading-held|crop-held|roles-held|uniform-role-held|source-host-held|lanes-held|current-held|target-held|exception-held|committed)$/u;
 const category=known.test(stage)||local.test(stage)||group.test(stage)?stage:stage==='compose-start'||stage==='compose-end'?stage:/(?:source|owner)-(?:held|prepare|ready|current|start|end)/u.test(stage)?'source-owner':/(?:target|fit)-(?:held|ready|current|start|end)/u.test(stage)?'target-fit':/(?:commit|compose|paint)-(?:held|ready|current|start|end)/u.test(stage)?'paint-commit':null;
 return category?{stage:category,elapsedMs:Math.max(0,Math.round(elapsedMs))}:null;
}

// A single resource window across documents, not a per-document multiplier.
// Each dispatch observes newly ready documents; use selected priority for the
// initial slot, then prefer a document not already using a lane.
export async function runSharedOrdinaryVisualCompletion({work,refresh=async()=>{},waitForChange,waitWhenEmpty,selected,controller,current,maximumActive=()=>2,capture,onPage,onActive=()=>{}}={}){
 const pending=new Map(),served=new Map();let serial=0,peak=0;
 const live=()=>current()===true&&controller.current()===true;
 const activeBytes=()=>[...pending.values()].reduce((n,t)=>n+(t.item.cost?.bytes??0),0);
 try{while(live()){
  await refresh();if(!live())break;
  const items=work().filter(t=>![...pending.values()].some(x=>x.item.job===t.job&&x.item.page===t.page));
  const inFlight=j=>[...pending.values()].some(t=>t.item.job===j);
  const cap=Math.max(0,Math.min(controller.snapshot().ceiling,maximumActive()));
  while(items.length&&pending.size<cap&&live()){
   items.sort((a,b)=>Number(inFlight(a.job))-Number(inFlight(b.job))||((served.get(a.job)??0)-(served.get(b.job)??0))||Number(b.job===selected())-Number(a.job===selected())||a.priority-b.priority);
   const item=items.shift();if(!item.current()||[...pending.values()].filter(t=>t.item.job===item.job).length>=2)continue;
   if(!controller.available({first:0,last:0,costAt:()=>item.cost,activeBytes:activeBytes(),activeCount:pending.size}))break;
   const id=++serial,start=controller.now();served.set(item.job,(served.get(item.job)??0)+1);
   const promise=Promise.resolve().then(()=>capture(item,()=>live()&&item.current())).then(frame=>({id,item,frame,elapsedMs:controller.now()-start}),()=>({id,item,frame:null,elapsedMs:controller.now()-start}));
   pending.set(id,{item,promise});onActive({count:pending.size,bytes:activeBytes()});
  }
  peak=Math.max(peak,pending.size);if(!pending.size){const loading=waitWhenEmpty?.();if(!loading)break;await loading;continue;}
  const notified=waitForChange?.(),r=await Promise.race([...pending.values()].map(t=>t.promise).concat(notified?[notified.then(()=>null)]:[]));
  if(!r)continue;
  pending.delete(r.id);onActive({count:pending.size,bytes:activeBytes()});if(!live())break;
  if(r.item.current()){let frame=r.frame;try{if(frame?.page!==r.item.page||frame.current()!==true)frame=null;}catch{frame=null;}await onPage(r.item,frame,{peak,active:pending.size,elapsedMs:r.elapsedMs});}
  if(live())await controller.observe({elapsedMs:r.elapsedMs,costs:[r.item.cost],activeBytes:activeBytes()});
 }}finally{await Promise.allSettled([...pending.values()].map(t=>t.promise));onActive({count:0,bytes:0});}
 return {peak,stopped:!live()};
}

export {createOrdinaryVisualBoundaryCheck} from './ordinary-visual-boundary.mjs';
