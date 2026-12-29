import {findScopedCorrection} from './translation-memory.mjs';
import {readBundledVerifiedContextualBackfillPage,hasOnlyBundledVerifiedContextualMemory} from './verified-contextual-backfill.mjs';
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
// The prior is already raw-source-fingerprint verified. This selects only
// an independently identified current source row, not an entire document.
// Unknown automatic keys cannot be inferred from their hashes.
export function retainedDraftOverridePlan({edition,body,images,terms,corrections,scope,exactScope,memory}={}){
 if(typeof edition!=='string'||!Array.isArray(body)||!Array.isArray(images)||body.length!==images.length||!(terms instanceof Map)||!Array.isArray(corrections)||!Array.isArray(memory))return null;
 const termKeys=[...(terms.userKeys??[])];
 if(termKeys.some(k=>typeof k!=='string'||!k.trim()))return null;
 const matchers=termKeys.map(k=>new RegExp('(?<![A-Za-z0-9])'+escape(k)+'(?![A-Za-z0-9])','iu'));
 const changed=new Map(),seen=new Set();
 const rowsByPage=body.map((_,i)=>readBundledVerifiedContextualBackfillPage(edition,i+1));
 const seedsByKey=new Map(rowsByPage.flatMap((rows,p)=>rows.map(({ordinal,row})=>[row.key,{p,ordinal,row}])));
 for(const row of memory){
  if(hasOnlyBundledVerifiedContextualMemory([row]))continue;
  const pin=seedsByKey.get(row.key);
  if(!pin||seen.has(row.key))return null;seen.add(row.key);
  const key=pin.p+':'+(pin.ordinal-1);changed.set(key,true);
 }
 const sourceChoice=(source,p,i,figure)=>{
  const exact=findScopedCorrection(corrections,exactScope,source),ordinary=findScopedCorrection(corrections,scope,source);
  // Contradictory active corrections require the ordinary existing route.
  if(exact!==null&&ordinary!==null&&exact!==ordinary)return {conflict:true};
  const manual=exact??ordinary,lexical=matchers.some(re=>re.test(source)),association=!figure&&changed.has(p+':'+i);
  return manual!==null||lexical||association?{manual,lexical,association}:null;
 };
 const scan=(pages,figure)=>pages.map((page,p)=>page.lines.map((source,i)=>sourceChoice(source,p,i,figure)));
 if(body.some(r=>!Array.isArray(r.lines)||r.lines.some(s=>typeof s!=='string'))||images.some(r=>!Array.isArray(r.lines)||r.lines.some(s=>typeof s!=='string')))return null;
 const b=scan(body,false),f=scan(images,true);
 if([...b,...f].some(rows=>rows.some(x=>x?.conflict)))return null;
 if([...changed.keys()].some(k=>{const [p,i]=k.split(':').map(Number);return !b[p]?.[i]?.association;}))return null;
 return {body:b,images:f,changed:b.flat().filter(Boolean).length+f.flat().filter(Boolean).length};
}
