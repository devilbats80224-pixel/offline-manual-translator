import {currentPreservedUnreadableGraphicFrame} from './preserved-unreadable-original-graphic.mjs';
import {currentRitApprovedOwnerSplit} from './current-rit-approved-owner-split.mjs';
import {ordinaryFastHoldStages} from './ordinary-source-stage-diagnostic.mjs';
import {currentFo13FigureBodyRepairs} from './current-fo13-figure-source.mjs';
import {currentRequiredReadingEquivalent} from './current-required-reading-equivalence.mjs';
export {currentRequiredReadingEquivalent} from './current-required-reading-equivalence.mjs';
import {readFreshReviewedUISourceCells,hasCurrentFreshReviewedGraphicLiteral} from './fresh-reviewed-graphic-source.mjs';
import {reviewedUISourceCellRect,currentReviewedUIRasterCellContains,reviewedUIInnerPanelContains,reviewedUIAdjacentTargetOnly} from './ordinary-reviewed-ui-source-visual.mjs';
import {captureCompactBodyUnresolved,readApprovedArchivedUiRoleRepairs} from './ordinary-reviewed-retained-group.mjs';
import {sourceBoundReviewedOperationalContinuation} from './ordinary-reviewed-operational-continuation.mjs';
import {isRetainedPhysicalStage,ordinaryLocalTargetFitHoldStages} from './ordinary-source-stage-diagnostic.mjs';
import {readRpsDiagramLiteralRole} from './rps-maintenance-body.mjs';
import {isCurrentRetainedOrdinaryGroup} from './retained-reading-alignment.mjs';
import {readComparisonFigureCaption} from './supply-labels.mjs';
import {readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation} from './publisher-equipment-ui-relations.mjs';
import {isOrdinaryAdjacentArtworkStage} from './ordinary-adjacent-wordmark-visual.mjs';
import {currentNativeRaisedCelsiusLiteral,nativeRaisedDegreeGroups} from './native-raised-degree-groups.mjs';
import {readVerifiedInstalledVisualArchive} from './reviewed-results-pack.mjs';
import {printedNumericInvariant,printedLiteralPolicy} from './printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {approvedBrandTerm,acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading} from './public-embedded-image-draft-reading.mjs';
import {hasCurrentReviewedCameraLiteralReading} from './retrospective-photo-reading.mjs';
import {nativeItemOwnershipForPage,captureNativeItemOwnershipRowsForDocument} from './native-item-ownership.mjs';
import {captureDerivedFigure} from './current-render-generation.mjs';
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';
import {ordinaryExactGraphicFragmentCoverage} from './exact-graphic-fragment-intake.mjs';
import {currentApprovedSeparateWholeVisualReading} from './ordinary-complete-supplement-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {prepareExactRecoveredRetainedBodyReading} from './exact-recovered-retained-body-reading.mjs';
import phrasePack from './public-technical-phrase-pack.json' with {type:'json'};
// Scheduling only: snapshots and current source custody are supplied by the
// independent page renderer. No translation, paint, or native Save authority.
export async function runOrdinaryVisualCompletion({pages,controller,costAt,capture,current,onPage}={}){
 if(!Array.isArray(pages)||!pages.length||new Set(pages).size!==pages.length||pages.some(p=>!Number.isSafeInteger(p)||p<1)||typeof capture!=='function'||typeof current!=='function'||!controller?.available||!controller?.observe)return null;
 let next=0,peak=0;const pending=new Map(),results=new Map();
 const live=()=>current()===true&&controller.current()===true;
 const activeBytes=()=>[...pending.keys()].reduce((n,i)=>n+(costAt?.(pages[i])?.bytes??0),0);
 try{
  while(live()&&(next<pages.length||pending.size)){
   const count=next<pages.length?controller.available({first:next,last:pages.length-1,costAt:i=>costAt?.(pages[i]),activeBytes:activeBytes(),activeCount:pending.size}):0;
   for(let n=0;n<count&&next<pages.length&&live();n++){
    const i=next++,page=pages[i],start=controller.now();
    pending.set(i,Promise.resolve().then(()=>capture(page,live)).then(frame=>({i,page,frame,elapsedMs:controller.now()-start}),()=>({i,page,frame:null,elapsedMs:controller.now()-start})));
   }
   peak=Math.max(peak,pending.size);if(!pending.size)break;
   const completed=await Promise.race(pending.values());pending.delete(completed.i);
   if(!live())break;
   let frame=completed.frame;try{if(frame?.page!==completed.page||frame.current()!==true)frame=null;}catch{frame=null;}
   results.set(completed.page,frame);await onPage?.(completed.page,frame,{peak,active:pending.size,elapsedMs:completed.elapsedMs});
   if(live())await controller.observe({elapsedMs:completed.elapsedMs,costs:[costAt?.(completed.page)],activeBytes:activeBytes()});
  }
 }finally{await Promise.allSettled(pending.values());}
 return {results,peak,stopped:!live()};
}
// Plan once before painting a page. This is an already approved source-
// qualified projector, not a new provider or a target text equality rule.
// The ordinary BODY producer omits the own unresolved field when every
// owner has completed. Genuine absence is therefore all false, not a
// missing reading. Explicit undefined, accessors, inherited flags or an
// invalid array remain held; never create a new unresolved property.
function ordinaryRequiredBodyUnresolved(body){
 try{
  const descriptor=Object.getOwnPropertyDescriptor(body,'unresolved');
  if(!descriptor){if('unresolved' in body)return null;return {read:i=>Number.isSafeInteger(i)&&i>=0&&i<body.lines.length&&!('unresolved' in body)?false:undefined,explicit:null};}
  if(!Object.hasOwn(descriptor,'value')||!Array.isArray(descriptor.value)||descriptor.value.length!==body.lines.length)return null;
  const values=descriptor.value;
  return {explicit:values,read:i=>{const current=Object.getOwnPropertyDescriptor(body,'unresolved'),v=Object.getOwnPropertyDescriptor(values,String(i));return current&&Object.hasOwn(current,'value')&&current.value===values&&values.length===body.lines.length&&v&&Object.hasOwn(v,'value')&&typeof v.value==='boolean'?v.value:undefined;}};
 }catch{return null;}
}
// No source parse is needed for unchanged pages. Unknown and explicit local
// corrections are never promoted by this planning pass.
export function ordinaryRequiredBodyRepairPlan({body,terms,blocked=()=>false,edition=null,page=null}={}){
 try{if(!(terms instanceof Map)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||body.lines.length!==body.result.length)return [];const unresolved=ordinaryRequiredBodyUnresolved(body);if(!unresolved)return [];
  const changes=[],grouped=new Set();
  for(const r of [...currentFo13FigureBodyRepairs({edition,page,lines:body.lines,targets:body.result}),currentRitApprovedOwnerSplit({edition,page,lines:body.lines,targets:body.result,terms})].filter(Boolean)){
   if(r.ordinals.some(n=>unresolved.read(n)!==false||blocked(body.lines[n],n)))continue;
   const source=r.ordinals.map(n=>body.lines[n]).join(' '),target=r.targets.join('');
   const relevant=set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&k.trim()&&source.toLowerCase().includes(k.trim().toLowerCase()));
   if(relevant(terms.userKeys)||relevant(terms.conflicts)||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!conditionScreen(source,target))continue;
   const atomicGroup=r.ordinals.length>1?Object.freeze(r.ordinals.slice()):null;
   for(const [part,n] of r.ordinals.entries()){grouped.add(n);changes.push(Object.freeze({ordinal:n,source:body.lines[n],oldTarget:body.result[n],target:r.targets[part],...(atomicGroup?{atomicGroup}:{})}));}
  }
  for(const r of readApprovedArchivedUiRoleRepairs({edition,page,lines:body.lines,targets:body.result,terms})){
   if(blocked(r.source,r.memberOrdinals[0])||r.memberOrdinals.some(n=>grouped.has(n)||unresolved.read(n)!==false||blocked(body.lines[n],n)))continue;
   const atomicGroup=Object.freeze(r.memberOrdinals.slice());for(const [part,n] of atomicGroup.entries()){grouped.add(n);changes.push(Object.freeze({ordinal:n,source:body.lines[n],oldTarget:body.result[n],target:r.memberTargets[part],atomicGroup}));}
  }

  // A printed caption can end with an orphan "water" after its earlier
  // fragment already translated DI as the entire noun. Repair the two
  // adjacent source owners in one semantic transaction. The linked SKU is
  // retained in the first owner's reading; actual visual reflow remains
  // free to choose line breaks and preserve the native authored link.
  for(const [i,source] of body.lines.entries()){
   const m=typeof source==='string'&&source.match(/^Fig (\d+): Dampen (HT\d+[A-Z]?) UltraSOLV® Sponge in DI$/u),wipes=typeof source==='string'&&source.match(/^Fig (\d+): Standard fab wipes soaked with DI$/u);
   const old=m?'圖 '+m[1]+'：用去離子水沾濕 '+m[2]+' UltraSOLV® 無塵清潔海綿。':wipes?'圖 '+wipes[1]+'：以去離子水浸濕的廠內標準擦拭布。':null;
   if(grouped.has(i)||grouped.has(i+1)||!old||body.lines[i+1]!=='water'||unresolved.read(i)!==false||unresolved.read(i+1)!==false||body.result[i]!==old||body.result[i+1]!=='水'||blocked(source,i)||blocked('water',i+1))continue;
   const full=source+' water',target=m?['圖 '+m[1]+'：將 '+m[2]+' UltraSOLV® 無塵清潔海綿以去離子','水沾濕。']:['圖 '+wipes[1]+'：廠內標準擦拭布以去離子','水浸濕。'];
   if(terms.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k.trim()&&full.toLowerCase().includes(k.trim().toLowerCase())))continue;
   if(!printedNumericInvariant(full,target.join('')).exact||translationIssues(full,target.join(''),true).length||!conditionScreen(full,target.join('')))continue;
   const atomicGroup=Object.freeze([i,i+1]);for(const [part,n] of atomicGroup.entries()){grouped.add(n);changes.push(Object.freeze({ordinal:n,source:body.lines[n],oldTarget:body.result[n],target:target[part],atomicGroup}));}
  }
  for(const [i,source] of body.lines.entries()){
   if(grouped.has(i)||grouped.has(i+1)||unresolved.read(i)!==false||unresolved.read(i+1)!==false)continue;
   const tail=body.lines[i+1],pair=readPublisherWaferProcessRunPair(source,tail);
   if(!pair||typeof body.result[i]!=='string'||typeof body.result[i+1]!=='string'||!translationIssues(tail,body.result[i+1],true).includes('process-recipe-food-sense')||blocked(source,i)||blocked(tail,i+1))continue;
   const full=source+' '+tail;
   if(terms.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k.trim()&&full.toLowerCase().includes(k.trim().toLowerCase())))continue;
   if(!printedNumericInvariant(full,pair.join('')).exact||translationIssues(full,pair.join(''),true).length||!conditionScreen(full,pair.join('')))continue;
   const atomicGroup=Object.freeze([i,i+1]);for(const [part,n] of atomicGroup.entries()){grouped.add(n);changes.push(Object.freeze({ordinal:n,source:body.lines[n],oldTarget:body.result[n],target:pair[part],atomicGroup}));}
  }
  for(const [ordinal,source] of body.lines.entries()){if(grouped.has(ordinal))continue;const oldTarget=body.result[ordinal];if(typeof source!=='string'||typeof oldTarget!=='string'||!/\p{Script=Han}/u.test(oldTarget))continue;
   if(unresolved.read(ordinal)===true){
    // A prior hold is not a missing translation when a currently known,
    // complete printed figure caption already reproduces that exact target.
    // Never clear unknown prose, a conflicting/custom term or an unplaced row
    // by this check; the normal current page placement still follows.
    const m=source.match(/^Fig(?:ure)?\.?\s+(\d+[a-z]?)\s*:\s*(.+)$/iu);
    const caption=m&&readComparisonFigureCaption(m[2]),target=caption&&'圖 '+m[1]+'：'+caption;
    const relevant=set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&k.trim()&&source.toLowerCase().includes(k.trim().toLowerCase()));
    if(target&&target===oldTarget&&!blocked(source,ordinal)&&!relevant(terms.userKeys)&&!relevant(terms.conflicts)&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&!translationIssues(source,target,true).length)changes.push(Object.freeze({ordinal,source,oldTarget,target,oldUnresolved:true}));
    continue;
   }
   if(unresolved.read(ordinal)!==false)continue;
   const target=projectRequiredTerminology(source,oldTarget,terms,{nativePageLines:body.lines,retainHeldReading:true}),retainedLiteral=target===source&&oldTarget==='ROPS 平平列'&&readRpsDiagramLiteralRole(source,body.lines,ordinal)===source;if(typeof target!=='string'||currentRequiredReadingEquivalent(source,oldTarget,target,terms)||!retainedLiteral&&!/\p{Script=Han}/u.test(target)||blocked(source,ordinal)||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target)||translationIssues(source,target,true).some(i=>!translationIssues(source,oldTarget,true).includes(i)))continue;changes.push(Object.freeze({ordinal,source,oldTarget,target,...(retainedLiteral?{retainedLiteral:true}:{})}));
  }return changes;
 }catch{return [];}
}
// The commit uses actual page-owned native extraction, not a stored target
// or a stale historical frame. Only this page changes before its independent
// paint-generation lease; other concurrent pages remain current. Do not
// create a strict/native placement approval or change unknown fragments.
export function applyOrdinaryRequiredBodyRepairs({body,section,terms,current,blocked=()=>false,edition=null}={}){
 try{if(typeof current!=='function'||!current()||!section||!Array.isArray(section.units)||section.units.length!==body?.lines?.length)return [];
  const unresolved=ordinaryRequiredBodyUnresolved(body);if(!unresolved)return [];const plan=ordinaryRequiredBodyRepairPlan({body,terms,blocked,edition,page:section.p});if(!plan.length)return [];const owners=nativeItemOwnershipForPage(section);if(!owners)return [];
  const committed=[],handled=new Set(),prepare=r=>{const i=r.ordinal,u=section.units[i],owner=owners.rows[i],value=u?.tr;if(!current()||blocked(r.source,i)||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==sourceHash(r.source)||!owner.indices.length||u.orig!==r.source||u.text!==r.source||!u.boxes?.length||u.boxes.some(b=>b.noOverlay)||body.lines[i]!==r.source||body.result[i]!==r.oldTarget||unresolved.read(i)!==Boolean(r.oldUnresolved)||r.oldUnresolved&&Object.getOwnPropertyDescriptor(unresolved.explicit,String(i))?.writable!==true||Object.getOwnPropertyDescriptor(body.result,String(i))?.writable!==true||value!=null&&value!==r.oldTarget&&value!==r.target)return null;
   if(r.retainedLiteral&&(section.p!==5||section.units.some((v,n)=>v.orig!==v.text||v.orig!==body.lines[n])||readRpsDiagramLiteralRole(r.source,body.lines,i)!==r.source))return null;
   const nativeChange=(value===r.oldTarget||r.oldUnresolved&&value==null)&&Object.getOwnPropertyDescriptor(u,'tr')?.writable===true;if((value===r.oldTarget||r.oldUnresolved&&value==null)&&!nativeChange)return null;
   return {r,i,u,owner,nativeChange};};
  const apply=({r,i,u,owner,nativeChange})=>{body.result[i]=r.target;if(r.oldUnresolved)unresolved.explicit[i]=false;if(nativeChange)u.tr=r.target;committed.push(Object.freeze({ordinal:i,sourceSHA:owner.sourceSHA,targetSHA:sourceHash(r.target)}));};
  for(const r of plan){
   if(handled.has(r.ordinal))continue;
   if(r.atomicGroup){const rows=r.atomicGroup.map(n=>plan.find(x=>x.ordinal===n&&x.atomicGroup===r.atomicGroup));r.atomicGroup.forEach(n=>handled.add(n));if(rows.some(x=>!x))continue;
    const ready=rows.map(prepare);if(ready.some(x=>!x)||!current()||new Set(ready.flatMap(x=>x.owner.indices)).size!==ready.flatMap(x=>x.owner.indices).length)continue;ready.forEach(apply);
   }else{const ready=prepare(r);if(ready)apply(ready);}
  }return committed;
 }catch{return [];}
}
// Only genuine captured region search rows are supplied by the current frame.
// Exact joined members may represent a single translated paragraph. Reject
// ambiguous/overlapping membership and empty or malformed physical boxes.
const visualNorm=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
const physicalBoxes=boxes=>Array.isArray(boxes)&&boxes.length>0&&boxes.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3]);
// The retained raw native extraction need not equal a genuinely authored
// current mounted preview reading. This only classifies source reading
// evidence, never native Save, physical original-operator removal or a
// completed page. The existing frame current guard holds the actual paint.
export function readCurrentMountedRecoveredReadingOrdinals(frame,body,nativeSection,{doc,terms,readings,current,blocked=()=>false,fallbacks}={}){
 try{
  if(frame?.partial===true||frame?.sourceOnly!==true||frame?.saveVerified!==false||frame.current?.()!==true||nativeSection?.p!==frame.page||!Array.isArray(frame.rows)||!Array.isArray(frame.layout)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||body.lines.length!==body.result.length||nativeSection.units.length!==body.lines.length)return [];
  const owners=nativeItemOwnershipForPage(nativeSection);if(!owners)return [];
  const rows=frame.rows,seen=new Set(),out=[];
  const members=r=>r.memberOrdinals??[r.rowId],validOwner=i=>{const u=nativeSection.units[i],o=owners.rows[i];return Number.isSafeInteger(i)&&u?.orig===body.lines[i]&&u.text===body.lines[i]&&o?.role==='native-extraction-source-items-only'&&o.sourceSHA===sourceHash(u.orig)&&o.indices?.length>0;};
  const exactRowsFor=(is,source,target)=>rows.filter(r=>JSON.stringify(members(r))===JSON.stringify(is)&&r.rowId===is[0]&&r.source===source&&r.translation===target&&physicalBoxes(r.boxes));
  const uniqueMembers=(r,is)=>is.every(i=>rows.filter(x=>members(x).includes(i)).length===1)&&is.every(validOwner)&&new Set(is.flatMap(i=>owners.rows[i].indices)).size===is.flatMap(i=>owners.rows[i].indices).length;
  for(const row of rows){
   const is=members(row);
   if(!Array.isArray(is)||!is.length||is.some((i,k)=>!Number.isSafeInteger(i)||k&&i!==is[k-1]+1||seen.has(i)||body.unresolved?.[i]!==true||body.result[i]!==body.lines[i])||!uniqueMembers(row,is)||!is.some(i=>body.lines[i].includes('�')))continue;
   const source=is.map(i=>body.lines[i]).join(' '),target=row.translation,scope={edition:frame.sourceSHA,page:frame.page,kind:is.length===1?'body':'body-group'};
   if(exactRowsFor(is,source,target).length!==1||frame.layout.filter(l=>l.page===frame.page&&l.kind==='ordinary-exact-recovered-placement'&&l.state==='preview-only'&&l.previewOnly===true&&l.saveVerified===false&&l.source===source&&l.translation===target).length!==1)continue;
   const exact=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
   const approved=exact&&positive?.scope==='exact-source-origin'&&exact.sourceSHA===sourceHash(source)&&exact.targetSHA===sourceHash(target)&&exact.translation===target&&positive.targetSHA===exact.targetSHA;
   if(!approved){
    // A previously reviewed recovered logical source may not have a raw
    // source association (the extraction contains damaged ligatures).
    // Reuse only the live private glyph token and existing independently
    // reviewed source/target reading, not a newly learned malformed key.
    if(exact||is.length!==1||doc?.sections?.[frame.page-1]!==nativeSection||doc.fileDigest!==frame.sourceSHA||!(terms instanceof Map)||current?.()!==true||!(fallbacks instanceof Map)||!Array.isArray(readings))continue;
    const i=is[0],unit=nativeSection.units[i],matches=readings.filter(r=>r.page===frame.page&&r.ordinal===i&&r.token);
    if(matches.length!==1)continue;const proof=prepareExactRecoveredRetainedBodyReading({token:matches[0].token,doc,page:frame.page,unit,terms,current,blocked:(u,s)=>u!==unit||blocked(s,i)});
    if(!proof?.current()||proof.originalSourceSHA!==sourceHash(source)||proof.logicalSourceSHA!==sourceHash(proof.source)||proof.source.includes('�')||proof.text!==target||proof.targetSHA!==sourceHash(target)||proof.sourceOnly!==true||proof.review!==true||proof.paintAuthority!==false||proof.saveAuthority!==false)continue;
    fallbacks.set(i,proof);
   }
   // A separately mounted continuation may already complete this approved
   // source fragment. When an exact curated full phrase binds these members,
   // require its complete adjacent source/target and visible owned tail.
   const related=phrasePack.filter(g=>g.edition===scope.edition&&g.page===scope.page&&g.rows.some(x=>is.includes(x.index)));
   if(related.length){
    if(related.length!==1)continue;const g=related[0],selected=g.rows.filter(x=>is.includes(x.index)),other=g.rows.filter(x=>!is.includes(x.index));
    if(JSON.stringify(selected.map(x=>x.index))!==JSON.stringify(is)||!(is.length===1&&other.length===0)&&selected.map(x=>x.target).join('')!==target||!g.rows.every(x=>validOwner(x.index)&&sourceHash(body.lines[x.index])===x.sourceSHA&&sourceHash(x.target)===x.targetSHA)||!other.every(x=>body.unresolved?.[x.index]!==true&&body.result[x.index]===x.target&&exactRowsFor([x.index],body.lines[x.index],x.target).length===1&&rows.filter(r=>members(r).includes(x.index)).length===1)||new Set(g.rows.flatMap(x=>owners.rows[x.index].indices)).size!==g.rows.flatMap(x=>owners.rows[x.index].indices).length)continue;
   }
   is.forEach(i=>{seen.add(i);out.push(i);});
  }
  return frame.current()===true?out.sort((a,b)=>a-b):[];
 }catch{return [];}
}
// A captured exact recovered owner is already physically present. Project its
// accepted current reading into the effective publisher body, not the raw
// native extraction. This does not establish native editing or Save authority.
export function captureOrdinaryMountedRecoveredVisualBody({doc,page,frame,body,baseProjection=null,terms,readings=[],current,blocked=()=>false}={}){
 try{
  const section=doc?.sections?.[page-1];if(doc?.fileDigest!==frame?.sourceSHA||!(terms instanceof Map)||current?.()!==true||!section)return null;
  const seal=captureVisualInspectionCurrent(page,frame,body,null),fallbacks=new Map(),ready=new Set(readCurrentMountedRecoveredReadingOrdinals(frame,body,section,{doc,terms,readings,current,blocked,fallbacks}));
  if(!seal?.()||!ready.size)return null;
  const original=baseProjection?.effective??body;if(baseProjection&&baseProjection.current?.()!==true)return null;
  if(original.lines!==body.lines&&(!Array.isArray(original.lines)||original.lines.length!==body.lines.length||original.lines.some((s,i)=>s!==body.lines[i])))return null;
  const flags=ordinaryRequiredBodyUnresolved(original);if(!flags||!Array.isArray(original.result)||original.result.length!==body.lines.length)return null;
  const result=original.result.slice(),unresolved=body.lines.map((_,i)=>flags.read(i)),picked=[];
  if(unresolved.some(x=>typeof x!=='boolean'))return null;
  for(const row of frame.rows){
   const is=row.memberOrdinals??[row.rowId],source=row.source,target=row.translation;
   if(!is.length||!is.every(i=>ready.has(i))||blocked(source,is[0])||is.some(i=>blocked(body.lines[i],i)))continue;
   const logical=is.length===1?fallbacks.get(is[0])?.source??source:source;
   if(!printedNumericInvariant(logical,target).exact||!conditionScreen(logical,target)||translationIssues(logical,target,true).length||!currentRequiredReadingEquivalent(logical,target,projectRequiredTerminology(logical,target,terms,{nativePageLines:body.lines,retainHeldReading:true}),terms))continue;
   if(is.some((i,k)=>unresolved[i]===false&&result[i]!== (k?'':target)))continue;
   if(!is.some(i=>unresolved[i]))continue;
   is.forEach((i,k)=>{result[i]=k?'':target;unresolved[i]=false;});picked.push({is,source,logicalProof:is.length===1?fallbacks.get(is[0])??null:null});
  }
  if(!picked.length)return null;
  const ownership=captureNativeItemOwnershipRowsForDocument(doc,page,picked.flatMap(r=>r.is));if(!ownership||ownership.size!==picked.flatMap(r=>r.is).length)return null;
  const effective={...original,lines:body.lines,result,unresolved},derived=captureDerivedFigure(effective),termStamp=JSON.stringify([...terms]),termKeys=[terms.userKeys,terms.conflicts],termKeyStamp=JSON.stringify(termKeys.map(s=>s instanceof Set?[...s]:null));let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.sections[page-1]===section&&doc.fileDigest===frame.sourceSHA&&seal()&&derived()&&JSON.stringify([...terms])===termStamp&&termKeys[0]===terms.userKeys&&termKeys[1]===terms.conflicts&&JSON.stringify(termKeys.map(s=>s instanceof Set?[...s]:null))===termKeyStamp&&(!baseProjection||baseProjection.current()===true)&&[...ownership.values()].every(x=>x.current())&&picked.every(r=>!blocked(r.source,r.is[0])&&(!r.logicalProof||r.logicalProof.current()===true&&!blocked(r.logicalProof.source,r.is[0]))&&r.is.every(i=>!blocked(body.lines[i],i)));}catch{return valid=false;}};
  return live()?Object.freeze({effective,current:live}):null;
 }catch{return null;}
}
export function ordinaryVisualBodyCoverage(rows,body,retainedGroups=[]){
 const matched=new Map(),sourceSearch=new Set(),retained=new Set(),valid=i=>Number.isSafeInteger(i)&&i>=0&&i<(body?.lines?.length??0);
 for(const row of rows??[]){
  const members=row?.memberOrdinals??[row?.rowId];
  if(!Array.isArray(members)||!members.length||new Set(members).size!==members.length||!members.includes(row.rowId)||!members.every(valid)||!physicalBoxes(row.boxes)||typeof row.source!=='string'||typeof row.translation!=='string')continue;
  const proof=Array.isArray(retainedGroups)&&retainedGroups.filter(g=>isCurrentRetainedOrdinaryGroup(g,body)&&g.disposition==='reading-complete'&&g.source===row.source&&g.target===row.translation&&JSON.stringify(g.indices)===JSON.stringify(members)&&g.memberSources.every((source,k)=>body.lines[members[k]]===source)&&members.every((n,k)=>body.unresolved?.[n]===true&&body.result?.[n]===(k?'':g.target)));
  const retainedGroup=proof?.length===1;
  if(!retainedGroup&&visualNorm(row.source)!==visualNorm(members.map(i=>body.lines[i]).join(' ')))continue;
  members.forEach(i=>sourceSearch.add(i));
  if(visualNorm(row.translation)!==visualNorm(members.map(i=>body.result?.[i]).join(' ')))continue;
  for(const i of members){if(retainedGroup)retained.add(i);matched.set(i,matched.has(i)?null:row);}
 }
 return {matched,sourceSearch,retained:new Set([...retained].filter(i=>matched.get(i))),search:new Set([...matched].filter(([,row])=>row).map(([i])=>i))};
}
function ordinaryVisualBlockStatus(frame,body,image,nativeSection,terms=null,requiredOverride=()=>false,retainedGroups=[],nativeDocumentRef=null){
 const coverage=ordinaryVisualBodyCoverage(frame?.rows,body,retainedGroups),layout=Array.isArray(frame?.layout)?frame.layout:[],overflow=Array.isArray(frame?.overflow)?frame.overflow:[],bodyMissing=[],bodyPlaced=[],bodyUnknown=[],bodyReadingHeld=[],bodyRequiredReadingCorrections=[],imageMissing=[],imageUnknown=[],imageReadingHeld=[],imageRequiredReadingCorrections=[];
 const maintenance=Array.isArray(body?.lines)&&maintenanceContext(body.lines);
 const literalGuards=[];
 const nativeRole=i=>({maintenanceContext:maintenance,nativePageLines:body?.lines,documentDigest:frame?.sourceSHA,sourcePage:frame?.page,sourceOrdinal:i,...(nativeSection&&Number.isSafeInteger(frame?.page)&&nativeSection.p===frame.page?{nativePageUnits:nativeSection.units,nativePageRotation:nativeSection.view?.rotation,nativePageView:nativeSection.view,nativeSectionRef:nativeSection,...(nativeDocumentRef&&nativeDocumentRef.fileDigest===frame.sourceSHA&&nativeDocumentRef.sections?.[frame.page-1]===nativeSection?{nativeDocumentRef}:{})}:{})});
 // A completed-result condition can straddle independently visible source
 // rows. Reuse the existing reviewed equipment UI relations, rather than
 // declaring one incomplete English fragment untranslated. Both actual
 // owners and the already source-bound reading must be present; this is
 // an additional accepted condition equivalence, not a target string gate.
 const currentResolvedBody=captureCompactBodyUnresolved(body);
 const ownerPresent=n=>!!coverage.matched.get(n)&&currentResolvedBody?.at(n)===false&&currentResolvedBody.current([n]);
 const reviewedSplitCompletion=(source,target,role)=>{
  const i=role.sourceOrdinal,lines=body?.lines,results=body?.result;
  if(Number.isSafeInteger(i)&&lines?.[i]===source&&results?.[i]===target&&
     (sourceBoundReviewedOperationalContinuation(lines,results,i,ownerPresent)||sourceBoundReviewedOperationalContinuation(lines,results,i-1,ownerPresent)))return true;
  if(!Number.isSafeInteger(i)||!Array.isArray(lines)||lines[i]!==source||!Array.isArray(results)||results[i]!==target||
     !(/\bWhen complete it$/iu.test(source)&&/^will indicate\b/iu.test(lines[i+1]??'')||/\bcheck if\b[^.!?]*[.!?]\s*If$/iu.test(source)&&/^this step is working\b/iu.test(lines[i+1]??''))||
     !ownerPresent(i)||!ownerPresent(i+1))return false;
  return sourceBoundPublisherSplitReading(lines,results,i,ownerPresent)&&conditionScreen(lines[i+1],results[i+1]);
 };
 // An unchanged English instruction is not a translation. Only the existing
 // exact printed role policy (or a reviewed standalone brand) may retain it.
 // An independently readable image cannot borrow a native table row's role.
 const readingHeld=(source,target,role={})=>{
  if(typeof source!=='string'||typeof target!=='string'||!visualNorm(target))return true;
  if(role.nativeSectionRef&&currentNativeRaisedCelsiusLiteral(source,role.nativeSectionRef,role.sourceOrdinal,role.nativePageLines)===target)return false;
  if(Number.isSafeInteger(role.sourceOrdinal)&&body.lines[role.sourceOrdinal]===source&&body.result[role.sourceOrdinal]===target&&sourceBoundPublisherHardwareCaptionContinuation(body.lines,body.result,role.sourceOrdinal,ownerPresent))return false;
  // A verified recurring native footer is a printed identifier, not a
  // translatable phrase. Its proof needs the actual owning document in
  // addition to the independently bound native page; a copied graph or
  // a filename inside an instruction does not inherit the role.
  if(Number.isSafeInteger(role.sourceOrdinal)&&/\.(?:docx?|pdf|pptx?|xlsx?)(?: [1-9][0-9]{0,3})?$/iu.test(source)&&printedLiteralPolicy(source,role).role==='verified-public-filename-footer'){
   const i=role.sourceOrdinal;let live=true;
   literalGuards.push(()=>{try{return live=live&&body.lines[i]===source&&printedLiteralPolicy(source,nativeRole(i)).role==='verified-public-filename-footer';}catch{return live=false;}});
   return source!==target;
  }
  if(Number.isSafeInteger(role.sourceOrdinal)&&printedLiteralPolicy(source,role).role==='verified-institution-header')return source!==target;
  if(visualNorm(source)===visualNorm(target)){
   if(!/[A-Za-z]/u.test(source))return false;
   if(source.trim()!==target.trim())return true;
   const literal=printedLiteralPolicy(source,role);
   // An opaque standalone part number is not an English instruction. Its
   // matching current native body row must remain printed verbatim; proving
   // the manufacturer's identity is unrelated to completing the translation.
   // This does not approve an identity, learn a term or excuse a missing row.
   if(literal.role==='part-number-form'&&literal.preserve&&Number.isSafeInteger(role.sourceOrdinal)&&role.nativePageLines?.[role.sourceOrdinal]===source)return false;
   return !literal.approved&&!(approvedBrandTerm(source.trim())&&acceptsApprovedBrandText(source,target));
  }
  if(/[A-Za-z]/u.test(source)&&!/\p{Script=Han}/u.test(target))return true;
  const w=printedNumericInvariant(source,target);
  return !w.identifiersMatch||!w.valuesMatch||!w.operatorsMatch||!w.unitPairsMatch||!w.measurementsMatch||(!conditionScreen(source,target)&&!reviewedSplitCompletion(source,target,role))||translationIssues(source,target,maintenance).length>0;
 };
 // The current approved source-qualified correction is checked once per
 // actual visible logical owner, not per English line. Do not require one
 // preferred phrasing; the projector only alters a demonstrated current
 // terminology or printed-role mismatch. Current user terms are respected.
 const approvedCurrent=(source,target,originals=[source])=>{try{return originals.some(s=>requiredOverride(s)===true)||!(terms instanceof Map)||typeof source!=='string'||typeof target!=='string'||currentRequiredReadingEquivalent(source,target,projectRequiredTerminology(source,target,terms,{nativePageLines:body?.lines??[],retainHeldReading:true}),terms);}catch{return false;}};
 // A current captured logical owner may already contain all physical
 // fragments of a Celsius expression. Use the existing native glyph role
 // once for the entire page, without re-parsing or requiring separate Chinese
 // text for the three original runs. Preserve the raw source rows and all
 // ordinary numeric/meaning checks; no detached Roman letter is normalized.
 let degreeGroups;
 const ownerSourceForQuality=owner=>{
  const members=owner.memberOrdinals;
  if(!Array.isArray(members)||members.length<2||!nativeSection||!owner.source.includes(' o C')&&!owner.source.includes(' degrees C o'))return owner.source;
  if(degreeGroups===undefined){
   degreeGroups=nativeSection.units?.length===body.lines.length&&nativeSection.units.every((u,i)=>u.orig===body.lines[i]&&u.text===body.lines[i])?nativeRaisedDegreeGroups(nativeSection):[];
  }
  const parts=members.map(n=>body.lines[n]),used=new Set();let changed=false;
  for(const g of degreeGroups){
   const at=members.indexOf(g.memberOrdinals[0]);
   if(g.role==='redundant-raised-celsius-mark'&&g.memberOrdinals.length===2){
    if(at>=0&&g.memberOrdinals.every((n,i)=>members[at+i]===n&&!used.has(n))&&parts[at].endsWith(g.temperature+' degrees C')&&parts[at+1]==='o'){parts[at]=parts[at].replace(/ degrees C$/u,'°C');parts[at+1]='';g.memberOrdinals.forEach(n=>used.add(n));changed=true;}
    continue;
   }
   if(g.role!=='raised-celsius-unit'||g.memberOrdinals.length!==3)continue;
   if(at<0||!g.memberOrdinals.every((n,i)=>members[at+i]===n&&!used.has(n))||!parts[at].endsWith(g.temperature)||parts[at+1]!=='o'||!/^C(?:$|[.,;:!?\s])/u.test(parts[at+2]))continue;
   parts[at]+='°'+parts[at+2];parts[at+1]=parts[at+2]='';g.memberOrdinals.forEach(n=>used.add(n));changed=true;
  }
  return changed?parts.filter(Boolean).join(' '):owner.source;
 };
 const ownerReadings=new Map();
 const aligned=s=>Array.isArray(s?.lines)&&Array.isArray(s?.result)&&s.lines.length===s.result.length;
 const isUnknown=(s,i)=>s.unresolved?.[i]===true&&/[A-Za-z]/u.test(s.lines[i]??'');
 const pending=(source,target)=>overflow.filter(r=>r.page===frame?.page&&r.source===source&&r.translation===target&&r.state==='search-pending').length===1&&layout.filter(r=>r.page===frame?.page&&r.source===source&&r.translation===target&&r.state==='preview-only').length===1;
 if(aligned(body))for(const [i,source] of body.lines.entries()){
  const target=body.result[i];if(isUnknown(body,i)&&!coverage.retained.has(i)){bodyUnknown.push(i);continue;}
  if(!visualNorm(source))continue;
  const owner=coverage.matched.get(i),translated=visualNorm(source)!==visualNorm(target)&&/\p{Script=Han}/u.test(target??'');
  if(owner){if(!ownerReadings.has(owner)){const qaSource=ownerSourceForQuality(owner);ownerReadings.set(owner,{required:approvedCurrent(qaSource,owner.translation,(owner.memberOrdinals??[owner.rowId]).map(n=>body.lines[n])),held:readingHeld(qaSource,owner.translation,(owner.memberOrdinals??[owner.rowId]).length===1&&owner.source===source?nativeRole(i):{})});}const q=ownerReadings.get(owner);if(!q.required)bodyRequiredReadingCorrections.push(i);if(q.held||!q.required){bodyReadingHeld.push(i);continue;}if(visualNorm(owner.source)!==visualNorm(owner.translation)&&/\p{Script=Han}/u.test(owner.translation))bodyPlaced.push(i);continue;}
  if(frame?.hiddenBodyOrdinals?.includes(i))continue;
  const required=approvedCurrent(source,target);if(!required)bodyRequiredReadingCorrections.push(i);if(!required||readingHeld(source,target,nativeRole(i))){bodyReadingHeld.push(i);continue;}
  if(translated&&body.lines.filter((s,k)=>s===source&&body.result[k]===target).length===1&&pending(source,target)){bodyPlaced.push(i);continue;}
  bodyMissing.push(i);
 }
 const uiProof=readFreshReviewedUISourceCells(image,{doc:nativeDocumentRef,page:frame?.page}),uiCells=new Map((uiProof?.owners??[]).flatMap(owner=>owner.cells.map(cell=>[cell.ordinal,{owner,cell}])));
 const imageGroups=new Map(),fragmentGroups=ordinaryExactGraphicFragmentCoverage({edition:frame?.sourceSHA,page:frame?.page,rotation:nativeSection?.view?.rotation??frame?.geometry?.rotation??0,section:image,layout});
 if(aligned(image))for(const [i,source] of image.lines.entries()){
  const target=image.result[i];if(isUnknown(image,i)){imageUnknown.push(i);continue;}
  if(!/[A-Za-z]/u.test(source))continue;
  if(hasCurrentFreshReviewedGraphicLiteral(image,{doc:nativeDocumentRef,page:frame?.page,index:i,source,target})||hasCurrentBundledPrintedImageLiteral(image,{edition:frame?.sourceSHA,page:frame?.page,index:i,source,target})||hasCurrentReviewedCameraLiteralReading(image,{edition:frame?.sourceSHA,page:frame?.page,index:i,source,target}))continue;
  if(hasCurrentBundledInlineControlReading(image,{edition:frame?.sourceSHA,page:frame?.page,index:i,source,target,body,coverage,frame}))continue;
  // Distinct actual fragment records jointly carry the current whole reading
  // and its unchanged original literal gaps; no fake whole-row paint record.
  // A missing/held/duplicate fragment still holds actual placement.
  const fragment=fragmentGroups.get(i),currentUI=uiCells.get(i);
  // Exact current source-cell coverage is another complete source owner;
  // a stale fragment plan is not superior to a unique actual whole-cell
  // commit. Keep the fragment gate for all rows without that current proof.
  if(fragment&&!currentUI){if(!approvedCurrent(source,target)){imageRequiredReadingCorrections.push(i);imageReadingHeld.push(i);}else if(!fragment.placed)imageMissing.push(i);continue;}
  const required=approvedCurrent(source,target);if(!required)imageRequiredReadingCorrections.push(i);if(!required||readingHeld(source,target)){imageReadingHeld.push(i);continue;}
  if(source===target||!/\p{Script=Han}/u.test(target??''))continue;
  const ui=currentUI;
  if(ui){
   const sourceBox=reviewedUISourceCellRect(ui.owner,ui.cell),sameRect=(a,b)=>physicalBoxes([a,b])&&a.every((v,j)=>Math.abs(v-b[j])<=1e-6);
   const raster=nativeDocumentRef?.rasterAt?.(frame?.page),disjoint=(a,b)=>a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1];
   const placements=layout.filter(r=>r.page===frame?.page&&r.sourceRowOrdinal===i&&r.sourceOperatorIndex===ui.owner.operatorIndex&&r.source===source&&r.translation===target&&sameRect(r.sourceBox,sourceBox)&&sameRect(r.anchor,ui.owner.anchor)&&physicalBoxes([r.box])&&r.previewOnly===true&&r.saveVerified===false&&(
    r.kind==='reviewed-ui-source-cell'&&r.state==='ocr-image-text-replaced'&&(r.box[0]>=ui.owner.anchor[0]&&r.box[1]>=ui.owner.anchor[1]&&r.box[2]<=ui.owner.anchor[2]&&r.box[3]<=ui.owner.anchor[3]||currentReviewedUIRasterCellContains({owner:ui.owner,cell:ui.cell,box:r.box,frame,view:nativeSection?.view}))||
    r.kind==='reviewed-ui-inner-source-cell'&&r.state==='image-caption'&&reviewedUIInnerPanelContains({proof:uiProof,owner:ui.owner,cell:ui.cell,box:r.box})||
    r.kind==='reviewed-ui-adjacent-source-cell'&&r.state==='image-caption'&&(r.sourceTargetOnlyNote!==true||reviewedUIAdjacentTargetOnly({proof:uiProof,owner:ui.owner,cell:ui.cell,box:r.box}))&&Array.isArray(raster)&&raster.length>0&&raster.every(b=>physicalBoxes([b])&&disjoint(r.box,b))
   ));
   if(placements.length!==1&&!(placements.length===0&&fragment?.placed))imageMissing.push(i);continue;
  }
  const key=JSON.stringify([source,target]);if(!imageGroups.has(key))imageGroups.set(key,[]);imageGroups.get(key).push(i);
 }
 for(const [key,ordinals] of imageGroups){
  const [source,target]=JSON.parse(key),placed=layout.filter(r=>r.page===frame?.page&&!['reviewed-ui-source-cell','reviewed-ui-adjacent-source-cell','reviewed-ui-inner-source-cell'].includes(r.kind)&&['ocr-image-text-replaced','image-caption','verified-native-figure-caption'].includes(r.state)&&r.source===source&&r.translation===target);
  // A current source-owned label carries original source geometry. Its
  // Chinese target may wrap or move within safe nearby space; the source
  // label and parent figure identities may not be exchanged.
  const sameSourceRect=(a,b)=>physicalBoxes([a])&&physicalBoxes([b])&&a.every((v,i)=>Math.abs(v-b[i])<=1e-6);
  const claims=Array.isArray(image?.labelBoxes)?image.labelBoxes:[],used=new Set(),withoutClaim=[];
  for(const i of ordinals){
   const expected=claims.filter(r=>r.i===i);
   if(!expected.length){withoutClaim.push(i);continue;}
   if(expected.length!==1||!physicalBoxes([expected[0].box,expected[0].figure])){imageMissing.push(i);continue;}
   const label=expected[0],matches=placed.filter(r=>!used.has(r)&&sameSourceRect(r.sourceBox,label.box)&&(sameSourceRect(r.anchor,label.figure)||r.anchor===undefined&&r.sourceRowOrdinal===i));
   if(matches.length!==1){imageMissing.push(i);continue;}
   used.add(matches[0]);
  }
  // Legacy readings with no current source geometry still require actual
  // distinct captured owner placements, never target-pixel resemblance.
  const rest=placed.filter(r=>!used.has(r)),owners=new Set(rest.flatMap(r=>physicalBoxes([r.sourceBox??r.box])?[JSON.stringify(r.sourceBox??r.box)]:[]));
  if(withoutClaim.length&&(withoutClaim.length===1?rest.length<1:owners.size!==withoutClaim.length))imageMissing.push(...withoutClaim);
 }
 const review=image?.imageReview,sourceUnreadable=review?.sourceUnreadable??0,unreadablePreserved=sourceUnreadable>0&&currentPreservedUnreadableGraphicFrame({frame,image,doc:nativeDocumentRef,nativeSection}),reviewHeld=!!review&&(review.uncertain>0||review.untranslated>0||review.graphicSourceUnknown>0||sourceUnreadable>0&&!unreadablePreserved);
 const resolvedFragmentWhole=r=>r?.page===frame?.page&&r.state==='image-caption-unplaced'&&r.sourceFragmentOnly!==true&&!r.blocker&&!r.sourceBox&&[...fragmentGroups].filter(([,q])=>q.placed&&q.source===r.source&&q.target===r.translation&&approvedCurrent(q.source,q.target)&&(!r.anchor||physicalBoxes([r.anchor])&&r.anchor.every((v,i)=>Math.abs(v-q.anchor[i])<=1e-6))).length===1;
 // Old preview-only markers described a different export method, not a
 // missing translation. Resolve only a genuinely placed, unique current
 // source/target reading with the actual preview commit. Never certify native Save.
 const resolvedNativeSaveOnly=r=>{
  if(r?.page!==frame?.page||r.kind!=='native-ordinary-fast-save-pending'||r.state!=='unsupported-layout'||r.previewOnly!==true||r.saveVerified!==false)return false;
  const members=body?.lines?.flatMap((s,i)=>s===r.source&&body.result[i]===r.translation?[i]:[])??[];
  if(members.length!==1)return false;const i=members[0],owner=coverage.matched.get(i);
  if(!owner||owner.source!==r.source||owner.translation!==r.translation||bodyReadingHeld.includes(i)||!physicalBoxes(owner.boxes))return false;
  return layout.filter(x=>x.page===r.page&&x.source===r.source&&x.translation===r.translation&&x.state==='preview-only'&&x.previewOnly===true&&x.saveVerified===false&&String(x.kind).startsWith('native-ordinary-')).length===1;
 };
 const holds=overflow.filter(r=>!resolvedFragmentWhole(r)&&!resolvedNativeSaveOnly(r)&&(r.state!=='search-pending'||!pending(r.source,r.translation)));
 return {literalGuards,aligned:aligned(body)&&aligned(image),bodyMissing,bodyPlaced,bodyUnknown,bodyReadingHeld,bodyRequiredReadingCorrections,imageMissing,imageUnknown,imageReadingHeld,imageRequiredReadingCorrections,coverage,reviewHeld,sourceUnreadable:unreadablePreserved?sourceUnreadable:0,holds};
}
const completeVisualBlocks=b=>b.aligned&&!b.reviewHeld&&!b.holds.length&&!b.bodyMissing.length&&!b.bodyUnknown.length&&!b.bodyReadingHeld.length&&!b.imageMissing.length&&!b.imageUnknown.length&&!b.imageReadingHeld.length;
// Visible completion is not approval or native Save. Search-only pending
// requires the unique current visible record, not merely desired text.
export function ordinaryVisualPageComplete(frame,body,image,nativeSection,terms=null,nativeDocumentRef=null){
 try{
  if(!frame||frame.partial===true||frame.current()!==true||!Array.isArray(frame.rows)||!Array.isArray(frame.overflow))return false;
  if(frame.archiveReceipt&&readVerifiedInstalledVisualArchive(frame.archiveReceipt,{page:frame.page,body,image})?.current())return true;
  const b=ordinaryVisualBlockStatus(frame,body,image,nativeSection,terms,undefined,[],nativeDocumentRef);
  return completeVisualBlocks(b);
 }catch{return false;}
}


// Bounded, content-free evidence of actual completed or held page work.
// The visible document remains the authority; these observations only identify
// the next source/placement work without needing another full render.
// Closed diagnostic route only, never arbitrary layout strings or source
// text. A reported owner hold remains held and its exact observed kind
// explains which independent ordinary/native preview route refused it.
const visualHoldKinds=new Set(['native-ordinary-current-source-pending','native-protected-owner-conflict','native-ordinary-fast-save-pending','native-local-multiline-preview','public-primary-body-reading-only','native-preview-proof-deferred','native-complete-mixed-sku-pending','native-separated-trademark-footer-preview','native-reviewed-supplement-held','native-paper-safety-unplaced','ordinary-native-carrier-deferred','native-ordinary-body-source-held','native-ordinary-current-protected-source','fo13-native-proof-pending','tel-composite-adjacent-source-protected','fo17-compact-adjacent-source-protected']);
export const ordinaryVisualHoldKind=value=>visualHoldKinds.has(value)?value:null;
function visualEvidenceFromBlocks(page,frame,body,image,elapsedMs,stages,retainedReading,blocks,nativeSection){
 const unknown=(section)=>Array.isArray(section?.lines)?section.lines.flatMap((s,i)=>section.unresolved?.[i]===true&&/[A-Za-z]/u.test(s)?[i]:[]):[];
 const match=(section,r)=>{if(!Array.isArray(section?.lines)||typeof r?.source!=='string')return [];return section.lines.flatMap((s,i)=>s===r.source&&section.result?.[i]===r.translation?[i]:[]);};
 const state=r=>['search-pending','output-reading-pending','unsupported-layout','image-overlap','style-unresolved','unresolved','image-caption-unplaced','native-paper-safety-unplaced'].includes(r?.state)?r.state:'other';
 const holdCount=blocks.holds.length,holds=blocks.holds.slice(0,256).map(r=>({state:state(r),body:match(body,r).slice(0,256),image:match(image,r).slice(0,256),...(ordinaryVisualHoldKind(r.kind)?{kind:ordinaryVisualHoldKind(r.kind)}:{}),...(ordinaryFastHoldStages.includes(r.ordinaryFastStage)?{ordinaryFastStage:r.ordinaryFastStage}:{})}));
 const bodyUnknown=Array.isArray(body?.result)&&body.lines?.length===body.result.length?blocks.bodyUnknown:unknown(body),imageUnknown=Array.isArray(image?.result)&&image.lines?.length===image.result.length?blocks.imageUnknown:unknown(image),covered=[...blocks.coverage.search].sort((a,b)=>a-b),placed=blocks.bodyPlaced;
 const retained=Array.isArray(retainedReading)?retainedReading.filter(g=>g?.current?.()===true&&g.page===page&&Array.isArray(g.indices)&&g.indices.every(i=>bodyUnknown.includes(i))):[],known=new Set(),review=new Set(),literal=new Set(),placement=new Set();
 for(const g of retained){const set=g.disposition==='reading-complete'?known:g.disposition==='reading-needs-review'?review:g.disposition==='literal'?literal:null;if(!set)continue;for(const i of g.indices){set.add(i);if(!blocks.coverage.matched.get(i))placement.add(i);}}
 const mounted=bodyUnknown.length&&nativeSection?readCurrentMountedRecoveredReadingOrdinals(frame,body,nativeSection).filter(i=>bodyUnknown.includes(i)):[];
 for(const i of mounted){known.add(i);review.delete(i);if(!blocks.coverage.matched.get(i))placement.add(i);}
 const translationMissing=bodyUnknown.filter(i=>!known.has(i)&&!review.has(i)&&!literal.has(i));
 return {bodyTranslationMissing:translationMissing.slice(0,256),retainedReadingComplete:[...known],...(mounted.length?{retainedMountedReadingComplete:mounted}:{}),retainedReadingNeedsReview:[...review],retainedPrintedLiteral:[...literal],retainedPlacementPending:[...placement],page,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null,rendered:!!frame,partial:frame?.partial===true,...(frame&&/^[a-f0-9]{64}$/u.test(frame.pngSHA??'')&&/^[a-f0-9]{64}$/u.test(frame.originalPNGSHA??'')?{pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,width:frame.canvasWidth,height:frame.canvasHeight}:{}),bodyUnresolved:bodyUnknown.slice(0,256),imageUnresolved:imageUnknown.slice(0,256),bodyPlaced:placed.slice(0,256),bodySearchCovered:covered.slice(0,256),bodySourceSearchCovered:[...blocks.coverage.sourceSearch].sort((a,b)=>a-b).slice(0,256),bodyPlacementMissing:blocks.bodyMissing.slice(0,256),bodyReadingHeld:blocks.bodyReadingHeld.slice(0,256),bodyRequiredReadingCorrections:blocks.bodyRequiredReadingCorrections.slice(0,256),imageReadingHeld:blocks.imageReadingHeld.slice(0,256),imageRequiredReadingCorrections:blocks.imageRequiredReadingCorrections.slice(0,256),imagePlacementMissing:blocks.imageMissing.slice(0,256),imageReviewHeld:blocks.reviewHeld,...(blocks.sourceUnreadable?{imageSourceUnreadablePreserved:blocks.sourceUnreadable}:{}),counts:{bodyUnresolved:bodyUnknown.length,imageUnresolved:imageUnknown.length,bodyPlaced:placed.length,bodySearchCovered:covered.length,holds:holdCount},holds,stages:stages.slice(0,48)};
}
// Partial progress is an already captured current visual snapshot, not a
// semantic/placement assessment. Do not project the source or classify the
// full body and figures until the final page observation. Ledger lengths are
// only actual captured records: missing obligations and final holds are
// intentionally absent, never presented as zero or complete.
export function ordinaryVisualPartialEvidence(page,frame,edition,elapsedMs,stages=[]){
 try{
  if(!frame||frame.partial!==true||typeof frame.current!=='function'||frame.current()!==true)return null;
  const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),w=frame.canvasWidth,h=frame.canvasHeight;
  if(!Number.isSafeInteger(page)||page<1||frame.page!==page||!hex(edition)||frame.sourceSHA!==edition||frame.sourceOnly!==true||frame.saveVerified!==false||!hex(frame.pngSHA)||!hex(frame.originalPNGSHA)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!Array.isArray(frame.rows)||!frame.rows.length||!Array.isArray(frame.layout)||!Array.isArray(frame.overflow))return null;
  return {page,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null,rendered:true,partial:true,assessment:'pending-final',sourceSHA:edition,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,width:w,height:h,capturedSearchRows:frame.rows.length,capturedLayoutRows:frame.layout.length,capturedOverflowRows:frame.overflow.length,stages:Array.isArray(stages)?stages.slice(0,48):[]};
 }catch{return null;}
}
export function ordinaryVisualPageEvidence(page,frame,body,image,elapsedMs,stages=[],retainedReading=[],nativeSection,nativeDocumentRef=null){
 return visualEvidenceFromBlocks(page,frame,body,image,elapsedMs,stages,retainedReading,ordinaryVisualBlockStatus(frame,body,image,nativeSection,null,undefined,[],nativeDocumentRef),nativeSection);
}

// Page-local own-data seal, not a semantic/model/pixel re-validation. Fully
// frozen fields need no repeated own-value scan, but any mutable descendant
// is still bound. PNG bytes are owned by the actual frame's current() lease;
// never walk or duplicate them here. Arbitrary supplied receipts cannot mint
// native/Save custody. A failed current guard latches, including ABA.
function captureVisualInspectionCurrent(page,frame,body,image){
 try{
  if(!frame||typeof frame!=='object'||!Number.isSafeInteger(page)||page<1)return null;
  const frameKeys=['page','current','partial','sourceSHA','sourceOnly','saveVerified','width','height','rotation','canvasWidth','canvasHeight','pngSHA','originalPNGSHA','png','originalPNG','geometry','rows','layout','overflow','hiddenBodyOrdinals','archiveReceipt'];
  const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(d&&!Object.hasOwn(d,'value'))throw Error('non-data frame');return d;};
  const slots=frameKeys.map(k=>[k,own(frame,k)]),slot=k=>slots.find(v=>v[0]===k)?.[1]?.value,frameCurrent=slot('current');
  if(slot('page')!==page||typeof frameCurrent!=='function')return null;
  const mutable=[],seen=new Set(),frozenFrame=Object.isFrozen(frame),proto=Object.getPrototypeOf(frame);
  function visit(v){
   if(v===null||v===undefined||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return;
   if(typeof v!=='object'||Object.getPrototypeOf(v)!==(Array.isArray(v)?Array.prototype:Object.prototype))throw Error('non-data visual inspection');
   if(seen.has(v))return;seen.add(v);
   const keys=Reflect.ownKeys(v),values=keys.map(k=>{if(typeof k!=='string')throw Error('non-data key');return own(v,k).value;});
   if(!Object.isFrozen(v))mutable.push({v,keys,values,proto:Object.getPrototypeOf(v)});
   for(const child of values)visit(child);
  }
  for(const value of [body,image,slot('rows'),slot('layout'),slot('overflow'),slot('hiddenBodyOrdinals'),slot('geometry')])visit(value);
  let live=true;
  return ()=>{try{
   if(!live||frameCurrent.call(frame)!==true)return live=false;
   if(!frozenFrame&&(Object.getPrototypeOf(frame)!==proto||slots.some(([k,d])=>{const now=own(frame,k);return !!d!==!!now||d&&(!Object.is(d.value,now.value)||d.enumerable!==now.enumerable); })))return live=false;
   if(mutable.some(({v,keys,values,proto})=>{const now=Reflect.ownKeys(v);return Object.getPrototypeOf(v)!==proto||keys.length!==now.length||keys.some((k,i)=>k!==now[i]||!Object.is(own(v,k)?.value,values[i]));}))return live=false;
   return true;
  }catch{return live=false;}};
 }catch{return null;}
}

// One actual page classification yields its diagnostic evidence and immediate
// complete decision. Delayed consumers must use current() on this exact
// observation (and keep their original frame/body/image/source identity).
// No supplied "complete" flag or caller receipt participates in the result;
// the ordinary status and genuine private archive path remain unchanged.
export function inspectOrdinaryVisualPage({page,frame,body,image,nativeSection,nativeDocumentRef=null,elapsedMs,stages=[],retainedReading=[],terms=null,requiredOverride=()=>false,requiredWholeGroups=[]}={}){
 let sourceRolesCurrent=()=>true;
 const required=Array.isArray(requiredWholeGroups)?requiredWholeGroups.filter(g=>g?.requiredWholeReading===true):[],retainedCurrent=Array.isArray(retainedReading)?retainedReading.filter(g=>isCurrentRetainedOrdinaryGroup(g,body)):[],seal=captureVisualInspectionCurrent(page,frame,body,image),current=()=>!!seal?.()&&sourceRolesCurrent()&&required.every(g=>g.current()===true)&&retainedCurrent.every(g=>isCurrentRetainedOrdinaryGroup(g,body));
 try{
  if(frame?.archiveReceipt&&seal&&frame.partial!==true&&Array.isArray(frame.rows)&&Array.isArray(frame.overflow)){
   const archive=readVerifiedInstalledVisualArchive(frame.archiveReceipt,{page,body,image});
   if(archive?.current()){
    let valid=true;const live=()=>{try{return valid=valid&&current()&&archive.current()===true;}catch{return valid=false;}};
    return Object.freeze({evidence:{...archive.evidence,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null},complete:live(),current:live});
   }
  }
  const blocks=ordinaryVisualBlockStatus(frame,body,image,nativeSection,terms,requiredOverride,retainedReading,nativeDocumentRef);
  sourceRolesCurrent=()=>blocks.literalGuards.every(check=>check());
  // Exact installed source-mode mistakes must not remain certified just
  // because their translated rows happened to have physical boxes.
  const uiRepairs=readApprovedArchivedUiRoleRepairs({edition:frame?.sourceSHA,page,lines:body?.lines,targets:body?.result,terms});
  for(const r of uiRepairs){if(requiredOverride(r.source)===true||r.memberOrdinals.some(n=>requiredOverride(body.lines[n])===true))continue;blocks.bodyReadingHeld=[...new Set([...blocks.bodyReadingHeld,...r.memberOrdinals])];blocks.bodyRequiredReadingCorrections=[...new Set([...blocks.bodyRequiredReadingCorrections,...r.memberOrdinals])];}
  // The real whole-caption association was already selected on this page.
  // A renderer that falls back to independently translated fragments must
  // not certify the duplicated or incomplete meaning as a complete page.
  for(const g of required){
   if(!g.current()||!Array.isArray(g.ordinals)||g.source!==g.ordinals.map(n=>body.lines[n]).join(' '))continue;
   const rows=(frame?.rows??[]).filter(r=>r.source===g.source&&r.translation===g.target&&JSON.stringify(r.memberOrdinals)===JSON.stringify(g.ordinals)&&physicalBoxes(r.boxes));
   if(rows.length!==1&&!currentApprovedSeparateWholeVisualReading(g,{body,frameRows:frame?.rows,nativeSection})){blocks.bodyReadingHeld=[...new Set([...blocks.bodyReadingHeld,...g.ordinals])];blocks.bodyRequiredReadingCorrections=[...new Set([...blocks.bodyRequiredReadingCorrections,...g.ordinals])];}
  }
  const evidence=visualEvidenceFromBlocks(page,frame,body,image,elapsedMs,Array.isArray(stages)?stages:[],retainedReading,blocks,nativeSection);
  const valid=current(),complete=valid&&frame.partial!==true&&Array.isArray(frame.rows)&&Array.isArray(frame.overflow)&&completeVisualBlocks(blocks);
  return Object.freeze({evidence,complete,current});
 }catch{
  const blocks=ordinaryVisualBlockStatus(null,null,null);
  return Object.freeze({evidence:visualEvidenceFromBlocks(page,null,null,null,elapsedMs,[],[],blocks),complete:false,current:()=>false});
 }
}
export function ordinaryVisualStageEvidence(event,elapsedMs){
 const stage=event?.stage??event?.phase;
 if(typeof stage!=='string'||!Number.isFinite(elapsedMs))return null;
 const cacheRoute=/^ordinary-(?:cache-(?:(?:background|foreground)-current|foreground-deferred-source-held)|source-painter-(?:dispatch|returned))$/u;
 const known=/^ui-layout-(?:enter|host-admitted|legacy-start|legacy-end|native-deferred|admission-end|compose-start|original-ready|ordinary-start|ordinary-end|compose-end|damaged-prepare-start|damaged-prepare-end|damaged-merge-start|damaged-merge-end)$/u;
 // Accept only closed categories; do not copy adaptive diagnostic payloads.
 const local=/^(?:ordinary-host-clean-(?:start|end|held)|ordinary-(?:entry-(?:admission|input|generation|boundary|signature|worker|canvas)-held|current-reading-repaired|native-carrier-deferred|inline-owner-source-held|inline-authored-owner-attempted|progress-snapshot-(?:end|held)|final-(?:source|procedure|owner|worker(?:-boundary|-no-result|-nondirect|-unexpected-blob)?|region|snapshot)-held)|white-paragraph-(?:ready|committed|target-ink-held|target-repeat-held|target-optical-(?:shape|backing|color-or-protected|source-scope|target-scope|counts|current)-held)|adaptive-target-fit(?:-current|-held)?|adaptive-owner-(?:prepare-current|prepare-held|compose-current|compose-held))$/u;
 const group=/^(?:selected-label-group|recovered-group|complete-supplement)-(?:source-ready|source-held|local-render-start|local-render-end|natural-fit-held|prepared|reading-held|crop-held|roles-held|uniform-role-held|source-host-held|lanes-held|current-held|target-held|exception-held|committed)$/u;
 const wholeRoute=/^complete-supplement-(?:route-(?:current|surface-held|cover-held|competing-held|source-session-held)|owner-held|attempted|source-proof-(?:input|body-status|body-owner|installed-reading|competing-reading|prepared-reading|local-reading|local-reading-current|target-current|logical-current|scene-current|source-trace|literal-witness|native-owner|physical-member|physical-rows|show-ineligible|show-geometry|show-identity|show-order|retained-suffix-owner|retained-suffix-show|show-role|literal-style|style|backdrop|final-current|exception)-held|source-proof-show-(?:ineligible|geometry|identity)-owner-[0-9]+-line-[0-9]+-held|(?:shared-native-(?:source|renderer|crop)|empty|target-geometry|target-member|foreign-target-pixel)-held|input-held|scene-held|show-held|inventory(?:-(?:input|scene-current|view|selected-shear|link-scope|cache-current|native|exception))?-held|physical-row-(?:plan|fit)-held|inline-emphasis-(?:source-held|source-pixels-held|source-current)|renderer-held|foreign-source-(?:pixel|unowned|protected|host-current|alpha|fallback-delta|fallback-role|fallback-current)-held|foreign-source-delta-(?:unowned-original-ink|nonflat-clean|protected-owner|authored-ink)-x--?[0-9]+-y--?[0-9]+-row-[0-9]+-held|source-host-held|selected-edge-(?:protected|role)-held|product-underline-(?:source-held|source-pixels-held|target-style-held|source-current|target-current))$/u;
 const literalRefusal=/^ordinary-literal-owner-[0-9]{1,4}-(?:(?:(?:reservation-)?(?:owner-current|reading-current|geometry|source-ink|host-current|exception)|reserved-host)-held|reserved-current)$/u;
 const ownerAttempt=/^ordinary-owner-[0-9]{1,4}-(?:attempted|no-path|local-attempted|bom-attempted)$/u;
 // Exact existing refusal stages are necessary to distinguish real source
 // ownership, authored ink, fit and host protection. No diagnostic payload
 // or arbitrary stage text is copied into page evidence.
 const bom=/^ui-layout-ordinary-bom-(?:group-eligible|fit-current|fit-held|held-(?:source|native-owner|link|geometry|separator|anchor|blocker|right|dimensions|white|fit|target|stamp|exception))$/u;
 const multiline=/^local-multiline-(?:shared-show-slice-current|shared-mark-source-current|shared-mark-source-current-held|shared-mark-source-delta-held|shared-selected-clean-current|selected-omission-recorded-show-current|source-lines-current|natural-target-current|numbered-procedure-role-current|flexible-authored-current|selected-omission-(?:source-current|(?:local-outside|opacity|protected-backing|host-selected-current|source-coverage)-held)|(?:semantic|viewport|trace|source-height|raw-line|show-match|show-identity|shared-show-clean|source-current|marks|foreign-geometry(?:-(?:input|scene-current|view|selected-shear|link-scope|cache-current|native|exception|link-overlap|source-current))?|inline-authored-(?:source|source-support|clean|scope|protected|uncleared|empty)|authored-roles|authored-alias|crop-geometry|local-original|local-clean|recorded-source-current|mounted-source|target-fit|target-current|target-backing|host-current|prior-overlap|host-protection|exception)-held|committed)$/u;
 const fast=/^ordinary-fast-(?:(?:input|owner|owner-current|source-page|source-compatible-cohort|source-trace|source-owner|source-line|source-show|source-order|source-link-overlap|source-marks|source-graphics|source-protection|source-roles|source-ink|target-fit)-held|source-ready|target-ready|committed)$/u;
 const category=/^protected-ordinary-batch-(?:start|held|receipt-held|committed)$/u.test(stage)||ordinaryLocalTargetFitHoldStages.includes(stage)||isRetainedPhysicalStage(stage)||isOrdinaryAdjacentArtworkStage(stage)||cacheRoute.test(stage)||known.test(stage)||local.test(stage)||group.test(stage)||wholeRoute.test(stage)||ownerAttempt.test(stage)||literalRefusal.test(stage)||bom.test(stage)||multiline.test(stage)||fast.test(stage)?stage:stage==='compose-start'||stage==='compose-end'?stage:/(?:source|owner)-(?:held|prepare|ready|current|start|end)/u.test(stage)?'source-owner':/(?:target|fit)-(?:held|ready|current|start|end)/u.test(stage)?'target-fit':/(?:commit|compose|paint)-(?:held|ready|current|start|end)/u.test(stage)?'paint-commit':null;
 return category?{stage:category,elapsedMs:Math.max(0,Math.round(elapsedMs))}:null;
}

// Keep the first closed graphic source/fit result even if later native
// placement emits more than the bounded page evidence capacity.
export function appendOrdinaryVisualStageEvidence(stages,entry){
 if(!entry)return;
 const essential=x=>/^ordinary-(?:cache-(?:(?:background|foreground)-current|foreground-deferred-source-held)|source-painter-(?:dispatch|returned))$/u.test(x)||/^local-authored-owner-[0-9]+-exception-[a-z-]+-after-[a-z-]+-held$/u.test(x)&&isRetainedPhysicalStage(x)||/^ui-layout-ordinary-bom-(?:group-eligible|fit-current|fit-held|held-(?:source|native-owner|link|geometry|separator|anchor|blocker|right|dimensions|white|fit|target|stamp|exception))$/u.test(x)||/^ordinary-literal-owner-[0-9]{1,4}-(?:(?:(?:reservation-)?(?:owner-current|reading-current|geometry|source-ink|host-current|exception)|reserved-host)-held|reserved-current)$/u.test(x)||/^protected-ordinary-batch-(?:start|held|receipt-held|committed)$/u.test(x)||ordinaryLocalTargetFitHoldStages.includes(x)||isOrdinaryAdjacentArtworkStage(x)||isRetainedPhysicalStage(x)||/^local-multiline-foreign-geometry-(?:input|scene-current|view|selected-shear|link-scope|cache-current|native|exception|link-overlap|source-current)-held$/u.test(x)||/^complete-supplement-(?:route-|owner-held|attempted|.*-held|committed$)/u.test(x);
 if(essential(entry.stage)&&stages.some(x=>x.stage===entry.stage))return;
 if(stages.length>=48){let victim=stages.findIndex((x,i)=>i>=32&&!essential(x.stage));if(victim<0)victim=stages.findIndex(x=>!essential(x.stage));if(victim<0)return;stages.splice(victim,1);}
 stages.push(entry);
}

// Eligibility is a page property, not whole-document completion. A source
// page, its committed body and (when needed) its own figure result must all
// exist. Later pages may continue translating while the current page is
// independently mounted/checked under the existing resource window.
export function ordinaryCommittedPageReady(job,page){
 try{
  if(!Number.isSafeInteger(page)||page<1||job?.doc?.sections?.[page-1]?.p!==page||!job.sections?.[page-1])return false;
  if(job.imageSections?.[page-1])return true;
  return !job.autoOcr&&!job.doc.illustratedPages?.length&&!job.publicTechnicalImagePending?.has(page);
 }catch{return false;}
}

// A failed capture may have no frame to carry its page-generation seal.
// Retain the exact dispatched page input; only a subsequent source/reading
// replacement or resolved native figure obligation permits another attempt.
export function captureOrdinaryHeldAttemptInput(job,page){
 return Object.freeze({section:job.doc?.sections?.[page-1],body:job.sections?.[page-1],image:job.imageSections?.[page-1],pending:job.publicTechnicalImagePending?.has(page)===true});
}
export function reopenChangedOrdinaryHeldAttempts(q,job){
 const reopened=[];if(q?.doc!==job?.doc||!q.attemptInputs)return reopened;
 for(const [page,prior] of q.attemptInputs){
  if(!q.attempted.has(page)||q.frames.has(page)||q.complete.has(page))continue;
  const now=captureOrdinaryHeldAttemptInput(job,page);
  if(prior.section===now.section&&prior.body===now.body&&prior.image===now.image&&prior.pending===now.pending)continue;
  q.attemptInputs.delete(page);q.attempted.delete(page);q.pageEvidence.delete(page);q.persistence.delete(page);q.publisher.delete(page);q.publisherRefusal?.delete(page);q.strictPreviewPages.delete(page);q.pendingImage?.delete(page);
  reopened.push(page);
 }
 return reopened;
}

// A single resource window across documents, not a per-document multiplier.
// Each dispatch observes newly ready documents; use selected priority for the
// initial slot, then prefer a document not already using a lane.
export async function runSharedOrdinaryVisualCompletion({work,refresh=async()=>{},waitForChange,waitWhenEmpty,selected,controller,current,maximumActive=()=>2,capture,onPage,onActive=()=>{}}={}){
 const pending=new Map(),served=new Map();let serial=0,peak=0;
 const live=()=>current()===true&&controller.current()===true;
 const activeBytes=()=>[...pending.values()].reduce((n,t)=>n+(t.item.cost?.bytes??0),0);
 try{while(live()){
  await refresh();if(!live())break;
  const items=work().filter(t=>![...pending.values()].some(x=>x.item.job===t.job&&x.item.page===t.page));
  const inFlight=j=>[...pending.values()].some(t=>t.item.job===j);
  const cap=Math.max(0,Math.min(controller.snapshot().ceiling,maximumActive()));
  while(items.length&&pending.size<cap&&live()){
   items.sort((a,b)=>Number(inFlight(a.job))-Number(inFlight(b.job))||((served.get(a.job)??0)-(served.get(b.job)??0))||Number(b.job===selected())-Number(a.job===selected())||a.priority-b.priority);
   const item=items.shift();if(!item.current()||[...pending.values()].filter(t=>t.item.job===item.job).length>=2)continue;
   if(!controller.available({first:0,last:0,costAt:()=>item.cost,activeBytes:activeBytes(),activeCount:pending.size}))break;
   const id=++serial,start=controller.now();served.set(item.job,(served.get(item.job)??0)+1);
   const promise=Promise.resolve().then(()=>capture(item,()=>live()&&item.current())).then(frame=>({id,item,frame,elapsedMs:controller.now()-start}),()=>({id,item,frame:null,elapsedMs:controller.now()-start}));
   pending.set(id,{item,promise});onActive({count:pending.size,bytes:activeBytes()});
  }
  peak=Math.max(peak,pending.size);if(!pending.size){const loading=waitWhenEmpty?.();if(!loading)break;await loading;continue;}
  const notified=waitForChange?.(),r=await Promise.race([...pending.values()].map(t=>t.promise).concat(notified?[notified.then(()=>null)]:[]));
  if(!r)continue;
  pending.delete(r.id);onActive({count:pending.size,bytes:activeBytes()});if(!live())break;
  if(r.item.current()){let frame=r.frame;try{if(frame?.page!==r.item.page||frame.current()!==true)frame=null;}catch{frame=null;}await onPage(r.item,frame,{peak,active:pending.size,elapsedMs:r.elapsedMs});}
  if(live())await controller.observe({elapsedMs:r.elapsedMs,costs:[r.item.cost],activeBytes:activeBytes()});
 }}finally{await Promise.allSettled([...pending.values()].map(t=>t.promise));onActive({count:0,bytes:0});}
 return {peak,stopped:!live()};
}

export {createOrdinaryVisualBoundaryCheck} from './ordinary-visual-boundary.mjs';
