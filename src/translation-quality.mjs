import {conditionalAbsentPrintedBarcode} from './conditional-printed-barcode.mjs';
import {printedAbrasiveGradesMatch} from './printed-abrasive-grade.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {unrelatedDomainSenseIssues} from './domain-source-sense.mjs';
import {acceptsApprovedBrandText,approvedBrandTerm} from './approved-consumable-brands.mjs';
import {numberUnitConflict,printedMeasurementConflict,stripCompoundExponents,transferRoleConflict,readExactSampleRemovalInterlock} from './operation-bindings.mjs';
import {checkControlSettings} from './control-settings.mjs';
import {contextualIssues} from './contextual-terms.mjs';
// These narrow checks catch known errors, not general translation correctness.
const figureTokens=x=>[...stripCompoundExponents(x).normalize('NFKC').replace(/(\d),(?=\d{3}(?:\D|$))/gu,'$1')
 // This printed SOP omits the separator after a multi-component step.
 // Restore a boundary for comparison only; the digits themselves stay exact.
 .replace(/^(\d+(?:\.\d+){2,})(?=On the bottom (?:left|right) of the screen|Remove wafer and repeat for other wafers)/u,'$1 ')
 .replace(/^Step(?=\d+:$)/u,'Step ')

 .replace(/(?<![A-Za-z0-9])(\d+)(?:st|nd|rd|th)(?=\s+generation\b|\s+代(?:加熱器|產品|機型|設備)|\s*(?:and|&)\s*\d+(?:st|nd|rd|th)\s+generation\b)/giu,'$1')
 // Operational ordinal before an explicit run, cycle or pass is a printed number,
 // just as in an ordinal generation; do not classify an arbitrary SKU suffix.
 .replace(/(?<![A-Za-z0-9])(\d+)(?:st|nd|rd|th)(?=\s+(?:run|cycle|pass)\b)/giu,'$1')
 // The same standalone printed ordinal may precede a material or occur in
 // a parenthetic target literal. An attached SKU/model suffix is not a
 // separate quantity; retain its original identifier checks.
 .replace(/(?<![A-Za-z0-9_./+\-])(\d+)(?:st|nd|rd|th)(?![A-Za-z0-9_./+\-])/giu,'$1')
 .replace(/(?<![A-Za-z0-9])(\d+(?:\.\d+)?)(?=(?:nm|mm|cm|µm|um|bar|kPa|MPa|sccm|W|kV|V|mA|Hz)\b)/gu,'$1 ')
 // Printed compact abrasive grade before the exact named diamond tool.
 .replace(/(?<![A-Za-z0-9])(\d{2,4})(?=Grit\s+Diamond\s+Scrub(?:TIP|PAD|DISK|BELT)\b)/giu,'$1 ')
 // A printed multiplier range has two numeric endpoints, not an
 // alphanumeric part identifier. Chinese may spell the same factor 倍.
 .replace(/(?<![A-Za-z0-9.])([0-9]+(?:\.[0-9]+)?)\s*[xX×]\s*(?:to|through|[-–—])\s*([0-9]+(?:\.[0-9]+)?)\s*[xX×](?![A-Za-z0-9])/giu,'$1 to $2')
 .matchAll(/(?<![A-Za-z0-9])[-+−]?(?:\d+(?:\.\d+)?|\.\d+)(?:[Ee][-+−]?\d+)?(?![A-Za-z0-9])/gu)]
 .map(v=>v[0].toLowerCase().replace('−','-'));
const figures=x=>figureTokens(x).sort().join('|');
// The seven independently checked printed contents rows are exact source
// identities. A long leader alone is not role evidence. Keep the ordinary
// checker for every other source (including a visually similar heading).
const reviewedContentsSources=new Map([
 [135,'aa0fac380f0b9dad9ec252cfd647b7b74e73977ee4d2cd9e8b5b2f685e69516b'],
 [147,'7b1f61e49f0aef36d1c3c26985498804f905f62d7efd0b14004035cce69b0aba'],
 [160,'4ced1d16b467eb2f653f95b0b0e2f3cc35f869d29a4cdb857521cbb418e8d3ad'],
 [161,'cb9e0bf2e2d2632af4aef3c04863b1adf92ee085831ed5c647444fd748416ab7'],
 [164,'05dd7c4ee0841f7b67bef1bac924f19d2fd77cc31f2c7cd7452e3f92da993185'],
 [159,'ac69b5fb90a954bdba9f2af8ba728439a40832285d30c3f6f035072a74a3ae0a'],
 [163,'b71d6a59f4486cfdb8a06ce2d18f0050f4f294e58982d019576028187a7c6e1a']
]);
// The quality screen is synchronous in every runtime. Compute the standard
// SHA-256 only for a short ASCII identity candidate after its length/leader
// prefilter; no new dependency, asynchronous authority, or exported oracle.
function shortAsciiSHA256(text){
 return typeof text==='string'&&text.length<=256&&!/[^\x00-\x7f]/u.test(text)?boundedSourceSHA256(text):null;
}
function reviewedContentsNumbers(source,target){
 const expected=reviewedContentsSources.get(source.length);
 if(!expected||!/(?:\.){24,}\s*\d{1,5}\s*$/u.test(source)||shortAsciiSHA256(source)!==expected)return null;
 const leader=/\.{24,}\s*(\d{1,5})\s*$/u,match=source.match(leader);
 // The source page reference must remain a terminal integer, not a decimal,
 // heading number or reordered number. Preserve all preceding numeric tokens
 // in their original order as well. Let ordinary unit/measurement checks run.
 if(!/\p{Script=Han}/u.test(target)||/[\r\n]/u.test(target))return false;
 const normalizedTarget=target.normalize('NFKC'),targetLeader=normalizedTarget.match(leader),
  terminal=targetLeader??normalizedTarget.match(/(?<![\d.])(\d{1,5})\s*$/u);
 if(!terminal||terminal[1]!==match[1])return false;
 // A separated sign is still a sign, not part of an unsigned page reference.
 // The explicitly matched dotted-leader branch is separate from this guard.
 if(!targetLeader){
  const preceding=normalizedTarget.slice(0,terminal.index),last=Array.from(preceding).at(-1);
  if(!last||!/[\s\p{Script=Han},;:!?\)\]，；：！？）】》、]/u.test(last)||
     /[\p{Pd}\p{Sm}]\s*$/u.test(preceding))return false;
 }
 return JSON.stringify(figureTokens(source.slice(0,match.index)))===JSON.stringify(figureTokens(normalizedTarget.slice(0,terminal.index)));
}
export const maintenancePM=(source,fromPage=false)=>/\bPM\b/u.test(source)&&!/\b(?:prime minister|project manager|product manager)\b/iu.test(source)
 &&(fromPage||/\b(?:chambers?|heater|tools?|equipment|grooves?|clean(?:s|ed|ing)?|wipers?|process debris|scheduled service|insulation)\b/iu.test(source));
export const maintenanceContext=lines=>lines.some(x=>/\b(?:PM|preventive maintenance)\s+(?:procedure|technique|checklist|schedule)\b/iu.test(x))
 &&lines.some(x=>/\b(?:chamber|pump|heater|module|equipment|grinder|tool|filter)\b/iu.test(x));
export function translationIssues(source,candidate,fromPage=false){
 if(typeof candidate!=='string'||!candidate.trim()||candidate.trim()===source.trim())return [];
 const out=unrelatedDomainSenseIssues(source,candidate);
 // In a machine/process instruction a recipe is a parameter recipe,
 // never food. Do not classify a cooking source as a technical defect.
 if(/\brecipes?\b/iu.test(source)&&/(?:食譜|食谱)/u.test(candidate)&&!/(?:\b(?:cook|cooking|bake|baking|food|soup|cake|ingredient|culinary)\b)/iu.test(source)&&(fromPage===true||/\b(?:wafer|process|chamber|equipment|tool|scan|etch|measurement|deposition|run)\b/iu.test(source)||/\b(?:damage|damages|damaging|damaged)\b[^.!?]{0,48}\b(?:the\s+)?system\b/iu.test(source)))out.push('process-recipe-food-sense');
 // A printed pin position is directional, not the generic ability to
 // extend and retract. Preserve a legitimate bidirectional source.
 if(/\b(?:sealing ring|guide) pins?\b/iu.test(source)){
  const retract=/\bretract(?:ed|s|ing)?\b/iu.test(source),extend=/\bextend(?:ed|s|ing)?\b/iu.test(source);
  if(retract!==extend&&(retract?/(?:伸縮|伸出|延伸)/u.test(candidate)&&!/(?:縮回|收回|退回)/u.test(candidate):/(?:伸縮|縮回|收回)/u.test(candidate)&&!/(?:伸出|延伸)/u.test(candidate)))out.push('pin-direction-reversal');
 }
 if(!printedAbrasiveGradesMatch(source,candidate))out.push('printed-abrasive-grade-changed');
 if(/\bVAT valves?\b/iu.test(source)&&!/\b(?:value[- ]added|tax(?:es|able|ation)?|invoice|taxpayer)\b/iu.test(source)&&/(?:增值|加值稅|附加價值稅|加值型營業稅)/u.test(candidate))out.push('vat-valve-financial-sense');
 // “It is common/important …” is a dummy subject, even in an all-caps manual.
 if(/\bit\s+is\s+(?:common|important|necessary|recommended|advisable|possible)\b/iu.test(source)
    &&!/\b(?:information technology|IT department|IT system|IT support)\b/iu.test(source)
    &&/(?:資訊|信息)(?:科技|技術)/u.test(candidate))out.push('dummy-it-expanded');
 // Limit this check to an imperative, and ignore an opposite verb explicitly present
 // elsewhere in the source. Do not confuse a load lock (a part) with the action.
 const command=source.trim().match(/^(?:(?:step\s+)?\d+[a-z]?[.():\s]+)?(?:please\s+)?(unload|load)\s+(?:the|a|an)\s+/iu)?.[1]?.toLowerCase();
 if(command==='load'&&!/\bunload\b/iu.test(source)&&/卸載|卸下/u.test(candidate))out.push('load-unload-reversal');
 if(command==='unload'&&!/\bload\b(?!\s+lock\b)/iu.test(source)
    &&/裝載|裝入/u.test(candidate.replace(/(?:裝載)?鎖定腔[^）]*[）]/gu,'鎖定腔').replace(/裝載鎖定腔|裝載鎖/g,'鎖定腔'))
    &&!/卸載|卸下/u.test(candidate))out.push('load-unload-reversal');
 out.push(...contextualIssues(source,candidate));
 if(checkControlSettings(source,candidate))out.push('control-value-mismatch');
 const cleanerTo=/\bapply\s+(?:(?:the|some)\s+)?(?:cleaner|cleaning solution|IPA|DI water|solvent)\s+(?:to|onto)\s+(?:(?:the|a)\s+)?(?:cloth|wiper|swab|pad|sponge)\b/iu;
 if(cleanerTo.test(source)&&/(?:把|將)\s*(?:擦拭布|布|棉棒|研磨墊|海綿)(?:（[^）]+）)?\s*(?:塗|沾|抹|敷)\s*(?:在|到|於|上)\s*(?:清潔劑|清洗液|異丙醇|去離子水|溶劑)/u.test(candidate))
   out.push('apply-role-reversal');
 if(/\bDI\s+water\b/iu.test(source)&&!/(?:去離子水|脫離子水|\bDI\s+water\b)/iu.test(candidate))out.push('missing-di-water');
 if(/\b(?:tool|equipment) recovery\b/iu.test(source)&&/(?:工具|設備)\s*回收/u.test(candidate))out.push('tool-recovery-meaning');
 if(/\bPVD\b/iu.test(source)&&!/\bPVC\b|polyvinyl\s+chloride/iu.test(source)&&/\bPVC\b|聚氯乙[烯稀]/iu.test(candidate))out.push('pvd-pvc-confusion');
 if(/\bonly\s+after\b/iu.test(source)&&/(?:前|之前)\s*(?:即可|就可|就能|便可|即可先)/u.test(candidate))out.push('order-reversal');
 if(/\b(?:unless|until|only after|provided that)\b/iu.test(source)
    &&!/(?:前|後|以後|以前|除非|直到|直至|待|等到|必須在|須在|才|條件|方可|為止|一旦)/u.test(candidate))out.push('missing-condition');
 // Detect a full English clause left around translated terms. Abbreviations,
 // names/part numbers and original glossary parentheses do not count.
 const plain=candidate.replace(/（[^）]{1,110}）|\([^)]{1,110}\)/gu,' · ')
   .replace(/(?:https?:\/\/|www\.)\S+/giu,' · ');
 const common=/^(?:the|a|an|with|and|before|after|of|when|then|not|in|it|that|into|to|is|must|should|until|shall|from|on|if|only)$/iu;
 const fromSource=new Set((source.match(/[a-z]+/giu)??[]).map(x=>x.toLowerCase()));
 // A bilingual noun, model or printed ID is allowed in parentheses, but
 // punctuation cannot exempt an unchanged procedural or finite clause.
 // Require linked English source words and actual grammatical structure,
 // not merely an English multiword term or uppercase token.
 const imperative=/^(?:please[ \t]+)?(?:(?:do[ \t]+not|never)[ \t]+)?(?:allow|apply|attach|bring|check|clean|close|continue|disconnect|ensure|inspect|install|load|move|open|place|press|remove|repeat|replace|rinse|scrub|select|switch|tighten|turn|unload|use|verify|wait|wipe)(?:[ \t]+(?:off|on|up|down|out|back))?[ \t]+(?:the|a|an|this|that|these|those|all|each|your|with|from|until|for)[ \t]+[a-z]+\b/iu;
 const condition=/^(?:before|after|when|until|if)[ \t]+(?:(?:re)?(?:install|remov|plac|load|unload|clean|wip|scrub|rins|clos|open|attach|inspect|replac|check)(?:ing|ed)|(?:the|a|an)[ \t]+[a-z]+[ \t]+(?:is|are|was|were|must|should|shall|will))[ \t]+(?:the|a|an|this|that|all|each|[a-z]+)\b/iu;
 const finite=/\b(?:is|are|was|were)[ \t]+(?:not[ \t]+)?[a-z]+\b|\b(?:must|should|shall|will|can|could|may|cannot)[ \t]+(?:not[ \t]+)?(?:be|have|allow|apply|check|clean|close|continue|ensure|inspect|install|load|move|open|place|remove|repeat|replace|rinse|scrub|select|switch|tighten|turn|unload|use|verify|wait|wipe)\b/iu;
 const quotedLabels=Array.from(source.matchAll(/["“]([^"”]+)["”]/gu)).filter(m=>
   /^\s*(?:button|menu|key|tab|field|option|label|control)\b/iu.test(source.slice(m.index+m[0].length))||
   /\b(?:button|menu|key|tab|field|option|label|control)[ \t]+(?:labeled|labelled|named|marked)[ \t]*$/iu.test(source.slice(0,m.index))
 ).map(m=>m[1].trim().toLowerCase());
 const parentheticalClause=Array.from(candidate.matchAll(/（([^（）]*)）|\(([^()]*)\)/gu)).some(m=>{
   const original=(m[1]??m[2]).trim();
   const targetLabelContext=candidate.slice(Math.max(0,m.index-12),m.index)+candidate.slice(m.index+m[0].length,m.index+m[0].length+12);
   if(!original||quotedLabels.includes(original.toLowerCase())&&/(?:按鈕|選單|功能表|鍵|畫面|標籤|欄位|選項)/u.test(targetLabelContext))return false;
   const phrase=original.replace(/(?:https?:\/\/|www\.)\S+/giu,' ').replace(/\s+/gu,' ');
   return Array.from(phrase.matchAll(/\b(?:[a-z]+[ \t]+){2,}[a-z]+\b/giu)).some(([span])=>{
     const words=span.toLowerCase().split(/[ \t]+/u);
     if(words.filter(w=>fromSource.has(w)).length<Math.min(4,words.length))return false;
     // A finite predicate is not the first word of a standalone gloss.
     return imperative.test(span)||condition.test(span)||words.length>=4&&finite.test(words.slice(1).join(' '));
   });
 });
 if(parentheticalClause||Array.from(plain.matchAll(/\b(?:[a-z]+[ \t]+){3,}[a-z]+\b/giu)).some(([span])=>{
   const words=span.toLowerCase().split(/[ \t]+/u);
   return words.filter(x=>common.test(x)).length>=2&&words.filter(w=>fromSource.has(w)).length>=Math.min(4,words.length);
 }))out.push('english-clause-left');
 // Bilingual nouns can split the remaining English into short pieces. Strip
 // only the gloss parentheses; a name or identifier is never a grammar word.
 if(fromPage&&!out.includes('english-clause-left')&&/\p{Script=Han}/u.test(candidate)){
   const words=(plain.match(/[A-Za-z]+/gu)??[]).map(x=>x.toLowerCase());
   const taskVerbs=/^(?:allow|apply|attach|bring|clean|close|continue|do|ensure|inspect|install|load|place|remove|rinse|scrub|unload|use|wipe)$/u;
   const linked=words.filter(w=>fromSource.has(w));
   if(linked.length>=5&&linked.filter(w=>common.test(w)).length>=2&&linked.some(w=>taskVerbs.test(w))){
     out.push('english-clause-left');
   }
 }

 // Historical before/after recovery comparison in the exact original
 // chart is a past outcome, not a prohibition on future maintenance.
 // Only the independently approved complete source/target meaning is
 // exempt. The disconnected fragment or any genuine safety command is not.
 const historicalRecovery=source==='Never clean before Tool Recovery: Extended recovery time out'&&candidate==='以往未曾清潔；機台復機：復機時間過長';
 if(!historicalRecovery&&[...source.matchAll(/\b(?:do\s+not|never|must\s+not|shall\s+not)\b/giu)].length>Math.max(0,conditionalAbsentPrintedBarcode(source,candidate))&&readExactSampleRemovalInterlock(source)!==candidate&&!/不|勿|禁止|嚴禁|切忌|(?<![A-Za-z])never\b|\bdo\s+not\b/iu.test(candidate))out.push('missing-prohibition');
 // A source trademark is an identifier even if it was not in the selected glossary.
 const trademarks=new Map();
 const approvedBrandMatch=acceptsApprovedBrandText(source,candidate);
 for(const m of source.matchAll(/([A-Za-z][A-Za-z0-9-]{1,})[®™℠]/gu)){
   if(approvedBrandMatch&&approvedBrandTerm(m[0]))continue;
   const id=m[1].toLowerCase();
   trademarks.set(id,(trademarks.get(id)??0)+1);
 }
 for(const [id,count] of trademarks){
   // This capture alphabet is ASCII letters, digits and literal hyphens.
   // A hyphen outside a character class cannot be identity-escaped with /u.
   const literalId=new RegExp('(?<![A-Za-z0-9-])'+id+'(?![A-Za-z0-9-])','giu');
   if([...candidate.matchAll(literalId)].length<count){
     out.push('changed-trademark');break;
   }
 }
 if(/\b(?:dampen|dampened|damping)\b/iu.test(source)&&/降壓|減壓|減振|抑振/u.test(candidate)
    &&!/\b(?:pressure|vibration)\b/iu.test(source)&&/\b(?:water|solvent|IPA|cloth|sponge|wiper|pad|cleaning fluid)\b/iu.test(source))out.push('wetting-as-pressure');
 if(maintenancePM(source,fromPage)&&/(?:首相|總理|專案經理)/u.test(candidate))out.push('maintenance-abbreviation-wrong-domain');
 if(transferRoleConflict(source,candidate))out.push('transfer-role-reversal');
 const contentsNumbers=reviewedContentsNumbers(source,candidate);
 if(contentsNumbers===false||contentsNumbers===null&&figures(source)!==figures(candidate))out.push('number-mismatch');
 else {
   if(numberUnitConflict(source,candidate))out.push('number-unit-binding');
   if(printedMeasurementConflict(source,candidate))out.push('printed-measurement-changed');
 }
 return out;
}
