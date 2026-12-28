// A complete old-procedure table cell, not a standalone brand, model
// inference or a general sentence fallback. Geometry binds its explicit
// printed row role before supplying an omitted grammatical object.
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {approvedBrandTerm} from './approved-consumable-brands.mjs';
import {nativeAssociationGraphOwn} from './upload-coverage.mjs';
const grammar=/^None[ \t]+Developed[ \t]+[–—-][ \t]+Some[ \t]+Customers[ \t]+Cleaning[ \t]+With[ \t]+([^\r\n]+)$/u;
const rect=b=>b&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0;
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
export function readNativeOldProcedureCell(source,terms,{nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageLines:lines,documentDigest,sourcePage:page,sourceOrdinal:explicit}={}){
 try{
  const m=typeof source==='string'&&source.length<160&&source.match(grammar),brand=m?.[1];if(!brand||approvedBrandTerm(brand)!==brand||!/[®™]$/u.test(brand))return null;
  if(!(terms instanceof Map)||!(terms.userKeys instanceof Set)||terms.has(source.toLowerCase())||
   [...terms.userKeys].some(k=>typeof k!=='string'||!k.trim()||(source.toLowerCase().includes(k.toLowerCase())||'old procedure:'.includes(k.toLowerCase()))&&!(k.toLowerCase()===brand.toLowerCase()&&terms.get(k)===brand)))return null;
  if(!doc?.renderComparison||doc.fileDigest!==documentDigest||!/^[a-f0-9]{64}$/u.test(documentDigest??'')||!Number.isSafeInteger(page)||page<1||doc.sections[page-1]!==section||section.p!==page||section.view?.rotation!==0||section.units!==units||
   !Array.isArray(units)||units.length>1500||!Array.isArray(lines)||lines.length!==units.length||!nativeAssociationGraphOwn({fileDigest:documentDigest,sections:[section]})||units.some((u,j)=>u.orig!==u.text||u.text!==lines[j])||lines.filter(x=>x===source).length!==1)return null;
  const i=lines.indexOf(source);if(i<0||explicit!=null&&explicit!==i)return null;
  const rows=nativeItemOwnershipForDocument(doc,page)?.rows,u=units[i],boxes=u?.boxes;
  if(u?.orig!==source||!Array.isArray(boxes)||boxes.length!==2||boxes.some(b=>!rect(b)||b.noOverlay!==false||b.orig!==b.text)||boxes.map(b=>b.text).join(' ')!==source||boxes[1].text!==brand)return null;
  const owner=(j,n)=>{const r=rows?.[j];return r?.role==='native-extraction-source-items-only'&&r.sourceSHA===sha(units[j].orig)&&r.lineItemSHAs.length===n&&r.indices.length>0?r:null;};
  const right=owner(i,2);if(!right)return null;
  const leftRows=units.flatMap((v,j)=>v.orig==='Old Procedure:'&&v.boxes?.length===1&&rect(v.boxes[0])&&v.boxes[0].noOverlay===false&&owner(j,1)?[{j,b:v.boxes[0],r:owner(j,1)}]:[]);
  const nextRows=units.flatMap((v,j)=>v.orig==='New Procedure:'&&v.boxes?.length===1&&rect(v.boxes[0])&&v.boxes[0].noOverlay===false&&owner(j,1)?[{j,b:v.boxes[0],r:owner(j,1)}]:[]);
  if(leftRows.length!==1||nextRows.length!==1)return null;
  const old=leftRows[0],next=nextRows[0],[a,b]=boxes,baselineTol=Math.min(.5,a.h*.05),ids=[...right.indices,...old.r.indices,...next.r.indices];
  if(new Set(ids).size!==ids.length||Math.abs(old.b.y-a.y)>baselineTol||Math.abs(old.b.x-next.b.x)>baselineTol||old.b.x+old.b.w>=a.x||next.b.y>=b.y||Math.abs(a.x-b.x)>baselineTol||a.y<=b.y||Math.max(a.h,b.h)/Math.min(a.h,b.h)>1.2)return null;
  if(units.some((v,j)=>j!==i&&j!==old.j&&v.boxes?.some(q=>!rect(q)||boxes.some(t=>overlap(t,q))||Math.abs(q.y-a.y)<=baselineTol&&q.x<a.x&&q.x+q.w>old.b.x)))return null;
  return '尚未建立程序；部分客戶使用 '+brand+' 清潔。';
 }catch{return null;}
}
