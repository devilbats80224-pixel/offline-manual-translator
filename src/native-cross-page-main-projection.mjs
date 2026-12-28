import {readReviewedCrossPageCurrent} from './public-reconstructed-body-reading.mjs';
import {readNativeMainBodyProjection} from './native-main-body-projection.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const records=new WeakMap(),revoked=new WeakMap();
function status(left,right){return revoked.get(left)?.has(right)===true;}
export const nativeCrossMainPairRevoked=status;
// This reading is one exact whole source crossing two physical pages. A
// projection cannot consume a current independent native target, or hide
// the right source without the left complete target and paired receipt.
export function prepareCrossPageMainProjection({doc,proof,left,right,current}={}){
 try{
  if(!left||!right||left===right||status(left,right)||typeof current!=='function'||current()!==true||readReviewedCrossPageCurrent(proof,doc)!==proof||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.automaticStore!==false||proof.ownerApproved!==false||proof.members.length!==2)return null;
  const members=proof.members.map((m,i)=>{const body=i?right:left,section=doc.sections[m.page-1],unit=section?.units[m.index];
   if(!section||section.p!==m.page||section.label!==body.label||!unit||unit.tr||!Array.isArray(body.lines)||!Array.isArray(body.result)||body.lines.length!==section.units.length||body.result.length!==body.lines.length||body.lines.some((s,k)=>s!==section.units[k].text)||body.result[m.index]!==body.lines[m.index]||body.unresolved?.[m.index]!==true)return null;
   return {m,body,section,unit,source:unit.text,lines:body.lines,result:body.result,unresolved:body.unresolved};});
  if(members.some(m=>!m)||members[1].m.page!==members[0].m.page+1||members[0].m.index!==members[0].section.units.length-1||members[1].m.index!==0||members.map(m=>m.source).join(' ')!==proof.source||!sha(proof.source)||!sha(proof.target))return null;
  let valid=true;
  const live=()=>{if(!valid)return false;try{
   valid=!status(left,right)&&current()===true&&readReviewedCrossPageCurrent(proof,doc)===proof&&members.every(({m,body,section,unit,source,lines,result,unresolved})=>doc.sections[m.page-1]===section&&section.units[m.index]===unit&&section.label===body.label&&!unit.tr&&unit.text===source&&body.lines===lines&&body.result===result&&body.unresolved===unresolved&&lines[m.index]===source&&result[m.index]===source&&unresolved[m.index]===true);
  }catch{valid=false;}if(!valid){let set=revoked.get(left);if(!set){set=new WeakSet();revoked.set(left,set);}set.add(right);}return valid;};
  if(!live())return null;
  const group=Object.freeze({members:Object.freeze(proof.members.map(m=>Object.freeze({page:m.page,ordinal:m.index+1}))),sourceSHA:sha(proof.source),targetSHA:sha(proof.target)});
  const view=Object.freeze({current:live,group,left,right});records.set(view,{doc,members,target:proof.target,group,live});return view;
 }catch{return null;}
}
// Compose only genuine current same-page projections, with explicit raw row
// identity. One call returns BOTH pages; never mint a unilateral continuation.
export function readCrossPageMainProjection(view,leftBase=null,rightBase=null){
 try{
  const r=records.get(view);if(!r?.live())return null;
  const sides=r.members.map(({m,body},i)=>{
   const base=i?rightBase:leftBase;
   if(base&&readNativeMainBodyProjection(base,r.doc,body)!==base)return null;
   if([...(base?.groups??[]),...(base?.splitGroups??[]),...(base?.rawReconstructedGroups??[])].some(g=>g.members.some(n=>n.page===m.page&&n.ordinal===m.index+1)))return null;
   const raw=body.result.slice(),result=base?base.result.slice():raw.slice();
   result[m.index]=i?'':r.target;
   return Object.freeze({body,raw:Object.freeze(raw),result:Object.freeze(result),groups:base?.groups??Object.freeze([]),...(base?.splitGroups?{splitGroups:base.splitGroups}:{}),...(base?.rawReconstructedGroups?{rawReconstructedGroups:base.rawReconstructedGroups}:{}),cross:Object.freeze([Object.freeze({...r.group,side:i?'continuation':'first'})])});
  });
  return sides.every(Boolean)&&r.live()&&(!leftBase||leftBase.current())&&(!rightBase||rightBase.current())&&sides.every(s=>JSON.stringify(s.body.result)===JSON.stringify(s.raw))?Object.freeze(sides):null;
 }catch{return null;}
}
