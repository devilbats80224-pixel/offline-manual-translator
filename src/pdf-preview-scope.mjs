export function pdfPreviewSections(sections,page){
 if(page==null)return sections;
 if(!Number.isInteger(page)||page<1||sections[page-1]?.p!==page)throw new RangeError('預覽頁碼不在原文件內。');
 return [sections[page-1]];
}
// Never hold a merged full-document preview in front of first-page paint.
// Cache at most two pages from the exact current translation inputs.
export function getPdfPreviewOutput(job,page){
 pdfPreviewSections(job.doc.sections??job.sections,page);
 const scope=[job.doc,job.sections[page-1],job.imageSections?.[page-1],job.repairs,job.glossary];
 const cache=job.pagePreview??=new Map();
 const previous=cache.get(page);
 if(previous&&scope.every((item,i)=>item===previous.scope[i])){
  cache.delete(page);cache.set(page,previous);return previous.promise;
 }
 cache.delete(page);
 const value={scope,promise:Promise.resolve().then(()=>job.doc.export(job.imageSections,job.repairs,page))};
 cache.set(page,value);
 while(cache.size>2)cache.delete(cache.keys().next().value);
 value.promise.catch(()=>{if(cache.get(page)===value)cache.delete(page);});
 return value.promise;
}
