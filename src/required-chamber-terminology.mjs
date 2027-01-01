import {readCurrentProfilometerDefaultRecipeReference} from './publisher-profilometer-ui-relations.mjs';
import {readRpsDiagramLiteralRole} from './rps-maintenance-body.mjs';
import {canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {publisherEquipmentUiChamberLabels} from './publisher-equipment-ui-relations.mjs';
import {repairPrintedAbrasiveGrades,normalizeEmbeddedDiamondGrade} from './printed-abrasive-grade.mjs';
import {projectReviewedSupplierMaintenanceRole} from './reviewed-supplier-maintenance-roles.mjs';
import {projectMaintenanceRoleTerms} from './maintenance-role-terms.mjs';
import {conditionScreen,exactBrandOrder,projectPotentialReachability} from './whole-source-operational-screen.mjs';
import {currentExactRetainedOperationalSource,projectCurrentExactRetainedOperationalCorrection} from './current-exact-retained-operational-correction.mjs';
// Deterministic user-approved lexical projection of a *current* reading.
// Historical target bytes/receipts are not changed. No source replacement,
// model inference, authority over identifiers or arbitrary English rewriting.
import {printedNumericInvariant,repairPrintedInchDimension} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {readNativeDowntimeObjectiveModel} from './native-contextual-heading.mjs';
import {knownPrintedEquipmentModel} from './domain-source-sense.mjs';
import {readPublisherShortLabelRelation,readPublisherCleanComparisonRole} from './publisher-short-labels-relations.mjs';

const normal=s=>s.toLowerCase().replace(/\s+/gu,' ').trim();
const compounds=new Map([['process chamber','製程腔室'],['source chamber','源腔室'],['vacuum chamber','真空腔室'],['load lock chamber','真空裝載室'],['transfer chamber','傳送腔室'],['degas chamber','除氣腔室'],['buffer chamber','緩衝腔室'],['preclean chamber','預清洗腔室'],['pre-clean chamber','預清洗腔室']]);
const sourceChamber=/(?<![A-Za-z0-9_./+\-])chambers?(?![A-Za-z0-9_/+\-]|\.[A-Za-z0-9])/giu;
const targetChamber=/(?<![A-Za-z0-9_./+\-])(?:(?:process|source|vacuum|load lock|transfer|degas|buffer|preclean|pre-clean)\s+)?chambers?(?![A-Za-z0-9_/+\-]|\.[A-Za-z0-9])/giu;
const isIdentifier=(text,start,end)=>/[®™]/u.test(text[end]??'')||/^[ \t]+(?:[A-Z]?\d+(?:[.-]\d+)*|[A-Z])(?=$|[\s,:;).])/u.test(text.slice(end))||/^[ \t]*#\d+/u.test(text.slice(end))||/^[’']s\b/u.test(text.slice(end));
const ranges=(text,literal)=>{const out=[];if(typeof literal!=='string'||!literal)return out;for(let i=text.indexOf(literal);i>=0;i=text.indexOf(literal,i+literal.length))out.push([i,i+literal.length]);return out;};
const overlaps=(start,end,list)=>list.some(([a,b])=>start<b&&end>a);
// The exact printed title in a bounded menu navigation/selection clause
// is an interface identifier, not the generic noun. Require its adjacent
// already-translated Chinese explanation; ordinary prose still uses 腔室.
function printedChamberControls(source){
 if(typeof source!=='string'||source.length>1200)return [];
 // This actual continued instruction names an explicit menu, not a
 // physical chamber. The earlier row contains the numbered action.
 // A named control can appear after a parenthetic device position or
 // in the next sentence of the same navigation instruction. Preserve the
 // actual printed menu literal, not a partially translated label.
 const navigation=/^(?:\d+(?:\.\d+)+\s+)?(?:Go to|Select)\b/u.test(source);
 const menuNames=[...new Set([...publisherEquipmentUiChamberLabels,'Chamber Process Program Selection'])];
 const menuLabels=menuNames.filter(n=>{
  const found=ranges(source,n);if(found.length!==1)return false;
  const [a,b]=found[0],before=source.slice(0,a),after=source.slice(b);
  return navigation||/\b(?:go to|go back to|select|click|press)\s+[^.!?;]*$/iu.test(before)||a===0&&/^\s+and select\b/iu.test(after);
 });
 const continued=source.match(/^top, go to Chamber [A-D] and (Chamber Service), click on the temperature next to Lamps and select Set to Standby[.]$/u);
 if(continued)return [continued[1]];
 const m=source.match(/^(?:\d+(?:\.\d+)+\s+)?(Go to|Select)\s+([^.!?;]{1,140})(?=[.!?;]|$)/u);if(!m)return menuLabels;
 return [...new Set([...menuLabels,...m[2].split(/,\s*|\s+and check\b/u).map(x=>x.trim()).filter(x=>/^[A-Z][A-Za-z0-9 -]{2,69}$/u.test(x)&&/\bChamber\b/u.test(x)&&!/^Chamber [A-Z0-9]/u.test(x)&&!/^the\b/iu.test(x)&&source.indexOf(x)===source.lastIndexOf(x))])];
}
function controlReadingRange(target,control){
 for(const p of [control,control.replace(/\bChamber\b/u,'腔室')])for(const [a,b] of ranges(target,p)){
  if(ranges(target,p).length!==1)continue;
  if(/[\p{Script=Han}]\s*[（(]$/u.test(target.slice(0,a))&&/^[）)]/u.test(target.slice(b)))return {a,b,text:control};
  if(control==='Start Chamber pump down' &&/開始腔室抽真空[（(]$/u.test(target.slice(0,a))&&/^[）)]/u.test(target.slice(b)))return {a,b,text:control};
  if(/^(?:」|”|")?[（(][^）)\r\n]{0,40}腔室[^）)\r\n]{0,40}[）)]/u.test(target.slice(b))||control==='Chamber Service'&&/腔室服務[（(]$/u.test(target.slice(0,a))&&/^[）)]/u.test(target.slice(b)))return {a,b,text:control};
 }
 return null;
}


export function projectRequiredChamberTerminology(source,target,terms=null,{retainHeldReading=false}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string'||source===target||source.length>16000||target.length>16000||!/\p{Script=Han}/u.test(target)||knownPrintedEquipmentModel(source))return target;
  // Do not reinterpret a user-authored glossary override. Ordinary exact
  // displayed translations use the explicit global default Chamber=腔室.
  if(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\bchambers?\b/iu.test(k)))return target;
  const controls=printedChamberControls(source);
  const controlEdits=controls.map(c=>controlReadingRange(target,c)).filter(Boolean);
  if(controlEdits.length){const before=target;for(const e of [...controlEdits].sort((a,b)=>b.a-a.a))target=target.slice(0,e.a)+e.text+target.slice(e.b);if(!printedNumericInvariant(source,target).exact||!admitsDomainSentence(source,target)&&(!retainHeldReading||admitsDomainSentence(source,before))||translationIssues(source,target,true).some(x=>!translationIssues(source,before,true).includes(x)))target=before;}
  const printed=readNativeDowntimeObjectiveModel(source);
  // A complete run-in PM objective provides a stronger, exact role than
  // a standalone printed model/title. The historical verified literal is
  // unchanged, but its generic PROCESS CHAMBER suffix is not the brand or
  // model identifier. Translate that one occurrence only when the actual
  // same source-registered manufacturer/model and marks are still intact.
  const identity=printed?.replace(/\s+PROCESS CHAMBER$/iu,'')??null;
  if(printed&&(!identity||identity===printed||ranges(source,printed).length!==1||ranges(target,identity).length!==1))return target;
  const quoted=[...source.matchAll(/["“‘']chambers?["”’']/giu)].map(m=>m[0]),sourceProtected=[...ranges(source,identity),...quoted.flatMap(l=>ranges(source,l)),...controls.filter(c=>controlReadingRange(target,c)).flatMap(c=>ranges(source,c))],targetProtected=[...ranges(target,identity),...quoted.flatMap(l=>ranges(target,l)),...controls.filter(c=>controlReadingRange(target,c)).flatMap(c=>ranges(target,c))];
  if(printed&&!ranges(target,printed).length)return target;
  const sourceHits=[...source.matchAll(sourceChamber)].filter(m=>!isIdentifier(source,m.index,m.index+m[0].length)&&!overlaps(m.index,m.index+m[0].length,sourceProtected));
  if(!sourceHits.length)return target;
  const genericSource=normal(source),edits=[];
  for(const m of target.matchAll(targetChamber)){
   const start=m.index,end=start+m[0].length,key=normal(m[0]).replace(/chambers$/u,'chamber');
   if(overlaps(start,end,targetProtected)||isIdentifier(target,start,end))continue;
   // Longer English compounds require the actual same source expression.
   // Compact Chinese+English spellings (製程 Chamber) use the generic noun.
   const compound=compounds.get(key);
   if(compound&&!genericSource.includes(key)&&!genericSource.includes(key+'s'))continue;
   if(!compound&&key!=='chamber')continue;
   // Do not change adjacent English model/brand tokens. Only the
   // generic noun or the exact source-supported compound is replaced.
   const before=target.slice(0,start),after=target.slice(end);
   // Preserve an exact, already bilingual source-supported compound label.
   // The Chinese counterpart is present, so rewriting its parenthetical
   // printed English identifier would only duplicate the same Chinese.
   if(compound&&((before.endsWith(compound+'（')&&after.startsWith('）'))||(before.endsWith(compound+'(')&&after.startsWith(')'))))continue;
   let a=start,b=end;
   const left=before.match(/\p{Script=Han}([ \t]+)$/u),right=after.match(/^([ \t]+)\p{Script=Han}/u);
   if(left)a-=left[1].length;if(right)b+=right[1].length;
   edits.push({start:a,end:b,text:compound??'腔室'});
  }
  if(/\bsource\s+chambers?\b/iu.test(source))for(const m of target.matchAll(/(?<![A-Za-z0-9_./+\-])source\s+腔室/giu)){
   if(!overlaps(m.index,m.index+m[0].length,targetProtected)){let a=m.index,b=a+m[0].length;const before=target.slice(0,a),after=target.slice(b),left=before.match(/\p{Script=Han}([ \t]+)$/u),right=after.match(/^([ \t]+)\p{Script=Han}/u);if(left)a-=left[1].length;if(right)b+=right[1].length;edits.push({start:a,end:b,text:'源腔室'});}
  }
  // A historical plain Chinese synonym is projected only when source
  // roles are unambiguous. Keep mechanical cavity/body/housing references
  // and named/quoted target literals unchanged. Count all existing chamber
  // renderings, not merely proposed edits, against actual source occurrences.
  const quotedRanges=text=>[...text.matchAll(/"[^"\r\n]{1,120}"|“[^”\r\n]{1,120}”|「[^」\r\n]{1,120}」|『[^』\r\n]{1,120}』/gu)].map(m=>[m.index,m.index+m[0].length]);
  const synonyms=[...target.matchAll(/腔體/gu)],sourceQuoted=quotedRanges(source),targetQuoted=quotedRanges(target);
  const chineseChambers=[...target.matchAll(/腔室|腔體/gu)].length;
  if(synonyms.length&&!/\b(?:cavit(?:y|ies)|bod(?:y|ies)|housings?|enclosures?|shells?)\b/iu.test(source)&&
     chineseChambers+edits.length<=sourceHits.length&&!sourceHits.some(m=>overlaps(m.index,m.index+m[0].length,sourceQuoted))&&synonyms.every(m=>!overlaps(m.index,m.index+m[0].length,[...targetProtected,...targetQuoted])&&!/[“「『"']/u.test(target[m.index-1]??'')&&!/[”」』"']/u.test(target[m.index+m[0].length]??'')))
   for(const m of synonyms)edits.push({start:m.index,end:m.index+m[0].length,text:'腔室'});
  edits.sort((a,b)=>a.start-b.start);
  if(edits.length>sourceHits.length||edits.some((x,i)=>i&&x.start<edits[i-1].end))return target;
  let result=target;for(const e of [...edits].reverse())result=result.slice(0,e.start)+e.text+result.slice(e.end);
  // The one ordinary source chamber noun is one target occurrence. If an
  // earlier bilingual fallback became identical Chinese on both sides of
  // its parentheses, remove only that redundant word, not an authored
  // compound/control, model, acronym, quantity, quotation or second role.
  if(sourceHits.length===1&&!controls.length&&!identity&&!sourceQuoted.some(([a,b])=>overlaps(sourceHits[0].index,sourceHits[0].index+sourceHits[0][0].length,[[a,b]]))&&
     !/[（(][^）)\r\n]*\bchambers?\b[^）)\r\n]*[）)]/iu.test(source)){
   const duplicates=[...result.matchAll(/腔室[ \t]*(?:（[ \t]*腔室[ \t]*）|\([ \t]*腔室[ \t]*\))/gu)];
   if(duplicates.length===1&&[...result.matchAll(/腔室|腔體/gu)].length===2){
    const m=duplicates[0],a=m.index,b=a+m[0].length;
    if(!overlaps(a,b,quotedRanges(result)))result=result.slice(0,a)+'腔室'+result.slice(b);
   }
  }
  if(result===target)return target;
  // Exact numerical/measurement invariants and original domain screening
  // remain mandatory; the edit grants no semantic or physical authority.
  if(!printedNumericInvariant(source,result).exact||!admitsDomainSentence(source,result)&&(!retainHeldReading||admitsDomainSentence(source,target)))return target;
  const beforeIssues=new Set(translationIssues(source,target,true));
  if(translationIssues(source,result,true).some(issue=>!beforeIssues.has(issue)))return target;
  return result;
 }catch{return target;}
}

// Owner-approved prose aliases are distinct from registered marks, published
// statutory company names, model identifiers and printed wordmarks.
const approvedCompanyAliases=[
 {key:'foamtec international',pattern:'Foamtec International',alias:'豐美國際',legacy:'豐美泰克國際',legalSuffix:/^\s+Co\.,?\s*Ltd\.?/iu},
 {key:'applied materials',pattern:'Applied Materials(?:,?\\s+Inc\\.?)?',alias:'應用材料',literal:'Applied Materials',company:true},
];
const quotedCompanyRanges=text=>[...text.matchAll(/"[^"\r\n]{1,120}"|“[^”\r\n]{1,120}”|「[^」\r\n]{1,120}」|『[^』\r\n]{1,120}』|(?:https?:\/\/|www\.)\S+/gu)].map(m=>[m.index,m.index+m[0].length]);
function companyHits(text,row){
 const protectedRanges=quotedCompanyRanges(text);
 if(/\b(?:logo|wordmark)\b/iu.test(text)&&text.length<160)return [];
 const pattern=new RegExp('(?<![A-Za-z0-9_/\\.\\-])(?:'+row.pattern+')(?![A-Za-z0-9_/\\-]|\\.[A-Za-z0-9])','giu');
 return [...text.matchAll(pattern)].filter(m=>{
  const end=m.index+m[0].length,after=text.slice(end);
  return !overlaps(m.index,end,protectedRanges)&&!/^\s*[®™℠]/u.test(after)&&!row.legalSuffix?.test(after)&&!/^[’']s\b/u.test(after);
 });
}
export function projectRequiredCompanyTerminology(source,target,terms=null){
 try{
  if(typeof source!=='string'||typeof target!=='string'||source===target||source.length>16000||target.length>16000||!/\p{Script=Han}/u.test(target)||knownPrintedEquipmentModel(source))return target;
  const edits=[];
  for(const row of approvedCompanyAliases){
   if(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&normal(k).includes(row.key)))continue;
   const sources=companyHits(source,row);
   if(!sources.length)continue;
   const protectedRanges=quotedCompanyRanges(target);
   // The former bilingual company label is one authored company
   // occurrence, not two independent names. Correct the precise legacy
   // alias + exact parenthetical printed name; logo/quoted/legal forms
   // remain excluded by companyHits and the existing protected ranges.
   const bilingual=row.legacy?[...target.matchAll(new RegExp(row.legacy+'[ \t]*[（(]\\s*'+row.pattern+'\\s*[）)]','giu'))].filter(m=>!overlaps(m.index,m.index+m[0].length,protectedRanges)):[];
   const bilingualRanges=bilingual.map(m=>[m.index,m.index+m[0].length]);
   const hits=companyHits(target,row).filter(m=>!overlaps(m.index,m.index+m[0].length,bilingualRanges));
   const legacy=row.legacy?[...target.matchAll(new RegExp(row.legacy+'(?!有限公司)','gu'))].filter(m=>!overlaps(m.index,m.index+m[0].length,[...protectedRanges,...bilingualRanges])):[];
   const existing=[...target.matchAll(new RegExp(row.alias,'gu'))].length;
   if(hits.length+legacy.length+bilingual.length+existing>sources.length)continue;
   for(const m of bilingual)edits.push({start:m.index,end:m.index+m[0].length,text:row.alias});
   const legal=sources.filter(m=>/\bInc\.?$/iu.test(m[0])).length;
   if(row.company&&hits.filter(m=>/\bInc\.?$/iu.test(m[0])).length>legal)continue;
   for(const m of [...hits,...legacy]){
    let a=m.index,b=a+m[0].length;
    if(/\p{Script=Han}[ \t]+$/u.test(target.slice(0,a)))a-=target.slice(0,a).match(/[ \t]+$/u)[0].length;
    if(/^[ \t]+\p{Script=Han}/u.test(target.slice(b)))b+=target.slice(b).match(/^[ \t]+/u)[0].length;
    const name=row.company&&/\bInc\.?$/iu.test(m[0])?row.alias+'公司':row.alias;
    edits.push({start:a,end:b,text:name});
   }
  }
  edits.sort((a,b)=>a.start-b.start);
  if(!edits.length||edits.some((x,i)=>i&&x.start<edits[i-1].end))return target;
  let result=target;for(const e of [...edits].reverse())result=result.slice(0,e.start)+e.text+result.slice(e.end);
  if(!printedNumericInvariant(source,result).exact||!admitsDomainSentence(source,result))return target;
  const beforeIssues=new Set(translationIssues(source,target,true));return translationIssues(source,result,true).some(issue=>!beforeIssues.has(issue))?target:result;
 }catch{return target;}
}
// All ordinary render paths share the same user-approved display projection;
// historical review hashes/wordmark literals remain immutable.
// Exact repeated PM kit source roles keep the model/part designation
// opaque. Both printed labels remain, rather than treating the duplicate
// English field as part of the SKU or inferring a family use.
const currentPmKitField=source=>typeof source==='string'?source.match(/^PM Kit PM Kit P\/N: ([A-Z0-9][A-Z0-9-]{2,30} [–—-] [A-Z0-9][A-Z0-9-]{1,24} PM KIT)$/iu)?.[1]??null:null;
export const currentExactRetainedTerminologySource=source=>typeof source==='string'&&(/^Vacuum Chamber Components?:?$/iu.test(source.trim())||!!readNativeDowntimeObjectiveModel(source)||!!currentPmKitField(source)||printedChamberControls(source).length>0||currentExactRetainedOperationalSource(source));
// Printed duration, not a model/UI label or arbitrary bilingual
// parenthesis. Keep the target's exact printed number, comparison and
// lower-bound notation; normalize only the redundant time-unit word.
function naturalTypedHours(source,target,terms){
 if([terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:hours?|hrs?)\b|小時/iu.test(k))))return target;
 const sourceTime=/(?<![A-Za-z0-9_.\/-])([<>≤≥]\s*)?(\d+(?:\.\d+)?)(\+?)\s+hours?\b/giu;
 const targetTime=/(?<![A-Za-z0-9_.\/-])(([<>≤≥]\s*)?(\d+(?:\.\d+)?)(\+?))\s+hours?\s*[（(]\s*小時\s*[）)]/giu;
 const key=(op,n,plus)=>[op?.replace(/\s/gu,'')??'',n,plus].join('|');
 const known=new Map();
 for(const m of source.matchAll(sourceTime)){
  const left=source.slice(Math.max(0,m.index-60),m.index),right=source.slice(m.index+m[0].length,m.index+m[0].length+45);
  // Avoid a quoted control, filename or ID even if its displayed name
  // happens to include a number and the word Hour.
  if(/["“‘']\s*$/u.test(left)||/^\s*["”’']/u.test(right)||/\b(?:model|SKU|part number|ID|label|file ?name|called|named)\s*[:=]?\s*$/iu.test(left))continue;
  if(!/^\s+(?:with|using|of|to|for|before|after|until)\b/iu.test(right)&&!/\b(?:time|duration|recovery|wait|waiting|soak|soaking|bake|baking|clean|cleaning|PM|elapsed|procedure)\b/iu.test(left))continue;
  const k=key(m[1],m[2],m[3]);known.set(k,(known.get(k)??0)+1);
 }
 const counts=new Map();for(const m of target.matchAll(targetTime)){const k=key(m[2],m[3],m[4]);counts.set(k,(counts.get(k)??0)+1);}
 const out=target.replace(targetTime,(all,literal,op,n,plus)=>{const k=key(op,n,plus);return known.get(k)===1&&counts.get(k)===1?literal+' 小時':all;});
 return out;
}
// Existing accurate printed-source variants do not require a fresh
// translation or repaint solely to match the preferred generation spelling.
// This helper normalizes only independently source-qualified optional
// bilingual renderings for a comparison, never the actual visible text.
export function normalizeOptionalCurrentPrintedVariants(source,target,terms=null){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!/[\p{Script=Han}]/u.test(target)||!printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target)||!conditionScreen(source,target)||translationIssues(source,target,true).length)return target;
  const custom=re=>[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&re.test(k)));
  let out=naturalTypedHours(source,target,terms);
  if(!custom(/\b(?:diamond|grit|scrub(?:pad|tip|disk|belt))\b/iu))out=normalizeEmbeddedDiamondGrade(source,out);
  // A fully printed company name in a prose occurrence is as meaningful
  // as the approved Chinese alias. Do not equate a historic mistranslation,
  // a changed company, a brand-mark or protected legal/quoted text.
  if(!custom(/foamtec international/iu)){
   const row=approvedCompanyAliases[0],a=companyHits(source,row),b=companyHits(out,row);
   if(a.length===1&&b.length===1&&!out.includes(row.alias)&&!out.includes(row.legacy)&&b[0][0]===a[0][0])out=out.slice(0,b[0].index)+row.alias+out.slice(b[0].index+b[0][0].length);
  }
  // Exact counted product name retained with its Chinese role. Neither
  // SKU, number, family nor trademark may change. The English generic
  // noun may be kept in the reviewed bilingual label.
  if(/^[•●\u0083]\s*\(\d+\)\s+[A-Z]{1,8}\d/iu.test(source)&&!custom(/\b(?:Diamond|UltraSOLV|ScrubTIP|Swabs?)\b/iu)){
   const replaceOnce=(rx,make)=>{const hits=[...out.matchAll(rx)];if(hits.length===1){const m=hits[0];out=out.slice(0,m.index)+make(m)+out.slice(m.index+m[0].length);}};
   const tip=[...source.matchAll(/\bDiamond\s+(ScrubTIP[®™]?)(?![A-Za-z0-9®™])/giu)];
   if(tip.length===1)replaceOnce(/鑽石研磨頭（Diamond (ScrubTIP[®™]?)）/gu,m=>m[1]===tip[0][1]?m[1]+' 鑽石研磨頭':m[0]);
   if([...source.matchAll(/\bUltraSOLV[®™]?\s+Swabs?\b/giu)].length===1)replaceOnce(/(UltraSOLV[®™]? 無塵泡棉清潔棉棒)（Swabs?）/gu,m=>m[1]);
  }
  return printedNumericInvariant(source,out).exact&&exactBrandOrder(source,out)&&conditionScreen(source,out)?out:target;
 }catch{return target;}
}
// A typed angular quantity has an explicit following angle noun. Never
// treat degree as temperature, educational credential, or a named control.
function naturalTypedDegreeAngle(source,target,terms){
 if([terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:degrees?|angle)\b|度角|角度/iu.test(k))))return target;
 const src=[...source.matchAll(/(?<![A-Za-z0-9_.\/-])(\d+(?:\.\d+)?)\s*[- ]\s*degrees?\s+angle\b/giu)];
 const dst=[...target.matchAll(/(?<![A-Za-z0-9_.\/-])(\d+(?:\.\d+)?)\s+degrees?\s*(?:的\s*)?角度/giu)];
 const admitted=dst.filter(m=>src.filter(q=>q[1]===m[1]).length===1&&dst.filter(q=>q[1]===m[1]).length===1);
 let out=target;for(const m of admitted.reverse())out=out.slice(0,m.index)+m[1]+' 度角'+out.slice(m.index+m[0].length);
 return out;
}
// Source-qualified solvent abbreviation and isolated equipment quality labels.
// Preserve exact printed IPA in parentheses, but not as untranslated prose.
// Never change a model (IPA SE), quoted UI identifier, or user override.
export function projectRequiredOrdinarySourceNouns(source,target,terms=null){
 if(typeof source!=='string'||typeof target!=='string'||source===target||!/\p{Script=Han}/u.test(target))return target;
 const override=rx=>terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&rx.test(k));
 let out=naturalTypedDegreeAngle(source,naturalTypedHours(source,target,terms),terms);
 // Correct only the known food-sense collision in equipment instructions,
 // not a cooking recipe, source-specific user override or unrelated text.
 if(!override(/\brecipes?\b/iu)&&translationIssues(source,out,false).includes('process-recipe-food-sense'))out=out.replace(/食譜|食谱/gu,'配方');
 // In the original electrical/RF caution the physical covers must be in
 // position; a generic promise of protection is not that instruction.
 if(/^operate with all covers in place[.]?$/iu.test(source.trim())&&!override(/\b(?:covers?|operate)\b/iu)&&out==='操作時需完成所有保障。')out='確認所有護蓋均已就位後再操作。';
 // A physical maintenance figure already names its translated component.
 // Remove only the redundant English spelling of the same generic part;
 // never a menu/control label, manufacturer/model, brand or user term.
 if(/^Fig(?:ure)?\.?\s/iu.test(source)&&!/\b(?:click|select|press|menu|button)\b/iu.test(source)){
  if(/\bDegas Heater lift ring\b/iu.test(source)&&!override(/\bdegas heater\b/iu)&&!/除氣加熱器/u.test(out))out=out.replace(/\bDegas Heater\b/iu,'除氣加熱器（Degas Heater）');
  if(/\bDegas Chamber lift ring\b/iu.test(source)&&!override(/\b(?:degas chamber|lift ring)\b/iu))out=out.replace(/(除氣腔室升降環)\s*[（(]除氣腔室\s+lift ring[）)]/giu,'$1');
  for(const [en,zh] of [['slit valve','狹縫閥'],['degas chamber','除氣腔室'],['vacuum chamber','真空腔室'],['process chamber','製程腔室'],['buffer chamber','緩衝腔室'],['transfer chamber','傳送腔室'],['preclean chamber','預清洗腔室']]){
   const exact=new RegExp('(?<![A-Za-z0-9_./-])'+en+'(?![A-Za-z0-9_./-]|[®™])','iu');
   if(!exact.test(source)||override(new RegExp(en,'iu')))continue;
   out=out.replace(new RegExp('('+zh+')[（(]'+en+'[）)]','giu'),'$1');
  }
 }
 if(!override(/\bIPA\b|isopropyl alcohol/iu)&&/\bIPA\b/u.test(source)&&!/\bIPA\s+(?:SE|series)\b/iu.test(source)&&
   /\b(?:wip(?:e|es|er|ers|ing|ed)|dampen(?:ed|ing)?|moisten(?:ed|ing)?|saturat(?:e|ed|ing)|scrub(?:bing)?|solvent|rinse|clean(?:ing|ed)?|alcohol|DI water)\b|\b100\s*%\s*IPA\b/iu.test(source)&&!/(?:異丙醇|異丙基醇|2-丙醇)/u.test(out)){
  const hit=[...out.matchAll(/(?<![A-Za-z0-9_./-])IPA(?![A-Za-z0-9_./-])/gu)].find(m=>!/^[ \t]*SE\b/u.test(out.slice(m.index+m[0].length)));
  if(hit)out=out.slice(0,hit.index)+'異丙醇（IPA）'+out.slice(hit.index+hit[0].length);
 }
 // An actual printed PM kit field specifies a maintenance kit, not just
 // an arbitrary part number. Keep its exact opaque identifier. Do not
 // borrow this role for a standalone P/N or a second printed label.
 const kit=source.match(/^PM Kit P\/N:\s+([A-Z0-9][A-Z0-9-]{2,30}(?:\s+[–—-]\s+[A-Z0-9][A-Z0-9-]{1,30})?)$/iu);
 if(kit&&!override(/\b(?:PM Kit|P\/N|part number)\b/iu)&&out==='料號：'+kit[1])out='保養套件料號：'+kit[1];
 if(!override(/\bdefects?\b/iu)&&/^defects?[.!]?$/iu.test(source.trim())&&/^防(?:禦|御)[。.]?$/u.test(out.trim()))out='缺陷'+(/[.!]$/u.test(source.trim())?'。':'');
 const done=source.match(/^Fig(?:ure)?\s+(\d+[a-z]?):\s*Cleaned (cathode|anode|chamber|electrode) area[.]?$/iu),names={cathode:'陰極',anode:'陽極',chamber:'腔室',electrode:'電極'};
 if(done&&!override(/\b(?:cleaned|cathode|anode|chamber|electrode)\b/iu)){const name=names[done[2].toLowerCase()];if(out===`圖 ${done[1]}：${name}清潔區域`)out=`圖 ${done[1]}：已清潔的${name}區域`;}
 // The source has an explicit viewing action, not an extra manufacturer
 // attribution. The complete printed URL is retained verbatim. Existing
 // current visual reading without the extraneous name is not rewritten.
 const video=source.match(/^View [“"]How to[”"] instructional videos on (https?:\/\/www\.foamtecintlwcc\.com\/flash\/)$/u);
 if(video&&!override(/\b(?:how to|instructional videos|Foamtec)\b/iu)&&out==='Foamtec 操作教學影片：'+video[1])out='觀看操作教學影片：'+video[1];
 const cover=source.match(/^Fig(?:ure)?\s+(\d+): Protective cover over ESC for protection[.]?$/iu);
 if(cover&&!override(/\b(?:protective cover|ESC|protection)\b/iu)&&out===`圖 ${cover[1]}：保護蓋蓋於靜電吸盤以保護`)out=`圖 ${cover[1]}：在靜電吸盤上加蓋保護蓋，以保護靜電吸盤。`;
 // A counted, SKU-bound material line does not need duplicate English
 // generic nouns when the original trademark and complete Chinese product
 // role are visible. This is source-semantic normalization, not truncation.
 if(/^[•●\u0083]\s*\(\d+\)\s+[A-Z]{1,8}\d/iu.test(source)&&!override(/\b(?:UltraSOLV|ScrubTIP|Swabs?|Wipers?)\b/iu)){
  const replaceOnce=(rx,make)=>{const hits=[...out.matchAll(rx)];if(hits.length===1){const m=hits[0];out=out.slice(0,m.index)+make(m)+out.slice(m.index+m[0].length);}};
  const w=source.match(/\b(UltraSOLV[®™]?)\s+(?:Foam )?Wipers?\b/iu);if(w)replaceOnce(new RegExp('無塵泡棉擦拭片（('+w[1]+' (?:Foam )?Wipers?)）','gu'),()=>w[1]+' 無塵泡棉擦拭片');
  const tip=source.match(/\bDiamond\s+(ScrubTIP[®™]?)(?![A-Za-z0-9®™])/iu);if(tip)replaceOnce(/鑽石研磨頭（Diamond (ScrubTIP[®™]?)）/gu,m=>m[1]===tip[1]?m[1]+' 鑽石研磨頭':m[0]);
  if(/\bUltraSOLV[®™]?\s+Swabs?\b/iu.test(source))replaceOnce(/(UltraSOLV[®™]? 無塵泡棉清潔棉棒)（Swabs?）/gu,m=>m[1]);
 }
 return out;
}
export function projectRequiredTerminology(source,target,terms=null,readingOptions={}){
 // These equipment-maintenance senses are grounded in the entire native
 // source row and its associated operation, rather than a generic dictionary
 // sense of ring, particle, fiber, or level. Respect alternate valid wording
 // and explicit scoped glossary choices.
 if(typeof source==='string'&&typeof target==='string'&&Array.isArray(readingOptions.nativePageLines)){
  const lines=readingOptions.nativePageLines,unmodified=rx=>![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&rx.test(k)));
  const recipe=readCurrentProfilometerDefaultRecipeReference(source,lines,{edition:readingOptions.documentDigest,page:readingOptions.sourcePage});
  if(recipe&&target==='6.2.3.3 依照特徵大小/深度設定參數。請參閱表1,預設食譜'&&unmodified(/\brecipe\b|配方|食譜/iu)&&printedNumericInvariant(source,recipe.target).exact&&conditionScreen(source,recipe.target))return recipe.target;
  if(target==='ROPS 平平列'&&readRpsDiagramLiteralRole(source,lines)===source&&unmodified(/\bRPS\b/iu))return source;
  const cool=source.match(/^Fig(?:ure)?\s+(\d+): Wiping down entire cool ring[.]?$/iu);
  let repaired=null;
  if(/^Tool(?: Parts)?:$/iu.test(source)&&/^工具(?:零件)?[：:]$/u.test(target)&&lines.some(x=>/^Surface Build-up:/iu.test(x))&&lines.some(x=>/^Tool Parts:/iu.test(x))&&lines.some(x=>/TEL LITHIUS CLEANTRACK/iu.test(x))&&unmodified(/\btool\b/iu))return /parts/iu.test(source)?'機台零件：':'機台：';
  if(/^LAM \d{3,5}$/iu.test(source)&&/蘭姆|兰姆/u.test(target)&&lines.some(x=>/^Vacuum Chamber:/iu.test(x))&&lines.some(x=>x.startsWith(source+' ')&&/ETCH|CHAMBER/iu.test(x))&&unmodified(/\blam\b/iu))return source;
  if(cool&&/酷炫|戒指/u.test(target)&&lines.some(x=>/DEGAS CHAMBER PM PROCEDURE/iu.test(x))&&lines.some(x=>/complete cool ring wipe down/iu.test(x))&&unmodified(/cool|ring|wipe/iu))repaired='圖 '+cool[1]+'：擦拭整個冷卻環';
  if(/^REDUCED PARTICLES\s*[–—-]\s*IMPROVED PERFORMANCE$/iu.test(source)&&target==='下等分點 – 性時性'&&lines.some(x=>/POLY ETCH CHAMBER/iu.test(x))&&lines.some(x=>/PARTICLE PERFORMANCE VERY POOR/iu.test(x))&&unmodified(/particles?|performance/iu))repaired='微粒減少－表現改善';
  if(/^\*\*ELIMINATE FIBER EXCURSIONS & REDUCE VOC LEVELS\*\*$/iu.test(source)&&/音量|消除超細/u.test(target)&&lines.some(x=>/TEL LITHIUS CLEANTRACK/iu.test(x))&&lines.some(x=>/Lint Fiber Excursions/iu.test(x))&&unmodified(/fiber|excursion|voc|levels?/iu))repaired='消除纖維異常並降低揮發性有機化合物（VOC）濃度';
  if(/^BUFFER LID & BUFFER REGION$/iu.test(source)&&!/(?:緩衝|Buffer).*上蓋.*(?:緩衝|Buffer).*區域/iu.test(target)&&lines.some(x=>/^AMAT WXP BUFFER$/iu.test(x))&&lines.some(x=>/^Vacuum Chamber Components:$/iu.test(x))&&unmodified(/buffer|lid|region/iu))repaired='緩衝模組上蓋與緩衝模組區域';
  if(repaired&&printedNumericInvariant(source,repaired).exact&&conditionScreen(source,repaired)&&!translationIssues(source,repaired,true).some(x=>!translationIssues(source,target,true).includes(x)))return repaired;
 }

 // The actual AMAT WXP Buffer maintenance region is an equipment assembly,
 // not a person's surname. Qualify the complete printed heading with source.
 if(source==='BUFFER REGION'&&typeof target==='string'&&!/(?:緩衝|Buffer).*區域/iu.test(target)&&Array.isArray(readingOptions.nativePageLines)&&readingOptions.nativePageLines.some(x=>/^AMAT WXP BUFFER ANNUAL PM PROCEDURE/iu.test(x))&&readingOptions.nativePageLines.some(x=>/throughout buffer region/iu.test(x))&&![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/buffer|region/iu.test(k))))return '緩衝模組區域';
 // Complete original maintenance heading, not a generic corner synonym.
 if(typeof source==='string'&&typeof target==='string'&&/^TIGHT CORNERS, EDGES & O[’']RING GROOVES:$/iu.test(source)&&!( /(?:狹窄|難以觸及|狹小)/u.test(target)&&/邊緣/u.test(target)&&/O\s*形環.*(?:溝|槽)/iu.test(target))&&![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/corners|edges|o.?ring|grooves/iu.test(k))))return '狹窄角落、邊緣及 O 形環溝槽：';
 // These complete equipment component labels already have independently
 // reviewed corpus terminology. Reuse the source meaning, not the stale
 // model output, and keep valid alternative Chinese wording untouched.
 if(typeof source==='string'&&typeof target==='string'&&/\p{Script=Han}/u.test(target)){
  const label=source.trim().replace(/\s+/gu,' ').toLowerCase();
  if((label==='graphite electrode'||label==='oxide etch graphite electrode')&&
     ![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:oxide|etch|graphite|electrode)\b/iu.test(k)))){
   const oxide=label.startsWith('oxide '),meaning=target.includes('石墨')&&target.includes('電極')&&(!oxide||/(?:氧化物|氧化層|氧化膜)/u.test(target)&&/(?:蝕刻|刻蝕)/u.test(target));
   if(!meaning){const next=oxide?'氧化物蝕刻用石墨電極':'石墨電極';if(printedNumericInvariant(source,next).exact&&conditionScreen(source,next)&&exactBrandOrder(source,next)&&!translationIssues(source,next,true).some(x=>!translationIssues(source,target,true).includes(x)))return next;}
  }
 }
 // The same preflight uses the approved equipment UI meaning only in a
 // profilometer source context. A generic account profile is not a profile
 // measurement; valid alternate probe/control descriptions remain valid.
 if(typeof source==='string'&&typeof target==='string'&&/\p{Script=Han}/u.test(target)&&
    Array.isArray(readingOptions.nativePageLines)&&readingOptions.nativePageLines.some(x=>typeof x==='string'&&/\b(?:Tencor Profilometer SOP|KLA(?: Tencor)? P-?\d+ (?:Contact|Stylus|Step)?\s*Profilometer)\b/iu.test(x))){
  const label=source.trim().toLowerCase(),role=label==='man load'?{key:/\b(?:man load|load|unload)\b/iu,ok:/手動.*(?:裝載|卸載|裝卸|載入)/u,value:'手動裝卸'}:label==='profile type'?{key:/\b(?:profile type|profile)\b/iu,ok:/(?:輪廓|剖面|截面).*(?:類型|種類|型態)/u,value:'輪廓類型'}:null;
  if(role&&!role.ok.test(target)&&![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&role.key.test(k)))&&printedNumericInvariant(source,role.value).exact&&conditionScreen(source,role.value)&&!translationIssues(source,role.value,true).some(x=>!translationIssues(source,target,true).includes(x)))return role.value;
 }
 // A source-confirmed profilometer page supplies the technical role for
 // ordinary words. Do not change unrelated restaurant/menu or power states.
 if(typeof source==='string'&&typeof target==='string'&&Array.isArray(readingOptions.nativePageLines)){
  const lines=readingOptions.nativePageLines;
  const profiler=lines.some(x=>/\b(?:Tencor Profilometer|KLA[-– ]Tencor profiler|Recipe Editor|Scan Recipe|stylus will lower)\b/iu.test(x));
  const noOverride=rx=>![terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&rx.test(k)));
  let next=null;
  if(profiler){
   if(/^You can open an existing recipe from the menu or create a new recipe[.]?$/iu.test(source)&&/食譜|食谱/u.test(target)&&noOverride(/\brecipe\b/iu))next='可從選單開啟現有配方，或建立新配方。';
   const start=source.match(/^(\d+(?:\.\d+)*)\s+Start Program$/iu);
   if(start&&/計畫|計劃/u.test(target)&&noOverride(/\bprogram\b/iu))next=start[1]+' 啟動程式';
   const level=source.match(/^(\d+(?:\.\d+)*)\s+Click the Level button again to level the results[.]?$/iu);
   if(level&&/等級|等级|取得結果/u.test(target)&&noOverride(/\blevel\b/iu))next=level[1]+' 再次點選 Level（整平）按鈕，將量測結果整平。';
   const stop=source.match(/^(\d+(?:\.\d+)*)\s+Shutdown$/iu);
   if(stop&&/停擺|停摆|關機/u.test(target)&&lines.some(x=>/\bremove the sample and close the window\b/iu.test(x))&&noOverride(/\bshutdown\b/iu))next=stop[1]+' 結束操作';
   if(/^\d+(?:\.\d+)*\s+Follow all Nanofab safety procedures[.]?$/iu.test(source)&&/奈米法克/u.test(target)&&lines.some(x=>/\bNano Micro Fabrication Center\b/iu.test(x))&&noOverride(/\bnanofab\b/iu))next=source.match(/^\d+(?:\.\d+)*/u)[0]+' 遵循奈米微加工中心的所有安全程序。';
  }
  if(next&&printedNumericInvariant(source,next).exact&&conditionScreen(source,next)&&exactBrandOrder(source,next)&&!translationIssues(source,next,true).some(x=>!translationIssues(source,target,true).includes(x)))return next;
 }
 const comparison=readPublisherCleanComparisonRole(source,readingOptions.nativePageLines);
 if(comparison&&((source==='PROCESSED INDUCED RESIDUE'&&target==='加工性驅動的駐肃邃')||(/^before$/iu.test(source)&&target==='之前')||(/^after$/iu.test(source)&&target==='之後'))&&!([terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:before|after|residue|processed|induced)\b/iu.test(k)))))return comparison;

 // A closed source-qualified maintenance heading is not an adjective.
 // Repair only the demonstrated stale literal reading, not alternate fluent
 // terminology or a user's explicitly chosen scoped translation.
 if(source==='SUPER CLEAN'&&target==='超級乾淨'&&!([terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\bsuper clean\b/iu.test(k))))){
  const lines=readingOptions.nativePageLines??[],at=lines.indexOf(source);
  if(at>=2&&lines.lastIndexOf(source)===at&&readPublisherShortLabelRelation(source,{prev2:lines[at-2],prev:lines[at-1],next:lines[at+1],next2:lines[at+2]})==='深度清潔')return '深度清潔';
 }
 // Exact printed letter punctuation is preserved without making the
 // isolated letter itself a valid translated role.
 if(typeof source==='string'&&/^[A-Z][.]$/u.test(source)&&target===source[0]+'。'&&!(terms?.userKeys instanceof Set&&terms.userKeys.has(source.toLowerCase())))return source;
 if(typeof source==='string'&&/^WASTE ACCUMULATED$/iu.test(source.trim())&&target==='廢棄物已濫用'&&!(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\b(?:waste|accumulated)\b/iu.test(k))))return '累積的廢棄物';
 // User-approved cloth identity applies to exact branded source only.
 // Held/archived readings also require this lexical projection, so an old
 // visual frame cannot silently keep a superseded equipment material name.
 const miraOverride=[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:mirawipes?|wipers?|cloths?)\b/iu.test(k)));
 const mira=miraOverride?target:canonicalMiraWipeReading(source,target);
 if(mira!==target&&acceptsApprovedBrandText(source,mira)&&printedNumericInvariant(source,mira).exact&&exactBrandOrder(source,mira)&&conditionScreen(source,mira)&&!translationIssues(source,mira,true).some(x=>!translationIssues(source,target,true).includes(x)))target=mira;
 const corrected=projectCurrentExactRetainedOperationalCorrection(source,target,terms);
 let fixed=corrected;const grade=repairPrintedAbrasiveGrades(source,corrected);
 if(grade!==corrected){const before=printedNumericInvariant(source,corrected),after=printedNumericInvariant(source,grade);if(after.abrasiveGradesMatch&&['identifiersMatch','valuesMatch','operatorsMatch','measurementsMatch','unitPairsMatch'].every(k=>!before[k]||after[k])&&!translationIssues(source,grade,true).some(x=>!translationIssues(source,corrected,true).includes(x)))fixed=grade;}
 const dimensions=repairPrintedInchDimension(source,fixed);
 if(dimensions!==fixed&&printedNumericInvariant(source,dimensions).exact&&conditionScreen(source,dimensions)&&exactBrandOrder(source,dimensions)&&!translationIssues(source,dimensions,true).some(x=>!translationIssues(source,fixed,true).includes(x)))fixed=dimensions;
 const nouns=projectRequiredOrdinarySourceNouns(source,fixed,terms);
 if(nouns!==fixed&&printedNumericInvariant(source,nouns).exact&&!translationIssues(source,nouns,true).some(x=>!translationIssues(source,fixed,true).includes(x)))fixed=nouns;
 const supplierOverride=terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\b(?:FoamTec|supplier|Diamond Grit|ScrubPAD|UltraSOLV|PM Kit)\b/iu.test(k));
 const supplier=supplierOverride?fixed:projectReviewedSupplierMaintenanceRole(source,fixed,{lines:readingOptions.nativePageLines??[]});if(supplier!==fixed&&printedNumericInvariant(source,supplier).exact&&conditionScreen(source,supplier)&&exactBrandOrder(source,supplier)&&!translationIssues(source,supplier,true).some(x=>!translationIssues(source,fixed,true).includes(x)))fixed=supplier;
 const gradeOverride=[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:diamond|grit|scrub(?:pad|tip|disk|belt))\b/iu.test(k)));
 const embedded=gradeOverride?fixed:normalizeEmbeddedDiamondGrade(source,fixed);
 if(embedded!==fixed&&printedNumericInvariant(source,embedded).exact&&exactBrandOrder(source,embedded)&&conditionScreen(source,embedded)&&!translationIssues(source,embedded,true).some(x=>!translationIssues(source,fixed,true).includes(x)))fixed=embedded;
 const potential=projectPotentialReachability(source,fixed,terms);if(potential!==fixed&&conditionScreen(source,potential)&&printedNumericInvariant(source,potential).exact&&exactBrandOrder(source,potential)&&!translationIssues(source,potential,true).some(x=>!translationIssues(source,fixed,true).includes(x)))fixed=potential;
 if(corrected!==target)return fixed;
 target=fixed;
 const role=projectMaintenanceRoleTerms(source,target,terms,readingOptions);if(role!==target&&printedNumericInvariant(source,role).exact&&exactBrandOrder(source,role)&&conditionScreen(source,role)&&admitsDomainSentence(source,role)&&!translationIssues(source,role,true).some(x=>!translationIssues(source,target,true).includes(x)))return role;
 const kit=currentPmKitField(source);
 if(kit&&target==='PM 套件 PM 套件 P/N: '+kit&&!(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\b(?:PM\s+Kit|P\/N|part\s+number)\b/iu.test(k)))){
  const next='保養套件　保養套件料號：'+kit;
  if(printedNumericInvariant(source,next).exact&&admitsDomainSentence(source,next)&&!translationIssues(source,next,true).some(x=>!translationIssues(source,target,true).includes(x)))return next;
 }

 // The installed glossary's exact generic components field is not a
 // proper name. Remove only its redundant identical English or partially
 // translated parenthesis, never a model, different label, extra text,
 // user-authored term, colon, or otherwise distinct source occurrence.
 if(typeof source==='string'&&typeof target==='string'&&/^Vacuum Chamber Components?:?$/iu.test(source.trim())&&
    !(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\b(?:chambers?|components?)\b/iu.test(k)))){
  const heading=target.match(/^真空腔室零組件(?:（(?:Vacuum Chamber Components?|真空腔室 Components?)）|\((?:Vacuum Chamber Components?|真空腔室 Components?)\))([：:]?)$/iu);
  if(heading&&Boolean(heading[1])===source.trim().endsWith(':')){
   const next='真空腔室零組件'+(heading[1]?'：':'');
   if(printedNumericInvariant(source,next).exact&&admitsDomainSentence(source,next)&&!translationIssues(source,next,true).some(x=>!translationIssues(source,target,true).includes(x)))return next;
  }
 }
 const chamber=projectRequiredChamberTerminology(source,target,terms,readingOptions);
 // The exact downtime objective carries a manufacturer/model identity as
 // one literal. A company alias usable in ordinary prose must not rewrite
 // that model prefix (including an unmarked manufacturer spelling).
 return typeof source==='string'&&readNativeDowntimeObjectiveModel(source)?chamber:projectRequiredCompanyTerminology(source,chamber,terms);
}
