import {capturePageRenderGeneration,requireCurrentRenderGeneration,currentReviewedFigure,effectiveFigureInput} from './current-render-generation.mjs';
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
// Never hold a merged full-document preview in front of first-page paint.
// Cache at most two pages from the exact current translation inputs.
export function getPdfPreviewOutput(job,page,imageCurrent){
 pdfPreviewSections(job.doc.sections??job.sections,page);
 const figure=figureFor(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,imageCurrent];
 const generation=capturePageRenderGeneration(job,page,figureFor,imageCurrent);
 requireCurrentRenderGeneration(generation);
 const cache=job.pagePreview??=new Map();
 const previous=cache.get(page);
 if(previous&&previous.generation.current()&&scope.every((item,i)=>item===previous.scope[i])){
  cache.delete(page);cache.set(page,previous);return previous.promise;
 }
 cache.delete(page);
 const value={scope,generation,promise:Promise.resolve().then(async()=>{requireCurrentRenderGeneration(generation);const result=await job.doc.export(previewImageNotes(job,page,figure),job.repairs,page,null,{nativeReviewedCurrent:generation.current});requireCurrentRenderGeneration(generation);return result;})};
 cache.set(page,value);
 while(cache.size>2)cache.delete(cache.keys().next().value);
 value.promise.catch(()=>{if(cache.get(page)===value)cache.delete(page);});
 return value.promise;
}

// A document owns one paint queue. Keep only the two most recent pairs; the
// full document and the current translated PDF never enter this preview cache.
const directFrames=new WeakMap();
export function getPdfDirectPreview(job,page,allocate,{shouldStop,allocateTarget,nativeScopedPreview=false,imageCurrent}={}){
 pdfPreviewSections(job.doc.sections??job.sections,page);
 let state=directFrames.get(job);
 if(!state){state={cache:new Map(),tail:Promise.resolve(),last:null};directFrames.set(job,state);}
 const figure=figureFor(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,nativeScopedPreview,imageCurrent];
 const generation=capturePageRenderGeneration(job,page,figureFor,imageCurrent);
 requireCurrentRenderGeneration(generation);
 const old=state.cache.get(page);
 if(old&&old.generation.current()&&scope.every((item,i)=>item===old.scope[i])){
  state.cache.delete(page);state.cache.set(page,old);state.last=old;
  return old.promise;
 }
 const value={scope,generation,promise:null};
 state.cache.delete(page);state.cache.set(page,value);state.last=value;
 while(state.cache.size>2)state.cache.delete(state.cache.keys().next().value);
 value.promise=state.tail.then(async()=>{
  if(directFrames.get(job)!==state||state.last!==value)return null;
  requireCurrentRenderGeneration(generation);
  const canvases=allocate();
  const localHost=typeof allocateTarget==='function';
  const stopped=()=>directFrames.get(job)!==state||localHost&&state.last!==value||shouldStop?.();
  const pdf=await job.doc.export(previewImageNotes(job,page,figure),job.repairs,page,canvases,{shouldStop:stopped,allocateTarget,nativeScopedPreview,nativeReviewedCurrent:generation.current});
  if(!generation.current()){
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   requireCurrentRenderGeneration(generation);
  }
  if(localHost&&stopped()){
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   return null;
  }
  return pdf?.direct?{pdf,canvases,generation}:null;
 });
 state.tail=value.promise.then(frame=>{
  if(!frame&&state.cache.get(page)===value)state.cache.delete(page);
 },()=>{
  if(state.cache.get(page)===value)state.cache.delete(page);
 });
 return value.promise;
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
