import {tokens,preserveInstruction} from './core.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';

// Alias input is never a new glossary entry. Normalize only the already
// approved source-term reading, when source and target occurrences are
// unique. The caller runs the original complete-sentence acceptance again;
// all model-only output stays a review draft.
const inputAliases=[
 {term:'calibration',approved:'校正',aliases:['校準','校准']},
];
export function normalizeApprovedOfficeDraft(source,raw,terms){
 if(typeof raw!=='string'||typeof source!=='string'||preserveInstruction(source)||source.length>320)return raw;
 let result=officePublicDraftSense(source,raw,terms);
 if(!inputAliases.some(({term})=>source.toLowerCase().includes(term)))return result;
 const spans=tokens(source,terms);
 for(const {term,approved,aliases} of inputAliases){
   const selected=spans.filter(s=>s.old.toLowerCase()===term);
   if(selected.length!==1||selected[0].value.split(/[（(]/u)[0]!==approved||
      result.includes(approved)||spans.some(s=>s!==selected[0]&&s.value.split(/[（(]/u)[0]===approved))continue;
   const found=aliases.flatMap(alias=>{
     const locations=[];let i=-1;
     while((i=result.indexOf(alias,i+1))!==-1)locations.push({i,alias});
     return locations;
   });
   if(found.length!==1)continue;
   const {i,alias}=found[0];
   result=result.slice(0,i)+approved+result.slice(i+alias.length);
 }
 return result;
}

// Old known-term placeholder drafts were recorded as unresolved. Retry only
// these rows, on demand, without touching any successfully restored text.
export function staleOfficeAliasDraft(source,target,terms){
 if(typeof target!=='string'||target===source||!/[A-Za-z]{2,}/u.test(target.replace(/（[^）]*）|\([^)]*\)/gu,' '))||
   preserveInstruction(source)||source.length>320)return false;
 if(!inputAliases.some(({term})=>source.toLowerCase().includes(term)))return false;
 const spans=tokens(source,terms);
 return inputAliases.some(({term,approved})=>{
   const matching=spans.filter(s=>s.old.toLowerCase()===term);
   return matching.length===1&&matching[0].value.split(/[（(]/u)[0]===approved&&target.includes(matching[0].value);
 });
}

// Verified *reading hints*, not glossary authority. Each rule requires one
// literal source role, distinguishes competing senses in the same owner,
// and fixes only a unique, demonstrably wrong model phrase.
// Visible-violet vs UV: NIST, Solved: The Mystery of the Cloudy Filters (2023);
// THU visible spectrum lecture NP-5-OP, p.27.
// Photoluminescence: IUPAC Gold Book P04623; NTU GIPO 2025-06 newsletter.
// Witness label and optical microgrid are context-dependent plain-language
// drafts, not an approved semiconductor product name or a new corpus term.
const publicReadingHints=[
 {term:'violet',source:/\bviolet (?=(?:(?:witness|identification|inspection|reference|warning) )?(?:label|marker|marking|tag|indicator|colou?r))\b/giu,exclude:/\b(?:ultraviolet|UV|EUV|DUV|violet light)\b/iu,wrong:['紫外線','紫外光'],target:'紫色'},
 {term:'photoluminescent',source:/\bphotoluminescent\b/giu,exclude:/\b(?:bright|shiny|glossy|glowing)\b/iu,wrong:['光亮'],target:'光致發光'},
 {term:'witness label',source:/\bwitness label\b/giu,context:/\b(?:reference|record|ledger|inspection|quality|check|verification|audit)\b/iu,exclude:/\b(?:court|testimony|legal|person|signature)\b/iu,wrong:['證人標籤'],target:'見證標籤（witness label）'},
 {term:'microgrid',source:/\bmicrogrid\b/giu,context:/\b(?:photoluminescent|optical|microscopy|patterned|marker|bookmark)\b/iu,exclude:/\b(?:electric|electrical|energy|power|voltage|distribution|grid connection|island)\b/iu,wrong:['微電網'],target:'微型網格（microgrid）'},
];
export function officePublicDraftSense(source,raw,terms){
 if(typeof raw!=='string'||typeof source!=='string'||preserveInstruction(source)||source.length>320)return raw;
 let result=raw;
 for(const row of publicReadingHints){
  if(terms.has(row.term)||[...source.matchAll(row.source)].length!==1||row.exclude?.test(source)||row.context&&!row.context.test(source)||result.includes(row.target))continue;
  const found=row.wrong.flatMap(word=>{
   const positions=[];let at=-1;while((at=result.indexOf(word,at+1))!==-1)positions.push({word,at});
   return positions;
  });
  if(found.length!==1)continue;
  const {word,at}=found[0],candidate=result.slice(0,at)+row.target+result.slice(at+word.length);
  if(printedNumericInvariant(source,candidate).exact&&!translationIssues(source,candidate,false).length)result=candidate;
 }
 return result;
}
