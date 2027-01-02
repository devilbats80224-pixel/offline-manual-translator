import {memoSynchronousNativeSourceRead} from './native-synchronous-source-read-fence.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {requiresIndependentApprovedSourceRole} from './approved-domain-relations.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {currentRequiredReadingEquivalent} from './current-required-reading-equivalence.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
// Source-role-only rescue for independently reviewed intact native
// extraction owners. The actual immutable original edition and complete
// live page source roster are verified separately from glyph placement.
// This receipt intentionally cannot pass readAcceptedNativeBodyOccurrence:
// no native physical item, paint, save, or learning custody is minted.
import approvedNativeRosterBodySource from './current-approved-native-roster-body-source.json' with {type:'json'};
const issuedApprovedRosterBodyReadings=new WeakMap();
export function readApprovedNativeRosterBodyReading(entry,{doc,section}={}){
 try{const r=issuedApprovedRosterBodyReadings.get(entry);return r&&r.doc===doc&&r.section===section&&entry.current()===true?entry:null;}catch{return null;}
}
export function prepareApprovedNativeRosterBodyReadings({doc,section,bytes,terms,context,current=()=>false,blocked=()=>true,sourceReadFence=null}={}){
 const out=new Map();
 try{
  const data=approvedNativeRosterBodySource,edition=doc?.fileDigest,page=section?.p,units=section?.units,lines=context?.nativePageLines;
  if(data.schema!=='current-approved-native-roster-body-source-v1'||data.sourceOnly!==true||data.paintAuthority!==false||data.saveAuthority!==false||data.automaticStore!==false||
     !Array.isArray(units)||!Array.isArray(lines)||lines.length!==units.length||doc.sections?.[page-1]!==section||context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||
     context.nativePageUnits!==units||context.nativePageView!==section.view||context.nativePageRotation!==section.view?.rotation||context.documentDigest!==edition||context.sourcePage!==page||
     !(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||typeof blocked!=='function'||typeof current!=='function'||current()!==true)return out;
  const matches=data.entries.filter(x=>x.edition===edition&&x.page===page&&x.sourceBytes===bytes&&x.documentPages===doc.sections.length);
  if(matches.length!==1)return out;
  const pin=matches[0],source=units.map(u=>[u.orig,u.text]),refs=units.slice(),view=section.view,geometry=()=>JSON.stringify(units.map(u=>u.boxes)),geometryStamp=geometry();
  if(!hex(pin.currentActualSourceCaptureSHA)||!hex(pin.sourceFrameSHA)||source.some(([a,b],i)=>typeof a!=='string'||a!==b||a!==lines[i])||
     exactSourceSHA256(JSON.stringify(source))!==pin.sourceRosterSHA||
     new Set(pin.rows.map(r=>r.ordinal)).size!==pin.rows.length)return out;
  let valid=true;const fullLive=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections?.[page-1]===section&&doc.sections.length===pin.documentPages&&
   section.units===units&&section.view===view&&context.nativePageLines===lines&&lines.length===refs.length&&units.length===refs.length&&
   refs.every((u,i)=>units[i]===u&&u.orig===source[i][0]&&u.text===source[i][1]&&lines[i]===source[i][0])&&geometry()===geometryStamp;}catch{return valid=false;}};
  const live=()=>memoSynchronousNativeSourceRead(sourceReadFence,fullLive);
  if(!live())return out;
  for(const row of pin.rows){
   const i=row.ordinal,u=units[i],s=source[i]?.[0];if(!u||!hex(row.priorCaptureSHA)||!hex(row.priorIndependentProofSHA)||exactSourceSHA256(s)!==row.sourceSHA||requiresIndependentApprovedSourceRole(s))continue;
   const approved=readAcceptedPageAssociation({edition,page,kind:'body',source:s}),positive=readPositiveApprovedSense(s,{edition,page,kind:'body'}),t=approved?.translation;
   if(!approved||approved.sourceSHA!==row.sourceSHA||approved.targetSHA!==row.targetSHA||approved.evidenceSHA!==row.evidenceSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==row.targetSHA||
      typeof t!=='string'||!/[\p{Script=Han}]/u.test(t)||t===s||!printedNumericInvariant(s,t).exact||translationIssues(s,t,true).length||!admitsDomainSentence(s,t)||!conditionScreen(s,t)||!exactBrandOrder(s,t)||!acceptsApprovedEtchText(s,t)||!acceptsApprovedBrandText(s,t))continue;
   const relevant=k=>typeof k!=='string'||!k.trim()||new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^\x24{}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9])','iu').test(s);
   let ownerLive=true;const rowCurrent=()=>{try{return ownerLive=ownerLive&&live()&&!blocked(u,approved)&&![...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant)&&currentRequiredReadingEquivalent(s,t,projectRequiredTerminology(s,t,terms),terms)&&live();}catch{return ownerLive=false;}};
   if(!rowCurrent())continue;
   const entry=Object.freeze({...approved,ordinal:i,unit:u,source:s,target:t,text:t,current:rowCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,physicalAuthority:false,sourceRole:'independently-reviewed-intact-native-roster-owner'});
   issuedApprovedRosterBodyReadings.set(entry,{doc,section});out.set(u,entry);
  }
  return live()?out:new Map();
 }catch{return new Map();}
}
