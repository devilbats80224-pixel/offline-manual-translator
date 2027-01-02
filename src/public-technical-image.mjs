import {currentReviewedPublicGraphicTarget} from './current-public-graphic-target.mjs';
// Independently source-reviewed public screenshot: exact original image
// owner and the printed "List" label. No generic OCR spelling rule, no
// permission to paint a new image or to create a memory entry.
import {publicTechnicalImageClaim,publicTechnicalImageClaims,hasPublicTechnicalImagePage,exactPublicTechnicalImageClaim} from './public-technical-image-claim.mjs';
import {readVerifiedPublicImageOwner} from './reviewed-image-owner-worker-client.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
import {verifiedBulkSavedMarkers} from './public-technical-image-bulk.mjs';
export {hasPublicTechnicalImagePage,exactPublicTechnicalImageClaim} from './public-technical-image-claim.mjs';
const entryProofs=new WeakMap();
const trustedClaim=c=>publicTechnicalImageClaims.includes(c);
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((n,i)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n-b[i])<.000001);
const rect=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)&&a[2]>a[0]&&a[3]>a[1];
const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const area=a=>(a[2]-a[0])*(a[3]-a[1]);
const near=(a,b)=>rect(a)&&overlap(a,b)>=Math.min(area(a),area(b))*.45&&overlap(a,b)>=area(b)*.30;
// Fresh OCR only: replace the exact physical label when uniquely recognized;
// if no label covers its known original region, append a source-only reading.
// Unrelated same-text or conflicting labels remain untouched; ambiguity held.
export function recoverPublicTechnicalImageLabel(token,labels,claim=publicTechnicalImageClaim){
 if(!trustedClaim(claim)||!readVerifiedPublicImageOwner(token,claim)||!Array.isArray(labels))return null;
 const {source,sourceReadingBox:box}=claim;
 const spatial=labels.filter(x=>near(x?.box,box));
 const exact=spatial.filter(x=>x.text===source&&same(x.figure,claim.anchor));
 if(spatial.length!==exact.length||exact.length>1)return null;
 if(!exact.length&&labels.some(x=>x?.text===source&&!rect(x.box)))return null;
 const entry=Object.freeze({text:source,kind:'label',readingOnly:true,confidence:0,publicTechnicalImageSource:true});
 entryProofs.set(entry,{token,claim});return Object.freeze({entry,labels:labels.filter(x=>!exact.includes(x)).concat(entry),matchedOriginal:exact.length===1,marker:Object.freeze({owner:claim.rgbaSHA,box})});
}
export function publicTechnicalImageTarget(token,entry){
 const proof=entryProofs.get(entry);
 return proof?.token===token&&trustedClaim(proof.claim)&&readVerifiedPublicImageOwner(token,proof.claim)&&entry?.publicTechnicalImageSource===true&&entry.text===proof.claim.source&&entry.readingOnly===true&&!entry.box&&!entry.figure?currentReviewedPublicGraphicTarget(proof.claim):null;
}
// Old saved rows without a provenance marker or actual source placement
// cannot be relabeled merely from their text. Preserve them and ask the
// normal scanner to revalidate just this original page.
export function revalidatePublicTechnicalImageSection(token,section,claim=publicTechnicalImageClaim,retainedReading=null){
 if(!trustedClaim(claim)||!readVerifiedPublicImageOwner(token,claim)||!section||!Array.isArray(section.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return null;
 const {source,sourceReadingBox:box}=claim,target=currentReviewedPublicGraphicTarget(claim);
 const observations=readPublicImageOcrObservations(section);if(observations===null)return null;
 const hits=section.lines.flatMap((s,i)=>s===source&&!observations.includes(i)?[i]:[]);
 if(hits.length===0&&retainedReading?.(claim,null)&&!section.lines.includes(source)&&!section.publicImageSourceReadings?.some(m=>rect(m.box)&&overlap(m.box,box)>0)&&!section.labelBoxes?.some(m=>rect(m.box)&&overlap(m.box,box)>0)){
  const review=section.imageReview??{images:1,labels:0,uncertain:0,untranslated:0},i=section.lines.length;
  return {...section,label:section.label.replace(/（\d+ 段）/u,'（'+(review.labels+1)+' 段）'),lines:[...section.lines,source],result:[...section.result,target],review:true,unresolved:[...(section.unresolved??section.lines.map(()=>false)),false],publicImageSourceReadings:[...(section.publicImageSourceReadings??[]),{i,owner:claim.rgbaSHA,box:box.slice()}],imageReview:{...review,labels:review.labels+1,unplaced:(review.unplaced??0)+1}};
 }
 if(hits.length!==1)return null;
 const i=hits[0],markers=section.publicImageSourceReadings?.filter(m=>m.i===i)??[];
 if(markers.length===1&&markers[0].owner===claim.rgbaSHA&&same(markers[0].box,box)&&!section.unresolved?.[i]&&!section.labelBoxes?.some(b=>b.i===i)){if(section.result[i]===target)return section;if(section.result[i]===claim.target){const result=section.result.slice();result[i]=target;return {...section,result,review:true};}}
 // Only saved physical label coordinates can justify updating this old row.
 const placements=section.labelBoxes?.filter(b=>b.i===i&&same(b.figure,claim.anchor)&&near(b.box,box))??[];
 const retained=retainedReading&&markers.length===0&&!section.labelBoxes?.some(b=>b.i===i)&&retainedReading(claim,i,source,section.result[i],section.unresolved?.[i]);
 if(!retained&&(placements.length!==1||markers.length))return null;
 const result=section.result.slice();result[i]=target;const flags=section.unresolved?.slice();if(flags)flags[i]=false;
 const review=section.imageReview;
 return {...section,result,review:true,labelBoxes:(section.labelBoxes??[]).filter(b=>b.i!==i),...(flags?{unresolved:flags}:{}),
  ...(review?{imageReview:{...review,untranslated:Math.max(0,review.untranslated-Number(section.result[i]===source)),unplaced:(review.unplaced??0)+Number(!retained||section.unresolved?.[i]===true)}}:{}),
  publicImageSourceReadings:[...(section.publicImageSourceReadings??[]),{i,owner:claim.rgbaSHA,box:box.slice()}]};
}

// A fresh physically matched OCR witness can reconcile an old source-only
// untranslated row with no persisted location. Only the single original
// label changes; unrelated saved pairs and placements remain as they were.
export function reconcilePublicTechnicalImageAfterFresh(token,recovery,oldSection,claim=publicTechnicalImageClaim,overridden=()=>true){
 const {source,sourceReadingBox:box}=claim??{},target=currentReviewedPublicGraphicTarget(claim);
 if(!trustedClaim(claim)||!readVerifiedPublicImageOwner(token,claim)||!recovery?.matchedOriginal||entryProofs.get(recovery.entry)?.claim!==claim||publicTechnicalImageTarget(token,recovery.entry)!==target||!oldSection||!Array.isArray(oldSection.lines)||!Array.isArray(oldSection.result)||oldSection.lines.length!==oldSection.result.length)return null;
 const observations=readPublicImageOcrObservations(oldSection);if(observations===null)return null;
 const hits=oldSection.lines.flatMap((s,i)=>s===source&&!observations.includes(i)?[i]:[]);
 if(hits.length===0){
  const i=oldSection.lines.length;
  const previous=oldSection.publicImageSourceReadings??[];
  if(!Array.isArray(previous)||new Set(previous.map(m=>m.i)).size!==previous.length)return null;
  const approved=verifiedBulkSavedMarkers(token,oldSection,claim.edition,claim.page,claim.rotation,overridden);
  if(previous.some(m=>!approved.includes(m)||!rect(m.box)||overlap(m.box,box)>0)||oldSection.labelBoxes?.some(q=>rect(q.box)&&overlap(q.box,box)>0))return null;
  const prior=oldSection.imageReview??{images:1,labels:0,uncertain:0,untranslated:0};
  return {...oldSection,label:oldSection.label.replace(/（\d+ 段）/u,'（'+(prior.labels+1)+' 段）'),lines:[...oldSection.lines,source],result:[...oldSection.result,target],review:true,...(oldSection.unresolved?{unresolved:[...oldSection.unresolved,false]}:{}),publicImageSourceReadings:[...previous,{i,owner:claim.rgbaSHA,box:box.slice()}],imageReview:{...prior,labels:prior.labels+1,unplaced:(prior.unplaced??0)+1}};
 }
 if(hits.length!==1)return null;
 const i=hits[0];if(oldSection.result[i]!==source||oldSection.publicImageSourceReadings?.some(x=>x.i===i)||oldSection.labelBoxes?.some(x=>x.i===i))return null;
 const result=oldSection.result.slice();result[i]=target;const flags=oldSection.unresolved?.slice();if(flags)flags[i]=false;
 return {...oldSection,result,review:true,...(flags?{unresolved:flags}:{}),publicImageSourceReadings:[...(oldSection.publicImageSourceReadings??[]),{i,owner:claim.rgbaSHA,box:box.slice()}],imageReview:{...oldSection.imageReview,untranslated:Math.max(0,(oldSection.imageReview?.untranslated??1)-1),unplaced:(oldSection.imageReview?.unplaced??0)+1}};
}

// A previous reading marker is not authority for an overridden or stale
// source. Retire only rows actually associated with the affected source
// region, preserve their own literal source and unrelated saved placements.
export function holdPublicTechnicalImageSection(section,claim=publicTechnicalImageClaim){
 if(!trustedClaim(claim)||!section||!Array.isArray(section.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return section;
 const markers=section.publicImageSourceReadings??[],boxes=section.labelBoxes??[];
 if(!Array.isArray(markers)||!Array.isArray(boxes))return section;
 const box=claim.sourceReadingBox,affected=new Set();
 const touches=q=>rect(q?.box)&&overlap(q.box,box)>0;
 const valid=i=>Number.isSafeInteger(i)&&i>=0&&i<section.lines.length;
 for(const m of markers)if(valid(m.i)&&(touches(m)||m.owner===claim.rgbaSHA&&same(m.box,box)))affected.add(m.i);
 for(const b of boxes)if(valid(b.i)&&touches(b))affected.add(b.i);
 if(!affected.size)return section;
 const result=section.result.slice(),flags=section.unresolved?.slice()??section.lines.map(()=>false);
 let oldUntranslated=0,oldUnplaced=0;
 for(const i of affected){
  if(section.unresolved?.[i]===true||!section.unresolved&&section.lines[i]===section.result[i])oldUntranslated++;
  else if(markers.some(m=>m.i===i)&&!boxes.some(b=>b.i===i))oldUnplaced++;
  result[i]=section.lines[i];flags[i]=true;
 }
 const review=section.imageReview??{images:0,labels:section.lines.length,uncertain:0,untranslated:0};
 const untranslated=Math.min(review.labels,Math.max(0,review.untranslated-oldUntranslated)+affected.size);
 const deferred=Math.min(review.deferred??0,review.labels-untranslated);
 const unplaced=Math.max(0,Math.min(review.labels-untranslated-deferred,(review.unplaced??0)-oldUnplaced));
 return {...section,result,unresolved:flags,review:true,publicImageSourceReadings:markers.filter(m=>!affected.has(m.i)),labelBoxes:boxes.filter(b=>!affected.has(b.i)),
  imageReview:{...review,untranslated,unplaced,...(review.deferred!==undefined?{deferred}:{})}};
}
