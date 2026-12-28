// Typed local roles remain a separate source authority. Only existing
// deterministic readers can reproduce a hash-pinned target; no invented
// translation, one-word association, generic literal or broader role.
import {readPublisherShortLabelRelation} from './publisher-short-labels-relations.mjs';
import {readPublisherEquipmentUiRelation} from './publisher-equipment-ui-relations.mjs';
import {readPublisherProfilometerUi} from './publisher-profilometer-ui-relations.mjs';
import {readPublisherStructuralRelation} from './publisher-structural-relations.mjs';
import {readPublisherFigureRelation} from './publisher-figure-caption-relations.mjs';
import {readApprovedNativeCaptionRelation} from './approved-native-caption-relations.mjs';
import {readApprovedMaterialCaptionRelation} from './approved-material-caption-relations.mjs';
import {readPublisherResidueToolRelation} from './publisher-residue-tool-relations.mjs';
import {readPublisherPmSummaryRelation} from './publisher-pm-summary-relations.mjs';
import {readPublisherPrepRelation} from './publisher-prep-relations.mjs';
import {readMaintenanceHeading,readHdpMaintenanceLabel} from './maintenance-headings.mjs';
import {readSupplyLabel} from './supply-labels.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {equipmentModelSpans} from './domain-source-sense.mjs';
import {safeLabels,readNavigation} from './core.mjs';
import {exactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
const norm=x=>x.trim().replace(/\s+/gu,' ');
const rowContext=(source,lines)=>{
 if(!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
 const rows=lines.map(norm),t=norm(source),ids=rows.flatMap((r,i)=>r===t?[i]:[]);
 if(ids.length!==1)return null;
 const i=ids[0];return {prev:rows[i-1],prev2:rows[i-2],prev3:rows[i-3],next:rows[i+1],next2:rows[i+2],next3:rows[i+3],near:rows.slice(Math.max(0,i-4),i+5)};
};
const roleReaders=Object.freeze({
 readPublisherShortLabelRelation:['short-label',readPublisherShortLabelRelation],
 readPublisherEquipmentUiRelation:['equipment-ui',readPublisherEquipmentUiRelation],
 readPublisherProfilometerUi:['profilometer-ui',readPublisherProfilometerUi],
 readPublisherStructuralRelation:['structural-heading',readPublisherStructuralRelation],
 readPublisherFigureRelation:['figure-caption',readPublisherFigureRelation],
 readApprovedNativeCaptionRelation:['native-caption',readApprovedNativeCaptionRelation],
 readApprovedMaterialCaptionRelation:['material-caption',readApprovedMaterialCaptionRelation],
 readPublisherResidueToolRelation:['residue-tool-label',readPublisherResidueToolRelation],
 readPublisherPmSummaryRelation:['pm-summary-label',readPublisherPmSummaryRelation],
 readPublisherPrepRelation:['preparation-label',readPublisherPrepRelation],
});
const imperative=/^(?:please\s+)?(?:(?:do\s+not|never)\s+)?(?:use|wipe|clean|scrub|rinse|remove|install|place|wait|select|press|open|close|load|unload|repeat|ensure|allow|apply|verify|set|maintain|check|inspect|turn|move|perform|replace|dampen|soak|dry|return|adjust|tighten|loosen|disconnect|connect|hold|put|take|make sure|stop|start|avoid|follow|record|monitor|confirm|continue)\b\s+[^\s]/iu;
export function exactReviewedRoleReading(source,target,record,terms,context){
 try{
  const ctx=rowContext(source,context?.nativePageLines),body=source.trim().replace(/^(?:[•●*]\s*|\d+(?:\.\d+)*[.):]?\s+)/u,'').trim(),count=(body.match(/[A-Za-z]+/gu)??[]).length;
  if(!ctx||!count||!record)return false;
  let role,reading,blank;
  const found=Object.hasOwn(roleReaders,record.roleReader)?roleReaders[record.roleReader]:null;
  if(found){role=found[0];reading=found[1](norm(source),ctx);blank=found[1](norm(source),{near:[]});}
  else if(record.roleReader==='readMaintenanceHeading'){role='structural-heading';reading=blank=readMaintenanceHeading(source);}
  else if(record.roleReader==='readHdpMaintenanceLabel'){role='equipment-ui';reading=blank=readHdpMaintenanceLabel(source);}
  else if(record.roleReader==='readSupplyLabel'&&/\b[A-Z]{2,8}\d[A-Z\d-]*\b/u.test(source)){role='counted-bom';reading=blank=readSupplyLabel(source,terms);}
  else if(record.roleReader==='readApprovedDomainRelation'){
   if(source==='FINAL WIPE PROCEDURE:'&&/(?:最終|最後).*擦拭/u.test(target)||source==='TOOL RECOVERY:'&&/(?:復機|機台恢復|機台復原|設備恢復)/u.test(target))role='maintenance-stage-heading';
   else if(/^(?:DEFINITIONS|REVISION RECORD|Vacuum Chamber Details|[0-9]+\.[0-9]+ Cleaning Process)$/u.test(source))role='document-section-heading';
   else if(source==='Revision #'&&/版次|版本|修訂/u.test(target)&&target.includes('#'))role='revision-column-heading';
   else if(source==='Yale University Cleanroom'&&target.includes('Yale University Cleanroom')&&/耶魯大學.*無塵室/u.test(target))role='known-institution-heading';
   else {const m=source.match(/^Rev ([0-9]{1,3}) ([A-Z]{2,6}) ([0-9]{1,2}\/[0-9]{1,2}\/[0-9]{4})$/u);if(m&&m.slice(1).every(v=>target.includes(v)))role='signed-revision-record';else return false;}
   reading=readApprovedDomainRelation(source,context.nativePageLines,context);
   blank=readApprovedDomainRelation(source,[],context);
  }
  else return false;
  if(reading!==target)return false;
  const dependent=blank!==target;
  if(typeof record.readerContextDependent==='boolean'&&record.readerContextDependent!==dependent)return false;
  if(count===1&&!dependent&&!(record.roleReader==='readApprovedDomainRelation'&&(role==='document-section-heading'&&source==='DEFINITIONS'||role==='revision-column-heading'&&source==='Revision #')))return false;
  if(record.role==='short-complete-action')return role==='short-label'&&count>=2&&imperative.test(body)&&!/[,:;]\s*$/u.test(body);
  return record.role===role;
 }catch{return false;}
}

// Existing deterministic whole named header, with exact printed identity and
// continuation role; this does not translate or recognize arbitrary titles.
export function exactReviewedNamedHeader(source,target,role){
 if(typeof source!=='string'||typeof target!=='string'||source.length>240)return false;
 let m,h;
 if((m=source.match(/^(LAM [0-9]{3,5}) (?:[A-Z0-9®™–-]+(?:[ &/]+[A-Z0-9®™–-]+){0,8} )?(?:PM PROCEDURE|CHAMBER CLEAN)(?: \(CONT[’']D\))?:?$/u)))h={role:'named-maintenance-procedure-header',literal:m[1],continued:/CONT[’']D/u.test(source)};
 else if((m=source.match(/^(AMAT [A-Z0-9®™–/-]+(?: [0-9]+)?) (?:[A-Z0-9®™–-]+ ){0,8}PM PROCEDURE(?: \(CONT[’']D\))?:?$/u)))h={role:'named-maintenance-procedure-header',literal:m[1],continued:/CONT[’']D/u.test(source)};
 else if((m=source.match(/^(TFT-LCD G[0-9]+ TEL RIE-[A-Z0-9]+) (?:[A-Z0-9®™–-]+(?:[ &/]+[A-Z0-9®™–-]+){0,8} )?PM PROCEDURE(?: \(CONT[’']D\))?:?$/u)))h={role:'named-maintenance-procedure-header',literal:m[1],continued:/CONT[’']D/u.test(source)};
 else if((m=source.match(/^(TEL Lithius Clean Track) [–—-] (?:[A-Z]+ ){1,4}PM(?: \(cont\))?:?$/u)))h={role:'named-maintenance-procedure-header',literal:m[1],continued:/\(cont\)/u.test(source)};
 else if((m=source.match(/^(KLA P-7) Contact Profiler SOP$/u)))h={role:'named-equipment-procedure-title',literal:m[1],continued:false};
 else if((m=source.match(/^Title: (P5000) Chamber [A-Z] - (TEOS)$/u)))h={role:'named-equipment-procedure-title',literal:m[1],required:[m[2]],continued:false};
 else if((m=source.match(/^(AMAT Producer® SE) RPS Unit$/u)))h={role:'named-equipment-module-heading',literal:m[1],required:['RPS'],continued:false};
 return !!h&&h.role===role&&target.includes(h.literal)&&(!h.continued||/續/u.test(target))&&!h.required?.some(x=>!target.includes(x))&&
  equipmentModelSpans(source).every(v=>target.includes(v.old)||target.includes(v.value));
}
// Context-bound structural label (not an action/procedure, even when the
// approved renderer happens to return a verifiedProcedure diagnostic).
export function exactReviewedClosedLabel(source,target,role){
 if(typeof source!=='string'||typeof target!=='string'||source.length>160||/[\x00-\x1f\x7f\u2028\u2029]/u.test(source))return false;
 const x=source.trim().replace(/\s+/gu,' ');
 const match=/^This Document For Reference Only[.!]?$/iu.test(x)?'document-reference-disclaimer':
  /^NOTE\s*[:.]?$/iu.test(x)?'note-heading':
  /^Objective\s*:?$/iu.test(x)?'objective-heading':
  /^(?:Old|New) Procedure:?$/iu.test(x)?'procedure-comparison-heading':
  /^Instructions$/iu.test(x)?'instructions-heading':
  /^Vacuum Chamber Process Residue:?$/iu.test(x)?'vacuum-residue-heading':
  /^Vacuum Chamber PM Technique$/iu.test(x)?'vacuum-maintenance-method-heading':
  /^Process(?:-| )Induced Residue:?$/iu.test(x)?'process-residue-heading':
  /^Title:\s*ASML Stepper$/iu.test(x)?'asml-stepper-title':
  /^Vacuum Chamber Components:?$/iu.test(x)?'vacuum-components-heading':
  /^Recovery time:\s*\d+(?:\.\d+)?(?:\s*(?:to|[-–])\s*\d+(?:\.\d+)?)?\s+(?:hours?|minutes?|seconds?)\.?$/iu.test(x)?'recovery-time-label':
  /^(?:Date\s*\/\s*Rev\.?|Rev\.?\s*\/\s*Date)$/iu.test(x)?'revision-date-heading':null;
 return role===match&&match!==null&&safeLabels(source,{maintenanceContext:false})===target&&safeLabels(source,{maintenanceContext:true})===target;
}

// Only two complete already-verified nouns, not the whole lexical catalogue.
// No action, contextual fragment, brand or alternate user glossary value can
// inherit these roles. Current live target is still independently reproduced.
export function exactReviewedEquipmentNoun(source,target,role,terms=new Map(),lines=[]){
 if(typeof source!=='string'||typeof target!=='string'||/[\x00-\x1f\x7f\u2028\u2029]/u.test(source))return false;
 const s=source.trim().replace(/\s+/gu,' '),expected=/^Vacuum Chamber[:：]?$/iu.test(s)?'vacuum-chamber-noun':/^Wafer[:：]?$/iu.test(s)?'wafer-workpiece-noun':null;
 return expected!==null&&role===expected&&exactVerifiedEquipmentLabel(source,terms,lines)===target&&exactVerifiedEquipmentLabel(source,new Map(),[])===target;
}

// Existing closed navigation labels only, not the reader's numbered action
// sentences. Exact model/revision captures, figure/section numbers and the
// original reader's complete target must all survive.
export function exactReviewedNavigationLabel(source,target,role){
 if(typeof source!=='string'||typeof target!=='string'||source.length>240||/[\x00-\x1f\x7f\u2028\u2029]/u.test(source))return false;
 const s=source.trim(),heading=s.match(/^((?:KLA[- ]Tencor|Tencor|SUSS|Oxford Instruments|Oxford|ASML)(?:\s+[A-Z]+[-]?\d{1,4})?)\s+(?:profilometer|mask aligner|etcher|wafer prober|spin coater)\s+(?:SOP|operating procedures?)$/iu),revision=s.match(/^revision\s+([A-Z]?\d{1,4}-[A-Z0-9.-]{2,30})$/iu);
 const expected=/^(?:Stylus Force|Contact Speed|Position)$/u.test(s)?'navigation-control-label':
  heading&&target.includes(heading[1])?'navigation-equipment-heading':
  revision&&target.includes(revision[1])?'navigation-printed-revision':
  /^\d{1,2}(?:\.\d{1,2}){0,3}\.?\s+(?:scope|table of contents|reference documents|equipment and\/or materials|safety|setup procedures|figures|tables|revision history)$/iu.test(s)?'navigation-numbered-section':
  /^fig(?:ure)?\.?\s+\d{1,3}[a-z]?\s*[,.:：]\s*[^.!?]+[.]?$/iu.test(s)?'navigation-figure-caption':null;
 return expected!==null&&role===expected&&readNavigation(source)===target;
}
