import{bindPreparedNativeAuthoredDecorations}from './protected-native-authored-decoration.mjs';
// Complete current approved source ownership, using the same live native
// source scene as the actual direct renderer. No raster, translation,
// source omission, target paint, or Save authority is minted by this plan.
import {prepareAcceptedNativeBodyPage,readAcceptedNativeBodyOccurrence} from './reviewed-accepted-page-associations.mjs';
import {readCurrentApprovedNativeWholeGroups} from './approved-native-group-source.mjs';
import {currentOrdinaryCompleteSupplementGroups} from './ordinary-complete-supplement-source.mjs';
import {captureCompactBodyUnresolved} from './ordinary-reviewed-retained-group.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {nativeOwnedPrimaryLineIndicesForDocument} from './native-item-ownership.mjs';
import {readNativeRunInCelsiusPhysicalRows} from './native-run-in-celsius-source.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript,ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint} from './pdf-native-scoped-omission.mjs';
import {resolveOrdinaryWholeShowLine} from './ordinary-rendered-page-preview.mjs';
import {matchRecoveredPhysicalLineShows} from './native-recovered-line-matching.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
import {issueProtectedNativeSourceCustody} from './protected-native-source-custody.mjs';
export {readProtectedNativeApprovedSourceReceipt} from './protected-native-source-custody.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
// All callbacks here are synchronous source-only readers. The complete source
// snapshot is checked once on entry; nested readback checks cannot interleave
// an event loop edit. Never retain the fence across await or an external call.
export function createSynchronousNativeSourceFence(fullCurrent){
 let depth=0;const current=()=>depth>0||fullCurrent()===true;
 const scoped=read=>{if(depth)return read()===true;if(fullCurrent()!==true)return false;depth++;try{return read()===true;}finally{depth--;}};
 return Object.freeze({current,scoped});
}
export async function prepareProtectedNativeApprovedSourcePlan({doc,section,body,terms,context,source,sourceSession,OPS,current,blocked=()=>true,blockedGroup=blocked,requiredOrdinals=null,onStage}={}){
 try{
  if(current?.()!==true||doc.sections?.[section.p-1]!==section||!(terms instanceof Map)||typeof blocked!=='function'||typeof blockedGroup!=='function'||!Array.isArray(body?.lines)||!Array.isArray(body?.result)||body.lines.length!==section.units.length||body.result.length!==body.lines.length)return null;
  const edition=doc.fileDigest,page=section.p,units=section.units,refs=units.slice(),bodyLines=body.lines,bodyResults=body.result,status=captureCompactBodyUnresolved(body),targetsStamp=JSON.stringify([bodyLines,bodyResults]);if(!status)return null;
  const allOrdinals=units.map((_,i)=>i),wanted=requiredOrdinals??allOrdinals;if(!Array.isArray(wanted)||new Set(wanted).size!==wanted.length||wanted.some(n=>!Number.isSafeInteger(n)||n<0||n>=units.length))return null;
  const view=section.view,sections=doc.sections,termsStamp=()=>JSON.stringify([[...Map.prototype.entries.call(terms)],[...terms.userKeys??[]],[...terms.conflicts??[]]]),unitsStamp=()=>JSON.stringify([view?.viewBox,view?.rotation,units.map(u=>[u.orig,u.text,u.tr,u.boxes])]);
  const initialTerms=termsStamp(),initialUnits=unitsStamp();
  let logicalValid=true;const fullLogical=()=>{try{return logicalValid=logicalValid&&current()===true&&doc.fileDigest===edition&&doc.sections===sections&&doc.sections[page-1]===section&&section.view===view&&section.units===units&&units.length===refs.length&&refs.every((u,i)=>units[i]===u&&u.orig===bodyLines[i]&&u.text===u.orig)&&body.lines===bodyLines&&body.result===bodyResults&&status.current(wanted)&&JSON.stringify([bodyLines,bodyResults])===targetsStamp&&termsStamp()===initialTerms&&unitsStamp()===initialUnits;}catch{return logicalValid=false;}};
  const fence=createSynchronousNativeSourceFence(fullLogical),logical=fence.current;
  if(!logical())return null;
  const groups=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current:logical,blocked:u=>blocked(u),blockedGroup:u=>blockedGroup(u)}),authoritative=readCurrentApprovedNativeWholeGroups(doc,page),owners=[],taken=new Set();
  for(const g of groups){const issued=authoritative.find(a=>same(a.ordinals,g.ordinals)&&a.source===g.source&&a.expectedTarget===g.target&&a.current());if(!issued||!g.current()||g.ordinals.some(n=>taken.has(n)||!wanted.includes(n)))continue;
   const owner=Object.freeze({ordinals:Object.freeze(g.ordinals.slice()),source:g.source,target:g.target,current:()=>logical()&&issued.current()&&g.current()});if(!owner.current())continue;owners.push(owner);owner.ordinals.forEach(n=>taken.add(n));
  }
  const contextCurrent=context??{nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:section.view,nativePageRotation:section.view.rotation,documentDigest:edition,sourcePage:page,nativePageLines:bodyLines};
  const available=prepareAcceptedNativeBodyPage({doc,section,terms,context:contextCurrent,current:logical,ordinals:wanted.filter(n=>!taken.has(n)),blocked:(u,r)=>{const i=units.indexOf(u);return blocked(u,r)||i<0||bodyLines[i]!==u.orig||bodyResults[i]!==r.translation||status.at(i)===true||u.tr!=null&&u.tr!==r.translation;}});
  for(const a of available.values()){const n=a.ordinal;if(!readAcceptedNativeBodyOccurrence(a,{doc,section})||taken.has(n))continue;
   const live=()=>logical()&&a.current()&&bodyResults[n]===a.target&&status.at(n)!==true&&(a.unit.tr==null||a.unit.tr===a.target);
   if(!live())continue;owners.push(Object.freeze({ordinals:Object.freeze([n]),source:a.source,target:a.target,authority:a,current:live}));taken.add(n);
  }
  if(!owners.length||requiredOrdinals&&wanted.some(n=>!taken.has(n))||!logical())return null;
  owners.sort((a,b)=>a.ordinals[0]-b.ordinals[0]);
  const scene=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page,edition});if(!scene?.current()||!currentOrdinaryVisualOperatorScene(scene,{page:scene.page,list:scene.list})||!logical())return null;
  const trace=captureOrdinaryVisualLogicalSourceTranscript(scene.page,scene.list,OPS,scene);if(!ordinaryVisualTracePaintModesAllowed(trace,true))return null;
  const targets=[],selectedRaw=[],selectedShows=[],used=new Set(),omitted=new Set(),partials=new Map();
  for(const o of owners){for(const ordinal of o.ordinals){
   const u=units[ordinal],physical=o.authority?.nativePhysical,m=physical??nativeOwnedPrimaryLineIndicesForDocument(doc,page,ordinal);if(!m?.current())return null;
   const independent=scene.proofRows?.[ordinal];
   if(physical){const p=readNativeRunInCelsiusPhysicalRows(scene.independent,ordinal);if(!p?.current()||p.anchorSHA!==physical.anchorSHA||p.sourceSHA!==physical.sourceSHA||!same(p.indices,physical.indices)||!same(p.rows,physical.rows))return null;}
   else if(!independent||o.authority&&(independent.sourceSHA!==o.authority.nativeOwner.sourceSHA||independent.geometrySHA!==o.authority.nativeOwner.geometrySHA||!same(independent.indices,o.authority.nativeOwner.indices)))return null;
   const lines=physical?physical.rows:u.boxes;
   for(const [k,line] of lines.entries()){
    let matched, q;
    const indices=physical?line.indices:m.lines[k]?.indices;if(!indices?.length)return null;
    if(physical){q=line.scope;const groups=matchRecoveredPhysicalLineShows(trace.out,q,line.text,{microIdentity:true});if(groups?.length!==1)return null;matched=groups[0].map(i=>trace.out[i]);}
    else{const r=resolveOrdinaryWholeShowLine({rows:trace.out,scope:scope(line),line,raw:scene.raw.items,indices,view:scene.view.viewBox});if(!r)return null;q=r.scope;matched=r.shows;}
    const shows=matched.map(r=>r.i);if(!rect(q)||shows.some(n=>used.has(n))||!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,shows))return null;shows.forEach(n=>used.add(n));selectedShows.push(...shows);selectedRaw.push(...indices);
    if(o.authority?.closedSourceRelation==='publisher-part-conjunction'){
     const pair=o.source.match(/^([A-Z]{2,}[0-9][A-Z0-9-]*) and ([A-Z]{2,}[0-9][A-Z0-9-]*)$/u);
     if(!pair||o.target!==pair[1]+' 及 '+pair[2]||o.ordinals.length!==1||lines.length!==1||matched.length!==3||matched[0].text.trim()!==pair[1]||matched[1].text.trim()!=='and'||matched[2].text.trim()!==pair[2]||matched.some(r=>!rect(r.bounds)))return null;
     const full=Object.freeze({scope:Object.freeze(q.slice()),original:line.text,shows:Object.freeze(shows.slice())}),replace=matched[1];
     partials.set(ordinal,{full,retained:[matched[0].i,matched[2].i],replace:replace.i});
     omitted.add(replace.i);targets.push(Object.freeze({ordinal,scope:Object.freeze(replace.bounds.slice()),original:replace.text,shows:Object.freeze([replace.i]),partialNative:true}));
    }else{shows.forEach(n=>omitted.add(n));targets.push(Object.freeze({ordinal,scope:Object.freeze(q.slice()),original:line.text,shows:Object.freeze(shows.slice())}));}
   }
  }}
  if(new Set(selectedRaw).size!==selectedRaw.length||!logical())return null;
  const sceneCurrent=()=>fence.scoped(()=>owners.every(o=>o.current())&&scene.current()===true);
  const actual=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:page,page:scene.page,list:scene.list,OPS,indices:selectedShows.slice().sort((a,b)=>a-b),edition,sourceSession,current:sceneCurrent,ordinaryAuthoredInk:true});if(!actual?.current()||actual.roles.length!==selectedShows.length)return null;
  const byShow=new Map();for(const r of actual.roles){const observed=trace.out.find(q=>q.i===r.index);if(!observed||!rect(observed.bounds))return null;byShow.set(r.index,Object.freeze({...r,bounds:Object.freeze(observed.bounds.slice()),units:observed.units}));}
  const preparedOwners=owners.map(o=>{const p=partials.get(o.ordinals[0]);return p?Object.freeze({...o,paintTarget:'及',partialSource:Object.freeze({full:p.full,fullScope:p.full.scope,retained:Object.freeze(p.retained.map(id=>byShow.get(id))),replace:byShow.get(p.replace)})}):o;});
  const styles=new Map(preparedOwners.map(o=>[o.ordinals[0],Object.freeze(targets.filter(t=>o.ordinals.includes(t.ordinal)).map(t=>Object.freeze(t.shows.map(id=>byShow.get(id)))))]));
  const decorations=bindPreparedNativeAuthoredDecorations({owners:preparedOwners,styles,list:scene.list,OPS,annotations:scene.annotations});if(!decorations)return null;
  const geometry=readOrdinarySourceSceneGeometry(scene,new Set(selectedRaw),scene.view.viewBox,OPS);if(!geometry?.native||!geometry.links?.current())return null;
  const freezeScopes=values=>Object.freeze(values.filter(rect).map(q=>Object.freeze(q.slice()))),foreignNativeShowScopes=freezeScopes(trace.out.filter(r=>!omitted.has(r.i)&&rect(r.bounds)).map(r=>r.bounds)),foreignVectorScopes=freezeScopes(geometry.native.filter(r=>r.kind==='vector'&&!decorations.some(d=>d.index===r.index)).map(r=>r.scope)),foreignRasterScopes=freezeScopes(geometry.raster),sourceLinkScopes=freezeScopes(geometry.links.scopes);
  const foreignPaintScopes=Object.freeze([...foreignNativeShowScopes,...foreignVectorScopes,...foreignRasterScopes]),foreignScopes=Object.freeze([...foreignPaintScopes,...sourceLinkScopes]);
  const frozenOwners=Object.freeze(preparedOwners),frozenTargets=Object.freeze(targets),ordinals=Object.freeze(preparedOwners.flatMap(o=>o.ordinals)),receipt=Object.freeze({doc,page,decorations,owners:frozenOwners,targets:frozenTargets,ordinals,source:preparedOwners.map(o=>o.source).join(' '),target:preparedOwners.map(o=>o.target).join(''),renderedTarget:preparedOwners.map(o=>o.paintTarget??o.target).join(''),current:()=>fence.scoped(()=>preparedOwners.every(o=>o.current())),sourceOnly:true,paintAuthority:false,saveAuthority:false});
  const planCurrent=()=>fence.scoped(()=>receipt.current()&&scene.current()&&actual.current()&&geometry.links.current());if(!planCurrent())return null;
  if(!issueProtectedNativeSourceCustody(receipt,logical))return null;
  try{onStage?.('protected-native-approved-source-plan-current');}catch{}
  return planCurrent()?Object.freeze({receipt,owners:frozenOwners,targets:frozenTargets,styles,decorations,foreignScopes,foreignPaintScopes,foreignNativeShowScopes,foreignVectorScopes,foreignRasterScopes,sourceLinkScopes,current:planCurrent,logicalCurrent:logical,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
