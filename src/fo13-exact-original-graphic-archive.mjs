// Exact current original/target archival graphic custody; no OCR, native
// paint, translation approval or automatic store is granted by this review.
import records from './fo13-exact-original-graphic-archive.json' with {type:'json'};
import catalog from './public-embedded-image-draft-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>/^[a-f0-9]{64}$/u.test(x??'');
const pins=new Set(['e1bfc3c7e49f7cb2f23295bdbfaf4012d3de472edd3a1658083f48a8000fa8f6','032364d8354618e74fa1b15aa4963d7cf4fce8c06f262d62c182961e237e48bd']);
export function readExactFo13OriginalGraphicPage(pack,page){
 try{
  const r=records.find(x=>x.edition===pack?.rawSHA&&x.page===page),raw=pack?.body?.[page-1],old=pack?.images?.[page-1],native=pack?.nativeSkeleton?.[page-1],cat=catalog.pages.find(x=>x.edition===pack?.rawSHA&&x.page===page);
  if(!r||!pins.has(h(r))||r.sourceCaptureSHA!==pack.captureSHA||r.nativeSkeletonSHA!==pack.nativeSkeletonSHA||r.oldBodySHA!==h(raw)||r.oldImageSHA!==h(old)||r.sourceOnly!==true||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||!hex(r.beforeSHA)||!hex(r.afterSHA)||!hex(r.basePackageSHA)||!native||!cat||!same(native.units.map(u=>u.orig),raw.lines)||native.units.some(u=>u.orig!==u.text)||raw.unresolved.some(Boolean)||!same(r.geometry.viewBox,native.view.viewBox)||r.geometry.rotation!==native.view.rotation||r.geometry.userUnit!==native.view.userUnit)return null;
  if(r.originalOwners.length!==cat.sourceOwners.length||r.originalOwners.length!==old.imageReview.images||r.originalOwners.some((o,i)=>!same(o.sourceOwner,cat.sourceOwners[i])||!hex(o.sourceCropRGBASHA)||!hex(o.afterCropRGBASHA)||o.changedOutsideKnownRegions!==0||!Number.isSafeInteger(o.changedPixels)||o.changedPixels<0||o.changedPixels===0&&o.sourceCropRGBASHA!==o.afterCropRGBASHA))return null;
  if(r.rows.length!==raw.lines.length||new Set(r.rows.map(x=>x.rowId)).size!==raw.lines.length||r.rows.some(x=>!same(x.memberOrdinals,[x.rowId])||x.source!==raw.lines[x.rowId]||x.translation!==raw.result[x.rowId]||!x.boxes?.length))return null;
  const u=r.preservedOriginalUnconfirmedObservations;
  if(!same(u.map(x=>x.ordinal),old.publicImageOcrObservations)||u.some(x=>old.lines[x.ordinal]!==x.literal||old.result[x.ordinal]!==x.literal||x.target!==x.literal||old.unresolved[x.ordinal]!==true||x.disposition!=='old-observation-not-independent-readable-source-do-not-infer'))return null;
  if(r.retainedPrintedLiterals.some(x=>old.lines[x.ordinal]!==x.source||old.result[x.ordinal]!==x.source||old.unresolved[x.ordinal]!==false))return null;
  if(r.exactVisibleGraphicRows.some(g=>old.lines[g.ordinal]!==g.source||old.result[g.ordinal]!==g.target||old.unresolved[g.ordinal]!==false||!cat.sourceOwners.some(o=>o.key===g.ownerKey)||!hex(g.sourceCropRGBASHA)||!hex(g.targetCropRGBASHA)||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<0||(g.source===g.target)!==(g.changedPixels===0)))return null;
  const all=new Set([...u.map(x=>x.ordinal),...r.retainedPrintedLiterals.map(x=>x.ordinal),...r.exactVisibleGraphicRows.map(x=>x.ordinal)]);if(all.size!==old.lines.length)return null;
  const g=r.exactVisibleGraphicRows.filter(x=>x.source!==x.target);if(!same(r.graphics,g.map(x=>({source:x.source,target:x.target,boxes:[x.region],changedInkPixels:[x.changedPixels],afterCropRGBASHA:[x.targetCropRGBASHA]})))||r.photoOnly!==!g.length||r.photoOnly&&r.originalOwners.some(o=>o.changedPixels!==0))return null;
  const image={...old,label:'PDF 第 '+page+' 頁 · 已核對原圖及可讀圖字',review:false,lines:g.length?g.map(x=>x.source):['本頁無可確認的圖中文字。'],result:g.length?g.map(x=>x.target):['原照片細小銘牌保留，未確認的字樣不推測。'],unresolved:g.length?g.map(()=>false):[false],imageReview:{...old.imageReview,labels:g.length,uncertain:0,untranslated:0,unplaced:0,graphicSourceUnknown:0}};delete image.publicImageOcrObservations;
  return {body:structuredClone(raw),images:image,rows:r.rows,proofSHA:h(r),record:r,basePackageSHA:r.basePackageSHA};
 }catch{return null;}
}

// A reviewed unreadable original nameplate is not a missing readable graphic
// translation. Bind the original page and its five unchanged photo occurrences;
// the retired historical target/body is not needed or returned.
export function readFo13P3OriginalPhotoSourceRecord(edition,page){
 try{
  const r=records.find(x=>x.edition===edition&&x.page===page),c=catalog.pages.find(x=>x.edition===edition&&x.page===page);
  if(page!==3||!r||h(r)!=='032364d8354618e74fa1b15aa4963d7cf4fce8c06f262d62c182961e237e48bd'||!r.photoOnly||r.sourceOnly!==true||r.paintAuthority!==false||r.saveAuthority!==false||r.automaticStore!==false||r.graphics.length||r.exactVisibleGraphicRows.length||r.retainedPrintedLiterals.length||r.preservedOriginalUnconfirmedObservations.length!==1||r.preservedOriginalUnconfirmedObservations[0].disposition!=='old-observation-not-independent-readable-source-do-not-infer'||r.originalOwners.length!==5||c?.sourceOwners?.length!==5||!r.originalOwners.every((o,i)=>same(o.sourceOwner,c.sourceOwners[i])&&hex(o.sourceCropRGBASHA)&&o.sourceCropRGBASHA===o.afterCropRGBASHA&&o.changedPixels===0&&o.changedOutsideKnownRegions===0))return null;
  return Object.freeze({geometry:structuredClone(r.geometry),sourceRows:r.rows.map(x=>x.source),owners:r.originalOwners.map(x=>structuredClone(x.sourceOwner))});
 }catch{return null;}
}
