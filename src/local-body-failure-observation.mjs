// Opt-in diagnostic only. No source/target text, provider, memory or paint
// authority leaves this module. An observation is tied to the actual live
// native document, unit and committed body entry, not a caller's row number.
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
const probes=new WeakMap(),children=new WeakMap(),committedEntries=new WeakSet();
const routes=new Set(['direct','rule-lead','figure-follow','caption-body','sentence-retry','instruction-retry']);
const subtypes=new Set(['marker-missing','marker-duplicate','marker-foreign','marker-malformed','marker-restore-refused','marker-no-target-script','unexpected-marker','repeated-output','natural-align-unmatched']);
const detail=(issue,value)=>issue==='protected-anchor-unmatched'&&subtypes.has(value)?value:null;
const sameRevision=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const issues=new Set(['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','printed-numeric-order-screen','number-mismatch','number-unit-binding','printed-measurement-changed','missing-condition','missing-prohibition','printed-model-prose-echo','data-intent-unverified','whole-source-instruction-unverified','whole-source-group-unproved','marian-input-token-limit','marian-output-token-limit','mozilla-empty-target','source-context-conflict','inconsistent-procedure-source','natural-reading-screen-rejected','native-continued-paragraph-reading-only']);
const stages=new Set(['natural-primary','primary','protected-primary','anchor-retry','compact-retry']);
const typed=x=>issues.has(x)?x:'other';
const enabled=()=>globalThis.__observeLocalModelRequests===true;
let active=null;
export function localBodyFailureProbe(doc,section,unit,ordinal,revision){
 try{if(!enabled()||!Array.isArray(revision)||!doc?.renderComparison||!Number.isSafeInteger(ordinal)||ordinal<0||section?.units?.[ordinal]!==unit||doc.sections?.[section.p-1]!==section||unit.text!==unit.orig)return null;
 const token=Object.freeze({});probes.set(token,{doc,section,unit,ordinal,source:unit.text,boxes:unit.boxes,geometry:JSON.stringify(unit.boxes.map(b=>[b.x,b.y,b.w,b.h])),revision:revision.slice(),first:null,used:false});return token;}catch{return null;}
}
function liveProbe(token){
 const child=children.get(token),p=probes.get(child?.parent??token);
 if(!enabled()||!p||p.used||p.revoked)return null;
 try{if(p.doc.sections?.[p.section.p-1]!==p.section||p.section.units?.[p.ordinal]!==p.unit||p.unit.orig!==p.source||p.unit.text!==p.source||p.unit.boxes!==p.boxes||p.geometry!==JSON.stringify(p.unit.boxes.map(b=>[b.x,b.y,b.w,b.h]))){p.revoked=true;return null;}}
 catch{p.revoked=true;return null;}
 return {p,route:child?.route??'direct',parent:child?.parent??token};
}
// Child tokens carry only the closed diagnostic role, never a source/target
// identity or authority. The original current native row still owns evidence.
export function childLocalBodyFailureProbe(token,route){
 try{const live=liveProbe(token);if(!live||route==='direct'||!routes.has(route))return null;const child=Object.freeze({});children.set(child,{parent:live.parent,route});return child;}catch{return null;}
}
export function observeLocalBodyModelFailure(token,stage,issue,subtype=null){
 try{const live=liveProbe(token);if(live&&!live.p.first&&stages.has(stage)){const i=typed(issue);live.p.first=Object.freeze({stage,issue:i,route:live.route,subtype:detail(i,subtype)});}}catch{}
}
export function observeLocalBodyTerminalSubtype(token,source,issue,subtype){
 try{const live=liveProbe(token);if(live&&live.route==='direct'&&source===live.p.source)live.p.terminal=Object.freeze({issue:typed(issue),subtype:detail(issue,subtype)});}catch{}
}
export function recordCommittedLocalBodyFailures(job,section,entry,drafts,revision,readRevision){
 try{
  if(!enabled()||typeof readRevision!=='function'||committedEntries.has(entry)||!job?.doc?.renderComparison||job.doc.sections?.[section.p-1]!==section||job.sections?.[section.p-1]!==entry||!Array.isArray(drafts)||drafts.length!==section.units.length||section.units.length>4096)return;
  const doc=job.doc,edition=doc.fileDigest;if(!/^[a-f0-9]{64}$/u.test(edition))return;
  committedEntries.add(entry);
  let revisionValid=false;try{revisionValid=sameRevision(revision,readRevision());}catch{}
  const rows=[];for(const [i,d] of drafts.entries()){
   const p=probes.get(d.modelFailureProbe);if(!p||p.used||p.revoked)continue;p.used=true;
   if(!revisionValid||entry.unresolved?.[i]!==true||d.u!==section.units[i]||entry.lines[i]!==d.u.text||entry.result[i]!==d.a?.text||d.a.untranslated!==true)continue;
   if(p.doc!==doc||p.section!==section||p.unit!==d.u||p.ordinal!==i||!sameRevision(p.revision,revision)||p.source!==d.u.text||p.boxes!==d.u.boxes||p.geometry!==JSON.stringify(d.u.boxes.map(b=>[b.x,b.y,b.w,b.h])))continue;
   rows.push({unit:d.u,source:d.u.text,target:entry.result[i],ordinal:i,first:p?.first??null,terminalIssue:typed(d.a.issue),terminalSubtype:p.terminal?.issue===typed(d.a.issue)?p.terminal.subtype:null,valid:true});
  }
  if(!rows.length)return;
  if(!active||!active.valid||active.job!==job||active.doc!==doc||active.edition!==edition)active={job,doc,edition,pages:new Map(),valid:true};
  if(active.pages.size>=400&&!active.pages.has(section.p))return;
  active.pages.set(section.p,{section,entry,rows,revision:revision.slice(),readRevision,valid:true});
  if(!Object.hasOwn(globalThis,'__readLocalBodyFailureRows'))Object.defineProperty(globalThis,'__readLocalBodyFailureRows',{value:readLocalBodyFailureRows,configurable:false});
 }catch{/* passive diagnostics never affect publication */}
}
export function readLocalBodyFailureRows(){
 try{
  if(!enabled()||!active||!active.valid)return null;
  if(active.job.doc!==active.doc||active.doc.fileDigest!==active.edition){active.valid=false;return null;}
  const {job,doc,edition,pages}=active,rows=[];
  for(const [page,p] of pages){
   if(!p.valid)continue;
   if(doc.sections[page-1]!==p.section||job.sections[page-1]!==p.entry||!sameRevision(p.revision,p.readRevision())){p.valid=false;continue;}
   const owner=nativeItemOwnershipForDocument(doc,page);
   for(const r of p.rows){
    if(rows.length>=4096)return null;
    if(!r.valid)continue;
    if(p.section.units[r.ordinal]!==r.unit||r.unit.orig!==r.source||r.unit.text!==r.source||p.entry.lines[r.ordinal]!==r.source||p.entry.result[r.ordinal]!==r.target||p.entry.unresolved?.[r.ordinal]!==true){r.valid=false;continue;}
    const proof=owner?.rows[r.ordinal],sourceSHA=boundedSourceSHA256(r.source),targetSHA=boundedSourceSHA256(r.target);
    if(!proof||proof.sourceSHA!==sourceSHA||!targetSHA||!['native-extraction-source-items-only','native-oriented-extraction-source-items-only'].includes(proof.role)){r.valid=false;continue;}
    rows.push({page,ordinal:r.ordinal+1,sourceSHA,targetSHA,geometrySHA:proof.geometrySHA,firstModelStage:r.first?.stage??null,firstModelIssue:r.first?.issue??null,firstModelRoute:r.first?.route??null,firstModelSubtype:r.first?.subtype??null,terminalIssue:r.terminalIssue,terminalSubtype:r.terminalSubtype});
   }
  }
  return {schema:'local-native-body-failure-v1',edition,rows};
 }catch{if(active)active.valid=false;return null;}
}
