// A local caller may ask to resume only missing pages of an authenticated
// installed manual. The selection never establishes translation/paint/Save
// authority and never marks omitted pages done.
export function retainedPreviewPagePlan({sha,bytes,documentPages,pages,verifyOrigin}={}){
 try{
  if(!/^[a-f0-9]{64}$/u.test(sha??'')||!Number.isSafeInteger(bytes)||bytes<1||!Number.isSafeInteger(documentPages)||documentPages<1||typeof verifyOrigin!=='function'||!verifyOrigin(sha,bytes,documentPages)||!Array.isArray(pages)||!pages.length||pages.length>documentPages||new Set(pages).size!==pages.length||pages.some(p=>!Number.isSafeInteger(p)||p<1||p>documentPages))return null;
  return Object.freeze({sha,bytes,documentPages,pages:Object.freeze(pages.slice().sort((a,b)=>a-b))});
 }catch{return null;}
}
export const retainedPreviewIncludes=(job,page)=>!job?.retainedPreviewPlan||job.retainedPreviewPlan.pages.includes(page);
export const retainedPreviewFirst=(job,fallback=1)=>job?.retainedPreviewPlan?.pages[0]??fallback;
export const retainedPreviewCount=(job,doc)=>job?.retainedPreviewPlan?.pages.length??doc.sections.length;
// Scheduling identity only: both initial visible preview and its detached
// competitor must reserve exactly the same source page.
export function initialPdfPreviewPage(job,readyCount,fallback=1){
 return Math.min(readyCount,Math.max(job.fullSopPage??job.historyPage??retainedPreviewFirst(job,fallback),1));
}
