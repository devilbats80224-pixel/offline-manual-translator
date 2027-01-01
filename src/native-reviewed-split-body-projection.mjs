// Source-only main BODY reading for exact bundled reviewed damaged logical
// sources. Original physical native rows, unresolved flags and stored raw
// results remain untouched. Model drafts, unverified fragments and private
// caller-supplied targets cannot grant this projection or physical authority.
import {readSplitClipNativeInput,readSplitClipLogicalDraft,readAdjacentLogicalReading,readAdjacentLogicalDraft,readAdjacentLogicalIntactMember} from './native-split-clip-runtime.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
const exactArray=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a)&&Reflect.ownKeys(a).length===a.length+1;
const currentViews=new WeakMap(),revokedBodies=new WeakMap();
// Only an observed stale projection can revoke its exact genuine source
// token/group on this committed body. Supplementary display must not revive
// that old target after the raw body appears identical again.
export const nativeReviewedSplitBodyProjectionRevoked=(body,key)=>revokedBodies.get(body)?.has(key)===true;

const validRelation=(d,doc,page,ordinal,sourceSHA)=>d?.sourceOnly===true&&d.semanticAccepted===false&&d.paintAuthority===false&&d.automaticStore===false&&d.oldMemoryEligible===false&&
 typeof d.text==='string'&&/[\p{Script=Han}]/u.test(d.text)&&d.targetSHA===sha(d.text)&&(d.reviewedRelation?.kind==='bundled-reviewed-complete-reading'||d.reviewedRelation?.kind==='bundled-reviewed-comparison-caption'&&typeof d.reviewedRelation.current==='function'&&d.reviewedRelation.current())&&
 d.reviewedRelation.edition===doc.fileDigest&&d.reviewedRelation.page===page&&d.reviewedRelation.ordinal===ordinal&&d.reviewedRelation.sourceSHA===sourceSHA&&
 d.reviewedRelation.targetSHA===d.targetSHA&&d.reviewedRelation.text===d.text&&d.sourceSHA===sourceSHA;
export function readNativeReviewedSplitBodyProjection(view,{doc,body}={}){
 try{const r=currentViews.get(view);return r?.doc===doc&&r.body===body&&r.current()?view:null;}catch{return null;}
}
// Read only a genuinely current privately minted main-body projection.
 // The reconstructed logical source is separate from every raw physical
 // member. This is not a row target, reusable generic memory or paint grant.
export function currentApprovedNativeReviewedSplitReadings(view,{doc,body}={}){
 try{
  const proof=currentViews.get(view);
  if(proof?.doc!==doc||proof.body!==body||!proof.current())return [];
  const current=()=>currentViews.get(view)===proof&&proof.current();
  return Object.freeze(proof.selected.map(r=>Object.freeze({source:r.source,text:r.text,ordinals:Object.freeze(r.memberProofs.map(m=>m.ordinal-1)),sourceRole:'reviewed-damaged-logical-reading',current})));
 }catch{return [];}
}
export function prepareNativeReviewedSplitBodyProjection(args){return prepareReviewedSplitProjection(args,false);}
// A history observer may become stale for its own commit/cancellation
// reasons. Its private lease must never revoke the separate UI display.
export function prepareNativeReviewedSplitAssociationProjection(args){return prepareReviewedSplitProjection(args,true);}
function prepareReviewedSplitProjection({doc,body,records,terms,current,blocked}={},associationOnly=false){
 try{
  if(typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map)||!exactArray(records)||records.length>1500||!current()||!exactArray(body?.lines)||!exactArray(body.result)||!exactArray(body.unresolved))return null;
  const pages=doc.sections.filter(s=>s.label===body.label);if(pages.length!==1)return null;
  const section=pages[0],page=section.p,units=section.units,lines=body.lines,raw=body.result,unresolved=body.unresolved;
  if(doc.sections[page-1]!==section||units.length!==lines.length||lines.length!==raw.length||raw.length!==unresolved.length||units.some((u,i)=>u.text!==lines[i]))return null;
  const refs=records.slice(),recordStamp=records.map(r=>[r.token,r.logicalOwner,r.page,r.ordinal,r.source,r.sourceSHA]),snapshot=JSON.stringify([lines,raw,unresolved]),selected=[],seen=new Set();
  const sameRecords=()=>exactArray(records)&&records.length===refs.length&&refs.every((r,i)=>r===records[i]&&[r.token,r.logicalOwner,r.page,r.ordinal,r.source,r.sourceSHA].every((v,k)=>v===recordStamp[i][k]));
  const rowOK=i=>Number.isSafeInteger(i)&&i>=0&&i<units.length&&units[i]?.orig===lines[i]&&units[i]?.text===lines[i]&&raw[i]===lines[i]&&unresolved[i]===true;
  const structural=()=>sameRecords()&&doc.sections[page-1]===section&&section.units===units&&body.lines===lines&&body.result===raw&&body.unresolved===unresolved;
  const basic=()=>structural()&&JSON.stringify([lines,raw,unresolved])===snapshot;
  let revoked=revokedBodies.get(body);if(!revoked){revoked=new WeakSet();revokedBodies.set(body,revoked);}
  for(const r of refs){
   if(r.page!==page||!rowOK(r.ordinal)||seen.has(r.ordinal))continue;
   const group=r.logicalOwner?.group,key=group??r.token;if(!key||revoked.has(key))continue;
   // A private contextual owner reading is a separate authority, not an
   // automatic bundled reviewed source relation in this initial lane.
   if(r.logicalOwner&&!group||r.logicalOwner?.reviewed)continue;
   let source,sourceSHA,memberProofs,draft,proofReader;
   if(group){
    const g=readAdjacentLogicalReading(group,doc);if(!g||!r.logicalOwner.current()||g.members.length<2||g.members.length>4||g.members.some((m,i)=>m.page!==page||!rowOK(m.ordinal)||seen.has(m.ordinal)||i&&m.ordinal!==g.members[i-1].ordinal+1))continue;
    const rows=g.members.map(m=>refs.filter(q=>q.logicalOwner===r.logicalOwner&&q.page===page&&q.ordinal===m.ordinal));if(rows.some(a=>a.length!==1))continue;
    const exactRows=rows.map(a=>a[0]);
    const check=()=>{if(!r.logicalOwner.current()||readAdjacentLogicalReading(group,doc)!==g)return false;
     return exactRows.every((q,i)=>{const m=g.members[i],u=units[m.ordinal],p=q.token?readSplitClipNativeInput(q.token,doc,page,u):readAdjacentLogicalIntactMember(group,doc,page,u);
      return rowOK(m.ordinal)&&p&&q.source===p.source&&q.sourceSHA===p.sourceSHA&&sha(u.orig)===m.sourceSHA&&sha(p.source)===m.logicalSourceSHA&&!blocked(u,u.orig)&&!blocked(u,p.source)&&!blocked(u,g.source);});};
    if(!check())continue;source=g.source;sourceSHA=g.sourceSHA;draft=readAdjacentLogicalDraft(group,doc);
    memberProofs=g.members.map(m=>({page,ordinal:m.ordinal+1,originalSourceSHA:m.sourceSHA,logicalSourceSHA:m.logicalSourceSHA}));
    proofReader=()=>check()&&readAdjacentLogicalDraft(group,doc)===draft;
   }else{
    const u=units[r.ordinal],p=readSplitClipNativeInput(r.token,doc,page,u);if(!p||p.kind!=='damaged-ligature'||p.ordinal!==r.ordinal||p.sourceSHA!==r.sourceSHA||p.source!==r.source||p.originalSourceSHA!==sha(u.orig)||blocked(u,u.orig)||blocked(u,p.source))continue;
    source=p.source;sourceSHA=p.sourceSHA;draft=readSplitClipLogicalDraft(r.token,doc,page,u);
    memberProofs=[{page,ordinal:r.ordinal+1,originalSourceSHA:p.originalSourceSHA,logicalSourceSHA:p.sourceSHA}];
    proofReader=()=>rowOK(r.ordinal)&&!blocked(u,u.orig)&&!blocked(u,p.source)&&draft.sourceSHA===sourceSHA&&readSplitClipLogicalDraft(r.token,doc,page,u)===draft;
   }
   const first=memberProofs[0].ordinal-1,intent=captureReviewedReconstructedTermIntent(terms,source);
   if(associationOnly&&(draft?.reviewedRelation?.kind==='bundled-reviewed-comparison-caption'||draft?.reviewedRelation?.retainedReadingOnly===true)||!intent||!validRelation(draft,doc,page,first,sourceSHA)||sha(source)!==sourceSHA||memberProofs.some(m=>refs.filter(q=>q.page===page&&q.ordinal===m.ordinal-1).length!==1))continue;
   for(const m of memberProofs)seen.add(m.ordinal-1);
   selected.push({key,memberProofs:Object.freeze(memberProofs.map(Object.freeze)),source,sourceSHA,targetSHA:draft.targetSHA,text:draft.text,retainedReadingOnly:draft.reviewedRelation?.retainedReadingOnly===true,intent,proofReader});
  }
  if(!selected.length||!basic()||!current()||!basic())return null;
  const result=raw.slice(),groups=[];
  for(const r of selected){result[r.memberProofs[0].ordinal-1]=r.text;for(const m of r.memberProofs.slice(1))result[m.ordinal-1]='';
   groups.push(Object.freeze({kind:'reviewed-damaged-logical-reading',members:r.memberProofs,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,...(r.retainedReadingOnly?{retainedReadingOnly:true}:{})}));}
  let valid=true;const live=()=>{if(!valid)return false;try{
   const global=structural()&&current()===true&&structural();
   let all=true;
   for(const r of selected){const own=global&&!revoked.has(r.key)&&r.intent()&&r.proofReader()&&structural();if(!own){if(!associationOnly)revoked.add(r.key);all=false;}}
   valid=global&&all&&current()===true&&basic();
  }catch{valid=false;if(!associationOnly)for(const r of selected)revoked.add(r.key);}
  return valid;};
  if(!live())return null;const view=Object.freeze({current:live,raw:Object.freeze(raw.slice()),result:Object.freeze(result),splitGroups:Object.freeze(groups),sourceOnly:true,paintAuthority:false,automaticStore:false});currentViews.set(view,{doc,body,current:live,selected:Object.freeze(selected)});return view;
 }catch{return null;}
}
