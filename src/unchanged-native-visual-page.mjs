import {printedLiteralPolicy} from './printed-literal-policy.mjs';
import {captureCompactBodyUnresolved} from './ordinary-reviewed-retained-group.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const equal=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
// A genuine native-only page may skip OCR entirely. Missing imageReview
// is not evidence of empty artwork; the exact current original operator
// inventory must independently prove no vector/raster/annotation work.
function captureEmptyNativeFigure(job,doc,page,section,images,image){
 try{
  const index=String(page-1),slot=Object.getOwnPropertyDescriptor(images,index);
  if(slot&&!Object.hasOwn(slot,'value')||!slot&&Reflect.has(images,index)||slot?.value!==image)return null;
  const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(d&&!Object.hasOwn(d,'value')||!d&&Reflect.has(o,k))throw Error('native figure data');return d?.value;};
  const empty=a=>denseOwnDataArray(a)&&a.length===0;
  const emptyImage=()=>image===undefined||image===null||typeof image==='object'&&empty(own(image,'lines'))&&empty(own(image,'result'))&&
   ['unresolved','labelBoxes','publicImageSourceReadings','publicImageOcrObservations'].every(k=>{const v=own(image,k);return v===undefined||empty(v);})&&
   ['imageReview','imageAnchor','verifiedWordmark'].every(k=>own(image,k)==null);
  const pure=i=>i?.vector===false&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===false;
  const inventory=doc.graphicInventoryAt?.(page);
  if(!pure(inventory)||!emptyImage())return null;
  let live=true;const current=()=>{try{const now=Object.getOwnPropertyDescriptor(images,index);
   return live=live&&job.doc===doc&&doc.sections[page-1]===section&&job.imageSections===images&&
    (slot?now&&Object.hasOwn(now,'value')&&now.value===image:!now&&!Reflect.has(images,index))&&emptyImage()&&doc.graphicInventoryAt?.(page)===inventory&&pure(inventory);
  }catch{return live=false;}};
  return current()?current:null;
 }catch{return null;}
}
export function unchangedNativeVisualPage(job,frame,current){
 try{
  const doc=job.doc,p=frame.page,i=p-1,source=doc.sections[i],body=job.sections[i],images=job.imageSections,slot=Object.getOwnPropertyDescriptor(images,String(i));
  if(slot&&!Object.hasOwn(slot,'value')||!slot&&Reflect.has(images,String(i)))return false;
  const image=slot?.value,review=image&&Object.getOwnPropertyDescriptor(image,'imageReview');
  if(review&&!Object.hasOwn(review,'value')||image&&!review&&Reflect.has(image,'imageReview'))return false;
  const r=review?.value,emptyFigure=!r&&captureEmptyNativeFigure(job,doc,p,source,images,image);
  if(!current()||!frame.current()||frame.sourceSHA!==doc.fileDigest||frame.partial===true||frame.sourceOnly!==true||frame.saveVerified!==false||!hex(frame.pngSHA)||!hex(frame.originalPNGSHA)||!source||source.p!==p||!source.units?.length||!body||(!r?!emptyFigure:r.labels!==0||(r.images??0)!==0||r.untranslated||r.uncertain||r.unplaced||r.graphicSourceUnknown)||job.repairs?.some(q=>q.page===p))return false;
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
  return current()&&frame.current()&&flags.current(ordinals)&&(!emptyFigure||emptyFigure());
 }catch{return false;}
}
