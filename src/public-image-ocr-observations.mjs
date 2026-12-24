// Persisted indices identify unresolved OCR observations, never source or
// placement authority. The canonical source marker is independently verified.
const descriptor=(o,k)=>o&&(typeof o==='object'||typeof o==='function')?Object.getOwnPropertyDescriptor(o,k):undefined;
const hasValue=d=>Boolean(d&&Object.hasOwn(d,'value'));
const val=(o,k)=>{const d=descriptor(o,k);return hasValue(d)?d.value:undefined;};
function dense(a,max=8000){
 if(!Array.isArray(a)||a.length>max||Reflect.ownKeys(a).length!==a.length+1)return false;
 for(let i=0;i<a.length;i++)if(!hasValue(descriptor(a,String(i))))return false;
 return true;
}
const empty=Object.freeze([]);
export function readPublicImageOcrObservations(section){
 if(!section||typeof section!=='object')return null;
 const field=descriptor(section,'publicImageOcrObservations');
 if(!field)return empty; // Legacy workspaces have no observation exception.
 if(!hasValue(field)||!dense(field.value))return null;
 const indices=field.value,lines=val(section,'lines'),result=val(section,'result'),unresolved=val(section,'unresolved'),review=val(section,'imageReview');
 if(!dense(lines)||!dense(result)||!dense(unresolved)||lines.length!==result.length||lines.length!==unresolved.length||
    !review||typeof review!=='object')return null;
 // Source-only recoveries leave these observations uncertain, not failed
 // translations. Reserve a separate label for each so the review cannot
 // double-count it as untranslated, unplaced or deferred.
 const labels=val(review,'labels'),uncertain=val(review,'uncertain'),untranslated=val(review,'untranslated'),
  unplaced=val(review,'unplaced')??0,deferred=val(review,'deferred')??0;
 if(![labels,uncertain,untranslated,unplaced,deferred].every(n=>Number.isSafeInteger(n)&&n>=0)||labels>lines.length||
    indices.length>labels||indices.length>uncertain||indices.length+untranslated+unplaced+deferred>labels)return null;
 const occupied=new Set();
 for(const fieldName of ['publicImageSourceReadings','labelBoxes']){
  const property=descriptor(section,fieldName);
  if(!property)continue;
  if(!hasValue(property)||!dense(property.value))return null;
  for(const row of property.value){
   const i=val(row,'i');
   if(!Number.isSafeInteger(i)||i<0||i>=lines.length)return null;
   occupied.add(i);
  }
 }
 const seen=new Set();
 for(const i of indices){
  if(!Number.isSafeInteger(i)||i<0||i>=labels||seen.has(i)||occupied.has(i)||
     typeof lines[i]!=='string'||!lines[i].trim()||lines[i]!==result[i]||unresolved[i]!==true)return null;
  seen.add(i);
 }
 return Object.freeze([...seen]);
}
