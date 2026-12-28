// A non-raster outlined OCR reading may own only its actual recognized word
// support on the current source page. This is not a raster figure, detected
// vector text approval, durable memory or PDF Save authority. Preview still
// independently measures current source/host glyph pixels and protects all
// native, raster, annotation and retained vector/artwork pixels.
import {currentGraphicInventory,denseOwnDataArray} from './source-graphic-inventory.mjs';
const sourceObservations=new WeakMap();
export const graphicSourceOwnerReasonCodes=Object.freeze(["raster-current","vector-current","vector-source-held","vector-inventory-held","vector-role-held","vector-confidence-held","vector-word-held","vector-native-overlap","vector-raster-overlap","vector-geometry-held","native-duplicate","source-anchor-missing","reading-only","special-reading"]);
export function observeVectorGraphicSourceReason(entry,reason){if(entry&&typeof entry==="object"&&graphicSourceOwnerReasonCodes.includes(reason))sourceObservations.set(entry,reason);}
export function readVectorGraphicSourceReason(entry){return sourceObservations.get(entry)??null;}
const owners=new WeakMap(),own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&'value' in d?d.value:undefined;};
const fixedArray=q=>denseOwnDataArray(q)&&Object.getPrototypeOf(q)===Array.prototype&&Reflect.ownKeys(q).length===q.length+1;
const nums=(q,n)=>fixedArray(q)&&q.length===n&&Array.prototype.every.call(q,Number.isFinite);
const method=(o,k)=>{for(let a=o;a;a=Object.getPrototypeOf(a)){const d=Object.getOwnPropertyDescriptor(a,k);if(d)return Object.hasOwn(d,"value")?d.value:undefined;}};
const box=q=>nums(q,4)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>box(a)&&box(b)&&a.every((v,i)=>v===b[i]);
const contains=(a,b)=>b.every((v,i)=>i<2?v>=a[i]:v<=a[i]);
const intersect=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const rectangle=r=>{const v=['x','y','w','h'].map(k=>own(r,k));return v.every(Number.isFinite)&&v[2]>0&&v[3]>0?[v[0],v[1],v[0]+v[2],v[1]+v[3]]:null;};
export function captureVectorGraphicOwner(entry,{doc,page,section,binding,inventory,geometry,view,textRegions,imageRegions,current}={}){
 const fail=reason=>{observeVectorGraphicSourceReason(entry,reason);return null;};
 try{
  const source=own(entry,'text'),confidence=own(entry,'confidence'),rect=own(entry,'rect'),words=own(entry,'sourceWordRects'),sourceBox=own(entry,'box');
  const frame=own(view,"viewBox"),transform=own(view,"transform"),scale=own(view,"scale"),rotation=own(view,"rotation"),converter=method(view,"convertToPdfPoint");
  if(!entry||!doc||!Number.isSafeInteger(page)||page<1||doc.sections?.[page-1]!==section||owners.has(entry)||typeof current!=='function')return fail("vector-source-held");
  if(own(entry,'kind')!=='label'||own(entry,'readingOnly')===true||own(entry,'lowConfidenceSourceObservation')===true||own(entry,'figure')!=null||typeof source!=='string'||!source)return fail("vector-role-held");
  if(!Number.isFinite(confidence)||confidence<82)return fail("vector-confidence-held");
  if(own(geometry,"inventory")!==inventory||own(inventory,"vector")!==true||own(inventory,"unboundRaster")===true||currentGraphicInventory(binding,section)!==inventory)return fail("vector-inventory-held");
  if(rotation!==0||!Number.isFinite(scale)||scale<=0||!nums(transform,6)||typeof converter!=='function'||!box(frame)||!box(sourceBox)||!contains(frame,sourceBox)||!denseOwnDataArray(textRegions)||!denseOwnDataArray(imageRegions))return fail("vector-geometry-held");
  if(!denseOwnDataArray(words)||!words.length)return fail("vector-word-held");
  const r=rectangle(rect);if(!r||words.some(q=>!box(q)||!contains(r,q)))return fail("vector-word-held");
  const excluded=[...textRegions,...imageRegions],boxes=excluded.map(rectangle);
  if(boxes.some(q=>!q))return fail("vector-geometry-held");
  if(boxes.slice(0,textRegions.length).some(q=>intersect(q,r)))return fail("vector-native-overlap");
  if(boxes.slice(textRegions.length).some(q=>intersect(q,r)))return fail("vector-raster-overlap");
  const toPDF=q=>{const a=Reflect.apply(converter,view,[q[0],q[3]]),b=Reflect.apply(converter,view,[q[2],q[1]]);return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
   const frame0=Object.freeze(frame.slice()),transform0=Object.freeze(transform.slice()),source0=Object.freeze(sourceBox.slice()),wordRefs=words.slice(),wordValues=words.map(q=>q.slice()),textRefs=textRegions.slice(),imageRefs=imageRegions.slice();
  let valid=true;const fixed=()=>own(entry,'text')===source&&own(entry,'confidence')===confidence&&own(entry,'kind')==='label'&&own(entry,'readingOnly')!==true&&own(entry,'lowConfidenceSourceObservation')!==true&&own(entry,'figure')==null&&own(entry,'rect')===rect&&same(rectangle(rect),r)&&own(entry,'box')===sourceBox&&same(sourceBox,source0)&&own(entry,'sourceWordRects')===words&&words.length===wordRefs.length&&words.every((q,i)=>q===wordRefs[i]&&same(q,wordValues[i]))&&own(view,"viewBox")===frame&&same(frame,frame0)&&own(view,"rotation")===rotation&&own(view,"scale")===scale&&own(view,"transform")===transform&&nums(transform,6)&&transform.every((x,i)=>x===transform0[i])&&method(view,"convertToPdfPoint")===converter&&own(geometry,"inventory")===inventory&&own(inventory,"vector")===true&&own(inventory,"unboundRaster")!==true&&currentGraphicInventory(binding,section)===inventory&&textRegions.length===textRefs.length&&imageRegions.length===imageRefs.length&&textRegions.every((q,i)=>q===textRefs[i]&&same(rectangle(q),boxes[i]))&&imageRegions.every((q,i)=>q===imageRefs[i]&&same(rectangle(q),boxes[textRefs.length+i]));
  const live=()=>{try{return valid=valid&&fixed()&&same(toPDF(r),source0)&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return fail("vector-source-held");
  const proof=Object.freeze({sourceKind:'vector',box:sourceBox,frame:frame0,current:live,previewOnly:true,paintAuthority:false});
  owners.set(entry,{proof,doc,page,section,labels:null,refs:null,rosterLive:true});observeVectorGraphicSourceReason(entry,"vector-current");return proof;
 }catch{return fail("vector-source-held");}
}
// Bind only the final actual OCR roster after all deduplication/recovery.
export function sealVectorGraphicOwners(doc,page,labels){
 if(!denseOwnDataArray(labels))return false;let okay=true;
 for(const entry of labels){const record=owners.get(entry);if(!record)continue;
  if(record.labels||record.doc!==doc||record.page!==page||doc.sections?.[page-1]!==record.section||labels.filter(x=>x===entry).length!==1||!record.proof.current()){okay=false;continue;}
  record.labels=labels;record.refs=labels.slice();
 }
 return okay;
}
export function readVectorGraphicOwner(entry,{doc,page,labels}={}){
 const r=entry&&owners.get(entry);
 if(!r?.labels||doc&&doc!==r.doc||page!==undefined&&page!==r.page||labels&&labels!==r.labels)return null;
 if(!(r.rosterLive=r.rosterLive&&r.doc.sections?.[r.page-1]===r.section&&denseOwnDataArray(r.labels)&&r.labels.length===r.refs.length&&r.refs.every((x,i)=>x===r.labels[i])&&r.proof.current()&&r.refs.every((x,i)=>x===r.labels[i])))return null;
 return r.proof;
}
