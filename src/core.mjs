import {readPositiveApprovedSense,prepareAcceptedNativeBodyPage} from './reviewed-accepted-page-associations.mjs';
import {printedAbrasiveGradeSpans,rebindPrintedAbrasiveGrades,repairPrintedAbrasiveGrades} from './printed-abrasive-grade.mjs';
import {ordinaryExcerptLocalDraft,ordinaryExcerptRole,acceptsOrdinaryExcerptRoleTarget} from './ordinary-excerpt-roles.mjs';
import {rebindMozillaPrintedUnits} from './mozilla-literal-rebind.mjs';
import {normalizeMozillaOperationalReading} from './mozilla-operational-equivalence.mjs';
import {resolveClosedPrintedRole} from './reconstructed-printed-role.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
import {observeLocalBodyModelFailure,childLocalBodyFailureProbe,observeLocalBodyTerminalSubtype} from './local-body-failure-observation.mjs';
import {readScopedVerifiedCatalogueLabel} from './scoped-lexical-resolution.mjs';
import {readClosedOcrWholeMeaning} from './ocr-closed-context.mjs';
import {nativeItemOwnershipForDocument,nativeTypedRoleOwnershipForDocument} from './native-item-ownership.mjs';
import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
import {renderPrintedPageLabel,printedSafeLabelRole,printedLiteralPolicy,printedNumericInvariant,quotedPrintedFilenameSpans,unscopedPrintedSymbol,verifiedInstitutionHeaderLiteral,verifiedNativeChamberSuffixLiteral} from './printed-literal-policy.mjs';
import {equipmentModelSpans,catalogModelSpans,exactCatalogModelLabel} from './domain-source-sense.mjs';
import {publicTechnicalPhraseForSource} from './public-technical-phrases.mjs';
import {defaultTerms} from './glossary.mjs';
import {domainCandidateIndex,guardDomainSenseDraft,approvedMechanicalTerm,withReviewedMechanicalTerms,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {readCurrentProfilometerToolbarRecipe} from './publisher-profilometer-ui-relations.mjs';
import {firstUserCycleRoles,requiresIndependentApprovedSourceRole,approvedDomainTerm,withApprovedDomainTerms,readApprovedDomainRelation,canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readRpsMaintenanceBody} from './rps-maintenance-body.mjs';
import {readVerifiedMaintenanceLiteral} from './verified-maintenance-literals.mjs';
import {readVerifiedAbrasivePreparation} from './cleaning-context.mjs';
import {approvedBrandTerm,readApprovedBrandText,withApprovedBrandTerms} from './approved-consumable-brands.mjs';
import {approvedEtchEquipmentTerm, readApprovedEtchCaption, withEtchEquipmentTerms} from './etch-equipment-terms.mjs';
import {resolveWipeActionRelationship,resolveCompleteChamberWipePair} from './wipe-action-roles.mjs';
import {readVerifiedSingleDirectionWipe} from './verified-maintenance-phrases.mjs';
import {verifiedAlignmentMarkLocation} from './alignment-mark-location-role.mjs';
import {exactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {visualInspectionWipeOrder,verifiedVisualInspectionWipeOrder} from './visual-inspection-wipe-order.mjs';
import {verifiedWaferCassetteDescription} from './wafer-cassette-transfer-role.mjs';
import {verifiedNativeHeading,verifiedNativeMaintenanceObjective,verifiedNativeWetCleanPurpose,verifiedNativeManufacturerRecovery} from './native-contextual-heading.mjs';
import {readScanStepHeightContract,verifyCanonicalScanStepHeight,renderScanStepHeight} from './scan-step-height-recovery.mjs';
import {contextualDataRetryRequest,acceptsContextualDataRetry,composeVerifiedDataRetry,scopedDataRetryTerms} from './contextual-data-retry.mjs';
import {renderScopedChamberTitle,renderScopedEquipmentProcessTitle,renderScopedCorpusEquipmentTitle} from './maintenance-title-roles.mjs';
import {readNativeOldProcedureCell} from './native-old-procedure-cell.mjs';
import {renderScopedHomeSentence,renderRobotAxisHomeClearance,renderUnscopedRobotAxisHomeDraft,renderExplicitWaferTransfer,renderExplicitWaferMoveMenu,renderExplicitTemperatureHold} from './operation-bindings.mjs';
import {readMaintenanceHeading,hasUntranslatedMaintenanceHeading,readHdpMaintenanceLabel,readMaintenanceRationale,readSemiconductorRecipeNavigation} from './maintenance-headings.mjs';
import {chamberProcessWording,readChamberComponentField,resolveChamberMethodDraft,resolveChamberEvaluationDraft} from './chamber-context.mjs';
import {renderControlSettings,renderMeasurementField} from './control-settings.mjs';
import {contextualTerms} from './contextual-terms.mjs';
import {translationIssues,maintenancePM} from './translation-quality.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {readSupplyLabel,readCleaningCaption,readComparisonFigureCaption,readBoundDepositionRemovalFigure,readBoundMaintenanceFigureCaption,renderCleaningGrammar} from './supply-labels.mjs';
import {readReviewedContextualLabel} from './reviewed-contextual-labels.mjs';
import {readVerifiedRinseOutcome} from './rinse-outcome.mjs';
import {readMaintenanceMethodContinuation} from './maintenance-method-continuation.mjs';
import {readNarrativeZh,readSharedConsumableOutcome,verifiedConsumablePhaseDescription,readNitrideResidueExplanation} from './narrative-zh.mjs';
import {readFinalWipingCombination} from './cleaning-context.mjs';
import {readProcedureZh,readCassetteFeedLimit,isCassetteFeedLimitStatement,readWaferTransferAfter} from './procedure-zh.mjs';
export {fabGlossary as glossarySeed} from './glossary.mjs';
export const choices = {sourceLanguage:'en',targetLanguage:'zh-Hant'};
export function parseGlossary(s) {
  const map = new Map();
  for (const line of s.split(/\r?\n/u)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([^=]+)=(.+)$/u);
    if (!m || !m[1].trim() || !m[2].trim()) throw Error('術語表每行請用「英文 = 繁中」。');
    const key = m[1].trim().toLowerCase();
    if (map.has(key)) throw Error('有重複的術語：'+m[1].trim());
    map.set(key,m[2].trim());
  }
  return map;
}
const literal = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const unit = '(?:(?:mJ|J|mW|W)/(?:cm|mm|m)[²³]|N\\s*[·⋅-]?\\s*m|lbf[·⋅-]?(?:in|ft)|in[-·]lb|ft[-·]lb|mTorr|Torr|[kM]?Pa|°[CF]|[μµu]m|nm|mm|cm|mL|[kM]?Hz|[km]?W|mA|kV|V|Ω|%|rpm|sccm|mg|kg|min|ms|secs?|s|h|A)';
function formatTerm(original,terms) {
  const locked=approvedBrandTerm(original)??approvedEtchEquipmentTerm(original)??approvedDomainTerm(original,terms);
  if(locked)return locked;
  const zh=terms.get(original.toLowerCase());
  if(!zh)return original;
  if(zh.toLowerCase()===original.toLowerCase())return original;
  // Exact printed Foamtec product atom, not an inferred abrasive material.
  if(/^ScrubPADs?[®™]?$/iu.test(original))return zh.toLowerCase().includes(original.toLowerCase())?zh:zh+'（'+original+'）';
  // Exact matched part/model identity is printed data, not an ordinary
  // glossary suffix. Preserve its literal, including the observed case.
  // Unseparated engineering formulas and numerical-unit tokens are not
  // inferred as parts from a generic letter/digit shape.
  const sku=/^[A-Za-z]{1,10}\d{3,}[A-Za-z0-9]*(?:[-_/.][A-Za-z0-9]+)*$/u.test(original)||/[A-Z].*[-_/].*\d/u.test(original)&&printedNumericInvariant(original,original).expected.identifiers.includes(original);
  if(sku&&!zh.includes(original))return zh+'（'+original+'）';
  // The active glossary already specifies the intended rendered label. Do
  // not invent an English suffix for a plain Chinese value. An explicitly
  // configured bilingual term, protected domain, brand, or literal above
  // continues to retain its own exact current spelling.
  return zh;
}
export function tokens(text, terms) {
  terms=domainCandidateIndex(terms);
  const needles = [...terms.keys()].sort((a,b)=>b.length-a.length).map(key=>
    /^[a-z]{1,10}\d[a-z0-9]*(?:[-._/][a-z0-9]+)*$/iu.test(key)
      ?'(?<![A-Za-z0-9][-._/])'+literal(key)+'(?![-._/][A-Za-z0-9])':literal(key));
  const fig='(?:Fig(?:ure)?s?\\.?\\s*\\d+[A-Za-z]?(?:\\s*(?:&|and|,)\\s*\\d+[A-Za-z]?)*)';
  const part='(?=[A-Z0-9./_-]{3,}\\b)(?=[A-Z0-9./_-]*[A-Z])(?=[A-Z0-9./_-]*\\d)[A-Z0-9]+(?:[./_-][A-Z0-9]+)*';
  const qty='[-+−]?(?:\\d[\\d,]*(?:\\.\\d+)?|\\.\\d+)(?:[eE][-+−]?\\d+)?(?:\\s*'+unit+'(?![A-Za-z]))?';
  const workpiece='(?:wafer|reticle|photo\\s*mask|mask|cassette|FOUP|SMIF\\s+box)(?:s|es)?';
  const action='(?<workpieceAction>load|unload)(?=\\s+(?:(?:the|a|an|this|that|any|all)\\s+)?'+workpiece+'\\b)';
  const rx = new RegExp('(?<![A-Za-z0-9])(?:'+[action,...needles,fig,part,qty].join('|')+')(?![A-Za-z0-9])','giu');
  const filenames=quotedPrintedFilenameSpans(text),protectedModels=equipmentModelSpans(text).filter(x=>!filenames.some(m=>m.start<x.end&&m.end>x.start)),models=[...filenames,...protectedModels,...catalogModelSpans(text).filter(x=>![...filenames,...protectedModels].some(m=>m.start<x.end&&m.end>x.start))];
  const grades=printedAbrasiveGradeSpans(text).filter(g=>!models.some(m=>m.start<g.end&&m.end>g.start));
  const ordinary=[...text.matchAll(rx)].filter(m=>![...models,...grades].some(x=>x.start<m.index+m[0].length&&x.end>m.index)).map(m=>({
    start:m.index,end:m.index+m[0].length,old:m[0],
    value:m.groups.workpieceAction?(m[0].toLowerCase()==='load'?'裝載':'卸載')+'（'+m[0]+'）':formatTerm(m[0],terms)
  }));
  return [...models,...grades,...ordinary].sort((a,b)=>a.start-b.start);
}
export function protect(text, terms) {
  const spans = tokens(text,terms); let i=0,v='',seq=[];
  const root = 'QZXMN';
  if (text.toUpperCase().includes(root)) throw Error('文件含保留標記字串，請人工確認。');
  spans.forEach((s,n)=>{ const mark=root+'AB'+String(n).padStart(4,'0')+'CDXZQ'; v+=text.slice(i,s.start)+mark; i=s.end;seq.push([mark,s.value]); });
  return {text:v+text.slice(i),seq};
}
const leakedMarker=t=>/\b(?:Q{3,}|CD[ -]?XZ(?:Q)?|QZ[ -]?X[ -]?MN)\b|QZXMN|CDXZQ/iu.test(t);
// The local decoder may separate the known marker components with ASCII
// spaces without losing a single identifier character. This is a lossless
// alternate wire spelling, not fuzzy marker repair: normalize only complete,
// bounded, explicitly ordered marker occurrences, never surrounding prose.
// The existing exact parser and all downstream source QA still re-run.
function exactMarkerPartWhitespace(raw,seq,mode){
 try{
  if(typeof raw!=='string'||raw.length>2200||!Array.isArray(seq)||!seq.length||seq.length>24||!['legacy','compact','letter'].includes(mode))return null;
  const canonical=mode==='legacy'?/^QZXMNAB\d{4,}CDXZQ$/u:mode==='compact'?/^QZXMN\d{4}XZQ$/u:/^QZXMNK[A-HJ-NP-Z]XZQ$/u;
  const ids=seq.map(x=>x?.[0]);if(ids.some(x=>typeof x!=='string'||!canonical.test(x))||new Set(ids).size!==ids.length)return null;
  const rx=mode==='legacy'?/(?<![A-Za-z0-9])QZXMN {0,3}AB {0,3}\d{4,} {0,3}CDXZQ(?![A-Za-z0-9])/giu:mode==='compact'?/(?<![A-Za-z0-9])QZXMN {0,3}\d{4} {0,3}XZQ(?![A-Za-z0-9])/giu:/(?<![A-Za-z0-9])QZXMN {0,3}K {0,3}[A-HJ-NP-Z] {0,3}XZQ(?![A-Za-z0-9])/gu;
  const matches=[...raw.matchAll(rx)],unspace=s=>mode==='letter'?s.replace(/ /gu,''):s.replace(/ /gu,'').toUpperCase();
  if(matches.length!==ids.length||!matches.some(m=>m[0].includes(' '))||matches.some((m,i)=>unspace(m[0])!==ids[i]))return null;
  const remainder=raw.replace(rx,'');
  if(!/\p{Script=Han}/u.test(remainder)||leakedMarker(remainder)||/Q[\s-]*Z[\s-]*X|C[\s-]*D[\s-]*X[\s-]*Z|X[\s-]*Z[\s-]*Q|\bAB[\s-]*\d+\b/iu.test(remainder))return null;
  return raw.replace(rx,m=>unspace(m));
 }catch{return null;}
}
export function restore(raw, seq) {
  if (!raw?.trim()) throw Error('翻譯引擎沒有回傳內容。');
  const expected = new Map(seq);
  let matches = [...raw.matchAll(/QZXMNAB\d{4,}CDXZQ/giu)];
  let seen=matches.map(m=>m[0].toUpperCase());
  if (seen.length!==expected.size || new Set(seen).size!==expected.size || seen.some(m=>!expected.has(m))) {
    const alternate=exactMarkerPartWhitespace(raw,seq,'legacy');if(alternate===null)return null;
    raw=alternate;matches=[...raw.matchAll(/QZXMNAB\d{4,}CDXZQ/giu)];seen=matches.map(m=>m[0].toUpperCase());
    if(seen.length!==expected.size||new Set(seen).size!==expected.size||seen.some(m=>!expected.has(m)))return null;
  }
  const out=raw.replace(/QZXMNAB\d{4,}CDXZQ/giu,m=>expected.get(m.toUpperCase()));
  return leakedMarker(out)?null:out;
}
// Diagnostic-only classification of the already refused first response.
// This examines the exact marker transport; never restores or accepts it.
function anchorFailureSubtype(raw,protectedInput){
 if(typeof raw!=='string'||!raw.trim())return null;
 if(badRepeat(raw))return 'repeated-output';
 if(!protectedInput)return leakedMarker(raw)?'unexpected-marker':'natural-align-unmatched';
 const expected=new Set(protectedInput.seq.map(([mark])=>mark));
 const rx=/QZXMNAB\d{4,}CDXZQ/giu,matches=[...raw.matchAll(rx)].map(m=>m[0].toUpperCase());
 if(matches.some(m=>!expected.has(m)))return 'marker-foreign';
 if(new Set(matches).size!==matches.length)return 'marker-duplicate';
 if(leakedMarker(raw.replace(rx,'')))return 'marker-malformed';
 if(matches.length!==expected.size)return 'marker-missing';
 if(!/\p{Script=Han}/u.test(raw))return 'marker-no-target-script';
 return 'marker-restore-refused';
}
// A second protected encoding reduces marker length, without exposing a
// protected term to inference. It is a distinct bounded retry, not fuzzy
// repair of a damaged marker. The original full source remains the QA owner.
// A completely delimited legacy marker with ONLY lost zero padding is
// evidence of one transport failure, not permission to restore its output.
// A strictly ordered subset of known identities with lost padding is
// also evidence for the encoding choice, never for recovery of the damaged
// answer. The next single retry must reproduce EVERY exact new marker.
function legacyPaddingDamage(raw,protectedInput){
 if(typeof raw!=='string'||raw.length>2200||!protectedInput?.seq.length||protectedInput.seq.length>24)return false;
 const marks=[...raw.matchAll(/(?<![A-Za-z0-9])QZXMNAB(\d{1,4})CDXZQ(?![A-Za-z0-9])/gu)];
 if(!marks.length||marks.length>protectedInput.seq.length||!marks.some(m=>m[1].length<4))return false;
 const expected=protectedInput.seq.map(([marker])=>marker.slice(7,11));
 let prior=-1;
 for(const m of marks){
  const at=expected.indexOf(m[1].padStart(4,'0'));
  if(at<0||at<=prior)return false;prior=at;
 }
 const remainder=raw.replace(/(?<![A-Za-z0-9])QZXMNAB\d{1,4}CDXZQ(?![A-Za-z0-9])/gu,'');
 return !leakedMarker(remainder)&&!/(?:Q[ -]?Z[ -]?X|CD[ -]?XZ|XZQ)/iu.test(remainder);
}
// Closed, compositional timed instruction recovery. We cannot infer the
// object or condition from a bag of words; both must have their own exact
// source span. No compound action, pronoun or extra unprotected modifier.
const timedRecoveryActions={use:'使用|採用',inspect:'檢查|檢視|查看|檢驗',check:'檢查|確認',clean:'清潔|清洗',wipe:'擦拭',rinse:'沖洗',remove:'移除|取下|拆除',install:'安裝|裝設',replace:'更換|替換'};
function timedRecoveryContract(source,spans){
 const match=source.match(/^(Do not )?(Use|Inspect|Check|Clean|Wipe|Rinse|Remove|Install|Replace) (.+?) (before|after) (\d+(?:[.]\d+)?[ \t]*(?:ms|s|min|h))[.]$/iu);
 if(!match||spans.length!==2)return null;
 const [,negative,action,object,timing,quantity]=match;
 const a=spans[0],b=spans[1],objectStart=source.indexOf(object,match[1]?.length??0);
 if(a.start<objectStart||a.end>objectStart+object.length||b.old!==quantity||
    !/^(?:(?:the|an?|this) )?X(?: cloth| wiper)?$/iu.test(object.slice(0,a.start-objectStart)+'X'+object.slice(a.end-objectStart)))return null;
 // A residual classifier is only redundant for an already translated cloth.
 if(/(?: cloth| wiper)$/iu.test(object)&&a.end<objectStart+object.length&&!/(?:布|擦拭巾)/u.test(a.value))return null;
 return {negative:!!negative,action:action.toLowerCase(),timing:timing.toLowerCase(),object:a.value,quantity:b.value};
}
function acceptsTimedRecovery(contract,target){
 if(!contract)return false;
 const objectMatches=[...target.matchAll(new RegExp(literal(contract.object),'gu'))],quantityMatches=[...target.matchAll(new RegExp(literal(contract.quantity),'gu'))];
 if(objectMatches.length!==1||quantityMatches.length!==1)return false;
 const action=timedRecoveryActions[contract.action];
 const other=Object.entries(timedRecoveryActions).filter(([key])=>key!==contract.action).flatMap(([,value])=>value.split('|')).filter(x=>!action.split('|').includes(x));
 const body=target.replace(contract.object,'物').replace(contract.quantity,'時量');
 const before=/時量\s*(?:之前|以前|前)/u,after=/時量\s*(?:之後|以後|後)/u;
 if(!(contract.timing==='before'?before:after).test(body)||(contract.timing==='before'?after:before).test(body))return false;
 if(other.some(x=>body.includes(x))||[...body.matchAll(new RegExp('(?:'+action+')','gu'))].length!==1)return false;
 const negativeAction=new RegExp('(?:不得|不可|禁止|請勿|切勿|不要|勿|不能|不應|不須|不需|無需|無須)\\s*(?:再|進行)?\\s*(?:'+action+')','u');
 if(contract.negative){
  // Express prohibition under the same time condition rather than a
  // detached negation that might govern a different instruction.
  const timing=contract.timing==='before'?'(?:之前|以前|前)':'(?:之後|以後|後)';
  const prefix='(?:不得|不可|禁止|請勿|切勿|不要|勿)';
  const attached=new RegExp('時量\\s*'+timing+'[，,、：:\\s]*'+prefix+'\\s*(?:'+action+')','u');
  const trailing=new RegExp(prefix+'\\s*(?:'+action+')[\\s]*物[\\s]*[（(]在\\s*時量\\s*'+timing+'[）)]','u');
  if(!attached.test(body)&&!trailing.test(body))return false;
 }else if(negativeAction.test(body)||/(?:不得|不可|禁止|請勿|切勿|不要|不必|無須|無需)/u.test(body))return false;
 return !/(?:除非|如果|若|直到|同時|或|反向|向左|向右)/u.test(body);
}
function compactProtectedSentence(source,protectedInput,paddingDamage=false){
  if(source.length>550||!/^[A-Z]/u.test(source.trim())||!/[.!?]$/u.test(source.trim())||
     !protectedInput?.seq.length||protectedInput.seq.length>24)return null;
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ';
  const seq=protectedInput.seq.map(([mark,value],i)=>[paddingDamage?'QZXMNK'+alphabet[i]+'XZQ':'QZXMN'+String(i).padStart(4,'0')+'XZQ',value]);
  let text=protectedInput.text;
  protectedInput.seq.forEach(([mark],i)=>{text=text.replace(mark,seq[i][0]);});
  return {text,seq,...(paddingDamage?{letter:true}:{})};
}
function restoreCompactSentence(raw,compact){
  const {text,seq}=compact;
  const rx=compact.letter?/\bQZXMNK[A-HJ-NP-Z]XZQ\b/gu:/(?<![A-Za-z0-9])QZXMN\d{4}XZQ(?![A-Za-z0-9])/giu;
  if(typeof raw!=='string'||!raw.trim()||raw.length>2200||badRepeat(raw)||!/[\p{Script=Han}]/u.test(raw))return null;
  let marks=[...raw.matchAll(rx)];
  // A retry is accepted only when each exact anchor occurs once, in its
  // original order. Never recover by guessing a missing or malformed ID.
  if(marks.length!==seq.length||marks.some((m,i)=>(compact.letter?m[0]:m[0].toUpperCase())!==seq[i][0])){
    const alternate=exactMarkerPartWhitespace(raw,seq,compact.letter?'letter':'compact');if(alternate===null)return null;
    raw=alternate;marks=[...raw.matchAll(rx)];
    if(marks.length!==seq.length||marks.some((m,i)=>(compact.letter?m[0]:m[0].toUpperCase())!==seq[i][0]))return null;
  }
  const remainder=raw.replace(rx,'');
  if(leakedMarker(remainder)||/XZQ/iu.test(remainder)||!/[\p{Script=Han}]/u.test(remainder)||compact.letter&&/\p{Script=Latin}/u.test(remainder))return null;
  // All residual Latin letters must belong to an exact, still-unprotected
  // source literal. Use only established printed roles and exact marked
  // trademarks, never arbitrary glossary/English word presence. In mixed
  // prose AS/IT and ordinal suffixes are not independently safe literals.
  const sourceRest=text.replace(compact.letter?/QZXMNK[A-HJ-NP-Z]XZQ/gu:/QZXMN\d{4}XZQ/gu,' ');
  const literalCounts=new Map();
  for(const [word] of sourceRest.matchAll(/(?<![\p{L}\d])(?:[A-Za-z][A-Za-z\d._/-]*[®™℠]|[A-Za-z][A-Za-z\d_-]*)(?![\p{L}\d])/gu)){
    const role=printedSafeLabelRole(word);
    if(/[®™℠]$/u.test(word)||approvedBrandTerm(word)===word||word==='Chamber'||
       role==='known-abbreviation'&&!/^(?:AS|IT|ST|ND|RD|TH)$/u.test(word))
      literalCounts.set(word,(literalCounts.get(word)??0)+1);
  }
  let residual=remainder;
  for(const [word,count] of [...literalCounts].sort((a,b)=>b[0].length-a[0].length)){
    const matches=[...residual.matchAll(new RegExp('(?<![\\p{Script=Latin}\\d])'+literal(word)+'(?![\\p{Script=Latin}\\d])','gu'))];
    if(matches.length>count)return null;
    residual=residual.replace(new RegExp('(?<![\\p{Script=Latin}\\d])'+literal(word)+'(?![\\p{Script=Latin}\\d])','gu'),' ');
  }
  if(/\p{Script=Latin}/u.test(residual))return null;
  return raw.replace(rx,(_,offset)=>seq[marks.findIndex(m=>m.index===offset)][1]).trim();
}
// Existing closed figure syntax identifies a printed address independently
// of the surrounding prose. A terminal failed body can get ONE distinct
// complete-source retry with that address protected at its original edge.
// This is not a deterministic reading, memory admission, or partial gap fix.
const figureRetryIssues=new Set(['draft-empty','draft-source-echo','draft-no-target-script','protected-anchor-unmatched','english-clause-left','changed-trademark','missing-condition','number-mismatch','number-unit-binding','printed-numeric-order-screen','printed-measurement-changed']);
async function retryFigureProtectedWhole({source,bodySource,address,leading,body,terms,call,fromPage,budget,knownRetry,caution}){
 if(budget.used||body?.untranslated!==true||body.review!==true||body.verifiedProcedure||body.privateReviewedSlot||body.sourceConflict||!figureRetryIssues.has(body.issue)||
    source.length>550||bodySource.length<3||!/[A-Za-z]/u.test(bodySource)||/\bfig(?:ure)?s?\.?\s+\d/iu.test(bodySource)||
    !/^[^\p{Script=Han}]*$/u.test(bodySource)||guardDomainSenseDraft(source,{text:source,review:true}).issue==='printed-equipment-model-identity')return null;
 let protectedBody;
 try{protectedBody=protect(bodySource,terms);}catch{return null;}
 if(protectedBody.seq.length>=24)return null;
 const addressIndex=leading?0:protectedBody.seq.length,mark=i=>'QZXMN'+String(i).padStart(4,'0')+'XZQ';
 let text=protectedBody.text;
 const bodySeq=protectedBody.seq.map(([old,value],i)=>{const key=mark(i+(leading?1:0));text=text.replace(old,key);return [key,value];});
 const anchor=[mark(addressIndex),address],seq=leading?[anchor,...bodySeq]:[...bodySeq,anchor];
 text=leading?anchor[0]+' '+text:text+' '+anchor[0];
 const compact={text,seq};
 budget.used=true;
 let knownFailure=false;
 try{knownFailure=(await knownRetry?.(text))===true;}catch{}
 if(knownFailure)return null;
 let raw;try{raw=await call(text);}catch(e){if(e?.name==='AbortError')throw e;return null;}
 if(typeof raw!=='string')return null;
 const edge=raw.trim().toUpperCase(),addressKey=anchor[0];
 if(leading?!edge.startsWith(addressKey):!edge.endsWith(addressKey))return null;
 const restored=restoreCompactSentence(raw,compact);
 if(restored===null||(leading?!restored.startsWith(address):!restored.endsWith(address)))return null;
 const prose=(leading?restored.slice(address.length):restored.slice(0,-address.length)).trim();
 if(!/\p{Script=Han}/u.test(prose))return null;
 const target=leading?address+prose:prose.replace(/[。.]$/u,'')+address;
 // Preserve even marked identifiers outside the glossary; exact spelling,
 // mark, occurrence count and order, as well as existing numeric/domain QA.
 const trademarks=text=>Array.from(text.matchAll(/(?<![A-Za-z0-9-])[A-Za-z][A-Za-z0-9-]{1,}[®™℠](?![A-Za-z0-9-])/gu),m=>m[0]);
 // This retry remains a review draft; a missing printed condition
 // cannot pass merely because the figure number and trademark survived.
 const conditions=[
  [/\bbefore\b/iu,/(?:之前|以前|前)/u],[/\bafter\b/iu,/(?:之後|以後|後)/u],
  [/\buntil\b/iu,/(?:直到|直至|為止|待|等到)/u],[/\bunless\b/iu,/除非/u],
  [/\bprovided that\b/iu,/(?:前提|條件|須在|必須)/u],
  [/\b(?:when|while)\b/iu,/(?:當|之時|時|期間|同時)/u],
  [/\bif\b/iu,/(?:如果|若|假如|倘若)/u],[/\bwithout\b/iu,/(?:未|不|無|沒有)/u]
 ];
 if((/\bbefore\b/iu.test(bodySource)&&!/\bafter\b/iu.test(bodySource)&&/(?:之後|以後|之後才)/u.test(prose))||
    (/\bafter\b/iu.test(bodySource)&&!/\bbefore\b/iu.test(bodySource)&&/(?:之前|以前)/u.test(prose))||
    conditions.some(([en,zh])=>en.test(bodySource)&&!zh.test(prose))||
    JSON.stringify(trademarks(source))!==JSON.stringify(trademarks(target))||!printedNumericInvariant(source,target).exact||
    translationIssues(source,target,fromPage).length||!admitsDomainSentence(source,target))return null;
 return {text:target,caution:caution||body.caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'figure-protected-whole'};
}
export function splitLong(text, limit=550) {
  if (text.length<=limit) return [text];
  let t=text, out=[];
  while(t.length>limit) {
    const head=t.slice(0,limit+1);
    let i=Math.max(head.lastIndexOf('\n'),head.lastIndexOf('. '),head.lastIndexOf('; '));
    if(i<limit/3)i=head.lastIndexOf(' ');
    if(i<1)i=limit-1;
    out.push(t.slice(0,i+1));t=t.slice(i+1);
  }
  if(t)out.push(t);
  return out;
}
export function safeLabels(text,{maintenanceContext=false}={}) {
 const page=renderPrintedPageLabel(text);if(page&&printedNumericInvariant(text,page).exact&&!translationIssues(text,page,maintenanceContext).length)return page;
 const t=text.trim();
 const measurement=renderMeasurementField(t);
 if(measurement)return measurement;
 if(printedSafeLabelRole(text,{maintenanceContext}))return text;
 if(/^Title:\s*ASML Stepper$/iu.test(t))return '名稱：ASML 步進式曝光機（Stepper）';
 if(/^Instructions$/iu.test(t))return '操作說明';
 if(/^Date\s*\/\s*Rev\.?$/iu.test(t))return '日期／版次';
 if(/^Rev\.?\s*\/\s*Date$/iu.test(t))return '版次／日期';
 const cured=t.match(/^removing cured ([A-Z][A-Z\d-]{1,35}[®™℠](?:\s+[A-Z\d][A-Z\d-]{0,12}))\s*(?:\(continued from page\s+(\d{1,4})\))?\s*:$/iu);
 if(cured)return '去除已固化的 '+cured[1]+(cured[2]?'（接續第 '+cured[2]+' 頁）':'')+'：';
 if(/^Step\s+\d+[a-z]?\s*[:.]?$/iu.test(t))return t.replace(/^step\s*/iu,'步驟 ').replace(/[:.]?$/u,'：');
 if(/^This Document For Reference Only[.!]?$/iu.test(t))return '本文件僅供參考';
 if(/^NOTE\s*[:.]?$/iu.test(t))return '備註：';
 if(/^applied materials®?\*?\s+endura\b(?:®\*?|\*)?\s+pvd$/iu.test(t))return '應用材料（Applied Materials） Endura'+(/endura®/iu.test(t)?'®':'')+' PVD';
 const header=t.match(/^AMAT\s+ENDURA(®\*?|\*)?\s+((?:degas|preclean)\s+chamber)\s+PM\s+PROCEDURE(?:\s*\(CONT[’']?D\))?\s*:\s*$/iu);
 if(header)return '應用材料（AMAT）Endura'+(header[1]??'')+' '+(header[2].toLowerCase().startsWith('degas')?'除氣腔室':'預清洗腔室')+'（'+header[2]+'）預防保養流程'+(/\(CONT/iu.test(t)?'（續）':'')+'：';
 const hotPlate=t.match(/^Lam\s+2300\s+Exelan\s+Flex\s+(Oxide\s+Etch\s+)?Hot\s+Plate(?:\s+(PM\s+Procedure)(\s*\(Cont[’']?d\))?)?\s*(:)?$/iu);
 if(hotPlate)return 'Lam 2300 Exelan Flex '+(hotPlate[1]?'氧化物蝕刻':'')+'加熱盤（Hot Plate）'+(hotPlate[2]?'預防保養流程':'')+(hotPlate[3]?'（續）':'')+(hotPlate[4]?'：':'');
 if(/^Hot\s+Plate$/iu.test(t))return '加熱盤（Hot Plate）';
 if(/^Completed Hot Plate PM$/iu.test(t))return '加熱盤（Hot Plate）保養完成';
 if(/^Completed Process Chamber PM$/iu.test(t))return '製程腔室（Process Chamber）保養完成';
 if(/^Lam\s+2300\s+Exelan\s+Flex\s+Oxide\s+Etch$/iu.test(t))return 'Lam 2300 Exelan Flex 氧化物蝕刻';
 if(/^Lam\s+2300\s+Oxide\s+Etch\s+Hot\s+Plate\s+PM\s+Kit\s+PM\s+Kit\s+P\/N:$/iu.test(t))return 'Lam 2300 氧化物蝕刻加熱盤（Hot Plate）保養套件，料號：';
 if(/^Improved tool recovery$/iu.test(t))return '改善機台恢復';
 if(/^Using IPA$/iu.test(t))return '使用異丙醇（IPA）';
 const duration=t.match(/^(?:(Recovery time):\s*)?(\d+(?:\.\d+)?)(?:\s*(?:to|[-–])\s*(\d+(?:\.\d+)?))?\s+(hours?|minutes?|seconds?)\.?$/iu);
 if(duration){
   const unitName=duration[4].toLowerCase().startsWith('hour')?'小時':duration[4].toLowerCase().startsWith('minute')?'分鐘':'秒';
   return (duration[1]?'機台恢復時間：':'')+duration[2]+(duration[3]?'～'+duration[3]:'')+' '+unitName;
 }
 if(/^Recovery time\s*:\s*$/iu.test(t))return '機台恢復時間：';
 if(/^Interval\s*:\s*$/iu.test(t))return '保養週期：';
 const title=t.match(/^(AMAT)\s+(ENDURA)(®\*?|\*)?\s+(PVD)\s+(DEGAS)$/iu);
 if(title)return 'AMAT Endura'+(title[3]??'')+' PVD 除氣';
 const series=t.match(/^AMAT ENDURA(®\*?|\*)? PVD DEGAS CHAMBER\s+([1-9]\d*)(?:st|nd|rd|th)\s+GENERATION HEATER$/iu);
 if(series)return '應用材料（AMAT）Endura'+(series[1]??'')+' PVD 除氣腔室第 '+series[2]+' 代加熱器';
 if(/^Vacuum Chamber Process Residue:?$/iu.test(t))return '真空腔室製程殘留物：';
 const procedure=t.match(/^(Old|New) Procedure:?$/iu);
 if(procedure)return (procedure[1].toLowerCase()==='old'?'舊版流程':'新版流程')+'：';
 if(/^AMAT\s+DEGAS$/iu.test(t))return 'AMAT 除氣';
 const pm=t.match(/^Chamber\s+(before|after)\s+PM$/iu);
 if(pm)return '保養'+(pm[1].toLowerCase()==='before'?'前':'後')+'的腔室';
 if(/^Vacuum\s+Chamber\s+PM\s+Technique$/iu.test(t))return '真空腔室保養方法';
 if(/^Generation Heater$/iu.test(t))return '代加熱器';
 const gen=t.match(/^Chamber\s+([1-9]\d*)(?:st|nd|rd|th)\s+Generation Heater$/iu);
 if(gen)return '腔室第 '+gen[1]+' 代加熱器';
 if(/^Process(?:-| )Induced Residue:?$/iu.test(t))return '製程殘留物（Process-Induced Residue）';
 if(/^to effectively pm the applied materials®?\*? endura®? pvd degas chamber 3rd generation heater in a timely manner while improving tool recovery and extending the mean time between cleans \(mtbc\)$/iu.test(t))return '迅速完成應用材料（Applied Materials）Endura® PVD 除氣腔室第 3 代加熱器的保養，改善機台恢復狀況，並延長平均清潔間隔（MTBC）。';
 const assembly=t.match(/^Degas Chamber Heater Assembly\s*[–—-]\s*([1-9]\d*)(?:st|nd|rd|th)\s+Generation$/iu);
 if(assembly)return '除氣腔室第 '+assembly[1]+' 代加熱器總成';
 if(/^Objective\s*:?$/iu.test(t))return '目的：';
 if(/^Vacuum Chamber Components:?$/iu.test(t))return '真空腔室零組件（Vacuum Chamber Components）'+(t.endsWith(':')?'：':'');
 if(/^Vacuum Chamber Process Residue:\s*PROCESS INDUCED RESIDUE\s*Vacuum Chamber Components:?$/iu.test(t))return '真空腔室製程殘留物：製程殘留物。真空腔室零組件（Vacuum Chamber Components）：';

 return null;
}
export function badRepeat(t) {
 const z=t.replace(/[\s·・，、。:：/]/gu,'');
 return /([\p{L}])\1{4,}/u.test(z)||/(.{2,16})\1{3,}/u.test(z);
}
// A local translation is a reading aid. Keep recognized high-risk instructions in the
// original format unchanged, including when opening a snapshot authored by an older version.
export function preserveInstruction(source){
  return !!renderRobotAxisHomeClearance(source)||!!visualInspectionWipeOrder(source)||!!renderControlSettings(source)||!!readProcedureZh(source)||!!readScanStepHeightContract(source)||isCassetteFeedLimitStatement(source)||/\b(?:do\s+not|must|shall|never|warning|caution|danger|lockout|interlock|unless|only\s+if|torque|stop\s+work|emergency|disconnect|energize|de-energize|ventilate|power\s+off)\b/iu.test(source)
    || /^(?:(?:step\s+)?\d+[a-z]?[.():\s]+)?(?:remove|install|load|unload|attach|adjust|tighten|loosen|run|clean|scrub|rinse|wipe|release|purge|verify|confirm|apply|press|click|select|turn\s+off|turn\s+on)\b/iu.test(source.trim());
}
// Translate the English operation while the model can still see every term.
function alignWholeSentence(raw,spans){
 if(!raw?.trim()||badRepeat(raw)||leakedMarker(raw)||!/[\p{Script=Han}]/u.test(raw))return null;
 const edits=[],used=[];
 for(const token of spans){
  const gloss=token.value===token.old?null:token.value.split(/[（(]/u)[0].trim();
  const alternatives=gloss?[token.value,gloss,token.old]:[token.old];
  let found=null;
  for(const alternative of alternatives){
   const english=/^[A-Za-z0-9]/u.test(alternative);
   const pattern=(english?'(?<![A-Za-z0-9])':'')+literal(alternative)+(english?'(?![A-Za-z0-9])':'');
   for(const m of raw.matchAll(new RegExp(pattern,'giu'))){
    const end=m.index+m[0].length;
    if(used.some(([l,r])=>m.index<r&&end>l))continue;
    found={start:m.index,end,value:token.value};
    break;
   }
   if(found)break;
  }
  if(!found)return null;
  used.push([found.start,found.end]);edits.push(found);
 }
 return edits.sort((a,b)=>b.start-a.start).reduce((out,e)=>out.slice(0,e.start)+e.value+out.slice(e.end),raw).trim();
}
// External public reference remains a draft. Reuse the same exact local
// glossary alignment as the offline current-source path, without inference;
// printed literals, meaning screens and any residual English remain held.
export function screenPublicReferenceReading(source,raw,terms,{fromPage=true}={}){
 try{
  if(typeof source!=='string'||typeof raw!=='string'||!terms||!printedNumericInvariant(source,raw).exact)return null;
  const spans=tokens(source,terms),fixed=alignWholeSentence(raw,spans);
  if(fixed===null||translationIssues(source,fixed,fromPage).length||!printedNumericInvariant(source,fixed).exact||
   !admitsDomainSentence(source,fixed)||!conditionScreen(source,fixed)||!exactBrandOrder(source,fixed))return null;
  let rest=fixed;
  for(const value of new Set(spans.map(s=>s.value)))rest=rest.replaceAll(value,' ');
  return /\p{Script=Latin}/u.test(rest)||!/\p{Script=Han}/u.test(fixed)?null:fixed;
 }catch{return null;}
}
// A complete natural descriptive response may place a short glossary noun
// after its longer compound. The ordinary aligner chooses the first short
// occurrence and can consume part of the longer one before failing. Only
// after that refusal, recover an exact disjoint assignment: the contained
// occurrence must belong to a unique longer original noun AND its exact
// glossary compound. Limit this recovery to an exact, complete positive
// display-location relation. A different sentence role, additional noun
// modifiers or modal cannot be inferred from a substring match.
function alignNestedDescriptiveGlossary(source,raw,spans){
 try{
  if(typeof source!=='string'||typeof raw!=='string'||source.length>360||raw.length>1600||!/^\s*(?:the|an?|this|that|these|those)\s+/iu.test(source)||
     !/^[\p{Script=Han}\p{P}\s]+$/u.test(raw)||!/[。.!?]$/u.test(raw.trim())||badRepeat(raw)||leakedMarker(raw)||
     spans.length!==2)return null;
  const [first,second]=spans;
  if(first.end>second.start||!Number.isSafeInteger(first.start)||!Number.isSafeInteger(first.end)||!Number.isSafeInteger(second.start)||!Number.isSafeInteger(second.end))return null;
  const sourceRole=source.slice(0,first.start)+'A'+source.slice(first.end,second.start)+'B'+source.slice(second.end);
  if(!/^(?:the|an?|this|that) A is displayed beside (?:the|an?|this|that) B[.]$/iu.test(sourceRole))return null;
  const entries=spans.map((token,i)=>{
   const old=token.old,gloss=token.value?.split('（',1)[0];
   if(typeof old!=='string'||!/^([A-Za-z]+)(?: [A-Za-z]+)*$/u.test(old)||
      typeof gloss!=='string'||!/^\p{Script=Han}{2,}$/u.test(gloss)||
      (token.value!==gloss&&token.value!==gloss+'（'+old+'）')||source.slice(token.start,token.end)!==old||
      !/\b(?:the|an?|this|that|these|those)\s+$/iu.test(source.slice(0,token.start)))return null;
   return {old:old.toLowerCase(),gloss,value:token.value,role:i===0?'A':'B'};
  });
  if(entries.some(t=>!t)||new Set(entries.map(t=>t.old)).size!==entries.length||new Set(entries.map(t=>t.gloss)).size!==entries.length)return null;
  const selected=[];let contained=false;
  for(const entry of entries.sort((a,b)=>b.gloss.length-a.gloss.length)){
   const candidates=[];let nestedCopies=0;
   for(let at=raw.indexOf(entry.gloss);at>=0;at=raw.indexOf(entry.gloss,at+1)){
    const end=at+entry.gloss.length,overlap=selected.filter(q=>at<q.end&&end>q.start);
    if(overlap.length){
     const q=overlap[0];
     if(overlap.length!==1||at<q.start||end>q.end||entry.gloss.length>=q.gloss.length||
        !(' '+q.old+' ').includes(' '+entry.old+' ')||q.gloss.split(entry.gloss).length!==2||++nestedCopies!==1)return null;
     contained=true;
    }else candidates.push({start:at,end});
   }
   if(candidates.length!==1)return null;
   selected.push({...entry,...candidates[0]});
  }
  if(!contained||selected.length!==entries.length)return null;
  selected.sort((a,b)=>b.start-a.start);
  // Every target character outside the exact allocated nouns must belong
  // to the independently paired relation. In particular no inferred
  // standalone noun boundary, omitted word, qualifier or modal survives.
  const targetRole=selected.reduce((out,e)=>out.slice(0,e.start)+e.role+out.slice(e.end),raw).trim();
  if(!/^(?:B旁(?:邊)?顯示(?:著)?A|A顯示(?:於|在)B旁(?:邊)?)[。.]$/u.test(targetRole))return null;
  // Keep every non-anchor character and exact occurrence intact. This is
  // not a source rewrite, translation completion or permission to learn.
  return selected.reduce((out,e)=>out.slice(0,e.start)+e.value+out.slice(e.end),raw).trim();
 }catch{return null;}
}
function catalogIdentity(source,terms){
 const s=source.trim();
 if(terms.has(s.toLowerCase()))return formatTerm(s,terms);
 const refs=s.match(/^(.+?)\s+([A-Z]{1,10}(?:[./_-][A-Z]{1,10})*[-_/][A-Z0-9]*\d[A-Z0-9]*(?:[-_/][A-Z0-9]+){0,5})$/u);
 if(!refs||!terms.has(refs[1].toLowerCase()))return null;
 return formatTerm(refs[1],terms)+' '+refs[2];
}
// Recognize the small, closed set of navigation labels separately from
// instructions or prose. Section IDs and printed page numbers are structural.
const navigationTerms=new Map(Object.entries({
 'scope':'適用範圍','table of contents':'目錄','reference documents':'參考文件',
 'referenced within this document':'本文引用文件','external documents':'外部文件',
 'equipment and/or materials':'設備及／或材料','safety':'安全事項','setup procedures':'設定程序',
 'start program':'啟動程式','set up a scan recipe':'設定掃描配方','load the sample':'裝載樣品',
 'move the sample':'移動樣品','start the scan':'開始掃描','view scan results':'檢視掃描結果',
 'exporting data':'匯出資料','shutdown':'關機','figures':'圖例','tables':'表格',
 'revision history':'修訂紀錄','sample loading':'樣品裝載','xy window':'XY 視窗',
 'xy toolbar':'XY 工具列','analysis window':'分析視窗','recipe editor':'配方編輯器',
 'scan window':'掃描視窗',
}));
// Bind the printed menu sequence to its full same-page condition and reason.
function readFirstUserFullCycle(source,nativePageLines){
  if(!Array.isArray(nativePageLines)||typeof source!=='string')return null;
  const {first,reason,menu,commands}=firstUserCycleRoles;
  const clean=s=>typeof s==='string'?s.trim():'';
  const target=clean(source);
  if(!first.test(target)&&![reason,menu,commands].includes(target))return null;
  const page=nativePageLines.map(clean);
  if(page.filter(s=>first.test(s)).length!==1||[reason,menu,commands].some(role=>page.filter(s=>s===role).length!==1))return null;
  const start=page.findIndex(s=>first.test(s));
  if(page[start+1]!==reason||page[start+2]!==menu||page[start+3]!==commands)return null;
  // The four adjoining roles are necessary, not sufficient. A second
  // control or a permission/ordering condition in the immediately adjacent
  // two units on either side must remain in ordinary contextual translation.
  // Do not infer safety from the absence of a particular verb such as "select".
  const adjacent=[...page.slice(Math.max(0,start-2),start),...page.slice(start+4,start+6)];
  const extraControl=/\b(?:start(?:[- ]?up)?|re[- ]?start|reboot|shut[- ]?down)\b/iu;
  const extraCondition=/\b(?:approv(?:al|ed)|permissions?|authori[sz](?:ation|ed)|sign[- ]?off|unless|only if|only after|(?:wait|not) until|before proceeding|(?:do|must|should) not proceed)\b/iu;
  if(adjacent.some(s=>extraControl.test(s)||extraCondition.test(s)))return null;
  const sameFullCycle=/\b(?:first[- ]user|first person to use the tool|(?:same|this) (?:same )?full (?:start[- ]?up and shut[- ]?down |shut[- ]?down and start[- ]?up )?cycle|full shut[- ]?down(?:,? and(?: then)?) full start[- ]?up|full start[- ]?up(?:,? and(?: then)?) full shut[- ]?down)\b/iu;
  const restriction=/\b(?:do not|must not|should not|never|avoid|only|prohibit(?:ed)?|forbidden)\b/iu;
  // A definite reference to this full cycle already names the anchored
  // operation; a standalone first-user mention still needs its own control.
  const definiteFullCycle=/\b(?:this(?: same)?|the same) full (?:(?:start[- ]?up and shut[- ]?down|shut[- ]?down and start[- ]?up) )?cycle\b/iu;
  if(page.some((s,i)=>(i<start-2||i>start+5)
     &&(definiteFullCycle.test(s)||sameFullCycle.test(s)&&extraControl.test(s))
     &&(extraCondition.test(s)||restriction.test(s))))return null;
  return [
    first.exec(page[start])[1]+' 第一位使用機台的人應先完整關機，再完整啟動，',
    '以清除系統中的錯誤。',
    menu+'（啟停）',
    '選擇「3-Shut-Down (Full)」並按「Start」，再選擇「2-Start-Up (Full)」並按「Start」。',
  ][page.indexOf(target)-start]??null;
}
export function readNavigation(source){
 const t=source.trim();
 // Translate the documented UI labels without authorizing a new action,
 // substituting a menu ID, or combining separate shutdown/startup commands.
 const testManager=t.match(/^(\d{1,2}(?:\.\d{1,2}){2,4}) from the main menu,? select (6\s*-\s*Test Manager)[.]?$/iu);
 if(testManager)return testManager[1]+' 從主選單選擇「'+testManager[2]+'」。';
 const temperature=t.match(/^(\d{1,2}(?:\.\d{1,2}){2,4}) from this screen select (8\s*-\s*Contamination and Temperature Control)[.]?$/iu);
 if(temperature)return temperature[1]+' 在這個畫面選擇「'+temperature[2]+'」。';
 const monitor=t.match(/^(\d{1,2}(?:\.\d{1,2}){2,4}) select (4\s*-\s*Monitor All Sensor Values)[.]?$/iu);
 if(monitor)return monitor[1]+' 選擇「'+monitor[2]+'」。';
 const batch=t.match(/^(\d{1,2}(?:\.\d{1,2}){2,4}) from the main menu,? select (2\s*[-–]\s*Batch Control) and (1\s*[-–]\s*Define Batch)[.]?$/iu);
 if(batch)return batch[1]+' 從主選單先選「'+batch[2]+'」，再選「'+batch[3]+'」。';
 const leave=t.match(/^(\d{1,2}(?:\.\d{1,2}){2,4}) select (Exit) ([1-9]\d?) times to return to the (Test Manager) menu[.]?$/iu);
 if(leave)return leave[1]+' 選擇「'+leave[2]+'」'+leave[3]+' 次，回到「'+leave[4]+'」選單。';
 const configuration=t.match(/^machine configuration\s*[-–]\s*(Machine Type) should be:\s*(\/[1-9]\d{2}\s*[-–]\s*\d{2}-Lens)[.]?$/iu);
 if(configuration)return '機台設定：機型欄位（'+configuration[1]+'）應為「'+configuration[2]+'」。';
 const shifted=t.match(/^(Shifted Measurement Scans)\s*[-–]\s*for all (Layers) other than (Zero), click the (Shifted Measurement Scans) box, then click (Apply)[.]?$/iu);
 if(shifted&&shifted[1]===shifted[4])return '偏移量測掃描（'+shifted[1]+'）：除了 '+shifted[3]+' 以外，所有 '+shifted[2].replace(/s$/u,'')+' 都勾選「'+shifted[4]+'」，再按「'+shifted[5]+'」。';
 const citedAsml=t.match(/^section (\d+(?:\.\d+){1,4}) of the (ASML PASS 5500 Job Creation Manual)[.]?$/iu);
 if(citedAsml)return '請參閱《'+citedAsml[2]+'》第 '+citedAsml[1]+' 節。';
 const profilerUse=t.match(/^this SOP is intended for general purpose use of the (KLA P-7) Contact Profiler[.]?$/iu);
 if(profilerUse)return '本 SOP 適用於 '+profilerUse[1]+' 接觸式輪廓儀的一般操作。';
 const xScan=t.match(/^([a-z][.]\s+)?(X Scan Size): Total length of the scan, up to (\d{1,3}(?:\.\d{1,3})?\s+mm)[.]?$/iu);
 if(xScan)return (xScan[1]??'')+xScan[2]+'（X 軸掃描長度）：整段掃描的長度，最長 '+xScan[3]+'。';
 // All members of an explicitly printed resolution list must parse, so
 // the source units and the three pairings survive together.
 const readSpec=/\bo\s+(\d{1,4}(?:\.\d{1,4})?\s+[μµ]m) above\/below contact point (\d{1,4}(?:\.\d{1,6})?\s+Å) resolution/gu;
 const specifications=[...t.matchAll(readSpec)];
 if(specifications.length>=2&&specifications.length<=4&&specifications.map(m=>m[0]).join(' ')===t)
  return specifications.map(x=>'o 接觸點上方／下方 '+x[1]+'，解析度 '+x[2]).join('；')+'。';
 const loadlock=t.match(/^general description\s*[-–]\s*the (P5000) is a load locked system with ([1-9]\d?) process chambers[.]?$/iu);
 if(loadlock)return '設備概述：'+loadlock[1]+' 採用 Load Lock，配有 '+loadlock[2]+' 個製程 Chamber。';
 const item=t.match(/^(\d{1,2}(?:\.\d{1,2}){1,4})\s+(None|Wafer\s*\/\s*Sample|(?:KLA[- ]?)?Tencor Profilometer)$/iu);
 if(item){
  const name=item[2];
  const text=/^none$/iu.test(name)?'無':/^wafer/iu.test(name)?'晶圓／樣品':name.replace(/\s+Profilometer$/iu,' 輪廓儀（Profilometer）');
  return item[1]+' '+text;
 }
 const readout=t.match(/^\d+(?:\.\d+)?\s*(?:nm|µm|μm|um|mm)\s*\/\s*\d+(?:\.\d+)?\s*(?:Å|A|nm|µm|μm|um|mm)$/u);
 if(readout)return t;
 const labels={'Stylus Force':'探針力（Stylus Force）','Contact Speed':'接觸速度（Contact Speed）',Position:'位置（Position）'};
 const stylusXY=t.match(/^stylus\s+xy\s+position$/iu);
 if(stylusXY)return '觸針的 XY 位置（'+t+'）';
 if(Object.hasOwn(labels,t))return labels[t];
 const opticalTitle=t.match(/^((?:Karl\s+Suss|Suss(?:\s+MicroTec)?)\s+[A-Z]{1,4}-?\d{1,4}[A-Z]?)\s+(Mask Aligner)$/iu);
 if(opticalTitle)return opticalTitle[1]+' 光罩對位機（'+opticalTitle[2]+'）';
 const heading=t.match(/^((?:KLA[- ]Tencor|Tencor|SUSS|Oxford Instruments|Oxford|ASML)(?:\s+[A-Z]+[-]?\d{1,4})?)\s+(profilometer|mask aligner|etcher|wafer prober|spin coater)\s+(SOP|operating procedures?)$/iu);
 if(heading){
   const types={'profilometer':'輪廓儀','mask aligner':'光罩對位機','etcher':'蝕刻機','wafer prober':'晶圓探針測試機','spin coater':'旋轉塗布機'};
   return heading[1]+' '+types[heading[2].toLowerCase()]+'操作規程（'+heading[2]+' '+heading[3]+'）';
 }
 const revision=t.match(/^revision\s+([A-Z]?\d{1,4}-[A-Z0-9.-]{2,30})$/iu);
 if(revision)return '版本 '+revision[1];
 const contents=t.match(/^(.+?)\s*(?:[.·‧]\s*){5,}(\d{1,4})$/u);
 const title=contents?contents[1].trim():t;
 const numbered=title.match(/^(\d{1,2}(?:\.\d{1,2}){0,3}\.?\s+)(.+)$/u);
 const figure=title.match(/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*[,.:：]\s*(.+?)[.]?$/iu);
 const key=(numbered?.[2]??figure?.[2]??title).toLowerCase();
 const structural=/^(?:scope|table of contents|reference documents|equipment and\/or materials|safety|setup procedures|figures|tables|revision history)$/u;
 if(!contents&&!figure&&!(numbered&&structural.test(key)))return null;
 const label=navigationTerms.get(key);
 if(!label)return null;
 const prefix=numbered?.[1]??(figure?'圖 '+figure[1]+'：':'');
 return prefix+label+(contents?' ······ '+contents[2]:'');
}
function independentSentences(source){
 if(source.length>520||typeof Intl.Segmenter!=='function'||/[()（）]/u.test(source)
    ||/\b(?:Fig|Figs|No|e\.g|i\.e|vs)\./iu.test(source))return [];
 const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(source),x=>x.segment.trim());
 if(sentences.length<2||sentences.length>3)return [];
 return sentences.every((x,i)=>/^[A-Z]/u.test(x)&&/[.!?]$/u.test(x)
    &&(x.match(/[A-Za-z]+/gu)??[]).length>=3
    &&(!i||!(/\b(?:it|they|them|this|that|these|those|above|below|former|latter|same|then|otherwise|instead|continue|repeat)\b/iu.test(x)
             ||/^(?:after|before|until|unless|if|while|when|and|or|but|only)\b/iu.test(x))))?sentences:[];
}
// Retry an all-caps English sentence with ordinary words in sentence case,
// while leaving acronyms, marked items, catalog tokens and numbers unchanged.
const ordinaryUpper=/^(?:AFTER|ADJUSTMENT|ALLOW|AND|ARE|BEFORE|CLEAN|CLEANED|CLEANING|CLOSE|CONDITION|CONTINUE|COVER|CURRENT|DO|DUE|ENSURE|FIRST|FOR|FROM|GUARD|HAS|HAVE|IN|INSPECT|INSTALL|IS|LONGER|MAY|MORE|MUST|NEVER|NOT|OF|ON|ONLY|OPEN|PLACE|PRODUCTS|REMOVE|REPEAT|REQUIRE|RINSE|SECONDS|MINUTES|HOURS|SHOULD|TAKE|THE|THEN|TO|UNLESS|UNTIL|USE|WASH|WATER|WHEN|WHILE|WIPE|WITH|WITHOUT)$/u;
// Exact equipment names are not evidence that the surrounding prose was
// translated. Reject an unchanged whole non-model English clause outside
// ordinary bilingual glossary parentheses (not isolated technical names).
function modelProseEcho(source,target,models,spans){
 let plain=target;
 const consumed=models.slice();
 const take=value=>{
  const at=plain.indexOf(value);if(at<0)return false;
  plain=plain.slice(0,at)+' '+plain.slice(at+value.length);return true;
 };
 // The actual restored model descriptor is a source-linked span, not an
 // arbitrary parenthetical translation. Remove it once, in exact bytes.
 for(const m of models)if(!take(m.value))take(m.old);
 for(const t of spans){
  if(models.some(m=>m.start<t.end&&m.end>t.start))continue;
  // A genuine restored bilingual token or exact source-linked Chinese-only
  // glossary atom occupies its original source span. Removing that span
  // from the comparison cannot allow model-name surroundings to remain
  // English. The Chinese-only path requires one exact target occurrence;
  // arbitrary parenthetical text, identifiers and guessed spans stay in.
  const bilingual=/\p{Script=Han}/u.test(t.value)&&(t.value.endsWith('（'+t.old+'）')||t.value.endsWith('('+t.old+')'));
  const chineseOnly=/^\p{Script=Han}+(?:[ \t]+\p{Script=Han}+)*$/u.test(t.value)&&source.slice(t.start,t.end)===t.old&&plain.indexOf(t.value)>=0&&plain.indexOf(t.value)===plain.lastIndexOf(t.value);
  if((bilingual||chineseOnly)&&take(t.value))consumed.push(t);
 }
 const remainder=consumed.sort((a,b)=>b.start-a.start).reduce((text,m)=>text.slice(0,m.start)+' '+text.slice(m.end),source).trim();
 if(printedLiteralPolicy(remainder).approved)return false;
 const words=text=>text.match(/[A-Za-z]{2,}/gu)?.map(x=>x.toLowerCase())??[];
 const expected=words(remainder);
 if(!expected.length)return false;
 const actual=words(plain);
 return actual.some((_,i)=>expected.every((word,j)=>actual[i+j]===word));
}
function retrySentenceCase(input,spans){
 if(!/^[^a-z]*[A-Z][^a-z]*$/u.test(input)||input.length>420)return null;
 let changed=0;
 const candidate=input.replace(/(?<![A-Z0-9._/-])[A-Z]{2,}(?![A-Z0-9_/®™℠-]|\.[A-Z0-9])/gu,(word,offset)=>{
  if(!ordinaryUpper.test(word)||spans.some(x=>x.start<offset+word.length&&x.end>offset))return word;
  changed++;
  return /[A-Z]/u.test(input.slice(0,offset))?word.toLowerCase():word[0]+word.slice(1).toLowerCase();
 });
 return changed>=3&&candidate!==input?candidate:null;
}
export function resolveVerifiedAbrasiveBathDraft(source,{nativePageLines=null}={}){
 const result=readVerifiedAbrasivePreparation(source,nativePageLines);
 return result?{...result,review:false,verifiedProcedure:true}:null;
}
export function resolveVerifiedWipeDraft(source,{nativePageLines=null,maintenanceContext=false}={}){
 const result=resolveWipeActionRelationship(source,nativePageLines);
 return result&&!translationIssues(source,result.text,maintenanceContext).length?
  {...result,caution:true,review:true,verifiedProcedure:true}:null;
}
// Published Foamtec LAM 9600 PTX, p.2. Fig. 1 shows the wet pad
// before deposits are removed. The same page uses DI water in step 3;
// the caption does not specify a separate liquid or new instruction.
function sourceBoundPtxCaption(source,digest,page,nativePageLines){
  if(digest!=='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f'||page!==2||
     !/^Fig\s+1:\s*ScrubPAD\s+loaded\s+with\s+deposition\s+water$/iu.test(source.trim())||
     !nativePageLines?.some(x=>/DI water dampened HT4528D-10 ScrubPAD/iu.test(x))||
     !nativePageLines.some(x=>/^Fig\s+3:\s*Unloaded ScrubPAD$/iu.test(x.trim())))return null;
  return {text:'圖 1：沾有濕沉積物的研磨墊。',caution:false,review:false,verifiedProcedure:true};
}
// Only a source-named RPS inlet/outlet caption and the same physical page's
// matching upstream wipe paragraph can use this figure wording. The added
// focus/rotation clauses belong to the inlet's printed caption alone.
function rpsWipeFigure(source,body,lines){
 if(!Array.isArray(lines))return null;
 const place=lines.indexOf(source);
 if(place<0||lines.lastIndexOf(source)!==place)return null;
 const inlet=/^Inlet wiping areas throughout Top-to-Down & Back-to-Front manner, with focus on cleaning the plasma ignition head\. Employ a rotating motion of the swab\.?$/iu.test(body);
 const outlet=/^Outlet wiping areas throughout Top-to-Down & Back-to-Front manner\.?$/iu.test(body);
 if(!inlet&&!outlet)return null;
 const draft=inlet?'由上往下、由後往前擦拭進氣口各處，重點是清潔電漿點火頭；擦拭時轉動棉棒頭。':'由上往下、由後往前擦拭出氣口各處。';
 const anchors=lines.slice(0,place).filter(x=>/^From the (?:top|bottom) of the RPS unit\.\s+/iu.test(x));
 if(!anchors.length)return null;
 const side=inlet?/^From the top of the RPS unit\./iu:/^From the bottom of the RPS unit\./iu;
 const own=anchors.filter(x=>side.test(x));
 if(!own.length)return null;
 if(anchors.length!==1)return {conflict:true,draft};
 const earlier=own[0];
 const prohibited=/\b(?:(?:do|does|did|should|must|may|can|will|shall|could|would)\s+not|cannot|don[’']t|never|without|avoid|prohibited|unless|except)\b/iu;
 const opposite=inlet?/\bRPS unit outlet\b/iu:/\bRPS unit top inlet\b/iu;
 if(prohibited.test(earlier)||opposite.test(earlier))return {conflict:true,draft};
 const wipe=inlet?/(?:^|[.;,]\s+|\band begin to\s+|\bswab to\s+)wipe throughout RPS unit top inlet\b/iu:
    /(?:^|[.;,]\s+|\band begin to\s+|\bswab to\s+)wipe throughout RPS unit outlet\b/iu;
 const directedSpin=/(?:^|[.;,]\s+)employ a rotating motion of the swab head\b/iu;
 if(!wipe.test(earlier)||inlet&&(!/\bplasma ignition head\b/iu.test(earlier)||!directedSpin.test(earlier)))return null;
 return draft;
}

import {verifiedTaiwanTechnicalLabel} from './public-taiwan-technical-evidence.mjs';
const compactRetryBudgetKey=Symbol('compactRetryBudget');
// Actual full-source local screen output: preview draft only, never a
// verified relation or a Save grant. The original output object is private.
const screenedWholeDrafts=new WeakMap();
const screenedWholeKinds=new Set(['whole-source-reading-primary','whole-source-operational-roles']);
function screenedWholeValue(draft,source){
 const own=k=>{const d=draft&&Object.getOwnPropertyDescriptor(draft,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 const clean=k=>{const d=draft&&Object.getOwnPropertyDescriptor(draft,k);return !d||Object.hasOwn(d,'value')&&(d.value===undefined||d.value===null||d.value===false);};
 const target=own('text'),kind=own('retryKind');
 return typeof source==='string'&&typeof target==='string'&&target!==source&&/\p{Script=Han}/u.test(target)&&screenedWholeKinds.has(kind)&&own('review')===true&&own('verifiedProcedure')===false&&own('untranslated')===false&&clean('issue')&&clean('sourceConflict')&&clean('caution')?{source,target,kind}:null;
}
export function readScreenedWholeDraft(raw,draft,source){
 try{const proof=screenedWholeDrafts.get(raw),a=screenedWholeValue(raw,source),b=screenedWholeValue(draft,source);return !!proof&&!!a&&!!b&&[a,b].every(q=>q.source===proof.source&&q.target===proof.target&&q.kind===proof.kind);}catch{return false;}
}
function captureClosedSafetyCallerTerms(terms){
 try{
  const ownKeys=['userKeys','conflicts'],proofs=ownKeys.map(k=>Object.getOwnPropertyDescriptor(terms,k));
  const snapshot=()=>JSON.stringify([[...Map.prototype.entries.call(terms)],...proofs.map(d=>d&&Object.hasOwn(d,'value')&&d.value instanceof Set?[...Set.prototype.values.call(d.value)]:null)]);
  const currentValue=snapshot();let live=true;
  return ()=>{try{return live=live&&ownKeys.every((k,i)=>{const a=proofs[i],b=Object.getOwnPropertyDescriptor(terms,k);return !a&&!b||!!a&&!!b&&Object.hasOwn(a,'value')&&Object.hasOwn(b,'value')&&a.value===b.value;})&&snapshot()===currentValue;}catch{return live=false;}};
 }catch{return ()=>false;}
}
export async function renderText(source,terms,call,options={}){
 const exactSafetyCaller=closedSafetyList(source)?captureClosedSafetyCallerTerms(terms):null;
 options={...options,[compactRetryBudgetKey]:options[compactRetryBudgetKey]??{used:false}};
 // Exact printed equipment identity is not a translated sentence or an
 // automatically reusable relation, even if a historical draft says otherwise.
 if(printedSafeLabelRole(source)==='known-equipment-model'||verifiedInstitutionHeaderLiteral(source,options)||verifiedPublicFilenameFooterLiteral(source,options)||verifiedNativeChamberSuffixLiteral(source,options))return {text:source,caution:false,review:false};
 const reviewed=publicTechnicalPhraseForSource(options.publicTechnicalToken,source,options,terms);
 if(reviewed)return guardDomainSenseDraft(source,{text:reviewed.text,caution:preserveInstruction(source),review:true,verifiedProcedure:false,sourceOnlyCandidate:true});
 const catalogueLabel=readScopedVerifiedCatalogueLabel(source,terms);
 if(catalogueLabel!==null)return guardDomainSenseDraft(source,{text:catalogueLabel,caution:false,review:false,verifiedProcedure:false});
 const printedRole=options.bodyPrintedRole===true?resolveClosedPrintedRole(source,terms):null;
 if(printedRole){
  if(printedRole.text&&printedNumericInvariant(source,printedRole.text).exact&&!translationIssues(source,printedRole.text,options.maintenanceContext).length&&admitsDomainSentence(source,printedRole.text))
   return guardDomainSenseDraft(source,{text:printedRole.text,caution:false,review:false,verifiedProcedure:false});
  return {text:source,caution:false,review:true,untranslated:true,verifiedProcedure:false,issue:'printed-role-current-terms-held'};
 }
 const taiwan=verifiedTaiwanTechnicalLabel(source,options.nativePageLines,terms);
 if(taiwan&&printedNumericInvariant(source,taiwan.zh).exact&&!translationIssues(source,taiwan.zh,options.maintenanceContext).length&&admitsDomainSentence(source,taiwan.zh))
  return {text:taiwan.zh,caution:false,review:false,verifiedProcedure:true,verifiedPublicTechnicalLabel:true};
 const equipmentTitle=renderScopedCorpusEquipmentTitle(source,terms,options);
 if(equipmentTitle&&printedNumericInvariant(source,equipmentTitle.text).exact&&!translationIssues(source,equipmentTitle.text,options.maintenanceContext).length&&admitsDomainSentence(source,equipmentTitle.text))
  return guardDomainSenseDraft(source,{text:equipmentTitle.text,caution:false,review:false,verifiedProcedure:false});
 const oldProcedureCell=readNativeOldProcedureCell(source,terms,options);
 if(oldProcedureCell!==null&&printedNumericInvariant(source,oldProcedureCell).exact&&!translationIssues(source,oldProcedureCell,options.maintenanceContext).length&&admitsDomainSentence(source,oldProcedureCell))
  return guardDomainSenseDraft(source,{text:oldProcedureCell,caution:false,review:false,verifiedProcedure:true,pageBoundRecovery:true,sourceOnlyCandidate:true,nativeOldProcedureCell:true});
 const completeChamberWipe=resolveCompleteChamberWipePair(source,options.nativePageLines,terms);
 if(completeChamberWipe&&printedNumericInvariant(source,completeChamberWipe.text).exact&&!translationIssues(source,completeChamberWipe.text,options.maintenanceContext).length&&admitsDomainSentence(source,completeChamberWipe.text))
  return guardDomainSenseDraft(source,{...completeChamberWipe,caution:true,review:false,verifiedProcedure:true});
 let result;
 try{result=guardDomainSenseDraft(source,await renderTextInternal(source,domainCandidateIndex(terms),call,options));}catch(error){const held=localGenerationHeldDraft(source,error);if(!held)throw error;
  if(isMozillaEmptyTarget(held))observeLocalBodyModelFailure(options.modelFailureProbe,'natural-primary','mozilla-empty-target');
  return held;}
 if(exactSafetyCaller&&!exactSafetyCaller())return {text:source,caution:true,review:true,untranslated:true,verifiedProcedure:false,issue:'dense-technical-exclusion-list'};
 if(result.untranslated)return result;
 const text=repairPrintedAbrasiveGrades(source,canonicalMiraWipeReading(source,result.text));
 const final=text===result.text?result:{...result,text};
 if(text===result.text){const proof=screenedWholeValue(final,source);if(proof)screenedWholeDrafts.set(final,Object.freeze(proof));}
 return final;
}
// A bounded local generation failure belongs to this source row, not the document.
export function marianBudgetHeldDraft(source,error){
 const issue=error?.code==='MARIAN_INPUT_TOKEN_LIMIT'?'marian-input-token-limit':error?.code==='MARIAN_OUTPUT_TOKEN_LIMIT'?'marian-output-token-limit':null;
 return issue?{text:source,caution:preserveInstruction(source),review:true,untranslated:true,verifiedProcedure:false,issue}:null;
}
export function isMarianBudgetHold(draft){return draft?.untranslated===true&&(draft.issue==='marian-input-token-limit'||draft.issue==='marian-output-token-limit');}
export function localGenerationHeldDraft(source,error){
 const issue=error?.code==='MOZILLA_EMPTY_TARGET'?'mozilla-empty-target':error?.code==='MOZILLA_VECTOR_ITEM_HELD'?'mozilla-vector-item-held':error?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'mozilla-native-source-held':null;
 return marianBudgetHeldDraft(source,error)??(issue?{text:source,caution:preserveInstruction(source),review:true,untranslated:true,verifiedProcedure:false,issue}:null);
}
export function isMozillaEmptyTarget(draft){return draft?.untranslated===true&&draft.issue==='mozilla-empty-target';}
export function isMozillaVectorItemHeld(draft){return draft?.untranslated===true&&['mozilla-vector-item-held','mozilla-native-source-held'].includes(draft.issue);}

// A separately printed Step label and its complete right-column action are
// distinct native owners. Reuse exact closed grammar without joining placement
// scopes or changing the already independent left-hand translation.
function renderClosedNativeStepBody({doc,page,section,ordinal,unit,terms,profile,context,current,blocked}){
 if(profile!=='fab'||ordinal<1)return null;
 const label=section.units[ordinal-1],boxes=unit.boxes,left=label?.boxes?.[0],source=unit.text;
 const step=typeof label?.text==='string'&&label.text.match(/^Step (\d{1,3}):$/u);
 if(!step||label.orig!==label.text||label.boxes.length!==1||!left)return null;
 const all=[left,...boxes],texts=all.map(b=>b.text);
 if(all.some((b,i)=>b.orig!==texts[i]||b.noOverlay!==false||!['x','y','w','h'].every(k=>Number.isFinite(b[k]))||b.w<=0||b.h<=0)||left.text!==label.text||source!==texts.slice(1).join(' '))return null;
 const h=Math.max(left.h,boxes[0].h),gap=boxes[0].x-left.x-left.w;
 if(Math.abs(left.y-boxes[0].y)>Math.min(1,h*.1)||gap<2||gap>4*h)return null;
 if(boxes.some((b,i)=>Math.abs(b.x-boxes[0].x)>2||i>0&&(boxes[i-1].y-b.y<.8*Math.max(b.h,boxes[i-1].h)||boxes[i-1].y-b.y>1.65*Math.max(b.h,boxes[i-1].h))))return null;
 const whole=label.text+' '+source,full=readClosedOcrWholeMeaning(whole),prefix='步驟 '+step[1]+'：';
 if(!full?.startsWith(prefix))return null;
 const text=full.slice(prefix.length);
 if(!text||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text))return null;
 // Any relevant non-default term or explicit override must take precedence.
 const defaults=domainCandidateIndex(parseGlossary(defaultTerms(profile))),lower=whole.toLowerCase();
 const relevant=k=>typeof k==='string'&&new RegExp('(?:^|[^a-z0-9])'+literal(k)+'(?:$|[^a-z0-9])','iu').test(lower);
 const users=terms.userKeys;
 if([...new Set([...defaults.keys(),...terms.keys()])].some(k=>relevant(k)&&defaults.get(k)!==terms.get(k))||users instanceof Set&&[...users].some(relevant))return null;
 const own=()=>{const rows=nativeItemOwnershipForDocument(doc,page)?.rows;return [rows?.[ordinal-1],rows?.[ordinal]];};
 const rc=own();if(rc.some((r,i)=>r?.role!=='native-extraction-source-items-only'||r.lineItemSHAs.length!==(i?boxes.length:1)||new Set(r.lineItemSHAs).size!==r.lineItemSHAs.length||new Set(r.indices).size!==r.indices.length)||rc[0].indices.some(x=>rc[1].indices.includes(x)))return null;
 const seal=JSON.stringify(rc),stamp=JSON.stringify([...terms]),userStamp=users instanceof Set?JSON.stringify([...users]):null,lbox=label.boxes,positions=all.map(b=>JSON.stringify([b.x,b.y,b.w,b.h,b.text,b.orig,b.noOverlay]));let revoked=false;
 const live=()=>{if(revoked)return false;try{
  if(current()!==true||doc.sections?.[page-1]!==section||context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.documentDigest!==doc.fileDigest||section.units[ordinal-1]!==label||section.units[ordinal]!==unit||label.boxes!==lbox||lbox[0]!==left||label.text!==texts[0]||label.orig!==texts[0]||unit.text!==source||unit.orig!==source||unit.boxes!==boxes||boxes.length!==all.length-1||boxes.some((b,i)=>b!==all[i+1])||all.some((b,i)=>JSON.stringify([b.x,b.y,b.w,b.h,b.text,b.orig,b.noOverlay])!==positions[i])||[whole,source,...texts].some(blocked)||JSON.stringify([...terms])!==stamp||terms.userKeys!==users||(users instanceof Set?JSON.stringify([...users]):null)!==userStamp||JSON.stringify(own())!==seal)revoked=true;
 }catch{revoked=true;}return !revoked;};
 const draft=guardDomainSenseDraft(source,{text,caution:preserveInstruction(source),review:false,verifiedProcedure:false,sourceOnlyCandidate:true,pageBoundRecovery:true,nativeClosedStepBody:true});
 return live()&&!draft.issue&&!draft.untranslated&&draft.text===text?{draft,current:live}:null;
}

// Native extraction can combine separately printed terminology labels. Only
// exact independent built-in labels with an original item receipt qualify.
// This is a reading, never a raster/native placement or learning authority.
export async function renderClosedNativeLabelGroup({doc,page,unit,terms,profile,context,current,blocked}={}){
 if(!doc||!Number.isSafeInteger(page)||typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map))return null;
 const section=doc.sections?.[page-1],ordinal=section?.units?.indexOf(unit),source=unit?.text,boxes=unit?.boxes;
 if(context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section?.units||context.documentDigest!==doc.fileDigest||typeof source!=='string'||source!==unit.orig||!Array.isArray(boxes)||boxes.length<2||boxes.length>4||!Number.isSafeInteger(ordinal)||ordinal<0)return null;
 const stepBody=renderClosedNativeStepBody({doc,page,section,ordinal,unit,terms,profile,context,current,blocked});
 if(stepBody)return stepBody;
 const labels=boxes.map(b=>b.text),canonical=parseGlossary(defaultTerms(profile)),stamp=JSON.stringify([...terms]);
 if(source!==labels.join(' ')||terms.has(source.toLowerCase())||new Set(labels.map(x=>String(x).toLowerCase())).size!==labels.length)return null;
 const forbidden=/\b(?:and|or|if|when|before|after|without|not|never|no|must|shall|warning|danger|caution|safety|emergency|lockout|interlock|hazard|stop|clean|remove|install|inspect)\b/iu;
 if(labels.some((x,i)=>typeof x!=='string'||!/^[A-Z][A-Za-z-]*(?: [A-Za-z][A-Za-z-]*){1,7}$/u.test(x)||forbidden.test(x)||!canonical.has(x.toLowerCase())||canonical.get(x.toLowerCase())!==terms.get(x.toLowerCase())||
  boxes[i].orig!==x||boxes[i].noOverlay!==false||!['x','y','w','h'].every(k=>Number.isFinite(boxes[i][k]))||boxes[i].w<=0||boxes[i].h<=0||Math.abs(boxes[i].x-boxes[0].x)>2||
  i>0&&(boxes[i-1].y-boxes[i].y<.8*Math.max(boxes[i-1].h,boxes[i].h)||boxes[i-1].y-boxes[i].y>3*Math.max(boxes[i-1].h,boxes[i].h))))return null;
 const own=()=>nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];
 const valid=r=>r?.role==='native-extraction-source-items-only'&&r.lineItemSHAs.length===boxes.length&&new Set(r.lineItemSHAs).size===boxes.length&&new Set(r.indices).size===r.indices.length;
 const receipt=own();if(!valid(receipt))return null;
 const receiptBytes=JSON.stringify(receipt);let revoked=false;
 const live=()=>{if(revoked)return false;try{if(current()!==true||blocked(source)||labels.some(blocked)||JSON.stringify([...terms])!==stamp||section.units[ordinal]!==unit||unit.boxes!==boxes||unit.text!==source||JSON.stringify(own())!==receiptBytes)revoked=true;}catch{revoked=true;}return !revoked;};
 if(!live())return null;
 const targets=[],sentinel=Error('Closed native label cannot infer');
 for(const label of labels){
  let draft;try{draft=await renderText(label,terms,()=>{throw sentinel;},{...context,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{return null;}
  if(!live()||draft.review||draft.caution||draft.untranslated||draft.issue||draft.text!==formatTerm(label,domainCandidateIndex(terms))||!/[\p{Script=Han}]/u.test(draft.text))return null;
  targets.push(draft.text);
 }
 const text=targets.join('\n'),draft=guardDomainSenseDraft(source,{text,caution:false,review:false,verifiedProcedure:false,sourceOnlyCandidate:true,pageBoundRecovery:true,nativeClosedLabelGroup:true});
 return live()&&!draft.issue&&!draft.untranslated&&draft.text===text?{draft,current:live}:null;
}
// A saved marker is an inert row index. Re-mint only from the current
// original two-owner source, current glossary/corrections and exact target.
export async function revalidateClosedNativeStepBody(args,storedTarget){
 const result=await renderClosedNativeLabelGroup(args);
 return result?.draft.nativeClosedStepBody===true&&result.current()&&result.draft.text===storedTarget?result:null;
}
// The existing deterministic renderer, not a duplicated list of roles,
// decides whether a physical source member already has its own reading.
// Any returned result (including an explicit protected hold) stays on the
// normal member path. Only the exact blocked inference sentinel is a miss.
export async function nativeParagraphMemberEstablished(source,terms,options={}){
 const unavailable=Error('Native paragraph member preflight cannot infer');
 try{
  const {equivalentPrimaryTarget,reviewedSingletonTarget,...renderOptions}=options;
  const result=await renderText(source,terms,()=>{throw unavailable;},{...renderOptions,
   verifiedFailedAnchorRetry:null,contextualRetry:null,[compactRetryBudgetKey]:{used:false}});
  // Independently authenticated physical owners may coexist with the same
  // complete current semantic reading, never a competing sense or real hold.
  const sameCurrentReading=target=>typeof target==='string'&&result?.text===target&&!result.untranslated&&!result.issue&&
    (!result.review||result.sourceOnlyCandidate===true&&['exact-source-origin','unique-approved-technical-sense'].includes(result.positiveApprovedSense));
  if(sameCurrentReading(equivalentPrimaryTarget)||sameCurrentReading(reviewedSingletonTarget))return false;
  return true;
 }catch(error){return error!==unavailable;}
}
// Closed printed safety-list roles. These are noun phrases, not permission
// to infer a missing prohibition or replace a higher-priority glossary value.
const safetyListNouns=new Map([
 ['electrical connector','電氣連接器'],['electrical connectors','電氣連接器'],
 ['sliding joint','滑動接合處'],['sliding joints','滑動接合處'],
 ['control cable','控制電纜'],['control cables','控制電纜'],
 ['rubber seal','橡膠密封件'],['rubber seals','橡膠密封件'],
 ['oxygen system','氧氣系統'],['oxygen systems','氧氣系統'],
 ['hydraulic actuator','液壓致動器'],['hydraulic actuators','液壓致動器']
]);
const safetyListHeadings=new Map([['do not apply to:','不得塗用於：'],['do not use on:','不得使用於：'],['never apply to:','切勿塗用於：'],['never use on:','切勿使用於：']]);
function closedSafetyList(source){
 if(typeof source!=='string'||source.length>550||source.trim()!==source)return null;
 const marks=[...source.matchAll(/(?:^|\s)([*•])(?=\s+[A-Za-z])/gu)];
 if(marks.length<3||marks.length>12)return null;
 const first=marks[0].index,heading=source.slice(0,first).trim(),head=safetyListHeadings.get(heading.toLowerCase());
 if(heading&&!head)return null;
 const items=marks.map((m,i)=>{
  const start=m.index+m[0].length,raw=source.slice(start,marks[i+1]?.index??source.length),trimmed=raw.trim();
  return {mark:m[1],prefix:source.slice(m.index,start)+raw.slice(0,raw.indexOf(trimmed)),text:trimmed,suffix:raw.slice(raw.indexOf(trimmed)+trimmed.length)};
 });
 if(items.some(x=>!/^\p{L}[A-Za-z0-9 /().-]{1,99}$/u.test(x.text))||new Set(items.map(x=>x.text.toLowerCase())).size!==items.length)return null;
 if(!items.some(x=>safetyListNouns.has(x.text.toLowerCase())))return null;
 if(source.slice(0,first)+items.map(x=>x.prefix+x.text+x.suffix).join('')!==source)return null;
 return {heading:source.slice(0,first),head,items};
}
async function renderClosedSafetyList(source,terms,call,context){
 const list=closedSafetyList(source);if(!list)return null;
 const held=()=>({text:source,caution:true,review:true,untranslated:true,issue:'dense-technical-exclusion-list'});
 const rows=[];
 const baseline=parseGlossary(defaultTerms(typeof context.documentScope==='string'&&context.documentScope.startsWith('litho')?'litho':'fab'));
 const userProof=Object.getOwnPropertyDescriptor(terms,'userKeys'),conflictProof=Object.getOwnPropertyDescriptor(terms,'conflicts');
 if([userProof,conflictProof].some(d=>d&&(!Object.hasOwn(d,'value')||!(d.value instanceof Set))))return held();
 const userKeys=userProof?.value??new Set(),conflicts=conflictProof?.value??new Set();
 const sameProof=(name,before)=>{const now=Object.getOwnPropertyDescriptor(terms,name);return !!now===!!before&&(!now||Object.hasOwn(now,'value')&&now.value===before.value);};
 const termState=()=>JSON.stringify([[...Map.prototype.entries.call(terms)],[...Set.prototype.values.call(userKeys)],[...Set.prototype.values.call(conflicts)]]);
 const initialTermState=termState();let termsValid=true;const currentTerms=()=>{try{return termsValid=termsValid&&sameProof('userKeys',userProof)&&sameProof('conflicts',conflictProof)&&termState()===initialTermState;}catch{return termsValid=false;}};
 const relevant=(key,source)=>typeof key==='string'&&key.length>0&&source.includes(key.toLowerCase());
 const validItem=(item,target)=>typeof target==='string'&&target!==item.text&&/\p{Script=Han}/u.test(target)&&!/[\r\n*•]/u.test(target)&&!badRepeat(target)&&printedNumericInvariant(item.text,target).exact&&!translationIssues(item.text,target,context.maintenanceContext).length&&admitsDomainSentence(item.text,target);
 for(const item of list.items){
  const key=item.text.toLowerCase(),role=safetyListNouns.get(key),glossary=terms.get(key);
  const row={item,target:item.text,exact:false};
  rows.push(row);
  // The source boundary is exact, but a dangling item is not a complete
  // semantic input. Retain it alone, never send it to the model.
  if(/[.;:!?]$/u.test(item.text)||/\b(?:and|or|but|because|that|which|the|a|an|to|of|in|on|with|from|for|by|as|if|while|when|without)$/iu.test(item.text))continue;
  if(!currentTerms())return held();
  if([...conflicts].some(k=>relevant(k,key)))continue;
  const relevantKeys=[...new Set([...userKeys,...baseline.keys(),...terms.keys()])].filter(k=>relevant(k,key)&&(userKeys.has(k)||baseline.get(k)!==terms.get(k)));
  if(relevantKeys.some(k=>typeof terms.get(k)!=='string'||!terms.get(k)))continue;
  const partial=relevantKeys.some(k=>k!==key),required=relevantKeys.map(k=>terms.get(k)),currentWording=target=>required.every(v=>target.includes(v));
  const verified=readApprovedDomainRelation(item.text,context.nativePageLines,context)??exactVerifiedEquipmentLabel(item.text,terms,context.nativePageLines)??approvedDomainTerm(item.text,terms)??approvedMechanicalTerm(item.text);
  // Current exact-item wording wins. A relevant partial explicit/changed
  // term can never be silently displaced by a fixed role. Even a matching
  // current-value draft remains provisional under that independent change.
  let target=glossary??verified??role;
  if(target!=null&&validItem(item,target)&&currentWording(target)){
   row.target=target;row.exact=!partial&&(target===verified||target===role);
   continue;
  }
  if(target!=null&&!partial)continue;
  const draft=await renderText(item.text,terms,call,{maintenanceContext:context.maintenanceContext,documentMaintenanceContext:context.documentMaintenanceContext,chamberScope:context.chamberScope,nativePageLines:context.nativePageLines,allowSentenceRetry:false,allowInstructionRetry:false,[compactRetryBudgetKey]:context.compactBudget});
  if(!currentTerms())return held();
  if(!draft.untranslated&&!draft.issue&&validItem(item,draft.text)&&currentWording(draft.text))row.target=draft.text;

 }
 // Distinct source objects must not silently collapse into identical
 // inferred wording. Retain every independent exact role, but restore
 // uncertain collisions to their own original item.
 const byTarget=new Map();
 for(const row of rows)if(row.target!==row.item.text){const peers=byTarget.get(row.target)??[];peers.push(row);byTarget.set(row.target,peers);}
 for(const peers of byTarget.values())if(peers.length>1)for(const row of peers)if(!row.exact){row.target=row.item.text;}
 if(!currentTerms())return held();
 const uncertain=rows.some(r=>!r.exact),heading=list.head?list.heading.replace(/[^\s].*[^\s]/u,list.head):list.heading;
 const compose=()=>heading+rows.map(r=>r.item.prefix+r.target+r.item.suffix).join('');
 const wholeClear=text=>printedNumericInvariant(source,text).exact&&!translationIssues(source,text,context.maintenanceContext).length&&admitsDomainSentence(source,text);
 let text=compose();
 if(!wholeClear(text)){
  // An incompatible tentative item may not revoke independent known roles.
  // Retry only composition with exact roles, not another model call.
  for(const row of rows)if(!row.exact)row.target=row.item.text;
  text=compose();if(!wholeClear(text))return held();
 }
 // Explicit uncertainty remains visible in the ordinary body reading.
 // The unresolved flag/caution prohibit automatic store or physical paint;
 // exact reviewed neighbors never lose their complete Chinese reading.
 return {text,caution:true,review:true,verifiedProcedure:false,...(uncertain?{untranslated:true,issue:'structured-safety-list-review'}:{})};

}

// Compose only a fully parsed, closed sequence of printed operational roles.
// Unknown nouns, modifiers, syntax, polarity, or contextual user terminology
// leave the complete original to the ordinary model path. This is a reading
// draft, not an approval, verified relation, or replacement authority.
function readAuthoredOperationalRoles(source,terms){
 if(typeof source!=='string'||terms.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase())))return null;
 const words={'motor':'馬達','pump':'幫浦','valve':'閥門','filter':'濾網','cable':'電纜','protective cover':'防護蓋','power supply':'電源供應器','mounting surface':'安裝面','contact surface':'接觸面','measured value':'量測值','pressure':'壓力','temperature':'溫度','voltage':'電壓','wear':'磨損','corrosion':'腐蝕','cracks':'裂痕','assembly':'組件','gap':'間隙','film':'薄膜'};
 const noun=x=>{const k=x.toLowerCase(),expected=words[k];if(!expected)return null;const t=formatTerm(x,terms);return t===x?expected:t.split(/[（(]/u)[0]===expected?t:null;};
 // Fully specified measured film thickness is a descriptive reading. Copy
 // the actual printed length and unit, never infer or change a measurement.
 const thickness=source.trim().match(/^(?:The|the) film is (\d+(?:\.\d+)? (?:nm|μm|µm|mm|cm)) thick[.]?$/u);
 if(thickness){const n=noun('film');return n?n+'厚度為 '+thickness[1]+'。':null;}
 const object='(?:motor|pump|valve|filter|cable|protective cover)';
 const measured='(?:measured value|pressure|temperature|voltage)';
 const quantity='(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+) (?:kPa|Pa|MPa|V|mV|°C|°F)';
 const compare={below:'低於',above:'高於'};
 const action=x=>{
  let m=x.match(new RegExp('^(replace|remove|install) the ('+object+')$','iu'));
  if(m){const n=noun(m[2]);return n?({replace:'更換',remove:'拆除',install:'安裝'}[m[1].toLowerCase()]+n):null;}
  m=x.match(new RegExp('^record the ('+measured+')$','iu'));if(m){const n=noun(m[1]);return n?'記錄'+n:null;}
  m=x.match(/^inspect the (mounting surface|contact surface) for signs of (wear|corrosion|cracks)$/iu);
  if(m){const a=noun(m[1]),b=noun(m[2]);return a&&b?'檢查'+a+'是否有'+b+'跡象':null;}
  m=x.match(/^install the model ([A-Z][A-Z0-9]*[-][A-Z0-9]+(?:[-][A-Z0-9]+)*) assembly with the specified ([0-9]+(?:\.[0-9]+)? (?:mm|cm|nm|μm)) gap$/u);
  if(m){const a=noun('assembly'),g=noun('gap');return a&&g?'安裝型號 '+m[1]+' '+a+'（指定 '+m[2]+' '+g+'）':null;}
  m=x.match(/^keep the (protective cover|valve) (closed|open)$/iu);
  if(m){const n=noun(m[1]);return n?'保持'+n+({closed:'關閉',open:'開啟'}[m[2].toLowerCase()]):null;}
  return null;
 };
 const state=x=>{
  let m=x.match(/^the power supply is (disconnected|connected)$/iu);
  if(m){const n=noun('power supply');return n?n+({disconnected:'已斷開',connected:'已連接'}[m[1].toLowerCase()]):null;}
  m=x.match(new RegExp('^the (pressure|temperature|voltage) (is|has dropped|has risen) (below|above) ('+quantity+')$','u'));
  if(m){const n=noun(m[1]);return n?n+({is:'', 'has dropped':'已降至','has risen':'已升至'}[m[2]])+compare[m[3]]+' '+m[4]:null;}
  return null;
 };
 const sequence=(s,split,read)=>{const a=s.split(split).map(read);return a.length&&a.every(Boolean)?a.join('，並'):null;};
 const m=source.trim().replace(/\.$/u,'').match(/^(Before|After) (replacing|removing|installing) the (motor|pump|valve|filter|cable|protective cover), (verify|confirm|check) that (.+?), then (.+?) before you (.+)$/iu);
 if(!m)return null;
 const first=action(({replacing:'replace',removing:'remove',installing:'install'}[m[2].toLowerCase()])+' the '+m[3]);
 const states=sequence(m[5],/ and that /iu,state),middle=sequence(m[6],/ and /iu,action),last=sequence(m[7],/ and /iu,action);
 if(!first||!states||!middle||!last)return null;
 // Keep printed literal ordering (including equipment identity) and both
 // source condition boundaries. No inferred action, state or sequencing.
 return first+(m[1].toLowerCase()==='before'?'之前':'之後')+'，'+({verify:'確認',confirm:'確認',check:'檢查'}[m[4].toLowerCase()])+states+'。然後，'+last+'之前，'+middle+'。';
}

// Closed, non-actuating observation/recording roles. The source grammar is
// whole-sentence and discards no qualifier; unknown predicates, negation,
// additional conditions and current explicit term overrides use normal inference.
// A correct generic reading remains a local draft, never approval.
function readSimpleOperationalRoles(source,terms){
 if(typeof source!=='string'||terms.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase())))return null;
 const nouns={chamber:'腔室',equipment:'設備',machine:'機台',tool:'機台',system:'系統','mounting surface':'安裝面','contact surface':'接觸面',pressure:'壓力',temperature:'溫度',voltage:'電壓',inspection:'檢查',maintenance:'保養',operation:'操作'};
 const noun=x=>{const expected=nouns[x.toLowerCase()];if(!expected)return null;const t=formatTerm(x,terms);return t===x?expected:t.split(/[（(]/u)[0]===expected?t:null;};
 const text=source.trim().replace(/\.$/u,'');
 let m=text.match(/^(make sure|ensure|verify|confirm|check) (?:that )?the (chamber|equipment|machine|tool|system|mounting surface|contact surface) is (clean(?: and dry)?|dry(?: and clean)?)$/iu);
 const state=x=>x.toLowerCase().split(' and ').map(k=>({clean:'清潔',dry:'乾燥'})[k]).join('且');
 if(m){const n=noun(m[2]);return n?({check:'檢查',verify:'確認',confirm:'確認',ensure:'確認','make sure':'確認'}[m[1].toLowerCase()])+n+state(m[3])+'。':null;}
 m=text.match(/^keep the (chamber|equipment|machine|tool|system|mounting surface|contact surface) (clean(?: and dry)?|dry(?: and clean)?)$/iu);
 if(m){const n=noun(m[1]);return n?'保持'+n+state(m[2])+'。':null;}
 m=text.match(/^record the (?:(chamber|equipment|machine|tool|system) )?(pressure|temperature|voltage)(?: and (?:the )?(inspection|maintenance|operation) results?)?$/iu);
 if(m){const obj=m[1]?noun(m[1]):'',measure=noun(m[2]),role=m[3]?noun(m[3]):'';if(obj===null||!measure||role===null)return null;return '記錄'+obj+measure+(role?'與'+role+'結果':'')+'。';}
 return null;
}

// The same closed safe reading is reusable when an exact installed draft
// originally held this source. No inference and no verified relation grant.
export function resolveSimpleOperationalDraft(source,terms,{maintenanceContext=false}={}){
 try{
  const indexed=domainCandidateIndex(terms),raw=readSimpleOperationalRoles(source,indexed);if(raw===null)return null;
  const target=alignWholeSentence(raw,tokens(source,indexed)),caution=preserveInstruction(source);
  if(target===null||translationIssues(source,target,maintenanceContext).length||!printedNumericInvariant(source,target).exact||!admitsDomainSentence(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target))return null;
  const draft=guardDomainSenseDraft(source,{text:target,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'whole-source-operational-roles'});
  return draft.issue||draft.untranslated?null:draft;
 }catch{return null;}
}

async function renderTextInternal(source,terms,call,{maintenanceContext:fromPage=false,documentMaintenanceContext=false,allowSentenceRetry=true,allowInstructionRetry=true,chamberScope=null,cassetteFeedContext=null,verifiedFailedAnchorRetry=null,contextualRetry=null,documentScope=null,nativePageLines=null,nativeDocumentLines=null,documentDigest=null,sourcePage=null,sourceOrdinal=null,nativeAdjacentPageLines=null,nativeDocumentRef=null,nativeSectionRef=null,nativePageUnits=null,nativePageView=null,nativePageRotation=null,modelFailureProbe=null,authoredWholeSource=false,[compactRetryBudgetKey]:compactBudget}={}) {
  const relevantUserOrConflict=[...(terms.userKeys??[]),...(terms.conflicts??[])].some(k=>typeof k==='string'&&k&&new RegExp('(?<![A-Za-z0-9])'+literal(k)+'(?![A-Za-z0-9])','iu').test(source));
  const exactModel=exactCatalogModelLabel(source);
  if(exactModel!==null)return {text:exactModel,caution:false,review:false};
  const reviewedDomain=readApprovedDomainRelation(source,nativePageLines,{documentDigest,sourcePage,sourceOrdinal,nativeAdjacentPageLines,documentScope,nativeDocumentRef,nativeSectionRef,nativePageUnits,nativePageView,nativePageRotation,activeSourceUserOverride:relevantUserOrConflict});
  if(reviewedDomain!==null&&!(relevantUserOrConflict&&readCurrentProfilometerToolbarRecipe(source,nativePageLines,{edition:documentDigest,page:sourcePage}))){
   // Exact canonical text belongs to its independently reviewed source
   // occurrence. This local reading is not a newly verified procedure or
   // native owner/Store permission; the existing native proof lane is separate.
   const approved=!relevantUserOrConflict&&readPositiveApprovedSense(source,{edition:documentDigest,page:sourcePage,kind:'body'});
   if(approved?.scope==='exact-source-origin'&&approved.translation===reviewedDomain)return {text:reviewedDomain,caution:preserveInstruction(source),review:false,verifiedProcedure:false,sourceOnlyCandidate:true,positiveApprovedSense:approved.scope};
   return {text:reviewedDomain,caution:preserveInstruction(source),review:false,verifiedProcedure:true};
  }
  const nativeOccurrence=readNativeTypedRole(source);
  if(nativeOccurrence?.occurrenceOnly===true&&!(terms.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase())))&&
    printedNumericInvariant(source,nativeOccurrence.target).exact&&!translationIssues(source,nativeOccurrence.target,true).length&&admitsDomainSentence(source,nativeOccurrence.target)){
   // Exact wording is usable for review without a native owner. Only the
   // original current document/section/physical source may certify it.
   const section=nativeDocumentRef?.sections?.[sourcePage-1],units=section?.units;
   const matches=Array.isArray(units)?units.flatMap((u,i)=>u.orig===source&&u.text===source?[i]:[]):[];
   const ordinal=Number.isSafeInteger(sourceOrdinal)?sourceOrdinal:matches.length===1?matches[0]:null;
   const owned=Number.isSafeInteger(ordinal)&&nativeDocumentRef?.fileDigest===documentDigest&&section===nativeSectionRef&&units===nativePageUnits&&
    nativePageView===section?.view&&nativePageRotation===section?.view?.rotation&&section?.p===sourcePage&&Array.isArray(nativePageLines)&&nativePageLines.length===units.length&&units.every((u,i)=>u.orig===u.text&&nativePageLines[i]===u.orig)&&
    units[ordinal]?.orig===source&&units[ordinal]?.text===source&&!!nativeTypedRoleOwnershipForDocument(nativeDocumentRef,sourcePage,ordinal);
   return {text:nativeOccurrence.target,caution:false,review:false,verifiedProcedure:owned===true,typedOccurrenceOnly:true};
  }

  const foreignHome=renderUnscopedRobotAxisHomeDraft(source,{documentScope,nativePageLines});if(foreignHome)return foreignHome;
  const abrasiveBath=resolveVerifiedAbrasiveBathDraft(source,{nativePageLines});
  if(abrasiveBath)return abrasiveBath;
  const reviewedCaption=sourceBoundPtxCaption(source,documentDigest,sourcePage,nativePageLines);
  if(reviewedCaption)return reviewedCaption;
  const etchCaption=readApprovedEtchCaption(source);
  if(etchCaption)return {text:etchCaption,caution:false,review:false,verifiedProcedure:true};
  const brandText=readApprovedBrandText(source);
  if(brandText!==null)return {text:brandText,caution:false,review:false};
  terms=withReviewedMechanicalTerms(source,withApprovedDomainTerms(source,withApprovedBrandTerms(source,withEtchEquipmentTerms(source,contextualTerms(source,terms))),nativePageLines));
  // Isolated fragments on multi-column photographs must not fabricate a
  // coating identity, action, or dwell time from a neighboring caption.
  const fragment=source.trim();
  const verifiedLabel=exactVerifiedEquipmentLabel(source,terms,nativePageLines);
  if(verifiedLabel!==null)return {text:verifiedLabel,caution:false,review:false};
  const alignmentLocation=verifiedAlignmentMarkLocation(source,nativePageLines);
  if(alignmentLocation&&!translationIssues(source,alignmentLocation,fromPage).length)return {text:alignmentLocation,caution:false,review:false};
  const finalWipe=resolveVerifiedWipeDraft(source,{nativePageLines,maintenanceContext:fromPage});
  if(finalWipe)return finalWipe;
  const visualWipe=verifiedVisualInspectionWipeOrder(source,nativeDocumentLines);
  if(visualWipe!==null&&!translationIssues(source,visualWipe,fromPage).length)
    return {text:visualWipe,caution:true,review:true,verifiedProcedure:true};
  const cassetteDescription=verifiedWaferCassetteDescription(source,nativePageLines);
  if(cassetteDescription!==null)return {text:cassetteDescription,caution:false,review:false};
  const objective=verifiedNativeMaintenanceObjective(source,nativePageLines);
  if(objective)return objective;
  const wetCleanPurpose=verifiedNativeWetCleanPurpose(source,nativePageLines);
  if(wetCleanPurpose)return wetCleanPurpose;
  const nativeManufacturerRecovery=verifiedNativeManufacturerRecovery(source,nativePageLines);
  if(nativeManufacturerRecovery)return nativeManufacturerRecovery;
  const scopedHeading=verifiedNativeHeading(source,nativePageLines);
  if(scopedHeading!==null)return {text:scopedHeading,caution:false,review:false,verifiedContextualHeading:true};
  const closedList=await renderClosedSafetyList(source,terms,call,{maintenanceContext:fromPage,documentMaintenanceContext,chamberScope,nativePageLines,documentDigest,sourcePage,documentScope,compactBudget});
  if(closedList)return closedList;
  if((/^[*•]\s*[A-Za-z]/u.test(fragment)||[...safetyListHeadings.keys()].some(h=>fragment.toLowerCase().startsWith(h)))
     &&[...fragment.matchAll(/(?:^|\s)[*•]\s*(?=[A-Za-z])/gu)].length>=3
     &&/\b(?:electrical connectors?|control cables?|oxygen system|hydraulic actuators?|rubber seals?)\b/iu.test(fragment)){
    return {text:source,caution:true,review:true,untranslated:true,issue:'dense-technical-exclusion-list'};
  }
  if(/^(?:\d{1,3}[.)]{1,2}\s+)?(?:identify the area that needs the|allow [A-Z][A-Z\d-]{1,32}(?:[®™℠])?\s+[A-Z\d][A-Z\d-]{0,12}\s+to)$/iu.test(fragment)
     ||/^[A-Z][A-Z\d-]{1,32}[®™℠]\s+[A-Z\d][A-Z\d-]{0,12}\s+to be removed from\.$/iu.test(fragment)){
    return {text:source,caution:true,review:true,untranslated:true,issue:'incomplete-photo-instruction'};
  }
  const rinse=readVerifiedRinseOutcome(source);
  if(rinse)return {text:rinse[0],caution:false,review:false,verifiedProcedure:true};
  const home=renderScopedHomeSentence(source,documentScope);
  if(home)return home;
  const firstUserFullCycle=readFirstUserFullCycle(source,nativePageLines);
  if(firstUserFullCycle)return {text:firstUserFullCycle,caution:false,review:false,verifiedProcedure:true};
  const reviewedContextLabel=readReviewedContextualLabel(source,terms,nativePageLines);
  if(reviewedContextLabel!==null)return {text:reviewedContextLabel,caution:preserveInstruction(source),review:false};
  const nav=readNavigation(source);
  if(nav)return {text:nav,caution:false,review:false};
  // Selecting a recognized tab is navigation, not permission to submit a
  // setting or perform a subsequent action. Match the entire single command.
  const tab=fragment.match(/^(?:(\d{1,3}[.)])\s+)?(?:click(?: on)?|select) (?:the )?[“"]\s*([A-Za-z][A-Za-z0-9 /&-]{1,53}?)\s*[”"] tab[.]?$/iu);
  if(tab){
    const title=tab[2].trim(),zh=terms.get(title.toLowerCase());
    if(typeof zh==='string'&&/^[\p{Script=Han}][\p{Script=Han}0-9 ／/、-]{0,27}$/u.test(zh)){
      return {text:(tab[1]?tab[1]+' ':'')+'點選「'+zh+'（'+title+'）」頁籤。',caution:true,review:false,verifiedProcedure:true};
    }
  }
  // The cited figure and source disagree about the object. Present that
  // discrepancy in Chinese; never turn a guess into a maintenance command.
  const degasConflict=chamberScope==='fab:amat-endura-degas'&&fragment.match(/^replace the degas chamber by following amat[’']s recommended lift ring replacement procedure\s+\(\s*see fig\.?\s+(\d+)\s*&\s*(\d+)\s*\)\.?$/iu);
  if(degasConflict)return {text:'【原文矛盾】正文寫「更換除氣腔室」，引用的是 AMAT 升降環更換程序。圖 '+degasConflict[1]+'、'+degasConflict[2]+' 顯示升降環；操作前請依 AMAT 核准程序確認。',caution:true,review:true,verifiedProcedure:true,issue:'inconsistent-procedure-source'};
  const cassetteLimit=readCassetteFeedLimit(source,cassetteFeedContext);
  if(cassetteLimit)return cassetteLimit;
  const rpsBody=readRpsMaintenanceBody(source,nativePageLines);
  if(rpsBody)return rpsBody.conflict?
    {text:rpsBody.text,caution:true,review:true,untranslated:false,issue:'source-context-conflict'}:
    {text:rpsBody.text,caution:true,review:false,verifiedProcedure:true};
  const exactMaintenanceLiteral=readVerifiedMaintenanceLiteral(source,{maintenanceContext:fromPage||documentMaintenanceContext});
  if(exactMaintenanceLiteral)return {text:exactMaintenanceLiteral,caution:true,review:false,verifiedProcedure:true};
  // Exact complete temperature-hold grammar is an established native source
  // relation, not a recovery from a model's swapped value/time proposal.
  // Admit before either native whole-source or legacy marker generation.
  // Current conflicting/user-selected terminology stays on its own route.
  const hold=!relevantUserOrConflict?renderExplicitTemperatureHold(source):null;
  if(hold!==null&&printedNumericInvariant(source,hold).exact&&!translationIssues(source,hold,fromPage).length&&admitsDomainSentence(source,hold))
    return {text:hold,caution:true,review:false,verifiedProcedure:true};
  const native=readFinalWipingCombination(source)??readNitrideResidueExplanation(source)??renderControlSettings(source)??readMaintenanceHeading(source)??readSemiconductorRecipeNavigation(source)??readWaferTransferAfter(source)??renderExplicitWaferTransfer(source)??renderExplicitWaferMoveMenu(source)??readProcedureZh(source)??chamberProcessWording(source,chamberScope)??(fromPage||documentMaintenanceContext?readHdpMaintenanceLabel(source)??readMaintenanceRationale(source)??renderCleaningGrammar(source):null);
  if(native)return {text:native,caution:true,review:false,verifiedProcedure:true};
  const componentField=readChamberComponentField(source,nativePageLines);
  if(componentField)return {text:componentField,caution:false,review:false};
  const methodField=resolveChamberMethodDraft(source,nativePageLines);
  if(methodField)return methodField.draft;
  const evaluation=resolveChamberEvaluationDraft(source,nativePageLines);
  if(evaluation)return evaluation.draft;
  const processTitle=renderScopedEquipmentProcessTitle(source,nativePageLines);
  if(processTitle&&printedNumericInvariant(source,processTitle).exact&&!translationIssues(source,processTitle,fromPage).length)return {text:processTitle,caution:false,review:false,verifiedProcedure:false};
  const chamberTitle=renderScopedChamberTitle(source,fromPage||documentMaintenanceContext);
  if(chamberTitle&&!translationIssues(source,chamberTitle,fromPage).length)
    return {text:chamberTitle,caution:false,review:false,verifiedProcedure:true};
  const caution = preserveInstruction(source);
  const sharedOutcome=(fromPage||documentMaintenanceContext||chamberScope)?readSharedConsumableOutcome(source):null;
  if(sharedOutcome)return {text:sharedOutcome,caution:false,review:false,verifiedProcedure:true};
  const methodContinuation=(fromPage||documentMaintenanceContext||chamberScope)?readMaintenanceMethodContinuation(source):null;
  if(methodContinuation!==null&&!translationIssues(source,methodContinuation,fromPage).length&&printedNumericInvariant(source,methodContinuation).exact&&admitsDomainSentence(source,methodContinuation))
    return {text:methodContinuation,caution:true,review:true,verifiedProcedure:false,untranslated:false};
  const phaseDescription=verifiedConsumablePhaseDescription(source,nativePageLines);
  if(phaseDescription&&!translationIssues(source,phaseDescription,fromPage).length)return {text:phaseDescription,caution:false,review:false};
  const narrative=readNarrativeZh(source);
  if(narrative)return {text:narrative,caution,review:false};
  // A tightly defined prohibition preserves both the action and the prerequisite.
  const rule=source.trim().match(/^(?:(.+[.!?])\s+)?never\s+load\s+(?:a|the)\s+(mask|reticle)\s+without\s+first\s+(?:stripping\s+off|removing)\s+the\s+(photoresist)[.!]?$/iu);
  if(rule){
    const lead=rule[1]?await renderText(rule[1],terms,call,{modelFailureProbe:childLocalBodyFailureProbe(modelFailureProbe,'rule-lead'),[compactRetryBudgetKey]:compactBudget}):null;
    const prerequisite='未先去除光阻（'+rule[3]+'），不得裝載光罩（'+rule[2]+'）。';
    return {text:(lead?lead.text.trim()+' ':'')+prerequisite,caution:true,review:!!lead?.review,untranslated:!!lead?.untranslated};
  }
  if(unscopedPrintedSymbol(source))return {text:source,caution:false,review:true,untranslated:true,issue:'unscoped-printed-symbol'};
  const safe=readSupplyLabel(source,terms)??safeLabels(source,{maintenanceContext:fromPage});
  if(safe!==null)return {text:safe,caution,review:false};
  const label=catalogIdentity(source,terms);
  if(label!==null)return {text:label,caution,review:false};
  const literalRole=printedLiteralPolicy(source,{maintenanceContext:fromPage,nativePageLines,documentDigest,sourcePage,sourceOrdinal});
  if(literalRole.preserve)return {text:source,caution:false,review:!literalRole.approved};
  // A preposed “using” clause names the material, not the part to wet.
  const wiping=source.trim().match(/^using\s+(?:an?\s+|the\s+)?lightly dampened\s+([A-Za-z0-9®™ -]+?)\s*,?\s+wipe\s+(?:the\s+)?([A-Za-z0-9®™ -]+)[.]?$/iu);
  if(wiping){
    const material=readSupplyLabel(wiping[1])??catalogIdentity(wiping[1],terms);
    const component=catalogIdentity(wiping[2],terms);
    if(material&&component&&/[\p{Script=Han}]/u.test(material)&&/[\p{Script=Han}]/u.test(component)){
      return {text:'用稍微沾濕的'+material+'擦拭'+component+'。',caution:true,review:false};
    }
  }
  const shown=source.trim().match(/^The\s+(.+?)\s+is shown in this figure[.]?$/iu);
  if(shown){
    const what=catalogIdentity(shown[1],terms);
    if(what!==null)return {text:'圖中顯示'+what+'。',caution,review:false};
  }
  // Reuse a genuinely current complete source owner before figure address
  // parsing strips context or sends a caption fragment to the model.
  if(!relevantUserOrConflict&&!requiresIndependentApprovedSourceRole(source)&&nativeDocumentRef&&nativeSectionRef&&Array.isArray(nativePageUnits)){
   const matches=nativePageUnits.flatMap((u,i)=>u.orig===source&&u.text===source?[i]:[]),i=Number.isSafeInteger(sourceOrdinal)?sourceOrdinal:matches.length===1?matches[0]:-1,u=nativePageUnits[i];
   if(u&&matches.length===1&&matches[0]===i){
    const context={nativeDocumentRef,nativeSectionRef,nativePageUnits,nativePageView,nativePageRotation,nativePageLines,documentDigest,sourcePage};
    const approved=prepareAcceptedNativeBodyPage({doc:nativeDocumentRef,section:nativeSectionRef,terms,context,current:()=>true,blocked:()=>false,ordinals:[i]}).get(u);
    if(approved?.current())return {text:approved.text,caution,review:false,verifiedProcedure:false,sourceOnlyCandidate:true,positiveApprovedSense:'exact-source-origin'};
   }
  }
  // Figure addresses are document metadata, not words for the sentence engine.
  // Translate the attached clause intact, then render its address without inference.
  const figureIds=String.raw`\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,|[-–])\s*\d+[a-z]?)*`;
  const formatFigures=ids=>ids.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、').replace(/\s*[-–]\s*/gu,'～');
  // A complete address contains no equipment action. Rebuild the figure
  // identifier from source spans; never ask the model to repeat markers.
  const address=source.trim();
  const figureWord=String.raw`fig(?:ure)?s?\.?\s+`;
  const bareAddress=address.match(new RegExp('^'+figureWord+'('+figureIds+')([:.]?)$', 'iu'));
  const linkAddress=address.match(new RegExp('^(\\()?\\s*(?:see|refer to)\\s+'+figureWord+'('+figureIds+')\\s*(\\))?([.]?)$', 'iu'));
  const immutableIds=ids=>ids.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、');
  if(bareAddress)return {text:'圖 '+immutableIds(bareAddress[1])+bareAddress[2],caution,review:false,untranslated:false};
  if(linkAddress&&Boolean(linkAddress[1])===Boolean(linkAddress[3])){
    const result='見圖 '+immutableIds(linkAddress[2]);
    return {text:(linkAddress[1]?'（'+result+'）':result)+(linkAddress[4]?'。':''),caution,review:false,untranslated:false};
  }
  const slotWipe=readVerifiedSingleDirectionWipe(source,fromPage||documentMaintenanceContext);
  if(slotWipe)return {text:slotWipe,caution:true,review:false,verifiedProcedure:true};
  const follow=source.trim().match(new RegExp('^(.+?)\\s+\\(\\s*(?:see|refer to)\\s+fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*\\)[.!]?$', 'iu'));
  if(follow){
    const body=await renderText(follow[1].replace(/[.]$/u,'')+'.',terms,call,{maintenanceContext:fromPage,documentMaintenanceContext,allowSentenceRetry,allowInstructionRetry,chamberScope,verifiedFailedAnchorRetry,modelFailureProbe:childLocalBodyFailureProbe(modelFailureProbe,'figure-follow'),[compactRetryBudgetKey]:compactBudget});
    if(!body.untranslated&&/[\p{Script=Han}]/u.test(body.text)){
      return {...body,caution:caution||body.caution,text:body.text.replace(/[。.]$/u,'')+'（見圖 '+formatFigures(follow[2])+'）。'};
    }
    const repaired=await retryFigureProtectedWhole({source,bodySource:follow[1],address:'（見圖 '+formatFigures(follow[2])+'）。',leading:false,body,terms,call,fromPage,budget:compactBudget,knownRetry:verifiedFailedAnchorRetry,caution});
    if(repaired)return repaired;
    return {text:source,caution,review:true,untranslated:true,...(body.issue?{issue:body.issue}:{})};
  }
  const caption=source.trim().match(new RegExp('^fig(?:ure)?s?\\.?\\s+('+figureIds+')\\s*:\\s*(.+)$','iu'));
  if(caption){
    const rps=rpsWipeFigure(source,caption[2],nativePageLines);
    const deposition=rps?null:readBoundDepositionRemovalFigure(source,caption[1],caption[2],nativePageLines);
    // A known source-bound caption can be translated conservatively without
    // inference. Never allow generated text to replace a qualified draft or
    // add permission. The neighboring restriction is translated separately.
    if(deposition?.conflict)return {text:'圖 '+formatFigures(caption[1])+'：'+deposition.draft,caution:true,review:true,untranslated:false,issue:'source-context-conflict'};
    const known=typeof rps==='string'?rps:rps?.conflict?null:deposition??readBoundMaintenanceFigureCaption(source,caption[1],caption[2],nativePageLines,terms)??readComparisonFigureCaption(caption[2])??readCleaningCaption(caption[2]);
    if(known)return {text:'圖 '+formatFigures(caption[1])+'：'+known,caution,review:false};
    let body;
    try{body=await renderText(caption[2],terms,call,{maintenanceContext:fromPage,documentMaintenanceContext,allowSentenceRetry,allowInstructionRetry,chamberScope,verifiedFailedAnchorRetry,modelFailureProbe:childLocalBodyFailureProbe(modelFailureProbe,'caption-body'),[compactRetryBudgetKey]:compactBudget});}
    catch(error){if(!rps?.conflict||error?.name==='AbortError')throw error;}
    if(rps?.conflict){
      // Keep ordinary translation available, but the conflicting page cannot
      // approve an automatic maintenance role. If the draft is rejected,
      // show the literal Chinese caption clearly marked as requiring review.
      const draft=body&&!body.untranslated&&!body.review&&/[\p{Script=Han}]/u.test(body.text)?body.text:rps.draft;
      return {text:'圖 '+formatFigures(caption[1])+'：'+draft,caution:true,review:true,untranslated:false,issue:'source-context-conflict'};
    }
    if(!body.untranslated&&/[\p{Script=Han}]/u.test(body.text)){
      return {...body,caution:caution||body.caution,text:'圖 '+formatFigures(caption[1])+'：'+body.text};
    }
    const repaired=await retryFigureProtectedWhole({source,bodySource:caption[2],address:'圖 '+formatFigures(caption[1])+'：',leading:true,body,terms,call,fromPage,budget:compactBudget,knownRetry:verifiedFailedAnchorRetry,caution});
    if(repaired)return repaired;
    return {text:source,caution,review:true,untranslated:true,...(body.issue?{issue:body.issue}:{})};
  }
  const m=source.match(/^with\s+(IPA|DI water|UPW)[.]?$/iu);
  if(m){const name=formatTerm(m[1],terms);return {text:'用'+(name.toLowerCase().includes(m[1].toLowerCase())?name:name+'（'+m[1]+'）'),caution,review:false};}
  if(!source.trim() || !/[A-Za-z]/u.test(source))return {text:source,caution,review:false};
  const expand=text=>text.replace(/(?<![\d:])(?<!\d\s)\bPM(?:[’']S)?\b/gu,m=>m.length>2?'preventive maintenance cycles':'preventive maintenance');
  const input=maintenancePM(source,fromPage)?expand(source):source;
  terms=scopedDataRetryTerms(source,terms);
  const spans=tokens(source,terms);
  const contextual=contextualDataRetryRequest(source,terms,spans);
  // Bind known equipment vocabulary before inference; never ask the
  // model to choose a generic dictionary sense for the protected phrase.
  const scanLimit=readScanStepHeightContract(source);
  if(scanLimit){
    const fixed=renderScanStepHeight(scanLimit);
    if(verifyCanonicalScanStepHeight(source,fixed)&&!translationIssues(source,fixed,fromPage).length&&printedNumericInvariant(source,fixed).exact)
      return {text:fixed,caution:true,review:true,verifiedProcedure:true,untranslated:false,retryKind:'verified-scan-step-height'};
  }

  // The already verified closed scan-step source has a deliberately marker-free
  // first inference witness and independent exact deterministic recovery.
  // Model spans are independently protected by the exact printed role,
  // even when no glossary entry exists for the surrounding sentence.
  const modelSpans=equipmentModelSpans(source);
  const lockedModel=modelSpans.length>0;
  if(lockedModel){
    const held=guardDomainSenseDraft(source,{text:source,caution,review:true});
    if(held.untranslated&&held.issue==='printed-equipment-model-identity')return held;
  }
  // A uniquely approved current source sense that already matches this
  // source span's active rendering is decided before model generation.
  // Do not ask the model to select a sense for Wafer/Reticle/PLASMA anew,
  // or overwrite a contextual/user term with an unrelated default.
  const positiveSpanLocked=spans.some(({old,value})=>{
    if(old===value)return false;
    const p=readPositiveApprovedSense(old);
    return p?.status==='approved-sense'&&p.candidateCount===1&&p.translation===value;
  });
  const lockedTerminology=positiveSpanLocked||lockedModel||spans.some(({printedFilename})=>printedFilename===true)||spans.some(({old})=>approvedBrandTerm(old)||approvedEtchEquipmentTerm(old)||approvedDomainTerm(old,terms)||!scanLimit&&approvedMechanicalTerm(old));
  const modelIssues=target=>{const issues=translationIssues(source,target,fromPage);if(!printedNumericInvariant(source,target).exact)issues.push('printed-numeric-order-screen');if(lockedModel&&modelProseEcho(source,target,modelSpans,spans))issues.push('printed-model-prose-echo');return issues;};
  const simpleDraft=resolveSimpleOperationalDraft(source,terms,{maintenanceContext:fromPage});if(simpleDraft&&!modelIssues(simpleDraft.text).length)return simpleDraft;
  // Exact approved semantic candidates precede generative decoding. Current
  // user edits/conflicts stay in the existing lexical route; historical
  // source approval is never promoted to native/paint/Store authority.
  if(!relevantUserOrConflict&&!requiresIndependentApprovedSourceRole(source)){
   const positive=readPositiveApprovedSense(source);
   if(positive?.status==='approved-sense')return {text:positive.translation,caution,review:positive.scope!=='exact-source-origin',verifiedProcedure:false,sourceOnlyCandidate:true,positiveApprovedSense:positive.scope};
   // A scoped historical sense is not a verdict on an unrelated current
   // source. Continue through the existing context-aware ordinary reading.

  }

  // A physically authenticated complete native owner already is the
  // intended model input. Do not replace its action/conditions with an
  // invented marker language, or keep invoking failed marker variants.
  // Natural output remains an ordinary draft: exact literal occurrence,
  // glossary alignment, whole numeric/condition/domain and residual English
  // all survive before accepting any Chinese. Known canonical routes above
  // remain unchanged, and this is not a verified relation or paint grant.
  if(authoredWholeSource===true||typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__){
    const closed=ordinaryExcerptLocalDraft(source,terms);
    const roles=closed??readAuthoredOperationalRoles(source,terms);
    const structured=roles===null?null:alignWholeSentence(roles,spans);
    if(structured!==null&&(!ordinaryExcerptRole(source)||acceptsOrdinaryExcerptRoleTarget(source,structured))&&!modelIssues(structured).length&&admitsDomainSentence(source,structured)&&conditionScreen(source,structured)&&exactBrandOrder(source,structured))
      return {text:structured,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'whole-source-operational-roles'};
    // A deterministic structured result above is safe; a free-form native
    // request below is not permitted to reconsider a selected approved sense.
    // Continue through the same source-owned allowed-action transport as
    // ordinary text. Failure to realize that transport remains untranslated.
    // Native workers bind current approved source spans before decoding the
    // original source. Legacy protected marker language is never a valid
    // native source. Keep the legacy provider's no-raw protected route.
    if(!positiveSpanLocked||typeof __TRAINED_MOZILLA_NATIVE__!=='undefined'&&__TRAINED_MOZILLA_NATIVE__){
    const rawNatural=await call(source,'primary');
    const natural=rebindPrintedAbrasiveGrades(source,typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__?normalizeMozillaOperationalReading(source,rebindMozillaPrintedUnits(source,rawNatural)):rawNatural);
    const counts=new Map(),literalCounts=new Map();
    for(const token of spans){counts.set(token.value,(counts.get(token.value)??0)+1);if(token.old===token.value)literalCounts.set(token.old,(literalCounts.get(token.old)??0)+1);}
    const exactCount=(text,value)=>[...text.matchAll(new RegExp('(?<![A-Za-z0-9])'+literal(value)+'(?![A-Za-z0-9])','gu'))].length;
    const fixed=typeof natural==='string'&&[...literalCounts].every(([value,count])=>exactCount(natural,value)===count)?alignWholeSentence(natural,spans):null;
    let rest=fixed;
    if(fixed!==null&&[...counts].every(([value,count])=>exactCount(fixed,value)===count)){
      for(const value of counts.keys())rest=rest.replaceAll(value,' ');
      if(!/\p{Script=Latin}/u.test(rest)&&/\p{Script=Han}/u.test(rest)&&!modelIssues(fixed).length&&
         admitsDomainSentence(source,fixed)&&conditionScreen(source,fixed)&&exactBrandOrder(source,fixed))
       return {text:fixed,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'whole-source-reading-primary'};
    }
    observeLocalBodyModelFailure(modelFailureProbe,'natural-primary',typeof natural!=='string'||!natural.trim()?'draft-empty':!/[\p{Script=Han}]/u.test(natural)?'draft-no-target-script':'natural-reading-screen-rejected');
    return {text:source,caution,review:true,untranslated:true,issue:'natural-reading-screen-rejected'};
    }
  }

  const protectedInput=lockedTerminology?protect(source,terms):null;
  const prompt=protectedInput?(input===source?protectedInput.text:expand(protectedInput.text)):input;
  // First-pass natural-language reading, not a second request for a
  // marker-encoded source that the local model never learned to decode.
  // Closed descriptive and timed instruction shapes still have every
  // original anchor checked; unknown model identity and contextual data
  // contracts stay on their existing protected pathway.
  const timed=timedRecoveryContract(source,spans);
  const descriptive=source.length<=360&&/[.]$/u.test(source.trim())&&!/[!?;\r\n]/u.test(source.trim())&&
    (source.match(/[A-Za-z]+/gu)??[]).length>=6&&!preserveInstruction(source)&&
    !/\b(?:not|never|no|without|except|only|before|after|unless|until|if|when|while|must|shall|should|may|can|cannot|will|would|could|might|do|avoid|left|right|above|below|upward|downward|direction|open|close|remove|install|load|unload|tighten|loosen|apply|clean|wipe|scrub|rinse|wait)\b/iu.test(source);
  const naturalPrimary=!compactBudget.readingUsed&&lockedTerminology&&!positiveSpanLocked&&!lockedModel&&!contextual&&!scanLimit&&prompt!==input&&input===source&&
    (descriptive||timed)&&spans.length>0&&new Set(spans.map(x=>x.value)).size===spans.length;
  const checkedNatural=raw=>{
    // Literal tokens must survive the model byte-for-byte, rather than be
    // silently case/spacing-corrected by glossary alignment.
    if(typeof raw!=='string'||spans.some(t=>t.value===t.old&&[...raw.matchAll(new RegExp(literal(t.old),'gu'))].length!==1))return null;
    const fixed=alignWholeSentence(raw,spans);
    if(fixed===null||modelIssues(fixed).length||!admitsDomainSentence(source,fixed)||timed&&!acceptsTimedRecovery(timed,fixed))return null;
    let rest=fixed;
    for(const token of spans){
      const matches=[...rest.matchAll(new RegExp(literal(token.value),'gu'))];
      if(matches.length!==1)return null;
      rest=rest.replace(token.value,' ');
    }
    if(/\p{Script=Latin}/u.test(rest)||(rest.match(/\p{Script=Han}/gu)??[]).length<4||!/[。.!?]$/u.test(fixed))return null;
    return {text:fixed,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'whole-source-reading-primary'};
  };
  if(naturalPrimary){
    compactBudget.readingUsed=true;
    const natural=await call(source,'primary');
    const accepted=checkedNatural(natural);
    if(accepted)return accepted;
    observeLocalBodyModelFailure(modelFailureProbe,'natural-primary',typeof natural!=='string'||!natural.trim()?'draft-empty':!/[\p{Script=Han}]/u.test(natural)?'draft-no-target-script':'natural-reading-screen-rejected');
    // Only a distinct bounded protected request remains for this same
    // source. No silent acceptance of the rejected natural reading.
    if(timed){
      const compact=compactProtectedSentence(source,protectedInput);
      if(compact&&!compactBudget.used){
        compactBudget.used=true;
        let knownFailure=false;try{knownFailure=(await verifiedFailedAnchorRetry?.(compact.text))===true;}catch{}
        const fallback=knownFailure?null:restoreCompactSentence(await call(compact.text,'compact-retry'),compact);
        if(fallback!==null&&acceptsTimedRecovery(timed,fallback)&&!modelIssues(fallback).length&&admitsDomainSentence(source,fallback))
          return {text:fallback,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'compact-protected-whole'};
      }
      return {text:source,caution,review:true,untranslated:true,issue:'whole-source-instruction-unverified'};
    }
  }
  const raw=await call(prompt,'primary');
  const whole=protectedInput
    ? (typeof raw==='string'&&/\p{Script=Han}/u.test(raw)&&!badRepeat(raw)?restore(raw,protectedInput.seq):null)
    : alignWholeSentence(raw,spans);
  // Closed ordinary descriptive shape only. All existing primary,
  // protected, numeric, role and retry guards remain unchanged.
  if(whole===null&&!lockedTerminology&&!contextual&&!scanLimit&&input===source&&descriptive){
    const nested=alignNestedDescriptiveGlossary(source,raw,spans);
    if(nested!==null&&!modelIssues(nested).length&&admitsDomainSentence(source,nested))
      return {text:nested,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:'natural-nested-exact-alignment'};
  }
  const failedDraftReason=()=>{
    if(typeof raw!=='string'||!raw.trim())return 'draft-empty';
    if(leakedMarker(raw)||badRepeat(raw))return 'protected-anchor-unmatched';
    const comparable=text=>text.trim().replace(/\s+/gu,' ').toLowerCase();
    if(!/\p{Script=Han}/u.test(source)&&[source,input].some(x=>comparable(x)===comparable(raw)))return 'draft-source-echo';
    if(!/\p{Script=Han}/u.test(raw))return 'draft-no-target-script';
    return 'protected-anchor-unmatched';
  };
  const primaryIssues=whole===null?[failedDraftReason()]:modelIssues(whole);
  if(contextual&&whole!==null&&!acceptsContextualDataRetry(contextual,whole))primaryIssues.push('data-intent-unverified');
  if(scanLimit){
    const fixed=renderScanStepHeight(scanLimit);
    if(verifyCanonicalScanStepHeight(source,fixed)&&!translationIssues(source,fixed,fromPage).length){
      return {text:fixed,caution:true,review:true,verifiedProcedure:true,untranslated:false,retryKind:'verified-scan-step-height'};
    }
    return {text:source,caution:true,review:true,untranslated:true,issue:primaryIssues[0]??'scan-step-limit-unverified'};
  }
  if(!primaryIssues.length)return {text:whole,caution,review:false};
  const primarySubtype=modelFailureProbe&&primaryIssues[0]==='protected-anchor-unmatched'&&whole===null?anchorFailureSubtype(raw,protectedInput):null;
  observeLocalBodyModelFailure(modelFailureProbe,lockedTerminology?'protected-primary':'primary',primaryIssues[0],primarySubtype);

  // A failed closed-shape data action gets at most one optional local
  // contextual inference. The rendered target is never accepted solely
  // because it has Han text and the same printed number.
  if(contextual){
    const accept=draft=>{
      if(!acceptsContextualDataRetry(contextual,draft))return null;
      const fixed=alignWholeSentence(draft,spans);
      return fixed!==null&&!translationIssues(source,fixed,fromPage).length
        &&acceptsContextualDataRetry(contextual,fixed)?fixed:null;
    };
    if(typeof contextualRetry==='function'){
      let draft;
      try{draft=await contextualRetry(contextual.request);}catch{}
      const fixed=accept(draft);
      if(fixed!==null)return {text:fixed,caution,review:true,untranslated:false,retryKind:'contextual-data-retention'};
    }
    const fixed=accept(composeVerifiedDataRetry(contextual));
    if(fixed!==null)return {text:fixed,caution,review:true,untranslated:false,retryKind:'verified-data-retention'};
    return {text:source,caution,review:true,untranslated:true,issue:primaryIssues[0]};
  }
  // A lost/duplicated protected anchor is common in local MT. Retry the
  // complete source with a short distinct encoding, never an isolated
  // English gap or a bare equipment name. Preserve the same provider and
  // existing full-source domain, numeric, trademark and condition gates.
  const retryCompact=async (protectedSource,failedRaw,strictTimed=null)=>{
    if(compactBudget.used)return null;
    const compact=compactProtectedSentence(source,protectedSource,legacyPaddingDamage(failedRaw,protectedSource));
    if(!compact)return null;
    compactBudget.used=true;
    const retryInput=input===source?compact.text:expand(compact.text);
    let knownFailure=false;
    try{knownFailure=(await verifiedFailedAnchorRetry?.(retryInput))===true;}catch{}
    const retry=knownFailure?null:await call(retryInput,'compact-retry');
    const fixed=restoreCompactSentence(retry,compact);
    // The new source-qualified encoding must not lose a printed
    // condition or negation even if marker restoration itself succeeds.
    const cues=[[/\bbefore\b/iu,/(?:之前|以前|前)/u],[/\bafter\b/iu,/(?:之後|以後|後)/u],[/\buntil\b/iu,/(?:直到|直至|為止|待|等到)/u],[/\bunless\b/iu,/除非/u],[/\b(?:when|while)\b/iu,/(?:當|之時|時|期間|同時)/u],[/\bif\b/iu,/(?:如果|若|假如|倘若)/u],[/\b(?:not|never|without)\b/iu,/(?:不|勿|未|無|禁止|別)/u]];
    // A positive leading maintenance imperative must not become optional
    // or explicitly negated. Inspect only the matching action verb, not
    // incidental 不 in a material name or in a different source condition.
    const action=source.trim().match(/^(?:please\s+)?(inspect|check|clean|wipe|scrub|rinse|remove|install|place|load|unload|wait|close|open|tighten|loosen|replace|apply|use)\b/iu)?.[1]?.toLowerCase();
    const actionZh={inspect:'(?:檢查|檢視|查看|檢驗|確認)',check:'(?:檢查|檢視|查看|檢驗|確認)',clean:'(?:清潔|清洗)',wipe:'(?:擦拭|擦)',scrub:'(?:刷洗|擦洗|研磨)',rinse:'(?:沖洗|清洗)',remove:'(?:移除|拆除|取下|拆卸)',install:'(?:安裝|裝設)',place:'(?:放置|置入|放入)',load:'(?:裝載|裝入)',unload:'(?:卸載|卸下)',wait:'(?:等待|等候)',close:'(?:關閉|關上)',open:'(?:打開|開啟)',tighten:'(?:鎖緊|擰緊|緊固)',loosen:'(?:鬆開|放鬆)',replace:'(?:更換|替換)',apply:'(?:施加|塗抹|塗佈|塗上)',use:'(?:使用|採用)'};
    const optionalAction=action&&new RegExp('(?:不(?:需要|必要|應|必|須|需|用|要|會|能|可)?|無(?:需要|必要|需|須|法)|毋(?:須|庸)|免(?:於)?|勿|未)(?:\\s*(?:再度|再次|再|進行|執行|做|去)){0,2}\\s*'+actionZh[action],'u');
    const letterCues=fixed!==null&&(!optionalAction||!optionalAction.test(fixed))&&cues.every(([en,zh])=>!en.test(source)||zh.test(fixed))&&
      !(/\bbefore\b/iu.test(source)&&!/\bafter\b/iu.test(source)&&/(?:之後|以後|後才)/u.test(fixed))&&
      !(/\bafter\b/iu.test(source)&&!/\bbefore\b/iu.test(source)&&/(?:之前|以前)/u.test(fixed))&&
      !(!/\b(?:not|never|without|no)\b/iu.test(source)&&/(?:請勿|不得|禁止|不要)/u.test(fixed));
    return fixed!==null&&(!compact.letter||letterCues)&&(!strictTimed||acceptsTimedRecovery(strictTimed,fixed))&&!modelIssues(fixed).length&&admitsDomainSentence(source,fixed)
      ?{text:fixed,caution,review:true,verifiedProcedure:false,untranslated:false,retryKind:compact.letter?'letter-protected-whole':'compact-protected-whole'}:null;
  };
  // A provider returning its exact ASCII protected request is a concrete
  // failed inference, not a reading. Retry only this exact echo (not an
  // arbitrary untranslated sentence or a malformed marker), using the same
  // one-shot compact plan and all existing acceptance checks.
  const exactProtectedEcho=(draft,request)=>typeof draft==='string'&&
    !/\p{Script=Han}/u.test(draft)&&!badRepeat(draft)&&draft.trim()===request.trim();
  if(lockedTerminology&&(whole===null&&primaryIssues[0]==='protected-anchor-unmatched'||
     primaryIssues.includes('changed-trademark'))&&typeof raw==='string'&&!badRepeat(raw)&&
     (/[\p{Script=Han}]/u.test(raw)||exactProtectedEcho(raw,prompt))){
    const repaired=await retryCompact(protectedInput,raw);
    if(repaired)return repaired;
  }
  // A failed full paragraph gets one case-normalized retry, not another
  // whole page pass. Judge it against the original, not against the rewrite.
  if((!lockedTerminology||lockedModel)&&(fromPage||documentMaintenanceContext)&&input===source){
    // Keep original model/glossary markers during the existing bounded
    // all-uppercase prose retry. Never retry the same unprotected name.
    const normalized=lockedModel?retrySentenceCase(protectedInput.text,[]):retrySentenceCase(input,spans);
    if(normalized){
      const retry=await call(normalized,'case-retry');
      const restored=lockedModel
       ?(typeof retry==='string'&&/\p{Script=Han}/u.test(retry)&&!badRepeat(retry)?restore(retry,protectedInput.seq):null)
       :alignWholeSentence(retry,spans);
      if(restored!==null&&!modelIssues(restored).length)
        return {text:restored,caution,review:true};
    }
  }
  if(!lockedTerminology&&spans.length){
    const z=protect(source,terms);
    const retryInput=input===source?z.text:expand(z.text);
    let knownFailure=false;
    try{knownFailure=(await verifiedFailedAnchorRetry?.(retryInput))===true;}catch{}
    const retry=knownFailure?null:await call(retryInput,'anchor-retry');
    const fixed=retry?.trim()&&!badRepeat(retry)&&/[\p{Script=Han}]/u.test(retry)?restore(retry,z.seq):null;
    if(fixed!==null&&!modelIssues(fixed).length)return {text:fixed,caution,review:true};
    if(knownFailure||exactProtectedEcho(retry,retryInput)||
       typeof retry==='string'&&/[\p{Script=Han}]/u.test(retry)&&!badRepeat(retry)&&
       (fixed===null||modelIssues(fixed).includes('changed-trademark'))){
      const repaired=await retryCompact(z,retry);
      if(repaired)return repaired;
    }
  }
  // Previously a blank locked response could never reach the compact
  // transport. Try exactly one still-unused bounded whole protected request,
  // with stricter action/time/negation checks for this closed source shape.
  if(timed&&!compactBudget.used&&primaryIssues.some(x=>['draft-empty','draft-no-target-script','english-clause-left'].includes(x))){
    const recovered=await retryCompact(protectedInput??protect(source,terms),raw,timed);
    if(recovered)return recovered;
  }
  // Retry only whole standalone sentences, and only once after the full context
  // failed. A single failed sentence rejects the merged candidate.
  if(allowSentenceRetry){
    const sentences=independentSentences(source);
    if(sentences.length){
      const result=[];
      for(const sentence of sentences){
        const part=await renderText(sentence,terms,(text,reason)=>call(text,reason==='primary'?'sentence-retry':reason),{maintenanceContext:fromPage,allowSentenceRetry:false,chamberScope,verifiedFailedAnchorRetry,nativePageLines,nativeDocumentLines,cassetteFeedContext,modelFailureProbe:childLocalBodyFailureProbe(modelFailureProbe,'sentence-retry'),[compactRetryBudgetKey]:compactBudget});
        if(part.untranslated||!/[\p{Script=Han}]/u.test(part.text))break;
        result.push(part);
      }
      const text=result.map(p=>p.text).join(' ');
      if(result.length===sentences.length&&!modelIssues(text).length)
        return {text,caution:caution||result.some(p=>p.caution),review:true,untranslated:false};
    }
  }
  // An ordinary "ensure to …" directive can be retried as the same
  // complete imperative. Keep the force, object, order, and every value:
  // never drop a condition, restriction or noun phrase to force a result.
  const rewritten=allowInstructionRetry&&fromPage&&source.trim().match(/^ensure to\s+((?:clean|scrub|wipe|rinse|inspect|check|remove|place)\b.{9,320})$/iu);
  if(rewritten&&!/\b(?:unless|not|never|no|except|only|before|after|until|without|do not)\b/i.test(rewritten[1])){
    const body=rewritten[1][0].toUpperCase()+rewritten[1].slice(1);
    const retry=await renderText(body,terms,(text,reason)=>call(text,reason==='primary'?'instruction-retry':reason),{maintenanceContext:fromPage,allowSentenceRetry:false,allowInstructionRetry:false,chamberScope,verifiedFailedAnchorRetry,modelFailureProbe:childLocalBodyFailureProbe(modelFailureProbe,'instruction-retry'),[compactRetryBudgetKey]:compactBudget});
    if(!retry.untranslated&&/\p{Script=Han}/u.test(retry.text)){
      const marked=/^(?:務必|必須)/u.test(retry.text)?retry.text:'務必'+retry.text;
      if(!modelIssues(marked).length)return {text:marked,caution,review:true};
    }
  }
  // Never translate isolated gaps: without their object or condition they can invert the operation.
  let explained=source;
  for(const token of [...spans].reverse())explained=explained.slice(0,token.start)+token.value+explained.slice(token.end);
  observeLocalBodyTerminalSubtype(modelFailureProbe,source,primaryIssues[0],primarySubtype);
  return {text:explained,caution,review:true,untranslated:true,issue:primaryIssues[0]};

}
// Revalidate saved PDF procedure text independently, without a model. Do
// not trust a snapshot to label arbitrary operation prose as verified.
export async function verifySavedProcedure(source,candidate,terms,options={}){
 const rinse=readVerifiedRinseOutcome(source);
 if(rinse)return rinse.includes(candidate);
 if(readScanStepHeightContract(source))
   return verifyCanonicalScanStepHeight(source,candidate)&&!translationIssues(source,candidate,options.maintenanceContext).length;
 try{
   const result=await renderText(source,terms,()=>{throw Error('Not a verified procedure');},options);
   // The historical exact target remains acceptable for its existing
   // receipt. A different current target must be the independently
   // reproducible user-approved lexical projection of that same reading.
   return result.verifiedProcedure===true&&(result.text===candidate||!result.review&&!result.issue&&!result.untranslated&&projectRequiredTerminology(source,result.text,terms)===candidate);
 }catch{return false;}
}
// Reusable automatic memory has a stricter contract than document-local
// rendering. Reprove with the bundled glossary, no source-neighbor evidence,
// and no inference; arbitrary current/custom terms cannot certify themselves.
export async function verifyAutomaticRelation(source,candidate,terms,options={}){
 if(typeof source!=='string'||typeof candidate!=='string'||readNativeTypedRole(source)?.occurrenceOnly===true||!(options.automaticMemoryScope??options.documentScope)||
    !admitsDomainSentence(source,candidate)||translationIssues(source,candidate,true).length)return false;
 const scope=options.automaticMemoryScope??options.documentScope,profile=scope.startsWith('litho:')?'litho':'fab';
 const edition=scope.match(/^(?:fab|litho):edition-local-([a-f0-9]{64})$/u);
 // Exact-edition automatic reuse is still a deterministic two-probe
 // relation. It cannot certify a model draft or an arbitrary title.
 if(edition&&(options.documentDigest!==edition[1]||!/[.!?]$/u.test(source.trim())||/[\ufffd\u0000-\u0008]/u.test(source)||!printedNumericInvariant(source,candidate).exact))return false;
 const prove=async(map,ctx)=>{
  let invoked=false;
  try{
   const r=await renderText(source,map,()=>{invoked=true;throw Error('Automatic relations cannot use inference');},ctx);
   return !invoked&&r.verifiedProcedure===true&&!r.review&&!r.issue&&!r.untranslated&&!r.pageBoundRecovery&&r.text===candidate;
  }catch{return false;}
 };
 return await prove(terms,edition?{...options,documentScope:null}:options)&&await prove(parseGlossary(defaultTerms(profile)),{documentScope:edition?null:scope});
}
// Fields often have one or two mixed-case words, so a prose length
// threshold cannot identify them. Recognize reviewed field names and short
// colon-delimited multiword labels; numeric/code-only input remains literal.
function missingDisplayField(source,candidate){
 const s=source.normalize('NFKC').trim();
 const lead=s.match(/^([a-z][a-z /]{2,44}?)(?:\s*\([^()]{1,8}\))?\s*:\s*(?:[0-9.]+)?$/iu)?.[1]?.trim();
 const key=(lead??s).toLowerCase().replace(/\s+/gu,' ');
 const known=/^(?:recovery time|interval|stylus radius|load|unload|date\s*\/\s*rev\.?|rev\.?\s*\/\s*date)$/u.test(key);
 const generic=Boolean(lead&&/^[A-Za-z]{3,}(?: +[A-Za-z]{3,}){1,3}$/u.test(lead));
 if(!known&&!generic)return false;
 const bare=candidate.normalize('NFKC').replace(/\([^()]*\)/gu,' ').trim();
 return !/\p{Script=Han}/u.test(bare)||
   new RegExp('^'+literal(lead??s)+'(?=$|[^A-Za-z])','iu').test(bare);
}

// Audit on final output, independently of page-complete counters. This is
// an exception detector, not a claim that a model translation is correct.
export function untranslatedParagraphs(sections){
 const out=[];
 for(const [si,s] of sections.entries())for(const [ui,source] of (s.lines??[]).entries()){
  const candidate=s.result?.[ui]??'';
  const words=source.match(/[A-Za-z]+/gu)??[];
  const action=/\b(?:ensure|must|do|never|allow|run|close|use|repeat|scrub|wipe|rinse|clean|place|remove|check|install|wait|verify|press|until|before|after)\b/iu;
  const writtenLabel=/^[A-Z]{3,}(?:[ \t]+[A-Z]{3,})+[:.]?$/u.test(source.trim());
  const prose=words.length>=4&&words.some(w=>/^(?:the|with|before|after|from|of|will|may|has|a|is|are|in|on)$/iu.test(w));
  const missing=words.length>0&&!candidate.trim();
  const unchanged=candidate.trim().toLowerCase()===source.trim().toLowerCase();
  if(s.unresolved?.[ui]||missing||missingDisplayField(source,candidate)||unchanged&&(writtenLabel||prose)||hasUntranslatedMaintenanceHeading(source,candidate)||words.length>=4&&action.test(source)&&
    (!/\p{Script=Han}/u.test(candidate)||translationIssues(source,candidate,true).includes('english-clause-left'))){
   out.push({section:si+1,unit:ui+1});
  }
 }
 return out;
}
export function draftSuffix(sections,overflowCount){
  if(overflowCount)return '_繁中_有待排版';
  return sections.some(x=>x.review)?'_繁中_待校對':'_繁中';
}
export const escapeHTML = s => String(s).replace(/[&<>"']/gu,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function makeExport(file,sections,excerpt=false) {
  const esc=escapeHTML;
  return '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+esc(file)+' · 繁中閱讀版</title><style>body{max-width:850px;margin:2rem auto;padding:0 1.2rem;font:16px/1.65 system-ui;color:#18312f}section{border-top:1px solid #bccbc8;padding:1rem 0}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}summary{cursor:pointer}aside{color:#8f4816}@media print{section{break-inside:auto}details{display:none}}</style><h1>'+esc(file)+' · '+(excerpt?'測試試譯':'繁中閱讀版')+'</h1><p>機器翻譯僅供閱讀。實際作業依現行核准手冊/SOP。'+(excerpt?'這不是整份文件。':'')+'</p>'+sections.map((s,i)=>'<section><h2 id="s'+(i+1)+'">'+esc(s.label)+'</h2>'+(s.review||s.caution?'<aside>請對照原文'+(s.review?'：術語保護後重新拆句':'：含安全、條件或規格用語')+'</aside>':'')+'<pre>'+esc(s.result.join('\n'))+'</pre><details><summary>原文</summary><pre>'+esc(s.lines.join('\n'))+'</pre></details></section>').join('')+'</html>';
}
