import {retainedInstalledBodyDraft,retainedInstalledBodySource,readCurrentSourceDerivedArchiveRestorePage} from './reviewed-results-pack.mjs';
import {currentNativeDamagedClipCandidate,currentNativeRotatedClipCandidate} from './native-split-clip-runtime.mjs';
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

// A genuine malformed native source must keep its structural/recovery path,
// but a current exact installed draft may still be read. Protect only these
// exact rows, never stage them for native placement or semantic learning.
export function captureRetainedDamagedSourceDraftPlan({doc,prior,overrides,blocked,current,archiveEligible}={}){
 try{if(!doc||!Array.isArray(doc.sections)||!Array.isArray(prior?.body)||prior.body.length!==doc.sections.length||typeof blocked!=='function'||typeof current!=='function'||!current())return null;
  if(prior.body.some(r=>r.nativeLabelReadings?.length||r.nativeStepReadings?.length))return null;
  const sections=doc.sections,edition=doc.fileDigest,pages=new Map(),archives=new Map(),sources=new Set();
  for(const [i,s] of sections.entries()){
   // A current ordinary archive may intentionally project a different
   // target than the historical damaged source. Validate independently
   // before asking that source's historical reading witness. This gives
   // no damaged/native placement authority and does not relax strict mode.
   if(archiveEligible?.(s.p)===true){
    const archive=readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA:edition,section:s,bodyOverrides:overrides?.body?.[i],imageOverrides:overrides?.images?.[i],blocked,current});
    if(archive?.current()){archives.set(s.p,{section:s,archive});continue;}
   }
   const units=doc.nativeSplitClipCandidatesAt?.(s.p)??[];if(!Array.isArray(units)||new Set(units).size!==units.length)return null;
   const rows=new Map(),rotated=new Map();for(const u of units){const ordinal=s.units.indexOf(u),source=u?.orig;
    if(s.view?.rotation===90&&ordinal>=0&&u.text===source&&u.tr==null&&currentNativeRotatedClipCandidate(doc,s,u)&&retainedInstalledBodySource(prior,edition,s.p,ordinal,source)&&prior.body[i].unresolved?.[ordinal]===true&&!overrides?.body?.[i]?.[ordinal]&&!blocked(source)){rotated.set(ordinal,u);continue;}
    if(ordinal<0||s.view?.rotation!==0||u.text!==source||!source.includes('\ufffd')||u.tr!=null||!currentNativeDamagedClipCandidate(doc,s,u)||overrides?.body?.[i]?.[ordinal]||blocked(source))return null;
    const reading=retainedInstalledBodyDraft(prior,edition,s.p,ordinal,source);
    if(!reading||reading.target===source||!/\p{Script=Han}/u.test(reading.target))return null;
    rows.set(ordinal,{u,reading});sources.add(source);
   }pages.set(s.p,{section:s,units:units.slice(),rows,rotated});
  }
  let valid=true;const live=()=>{if(!valid)return false;try{if(!current()||doc.sections!==sections||doc.fileDigest!==edition)return valid=false;
   for(const [p,q] of archives)if(doc.sections[p-1]!==q.section||archiveEligible?.(p)!==true||!q.archive.current())return valid=false;
   for(const [p,q] of pages){const now=doc.nativeSplitClipCandidatesAt?.(p)??[];if(doc.sections[p-1]!==q.section||now.length!==q.units.length||now.some((u,i)=>u!==q.units[i]))return valid=false;
    for(const [ordinal,u] of q.rotated)if(q.section.units[ordinal]!==u||u.tr!=null||!currentNativeRotatedClipCandidate(doc,q.section,u)||!retainedInstalledBodySource(prior,edition,p,ordinal,u.orig)||prior.body[p-1].unresolved?.[ordinal]!==true||overrides?.body?.[p-1]?.[ordinal]||blocked(u.orig))return valid=false;
    for(const [ordinal,{u,reading}] of q.rows){const source=u.orig,r=retainedInstalledBodyDraft(prior,edition,p,ordinal,reading.source);if(q.section.units[ordinal]!==u||u.text!==source||u.tr!=null||!currentNativeDamagedClipCandidate(doc,q.section,u)||!r||r.source!==reading.source||r.target!==reading.target||r.unresolved!==reading.unresolved||overrides?.body?.[p-1]?.[ordinal]||blocked(source))return valid=false;}
   }return true;
  }catch{return valid=false;}};
  if(!live())return null;
  return Object.freeze({current:live,archive:page=>live()?archives.get(page)?.archive??null:null,has:(page,ordinal)=>pages.get(page)?.rows.has(ordinal)===true,rotated:(page,ordinal)=>pages.get(page)?.rotated.has(ordinal)===true,sourceBlocked:source=>sources.has(source),read:(page,ordinal)=>{const r=pages.get(page)?.rows.get(ordinal);return r&&live()?r.reading:null;}});
 }catch{return null;}
}
