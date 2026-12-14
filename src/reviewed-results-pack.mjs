// Build-time, source-authorized translations only. Never load a pack from an
// uploaded document, query parameter, remote search result or browser storage.
import {repairNotes} from './region-repair.mjs';
import {reviewedUnitDigest as reviewedResultUnitKey} from './reviewed-pdf-reuse.mjs';
export {reviewedResultUnitKey};
export const publishedReviewedResults=Object.freeze([]);
const digest=/^[a-f0-9]{64}$/u;
export async function applyReviewedResult({source,sections,packs=publishedReviewedResults,illustratedPages=[],prove}){
 if(!source||!Array.isArray(sections)||!sections.length||typeof prove!=='function')return null;
 const candidates=packs.filter(p=>(p.schema===1||p.schema===2)&&p.distribution==='approved'&&p.id===source.id&&p.edition===source.key);
 if(candidates.length!==1)return null;
 const pack=candidates[0];
 const figures=new Set(illustratedPages);
 if(figures.size!==illustratedPages.length||illustratedPages.some(p=>!Number.isInteger(p)||p<1||p>sections.length))return null;
 if(figures.size&&pack.schema===1)return null;
 if(!digest.test(pack.edition)||!pack.revision||pack.pages?.length!==sections.length)return null;
 try{
  const body=[], captions=[];
  for(const [index,section] of sections.entries()){
   const page=pack.pages[index];
   if(!digest.test(page?.visual)||section.label!=='PDF 第 '+(index+1)+' 頁'||!section.units?.length||page.units?.length!==section.units.length)return null;
   if(pack.schema===2){
    const illustrated=figures.has(index+1);
    if(page.figureCoverage!==(illustrated?'reviewed':'none')||(!illustrated&&page.captions?.length)||
       (illustrated&&!Array.isArray(page.captions)))return null;
    if(illustrated)for(const caption of page.captions){
     if(typeof caption?.translation!=='string'||!/[\p{Script=Han}]/u.test(caption.translation))return null;
     captions.push({page:index+1,box:caption.box,source:'原圖標記（原頁可對照）',translation:caption.translation});
    }
   }
   const lines=section.units.map(u=>u.text), result=[];
   if(lines.some(l=>typeof l!=='string'||!l.trim()))return null;
   const keys=await Promise.all(lines.map(reviewedResultUnitKey));
   for(const [i,[key,zh,flag]] of page.units.entries()){
    if(!digest.test(key)||key!==keys[i]||typeof zh!=='string'||!zh.trim())return null;
    if(flag!==undefined&&(flag!=='keep-website-label'||zh!==lines[i]))return null;
    if(zh===lines[i]&&(flag!=='keep-website-label'||!/^www\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/iu.test(zh)||zh.length>120))return null;
    result.push(zh);
   }
   body.push({label:section.label,lines,result,review:false});
  }
  const repairs=repairNotes(captions,sections.length);
  const visual=await prove();
  if(!Array.isArray(visual)||visual.length!==sections.length||visual.some((v,i)=>v!==pack.pages[i].visual))return null;
  return {revision:pack.revision,body,repairs};
 }catch{return null;}
}
