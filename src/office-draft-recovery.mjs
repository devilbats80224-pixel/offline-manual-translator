import {tokens,preserveInstruction} from './core.mjs';

// Alias input is never a new glossary entry. Normalize only the already
// approved source-term reading, when source and target occurrences are
// unique. The caller runs the original complete-sentence acceptance again;
// all model-only output stays a review draft.
const inputAliases=[
 {term:'calibration',approved:'校正',aliases:['校準','校准']},
];
export function normalizeApprovedOfficeDraft(source,raw,terms){
 if(typeof raw!=='string'||typeof source!=='string'||preserveInstruction(source)||source.length>320)return raw;
 if(!inputAliases.some(({term})=>source.toLowerCase().includes(term)))return raw;
 const spans=tokens(source,terms);
 let result=raw;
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
