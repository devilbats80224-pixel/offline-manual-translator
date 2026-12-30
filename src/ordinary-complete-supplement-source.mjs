// Private visual-only evidence for an actual current complete supplemental
// reading. The logical target belongs to the entire group, never a fragment.
import {readPublicReconstructedFullRawGroups} from './public-reconstructed-body-reading.mjs';
import {readCommittedExactSupplementalWhole} from './native-main-body-projection.mjs';
import {nativeOwnedPrimaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from './native-recovered-line-matching.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const freeze=a=>Object.freeze(a.slice()),receipts=new WeakMap();
// Current installed whole source reading, not an approval or paint receipt.
export function currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current,blocked=()=>false}={}){
 try{if(current?.()!==true||doc.sections[section.p-1]!==section)return [];
  const installed=doc.publicReconstructedBodyReadingAt?.(section.p),out=[];
  for(const g of readPublicReconstructedFullRawGroups(installed,{doc,page:section.p})){
   if(!g.exactSupplementalWhole||!g.current())continue;
   const ordinals=g.ordinals,units=ordinals.map(n=>section.units[n]),sources=units.map(u=>u.orig),values=ordinals.map(n=>[body.result[n],body.unresolved[n],section.units[n].tr]);
   if(units.some(blocked)||sources.join(' ')!==g.source||!ordinals.every((n,i)=>body.lines[n]===sources[i]&&units[i].text===sources[i]&&(values[i][1]===true?typeof values[i][0]==='string'&&values[i][2]===null:values[i][0]===values[i][2])))continue;
   const prior=readCommittedExactSupplementalWhole({doc,body,ordinals}),target=projectRequiredTerminology(g.source,prior?.target??g.expectedTarget??installed.readings.find(r=>r.source===g.source&&r.sourceSHA===g.sourceSHA)?.target,terms);
   if(typeof target!=='string'||!target||!/\p{Script=Han}/u.test(target))continue;
   let valid=true;const live=()=>{try{return valid=valid&&current()===true&&g.current()&&(!prior||prior.current())&&doc.sections[section.p-1]===section&&ordinals.every((n,i)=>section.units[n]===units[i]&&!blocked(units[i])&&body.lines[n]===sources[i]&&same([body.result[n],body.unresolved[n],units[i].tr],values[i]));}catch{return valid=false;}};
   if(live())out.push(Object.freeze({ordinals,source:g.source,target,current:live}));
  }return Object.freeze(out);
 }catch{return [];}
}
export async function prepareOrdinaryCompleteSupplementSource({doc,section,body,ordinals,target,terms=null,source,edition,sourceSession,OPS,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||typeof target!=='string'||!target||doc?.fileDigest!==edition||doc.sections?.[section?.p-1]!==section||
   !Array.isArray(ordinals)||ordinals.length<2||ordinals.length>6||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n!==ordinals[i-1]+1)||!body||!Array.isArray(body.lines)||!Array.isArray(body.result)||!Array.isArray(body.unresolved))return null;
  const members=freeze(ordinals),units=members.map(n=>section.units[n]),sources=units.map(u=>u?.orig),translations=units.map(u=>u?.tr),whole=sources.join(' '),sourceSHA=sha(whole);
  if(sources.some((s,i)=>typeof s!=='string'||units[i].text!==s)||members.some((n,i)=>body.lines[n]!==sources[i]))return null;
  const installed=doc.publicReconstructedBodyReadingAt?.(section.p),group=readPublicReconstructedFullRawGroups(installed,{doc,page:section.p}).filter(g=>g.exactSupplementalWhole&&g.current()&&g.source===whole&&g.sourceSHA===sourceSHA&&same(g.ordinals,members));
  if(group.length!==1||!installed)return null;
  const reading=installed.readings.filter(r=>r.source===whole&&r.sourceSHA===sourceSHA&&r.sourceOnly===true&&r.paintAuthority===false&&r.review===true&&sha(r.target)===r.targetSHA);
  if(reading.length!==1||!members.every((n,i)=>installed.affectedRows.some(r=>r.index===n&&r.sourceSHA===sha(sources[i]))))return null;
  const committed=readCommittedExactSupplementalWhole({doc,body,ordinals:members}),expected=()=>committed?committed.target:group[0].expectedTarget??reading[0].target;
  const exactTarget=()=>target===projectRequiredTerminology(whole,expected(),terms);
  if(!exactTarget()||committed&&!committed.current())return null;
  const bodyRefs=[body.lines,body.result,body.unresolved],bodyRows=()=>members.map(n=>[body.lines[n],body.result[n],body.unresolved[n]]),bodyStamp=JSON.stringify(bodyRows()),termStamp=terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null;
  const sourceReader=doc.publicReconstructedBodyReadingAt;
  let logicalValid=true;const logicalCurrent=()=>{try{const now=doc.publicReconstructedBodyReadingAt(section.p);return logicalValid=Boolean(logicalValid&&current()===true&&doc.sections[section.p-1]===section&&doc.publicReconstructedBodyReadingAt===sourceReader&&now?.readings.includes(reading[0])&&group[0].current()&&(!committed||committed.current())&&exactTarget()&&
    (terms instanceof Map?JSON.stringify([[...terms],[...terms.userKeys??[]]]):null)===termStamp&&body.lines===bodyRefs[0]&&body.result===bodyRefs[1]&&body.unresolved===bodyRefs[2]&&JSON.stringify(bodyRows())===bodyStamp&&members.every((n,i)=>section.units[n]===units[i]&&units[i].orig===sources[i]&&units[i].tr===translations[i]));}catch{return logicalValid=false;}};
  let valid=true;
  if(!logicalCurrent())return null;
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page:section.p,edition});
  if(!currentOrdinaryVisualOperatorScene(a,{page:a?.page,list:a?.list}))return null;
  const trace=captureOrdinaryVisualLogicalSourceTranscript(a.page,a.list,OPS,a);if(!trace||trace.modes.length)return null;
  const memberships=members.map(n=>nativeOwnedPrimaryLineIndicesForDocument(doc,section.p,n)),rows=[],selected=[];
  for(const [i,n] of members.entries()){
   const u=units[i],other=a.independent.units[n],owner=readNativeOwnedMultilineLineIndicesAndOwner(memberships[i],{doc,page:section.p,ordinal:n})?.owner;
   const independent=a.proofRows[n];
   if(!owner||!independent||!same([owner.sourceSHA,owner.geometrySHA,owner.indices],[independent.sourceSHA,independent.geometrySHA,independent.indices])||u.orig!==other.orig||u.boxes.length!==other.boxes.length||!same(memberships[i].lines.flatMap(l=>l.indices),owner.indices))return null;
   for(const [j,b] of other.boxes.entries()){
    const indices=memberships[i].lines[j].indices;if(!same(['text','orig','x','y','w','h','noOverlay'].map(k=>u.boxes[j][k]),['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]))||b.noOverlay||!indices.length||normal(indices.map(k=>a.raw.items[k].str).join(''))!==normal(b.text)||indices.some(k=>selected.includes(k)))return null;
    let scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],refusal,detail,matched=matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true,onRefusal:(x,y)=>{refusal=x;detail=y;}});
    if(matched?.length===0&&refusal==='m7'&&detail==='n10'){const shifted=matchOwnedShiftedNativeLineShows(trace.out,scope,b,a.raw.items,indices);if(shifted){scope=shifted.scope;matched=shifted.matches;}}
    if(matched?.length!==1)return null;
    rows.push(Object.freeze({scope:freeze(scope),original:b.text,indices:freeze(indices),shows:freeze(matched[0].map(k=>trace.out[k].i)),h:b.h,y:b.y}));selected.push(...indices);
   }
  }
  const chosen=rows.flatMap(r=>r.shows);if(!chosen.length||selected.some((n,i)=>i&&n<=selected[i-1])||chosen.some((n,i)=>i&&n<=chosen[i-1])||!logicalCurrent())return null;
  const authored=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:chosen,edition,sourceSession,current:logicalCurrent,ordinaryAuthoredInk:true});
  const first=authored?.roles[0];if(!first||authored.roles.length!==chosen.length||authored.roles.some((r,i)=>r.index!==chosen[i]||r.ink!==first.ink||r.bold!==first.bold||r.italic!==first.italic)||!authored.current())return null;
  const live=()=>{try{return valid=Boolean(logicalCurrent()&&a.current()&&memberships.every(m=>m.current())&&authored.current());}catch{return valid=false;}};
  const token=Object.freeze({}),data=Object.freeze({token,members,rows:freeze(rows),source:whole,sourceSHA,target,memberTargets:null,selectedRawIndices:freeze(selected),selectedShows:freeze(chosen),stylePlan:Object.freeze({baseStyle:Object.freeze({ink:first.ink,bold:first.bold,italic:first.italic}),styles:Object.freeze([])}),authoredInkPolicy:null,current:live,mountedLogicalCurrent:logicalCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!live())return null;receipts.set(token,data);return data;
 }catch{return null;}
}
export function readOrdinaryCompleteSupplementSource(token){const r=receipts.get(token);return r?.current()?r:null;}

// Exact whole group is counted only after its actual captured source/target
// ledger; raw body and durable learning remain untouched.
export function captureOrdinarySupplementVisualBody({doc,section,body,terms,rows,current}={}){
 try{const groups=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current}),used=new Set(),picked=[],result=body.result.slice(),unresolved=body.unresolved.slice();
 for(const g of groups){const hit=rows.filter(r=>r.source===g.source&&r.translation===g.target&&same(r.memberOrdinals,g.ordinals)&&r.boxes?.length);if(hit.length!==1||g.ordinals.some(n=>used.has(n)))continue;g.ordinals.forEach((n,i)=>{used.add(n);result[n]=i?'':g.target;unresolved[n]=false;});picked.push(g);}
 if(!picked.length)return null;const effective={...body,result,unresolved};let valid=true;const live=()=>{try{return valid=valid&&current()===true&&picked.every(g=>g.current());}catch{return valid=false;}};return live()?Object.freeze({effective,current:live,groups:Object.freeze(picked)}):null;
 }catch{return null;}
}
