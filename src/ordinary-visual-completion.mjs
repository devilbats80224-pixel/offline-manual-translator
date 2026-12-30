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
// Visual completion and readable text completion are distinct. A page with
// visible Chinese but pending search alone is still a visible draft; missing
// readable body or image content prevents a full visual completion claim.
export function ordinaryVisualPageComplete(frame,body,image){
 try{
  if(!frame||frame.current()!==true||!Array.isArray(frame.rows)||!Array.isArray(frame.overflow)||!body||!image)return false;
  if(frame.overflow.some(r=>r.state!=='search-pending'||!(frame.layout??[]).some(x=>x.page===frame.page&&x.source===r.source&&x.translation===r.translation&&x.state==='preview-only')))return false;
  if(body.unresolved?.some((v,i)=>v===true&&/[A-Za-z]/u.test(body.lines?.[i]??'')))return false;
  if(image.unresolved?.some((v,i)=>v===true&&/[A-Za-z]/u.test(image.lines?.[i]??'')))return false;
  const review=image.imageReview;if(review&&(review.uncertain>0||review.untranslated>0||review.graphicSourceUnknown>0))return false;
  const placed=(frame.layout??[]).filter(r=>['ocr-image-text-replaced','image-caption','image-caption-unplaced','verified-native-figure-caption'].includes(r.state)&&r.state!=='image-caption-unplaced');
  if(image.lines?.some((source,i)=>/[A-Za-z]/u.test(source)&&/\p{Script=Han}/u.test(image.result?.[i]??'')&&source!==image.result[i]&&!placed.some(r=>r.source===source&&r.translation===image.result[i])))return false;
  return true;
 }catch{return false;}
}


// Bounded, content-free evidence of actual completed or held page work.
// The visible document remains the authority; these observations only identify
// the next source/placement work without needing another full render.
export function ordinaryVisualPageEvidence(page,frame,body,image,elapsedMs,stages=[]){
 const unknown=(section)=>Array.isArray(section?.lines)?section.lines.flatMap((s,i)=>section.unresolved?.[i]===true&&/[A-Za-z]/u.test(s)?[i]:[]):[];
 const match=(section,r)=>{if(!Array.isArray(section?.lines)||typeof r?.source!=='string')return [];return section.lines.flatMap((s,i)=>s===r.source&&section.result?.[i]===r.translation?[i]:[]);};
 const state=r=>['search-pending','output-reading-pending','unsupported-layout','image-overlap','style-unresolved','unresolved','image-caption-unplaced','native-paper-safety-unplaced'].includes(r?.state)?r.state:'other';
 const holdCount=Array.isArray(frame?.overflow)?frame.overflow.length:0,holds=Array.isArray(frame?.overflow)?frame.overflow.slice(0,256).map(r=>({state:state(r),body:match(body,r).slice(0,256),image:match(image,r).slice(0,256)})):[];
 const validOrdinal=i=>Number.isSafeInteger(i)&&i>=0&&i<(body?.lines?.length??0),norm=s=>String(s??'').normalize('NFC').replace(/\s+/gu,'');
 const covered=Array.isArray(frame?.rows)?[...new Set(frame.rows.flatMap(r=>r.memberOrdinals??[r.rowId]).filter(validOrdinal))].sort((a,b)=>a-b):[];
 const placed=Array.isArray(frame?.rows)?[...new Set(frame.rows.flatMap(r=>{const members=r.memberOrdinals??[r.rowId];return members.length&&members.every(validOrdinal)&&Array.isArray(r.boxes)&&r.boxes.length&&r.source!==r.translation&&/\p{Script=Han}/u.test(r.translation??'')&&norm(r.source)===norm(members.map(i=>body.lines[i]).join(' '))&&norm(r.translation)===norm(members.map(i=>body.result?.[i]).join(' '))?members:[];}))].sort((a,b)=>a-b):[];
 const bodyUnknown=unknown(body),imageUnknown=unknown(image);return {page,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null,rendered:!!frame,...(frame&&/^[a-f0-9]{64}$/u.test(frame.pngSHA??'')&&/^[a-f0-9]{64}$/u.test(frame.originalPNGSHA??'')?{pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,width:frame.canvasWidth,height:frame.canvasHeight}:{}),bodyUnresolved:bodyUnknown.slice(0,256),imageUnresolved:imageUnknown.slice(0,256),bodyPlaced:placed.slice(0,256),bodySearchCovered:covered.slice(0,256),counts:{bodyUnresolved:bodyUnknown.length,imageUnresolved:imageUnknown.length,bodyPlaced:placed.length,bodySearchCovered:covered.length,holds:holdCount},holds,stages:stages.slice(0,48)};
}
export function ordinaryVisualStageEvidence(event,elapsedMs){
 const stage=event?.stage??event?.phase;
 if(typeof stage!=='string'||!Number.isFinite(elapsedMs))return null;
 const known=/^ui-layout-(?:enter|host-admitted|legacy-start|legacy-end|admission-end|compose-start|original-ready|ordinary-start|ordinary-end|compose-end|damaged-prepare-start|damaged-prepare-end|damaged-merge-start|damaged-merge-end)$/u;
 // Accept only closed categories; do not copy adaptive diagnostic payloads.
 const category=known.test(stage)?stage:stage==='compose-start'||stage==='compose-end'?stage:/(?:source|owner)-(?:held|prepare|ready|current|start|end)/u.test(stage)?'source-owner':/(?:target|fit)-(?:held|ready|current|start|end)/u.test(stage)?'target-fit':/(?:commit|compose|paint)-(?:held|ready|current|start|end)/u.test(stage)?'paint-commit':null;
 return category?{stage:category,elapsedMs:Math.max(0,Math.round(elapsedMs))}:null;
}

// A single resource window across documents, not a per-document multiplier.
// Each dispatch observes newly ready documents; use selected priority for the
// initial slot, then prefer a document not already using a lane.
export async function runSharedOrdinaryVisualCompletion({work,refresh=async()=>{},waitForChange,selected,controller,current,maximumActive=()=>2,capture,onPage}={}){
 const pending=new Map(),served=new Map();let serial=0,peak=0;
 const live=()=>current()===true&&controller.current()===true;
 const activeBytes=()=>[...pending.values()].reduce((n,t)=>n+(t.item.cost?.bytes??0),0);
 try{while(live()){
  await refresh();if(!live())break;
  const items=work().filter(t=>t.current()===true&&![...pending.values()].some(x=>x.item.job===t.job&&x.item.page===t.page));
  const inFlight=j=>[...pending.values()].some(t=>t.item.job===j);
  const cap=Math.max(1,Math.min(2,maximumActive()));
  while(items.length&&pending.size<cap&&live()){
   items.sort((a,b)=>Number(inFlight(a.job))-Number(inFlight(b.job))||((served.get(a.job)??0)-(served.get(b.job)??0))||Number(b.job===selected())-Number(a.job===selected())||a.priority-b.priority);
   const item=items.shift();if(!item.current())continue;
   if(!controller.available({first:0,last:0,costAt:()=>item.cost,activeBytes:activeBytes(),activeCount:pending.size}))break;
   const id=++serial,start=controller.now();served.set(item.job,(served.get(item.job)??0)+1);
   const promise=Promise.resolve().then(()=>capture(item,()=>live()&&item.current())).then(frame=>({id,item,frame,elapsedMs:controller.now()-start}),()=>({id,item,frame:null,elapsedMs:controller.now()-start}));
   pending.set(id,{item,promise});
  }
  peak=Math.max(peak,pending.size);if(!pending.size)break;
  const notified=waitForChange?.(),r=await Promise.race([...pending.values()].map(t=>t.promise).concat(notified?[notified.then(()=>null)]:[]));
  if(!r)continue;
  pending.delete(r.id);if(!live())break;
  if(r.item.current()){let frame=r.frame;try{if(frame?.page!==r.item.page||frame.current()!==true)frame=null;}catch{frame=null;}await onPage(r.item,frame,{peak,active:pending.size,elapsedMs:r.elapsedMs});}
  if(live())await controller.observe({elapsedMs:r.elapsedMs,costs:[r.item.cost],activeBytes:activeBytes()});
 }}finally{await Promise.allSettled([...pending.values()].map(t=>t.promise));}
 return {peak,stopped:!live()};
}
