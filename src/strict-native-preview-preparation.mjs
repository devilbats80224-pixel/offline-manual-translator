// Common automatic protected native prep uses the actual direct renderer.
// A terminal held current source revision is not blindly retried, but a
// different real source graph or an interrupted user selection may resume.
export function nextStrictNativePreviewPreparation(jobs,states,ready){
 for(const job of jobs){
  const doc=job.doc;if(!doc||typeof ready!=='function')continue;
  const pages=doc.nativePreviewPreparationPages?.()??[];
  if(!Array.isArray(pages)||!pages.length||pages.some(p=>!Number.isSafeInteger(p)||p<1||doc.sections?.[p-1]?.p!==p))continue;
  if(!pages.every(p=>ready(job,p)))continue;
  const state=states.get(job);
  const page=pages.find(p=>!doc.nativePreviewPreparationReady(p)&&!(state?.doc===doc&&state.held.get(p)?.current()===true));
  if(page)return {job,doc,pages,page};
 }
 return null;
}
