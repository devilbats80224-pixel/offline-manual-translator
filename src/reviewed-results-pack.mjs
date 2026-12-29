import {projectRetainedDraftAlignment} from './retained-reading-alignment.mjs';
// Build-time, source-authorized translations only. Never load a pack from an
// uploaded document, query parameter, remote search result or browser storage.
import {repairNotes} from './region-repair.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {selectReviewedPageCandidate} from './reviewed-selective-proof.mjs';
import {reviewedUnitDigest as reviewedResultUnitKey} from './reviewed-pdf-reuse.mjs';
export {reviewedResultUnitKey};
export const publishedReviewedResults=Object.freeze([]);
const digest=/^[a-f0-9]{64}$/u;
function inspectCoverage(sections,illustratedPages){
 if(!denseOwnDataArray(illustratedPages))return null;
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
     (illustrated&&!Array.isArray(page.captions)))return null;
  if(illustrated)for(const caption of page.captions){
   if(typeof caption?.translation!=='string'||!/[\p{Script=Han}]/u.test(caption.translation))return null;
   captions.push({page:p,box:caption.box,source:'原圖標記（原頁可對照）',translation:caption.translation});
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
export async function applyReviewedResult({source,sections,packs=publishedReviewedResults,illustratedPages=[],sourceUnknownPages=[],prove,catalogConflictFor=noCatalogConflict}){
 if(!source||!Array.isArray(sections)||!sections.length||typeof prove!=='function')return null;
 const candidates=packs.filter(p=>(p?.schema===1||p?.schema===2)&&p.distribution==='approved'&&p.id===source.id&&p.edition===source.key);
 if(candidates.length!==1)return null;
 const pack=candidates[0],figures=inspectCoverage(sections,illustratedPages),unknown=inspectCoverage(sections,sourceUnknownPages);
 if(!reviewedEdition(pack,sections.length)||!figures||!unknown||unknown.size||(figures.size&&pack.schema===1))return null;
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
export async function applyPartialReviewedResult({sections,packs=publishedReviewedResults,illustratedPages=[],sourceUnknownPages=[],prove,isIndependent,catalogConflictFor=noCatalogConflict}){
 if(!sections?.length||typeof prove!=='function'||typeof isIndependent!=='function'||!hasPartialReviewedEdition(sections.length,packs))return null;
 const figures=inspectCoverage(sections,illustratedPages),unknown=inspectCoverage(sections,sourceUnknownPages);
 if(!figures||!unknown)return null;
 try{
  const eligible=packs.filter(p=>reviewedEdition(p,sections.length)&&p.schema===2);
  const match=selectReviewedPageCandidate(await prove(),eligible);
  if(!match||!isIndependent(sections[match.changed-1]))return null;
  const body=sections.map(()=>null),captions=[];
  for(const p of match.reused){
   if(unknown.has(p))return null;
   const value=await reuseOnePage(match.pack,p-1,sections[p-1],figures,catalogConflictFor);
   if(!value)return null;
   body[p-1]=value.body;captions.push(...value.captions);
  }
  return {revision:match.pack.revision,body,reused:match.reused,changed:match.changed,repairs:repairNotes(captions,sections.length)};
 }catch{return null;}
}

// Existing public result distribution has two authority classes. A draft
// is the actual prior product reading, never a reviewed association or
// source/paint/Save token. Only a matching current exact raw edition and
// the same semantic recipe can avoid repeating generation/OCR.
import installedDraftPacks from './public-draft-result-pack.json' with {type:'json'};
import {readReceipt} from './workspace.mjs';
import {matchesCanonicalPublicRawOrigin} from './reviewed-figure-scope.mjs';
// Only the installed, canonical raw-edition reader may attest saved
// source-only rows. An uploaded history/workspace or mutable caller-provided
// pack cannot mint this capability. It is not physical image authority.
const retainedImageEvidence=new WeakMap(),retainedBodyEvidence=new WeakMap();
function installedReadingResult(value,pack,packs){
 if(packs===installedDraftPacks){
  retainedImageEvidence.set(value,{edition:pack.rawSHA,recipe:pack.recipe,rows:value.images.map(row=>({lines:[...row.lines],result:[...row.result],flags:row.unresolved?.slice()??row.lines.map(()=>false)}))});
  retainedBodyEvidence.set(value,{edition:pack.rawSHA,recipe:pack.recipe,lines:pack.body.map(row=>Object.freeze([...row.lines]))});
 }
 return value;
}
// Exact installed source custody only; neither archived targets nor
// archive coordinates give native source/group/paint/Save authority.
export function retainedInstalledBodySource(prior,edition,page,ordinal,source){
 const proof=retainedBodyEvidence.get(prior);
 return !!proof&&proof.edition===edition&&prior.revision===proof.recipe&&Number.isSafeInteger(page)&&page>=1&&Number.isSafeInteger(ordinal)&&ordinal>=0&&proof.lines[page-1]?.[ordinal]===source&&prior.body[page-1]?.lines[ordinal]===source;
}
export function retainedInstalledImageReading(prior,edition,page){
 const proof=retainedImageEvidence.get(prior),row=proof?.rows[page-1];
 if(!row||proof.edition!==edition||prior.revision!==proof.recipe)return null;
 return (claim,i,source,target,unresolved)=>claim?.edition===edition&&claim.page===page&&(i===null?!row.lines.includes(claim.source):Number.isSafeInteger(i)&&row.lines[i]===source&&row.result[i]===target&&row.flags[i]===Boolean(unresolved)&&source===claim.source);
}
export function readBundledDraftResult({source,origin,sections,recipe,packs=installedDraftPacks}={}){
 if(!origin||!Array.isArray(sections)||!digest.test(recipe??''))return null;
 const rows=packs.filter(p=>p.schema==='public-draft-reading-v1'&&p.distribution==='draft'&&(!source||p.id===source.id&&p.edition===source.key)&&matchesCanonicalPublicRawOrigin(p,origin,p.pages)&&p.recipe===recipe&&p.pages===sections.length&&p.automaticStore===false&&p.paintAuthority===false);
 if(rows.length!==1)return null;
 const pack=rows[0];
 try{
  const body=readReceipt(pack.body),images=readReceipt(pack.images);
  if(body.length!==sections.length||images.length!==sections.length||
   body.some((r,i)=>r.label!==sections[i]?.label||r.lines.length!==sections[i].units.length||r.lines.some((x,k)=>x!==sections[i].units[k].text||x!==sections[i].units[k].orig))||
   images.some((r,i)=>!r.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（')))return null;
  return installedReadingResult({body,images,revision:pack.recipe,distribution:'draft',automaticStore:false,paintAuthority:false},pack,packs);
 }catch{return null;}
}

import installedDraftFrames from './public-draft-first-preview.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
// An authenticated exact raw edition can read its prior draft without a PDF
// parser. This is a reading/bitmap preview only; never a live native frame.
const bundledNativeSkeletons=new WeakMap();
export function readEarlyBundledDraft({sha,bytes,recipe,packs=installedDraftPacks,frames=installedDraftFrames}={}){
 const matches=packs.filter(p=>p.schema==='public-draft-reading-v1'&&p.distribution==='draft'&&p.rawSHA===sha&&p.rawBytes===bytes&&p.recipe===recipe&&p.automaticStore===false&&p.paintAuthority===false&&matchesCanonicalPublicRawOrigin(p,verifiedCanonicalPublicSourceOrigin(sha,bytes,p.pages),p.pages));
 if(matches.length!==1)return null;
 const p=matches[0];if(publishedReviewedResults.some(r=>r.id===p.id&&r.edition===p.edition&&r.distribution==='approved'))return null;
 const candidates=frames.filter(f=>f.schema==='public-draft-first-preview-v1'&&f.edition===sha&&f.recipe===recipe&&f.paintAuthority===false&&f.saveAuthority===false&&Number.isSafeInteger(f.width)&&Number.isSafeInteger(f.height)&&f.width>0&&f.height>0&&f.width*f.height<=12e6&&digest.test(f.beforeSHA)&&digest.test(f.afterSHA)&&typeof f.before==='string'&&typeof f.after==='string'&&f.before.length+f.after.length<5e6);
 if(candidates.length>1||candidates.length===0&&!(p.allowReadingOnly===true&&p.nativeSkeletonRole==='source-metadata-only-no-native-ownership'&&digest.test(p.nativeSkeletonSHA)&&p.nativeSkeleton?.length===p.pages))return null;
 try{const body=readReceipt(p.body),images=readReceipt(p.images);if(body.length!==p.pages||images.length!==p.pages)return null;const lazySource=Object.freeze({});bundledNativeSkeletons.set(lazySource,p);return installedReadingResult({body:projectRetainedDraftAlignment({edition:sha,body}),images,revision:p.recipe,frame:candidates[0]??null,lazySource,distribution:'draft',automaticStore:false,paintAuthority:false},p,packs);}catch{return null;}
}

export async function readBundledNativeSkeleton(token,{sha,bytes,recipe}={}){
 const p=bundledNativeSkeletons.get(token);
 if(!p||p.rawSHA!==sha||p.rawBytes!==bytes||p.recipe!==recipe||p.nativeSkeletonRole!=='source-metadata-only-no-native-ownership'||!Array.isArray(p.nativeSkeleton)||p.nativeSkeleton.length!==p.pages||!digest.test(p.nativeSkeletonSHA))return null;
 try{const json=JSON.stringify(p.nativeSkeleton),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(json))),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==p.nativeSkeletonSHA)return null;
  const sections=JSON.parse(json);if(sections.some((s,i)=>s.p!==i+1||s.label!==p.body[i].label||s.units.length!==p.body[i].lines.length||s.units.some((u,k)=>u.text!==p.body[i].lines[k]||u.orig!==u.text||!Array.isArray(u.boxes))))return null;
  return {sections,source:{id:p.id,key:p.edition},illustrated:p.images.flatMap((r,i)=>r.imageReview?.images>0?[i+1]:[]),sha};
 }catch{return null;}
}
