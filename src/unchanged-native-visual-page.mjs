import {printedLiteralPolicy} from './printed-literal-policy.mjs';
import {captureCompactBodyUnresolved} from './ordinary-reviewed-retained-group.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const equal=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
export function unchangedNativeVisualPage(job,frame,current){
 try{
  const doc=job.doc,p=frame.page,i=p-1,source=doc.sections[i],body=job.sections[i],image=job.imageSections[i],r=image?.imageReview;
  if(!current()||!frame.current()||frame.sourceSHA!==doc.fileDigest||frame.partial===true||frame.sourceOnly!==true||frame.saveVerified!==false||!hex(frame.pngSHA)||!hex(frame.originalPNGSHA)||!source||source.p!==p||!source.units?.length||!body||!r||r.labels!==0||(r.images??0)!==0||r.untranslated||r.uncertain||r.unplaced||r.graphicSourceUnknown||job.repairs?.some(q=>q.page===p))return false;
  const lines=Object.getOwnPropertyDescriptor(body,'lines')?.value,results=Object.getOwnPropertyDescriptor(body,'result')?.value,flags=captureCompactBodyUnresolved(body),ordinals=source.units.map((_,i)=>i);
  if(!flags||flags.copy().some(Boolean)||!flags.current(ordinals)||!equal(lines,source.units.map(u=>u.orig))||!equal(results,lines)||source.units.some(u=>u.orig!==u.text||u.tr!==null&&u.tr!==undefined&&u.tr!==u.orig||printedLiteralPolicy(u.orig).role!=='standalone-structured-identifier'))return false;
  if(!Array.isArray(frame.rows)||frame.rows.length!==source.units.length||frame.rows.some((q,k)=>q.rowId!==k||q.source!==lines[k]||q.translation!==q.source||!equal(q.memberOrdinals??[q.rowId],[k]))||!Array.isArray(frame.overflow)||frame.overflow.length||frame.hiddenBodyOrdinals?.length||!Array.isArray(frame.layout)||frame.layout.some(q=>q?.translation!==undefined&&q.translation!==q.source))return false;
  // Fresh complete entries intentionally omit the optional unresolved
  // field when every exact source owner is resolved. Reused entries may
  // also carry a dense explicit all-false array; any other state is held.
  // Native identifiers and every requested reading are unchanged. A preview
  // raster may legitimately differ from the original (different rendering
  // path), or even contain unintended paint. Never reproduce that raster
  // when the exact current source owns every row and no intended body,
  // graphic, layout or repair change exists. The caller rehashes the
  // original PDF before selecting the unchanged native page graph.
  return current()&&frame.current()&&flags.current(ordinals);
 }catch{return false;}
}
