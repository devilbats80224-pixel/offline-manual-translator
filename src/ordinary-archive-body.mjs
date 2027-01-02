import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {readCurrentApprovedNativeWholeGroups} from './approved-native-group-source.mjs';
// Ordinary completed visual draft reading only. Raw native body, verified
// SOP groups, model memory, paint authority and native Save are unchanged.
import {currentApprovedCommittedParagraphReading,currentCommittedNativeWholeCandidate} from './source-semantic-group.mjs';
import {captureDerivedFigure} from './current-render-generation.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {currentOrdinaryCompleteSupplementGroups} from './ordinary-complete-supplement-source.mjs';
const privateBodies=new WeakMap(),projectedGroups=new WeakMap();
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const groupKind='exact-supplemental-whole-v1',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const exactKeys=(r,keys)=>r&&Reflect.ownKeys(r).length===keys.length&&keys.every(k=>Object.hasOwn(r,k));
const groupSourceMatches=(g,source)=>{
 if(typeof source!=='string'||sha(source)!==g.sourceSHA)return false;
 let at=0;
 for(const [i,m] of g.members.entries()){const end=at+m.sourceLength;if(sha(source.slice(at,end))!==m.sourceSHA||i+1<g.members.length&&source[end]!==' ')return false;at=end+(i+1<g.members.length?1:0);}
 return at===source.length;
};
// Only the exact projected object carries blank-continuation custody. A
// cloned/caller-provided ordinary body cannot claim equivalent empty slots.
export function readOrdinaryArchiveProjectedGroups(body){
 try{const r=projectedGroups.get(body);return r?.current()?r.groups:null;}catch{return null;}
}
// Copy a genuine already-sealed group projection into an independent editable
// reading instance. A caller clone or stale projection never gains the marker.
export function cloneCurrentOrdinaryArchiveProjection(body){
 try{const groups=readOrdinaryArchiveProjectedGroups(body),copy=structuredClone(body);if(groups){const current=captureDerivedFigure(copy);projectedGroups.set(copy,{groups,current});}return copy;}catch{return null;}
}
// Change only disjoint singleton readings in a previously current private
// archive projection. The existing group markers remain identical. This
// grants no source, paint, Save or approval authority for the new singleton.
export function cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(body,edits){
 try{
  const groups=readOrdinaryArchiveProjectedGroups(body);if(!groups?.length||!Array.isArray(edits)||!edits.length)return null;
  const copy=structuredClone(body),seen=new Set(),groupMembers=new Set(groups.flatMap(g=>g.ordinals));
  for(const e of edits){
   const i=e.ordinal;if(!Number.isSafeInteger(i)||i<0||i>=copy.result.length||seen.has(i)||groupMembers.has(i)||copy.lines[i]!==e.source||copy.result[i]!==e.oldTarget||copy.unresolved[i]!==false||typeof e.target!=='string'||!e.target.trim()||e.target===e.oldTarget)return null;
   copy.result[i]=e.target;seen.add(i);
  }
  if(readOrdinaryArchiveProjectedGroups(body)!==groups)return null;
  const current=captureDerivedFigure(copy);projectedGroups.set(copy,{groups,current});return copy;
 }catch{return null;}
}
// Replace only a genuinely private projected whole group with the same
// exact independently approved target, distributed to its current distinct
// original rows. Historical archive frames keep their old proof; unrelated
// groups retain their private markers. This is reading, not paint authority.
export function cloneCurrentOrdinaryArchiveProjectionWithApprovedGroupSplit(body,{edition,page,ordinals,targets}={}){
 try{
  const groups=readOrdinaryArchiveProjectedGroups(body);
  if(!groups?.length||!Array.isArray(ordinals)||ordinals.length<2||!Array.isArray(targets)||targets.length!==ordinals.length||targets.some(t=>typeof t!=='string'||!t.trim()))return null;
  const selected=groups.filter(g=>same(g.ordinals,ordinals));if(selected.length!==1)return null;
  const group=selected[0],source=ordinals.map(i=>body.lines[i]).join(' '),scope={edition,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
  if(!groupSourceMatches(group,source)||a?.targetSHA!==group.targetSHA||a.translation!==group.target||positive?.scope!=='exact-source-origin'||positive.targetSHA!==a.targetSHA||targets.join('')!==a.translation||ordinals.some((i,k)=>body.unresolved[i]!==false||body.result[i]!== (k?'':group.target)))return null;
  const copy=structuredClone(body);ordinals.forEach((i,k)=>copy.result[i]=targets[k]);
  if(readOrdinaryArchiveProjectedGroups(body)!==groups)return null;
  const remaining=Object.freeze(groups.filter(g=>g!==group));
  if(remaining.length)projectedGroups.set(copy,{groups:remaining,current:captureDerivedFigure(copy)});
  return copy;
 }catch{return null;}
}
export function ordinaryArchiveFrameRowMatches(body,row){
 try{
  const ids=row.memberOrdinals,groups=readOrdinaryArchiveProjectedGroups(body)??[],overlapping=groups.filter(g=>g.ordinals.some(i=>ids.includes(i)));
  if(!overlapping.length)return row.translation===ids.map(i=>body.result[i]).join(' ');
  return overlapping.length===1&&same(ids,overlapping[0].ordinals)&&row.rowId===ids[0]&&row.translation===overlapping[0].target&&groupSourceMatches(overlapping[0],row.source);
 }catch{return false;}
}
// Stored transport contains no approval. A group seals every old result,
// flag, ordered source-member digest and exact merged target. History does
// not store raw body lines; the frame's complete group source is checked
// against all individual source lengths/digests before use.
function projectArchiveBody(raw,projection,groupLimit){
 try{
  if(!Array.isArray(projection)||!projection.length||projection.length>128||!Array.isArray(raw?.result)||!Array.isArray(raw?.unresolved)||raw.result.length!==raw.unresolved.length)return null;
  const result=raw.result.slice(),unresolved=raw.unresolved.slice(),seen=new Set(),groups=[];
  for(const r of projection){
   if(r?.kind===groupKind){
    if(!exactKeys(r,['kind','ordinals','sourceSHA','targetSHA','target','members'])||!Array.isArray(r.ordinals)||r.ordinals.length<2||r.ordinals.length>groupLimit||!Array.isArray(r.members)||r.members.length!==r.ordinals.length||!digest(r.sourceSHA)||!digest(r.targetSHA)||typeof r.target!=='string'||r.target.length>8000||!/\p{Script=Han}/u.test(r.target)||sha(r.target)!==r.targetSHA)return null;
    if(r.ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=result.length||seen.has(n)||i&&n!==r.ordinals[i-1]+1)||!r.members.some(m=>m?.unresolved===true))return null;
    for(const [i,m] of r.members.entries()){
     const n=r.ordinals[i];if(!exactKeys(m,['ordinal','sourceSHA','sourceLength','resultSHA','unresolved'])||m.ordinal!==n||!digest(m.sourceSHA)||!Number.isSafeInteger(m.sourceLength)||m.sourceLength<1||m.sourceLength>500000||!digest(m.resultSHA)||typeof m.unresolved!=='boolean'||raw.unresolved[n]!==m.unresolved||typeof raw.result[n]!=='string'||sha(raw.result[n])!==m.resultSHA||Array.isArray(raw.lines)&&(typeof raw.lines[n]!=='string'||raw.lines[n].length!==m.sourceLength||sha(raw.lines[n])!==m.sourceSHA))return null;
    }
    if(Array.isArray(raw.lines)&&!groupSourceMatches(r,r.ordinals.map(n=>raw.lines[n]).join(' ')))return null;
    const group=Object.freeze({...r,ordinals:Object.freeze(r.ordinals.slice()),members:Object.freeze(r.members.map(m=>Object.freeze({...m})))});groups.push(group);
    group.ordinals.forEach((n,i)=>{seen.add(n);result[n]=i?'':group.target;unresolved[n]=false;});continue;
   }
   if(!exactKeys(r,['ordinal','sourceSHA','targetSHA','target'])||!Number.isSafeInteger(r.ordinal)||r.ordinal<0||r.ordinal>=result.length||seen.has(r.ordinal)||!digest(r.sourceSHA)||!digest(r.targetSHA)||typeof r.target!=='string'||r.target.length>8000||!/\p{Script=Han}/u.test(r.target)||sha(r.target)!==r.targetSHA||raw.unresolved[r.ordinal]!==true||typeof raw.result[r.ordinal]!=='string'||sha(raw.result[r.ordinal])!==r.sourceSHA||r.target===raw.result[r.ordinal]||Array.isArray(raw.lines)&&raw.lines[r.ordinal]!==raw.result[r.ordinal])return null;
   seen.add(r.ordinal);result[r.ordinal]=r.target;unresolved[r.ordinal]=false;
  }
  if(unresolved.some(Boolean)||raw.nativeLabelReadings?.length||raw.nativeStepReadings?.length)return null;
  const effective={...raw,result,unresolved};
  if(groups.length){
   const snapshot=Object.freeze(groups),current=captureDerivedFigure(effective);
   projectedGroups.set(effective,{groups:snapshot,current});
  }
  return effective;
 }catch{return null;}
}
// Installed retained archive uses the identical private reading marker, but
// its independently pinned legacy groups may span more than six physical
// extraction fragments. The public frame reader separately authenticates every
// group, target, source image and search box; this helper grants no authority.
export function projectOrdinaryArchiveBody(raw,projection){return projectArchiveBody(raw,projection,6);}
export function projectExactRetainedArchiveBody(raw,projection){return projectArchiveBody(raw,projection,64);}
// Installed, independently source-derived *completed visual* receipt only.
// Historical text may already have been translated but never placed, and an
// actual complete group can supersede those fragments. Do not change the
// live-capture projection or turn a caller's body into native approval.
// Archive-only correction of an original printed equipment name. Exact public
// source edition, full page and corroborating printed model name are required;
// no generic English/literal permission, memory, or native Save authority.
export function exactRetainedArchiveEquipmentLiteral(raw,ordinal,source,target,{edition,page}={}){
 try{return edition==='27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b'&&page===1&&ordinal===0&&source==='Rainbow'&&target===source&&raw.lines[ordinal]===source&&raw.result[ordinal]==='彩虹'&&sha(JSON.stringify(raw.lines))==='0c5a50fc8143c05d3f007793579c3f58af4350efa4b0b31edf871ef22d564705'&&raw.lines[5]==='Lam Rainbow 9600 Metal Etch System';}catch{return false;}
}
export function projectExactRetainedSourceDerivedBody(raw,rows,sourceIdentity){
 try{
  if(!Array.isArray(raw?.lines)||!Array.isArray(raw.result)||!Array.isArray(raw.unresolved)||raw.lines.length!==raw.result.length||raw.lines.length!==raw.unresolved.length||!Array.isArray(rows)||!rows.length||rows.length>3000||raw.nativeLabelReadings?.length||raw.nativeStepReadings?.length)return null;
  const result=raw.result.slice(),unresolved=raw.unresolved.slice(),seen=new Set(),groups=[];
  for(const r of rows){
   if(!exactKeys(r,['ordinals','sourceSHA','targetSHA','target','members'])||!Array.isArray(r.ordinals)||!r.ordinals.length||r.ordinals.length>64||!Array.isArray(r.members)||r.members.length!==r.ordinals.length||!digest(r.sourceSHA)||!digest(r.targetSHA)||typeof r.target!=='string'||!r.target.trim()||r.target.length>8000||sha(r.target)!==r.targetSHA)return null;
   const ids=r.ordinals;if(ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=result.length||seen.has(n)||i&&n!==ids[i-1]+1))return null;
   for(const [i,m]of r.members.entries()){const n=ids[i];if(!exactKeys(m,['ordinal','sourceSHA','sourceLength','resultSHA','unresolved'])||m.ordinal!==n||typeof raw.lines[n]!=='string'||raw.lines[n].length!==m.sourceLength||sha(raw.lines[n])!==m.sourceSHA||typeof raw.result[n]!=='string'||sha(raw.result[n])!==m.resultSHA||m.unresolved!==raw.unresolved[n])return null;}
   const source=ids.map(n=>raw.lines[n]).join(' ');if(sha(source)!==r.sourceSHA||!groupSourceMatches(r,source)||(!/\p{Script=Han}/u.test(r.target)&&!(ids.length===1&&r.target===source&&(raw.result[ids[0]]===source||exactRetainedArchiveEquipmentLiteral(raw,ids[0],source,r.target,sourceIdentity)))))return null;
   if(ids.length>1)groups.push(Object.freeze({kind:groupKind,...r,ordinals:Object.freeze(ids.slice()),members:Object.freeze(r.members.map(m=>Object.freeze({...m})))}));
   ids.forEach((n,k)=>{seen.add(n);result[n]=k?'':r.target;unresolved[n]=false;});
  }
  if(seen.size!==raw.lines.length||unresolved.some(Boolean))return null;
  const effective={...raw,result,unresolved};if(groups.length){const current=captureDerivedFigure(effective);projectedGroups.set(effective,{groups:Object.freeze(groups),current});}return effective;
 }catch{return null;}
}
export function captureOrdinaryArchiveBody({doc,page,body,readings,terms=null,blocked,current}={}){
 try{
  const section=doc?.sections?.[page-1],edition=doc?.fileDigest;
  if(!section||section.p!==page||typeof current!=='function'||current()!==true||!digest(edition)||!Array.isArray(readings)||!Array.isArray(body?.lines)||body.lines.length!==section.units.length||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||body.result.length!==body.lines.length||body.unresolved.length!==body.lines.length||!body.unresolved.some(Boolean))return null;
  const rawCurrent=captureDerivedFigure(body),approved=readings.map(r=>currentApprovedCommittedParagraphReading(r,doc,page)),selected=[],projection=[],groupProofs=[],used=new Set();
  if(typeof blocked==='function'){
   let nativeWhole=null;
   for(const g of currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current,blocked})){
    const ids=g.ordinals;if(!g.current()||!ids.some(i=>body.unresolved[i]===true))continue;
    // A local typed visual carrier conveys no archive authority on its own.
    // The very same group may also have independent, current exact approved
    // native source custody. Use that source proof instead of suppressing
    // it merely because the selected physical carrier is local-visual-only.
    let independentWhole=null;
    if(g.localVisualOnly===true){
     nativeWhole??=readCurrentApprovedNativeWholeGroups(doc,page);
     independentWhole=nativeWhole.find(a=>a.approvedCurrentGroup===true&&a.sourceSHA===sha(g.source)&&a.source===g.source&&same(a.ordinals,ids)&&a.expectedTarget===g.target&&digest(a.approvedEvidenceSHA)&&a.current()===true);
     if(!independentWhole)continue;
    }
    if(ids.some(i=>used.has(i)||approved.some(r=>r?.ordinals?.includes(i))))return null;
    const source=ids.map(i=>body.lines[i]).join(' ');if(source!==g.source||!printedNumericInvariant(source,g.target).exact||!conditionScreen(source,g.target)||!exactBrandOrder(source,g.target)||!admitsDomainSentence(source,g.target)||guardDomainSenseDraft(source,{text:g.target}).issue)return null;
    const members=Object.freeze(ids.map(i=>Object.freeze({ordinal:i,sourceSHA:sha(body.lines[i]),sourceLength:body.lines[i].length,resultSHA:sha(body.result[i]),unresolved:body.unresolved[i]})));
    projection.push(Object.freeze({kind:groupKind,ordinals:Object.freeze(ids.slice()),sourceSHA:sha(source),targetSHA:sha(g.target),target:g.target,members}));
    ids.forEach(i=>used.add(i));groupProofs.push(independentWhole?Object.freeze({current:()=>g.current()===true&&independentWhole.current()===true}):g);
   }
  }
  for(const [ordinal,unit] of section.units.entries()){
   if(body.unresolved[ordinal]!==true||used.has(ordinal))continue;
   const source=body.lines[ordinal],matches=approved.filter(r=>r?.ordinals.length===1&&r.ordinals[0]===ordinal&&r.source===source&&r.current());
   if(matches.length!==1||unit?.orig!==source||unit.text!==source||unit.tr!==null||body.result[ordinal]!==source)return null;
   const proof=matches[0],target=proof.text;
   selected.push({ordinal,unit,proof,source,target});projection.push(Object.freeze({ordinal,sourceSHA:sha(source),targetSHA:sha(target),target}));
  }
  Object.freeze(projection);
  const effective=projectOrdinaryArchiveBody(body,projection);if(!effective)return null;
  const effectiveCurrent=captureDerivedFigure(effective),snapshot=readings.slice(),termStamp=terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.sections[page-1]===section&&doc.fileDigest===edition&&rawCurrent()&&effectiveCurrent()&&readings.length===snapshot.length&&snapshot.every((r,i)=>readings[i]===r)&&(!groupProofs.length||(terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null)===termStamp&&groupProofs.every(g=>g.current()))&&selected.every(({ordinal,unit,proof,source,target})=>section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===null&&proof.text===target&&proof.current()===true);}catch{return valid=false;}};
  if(!live())return null;
  const token=Object.freeze({});privateBodies.set(token,Object.freeze({doc,page,raw:body,effective,projection,current:live}));return token;
 }catch{return null;}
}
export function readOrdinaryArchiveBody(token,{doc,page,body}={}){
 try{const r=privateBodies.get(token);return r&&r.doc===doc&&r.page===page&&r.raw===body&&r.current()===true?r:null;}catch{return null;}
}
export function readOrdinaryArchiveBodyForStore(token,{page,body,edition}={}){
 try{const r=privateBodies.get(token);return r&&r.doc.fileDigest===edition&&r.page===page&&r.effective===body&&r.current()===true?r:null;}catch{return null;}
}

// Visible reading only: independently committed source-owned whole groups
// can be counted only when the actual frame matches that exact whole target.
// This does not mutate native units, promote model drafts, or grant Save.
export function captureOrdinaryVisualReadingBody({doc,page,body,readings,current}={}){
 try{
  const section=doc?.sections?.[page-1];if(!section||!Array.isArray(readings)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||!current()||section.units.length!==body.lines.length)return null;
  const normalize=s=>String(s??'').normalize('NFC').replace(/\s+/gu,''),rawCurrent=captureDerivedFigure(body),refs=readings.slice(),result=body.result.slice(),unresolved=body.unresolved.slice(),picked=[],used=new Set();
  for(const reading of refs){
   const approved=currentApprovedCommittedParagraphReading(reading,doc,page),candidate=approved??currentCommittedNativeWholeCandidate(reading,doc,page);
   if(!candidate?.current())continue;
   const members=candidate.ordinals,source=candidate.source,target=approved?.text??candidate.target;
   if(!Array.isArray(members)||!members.length||!members.every((i,k)=>Number.isSafeInteger(i)&&i>=0&&i<body.lines.length&&(!k||i===members[k-1]+1)&&body.unresolved[i]===true&&body.result[i]===body.lines[i]&&section.units[i]?.orig===body.lines[i]&&section.units[i]?.tr==null)||normalize(source)!==normalize(members.map(i=>body.lines[i]).join(' '))||typeof target!=='string'||!/\p{Script=Han}/u.test(target)||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target)||!exactBrandOrder(source,target)||!admitsDomainSentence(source,target)||guardDomainSenseDraft(source,{text:target}).issue)continue;
   if(members.some(i=>used.has(i)))return null;
   members.forEach((i,k)=>{used.add(i);result[i]=k?'':target;unresolved[i]=false;});picked.push(candidate);
  }
  if(!picked.length)return null;
  const effective={...body,result,unresolved},effectiveCurrent=captureDerivedFigure(effective);
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.sections[page-1]===section&&rawCurrent()&&effectiveCurrent()&&readings.length===refs.length&&refs.every((r,i)=>r===readings[i])&&picked.every(r=>r.current());}catch{return valid=false;}};
  return live()?Object.freeze({effective,current:live,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
