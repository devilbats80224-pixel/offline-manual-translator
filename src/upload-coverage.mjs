import {readFreshReviewedGraphicSourceCoverage} from './fresh-reviewed-graphic-source.mjs';
import {plainTextSourceCurrent} from './plain-text-layout.mjs';
import {readVectorGraphicOwner,graphicSourceOwnerReasonCodes} from './graphic-vector-ocr-owner.mjs';
import {imagePlacementReasonCodes,graphicDraftReasonCodes} from "./image-review.mjs";
import {readNativeRunInCelsiusPhysicalRows} from './native-run-in-celsius-source.mjs';
import {reconstructedPrintedRoleScreen} from './reconstructed-printed-role.mjs';
import {isOfficeSourceDocument,officePlacementState} from './office-source.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {currentNativeLayeredTitleLiteral} from './native-ocr-line-duplicate.mjs';
import {verifiedScopedCorpusEquipmentLiteral,renderScopedCorpusEquipmentTitle} from './maintenance-title-roles.mjs';
import {nativeSemanticGroupsForPage,screenNativeSemanticGroup} from './source-semantic-group.mjs';
import {nativeRaisedDegreeGroupsForDocument} from './native-raised-degree-groups.mjs';
import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
// Per-upload local reading/output screen. Never a semantic or visual approval.
// Source occurrence IDs are scoped to the exact live document and row ordinal.
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedEngineeringLiteralRanges} from './operation-bindings.mjs';
import {printedLiteralPolicy,printedNumericTokens as numeric,printedNumericInvariant,verifiedInstitutionHeaderLiteral} from './printed-literal-policy.mjs';
import {checkedImageReview,noConfirmedImageText} from './image-review.mjs';
import {nativeSourceGraph,denseOwnDataArray,validNativeSource} from './source-graphic-inventory.mjs';
const han=/\p{Script=Han}/u, latin=/[A-Za-z]/u;
const sourceOrderFlags=(source,target)=>{
 const out=[];
 if(!printedNumericInvariant(source,target).exact)out.push('printed-numeric-order-screen');
 if(/\b(?:1st|first)[ -]+pass[ -]+recovery[ -]+rates?\b/iu.test(source)&&/一次\s*復機成功率/u.test(target)&&!/(?:首次|第一次|首輪)\s*復機/u.test(target))out.push('first-pass-recovery-ordinal-review');
 if(/牽引工具/u.test(target)&&!/\b(?:tow|towing|traction)\b/iu.test(source))out.push('unrelated-traction-tool-sense');
 if(/大學/u.test(target)&&!/\b(?:university|college|institute)\b/iu.test(source))out.push('unrelated-university-sense');
 return out;
};
const shortEnglishResidual=(source,target)=>{
 const action=/\b(?:remove|clean|wipe|scrub|rinse|install|place|apply|ensure|inspect|check|do not|never|use|load|unload|close|open|allow|repeat|turn|press|click|select|move)\b/iu;
 const plain=target.replace(/（[^）]*）|\([^)]*\)/gu,' ');
 // The meaningful exact English action phrase still appears outside glossary
 // parentheses. This is a warning only, not a language/semantic verdict.
 return han.test(target)&&action.test(source)&&source.trim().match(/[A-Za-z]+/gu)?.length>=3&&plain.toLowerCase().includes(source.trim().toLowerCase());
};
export function screenReading(source,target,{unresolved=false,maintenance=false,nativePageLines=null,documentDigest=null,sourcePage=null,sourceOrdinal=null,nativePageUnits=null,nativePageRotation=null,nativePageView=null,nativeDocumentRef=null,nativeSectionRef=null}={}){
 if(typeof source!=='string'||!source.trim())return {state:'source-unknown',issues:[]};
 if(typeof target!=='string'||!target.trim())return {state:'missing-target',issues:[]};
 if(unresolved)return {state:'unresolved-target',issues:[]};
 const printedRole=reconstructedPrintedRoleScreen(source,target);if(printedRole&&!printedRole.accepted)return {state:'quality-screen',issues:[printedRole.reason]};
 if(source!==target&&verifiedPublicFilenameFooterLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView,nativeSectionRef,nativeDocumentRef}))return {state:'quality-screen',issues:['printed-filename-footer-changed']};
 if(source!==target&&verifiedInstitutionHeaderLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines}))return {state:'quality-screen',issues:['printed-institution-header-changed']};
 const literalContext={maintenanceContext:maintenance,nativePageLines,documentDigest,sourcePage,sourceOrdinal,nativePageUnits,nativePageRotation,nativePageView,nativeDocumentRef,nativeSectionRef};
 if(source!==target&&printedLiteralPolicy(source,literalContext).role==='verified-native-profile-type-literal')return {state:'quality-screen',issues:['printed-profile-type-literal-changed']};
 if(source!==target&&verifiedScopedCorpusEquipmentLiteral(source,literalContext))return {state:'quality-screen',issues:['printed-equipment-title-changed']};
 if(source===target){
  if(!latin.test(source)||printedLiteralPolicy(source,literalContext).approved)return {state:'exact-printed-literal',issues:[]};
  return {state:'unchanged-needs-role-review',issues:[]};
 }
 const issues=[...new Set([...translationIssues(source,target,maintenance),...sourceOrderFlags(source,target),...(shortEnglishResidual(source,target)?['exact-procedure-english-left']:[])])];
 if(issues.length)return {state:'quality-screen',issues};
 if(latin.test(source)&&!han.test(target))return {state:'target-needs-role-review',issues:[]};
 return {state:'reading-screen-clear',issues:[]};
}
// A descriptive layer/film/coating thickness on an explicitly identified
// part is not a numbered operation. English places the measured property
// before the part ID; ordinary Traditional Chinese may put that part first.
// The raw order warning remains in the coverage ledger. Only this complete,
// independently typed two-role reading can pass the existing fallback
// *draft* boundary; never infer roles from a bag of matching numbers.
function sameThicknessPartRoles(source,target){
 const a=source.match(/^The (layer|film|coating) is (.+?) thick on part ([A-Z]{2,8}-[0-9]{3,})[.]$/u);
 const b=target.match(/^零件[ \t]*([A-Z]{2,8}-[0-9]{3,})[ \t]*上的(薄膜|膜層|塗層)厚度(?:為|是)[ \t]*(.+?)[。.]$/u);
 if(!a||!b||a[3]!==b[1]||numeric(source).length!==2||numeric(target).length!==2)return false;
 const names={layer:['薄膜','膜層'],film:['薄膜'],coating:['塗層']};
 if(!names[a[1]].includes(b[2]))return false;
 const singleMeasure=value=>{
  const ranges=printedEngineeringLiteralRanges(value);
  return /^[0-9]+(?:[.][0-9]+)?[ \t]*(?:nm|µm|μm|um|mm|cm)$/u.test(value)&&numeric(value).length===1&&
   ranges.length===1&&ranges[0][0]===0&&ranges[0][1]===value.length;
 };
 return singleMeasure(a[2])&&singleMeasure(b[3])&&a[2].replace(/[ \t]+/gu,'')===b[3].replace(/[ \t]+/gu,'');
}
// Retry only a source-grounded draft, never an approved/remembered/protected
// relation or an ambiguous short unchanged string. Existing transport policy
// determines if the real alternate route is supplied by the caller.
// Private provenance is minted solely after the successful source/target
// screen in tryTargetRepair, never by a caller-supplied reading. Exact one
// current OCR entry/roster/ordinal also owns the repair.
const graphicRepairProofs=new WeakMap();
function captureGraphicRepairOwner(source,owner,current){
 try{
  const {entry,labels,ordinal,durableCurrent,doc,page,context,outputOrdinal}=owner??{},data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&"value" in d?d.value:undefined;},same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const box=data(entry,"box"),vector=readVectorGraphicOwner(entry,{doc,page,labels}),figure=vector?.frame??data(entry,"figure"),rect=data(entry,"rect"),confidence=data(entry,"confidence");
  const dense4=a=>Array.isArray(a)&&a.length===4&&[0,1,2,3].every(i=>Number.isFinite(data(a,String(i))));
  if(!entry||!doc||!context||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(outputOrdinal)||outputOrdinal<0||!denseOwnDataArray(labels)||!Number.isSafeInteger(ordinal)||labels[ordinal]!==entry||labels.filter(x=>x===entry).length!==1||
     !dense4(box)||!dense4(figure)||!rect||!["x","y","w","h"].every(k=>Number.isFinite(data(rect,k)))||!Number.isFinite(confidence)||typeof durableCurrent!=="function")return null;
  const refs=labels.slice(),b=box.slice(),f=figure.slice(),r=["x","y","w","h"].map(k=>data(rect,k));
  const exact=()=>data(entry,"text")===source&&data(entry,"kind")==="label"&&data(entry,"readingOnly")!==true&&data(entry,"confidence")===confidence&&denseOwnDataArray(labels)&&same(labels,refs)&&labels[ordinal]===entry&&data(entry,"box")===box&&(vector?readVectorGraphicOwner(entry,{doc,page,labels})===vector&&data(entry,"figure")==null:data(entry,"figure")===figure)&&data(entry,"rect")===rect&&dense4(box)&&dense4(figure)&&same(box,b)&&same(figure,f)&&same(["x","y","w","h"].map(k=>data(rect,k)),r);
  let valid=true;const checked=callback=>{try{return valid=valid&&exact()&&typeof callback==="function"&&callback()===true&&exact();}catch{return valid=false;}};
  const transient=()=>checked(current)&&checked(durableCurrent),durable=()=>checked(durableCurrent);
  return transient()?{entry,labels,source,transient,durable,doc,page,context,outputOrdinal}:null;
 }catch{return null;}
}
function bindCurrentGraphicRepairDraft({binding,draft}={}){
 try{
  const data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&"value" in d?d.value:undefined;},target=data(draft,"text"),retryKind=data(draft,"retryKind");
  if(!binding||graphicRepairProofs.has(draft)||retryKind!=null&&typeof retryKind!=="string")return false;
  const exact=()=>data(draft,"text")===target&&data(draft,"issue")==="native-image-reading-draft"&&data(draft,"review")===true&&data(draft,"untranslated")===false&&data(draft,"verifiedProcedure")===false&&data(draft,"retryKind")===retryKind&&!data(draft,"caution")&&!data(draft,"sourceConflict");
  let valid=true;const proof={...binding,target,retryKind,committedSection:null,commitCurrent:null};
  proof.live=()=>{try{return valid=valid&&exact()&&(proof.committedSection?binding.durable()&&proof.commitCurrent()&&binding.durable():binding.transient())&&exact();}catch{return valid=false;}};
  if(!proof.live()||graphicRepairProofs.has(draft))return false;
  graphicRepairProofs.set(draft,proof);return true;
 }catch{return false;}
}
export function currentGraphicRepairOwner(repairDraft,{entry,labels,source,target,retryKind,ordinal,section=null}={}){
 const proof=repairDraft&&graphicRepairProofs.get(repairDraft);
 return !!proof&&proof.entry===entry&&proof.labels===labels&&proof.source===source&&proof.target===target&&proof.retryKind===retryKind&&proof.outputOrdinal===ordinal&&(!section||proof.committedSection===section)&&proof.live();
}
export async function tryTargetRepair({source,draft,maintenance,eligible,current,alternate,accept,previewGraphicRepair=null}){
 if(!eligible||!draft?.untranslated||draft.verifiedProcedure||draft.privateReviewedSlot||draft.sourceConflict||['structured-safety-list-review','dense-technical-exclusion-list','mozilla-native-source-held'].includes(draft.issue)||!current())return draft;
 // The existing native/public sentence fallback only admits a real failed
 // draft (untranslated=true). Quality-only observations remain review flags.
 if(printedLiteralPolicy(source,{maintenanceContext:maintenance}).preserve||!/[A-Za-z]{2,}/u.test(source))return draft;
 const graphicBinding=previewGraphicRepair?captureGraphicRepairOwner(source,previewGraphicRepair,current):null;
 const result=await alternate(draft);
 if(!current()||!result||!accept(result.text))return draft;
 const reading=screenReading(source,result.text,{maintenance});
 const exactRoleDraft=(result.issue==='public-sentence-draft'||result.issue==='native-sentence-draft')&&
  reading.state==='quality-screen'&&reading.issues.length===1&&reading.issues[0]==='printed-numeric-order-screen'&&sameThicknessPartRoles(source,result.text);
 if(reading.state!=='reading-screen-clear'&&!exactRoleDraft)return draft;
 const repaired={...draft,text:result.text,untranslated:false,review:true,issue:result.issue,verifiedProcedure:false};
 if(graphicBinding&&result.issue==="native-image-reading-draft"&&reading.state==="reading-screen-clear")bindCurrentGraphicRepairDraft({binding:graphicBinding,draft:repaired});
 return repaired;
}
// Live source and result must match ordinal AND exact source before a reading
// can be counted. Native output placement is independent from reading text.
function preparePageCoverage(doc,pageIndex,section,{maintenance=false}={}){
 const native=doc?.sections?.[pageIndex],units=native?.units;
 if(!Array.isArray(units))return null;
 const exactShape=validNativeSource(native,!!doc.renderComparison)&&(!section||(denseOwnDataArray(section.lines)&&denseOwnDataArray(section.result)&&
  section.lines.length===units.length&&section.result.length===units.length&&section.lines.every(v=>typeof v==='string')&&section.result.every(v=>typeof v==='string')&&
  (section.unresolved===undefined||denseOwnDataArray(section.unresolved)&&section.unresolved.length===units.length&&section.unresolved.every(x=>typeof x==='boolean'))));
 const nativePageLines=exactShape?units.map(u=>u.text):null;
 const sourceGroups=exactShape&&doc.renderComparison?nativeRaisedDegreeGroupsForDocument(doc,pageIndex):[];
 const groupByOrdinal=new Map(sourceGroups.flatMap(g=>g.memberOrdinals.map(i=>[i,g])));
 const semanticGroups=exactShape&&doc.renderComparison?nativeSemanticGroupsForPage(doc,pageIndex):[];
 const itemOwnership=exactShape&&doc.renderComparison?nativeItemOwnershipForDocument(doc,native.p):null;
 const semanticByOrdinal=new Map(semanticGroups.flatMap(g=>g.members.filter(m=>m.page===native.p).map(m=>[m.ordinal,g])));
 const readRow=ordinal=>{
  const u=exactShape?units[ordinal]:null;
  const bound=exactShape&&u&&section?.lines?.[ordinal]===u.text;
  const target=bound?section.result?.[ordinal]:null;
  const r=bound?screenReading(u.text,target,{unresolved:!!section.unresolved?.[ordinal],maintenance,nativePageLines,documentDigest:doc.fileDigest,sourcePage:native.p??pageIndex+1,sourceOrdinal:ordinal,nativePageUnits:doc.renderComparison?units:null,nativePageRotation:doc.renderComparison?native.view?.rotation:null,nativePageView:doc.renderComparison?native.view:null,nativeDocumentRef:doc.renderComparison?doc:null,nativeSectionRef:doc.renderComparison?native:null}):{state:!exactShape||section?'source-unknown':'missing-target',issues:[]};
  const group=groupByOrdinal.get(ordinal);
  const semantic=semanticByOrdinal.get(ordinal);
  const itemReceipt=itemOwnership?.rows[ordinal];
  const recovered=!itemReceipt&&doc.renderComparison&&u?.boxes?.[0]?.recoveredRunInCelsiusSource===true?readNativeRunInCelsiusPhysicalRows(native,ordinal):null;
  // Only a physically single result row may supply its own complete draft.
  // Separate native rows/cross-page candidates remain explicit pending work
  // until a separately owned whole group reading exists; never join targets.
  const groupReading=semantic?.role==='native-multiline-unit'&&semantic.sourceProvenance==='native-item-bound'&&bound&&r.state==='reading-screen-clear'&&
   screenNativeSemanticGroup(semantic,doc,{text:target,untranslated:!!section.unresolved?.[ordinal]},
    {maintenance,current:()=>native.units===units&&units[ordinal]===u&&section.lines[ordinal]===u.text&&section.result[ordinal]===target&&!section.unresolved?.[ordinal]});

  return {edition:doc.fileDigest??null,page:native.p??pageIndex+1,ordinal,state:r.state,issues:r.issues,
   ...(group?{sourceGroupRole:group.role,sourceGroupMemberOrdinals:group.memberOrdinals,sourceGroupReading:'whole-reading-not-proved'}:{}),
   ...(itemReceipt?{nativeSourceItems:itemReceipt}:recovered?.current()?{nativeSourceItems:Object.freeze({role:recovered.role,ordinal,sourceSHA:recovered.sourceSHA,anchorSHA:recovered.anchorSHA,indices:recovered.indices,sourceOnly:true,paintAuthority:false})}:{}),
   ...(semantic?{sourceSemanticGroupRole:semantic.role,sourceSemanticGroupMembers:semantic.members,sourceSemanticGroupProvenance:semantic.sourceProvenance,sourceSemanticGroupReading:groupReading?.reading??'whole-reading-not-proved'}:{}),
   placement:isOfficeSourceDocument(doc)?officePlacementState(u,target):!doc.renderComparison?'not-native-pdf':u&&typeof target==='string'&&target!==u.text?(u.tr===target?'native-draft-set':'native-placement-held'):'not-assessed'};
 };
 const finish=rows=>{
 // Extra result rows must be explicit unknown, not invisible.
 const foreignRows=Math.max(0,(Array.isArray(section?.lines)?section.lines.length:0)-units.length,(Array.isArray(section?.result)?section.result.length:0)-units.length);
 for(let n=0;n<foreignRows;n++)rows.push({edition:doc.fileDigest??null,page:native.p??pageIndex+1,ordinal:units.length+n,state:'foreign-output-row',issues:[],placement:'not-assessed'});
 const counts={};for(const r of rows)counts[r.state]=(counts[r.state]??0)+1;
 const nativeGroupReview=sourceGroups.filter(g=>g.memberOrdinals.every(i=>rows[i]?.sourceGroupRole===g.role)).length;
 return {rows,counts,nativeGroupReview,...(itemOwnership?{nativeItemScope:{itemCount:itemOwnership.itemCount,boundItemCount:itemOwnership.boundItemCount,unboundItemCount:itemOwnership.unboundItemCount,sourceAcceptance:'unknown',visualOwnership:'unknown'}}:{}),placementHeld:rows.filter(r=>r.placement==='native-placement-held'||r.placement==='office-placement-held').length};
 };
 return {length:units.length,readRow,finish};
}
export function pageCoverage(doc,pageIndex,section,options={}){
 const p=preparePageCoverage(doc,pageIndex,section,options);return p?p.finish(Array.from({length:p.length},(_,i)=>p.readRow(i))):null;
}
// Same row and finish code, only for an already mounted current Preview
// audit. The separate async route never changes ordinary source/Save authority.
export async function pageCoverageYielding(doc,pageIndex,section,{maintenance=false,current,checkpoint}={}){
 try{
  if(typeof current!=='function'||typeof checkpoint!=='function'||current()!==true)return null;
  // Existing callback-free own-data source graph seal; no new JSON graph
  // serializer or untrusted geometry getter per cooperative row boundary.
  const sourceSeal=captureNativeOwnGraphSeal(doc);if(!sourceSeal?.())return null;
  const native=doc.sections[pageIndex],units=ownGraphField(native,'units'),refs=plainArray(units)?units.slice():null;
  const lines=ownGraphField(section,'lines'),result=ownGraphField(section,'result'),unresolved=ownGraphField(section,'unresolved');
  if(!refs||!plainArray(lines)||!plainArray(result)||!(unresolved===missingField||unresolved===undefined||plainArray(unresolved)))return null;
  const body=[lines.slice(),result.slice(),Array.isArray(unresolved)?unresolved.slice():null],placements=refs.map(u=>ownGraphField(u,'tr'));
  if(placements.some(x=>x===badField||x!==missingField&&x!==undefined&&x!==null&&typeof x!=='string'))return null;
  let valid=true;
  const structural=()=>sourceSeal()&&doc.sections[pageIndex]===native&&exactly(refs,units)&&ownGraphField(native,'units')===units&&ownGraphField(section,'lines')===lines&&ownGraphField(section,'result')===result&&ownGraphField(section,'unresolved')===unresolved&&exactly(body[0],lines)&&exactly(body[1],result)&&(!body[2]||exactly(body[2],unresolved))&&refs.every((u,i)=>Object.is(ownGraphField(u,'tr'),placements[i]));
  const live=()=>{try{return valid=valid&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;const p=preparePageCoverage(doc,pageIndex,section,{maintenance});if(!p||!live())return null;
  const rows=[];for(let i=0;i<p.length;i++){
   rows.push(p.readRow(i));const pending=checkpoint(false);
   if(pending!==null&&(!live()||await pending!==true||!live()))return null;
  }
  return live()?p.finish(rows):null;
 }catch{return null;}
}
// A saved ordinary draft is not authority. Only current exact approved roles
// are exempt; quality failures may use the existing local translator once.
// Unbound or stale data remains held, not an inferred replacement.
const storedAttempts=new WeakMap();
export function ordinaryStoredQualityNeedsCheck(source,target,context){
 // Historical ordinary quality screens deliberately lacked native context.
 // Supply the current source and glossary only to this exact equipment
 // literal exception, not to unrelated stored-draft literal policies.
 if(source===target&&context?.scopedEquipmentTitleContext){
  const title=renderScopedCorpusEquipmentTitle(source,context.scopedEquipmentTitleTerms,context.scopedEquipmentTitleContext);
  if(title?.literal===true&&title.text===source)return false;
 }
 const reading=screenReading(source,target,context);
 if(reading.state==='quality-screen'&&reading.issues.length===1&&reading.issues[0]==='printed-numeric-order-screen'&&sameThicknessPartRoles(source,target))return false;
 return ['quality-screen','missing-target','target-needs-role-review','unchanged-needs-role-review'].includes(reading.state);
}
export async function revalidateOrdinaryStoredDraft({source,target,context,proof,current,approved=false,repair,accept,onStage}){
 if(approved){onStage?.('approved-current');return null;}
 if(!ordinaryStoredQualityNeedsCheck(source,target,context)){onStage?.('stored-screen-clear');return null;}
 onStage?.('stored-screen-needs-repair');
 const held=()=>({text:source,untranslated:true,review:true,verifiedProcedure:false,issue:'stored-draft-quality-held'});
 if(!current()||!boundDraftSourceCurrent(proof,source)){onStage?.('source-proof-held');return held();}
 const record=sourceContexts.get(proof.token),key=record.page+':'+proof.ordinal;
 let attempts=storedAttempts.get(record.whole);if(!attempts){attempts=new Set();storedAttempts.set(record.whole,attempts);}
 // Only a complete native prose row is eligible for new local inference.
 // Unknown isolated IDs, fragments and protected printed roles stay held.
 if(typeof repair!=='function'){onStage?.('local-repair-unavailable');return held();}
 if(printedLiteralPolicy(source,{...context,maintenanceContext:context.maintenance}).preserve){onStage?.('source-literal-held');return held();}
 if(!/[.!?]$/u.test(source.trim())||(source.match(/[A-Za-z]{2,}/gu)?.length??0)<4){onStage?.('source-role-held');return held();}
 if(attempts.has(key)){onStage?.('owner-already-attempted');return held();}
 attempts.add(key);onStage?.('local-repair-start');
 let fixed;try{fixed=await repair(source);}catch{onStage?.('local-repair-threw');return held();}
 if(!current()||!boundDraftSourceCurrent(proof,source)||!fixed||fixed.untranslated||fixed.issue||typeof fixed.text!=='string'||
    screenReading(source,fixed.text,context).state!=='reading-screen-clear'||!accept(fixed.text)||!admitsDomainSentence(source,fixed.text)||!current()||!boundDraftSourceCurrent(proof,source)){onStage?.('local-repair-result-held');return held();}
 onStage?.('local-repair-result-current');
 return {text:fixed.text,review:true,caution:fixed.caution===true,verifiedProcedure:fixed.verifiedProcedure===true,untranslated:false};
}
// Fresh OCR observation is in-memory only; a deserialized section cannot
// assert source ownership, and changing any source/target row invalidates it.
const imageObservations=new WeakMap(),sourceContexts=new WeakMap(),documentContexts=new WeakMap();
const exactly=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const graphBytes=native=>{try{return JSON.stringify(nativeSourceGraph(native));}catch{return null;}};
// One immutable source snapshot per translation job, reused by every page.
// The actual alternate consumes first/adjacent/all document context, not only
// its selected row. No translator output (tr) is part of this source graph.
export function captureDocumentSourceContext(doc){
 if(typeof doc?.fileDigest!=='string'||!denseOwnDataArray(doc.sections)||
  !doc.sections.every((page,i)=>page.p===i+1&&validNativeSource(page,true)))return null;
 const pages=doc.sections.map(page=>({page,units:page.units.slice(),graph:graphBytes(page)}));
 if(pages.some(p=>p.graph===null))return null;
 const token=Object.freeze({});documentContexts.set(token,{doc,edition:doc.fileDigest,pages});return token;
}
function documentSourceCurrent(token,doc,memo){
 if(memo?.has(token))return memo.get(token);
 const r=documentContexts.get(token);
 if(r?.doc===doc&&r.ownSeal?.()){memo?.set(token,true);return true;}
 const current=!!r&&r.doc===doc&&r.edition===doc.fileDigest&&denseOwnDataArray(doc.sections)&&r.pages.length===doc.sections.length&&
  r.pages.every((p,i)=>p.page===doc.sections[i]&&p.page.p===i+1&&validNativeSource(p.page,true)&&exactly(p.units,p.page.units)&&p.graph===graphBytes(p.page));
 memo?.set(token,current);return current;
}
// Captured before the first translation await. Per-page ref and exact
// vocabulary/options revision are retained alongside the shared source.
export function captureImageCoverageContext(doc,page,revision,whole=captureDocumentSourceContext(doc)){
 const all=documentContexts.get(whole),native=doc?.sections?.[page-1];
 if(!all||all.doc!==doc||all.edition!==doc.fileDigest||!native||native!==all.pages[page-1]?.page||
  native.p!==page||!validNativeSource(native,true)||!denseOwnDataArray(revision))return null;
 const graph=graphBytes(native);if(graph===null||graph!==all.pages[page-1].graph||!exactly(all.pages[page-1].units,native.units))return null;
 const token=Object.freeze({});sourceContexts.set(token,{whole,page,native,revision:revision.slice()});return token;
}
function pageContextCurrent(token,doc,page,revision,memo){
 const r=sourceContexts.get(token),native=doc?.sections?.[page-1];
 return !!r&&r.page===page&&r.native===native&&native?.p===page&&exactly(r.revision,revision)&&documentSourceCurrent(r.whole,doc,memo);
}
export function pageSourceContextCurrent(token,doc,page,revision){
 return pageContextCurrent(token,doc,page,revision);
}
// Shared graph checks require genuine own-data source fields. The
// ordinary PDF graph serializer accesses nested geometry/style/proof values;
// never share its result where a getter or custom JSON hook could run.
const missingField=Symbol(),badField=Symbol();
function ownGraphField(object,key){
 if(!object||typeof object!=='object')return badField;
 const d=Object.getOwnPropertyDescriptor(object,key);
 return d?Object.hasOwn(d,'value')?d.value:badField:key in object?badField:missingField;
}
function graphValueOwn(value,active=new Set()){
 if(value===missingField||value===undefined||value===null||['string','boolean','number'].includes(typeof value))return true;
 if(!value||typeof value!=='object'||active.has(value))return false;
 const array=Array.isArray(value);
 if(array?Object.getPrototypeOf(value)!==Array.prototype||!denseOwnDataArray(value):![Object.prototype,null].includes(Object.getPrototypeOf(value)))return false;
 if('toJSON' in value)return false;
 active.add(value);
 const valid=Reflect.ownKeys(value).every(k=>{
  if(typeof k!=='string'||array&&!/^\d+$/u.test(k)&&k!=='length')return false;
  const d=Object.getOwnPropertyDescriptor(value,k);return !!d&&Object.hasOwn(d,'value')&&graphValueOwn(d.value,active);
 });
 active.delete(value);return valid;
}
const graphFieldsOwn=(object,fields)=>fields.every(key=>graphValueOwn(ownGraphField(object,key)));
const plainArray=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a)&&!('toJSON' in a)&&Reflect.ownKeys(a).every(k=>typeof k==='string'&&(k==='length'||/^\d+$/u.test(k)));
export function nativeAssociationGraphOwn(doc){
 try{
  const sections=ownGraphField(doc,'sections');
  if(typeof ownGraphField(doc,'fileDigest')!=='string'||!plainArray(sections))return false;
  return sections.every(page=>{
   const view=ownGraphField(page,'view'),units=ownGraphField(page,'units');
   if(!graphFieldsOwn(page,['p','label'])||!plainArray(units)||!(view===missingField||view===undefined||view===null||graphFieldsOwn(view,['width','height','rotation','transform','viewBox'])))return false;
   return units.every(u=>{
    const boxes=ownGraphField(u,'boxes');
    return graphFieldsOwn(u,['text','orig','x','y','w','h','noOverlay','styleRuns','proof','recoveredBom','recoveredSupply','exactBathPlacement'])&&
     (boxes===missingField||boxes===undefined||boxes===null||plainArray(boxes)&&boxes.every(box=>graphFieldsOwn(box,['text','orig','x','y','w','h','noOverlay','styleRuns','proof'])));
   });
  });
 }catch{return false;}
}
// Private callback-free own-data seal of precisely nativeSourceGraph's
// fields. Unlike the ordinary full serializer this does not allocate a new
// complete document projection for every current split-source read.
// Equivalent replacement/unsupported shape falls back to the original exact
// graph comparison; no stale result is reused across an observed mutation.
function captureNativeOwnGraphSeal(doc){
 try{
  const fields=[],shapes=[],seen=new Set(),walked=new Set();
  function field(o,k,walk=false){const v=ownGraphField(o,k);if(v===badField)throw Error('own-source');fields.push([o,k,v]);if(walk)nested(v);return v;}
  function shape(v,dense=false){
   if(!v||typeof v!=='object')throw Error('own-source-shape');const known=seen.has(v);seen.add(v);
   const proto=Object.getPrototypeOf(v),keys=Reflect.ownKeys(v);
   if(dense?!plainArray(v):![Object.prototype,null,Array.prototype].includes(proto)||'toJSON' in v)throw Error('own-source-shape');
   if(!known)shapes.push([v,proto,keys]);return keys;
  }
  function nested(v){
   if(v===missingField||v===undefined||v===null||['string','boolean','number'].includes(typeof v))return;
   if(walked.has(v))return;walked.add(v);const keys=shape(v,Array.isArray(v));for(const k of keys){if(typeof k!=='string')throw Error('own-source-key');field(v,k,true);}
  }
  function list(v,callback){shape(v,true);field(v,'length');for(let i=0;i<v.length;i++)callback(field(v,String(i)));}
  const stable=(v,ks)=>ks.every(k=>{field(v,k,true);return true;});
  field(doc,'fileDigest');const sections=field(doc,'sections');
  list(sections,p=>{
   stable(p,['p','label']);const view=field(p,'view');
   if(view!==undefined&&view!==missingField&&view!==null)stable(view,['width','height','rotation','transform','viewBox']);
   list(field(p,'units'),u=>{
    stable(u,['text','orig','x','y','w','h','noOverlay','styleRuns','proof','recoveredBom','recoveredSupply','exactBathPlacement']);
    const boxes=field(u,'boxes');if(boxes!==undefined&&boxes!==missingField&&boxes!==null)list(boxes,b=>stable(b,['text','orig','x','y','w','h','noOverlay','styleRuns','proof']));
   });
  });
  return ()=>{try{
   for(const [v,proto,keys] of shapes){if(Object.getPrototypeOf(v)!==proto||'toJSON' in v)return false;const now=Reflect.ownKeys(v);if(now.length!==keys.length||!keys.every((k,i)=>now[i]===k))return false;}
   for(const [o,k,v] of fields)if(!Object.is(ownGraphField(o,k),v)||!Object.is(o[k],v===missingField?undefined:v))return false;
   return true;
  }catch{return false;}};
 }catch{return null;}
}
export function ownPageSourceContextCurrent(token,doc,page,revision){
 try{
  const r=sourceContexts.get(token),whole=r&&documentContexts.get(r.whole),native=doc?.sections?.[page-1];
  if(!r||!whole||whole.doc!==doc||r.page!==page||r.native!==native||native?.p!==page||!exactly(r.revision,revision))return false;
  if(whole.ownSeal?.())return true;
  // Existing exact own graph + complete graph comparison, not a new fast
  // admission. Rebind only after the original full current proof succeeds.
  if(!nativeAssociationGraphOwn(doc)||!documentSourceCurrent(r.whole,doc))return false;
  const seal=captureNativeOwnGraphSeal(doc);if(seal?.())whole.ownSeal=seal;
  return true;
 }catch{return false;}
}
// Exact current read of a previously admitted own-data source snapshot.
// No equivalent-object rebind, new serializer or callback participates.
export function sealedOwnPageSourceContextCurrent(token,doc,page,revision){
 try{
  const r=sourceContexts.get(token),whole=r&&documentContexts.get(r.whole),sections=ownGraphField(doc,'sections'),native=ownGraphField(sections,String(page-1));
  return !!r&&!!whole&&whole.doc===doc&&r.page===page&&r.native===native&&ownGraphField(native,'p')===page&&exactly(r.revision,revision)&&whole.ownSeal?.()===true;
 }catch{return false;}
}
// Synchronous terminal check only: all revisions are captured first, no
// external callback participates in the shared evaluation. Count actual
// full graph computations for regression metadata, never for admission.
export function pageSourceContextsEvaluation(doc,requests){
 if(!denseOwnDataArray(requests))return {current:[],graphScans:0};
 if(!nativeAssociationGraphOwn(doc))return {current:requests.map(()=>false),graphScans:0};
 const prepared=requests.map(q=>{
  if(!q||Object.getPrototypeOf(q)!==Object.prototype)return null;
  const fields=['token','page','revision'].map(k=>Object.getOwnPropertyDescriptor(q,k));
  if(fields.some(d=>!d||!Object.hasOwn(d,'value')))return null;
  const [token,page,revision]=fields.map(d=>d.value),r=sourceContexts.get(token),native=doc?.sections?.[page-1];
  return r&&r.page===page&&r.native===native&&native?.p===page&&graphValueOwn(revision)&&exactly(r.revision,revision)?r.whole:null;
 });
 const memo=new Map();let graphScans=0;
 for(const whole of new Set(prepared))if(whole){documentSourceCurrent(whole,doc,memo);graphScans++;}
 return {current:prepared.map(whole=>!!whole&&memo.get(whole)===true),graphScans};
}
// The memo is intentionally job-local, not durable translation memory.
// The unforgeable whole source token is a WeakMap key; page occurrence
// identity and exact revision are mandatory on every read/write.
function boundDraftSourceCurrent(proof,source){
 try{
  const {token,doc,page,ordinal,revision}=proof??{};
  return typeof doc?.renderComparison==='function'&&/^[a-f0-9]{64}$/u.test(doc.fileDigest)&&Number.isSafeInteger(ordinal)&&ordinal>=0&&
    typeof revision==='function'&&doc.sections?.[page-1]?.units?.[ordinal]?.text===source&&
    pageSourceContextCurrent(token,doc,page,revision());
 }catch{return false;}
}
const memoScopes=new WeakMap(),memoEntries=new WeakSet();
export function sourceBoundDraftMemo(cache,stamp,whole){
 if(!(cache instanceof Map)||!documentContexts.has(whole)||typeof stamp!=='string')return null;
 let jobs=cache.get(stamp);if(!jobs){jobs=new WeakMap();cache.set(stamp,jobs);}
 let memo=jobs.get(whole);if(!memo){memo=new Map();jobs.set(whole,memo);memoScopes.set(memo,whole);}
 return memo;
}
function copyScreenedDraft(draft,source,maintenance,accept){
 try{
  if(!draft||Object.getPrototypeOf(draft)!==Object.prototype||Reflect.ownKeys(draft).some(k=>!['text','review','caution','verifiedProcedure','untranslated','issue'].includes(k)||
   !Object.hasOwn(Object.getOwnPropertyDescriptor(draft,k)??{},'value'))||
   draft.untranslated||typeof draft.text!=='string'||draft.text===source||![true,false].includes(draft.review)||draft.caution!==false||
   draft.verifiedProcedure!==false||draft.issue!==undefined||
   screenReading(source,draft.text,{maintenance}).state!=='reading-screen-clear'||!accept(draft.text)||!admitsDomainSentence(source,draft.text))return null;
  return Object.freeze({...draft});
 }catch{return null;}
}
// Callers supply the current native occurrence and revision key. These
// ephemeral copies retain their ordinary review/caution status; never
// confer a reviewed relationship, approved memory or placement receipt.
function memoProof(memo,proof,source){
 if(!boundDraftSourceCurrent(proof,source))return null;
 const entry=sourceContexts.get(proof.token);
 if(!entry||memoScopes.get(memo)!==entry.whole)return null;
 return {whole:entry.whole,page:entry.page,ordinal:proof.ordinal,unit:entry.native.units[proof.ordinal],source,revision:entry.revision.slice()};
}
export function readSourceBoundDraft(memo,key,{proof,source,maintenance,current,accept}){
 if(!(memo instanceof Map)||!memo.has(key))return null;
 const stored=memo.get(key),live=current()?memoProof(memo,proof,source):null;
 if(!live||!stored||!memoEntries.has(stored)||stored.whole!==live.whole||stored.page!==live.page||stored.ordinal!==live.ordinal||
    stored.unit!==live.unit||stored.source!==live.source||!exactly(stored.revision,live.revision)){memo.delete(key);return null;}
 const draft=copyScreenedDraft(stored.draft,source,maintenance,accept);
 if(!draft){memo.delete(key);return null;}
 return {...draft};
}
export function rememberSourceBoundDraft(memo,key,draft,{proof,source,maintenance,current,accept}){
 if(!(memo instanceof Map)||memo.size>=15000)return false;
 const screened=copyScreenedDraft(draft,source,maintenance,accept);
 if(!screened||!current())return false;
 const live=memoProof(memo,proof,source);if(!live)return false;
 const entry=Object.freeze({...live,revision:Object.freeze(live.revision),draft:screened});memoEntries.add(entry);memo.set(key,entry);return true;
}
// The suffix consists exclusively of current typed UI diagnostics, never OCR
// source rows. Recompute exact suffix including its count; fail closed on any
// extra/missing/mutated or untyped row.
const observedLabels=new WeakMap();
const labelGraph=labels=>JSON.stringify(labels.map(x=>[x.text,x.kind,x.rect,x.box,x.figure,x.confidence,x.sourceWordRects,x.readingOnly,x.sourceGroupedObservation,x.lowConfidenceSourceObservation,x.lowConfidenceVectorObservation,x.graphicMemberIDs,readVectorGraphicOwner(x)?.sourceKind??null]));
export function captureOcrSourceContext(labels){
 if(!denseOwnDataArray(labels))return null;
 try{const token=Object.freeze({});observedLabels.set(token,{labels,refs:labels.slice(),graph:labelGraph(labels)});return token;}catch{return null;}
}
export function ocrSourceContextCurrent(token,labels){
 const r=observedLabels.get(token);
 try{return !!r&&r.labels===labels&&exactly(r.refs,labels)&&r.graph===labelGraph(labels);}catch{return false;}
}
// Individual OCR owner comparisons are performed when each reading is
// available, independent of other OCR results and the full image receipt.
const immediateGraphicComparisons=new WeakMap();
export function sealImmediateGraphicReading({doc,page,entry,labels,ordinal,context,ocrContext,readRevision,current,target,unresolved,maintenance=false}={}){
 try{
  if(!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(ordinal)||ordinal<0||labels?.[ordinal]!==entry||entry?.sourceGroupedObservation===true||typeof entry.text!=='string'||typeof target!=='string'||typeof unresolved!=='boolean'||typeof current!=='function'||typeof readRevision!=='function')return null;
  const source=entry.text,ownerBound=entry.lowConfidenceSourceObservation!==true&&(!!readVectorGraphicOwner(entry,{doc,page,labels})||Array.isArray(entry.box)&&entry.box.length===4&&Array.isArray(entry.figure)&&entry.figure.length===4),edition=doc.fileDigest;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&labels[ordinal]===entry&&entry.text===source&&ownPageSourceContextCurrent(context,doc,page,readRevision())&&ocrSourceContextCurrent(ocrContext,labels);}catch{return valid=false;}};
  if(!live())return null;
  const screened=screenReading(source,target,{unresolved,maintenance}),evidence=Object.freeze({state:screened.state,issues:Object.freeze(screened.issues.slice()),ownerBound,paintAuthority:false,automaticStore:false});
  if(!live())return null;const receipt=Object.freeze({});immediateGraphicComparisons.set(receipt,{doc,page,source,target,unresolved,maintenance,live,evidence});return receipt;
 }catch{return null;}
}
export function readImmediateGraphicReading(receipt,{doc,page,source,target,unresolved,maintenance=false}={}){
 try{const r=immediateGraphicComparisons.get(receipt);return r&&r.doc===doc&&r.page===page&&r.source===source&&r.target===target&&r.unresolved===unresolved&&r.maintenance===maintenance&&r.live()?r.evidence:null;}catch{return null;}
}
function diagnosticsFor({empty,uncertainRows,sourceHeld,untranslated}){
 const out=[];
 if(!Number.isSafeInteger(uncertainRows)||uncertainRows<0||!Number.isSafeInteger(sourceHeld)||sourceHeld<0||!Number.isSafeInteger(untranslated)||untranslated<0)return null;
 const emptyText={
  'reviewed-photo':'此版照片已逐張核對。當頁的操作圖說仍由正文處理；照片上的日期、衣物或其他非操作標記保留原樣。',
  'unknown-image':'可能無英文，或辨識不清。請查看原圖。',
  'no-raster':'本頁無可辨識的點陣圖片。'};
 if(empty!==null){if(!Object.hasOwn(emptyText,empty))return null;out.push([noConfirmedImageText,emptyText[empty]]);}
 if(uncertainRows)out.push(['另有 '+uncertainRows+' 段辨識不確定。','辨識未確認；已保留原圖。']);
 if(sourceHeld)out.push(['圖像或向量來源範圍尚未完整核對。','仍待核對來源範圍；不能視為全部翻譯完成。']);
 if(untranslated)out.push(['另有 '+untranslated+' 段圖中文字尚未譯出。','圖中文字尚未確認；已保留原圖。']);
 return out;
}
function imageSectionBytes(section){
 if(!denseOwnDataArray(section?.lines)||!denseOwnDataArray(section?.result))return null;
 const sourceObservations=readPublicImageOcrObservations(section);if(sourceObservations===null)return null;
 try{return JSON.stringify([section.label,section.lines,section.result,checkedImageReview(section.imageReview),section.labelBoxes??null,section.imageAnchor??null,section.verifiedWordmark??null,section.unresolved??null,section.publicImageSourceReadings??null,sourceObservations]);}
 catch{return null;}
}
export function recordImageCoverage(doc,page,section,observations,{context,revision,diagnostics,graphicRepairCommits=[]}={}){
 if(!pageSourceContextCurrent(context,doc,page,revision)||!denseOwnDataArray(observations)||!section||
    !denseOwnDataArray(section.lines)||!denseOwnDataArray(section.result)||!diagnostics)return false;
 const suffix=diagnosticsFor(diagnostics);
 if(!suffix||section.imageReview?.labels!==observations.length||
    section.imageReview?.uncertain!==diagnostics.uncertainRows+diagnostics.sourceHeld||
    section.imageReview?.untranslated!==diagnostics.untranslated||
    (diagnostics.empty!==null)!==(observations.length===0)||
    section.lines.length!==observations.length+suffix.length||section.result.length!==section.lines.length||
    observations.some((r,i)=>!r||r.ordinal!==i||section.lines[i]!==r.source||section.result[i]!==r.target)||
    suffix.some(([source,target],i)=>section.lines[observations.length+i]!==source||section.result[observations.length+i]!==target))return false;
 const sourceObservations=readPublicImageOcrObservations(section);
 if(sourceObservations===null||sourceObservations.some(i=>observations[i]?.unresolved!==true||observations[i].ownerBound!==false||observations[i].placement!=='reading-only'))return false;
 if(observations.filter(r=>r.retainedNativeTitle!==undefined||r.placement==='printed-literal-preserved').length>1||observations.some(r=>r.retainedNativeTitle!==undefined||r.placement==='printed-literal-preserved'?r.placement!=='printed-literal-preserved'||r.ownerBound!==true||r.unresolved!==false||!currentNativeLayeredTitleLiteral(r.retainedNativeTitle,doc,page,r.source,r.target,true):false))return false;
 const bytes=imageSectionBytes(section);if(bytes===null)return false;
 // Transfer only the authenticated per-owner screen into the existing exact
 // completed image receipt. Later reads use this immutable comparison, not
 // retained OCR label graphs or repeated source/target lexical screening.
 const committedRows=observations.map(r=>{
  const {graphicSemanticReceipt,immediateScreen:ignored,...row}=r;
  const evidence=readImmediateGraphicReading(graphicSemanticReceipt,{doc,page,source:row.source,target:row.target,unresolved:row.unresolved,maintenance:Boolean(row.maintenance)});
  return {...row,...(evidence?{immediateScreen:Object.freeze({state:evidence.state,issues:evidence.issues})}:{})};
 });
 const receipt={context,bytes,observations:committedRows,diagnostics:Object.freeze({empty:diagnostics.empty,uncertainRows:diagnostics.uncertainRows,sourceHeld:diagnostics.sourceHeld,untranslated:diagnostics.untranslated})};
 imageObservations.set(section,receipt);
 // Transient OCR ownership is required through the actual exact source
 // receipt. Only that committed section can thereafter use durable current.
 if(denseOwnDataArray(graphicRepairCommits)&&graphicRepairCommits.length<=24)for(const item of graphicRepairCommits){
  const proof=item?.repairDraft&&graphicRepairProofs.get(item.repairDraft),ordinal=item?.ordinal,row=receipt.observations[ordinal];
  if(!proof||proof.committedSection||proof.doc!==doc||proof.page!==page||proof.context!==context||proof.outputOrdinal!==ordinal||!Number.isSafeInteger(ordinal)||ordinal<0||proof.entry!==item.entry||proof.labels!==item.labels||row?.source!==proof.source||row?.target!==proof.target||row.ownerBound!==true||row.unresolved!==false||row.placement!=="preview-draft-candidate"||!proof.live())continue;
  const exact=()=>imageObservations.get(section)===receipt&&receipt.bytes===imageSectionBytes(section)&&section.lines[ordinal]===proof.source&&section.result[ordinal]===proof.target&&section.unresolved?.[ordinal]===false;
  if(!exact()||!proof.live()||!exact())continue;
  proof.committedSection=section;proof.commitCurrent=exact;proof.live();
 }
 return true;
}
function readImageCoverage(doc,page,section,revision,memo){
 const fresh=readFreshReviewedGraphicSourceCoverage(section,{doc,page,revision});
 if(fresh?.current())return fresh.rows.map((r,ordinal)=>({edition:doc.fileDigest,page,ordinal,...(r.literal&&r.unresolved!==true?{state:'exact-printed-literal',issues:[]}:screenReading(r.source,r.target,{unresolved:r.unresolved===true})),placement:r.literal?'retained-reference':'reading-only',ownerBound:true,sourceOwnerKind:'raster',sourceOwnerReason:'raster-current',placementReason:'special-reading',previewReason:'not-attempted'}));
 const receipt=section&&imageObservations.get(section);
 if(!receipt||!pageContextCurrent(receipt.context,doc,page,revision,memo)||receipt.bytes!==imageSectionBytes(section))return null;
 return receipt.observations.map(r=>({edition:doc.fileDigest,page,ordinal:r.ordinal,
  ...(r.retainedNativeTitle!==undefined?currentNativeLayeredTitleLiteral(r.retainedNativeTitle,doc,page,r.source,r.target)?{state:'exact-printed-literal',issues:[]}:{state:'source-unknown',issues:[]}:(r.immediateScreen??screenReading(r.source,r.target,{unresolved:r.unresolved,maintenance:r.maintenance}))),
  placement:r.placement,ownerBound:r.ownerBound,...(validGraphicSourceOwnerReason(r)?{sourceOwnerKind:r.sourceOwnerKind,sourceOwnerReason:r.sourceOwnerReason}:{}),placementReason:imagePlacementReasonCodes.includes(r.placementReason)?r.placementReason:"special-reading",previewReason:graphicDraftReasonCodes.includes(r.previewReason)?r.previewReason:"not-attempted"}));
}
const validGraphicSourceOwnerReason=r=>graphicSourceOwnerReasonCodes.includes(r.sourceOwnerReason)&&((r.ownerBound===true&&['raster-current','vector-current'].includes(r.sourceOwnerReason)&&r.sourceOwnerKind===r.sourceOwnerReason.split('-')[0])||(r.ownerBound===false&&((r.sourceOwnerReason==='native-duplicate'&&r.sourceOwnerKind==='native-duplicate')||r.sourceOwnerKind==='unbound'&&!['vector-current','raster-current','native-duplicate'].includes(r.sourceOwnerReason))));
export function imageCoverage(doc,page,section,revision){return readImageCoverage(doc,page,section,revision);}
// The real sealed source-reading record distinguishes genuinely verified
// no-paint artwork from an unrecognized/unknown image. Empty OCR alone
// can never promote a body-only preview to a completed image generation.
export function currentImageNoPaintDisposition(doc,page,section,revision){
 try{
  const r=imageObservations.get(section),rows=readImageCoverage(doc,page,section,revision),d=r?.diagnostics,review=section?.imageReview;
  if(!r||!rows||rows.length||!d||review?.labels!==0||section.imageAnchor!=null||section.verifiedWordmark!=null||
     (section.labelBoxes!==undefined&&(!denseOwnDataArray(section.labelBoxes)||section.labelBoxes.length))||
     (section.publicImageSourceReadings!==undefined&&(!denseOwnDataArray(section.publicImageSourceReadings)||section.publicImageSourceReadings.length))||
     !pageContextCurrent(r.context,doc,page,revision)||r.bytes!==imageSectionBytes(section))return null;
  if(d.empty==='unknown-image'||d.uncertainRows!==0||d.sourceHeld!==0||d.untranslated!==0||review.uncertain!==0||review.untranslated!==0||(review.graphicSourceUnknown??0)!==0)return 'unknown-no-paint';
  return d.empty==='no-raster'&&review.images===0||d.empty==='reviewed-photo'&&review.images>0?'verified-no-paint':null;
 }catch{return null;}
}
// The no-paint visual receipt is a separate current, one-object ledger
// lease. The existing exact own-data source-context seal avoids serializing
// the same whole document on every visual current boundary.
export function captureImageNoPaintLedgerCurrent(doc,page,section,revision){
 try{
  const receipt=imageObservations.get(section);
  if(!receipt||currentImageNoPaintDisposition(doc,page,section,revision)!=='verified-no-paint'||imageObservations.get(section)!==receipt)return null;
  const stamp=revision.slice();let valid=true;
  const current=next=>{try{return valid=valid&&imageObservations.get(section)===receipt&&exactly(stamp,next)&&ownPageSourceContextCurrent(receipt.context,doc,page,next)&&receipt.bytes===imageSectionBytes(section)&&imageObservations.get(section)===receipt;}catch{return valid=false;}};
  return current(revision)?current:null;
 }catch{return null;}
}
// Save output metadata is for one actual exact source/reading generation.
// Keep the previous app export path intact, but never attribute its stale
// result/overflow counts to a later source or corrected target.
const outputContexts=new WeakMap();
function outputGraph(doc,body,images){
 return JSON.stringify([doc.sections.map(nativeSourceGraph),body,images]);
}
export function captureOutputCoverageContext(doc,body,images,revision){
 if(!doc)return null;
 const plain=plainTextSourceCurrent(doc);
 if(plain===false||!denseOwnDataArray(doc.sections)||plain!==true&&!doc.sections.every(p=>validNativeSource(p,!!doc.renderComparison))||!denseOwnDataArray(body)||!denseOwnDataArray(images)||!denseOwnDataArray(revision))return null;
 const token=Object.freeze({});
 try{outputContexts.set(token,{doc,plain:plain===true,edition:doc.fileDigest,revision:revision.slice(),native:doc.sections.slice(),
   units:doc.sections.map(p=>p.units.slice()),body:body.slice(),images:images.slice(),graph:outputGraph(doc,body,images)});return token;}catch{return null;}
}
export function outputCoverageCurrent(token,doc,body,images,revision){
 const r=outputContexts.get(token);
 if(!r||r.doc!==doc||r.plain&&plainTextSourceCurrent(doc)!==true||r.edition!==doc.fileDigest||!exactly(r.revision,revision)||!exactly(r.native,doc.sections)||
  !r.units.every((u,i)=>exactly(u,doc.sections[i].units))||!exactly(r.body,body)||!exactly(r.images,images))return false;
 try{return r.graph===outputGraph(doc,body,images);}catch{return false;}
}
export function uploadCoverage(doc,sections,imageSections,{maintenance=false,revision=[],reviewedBitmapReading}={}){
 const graphicReadingReviewedPages=[];
 const counts={};let body=0,placementHeld=0,nativeGroupReview=0,graphicSourceUnknown=0,graphicSourceUnreadable=0,imageUncertain=0,imageUntranslated=0,imageUnplaced=0,imageObserved=0,imageSourceUnknown=0;const imageCounts={},imagePlacementCounts={},imagePlacementReasonCounts={},imagePreviewReasonCounts={},sourceMemo=new Map();let imageOwnerBound=0,imageReasonRows=null;
 const placementStages=new Set(["reading-only","retained-reference","unverified","anchor-blocked","budget-deferred","candidate","preview-draft-candidate","existing-wordmark-reading","printed-literal-preserved","unplaced"]);
 for(const [i,s] of (doc?.sections??[]).entries()){
  const p=pageCoverage(doc,i,sections?.[i],{maintenance});if(p){body+=p.rows.length;placementHeld+=p.placementHeld;nativeGroupReview+=p.nativeGroupReview;for(const [k,n] of Object.entries(p.counts))counts[k]=(counts[k]??0)+n;}
  if(doc?.scanIllustrations){
   // No receipt for cached/legacy image rows means unknown, not zero source.
   const r=imageSections?.[i]?.imageReview;
   const observations=readImageCoverage(doc,i+1,imageSections?.[i],revision,sourceMemo);
   if(observations){imageObserved+=observations.length;if(doc.sections.length===1&&observations.length<=64&&observations.every((x,n)=>x.ordinal===n&&typeof x.ownerBound==="boolean"))imageReasonRows=observations.map((x,n)=>({ordinal:n+1,ownerBound:x.ownerBound,state:x.state,placement:placementStages.has(x.placement)?x.placement:"unknown",placementReason:x.placementReason,previewReason:x.previewReason,...(validGraphicSourceOwnerReason(x)?{sourceOwnerKind:x.sourceOwnerKind,sourceOwnerReason:x.sourceOwnerReason}:{})}));for(const x of observations){imageCounts[x.state]=(imageCounts[x.state]??0)+1;const stage=placementStages.has(x.placement)?x.placement:"unknown";imagePlacementCounts[stage]=(imagePlacementCounts[stage]??0)+1;if(x.ownerBound===true)imageOwnerBound++;imagePlacementReasonCounts[x.placementReason]=(imagePlacementReasonCounts[x.placementReason]??0)+1;imagePreviewReasonCounts[x.previewReason]=(imagePreviewReasonCounts[x.previewReason]??0)+1;}}else imageSourceUnknown++;
   const actual=doc.graphicInventoryAt?.(s.p??i+1);
   // Only a current native source inventory with zero graphic operations is
   // exempt. A generic positive/negative OCR scan is still not owner closure.
   if(!actual||actual.needsQuickScan!==false){
    graphicSourceUnknown++;
    const reading=readFreshReviewedGraphicSourceCoverage(imageSections?.[i],{doc,page:s.p??i+1,revision})??(typeof reviewedBitmapReading==='function'?reviewedBitmapReading(s.p??i+1,actual):null);
    if(reading?.sourceOnly===true&&reading.paintAuthority===false&&reading.saveAuthority===false&&reading.page===(s.p??i+1)&&Number.isSafeInteger(reading.reviewedCount)){
     if(reading.complete!==false&&reading.reviewedCount===actual?.rasterCount)graphicReadingReviewedPages.push(reading.page);
     else if(reading.readableComplete===true&&Number.isSafeInteger(reading.sourceUnreadable)&&reading.sourceUnreadable>0&&reading.reviewedCount+reading.sourceUnreadable===actual?.rasterCount){graphicReadingReviewedPages.push(reading.page);graphicSourceUnreadable+=reading.sourceUnreadable;}
    }
   }
   if(r&&observations){imageUncertain+=r.uncertain;imageUntranslated+=r.untranslated;imageUnplaced+=(r.unplaced??0)+(r.deferred??0);}
  }
 }
 // Extra body/figure sections are not current native page evidence.
 const pageCount=doc?.sections?.length??0;
 for(const extra of (sections??[]).slice(pageCount)){const n=Math.max(extra.lines?.length??0,extra.result?.length??0);body+=n;counts['foreign-output-row']=(counts['foreign-output-row']??0)+n;}
 imageSourceUnknown+=Math.max(0,(imageSections?.length??0)-pageCount);
 return {body,counts,placementHeld,nativeGroupReview,graphicSourceUnknown,...(graphicSourceUnreadable?{graphicSourceUnreadable}:{}),...(graphicReadingReviewedPages.length?{graphicReadingReviewedPages}:{}),imageObserved,imageSourceUnknown,imageCounts,imagePlacementCounts,imagePlacementReasonCounts,imagePreviewReasonCounts,imageReasonRows,imageOwnerBound,imageUncertain,imageUntranslated,imageUnplaced,semanticAccepted:false,visualAccepted:false};
}
