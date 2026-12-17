export function pdfPreviewSections(sections,page){
 if(page==null)return sections;
 if(!Number.isInteger(page)||page<1||sections[page-1]?.p!==page)throw new RangeError('預覽頁碼不在原文件內。');
 return [sections[page-1]];
}
function figureFor(job,page){
 return job.verifiedFigurePreview?.get(page)??job.imageSections?.[page-1];
}
function previewImageNotes(job,page,figure){
 if(figure===job.imageSections?.[page-1])return job.imageSections;
 const out=job.imageSections?.slice()??[];
 out[page-1]=figure;
 return out;
}
// Never hold a merged full-document preview in front of first-page paint.
// Cache at most two pages from the exact current translation inputs.
export function getPdfPreviewOutput(job,page){
 pdfPreviewSections(job.doc.sections??job.sections,page);
 const figure=figureFor(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary];
 const cache=job.pagePreview??=new Map();
 const previous=cache.get(page);
 if(previous&&scope.every((item,i)=>item===previous.scope[i])){
  cache.delete(page);cache.set(page,previous);return previous.promise;
 }
 cache.delete(page);
 const value={scope,promise:Promise.resolve().then(()=>job.doc.export(previewImageNotes(job,page,figure),job.repairs,page))};
 cache.set(page,value);
 while(cache.size>2)cache.delete(cache.keys().next().value);
 value.promise.catch(()=>{if(cache.get(page)===value)cache.delete(page);});
 return value.promise;
}

// A document owns one paint queue. Keep only the two most recent pairs; the
// full document and the current translated PDF never enter this preview cache.
const directFrames=new WeakMap();
export function getPdfDirectPreview(job,page,allocate){
 pdfPreviewSections(job.doc.sections??job.sections,page);
 let state=directFrames.get(job);
 if(!state){state={cache:new Map(),tail:Promise.resolve(),last:null};directFrames.set(job,state);}
 const figure=figureFor(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary];
 const old=state.cache.get(page);
 if(old&&scope.every((item,i)=>item===old.scope[i])){
  state.cache.delete(page);state.cache.set(page,old);state.last=old;
  return old.promise;
 }
 const value={scope,promise:null};
 state.cache.delete(page);state.cache.set(page,value);state.last=value;
 while(state.cache.size>2)state.cache.delete(state.cache.keys().next().value);
 value.promise=state.tail.then(async()=>{
  if(directFrames.get(job)!==state||state.last!==value)return null;
  const canvases=allocate();
  const pdf=await job.doc.export(previewImageNotes(job,page,figure),job.repairs,page,canvases);
  return pdf?.direct?{pdf,canvases}:null;
 });
 state.tail=value.promise.then(frame=>{
  if(!frame&&state.cache.get(page)===value)state.cache.delete(page);
 },()=>{
  if(state.cache.get(page)===value)state.cache.delete(page);
 });
 return value.promise;
}
export function clearPdfDirectPreview(job){if(job)directFrames.delete(job);}

// Manual page-step changes sequencing, not the provenance required for paper.
export async function loadPageStepFigurePreview(job,{standardDefaults,fullSopOffline,reviewedFigures}){
 if(fullSopOffline||!standardDefaults||!job.doc?.publicManual||job.doc.scannedPages?.length)return;
 const verified=await reviewedFigures();
 if(verified.wordmarks.size)
  job.verifiedFigurePreview=new Map([...verified.wordmarks].map(([p,m])=>[p,{imageAnchor:m.anchor,verifiedWordmark:true}]));
}
