import {printedLiteralPolicy} from './printed-literal-policy.mjs';
const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export function unchangedNativeVisualPage(job,frame,current){
 try{
  const doc=job.doc,p=frame.page,i=p-1,source=doc.sections[i],body=job.sections[i],image=job.imageSections[i],r=image?.imageReview;
  if(!current()||!frame.current()||frame.sourceSHA!==doc.fileDigest||frame.partial===true||frame.sourceOnly!==true||frame.saveVerified!==false||frame.pngSHA!==frame.originalPNGSHA||!source||source.p!==p||!source.units?.length||!body||!r||r.labels!==0||(r.images??0)!==0||r.untranslated||r.uncertain||r.unplaced||r.graphicSourceUnknown||job.repairs?.some(q=>q.page===p))return false;
  if(!equal(body.lines,source.units.map(u=>u.orig))||!equal(body.result,body.lines)||!equal(body.unresolved,body.lines.map(()=>false))||source.units.some(u=>u.orig!==u.text||u.tr!==null&&u.tr!==undefined&&u.tr!==u.orig||printedLiteralPolicy(u.orig).role!=='standalone-structured-identifier'))return false;
  if(!Array.isArray(frame.rows)||frame.rows.length!==source.units.length||frame.rows.some((q,k)=>q.rowId!==k||q.source!==body.lines[k]||q.translation!==q.source||!equal(q.memberOrdinals??[q.rowId],[k]))||frame.overflow?.length)return false;
  return current()&&frame.current();
 }catch{return false;}
}
