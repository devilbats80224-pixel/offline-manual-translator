import {readCurrentFo13DiagramSourceRole} from './current-fo13-diagram-label-integrity.mjs';
import {compileCurrentApprovedDomainSource} from './reviewed-accepted-page-associations.mjs';
import {readCompletedDomeBeltPreparation} from './cleaning-context.mjs';
import {readPrintedScotchDuration} from './native-typed-role-source.mjs';
import {readReviewedSupplierMaintenanceRole} from './reviewed-supplier-maintenance-roles.mjs';
import {readRetainedIncompletePrintedSource} from './retained-incomplete-printed-source.mjs';
import {currentNativeRaisedCelsiusLiteral} from './native-raised-degree-groups.mjs';
import {renderRetainedEnduraMaintenanceTitle} from './maintenance-title-roles.mjs';
import {readProtectedOperationalRelation} from './protected-operational-relations.mjs';
import {renderRobotAxisHomeClearance,renderUnscopedRobotAxisHomeDraft} from './operation-bindings.mjs';
import {readInterleavedSupplyRole} from './pdf-interleaved-supply-rows.mjs';
import {readPublisherCoaterCleaning} from './publisher-coater-cleaning-relations.mjs';
import {readPublisherPadCleaning} from './publisher-pad-cleaning-relations.mjs';
import {readPublisherExtendedCleaning} from './publisher-extended-cleaning-relations.mjs';
import {readPublisherVatMaintenance} from './publisher-vat-maintenance-relations.mjs';
import {readPublisherLithographySafety} from './publisher-lithography-safety-relations.mjs';
import {readPublisherCrossPage} from './publisher-cross-page-relations.mjs';
import {readPublisherAbrasiveOperations} from './publisher-abrasive-operation-relations.mjs';
import {readPublisherLiteralTable,readPublisherRangeResolutionLiteral,readPublisherProfileTypeLiteral} from './publisher-literal-table.mjs';
import {readPublisherProfilometerUi,readCurrentProfilometerDefaultRecipeReference,readCurrentProfilometerToolbarRecipe} from './publisher-profilometer-ui-relations.mjs';
import {readPublisherCleanroomPractice} from './publisher-cleanroom-practice-relations.mjs';
import {readPublisherEquipmentUiRelation,readPublisherClosedMaintenanceProcedure} from './publisher-equipment-ui-relations.mjs';
import {readPublisherShortLabelRelation,readPublisherCleanComparisonRole} from './publisher-short-labels-relations.mjs';
import {readPublisherLiquidWarningRelation} from './publisher-liquid-warning-relations.mjs';
import {readPublisherStructuralRelation} from './publisher-structural-relations.mjs';
import {readPublisherResidueToolRelation} from './publisher-residue-tool-relations.mjs';
import {readPublisherFigureRelation} from './publisher-figure-caption-relations.mjs';
import {readPublisherWipeOperationRelation} from './publisher-wipe-operation-relations.mjs';
import {readPublisherRepeatRelation} from './publisher-repeat-relations.mjs';
import {readPublisherFinalWipeRelation} from './publisher-final-wipe-relations.mjs';
import {readPublisherPrepRelation} from './publisher-prep-relations.mjs';
import {readPublisherPmSummaryRelation} from './publisher-pm-summary-relations.mjs';
import {readApprovedMaterialCaptionRelation} from './approved-material-caption-relations.mjs';
import {readApprovedNativeCaptionRelation} from './approved-native-caption-relations.mjs';
import {readRepeatedMaintenanceRelation} from './repeated-maintenance-relations.mjs';
import {verifiedWaferCassetteDescription} from './wafer-cassette-transfer-role.mjs';
// Reviewed semiconductor relations shared by native PDF/OCR/text and model
// inputs. Closed whole-phrase forms are reusable across documents; numbers,
// UI/control names, product and model identifiers are captured from source.
const norm=x=>x.trim().replace(/\s+/gu,' ');
const waferBox='晶圓盒';
const carrier=/\bcassettes?\b/giu;
const waferEvidence=/\b(?:wafer(?:s)?|load lock|wafer handling|control handler|wafer monitor|monitor wafers|semiconductor)\b/iu;
const reticleEvidence=/\b(?:reticle box|reticle cassette|photomask cassette)\b/iu;
const unrelatedCarrier=/\b(?:(?:audio|video|tape|music|VHS)\s+cassettes?|cassette tapes?)\b/iu;
const photoFlakes=/\b(?:dry\s+)?photo\s*resist\s+flakes\b/giu;
const explicitVatValve=/(?<![A-Za-z0-9])VAT\s+valves?(?![A-Za-z0-9])/giu;
const vatTaxContext=/\b(?:value[- ]added|tax(?:es|able|ation)?|invoice|taxpayer|VAT\s+(?:rate|amount|price|exemption|registration|return|number))\b/iu;
const vatTransactionalField=/\b(?:price|amount|rate|fee|purchase|shipping|payment|refund|billing|invoice|exemption)\b/iu;
const vacuumMaintenanceContext=/\b(?:vacuum|chamber|etch(?:ing)?|pump|pendulum|PM kit)\b/iu;
const isVatValvePhrase=p=>/^VAT valves?$/iu.test(p);
const mirawipe=/(?<![A-Za-z0-9/-])MiraWIPES?[®™]?(?![A-Za-z0-9/-])/giu;
const url=/https?:\/\/[^\s]+|www\.[^\s]+/giu;
const stripUrls=source=>source.replace(url,' ');
const present=(lines,re)=>lines.some(l=>re.test(l));
// Exact current row, including uniqueness. A native OCR label that is
// absent from the provided body rows cannot acquire a split-clause relation.
function rowContext(source,lines){
 if(!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
 const rows=lines.map(norm),key=norm(source);
 const matches=rows.flatMap((r,i)=>r===key?[i]:[]);
 if(matches.length!==1)return null;
 const at=matches[0];
 return {prev:rows[at-1],prev2:rows[at-2],prev3:rows[at-3],next:rows[at+1],next2:rows[at+2],next3:rows[at+3],near:rows.slice(Math.max(0,at-4),at+5)};
}
const matches=(value,re)=>typeof value==='string'&&re.test(value);
export function cassetteRelation(source,lines){
 const t=norm(source),ctx=rowContext(t,lines),near=ctx?.near??[];
 if(unrelatedCarrier.test(t))return null;
 if(reticleEvidence.test(t))return '光罩匣';
 if(waferEvidence.test(t))return waferBox;
 if(!ctx)return null;
 const wafer=present(near,waferEvidence),reticle=present(near,reticleEvidence);
 // Mixed neighboring types are not a general wafer default. An explicitly
 // identified internal reticle cassette is distinct from either generic noun.
 if(unrelatedCarrier.test(near.join(' ')))return null;
 if(/\binternal cassette\b/iu.test(t)&&reticle)return '光罩匣';
 if(wafer===reticle)return null;
 return wafer?waferBox:'光罩匣';
}
export function approvedDomainTerm(phrase,terms){
 const p=norm(phrase),k=p.toLowerCase();
 if(/^MiraWIPES?[®™]?$/iu.test(p))return p+' 高纖無塵布';
 if(isVatValvePhrase(p))return 'VAT 閥';
 if(/^VAT$/iu.test(p)&&terms.get(k)==='VAT')return 'VAT';
 if(/^(?:dry\s+)?photo\s*resist\s+flakes$/iu.test(p))return (/^dry /iu.test(p)?'乾燥':'')+'光阻碎屑';
 if(/^cassettes?$/iu.test(p)&&/^(?:晶圓盒|晶圓匣|光罩匣)$/u.test(terms.get(k)??''))return terms.get(k);
 return null;
}
export function withApprovedDomainTerms(source,terms,lines){
 const visible=stripUrls(source);
 let next=terms;
 const copy=()=>{if(next===terms){next=new Map(terms);for(const key of ['userKeys','canonicalConsumableKeys'])if(terms[key])Object.defineProperty(next,key,{value:terms[key]});}};
 const set=(key,value)=>{copy();next.set(key,value);};
 for(const [p] of visible.matchAll(mirawipe))set(p.toLowerCase(),'高纖無塵布');
 for(const [p] of visible.matchAll(photoFlakes))set(p.toLowerCase(),approvedDomainTerm(p,terms));
 // Hardware role only. Explicit brand+valve is never a tax sense; a bare
 // VAT token is constrained to the uniquely observed equipment context.
 const vatPhrases=[...visible.matchAll(explicitVatValve)];
 for(const [p] of vatPhrases)set(p.toLowerCase().replace(/\s+/gu,' '),'VAT 閥');
 const vatRow=rowContext(visible,lines);
 // A bare brand is not admitted just because a valve product appears nearby
 // (e.g. an equipment invoice can have a separate VAT rate field). Require
 // the source itself to be a complete hardware label or operation object.
 const standaloneHardware=/^VAT[®™]?$/iu.test(visible)&&/^Vacuum Chamber(?: Components)?:$/iu.test(vatRow?.prev??'');
 const hardwareObject=/\b(?:inside|within|throughout|into|around|in)\s+(?:the\s+)?VAT[®™]?(?:[.,;!?])?$/iu.test(visible)&&/\b(?:wip(?:e|es|ed|ing)|scrub(?:s|bed|bing)?|clean(?:s|ed|ing)?|polish(?:es|ed|ing)?|reach(?:es|ed|ing)?)\b/iu.test(visible)&&!vatTransactionalField.test(visible);
 const bareHardware=vatRow&&(standaloneHardware||hardwareObject)&&vatRow.near.some(r=>/\bVAT valves?\b/iu.test(r))&&vatRow.near.some(r=>vacuumMaintenanceContext.test(r))&&!vatRow.near.some(r=>vatTaxContext.test(r));
 if(/\bVAT\b/iu.test(visible)&&!vatTaxContext.test(visible)&&(vatPhrases.length||bareHardware))set('vat','VAT');
 const role=cassetteRelation(visible,lines);
 for(const [p] of visible.matchAll(carrier)){
  if(role)set(p.toLowerCase(),role);
  else if(terms.has(p.toLowerCase())){
   copy();next.delete(p.toLowerCase());
  }
 }
 return next;
}
const positiveRelationTrace=Symbol('internal-positive-relation-trace');
export function readApprovedDomainRelation(source,lines,context={}){
 if(typeof source!=='string')return null;
 const positive=(family,target)=>{context[positiveRelationTrace]?.(family);return target;};
 // The same printed word has two physically distinct verified label owners.
 // An inactive old page-wide aggregate cannot suppress their current role.
 const diagramRole=readCurrentFo13DiagramSourceRole(source,lines,context);if(diagramRole!==null)return positive('current-rps-native-diagram-role',diagramRole);
 const compiled=compileCurrentApprovedDomainSource(source,{edition:context.documentDigest,page:context.sourcePage,kind:context.sourceKind});
 if(compiled){if(context.activeSourceUserOverride===true||compiled.state==='known-current-held')return null;return positive('current-approved-source',compiled.target);}
 const incomplete=readRetainedIncompletePrintedSource(source,lines,context);if(incomplete!==null)return incomplete;
 const heading=renderRetainedEnduraMaintenanceTitle(source,lines);if(heading!==null)return positive('verified-maintenance-heading',heading);
 const home=renderRobotAxisHomeClearance(source);
 if(home)return context.documentScope==='fab:amat-p5000-chamber-a-teos'?home:null;
 const crossPage=readPublisherCrossPage(source,lines,context);if(crossPage!==null)return positive('cross-page',crossPage);
 const literalTable=readPublisherLiteralTable(source,lines);if(literalTable!==null)return positive('literal-table',literalTable);
 if(context.nativeSectionRef?.units===context.nativePageUnits&&context.nativeSectionRef?.p===context.sourcePage&&Array.isArray(lines)&&lines.length===context.nativePageUnits?.length&&context.nativePageUnits.every((u,i)=>u.orig===lines[i]&&u.text===u.orig)){
  const ordinal=Number.isSafeInteger(context.sourceOrdinal)?context.sourceOrdinal:lines.filter(x=>x===source).length===1?lines.indexOf(source):-1;
  const range=readPublisherRangeResolutionLiteral(source,context.nativePageUnits,ordinal)??readPublisherProfileTypeLiteral(source,context.nativePageUnits,ordinal);if(range!==null)return range;
 }
 const transferDescription=verifiedWaferCassetteDescription(source,lines);
 if(transferDescription!==null)return positive('wafer-cassette-transfer',transferDescription);
 const t=norm(source),ctx=rowContext(t,lines);
 const comparison=readPublisherCleanComparisonRole(source,lines);if(comparison!==null)return positive('short-labels',comparison);
 const duration=source.trim().match(/^(\d{1,3})\+\s+hours? using (ScotchBrite®?)\s*&\s*DI water$/iu);
 if(duration&&ctx?.prev==='Old Procedure:'&&/^Recovery time:/u.test(ctx.next??'')&&readPrintedScotchDuration(source)!==null)return readPrintedScotchDuration(source);

 const domeBelt=readCompletedDomeBeltPreparation(t);if(domeBelt!==null)return positive('dome-belt-preparation',domeBelt);
 const complete=readPublisherClosedMaintenanceProcedure(source);if(complete!==null)return positive('equipment-ui',complete);
 if(/^SiC scrubbing pads and wipes$/u.test(source.trim()))return '碳化矽（SiC）研磨墊及擦拭布';
 const supplier=readReviewedSupplierMaintenanceRole(source,lines);if(supplier!==null)return positive('verified-supplier-maintenance',supplier);
 const raisedSection=context.nativeSectionRef;
 if(raisedSection&&Array.isArray(lines)&&(source==='o'||/^C[.,;:]?$/u.test(source))){
  const i=Number.isSafeInteger(context.sourceOrdinal)?context.sourceOrdinal:lines.filter(x=>x===source).length===1?lines.indexOf(source):-1;
  const unit=currentNativeRaisedCelsiusLiteral(source,raisedSection,i,lines);if(unit!==null)return unit;
 }
 const protectedOperation=readProtectedOperationalRelation(source,lines,context);if(protectedOperation!==null)return positive('protected-operational',protectedOperation);
 // This printed maintenance temperature grammar has an independently
 // confirmed raised 'o' between the numeric value and C, not an item label.
 const cleaningDegree=(rows,i)=>rows[i]==='o'&&/^based ScrubPAD with an UltraSOLV® HT[0-9A-Z-]+ SIC-based, slitted ScrubPAD to clean the lid, lip and walls of the chamber[.] Since the chamber is normally cleaned at [0-9]+$/u.test(rows[i-1]??'')&&
  rows[i+1]==='C,'&&/^then it is best to immediately wipe the recently scrubbed areas with the back of the ScrubPAD or an UltraSOLV® HT[0-9A-Z-]+ Wiper, as to prevent re-adhesion to the chamber[.]$/u.test(rows[i+2]??'');
 if(t==='C,'&&Array.isArray(lines)&&lines.every(x=>typeof x==='string')){const rows=lines.map(norm),ids=rows.flatMap((x,i)=>x===t?[i]:[]);if(ids.length&&ids.every(i=>cleaningDegree(rows,i-1)))return 'C，';}
 // Identical raised glyphs share a reading only if every occurrence has
 // its independently established printed temperature sequence. These two
 // native source placements are actual superscripts between 390 and C.
 if(t==='o'&&Array.isArray(lines)&&lines.every(x=>typeof x==='string')){
  const rows=lines.map(norm),ids=rows.flatMap((x,i)=>x===t?[i]:[]);
  if(ids.length>0&&ids.every(i=>
   rows[i-1]==='6.9.1 The standard chamber temperature is 390'&&rows[i+1]==='C. Warning! Do not energize lamps before'&&rows[i+2]==='chamber is pumped down!'||
   rows[i-1]==='6.9.3 Change the lamp temperature to 390'&&rows[i+1]==='C, select = and start the chamber heating.'||
   rows[i-1]==='6.5.4 Make sure that the TEOS temperature is 38'&&rows[i+1]==='C. Go to System, Monitor Remote'&&rows[i+2]==='Panel and Chamber A. The TEOS level should be close to 100%.'||
   rows[i-1]==='5.1.4 Burn – Wafers are processed at 390'&&rows[i+1]==='C. Interior surfaces of tool may be hot.'||cleaningDegree(rows,i)))return '°';
  return null;
 }
 const materialCaption=readApprovedMaterialCaptionRelation(t,ctx);
 if(materialCaption!==null)return positive('approved-material-caption',materialCaption);
 const nativeCaption=readApprovedNativeCaptionRelation(t,ctx);
 if(nativeCaption!==null)return positive('approved-native-caption',nativeCaption);
 // The whole, context-bound final-wipe role must precede the
 // independent short repeat rule, which can otherwise mistake the
 // first physical row of a proved continuation for a whole sentence.
 const dependentWipe=readPublisherFinalWipeRelation(t,ctx,{dependentOnly:true});if(dependentWipe!==null)return positive('final-wipe',dependentWipe);
 const repeated=readRepeatedMaintenanceRelation(t,ctx);
 if(repeated!==null)return positive('repeated-maintenance',repeated);
 const publisher=readPublisherPmSummaryRelation(t,ctx);if(publisher!==null)return positive('pm-summary',publisher);
 const prep=readPublisherPrepRelation(t,ctx);if(prep!==null)return positive('prep',prep);
 const wipeSummary=readPublisherFinalWipeRelation(t,ctx);if(wipeSummary!==null)return positive('final-wipe',wipeSummary);
 const repeat=readPublisherRepeatRelation(t,ctx);if(repeat!==null)return positive('repeat',repeat);
 const wipeOperation=readPublisherWipeOperationRelation(t,ctx);if(wipeOperation!==null)return positive('wipe-operation',wipeOperation);
 const shortLabel=readPublisherShortLabelRelation(t,ctx);if(shortLabel!==null)return positive('short-labels',shortLabel);
 const liquidWarning=readPublisherLiquidWarningRelation(t,ctx);if(liquidWarning!==null)return positive('liquid-warning',liquidWarning);
 const structure=readPublisherStructuralRelation(t,ctx);if(structure!==null)return positive('structural',structure);
 const residueTool=readPublisherResidueToolRelation(t,ctx);if(residueTool!==null)return positive('residue-tool',residueTool);
 const figure=readPublisherFigureRelation(t,ctx);if(figure!==null)return positive('figure-caption',figure);
 const role=cassetteRelation(t,lines);
 let m;
 // Linked fragments preserve the original row boundary and acquire scope
 // only from an adjacent source row; never borrow a detail not printed there.
 if((m=t.match(/^(\d+(?:\.\d+)+) Lift the cover to the loader and place the cassette of wafers on the stage\. Make sure$/iu))&&matches(ctx?.next,/^that the cassette is properly seated\. The loader and receiver stations will be labeled and may occasionally vary\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 掀開裝載器的蓋子，將裝有晶圓的晶圓盒放到載台上，並確認');
 if(/^that the cassette is properly seated\. The loader and receiver stations will be labeled and may occasionally vary\.$/iu.test(t)&&matches(ctx?.prev,/^\d+(?:\.\d+)+ Lift the cover to the loader and place the cassette of wafers on the stage\. Make sure$/iu))
  return positive('cassette-transfer-inline','晶圓盒已正確就位。裝載站與接收站會標示名稱，位置有時會有所不同。');
 if((m=t.match(/^(\d+(?:\.\d+)+) Place an empty cassette on the receiver\. All (\d+) stations must have a cassette\.$/iu))&&role===waferBox)
  return positive('cassette-transfer-inline',m[1]+' 將空晶圓盒放在接收站上。所有 '+m[2]+' 個站位都必須放有晶圓盒。');
 if((m=t.match(/^(\d+(?:\.\d+)+) The Control Mode may be set to (W) or (C)\. A setting of (C) will expose all of the wafers in the cassette\. A setting of (W) will only expose the number of wafers that you specify\.$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 控制模式（Control Mode）可設為 '+m[2]+' 或 '+m[3]+'。設為 '+m[4]+' 時，會曝光晶圓盒內的所有晶圓；設為 '+m[5]+' 時，只會曝光指定數量的晶圓。');
 if((m=t.match(/^(\d+(?:\.\d+)+) The Batch Size is the number of wafers or cassettes that you want to expose\.$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 批次大小（Batch Size）是要曝光的晶圓片數或晶圓盒數。');
 if((m=t.match(/^(\d+(?:\.\d+)+) Lift the cover on the output cassette and remove the wafers\. Do not remove a carrier$/iu))&&matches(ctx?.next,/^that is not fully raised\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 掀開出料晶圓盒的蓋子並取出晶圓。不得取出');
 if(/^that is not fully raised\.$/iu.test(t)&&matches(ctx?.prev,/^\d+(?:\.\d+)+ Lift the cover on the output cassette and remove the wafers\. Do not remove a carrier$/iu))
  return positive('cassette-transfer-inline','尚未完全升起的載具。');
 if((m=t.match(/^(\d+(?:\.\d+)+) Place the empty cassette back on the tool\. All (\d+) stations should have a cassette\.$/iu))&&(role===waferBox||matches(ctx?.prev,/^that is not fully raised\.$/iu)&&matches(ctx?.prev2,/^\d+(?:\.\d+)+ Lift the cover on the output cassette and remove the wafers\. Do not remove a carrier$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 將空晶圓盒放回機台。所有 '+m[2]+' 個站位都應放有晶圓盒。');
 if((m=t.match(/^(\d+(?:\.\d+)+) To load the reticle box, lower it straight down without tilting it\. The open side of the internal cassette should be towards the stepper\.$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 裝入光罩盒時，垂直向下放置，不要傾斜。內部光罩匣的開口應朝向步進式曝光機。');
 if(/^The open side of the internal cassette should be towards the stepper\. The reticle box should be stored on the stepper when finished\.$/iu.test(t))
  return positive('cassette-transfer-inline','內部光罩匣的開口應朝向步進式曝光機。完成後應將光罩盒存放在步進式曝光機上。');
 if((m=t.match(/^(\d+[.]) In Wafer\s*>\s*Control Handler select Return all wafers to cassette[.]?$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 在 Wafer > Control Handler（晶圓 > 搬送控制）中，選擇 Return all wafers to cassette（將所有晶圓移回晶圓盒）。');
 if((m=t.match(/^\(\s*(#\d+) is at the bottom of the cassette near the (H-Bar)\s*\) and then Source for Move\.$/iu))&&matches(ctx?.prev,/^\d+(?:\.\d+)+ Select Wafer, Monitor Wafers\. On the lower left of the screen select your wafer,$/iu))
  return positive('cassette-transfer-inline','（'+m[1]+' 位於晶圓盒底部靠近 '+m[2]+' 的位置），接著選擇 Source for Move（移動來源）。');
 if(/^wafer slit door and cassette mechanics\.$/iu.test(t)&&matches(ctx?.prev,/\bpinch hazards exist near wafer handling\b.*Keep clear of outer door,$/iu))
  return positive('cassette-transfer-inline','晶圓狹縫門和晶圓盒機構。');
 if((m=t.match(/^(\d+(?:\.\d+)+) Load a single wafer with the flats up in the cassette, near the (H-bar)\. Make sure not to cross-slot the wafers and make sure that the cassette is well seated\. Place cassette in tool on (A) side\.$/iu)))
  return positive('cassette-transfer-inline',m[1]+' 將單片晶圓裝入晶圓盒，平邊朝上、靠近 '+m[2]+'。確認晶圓沒有跨槽放置且晶圓盒已正確就位。將晶圓盒放在機台 '+m[3]+' 側。');
 if((m=t.match(/^(\d+(?:\.\d+)+) At the bottom of the screen select Close Door\. Select Release next to Cassette,$/iu))&&role===waferBox&&matches(ctx?.next,/^choose Clamp and then confirm on the darker blue box above\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 在畫面底部選擇 Close Door（關門）。接著選擇 Cassette（晶圓盒）旁的 Release（釋放），');
 if(/^choose Source for Move\. On the lower left of the screen select the empty slot where the wafer started and choose Destination for Move\. Wait for the wafer to move out to the cassette\.$/iu.test(t))
  return positive('cassette-transfer-inline','選擇 Source for Move（移動來源）。在畫面左下方選擇晶圓原先所在的空槽位，再選擇 Destination for Move（移動目的地）。等待晶圓移回晶圓盒。');
 if((m=t.match(/^([a-z][.]) After system is initialized, the transfer arm picks the wafer from the load cassette and transports it to$/iu))&&matches(ctx?.next,/^the optical sensor for flat orientation\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 系統初始化後，傳送手臂從進料晶圓盒取出晶圓，並將其送至');
 if(/^the optical sensor for flat orientation\.$/iu.test(t)&&matches(ctx?.prev,/^[a-z][.] After system is initialized, the transfer arm picks the wafer from the load cassette and transports it to$/iu))
  return positive('cassette-transfer-inline','用於平邊定位的光學感測器。');
 if(/^spin-dried, and then placed into the exit storage cassette\.$/iu.test(t)&&matches(ctx?.prev,/^[a-z][.] The wafer is transported out of the exit \(plasma\) load lock to a rinse station for a wet passivation,$/iu))
  return positive('cassette-transfer-inline','旋轉乾燥後，再放入出料晶圓盒。');
 if((m=t.match(/^(\d+[.]) For (\d+[- ]inch) wafer processing: simply place the wafers in the cassette, no pre load wafer orientation is$/iu))&&matches(ctx?.next,/^required\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 處理 '+m[2]+' 晶圓時，只需將晶圓放進晶圓盒，裝載前');
 if(/^required\.$/iu.test(t)&&matches(ctx?.prev,/^\d+[.] For \d+[- ]inch wafer processing: simply place the wafers in the cassette, no pre load wafer orientation is$/iu))
  return positive('cassette-transfer-inline','不需要先對準方向。');
 if((m=t.match(/^(\d+[.]) Place the cassette onto the entrance elevator\. The wafers do not have to be oriented prior to loading,$/iu))&&matches(ctx?.next,/^the system will orient them automatically\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 將晶圓盒放到入口升降台。晶圓在裝載前不必先對準方向，');
 if(/^the system will orient them automatically\.$/iu.test(t)&&matches(ctx?.prev,/^\d+[.] Place the cassette onto the entrance elevator\. The wafers do not have to be oriented prior to loading,$/iu))
  return positive('cassette-transfer-inline','系統會自動定位晶圓。');
 if((m=t.match(/^(\d+[.]) Remove your wafers from the cassette and strip the photo resist\. The cassettes must be placed back$/iu))&&matches(ctx?.next,/^onto the elevators\. DO NOT take the cassettes from the system\.$/iu))
  return positive('cassette-transfer-inline',m[1]+' 將晶圓從晶圓盒取出並去除光阻。晶圓盒必須放回');
 if(/^onto the elevators\. DO NOT take the cassettes from the system\.$/iu.test(t)&&matches(ctx?.prev,/^\d+[.] Remove your wafers from the cassette and strip the photo resist\. The cassettes must be placed back$/iu))
  return positive('cassette-transfer-inline','升降台。不得將晶圓盒帶離設備。');
 if(/^Ensure to inspect all areas throughout Cleantrack Coater to remove any visible dry photo\s*resist flakes[.]?$/iu.test(t))
  return positive('inline-equipment-maintenance','確實檢查 Cleantrack Coater（塗佈機）的各處，清除所有肉眼可見的乾燥光阻碎屑。');
 if((m=t.match(/^(LAM)(?:\s+(\d{3,5}))?\s+(METAL|OXIDE|PLASMA|DRY|WET) ETCHER$/iu)))
  return positive('inline-equipment-type',m[1]+(m[2]?' '+m[2]:'')+' '+({metal:'金屬',oxide:'氧化物',plasma:'電漿',dry:'乾式',wet:'濕式'}[m[3].toLowerCase()])+'蝕刻機');
 if((m=t.match(/^(?:Fig(?:ure)?\.? (\d+[a-z]?): )?Complete initial scrub of (Degas Heater) and chamber with \((\d+)\) (\d+ Grit) (Diamond ScrubPAD[®™]?)$/iu)))
  return positive('inline-equipment-caption',(m[1]?'圖 '+m[1]+'：':'')+'使用 '+m[3]+' 片 '+m[4]+' 鑽石研磨墊（'+m[5]+'），完成 '+m[2]+' 與 Chamber 的初次刷洗。');
 if((m=t.match(/^(?:Fig(?:ure)?\.? (\d+[a-z]?): )?\((\d+\+)\) years of process build[ -]?up on (?:the )?lift ring$/iu)))
  return positive('inline-equipment-caption',(m[1]?'圖 '+m[1]+'：':'')+'升降環上累積 '+m[2]+' 年的製程沉積物。');
 if((m=t.match(/^the microfiber characteristic of (?:the )?(MiraWIPE[®™]?) will appear not to absorb DI water\. DI water must be worked into the tight microfiber in order to saturate it\. this characteristic is what makes (?:the )?(MiraWIPE[®™]?) more effective in removing particles$/iu)))
  return positive('inline-material-role',m[1]+' 高纖無塵布的超細纖維很密，一開始看起來不太吸去離子水。要讓去離子水滲進纖維，直到整塊布完全浸透。也因為纖維這麼密，'+m[2]+' 高纖無塵布去除微粒的效果較好。');
 const equipmentUI=readPublisherEquipmentUiRelation(t,ctx);if(equipmentUI!==null)return positive('equipment-ui',equipmentUI);
 const practice=readPublisherCleanroomPractice(t,ctx);if(practice!==null)return positive('cleanroom-practice',practice);
 const toolbarRecipe=readCurrentProfilometerToolbarRecipe(source,lines,{edition:context.documentDigest,page:context.sourcePage});if(toolbarRecipe)return positive('profilometer-ui',toolbarRecipe.target);
 const recipeReference=readCurrentProfilometerDefaultRecipeReference(source,lines,{edition:context.documentDigest,page:context.sourcePage});if(recipeReference)return positive('profilometer-ui',recipeReference.target);
 const profiler=readPublisherProfilometerUi(t,ctx);if(profiler!==null)return positive('profilometer-ui',profiler);
 const abrasiveOps=readPublisherAbrasiveOperations(t,ctx);if(abrasiveOps!==null)return positive('abrasive-operation',abrasiveOps);
 const lithoSafety=readPublisherLithographySafety(t,ctx);if(lithoSafety!==null)return positive('lithography-safety',lithoSafety);
 const vatRoles=readPublisherVatMaintenance(t,ctx);if(vatRoles!==null)return positive('vat-maintenance',vatRoles);
 const extended=readPublisherExtendedCleaning(t,ctx);if(extended!==null)return positive('extended-cleaning',extended);
 const pads=readPublisherPadCleaning(t,ctx);if(pads!==null)return positive('pad-cleaning',pads);
 const coater=readPublisherCoaterCleaning(t,ctx);if(coater!==null)return positive('coater-cleaning',coater);
 const counted=readInterleavedSupplyRole(t);if(counted!==null)return /\p{Script=Han}/u.test(counted)?positive('interleaved-supply-role',counted):counted;
 return null;
}

const miraName=String.raw`MiraWIPES?[®™]?`;
const clothRole=String.raw`(?:超細纖維無塵擦拭布|超細纖維無塵布|高纖維無塵布|無塵擦拭布|無塵布|擦拭布|高纖無塵布)`;
const canonicalCloth=(size='')=>size+'高纖無塵布';
export function canonicalMiraWipeReading(source,candidate){
 if(typeof source!=='string'||typeof candidate!=='string'||!candidate||![...stripUrls(source).matchAll(mirawipe)].length)return candidate;
 // Positive same-brand role equivalence, not a blacklist. Preserve printed
 // identifiers, quantities, parenthesis style and non-brand ordinary wipes.
 return candidate.split(/(https?:\/\/[^\s]+|www\.[^\s]+)/giu).map((part,i)=>{
  if(i%2)return part;
  return part
   .replace(new RegExp('('+miraName+')([ \t]*)(大型|小型)?'+clothRole,'giu'),(_,brand,space,size)=>brand+space+canonicalCloth(size))
   .replace(new RegExp('(大型|小型)?'+clothRole+'([ \t]*[（(]'+miraName+'[）)])','giu'),(_,size,brand)=>canonicalCloth(size)+brand);
 }).join('');
}
export function refreshApprovedDomainReading(source,candidate,lines,context={}){
 const fixed=readApprovedDomainRelation(source,lines,context);
 return fixed===null?(renderUnscopedRobotAxisHomeDraft(source,{...context,nativePageLines:lines})?.text??canonicalMiraWipeReading(source,candidate)):fixed;
}

// A detached continuation/compound control is not a complete positive
// lexical sense even if one previous page approved it with its neighbors.
// Its existing contextual role reader remains the independent authority.
export const firstUserCycleRoles=Object.freeze({
 first:/^(\d+(?:\.\d+){1,4}) The first person to use the tool should do a Full Shutdown and then a Full Startup$/u,
 reason:'to clear out any errors in the system.',
 menu:'1-Start-Up/ Shut-Down',
 commands:'3-Shut-Down (Full) and select Start 2-Start-Up (Full) and select Start',
});
export function requiresIndependentApprovedSourceRole(source){
 if(typeof source!=='string')return true;
 const t=source.trim(),r=firstUserCycleRoles;
 return r.first.test(t)||[r.reason,r.menu,r.commands].includes(t)||/^DEFECTS FROM\b/iu.test(t);
}

// Expose the exact *winning* closed positive relation from existing
// application precedence. This does not add a new source pattern, noun
// default or translation. Each family is an atomic typed relation owner;
// preserve a complete source witness even for approved split/cross-page rows.
export function readApprovedPublisherRelationIR(source,lines,context={}){
 if(typeof source!=='string'||!Array.isArray(lines)||!lines.every(x=>typeof x==='string')||lines.filter(x=>x===source).length!==1)return null;
 let family=null;const target=readApprovedDomainRelation(source,lines,{...context,[positiveRelationTrace]:x=>{family=x;}});
 if(!family||typeof target!=='string'||!target.trim()||family==='protected-operational')return null;
 return {schema:'positive-publisher-relation-v1',kind:family,source,target,nodes:[{role:'closed-publisher-source-relation',family,source}],edges:[]};
}
