// Ordinary completed visual draft reading only. Raw native body, verified
// SOP groups, model memory, paint authority and native Save are unchanged.
import {currentApprovedCommittedParagraphReading} from './source-semantic-group.mjs';
import {captureDerivedFigure} from './current-render-generation.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const privateBodies=new WeakMap();
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
// Stored transport contains no approval. It can reconstruct only the
// explicitly preserved original-unresolved rows for archive integrity;
// a fresh private live proof is required before pixels can be used.
export function projectOrdinaryArchiveBody(raw,projection){
 try{
  if(!Array.isArray(projection)||!projection.length||projection.length>128||!Array.isArray(raw?.result)||!Array.isArray(raw?.unresolved)||raw.result.length!==raw.unresolved.length)return null;
  const result=raw.result.slice(),unresolved=raw.unresolved.slice(),seen=new Set();
  for(const r of projection){
   if(!r||Reflect.ownKeys(r).length!==4||!['ordinal','sourceSHA','targetSHA','target'].every(k=>Object.hasOwn(r,k))||!Number.isSafeInteger(r.ordinal)||r.ordinal<0||r.ordinal>=result.length||seen.has(r.ordinal)||!digest(r.sourceSHA)||!digest(r.targetSHA)||typeof r.target!=='string'||r.target.length>8000||!/\p{Script=Han}/u.test(r.target)||sha(r.target)!==r.targetSHA||raw.unresolved[r.ordinal]!==true||typeof raw.result[r.ordinal]!=='string'||sha(raw.result[r.ordinal])!==r.sourceSHA||r.target===raw.result[r.ordinal]||Array.isArray(raw.lines)&&raw.lines[r.ordinal]!==raw.result[r.ordinal])return null;
   seen.add(r.ordinal);result[r.ordinal]=r.target;unresolved[r.ordinal]=false;
  }
  if(unresolved.some(Boolean)||raw.nativeLabelReadings?.length||raw.nativeStepReadings?.length)return null;
  return {...raw,result,unresolved};
 }catch{return null;}
}
export function captureOrdinaryArchiveBody({doc,page,body,readings,current}={}){
 try{
  const section=doc?.sections?.[page-1],edition=doc?.fileDigest;
  if(!section||section.p!==page||typeof current!=='function'||current()!==true||!digest(edition)||!Array.isArray(readings)||!Array.isArray(body?.lines)||body.lines.length!==section.units.length||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||body.result.length!==body.lines.length||body.unresolved.length!==body.lines.length||!body.unresolved.some(Boolean))return null;
  const rawCurrent=captureDerivedFigure(body),approved=readings.map(r=>currentApprovedCommittedParagraphReading(r,doc,page)),selected=[],projection=[];
  for(const [ordinal,unit] of section.units.entries()){
   if(body.unresolved[ordinal]!==true)continue;
   const source=body.lines[ordinal],matches=approved.filter(r=>r?.ordinals.length===1&&r.ordinals[0]===ordinal&&r.source===source&&r.current());
   if(matches.length!==1||unit?.orig!==source||unit.text!==source||unit.tr!==null||body.result[ordinal]!==source)return null;
   const proof=matches[0],target=proof.text;
   selected.push({ordinal,unit,proof,source,target});projection.push(Object.freeze({ordinal,sourceSHA:sha(source),targetSHA:sha(target),target}));
  }
  Object.freeze(projection);
  const effective=projectOrdinaryArchiveBody(body,projection);if(!effective)return null;
  const effectiveCurrent=captureDerivedFigure(effective),snapshot=readings.slice();
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.sections[page-1]===section&&doc.fileDigest===edition&&rawCurrent()&&effectiveCurrent()&&readings.length===snapshot.length&&snapshot.every((r,i)=>readings[i]===r)&&selected.every(({ordinal,unit,proof,source,target})=>section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===null&&proof.text===target&&proof.current()===true);}catch{return valid=false;}};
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
