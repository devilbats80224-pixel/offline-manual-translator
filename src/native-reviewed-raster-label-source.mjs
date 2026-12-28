// Exact typed native short-label reading for a *separate* raster-backed
// source route. No label receipt from the renderer, no generated target,
// no approved-complete state, no source operation or image-paint authority.
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins} from './reviewed-pair-bundled.mjs';
import {prepareContextBatchPage,captureReviewedFallbackGlossary} from './reviewed-pair-app-bridge.mjs';
import {captureScopedLexicalResultCurrent} from './scoped-lexical-resolution.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
const roles=new Map([['short-label','typed-role-verified'],['navigation-control-label','typed-label-verified'],['wafer-workpiece-noun','typed-label-verified'],['vacuum-chamber-noun','typed-label-verified']]);
const pins=new Map();
for(const row of bundledReviewedPairSourcePins()){
 if(roles.get(row.role)!==row.state)continue;
 const key=JSON.stringify([row.edition,row.page,row.ordinal]);const list=pins.get(key)??[];list.push(row);pins.set(key,list);
}
const candidates=new WeakMap(),own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const same=(a,b)=>dense(a)&&dense(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
function exactPin({edition,page,ordinal,source,target}={}){
 try{const rows=pins.get(JSON.stringify([edition,page,ordinal+1]));if(!rows||typeof source!=='string'||typeof target!=='string'||!source||!target||source===target)return null;
  const found=rows.filter(r=>r.sourceSHA===sha(source)&&r.targetSHA===sha(target));return found.length===1?found[0]:null;
 }catch{return null;}
}
// Synchronous contender census only, analogous to the approved-complete
// prose census. It is NOT a current translation or physical proof.
export function matchesBundledNativeRasterLabel(args){return exactPin(args)!==null;}
// Observation-only consistency of the exact current semantic label with its
// independently measured optical display target. Existing compact policy
// is the only distinction permitted, never an arbitrary shorter string.
export function matchesBundledNativeRasterLabelDisplay({edition,page,ordinal,source,target,typedLabelRole,displayTargetSha,nativePageLines}={}){
 try{
  const pin=exactPin({edition,page,ordinal,source,target});if(!pin||pin.role!==typedLabelRole||typeof displayTargetSha!=='string'||!Array.isArray(nativePageLines))return false;
  const compact=typedLabelRole==='wafer-workpiece-noun'?compactVerifiedEquipmentLabel(source,target,nativePageLines):null;
  return sha(compact??target)===displayTargetSha;
 }catch{return false;}
}

export async function prepareBundledNativeRasterLabelSource({doc,section,ordinal,terms,context,current,blocked}={}){
 try{
  const sections=own(doc,'sections'),units=own(section,'units'),page=own(section,'p'),view=own(section,'view');
  if(!dense(sections)||!dense(units))return null;
  const unit=own(units,String(ordinal)),source=own(unit,'orig'),target=own(unit,'tr'),boxes=own(unit,'boxes');
  if(typeof current!=='function'||typeof blocked!=='function'||!Number.isSafeInteger(ordinal)||ordinal<0||!Number.isSafeInteger(page)||page<1||sections?.[page-1]!==section||
   own(view,'rotation')!==0||!dense(boxes)||boxes.length!==1||own(boxes[0],'noOverlay')===true||own(unit,'text')!==source||units.filter(u=>own(u,'text')===source).length!==1)return null;
  const edition=own(doc,'fileDigest'),pin=exactPin({edition,page,ordinal,source,target}),owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];
  if(!pin||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==pin.sourceSHA||owner.lineItemSHAs.length!==1||!owner.indices.length)return null;
  const termSeal=captureScopedLexicalResultCurrent(terms);if(!termSeal||!termSeal())return null;
  const policy=captureReviewedFallbackGlossary(source,terms,detectDocumentProfile(sections));
  if(!policy||!termSeal())return null;
  const box=boxes[0],lines=units.map(u=>own(u,'text')),unitRefs=units.slice(),ownerStamp=JSON.stringify(owner);
  const ctxFields=['nativeDocumentLines','nativeAdjacentPageLines','maintenanceContext','documentMaintenanceContext','documentScope','automaticMemoryScope','chamberScope','cassetteFeedContext'];
  if(!context||Object.getPrototypeOf(context)!==Object.prototype||Reflect.ownKeys(context).some(k=>!Object.hasOwn(Object.getOwnPropertyDescriptor(context,k),'value')))return null;
  const ctxRefs=ctxFields.map(k=>own(context,k)),ctxStamp=JSON.stringify(ctxRefs);
  const ctx=()=>ctxFields.every((k,i)=>own(context,k)===ctxRefs[i])&&JSON.stringify(ctxFields.map(k=>own(context,k)))===ctxStamp&&own(context,'nativeDocumentRef')===doc&&own(context,'nativeSectionRef')===section&&own(context,'nativePageUnits')===units&&own(context,'nativePageView')===view&&own(context,'nativePageRotation')===0&&own(context,'documentDigest')===edition&&own(context,'sourcePage')===page&&own(context,'sourceOrdinal')===ordinal&&same(own(context,'nativePageLines'),lines);
  const structural=()=>{try{return own(doc,'sections')===sections&&own(doc,'fileDigest')===edition&&sections[page-1]===section&&own(section,'units')===units&&same(units,unitRefs)&&same(units.map(u=>own(u,'text')),lines)&&own(section,'view')===view&&own(view,'rotation')===0&&
   units[ordinal]===unit&&own(unit,'orig')===source&&own(unit,'text')===source&&own(unit,'tr')===target&&own(unit,'boxes')===boxes&&dense(boxes)&&boxes.length===1&&boxes[0]===box&&own(box,'noOverlay')!==true&&
   JSON.stringify(nativeItemOwnershipForDocument(doc,page)?.rows[ordinal])===ownerStamp&&ctx()&&termSeal()&&policy()&&termSeal();}catch{return false;}};
  let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=structural()&&current()===true&&structural()&&blocked()===false&&structural()&&structural();}catch{return valid=false;}};
  if(!live())return null;
  const index=await bundledReviewedPairIndex();if(!index||!live())return null;
  const hits=await prepareContextBatchPage(index,{doc,units,current:live,terms,context,overridden:u=>u!==unit||!live()});
  // A deterministic typed-role result is not interchangeable with an approved
  // prose fallback or an equivalent target from another occurrence.
  const hit=hits.get(unit);
  if(!hit||hit.state!==pin.state||hit.sourceSHA!==pin.sourceSHA||hit.targetSHA!==pin.targetSHA||hit.contextSHA!==pin.contextSHA||
   hit.reviewEvidenceSHA!==pin.reviewEvidenceSHA||hit.text!==target||hit.automaticStore!==false||hit.paintAuthority!==false||!hit.current()||!live())return null;
  // The hit.current closes over the original request; avoid recursion by
  // keeping the source lease independent of the receipt's current callback.
  let sealed=true;const terminal=()=>{if(!sealed)return false;try{return sealed=live()&&hit.current()===true&&live();}catch{return sealed=false;}};
  if(!terminal())return null;
  const token=Object.freeze({});
  candidates.set(token,Object.freeze({doc,section,unit,page,ordinal,source,target,role:pin.role,roleState:pin.state,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,sourceGeometrySHA:owner.geometrySHA,owner,sourceOnly:true,paintAuthority:false,automaticStore:false,current:terminal}));
  return token;
 }catch{return null;}
}
export function readBundledNativeRasterLabelSource(token,{doc,unit}={}){
 const r=candidates.get(token);return r&&r.doc===doc&&r.unit===unit&&r.current()?r:null;
}
// Private resource-only intent. The existing exact current typed native
// owner is mandatory. It is not a raster paint or generic omission grant.
const retainedResourceIntents=new WeakMap();
export function captureNativeRasterLabelRetainedResourceIntent(token,{doc,unit}={}){
 try{
  const exact=readBundledNativeRasterLabelSource(token,{doc,unit}),box=unit?.boxes?.[0],edition=doc?.fileDigest;
  if(!exact||!box||typeof edition!=='string'||!/^[0-9a-f]{64}$/u.test(edition))return null;
  const scope=[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88];
  if(!scope.every(Number.isFinite)||scope[0]>=scope[2]||scope[1]>=scope[3])return null;
  let valid=true;const stable=()=>doc.fileDigest===edition&&unit.boxes?.[0]===box&&same(scope,[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88]);
  const current=()=>{try{return valid=valid&&stable()&&readBundledNativeRasterLabelSource(token,{doc,unit})===exact&&stable();}catch{return valid=false;}};
  if(!current())return null;const intent=Object.freeze({}),data=Object.freeze({edition,page:exact.page,source:exact.source,scope:Object.freeze(scope),sourceOnly:true,paintAuthority:false,current});retainedResourceIntents.set(intent,data);return intent;
 }catch{return null;}
}
export function readNativeRasterLabelRetainedResourceIntent(token,{sourceSha,pageNumber}={}){
 const data=retainedResourceIntents.get(token);
 return data&&data.edition===sourceSha&&data.page===pageNumber&&data.current()===true?data:null;
}
