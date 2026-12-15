// Build-time, source-authorized translations only. Never load a pack from an
// uploaded document, query parameter, remote search result or browser storage.
import {repairNotes,repairIntersection} from './region-repair.mjs';
import {selectReviewedPageCandidate} from './reviewed-selective-proof.mjs';
import {reviewedUnitDigest as reviewedResultUnitKey} from './reviewed-pdf-reuse.mjs';
export {reviewedResultUnitKey};
export const publishedReviewedResults=Object.freeze([]);
const digest=/^[a-f0-9]{64}$/u;
function inspectCoverage(sections,illustratedPages){
 const figures=new Set(illustratedPages);
 return figures.size===illustratedPages.length&&illustratedPages.every(p=>Number.isInteger(p)&&p>=1&&p<=sections.length)?figures:null;
}
const noCatalogConflict=()=>null;
const catalogCode=/^[A-Z][A-Z0-9_-]{2,30}$/u;
async function reuseOnePage(pack,index,section,figures,catalogConflictFor){
 const page=pack.pages[index],p=index+1,captions=[];
 if(!digest.test(page?.visual)||section.label!=='PDF 第 '+p+' 頁'||!section.units?.length||page.units?.length!==section.units.length)return null;
 if(pack.schema===2){
  const illustrated=figures.has(p);
  if(page.figureCoverage!==(illustrated?'reviewed':'none')||(!illustrated&&page.captions?.length)||
     (illustrated&&(!Array.isArray(page.captions)||page.captions.length>200)))return null;
  if(illustrated)for(const caption of page.captions){
   if(typeof caption?.translation!=='string'||!/[\p{Script=Han}]/u.test(caption.translation))return null;
   const [note]=repairNotes([{page:p,box:caption.box,source:'原圖標記（原頁可對照）',translation:caption.translation}],p);
   const bounds=({x,y,w,h})=>[x,y,x+w,y+h];
   // Two translated labels cannot both own effectively the same source pixels.
   // Validate before proving/marking ready, not when canvases are already painted.
   if(captions.some(c=>repairIntersection(bounds(note.box),bounds(c.box))>=
     .65*Math.min(note.box.w*note.box.h,c.box.w*c.box.h)))return null;
   captions.push(note);
  }
 }
 const lines=section.units.map(u=>u.text),result=[],retainedCatalogConflicts=lines.map(()=>null);
 if(lines.some(l=>typeof l!=='string'||!l.trim()))return null;
 const keys=await Promise.all(lines.map(reviewedResultUnitKey));
 for(const [i,[key,zh,flag]] of page.units.entries()){
  if(!digest.test(key)||key!==keys[i]||typeof zh!=='string'||!zh.trim())return null;
  const liveConflict=catalogConflictFor(section.units[i]);
  if(flag==='keep-catalog-conflict'){
   if(!catalogCode.test(zh)||liveConflict!==zh)return null;
   result.push(lines[i]);retainedCatalogConflicts[i]=zh;
   continue;
  }
  if(liveConflict)return null;
  if(flag!==undefined&&(flag!=='keep-website-label'||zh!==lines[i]))return null;
  if(zh===lines[i]&&(flag!=='keep-website-label'||!/^www\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/iu.test(zh)||zh.length>120))return null;
  result.push(zh);
 }
 const unresolved=retainedCatalogConflicts.map(Boolean),review=unresolved.some(Boolean);
 return {body:{label:section.label,lines,result,review,...(review?{retainedCatalogConflicts,unresolved}:{})},captions};
}
function reviewedEdition(p,n){
 return (p?.schema===1||p?.schema===2)&&p.distribution==='approved'&&digest.test(p.edition)&&p.revision&&p.pages?.length===n;
}
export async function applyReviewedResult({source,sections,packs=publishedReviewedResults,illustratedPages=[],prove,catalogConflictFor=noCatalogConflict}){
 if(!source||!Array.isArray(sections)||!sections.length||typeof prove!=='function')return null;
 const candidates=packs.filter(p=>(p?.schema===1||p?.schema===2)&&p.distribution==='approved'&&p.id===source.id&&p.edition===source.key);
 if(candidates.length!==1)return null;
 const pack=candidates[0],figures=inspectCoverage(sections,illustratedPages);
 if(!reviewedEdition(pack,sections.length)||!figures||(figures.size&&pack.schema===1))return null;
 try{
  const pages=[];
  for(const [i,section] of sections.entries()){
   const value=await reuseOnePage(pack,i,section,figures,catalogConflictFor);
   if(!value)return null;
   pages.push(value);
  }
  const repairs=repairNotes(pages.flatMap(p=>p.captions),sections.length);
  const visual=await prove();
  if(!Array.isArray(visual)||visual.length!==sections.length||visual.some((v,i)=>v!==pack.pages[i].visual))return null;
  return {revision:pack.revision,body:pages.map(p=>p.body),repairs};
 }catch{return null;}
}
// A publisher can explicitly mark layout/illustration-only pages independent
// of the procedure. A different page still takes the regular local pipeline;
// only exact, position-matched pages can contribute an approved result.
export const hasPartialReviewedEdition=(count,packs=publishedReviewedResults)=>packs.some(p=>
  reviewedEdition(p,count)&&p.schema===2&&Array.isArray(p.isolatedPages)&&p.isolatedPages.some(i=>Number.isInteger(i)&&i>1&&i<=count));
export async function applyPartialReviewedResult({sections,packs=publishedReviewedResults,illustratedPages=[],prove,isIndependent,catalogConflictFor=noCatalogConflict}){
 if(!sections?.length||typeof prove!=='function'||typeof isIndependent!=='function'||!hasPartialReviewedEdition(sections.length,packs))return null;
 const figures=inspectCoverage(sections,illustratedPages);
 if(!figures)return null;
 try{
  const eligible=packs.filter(p=>reviewedEdition(p,sections.length)&&p.schema===2);
  const match=selectReviewedPageCandidate(await prove(),eligible);
  if(!match||!isIndependent(sections[match.changed-1]))return null;
  const body=sections.map(()=>null),captions=[];
  for(const p of match.reused){
   const value=await reuseOnePage(match.pack,p-1,sections[p-1],figures,catalogConflictFor);
   if(!value)return null;
   body[p-1]=value.body;captions.push(...value.captions);
  }
  return {revision:match.pack.revision,body,reused:match.reused,changed:match.changed,repairs:repairNotes(captions,sections.length)};
 }catch{return null;}
}
