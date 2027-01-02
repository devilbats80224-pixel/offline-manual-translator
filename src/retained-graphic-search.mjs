import {readReviewedAcceptedCallbackBatchPage} from './retained-accepted-callback-batch.mjs';
// Separate source-derived visual SEARCH custody. Neither a body/native owner
// nor a fresh raster renderer is needed: same exact original and final
// archive PNG, current source reading, and independently measured actual ink
// bands must agree. This never grants native paint, semantic or Save authority.
import proof from './public-retained-graphic-search-proof.json' with {type:'json'};
import {readRetainedSearchablePage} from './retained-searchable-archive.mjs';
import {completedVisualFrameReadingStamp} from './reviewed-results-pack.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const pin='f0dc903319f412b929b7d1284404c48383afb386cf4a427b81c8f19bb56a25f8';
const valid=proof.schema==='exact-retained-graphic-search-v1'&&proof.sourceOnly===true&&proof.paintAuthority===false&&proof.saveAuthority===false&&proof.automaticStore===false&&Array.isArray(proof.records)&&proof.records.every(r=>/^[a-f0-9]{64}$/u.test(sha(JSON.stringify(r))??''))&&sha(JSON.stringify({...proof,records:proof.records.map(r=>sha(JSON.stringify(r)))}))===pin;
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const sameRows=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>{const y=b[i];return x.rowId===y.rowId&&x.source===y.source&&x.translation===y.translation&&JSON.stringify(x.memberOrdinals)===JSON.stringify(y.memberOrdinals)&&JSON.stringify(x.boxes)===JSON.stringify(y.boxes);});
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function readRetainedGraphicSearchRows({pack,frame,image,bodyRows,sourceDerivedProofSHA}={}){
 try{
  if(!valid||!pack||!frame||!image||!Array.isArray(bodyRows)||frame.localCapture===true||frame.edition!==pack.rawSHA)return [];
  const historicalCallback=readReviewedAcceptedCallbackBatchPage(pack,frame.page);
  // A bound local body-only archive may replace this frame while preserving
  // every exact prior graphic witness. Read the same current full proof;
  // never admit the old image/hash as current or create new graphic custody.
  const callback=historicalCallback?.record.graphics.length?readRetainedSearchablePage(pack,frame.page):historicalCallback;
  if(historicalCallback?.record.graphics.length&&(!callback||JSON.stringify(callback.record.graphics)!==JSON.stringify(historicalCallback.record.graphics)||callback.proofSHA!==historicalCallback.proofSHA&&callback.record.priorArchiveProofSHA!==historicalCallback.proofSHA))return [];
  // New actual, independently source-bound adjacent three-row wordmark
  // captures carry their exact graphic custody in the same page proof.
  // No separate legacy graphic manifest or second drawing is necessary.
  const actualWordmark=!historicalCallback&&sourceDerivedProofSHA&&image.lines?.length?readRetainedSearchablePage(pack,frame.page):null;
  if(actualWordmark?.record.actualWordmarkReview||actualWordmark?.record.localAdjacentPhoto||actualWordmark?.record.localTypedCorrection||actualWordmark?.record.localGraphicReview||actualWordmark?.record.localInstitutionWordmark||actualWordmark?.record.existingGraphicReview||actualWordmark?.record.tiledCoverReview||actualWordmark?.record.capturedGraphicReview||actualWordmark?.record.actualExistingMixedReview){
   const r=actualWordmark.record,graphics=r.graphics,clocks=r.localTypedCorrection?.kind==='exact-reviewed-provisional-typed-body-local-correction-v1'?r.localTypedCorrection.originalClockRows.map(x=>x.text):[],offset=clocks.length;
   if(clocks.some((x,i)=>image.lines[i]!==x||image.result[i]!==x))return [];
   if(frame.imageSHA!==sha(completedVisualFrameReadingStamp(actualWordmark.images,{image:true}))||frame.bodySHA!==sha(completedVisualFrameReadingStamp(actualWordmark.body))||actualWordmark.proofSHA!==sourceDerivedProofSHA||frame.retainedSearchableProofSHA!==actualWordmark.proofSHA||frame.captureRecipe!==actualWordmark.proofSHA||frame.beforeSHA!==r.beforeSHA||frame.afterSHA!==r.afterSHA||frame.packageSHA!==r.basePackageSHA||bodyRows.length!==actualWordmark.rows.length||bodyRows.some((b,i)=>{const a=actualWordmark.rows[i];return b.rowId!==a.rowId||b.source!==a.source||b.translation!==a.translation||JSON.stringify(b.memberOrdinals)!==JSON.stringify(a.memberOrdinals)||JSON.stringify(b.boxes)!==JSON.stringify(a.boxes);})||graphics.length+offset!==image.lines.length||graphics.length+offset!==image.result.length||image.unresolved?.some(Boolean)||graphics.some((g,i)=>g.source!==image.lines[i+offset]||g.target!==image.result[i+offset]))return [];
   return graphics.map((g,i)=>({rowId:'graphic:'+i,source:g.source,translation:g.target,boxes:g.boxes.map(b=>b.slice())}));
  }
  if(callback?.record.graphics.length){
   const r=callback.record,graphics=r.graphics;
   if(callback.proofSHA!==sourceDerivedProofSHA||frame.retainedSearchableProofSHA!==callback.proofSHA||frame.captureRecipe!==callback.proofSHA||frame.beforeSHA!==r.beforeSHA||frame.afterSHA!==r.afterSHA||frame.packageSHA!==r.basePackageSHA||JSON.stringify(bodyRows)!==JSON.stringify(callback.rows)||graphics.length!==image.lines?.length||graphics.length!==image.result?.length||image.unresolved?.some(Boolean))return [];
   if(graphics.some((g,i)=>g.source!==image.lines[i]||g.target!==image.result[i]))return [];
   return graphics.map((g,i)=>({rowId:'graphic:'+i,source:g.source,translation:g.target,boxes:g.boxes.map(b=>b.slice())}));
  }
  const matches=proof.records.filter(r=>r.edition===frame.edition&&r.page===frame.page);
  if(matches.length!==1)return [];
  const r=matches[0],bounds=[0,0,frame.width,frame.height],regions=r.regions??[r.region];
  // Existing independently verified graphic rows survive a strictly
  // disjoint, source-pinned terminology repair of body text.
  const inherited=(r.sourceProofSHA!==sourceDerivedProofSHA||r.afterSHA!==frame.afterSHA)?readRetainedSearchablePage(pack,frame.page):null,correction=inherited?.record.localTerminologyCorrection;
  const inheritedGraphics=correction&&inherited.proofSHA===sourceDerivedProofSHA&&frame.retainedSearchableProofSHA===inherited.proofSHA&&frame.captureRecipe===inherited.proofSHA&&inherited.record.priorArchiveProofSHA===r.sourceProofSHA&&correction.priorArchiveProofSHA===r.sourceProofSHA&&correction.priorAfterSHA===r.afterSHA&&correction.priorBeforeSHA===r.beforeSHA&&correction.afterSHA===frame.afterSHA&&inherited.record.afterSHA===frame.afterSHA&&sameRows(inherited.rows,bodyRows)&&correction.exteriorChanged===0&&correction.foreignChanged===0&&correction.rows?.every(x=>box(x.localRect)&&regions.every(g=>!intersects(x.localRect,g)))&&inherited.record.graphics?.length===r.rows.length&&r.rows.every((g,i)=>{const h=inherited.record.graphics[i];return h?.source===g.source&&h.target===g.target&&JSON.stringify(h.boxes)===JSON.stringify(g.boxes)&&JSON.stringify(h.changedInkPixels)===JSON.stringify(g.changedInkPixels)&&JSON.stringify(h.afterCropRGBASHA)===JSON.stringify(g.afterCropRGBASHA);});
  if(r.sourceCaptureSHA!==pack.captureSHA||r.beforeSHA!==frame.beforeSHA||(!inheritedGraphics&&(r.afterSHA!==frame.afterSHA||r.captureRecipe!==frame.captureRecipe||r.sourceProofSHA!==sourceDerivedProofSHA))||r.packageSHA!==frame.packageSHA||r.imageSHA!==frame.imageSHA||!(r.priorWhite===true||r.priorWhite===false&&r.localGraphicCustody===true)||!Array.isArray(regions)||!regions.length||regions.some(b=>!box(b)||!contains(bounds,b))||r.rows.length!==image.lines?.length||r.rows.length!==image.result?.length||image.unresolved?.some(Boolean))return [];
  const sourceDerived=r.localGraphicCustody===true?readRetainedSearchablePage(pack,frame.page):null;
  if(r.localGraphicCustody===true&&(!sourceDerived||sourceDerived.proofSHA!==sourceDerivedProofSHA||!Array.isArray(sourceDerived.record.graphics)))return [];
  const occupied=bodyRows.flatMap(r=>r.boxes),out=[];
  for(const [i,row] of r.rows.entries()){
   const region=row.region??r.region;if(!regions.some(b=>b.every((v,k)=>v===region?.[k])))return [];
   if(sourceDerived){const g=sourceDerived.record.graphics[i];if(!g||g.source!==row.source||g.target!==row.target||JSON.stringify(g.boxes)!==JSON.stringify(row.boxes)||JSON.stringify(g.changedInkPixels)!==JSON.stringify(row.changedInkPixels)||JSON.stringify(g.afterCropRGBASHA)!==JSON.stringify(row.afterCropRGBASHA)||g.background==='exact-reviewed-local-graphic'&&(!hex(row.positionEvidenceSHA)||row.positionEvidenceSHA!==g.positionEvidenceSHA))return [];}
   if(row.ordinal!==i||row.source!==image.lines[i]||row.target!==image.result[i]||!row.target.trim()||row.source===row.target||!Array.isArray(row.boxes)||!row.boxes.length||row.boxes.length!==row.changedInkPixels.length||row.boxes.length!==row.afterCropRGBASHA.length||row.boxes.some(b=>!box(b)||!contains(region,b)||occupied.some(a=>intersects(a,b)))||row.changedInkPixels.some((n,k)=>!Number.isSafeInteger(n)||n<20||n>(row.boxes[k][2]-row.boxes[k][0])*(row.boxes[k][3]-row.boxes[k][1]))||row.afterCropRGBASHA.some(x=>!hex(x)))return [];
   occupied.push(...row.boxes);out.push({rowId:'graphic:'+i,source:row.source,translation:row.target,boxes:row.boxes.map(b=>b.slice())});
  }
  return out;
 }catch{return [];}
}
