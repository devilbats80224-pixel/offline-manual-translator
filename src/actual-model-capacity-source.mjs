// Only a real tokenizer/decoder positional exhaustion may request a new
// source-clause plan. No character budget or fixed number of pieces.
// Preserve every original code unit, punctuation, and unresolved source.
export const actualMarianCapacityHold=d=>d?.untranslated===true&&['marian-input-token-limit','marian-output-token-limit'].includes(d.issue);
const sentenceEnd=t=>/[.!?]\s*$/u.test(t)&&!/\b(?:Fig|No|Dr|Mr|Mrs|Ms|vs|e\.g|i\.e|approx|min|sec)\.\s*$/iu.test(t);
const closedTail=t=>/[\p{L}\p{N}.)!?]\s*$/u.test(t)&&!/\b(?:until|before|after|unless|if|and|or|with|without|of|the|a|an|to|do not)\s*$/iu.test(t);
const dependentStart=t=>/^\s*(?:and|or|but|because|although|unless|until|whereas|with|without|before|after|while|which|that|if|when)\b/iu.test(t);
const clauseStart=t=>/^\s*(?:[A-Z][A-Za-z]|(?:check|verify|inspect|record|repeat|remove|install|ensure|clean|wipe|measure|wait|press|select|open|close|turn|the|this|it|you|we|then)\b)/iu.test(t);
// Semicolons are independently authored clause boundaries only outside quoted
// or bracketed content. Never split protected marker, numeric/unit, or source
// identifier atoms; a source without a real boundary remains explicitly held.
export function actualModelCapacityParts(source){
 if(typeof source!=='string'||!source.trim()||typeof Intl.Segmenter!=='function')return null;
 const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(source),v=>v.segment);
 if(sentences.length>1&&sentences.join('')===source&&sentences.every((s,i)=>s.trim()&&(i===sentences.length-1?closedTail(s):sentenceEnd(s)&&clauseStart(sentences[i+1]))))return Object.freeze(sentences);
 const pieces=[];let start=0,depth=0,quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'||c==='“'||c==='”')quoted=!quoted;if(quoted)continue;if('([{'.includes(c))depth++;else if(')]}'.includes(c))depth=Math.max(0,depth-1);
  if(c===';'&&depth===0){let end=i+1;while(/\s/u.test(source[end]??'')&&end<source.length)end++;const left=source.slice(start,i),right=source.slice(end);
   if(closedTail(left)&&clauseStart(left)&&clauseStart(right)&&!dependentStart(left)&&!dependentStart(right)){pieces.push(source.slice(start,end));start=end;i=end-1;}}
 }
 if(depth||quoted||!pieces.length||!closedTail(source.slice(start))||!clauseStart(source.slice(start)))return null;
 pieces.push(source.slice(start));return pieces.join('')===source?Object.freeze(pieces):null;
}
export async function recoverActualModelCapacity(source,failed,{current=()=>true,translate,accept,acceptWhole=accept,onPart}={}){
 if(!actualMarianCapacityHold(failed)||typeof translate!=='function'||typeof accept!=='function'||!current())return null;
 const memo=new Map(),emit=r=>{try{onPart?.(Object.freeze({source:r.source,target:r.target,translated:r.translated}));}catch{}return [r];};
 async function resolve(text,draft){
  if(!current())return null;
  if(draft&&!draft.untranslated&&typeof draft.text==='string'&&accept(text,draft.text))return emit({source:text,target:draft.text,draft,translated:true});
  if(actualMarianCapacityHold(draft)){
   const parts=actualModelCapacityParts(text);
   if(parts){const result=[];for(const p of parts){if(!current())return null;let next=memo.get(p);if(!next){next=await translate(p,parts.length);if(!current())return null;memo.set(p,next);}
      const sub=await resolve(p,next);if(!sub)return null;result.push(...sub);}return result;}
  }
  return emit({source:text,target:text,draft,translated:false});
 }
 const rows=await resolve(source,failed);if(!rows||!current()||rows.length<2||rows.map(x=>x.source).join('')!==source||!rows.some(x=>x.translated))return null;
 const join=r=>r.translated?(r.source.match(/^\s*/u)?.[0]??'')+r.target.trim()+(r.source.match(/\s*$/u)?.[0]??''):r.source;
 const text=rows.map(join).join(''),complete=rows.every(x=>x.translated);
 if(complete&&!acceptWhole(source,text)||!current())return null;
 return {text,review:true,caution:rows.some(x=>x.draft?.caution===true),verifiedProcedure:false,untranslated:!complete,...(!complete?{issue:'partial-source-capacity',partialSourceReading:true}:{}),sourceGroupReading:complete?'whole-reading-screened':'partial-capacity-source-retained',pieces:rows.map(r=>Object.freeze({source:r.source,target:r.target,translated:r.translated}))};
}
