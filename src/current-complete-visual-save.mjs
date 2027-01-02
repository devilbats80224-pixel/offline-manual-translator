// A complete current preview can precede a separate native route only when
// every page has the exact private complete source/target inspection used
// to publish the current visible frame. No page or native artifact is
// recomposed, and no source/placement authority is minted here.
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
export function captureCurrentCompleteVisualSave({job,queue:q,queueCurrent,current,mountedCurrent,mountedFrame,selectedPage,isCapturedFrame}={}){
 try{
  const doc=job?.doc,edition=doc?.fileDigest,sections=doc?.sections;
  if(!hex(edition)||!Array.isArray(sections)||!sections.length||q?.doc!==doc||!q.generation?.current()||q.complete.size!==sections.length||typeof queueCurrent!=='function'||typeof current!=='function'||typeof mountedCurrent!=='function'||typeof mountedFrame!=='function'||typeof isCapturedFrame!=='function'||queueCurrent()!==true||current()!==true||mountedCurrent()!==true||!sections.some(s=>s.p===selectedPage))return null;
  const snapshots=sections.map(section=>{const page=section.p,f=q.frames.get(page),e=q.pageEvidence.get(page),fresh=q.currentFreshCompleteInspectionInputs?.get(page);return {page,section,frame:f,evidence:e,fresh,rawBody:job.sections[page-1],image:job.imageSections[page-1]};});
  const rowCurrent=o=>{const {page,section,frame:f,evidence:e,fresh,rawBody,image}=o;return q.complete.has(page)&&q.attempted.has(page)&&!job.publicTechnicalImagePending?.has(page)&&doc.sections[page-1]===section&&job.sections[page-1]===rawBody&&job.imageSections[page-1]===image&&q.frames.get(page)===f&&q.pageEvidence.get(page)===e&&q.currentFreshCompleteInspectionInputs?.get(page)===fresh&&fresh?.frame===f&&fresh?.section===section&&fresh?.rawBody===rawBody&&fresh?.image===image&&fresh?.evidence===e&&fresh?.proof?.evidence===e&&fresh.proof.complete===true&&fresh.proof.current()===true&&isCapturedFrame(f)===true&&f.current()===true&&f.page===page&&f.sourceSHA===edition&&f.sourceOnly===true&&f.saveVerified===false&&f.partial!==true&&hex(f.pngSHA)&&hex(f.originalPNGSHA)&&e?.page===page&&e.rendered===true&&e.partial===false&&e.pngSHA===f.pngSHA&&e.originalPNGSHA===f.originalPNGSHA;};
  const selected=snapshots.find(o=>o.page===selectedPage),live=()=>{try{const mounted=mountedFrame();return queueCurrent()===true&&current()===true&&mountedCurrent()===true&&job.doc===doc&&q.doc===doc&&q.generation.current()===true&&q.complete.size===sections.length&&snapshots.every(rowCurrent)&&isCapturedFrame(mounted)===true&&mounted.current()===true&&mounted.page===selectedPage&&mounted.sourceSHA===edition&&mounted.pngSHA===selected.frame.pngSHA&&mounted.originalPNGSHA===selected.frame.originalPNGSHA;}catch{return false;}};
  return live()?Object.freeze({frames:Object.freeze(snapshots.map(o=>o.frame)),current:live}):null;
 }catch{return null;}
}
