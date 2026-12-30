// Exact ordinary current BODY target. This is NOT approved semantic evidence,
// a reviewed source pair, output association, or native PDF Save authority.
import {nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const owners=new WeakMap(),own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export function captureOrdinaryDraftNativeOwner(args={}){return captureOrdinaryNativeOwner(args,false);}
export function captureOrdinarySingleLineDraftNativeOwner(args={}){return captureOrdinaryNativeOwner(args,true);}
function captureOrdinaryNativeOwner({doc,section,body,ordinal,terms,context,current,membership:providedMembership}={},single=false){
 try{
  const page=section?.p,u=section?.units?.[ordinal],source=own(u,'orig'),target=own(u,'tr');
  if(!doc||doc.sections?.[page-1]!==section||!u||!body||!Number.isSafeInteger(ordinal)||ordinal<0||typeof source!=='string'||typeof target!=='string'||source===target||!/\p{Script=Han}/u.test(target)||own(u,'text')!==source||own(u,'noOverlay')===true||!Array.isArray(u.boxes)||(single?u.boxes.length!==1:u.boxes.length<2)||u.boxes.some(b=>b.noOverlay===true)||section.view?.rotation!==0||typeof current!=='function'||context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.sourcePage!==page||context.sourceOrdinal!==ordinal||context.nativePageUnits!==section.units||context.nativePageView!==section.view)return null;
  const membership=providedMembership??nativeOwnedOrdinaryLineIndicesForDocument(doc,page,ordinal),checked=membership&&readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal}),sourceSHA=boundedSourceSHA256(source),targetSHA=boundedSourceSHA256(target);
  if(!checked||checked.owner.sourceSHA!==sourceSHA||!sourceSHA||!targetSHA||membership.lines.length!==u.boxes.length||single&&membership.lines.length!==1||!same(membership.lines.flatMap(x=>x.indices),checked.owner.indices))return null;
  const bodyLines=own(body,"lines"),bodyResult=own(body,"result"),unresolved=own(body,"unresolved"),sourceUnits=section.units,view=section.view,edition=doc.fileDigest,contextLines=own(context,"nativePageLines"),canonicalLines=sourceUnits.map(q=>q.text),maintenance=own(context,"maintenanceContext"),contextRevision=["documentDigest","sourcePage","sourceOrdinal","nativeDocumentRef","nativeSectionRef","nativePageUnits","nativePageView","nativePageRotation","documentScope","maintenanceContext","documentMaintenanceContext","chamberScope","cassetteFeedContext"].map(k=>[k,own(context,k)]);
  // BODY's compact representation deliberately omits unresolved when
  // every actual row resolved. Only genuine absence (not a getter, an
  // inherited property or an undefined/malformed own value) is equivalent
  // to all false; a present array retains the exact selected-false gate.
  const unresolvedDescriptor=Object.getOwnPropertyDescriptor(body,'unresolved');
  const unresolvedCurrent=()=>{
   const now=Object.getOwnPropertyDescriptor(body,'unresolved');
   return unresolvedDescriptor===undefined?now===undefined&&!('unresolved' in body):
    !!now&&Object.hasOwn(unresolvedDescriptor,'value')&&Object.hasOwn(now,'value')&&Array.isArray(unresolved)&&now.value===unresolved&&
    ['writable','enumerable','configurable'].every(k=>now[k]===unresolvedDescriptor[k])&&own(unresolved,String(ordinal))===false;
  };
  if(own(context,"documentDigest")!==edition||own(context,"nativePageRotation")!==view.rotation||!Array.isArray(bodyLines)||!Array.isArray(bodyResult)||!unresolvedCurrent())return null;
  const semantic=()=>printedNumericInvariant(source,target).exact&&!translationIssues(source,target,maintenance).length&&admitsDomainSentence(source,target,context)&&conditionScreen(source,target)&&exactBrandOrder(source,target)&&acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target,context);
  const fixed=()=>(!single||Array.isArray(u.boxes)&&u.boxes.length===1&&own(u,'noOverlay')!==true&&u.boxes[0]?.noOverlay!==true)&&doc.fileDigest===edition&&doc.sections?.[page-1]===section&&section.units===sourceUnits&&section.units[ordinal]===u&&section.view===view&&view.rotation===0&&own(u,"orig")===source&&own(u,"text")===source&&own(u,"tr")===target&&own(body,"lines")===bodyLines&&own(body,"result")===bodyResult&&unresolvedCurrent()&&own(bodyLines,String(ordinal))===source&&own(bodyResult,String(ordinal))===target&&own(context,"nativePageLines")===contextLines&&contextRevision.every(([k,v])=>own(context,k)===v)&&same(contextLines,canonicalLines)&&same(canonicalLines,sourceUnits.map(q=>q.text))&&readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal})?.receipt===membership;
  let live=true;const active=()=>{try{return live=live&&fixed()&&current()===true&&fixed();}catch{return live=false;}};
  if(!active()||!semantic()||!active())return null;
  const token=Object.freeze({});owners.set(token,Object.freeze({doc,section,unit:u,page,ordinal,source,target,sourceSHA,targetSHA,owner:checked.owner,membership,terms,context,current:active,...(single?{singleNativeLine:true}:{}),previewOnly:true,paintAuthority:false,semanticApproved:false,saveVerified:false}));return token;
 }catch{return null;}
}
export function readOrdinaryDraftNativeOwner(token,{doc,section,ordinal,target,terms,context}={}){
 const r=owners.get(token);return r&&r.doc===doc&&r.section===section&&r.ordinal===ordinal&&r.target===target&&r.terms===terms&&r.context===context&&r.current()?r:null;
}

// A private ordinary operation may recheck the selected owner instead of
// rechecking all foreign owners for every boundary. The public full cover
// current() remains the exact terminal gate and all strict routes use it.
const ordinaryCoverOperations=new WeakMap();
export function bindOrdinaryAdaptiveCoverOperation(cover,{structureCurrent,rowCurrent}={}){
 if(!cover||typeof cover.current!=='function'||typeof structureCurrent!=='function'||typeof rowCurrent!=='function'||!Array.isArray(cover.rows)||!Object.isFrozen(cover.rows))return null;
 const rows=cover.rows,full=cover.current;let valid=true;
 const current=()=>{try{return valid=valid&&cover.rows===rows&&cover.current===full&&structureCurrent()===true;}catch{return valid=false;}};
 const selected=row=>{try{return current()&&rows.includes(row)&&rowCurrent(row)===true&&current();}catch{return false;}};
 if(!current())return null;ordinaryCoverOperations.set(cover,Object.freeze({current,selected,terminal:()=>current()&&full()===true&&current()}));return cover;
}
export function readOrdinaryAdaptiveCoverOperation(cover){try{const r=ordinaryCoverOperations.get(cover);return r?.current()?r:null;}catch{return null;}}
