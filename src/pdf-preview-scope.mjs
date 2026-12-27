import {capturePageRenderGeneration,requireCurrentRenderGeneration,currentReviewedFigure,effectiveFigureInput,StaleRenderGenerationError} from './current-render-generation.mjs';
export function pdfPreviewSections(sections,page){
 if(page==null)return sections;
 if(!Number.isInteger(page)||page<1||sections[page-1]?.p!==page)throw new RangeError('預覽頁碼不在原文件內。');
 return [sections[page-1]];
}
function figureFor(job,page){
 return currentReviewedFigure(job,page)??effectiveFigureInput(job,page);
}
export function capturePdfPageRenderGeneration(job,page,imageCurrent){return capturePageRenderGeneration(job,page,figureFor,imageCurrent);}
function previewImageNotes(job,page,figure){
 if(figure===job.imageSections?.[page-1])return job.imageSections;
 const out=job.imageSections?.slice()??[];
 out[page-1]=figure;
 return out;
}
// A native document has one actual worker slot, shared by progressive
// Preview and explicit Save. The existing preview-only queue cannot order
// these two different consumers. Reserve a Save before its document export
// captures a new native generation, which would revoke an active Preview.
// Only the already-running same-document worker custody may be drained.
// A revoked frame stays revoked; its completion is not Save authority.
// No queued preview, extra worker, source bytes, or retry is added.
const activePreviewExports=new Set();let savePreviewReservation=null;
export const pdfPreviewSaveReserved=()=>savePreviewReservation!==null;
// Only a latest explicit selection can request a frame after the Save.
// The callback owns no source bytes and must recheck the actual UI ticket.
export function deferPdfPreviewSelection(job,current,render){
 const reservation=savePreviewReservation;
 if(!reservation||reservation.job!==job||reservation.doc!==job.doc||typeof current!=='function'||typeof render!=='function')return false;
 reservation.deferred={current,render};return true;
}
async function runPdfPreviewExport(job,generation,stopped,mayYield,work){
 if(savePreviewReservation)throw new StaleRenderGenerationError();
 const doc=job.doc;let finish;const cancellation=new AbortController();
 const current=()=>{try{return job.doc===doc&&generation.current()===true&&!stopped?.();}catch{return false;}};
 if(!current()||savePreviewReservation)throw new StaleRenderGenerationError();
 const active=Object.freeze({job,doc,done:new Promise(r=>{finish=r;}),stopForSave(){
  // Explicit preview retains its right to complete. The same-document
  // accepted Save may yield only this background or already revoked work.
  if(generation.current()!==true||mayYield()===true)cancellation.abort();
 }});
 activePreviewExports.add(active);
 try{const result=await work(cancellation.signal);if(cancellation.signal.aborted)throw new StaleRenderGenerationError();return result;}catch(e){if(cancellation.signal.aborted)throw new StaleRenderGenerationError();throw e;}finally{activePreviewExports.delete(active);finish();}
}
// The accepted click owns at most one wait, bounded by the existing native
// worker's 9s limit. This does not extend either worker's deadline. If
// the earlier preview cannot settle in that window, Save is held; no second
// worker is dispatched. The reservation remains held through actual export.
export function reservePdfPreviewForSave(job,generation,writeCurrent,signal){
 try{
  if(savePreviewReservation||signal?.aborted||typeof writeCurrent!=='function'||generation?.current()!==true||writeCurrent()!==true)return null;
  const doc=job.doc,active=[...activePreviewExports];
  if(active.length>1||active.some(a=>a.job!==job||a.doc!==doc)||savePreviewReservation||activePreviewExports.size!==active.length||active.some(a=>!activePreviewExports.has(a)))return null;
  const reservation={job,doc};savePreviewReservation=reservation;let valid=true,waited=false,heldStage='preview-drain-current-held';
  const current=()=>{try{return valid=valid&&savePreviewReservation===reservation&&!signal?.aborted&&job.doc===doc&&generation.current()===true&&writeCurrent()===true;}catch{return valid=false;}};
  const release=()=>{
   valid=false;if(savePreviewReservation!==reservation)return;
   savePreviewReservation=null;
   const deferred=reservation.deferred;reservation.deferred=null;
   if(deferred)queueMicrotask(()=>{try{if(!savePreviewReservation&&deferred.current()===true)deferred.render();}catch{}});
  };
  return Object.freeze({current,release,heldStage:()=>heldStage,async ready(){
   if(waited||!current())return false;waited=true;
   if(!active.length)return activePreviewExports.size===0&&current();
   const earlier=active[0];let timer,abort;
   earlier.stopForSave();
   try{
    const settled=await Promise.race([earlier.done.then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>{heldStage='preview-drain-timeout-held';resolve(false);},9000);abort=()=>{heldStage='preview-drain-current-held';resolve(false);};signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();})]);
    // Completion is a resource release, not a proof about the old frame.
    const live=current();if(!live)heldStage='preview-drain-current-held';
    return settled&&live&&earlier.job===job&&earlier.doc===doc&&activePreviewExports.size===0;
   }finally{clearTimeout(timer);if(abort)signal?.removeEventListener('abort',abort);}
  }});
 }catch{return null;}
}

// Never hold a merged full-document preview in front of first-page paint.
// Cache at most two pages from the exact current translation inputs.
export function getPdfPreviewOutput(job,page,imageCurrent,{background=false}={}){
 if(savePreviewReservation)return Promise.reject(new StaleRenderGenerationError());
 pdfPreviewSections(job.doc.sections??job.sections,page);
 const figure=figureFor(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,imageCurrent];
 const generation=capturePageRenderGeneration(job,page,figureFor,imageCurrent);
 requireCurrentRenderGeneration(generation);
 const cache=job.pagePreview??=new Map();
 const previous=cache.get(page);
 if(previous&&previous.generation.current()&&scope.every((item,i)=>item===previous.scope[i])){
  if(background!==true)previous.background=false;
  cache.delete(page);cache.set(page,previous);return previous.promise;
 }
 cache.delete(page);
 const value={scope,generation,background:background===true,promise:Promise.resolve().then(()=>runPdfPreviewExport(job,generation,null,()=>value.background,async signal=>{requireCurrentRenderGeneration(generation);const result=await job.doc.export(previewImageNotes(job,page,figure),job.repairs,page,null,{signal,shouldStop:()=>signal.aborted,nativeReviewedCurrent:generation.current});requireCurrentRenderGeneration(generation);return result;}))};
 cache.set(page,value);
 while(cache.size>2)cache.delete(cache.keys().next().value);
 value.promise.catch(()=>{if(cache.get(page)===value)cache.delete(page);});
 return value.promise;
}

// A document owns one paint queue. Keep only the two most recent pairs; the
// full document and the current translated PDF never enter this preview cache.
const directFrames=new WeakMap();
function currentDamagedPreviewCover(cover){
 try{const descriptor=Object.getOwnPropertyDescriptor(cover,'current');return !!descriptor&&Object.hasOwn(descriptor,'value')&&typeof descriptor.value==='function'&&descriptor.value()===true&&Object.getOwnPropertyDescriptor(cover,'current')?.value===descriptor.value;}catch{return false;}
}
export function getPdfDirectPreview(job,page,allocate,{shouldStop,allocateTarget,nativeScopedPreview=false,imageCurrent,background=false,nativeReviewedDamagedCover=null,nativeOrdinaryAdaptiveCover=null,nativeOrdinaryAdaptiveObserve=null}={}){
 if(savePreviewReservation)return Promise.resolve(null);
 pdfPreviewSections(job.doc.sections??job.sections,page);
 let state=directFrames.get(job);
 if(!state){state={cache:new Map(),tail:Promise.resolve(),last:null};directFrames.set(job,state);}
 const note=phase=>{try{nativeOrdinaryAdaptiveObserve?.(phase);}catch{}};
 const figure=figureFor(job,page);
 const cover=currentDamagedPreviewCover(nativeReviewedDamagedCover)?nativeReviewedDamagedCover:null;
 const adaptive=currentDamagedPreviewCover(nativeOrdinaryAdaptiveCover)?nativeOrdinaryAdaptiveCover:null;
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,nativeScopedPreview,imageCurrent,cover,adaptive];
 const generation=capturePageRenderGeneration(job,page,figureFor,imageCurrent);
 requireCurrentRenderGeneration(generation);
 const old=state.cache.get(page);
 if(old&&old.generation.current()&&(!old.cover||currentDamagedPreviewCover(old.cover))&&(!adaptive||currentDamagedPreviewCover(adaptive))&&scope.every((item,i)=>item===old.scope[i])){
  if(background!==true)old.background=false;
  state.cache.delete(page);state.cache.set(page,old);state.last=old;
  note("direct-cache-hit");return old.promise;
 }
 const value={scope,generation,cover,background:background===true,promise:null};
 state.cache.delete(page);state.cache.set(page,value);state.last=value;
 while(state.cache.size>2)state.cache.delete(state.cache.keys().next().value);
 value.promise=state.tail.then(async()=>{
  if(savePreviewReservation||directFrames.get(job)!==state||state.last!==value)return null;
  requireCurrentRenderGeneration(generation);
  const canvases=allocate();
  const localHost=typeof allocateTarget==='function';
  const stopped=()=>directFrames.get(job)!==state||localHost&&state.last!==value||shouldStop?.();
  const pdf=await runPdfPreviewExport(job,generation,stopped,()=>value.background,signal=>job.doc.export(previewImageNotes(job,page,figure),job.repairs,page,canvases,{signal,shouldStop:()=>signal.aborted||stopped(),allocateTarget,nativeScopedPreview,nativeReviewedCurrent:generation.current,nativeReviewedDamagedCover:currentDamagedPreviewCover(cover)?cover:null,nativeOrdinaryAdaptiveCover:currentDamagedPreviewCover(adaptive)?adaptive:null,nativeOrdinaryAdaptiveObserve:note})).catch(e=>{for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw e;});
  if(!generation.current()){
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   requireCurrentRenderGeneration(generation);
  }
  if(localHost&&stopped()){
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   return null;
  }
  if(!pdf?.direct){note("direct-export-no-frame");return null;}
  // One sticky generation binds both independently proved native frame
  // receipts; neither can erase the other or be replaced after observation.
  const proofFields=[['nativeOrdinaryAdaptiveCurrent',adaptive],['nativeReviewedDamagedCurrent',cover]];
  const proofs=proofFields.map(([key,lease])=>({key,lease,descriptor:Object.getOwnPropertyDescriptor(pdf,key)}));
  if(proofs.some(p=>p.descriptor)){
   let valid=true;
   const sameProof=({key,descriptor:d})=>{const now=Object.getOwnPropertyDescriptor(pdf,key);return d===undefined?now===undefined:!!now&&Object.hasOwn(d,'value')&&Object.hasOwn(now,'value')&&typeof d.value==='function'&&now.value===d.value&&now.configurable===d.configurable&&now.enumerable===d.enumerable&&now.writable===d.writable;};
   const structural=()=>proofs.every(sameProof);
   const current=()=>{if(!valid)return false;try{
    if(!structural()||generation.current()!==true||!structural())return valid=false;
    for(const p of proofs){if(!p.descriptor)continue;
     if(!structural()||!currentDamagedPreviewCover(p.lease)||!structural())return valid=false;
     if(p.descriptor.value()!==true||!structural()||!currentDamagedPreviewCover(p.lease)||!structural())return valid=false;
    }
    return valid=generation.current()===true&&structural();
   }catch{return valid=false;}};
   if(!current()){for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw new StaleRenderGenerationError();}
   value.generation=Object.freeze({current});
  }
  return {pdf,canvases,generation:value.generation};
 });
 state.tail=value.promise.then(frame=>{
  if(!frame&&state.cache.get(page)===value)state.cache.delete(page);
 },()=>{
  if(state.cache.get(page)===value)state.cache.delete(page);
 });
 return value.promise;
}
// An explicit UI request can protect an already pending same-page cache
// before its own asynchronous preparation reaches getPdf*Preview.
export function promotePdfPreview(job,page){
 if(!job||!Number.isSafeInteger(page)||page<1)return;
 const direct=directFrames.get(job)?.cache.get(page),fallback=job.pagePreview?.get(page);
 for(const slot of [direct,fallback])if(slot?.generation.current()===true)slot.background=false;
}
export function clearPdfDirectPreview(job){if(job)directFrames.delete(job);}

// A full-SOP source page can be shown before its translation is committed.
// Completion belongs to the selected page, not to unrelated later pages.
export function hasCommittedPdfPreviewPage(job,page,imageCurrent){
 if(!Number.isSafeInteger(page)||page<1||job?.doc?.sections?.[page-1]?.p!==page)return false;
 if(job.doc.hasEnglish!==false)return Boolean(job.sections?.[page-1]);
 // An image-only PDF has no native translation section. Its actual
 // current source-bound OCR receipt is its per-page readiness instead.
 try{return Boolean(job.imageSections?.[page-1])&&typeof imageCurrent==='function'&&imageCurrent(job,page)===true;}catch{return false;}
}
export function staleOriginalPdfPreview(job,page,stage,imageCurrent){
 return stage?.renderPath==='local-region-original'&&hasCommittedPdfPreviewPage(job,page,imageCurrent);
}
// Recheck after the original region renderer yields. A completed page must
// enter the translated preview route, and a stale job may not publish pixels.
export function originalPdfPreviewDisposition({job,sourceDoc,page,ticket,currentTicket,currentJob,imageCurrent}){
 if(ticket!==currentTicket||currentJob!==job||job?.doc!==sourceDoc)return 'discard';
 return hasCommittedPdfPreviewPage(job,page,imageCurrent)?'rerender':'original';
}
