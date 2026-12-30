import {readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';

// A private read lease belongs to the exact document, source section,
// body/figure identities, geometry and lexical/repair revision, not to
// a UI tab or a background scheduler ticket. Concurrent consumers share
// the same validated bytes; cancelling a selection does not cancel another
// consumer. No native extraction, repaint, or Save authority is created.
export function createCurrentOrdinaryArchiveReader({eligible,captureLease,readReceipt=readBundledCompletedVisualFrame}={}){
 const jobs=new WeakMap(),frames=new WeakMap();
 const priorFor=j=>j.bundledDraftPrior??j.lazyDraftPrior;
 const proof=(frame,{page,body,image}={})=>{try{const p=frames.get(frame);return p?.page===page&&p.body===body&&p.image===image&&frame.current()===true&&p.proof.current()?p.proof:null;}catch{return null;}};
 async function read(j,page,{current=()=>true}={}){
  try{
   if(!j||!current()||!Number.isSafeInteger(page)||page<1)return null;
   const doc=j.doc,prior=priorFor(j),section=doc?.sections?.[page-1],body=j.sections?.[page-1],image=j.imageSections?.[page-1];
   if(!prior?.completedFramePages?.includes(page)||!section||!Array.isArray(section.units)||!body||!image)return null;
   const geometry={viewBox:section.view?.viewBox?.slice(),rotation:section.view?.rotation??0,userUnit:section.view?.userUnit??1};if(!Array.isArray(geometry.viewBox))return null;
   let m=jobs.get(j);if(!m){m=new Map();jobs.set(j,m);}
   let slot=m.get(page);if(!slot?.live()||slot.doc!==doc||slot.prior!==prior||slot.section!==section||slot.body!==body||slot.image!==image){
    if(eligible?.(j,page)!==true||section.units.length!==body.lines?.length||section.units.some((u,i)=>u.orig!==body.lines[i]||u.text!==body.lines[i]))return null;
    const owned=captureLease?.(j,page);if(typeof owned!=='function'||owned()!==true)return null;
    const file=j.file,edition=doc.fileDigest,view=JSON.stringify(geometry);
    const live=()=>{try{return owned()===true&&j.doc===doc&&j.file===file&&doc.fileDigest===edition&&priorFor(j)===prior&&doc.sections[page-1]===section&&j.sections[page-1]===body&&j.imageSections[page-1]===image&&section.units.length===body.lines.length&&section.units.every((u,i)=>u.orig===body.lines[i]&&u.text===body.lines[i])&&JSON.stringify({viewBox:section.view?.viewBox,rotation:section.view?.rotation??0,userUnit:section.view?.userUnit??1})===view;}catch{return false;}};
    slot={doc,prior,section,body,image,live,promise:null};m.set(page,slot);
    const issued=slot;
    slot.promise=Promise.resolve().then(async()=>{
     if(!live())return null;
     const f=await readReceipt(prior,page,{current:live,body,image,geometry}),p=readVerifiedInstalledVisualArchive(f,{page,body,image});
     if(!f?.current()||f.edition!==edition||!p?.current()||!live()||!Array.isArray(f.rows))return null;
     const frame=Object.freeze({page,png:f.after,originalPNG:f.before,pngSHA:f.afterSHA,originalPNGSHA:f.beforeSHA,canvasWidth:f.width,canvasHeight:f.height,rows:f.rows,layout:f.layout,overflow:f.overflow,current:f.current,archiveReceipt:f,reusedArchive:true,saveVerified:false,sourceOnly:true});
     frames.set(frame,{page,body,image,proof:p});return frame;
    }).catch(()=>null).then(frame=>{if(!frame&&m.get(page)===issued)m.delete(page);return frame;});
   }
   const frame=await slot.promise;return current()&&slot.live()&&frame?.current()?frame:null;
  }catch{return null;}
 }
 return Object.freeze({read,proof});
}

// One committed frame and evidence row per current page, irrespective of
// which consumer won the shared read. Never publishes a stale or fabricated
// proof, and never treats a visual snapshot as native Save.
export function commitCurrentOrdinaryArchiveFrame({reader,queue,frame,page,body,image,elapsedMs=0,publish}={}){
 try{
  if(queue?.generation?.current()!==true||frame?.page!==page||frame.current()!==true)return false;
  const proof=reader.proof(frame,{page,body,image});if(!proof?.current())return false;
  if(queue.frames.get(page)===frame&&queue.complete.has(page)&&queue.attempted.has(page))return true;
  queue.frames.set(page,frame);queue.complete.add(page);queue.attempted.add(page);queue.pendingImage?.set(page,false);
  queue.pageEvidence.set(page,{...proof.evidence,elapsedMs:Math.max(0,Math.round(elapsedMs))});
  publish?.(proof);return true;
 }catch{return false;}
}
