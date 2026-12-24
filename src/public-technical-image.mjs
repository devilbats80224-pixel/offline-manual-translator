// Independently source-reviewed public screenshot: exact original image
// owner and the printed "List" label. No generic OCR spelling rule, no
// permission to paint a new image or to create a memory entry.
import {publicTechnicalImageClaim as claim,hasPublicTechnicalImagePage} from './public-technical-image-claim.mjs';
import {readVerifiedPublicImageOwner} from './reviewed-image-owner-worker-client.mjs';
export {hasPublicTechnicalImagePage} from './public-technical-image-claim.mjs';
const entryProofs=new WeakMap();
const source='List',target='清單（List）',box=Object.freeze([318,139.2,332.4,144.4]);
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((n,i)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n-b[i])<.000001);
const rect=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)&&a[2]>a[0]&&a[3]>a[1];
const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const area=a=>(a[2]-a[0])*(a[3]-a[1]);
const near=(a,b)=>rect(a)&&overlap(a,b)>=Math.min(area(a),area(b))*.45&&overlap(a,b)>=area(b)*.30;
// Fresh OCR only: replace the exact physical label when uniquely recognized;
// if no label covers its known original region, append a source-only reading.
// Unrelated same-text or conflicting labels remain untouched; ambiguity held.
export function recoverPublicTechnicalImageLabel(token,labels){
 if(!readVerifiedPublicImageOwner(token,claim)||!Array.isArray(labels))return null;
 const spatial=labels.filter(x=>near(x?.box,box));
 const exact=spatial.filter(x=>x.text===source&&same(x.figure,claim.anchor));
 if(spatial.length!==exact.length||exact.length>1)return null;
 if(!exact.length&&labels.some(x=>x?.text===source&&!rect(x.box)))return null;
 const entry=Object.freeze({text:source,kind:'label',readingOnly:true,confidence:0,publicTechnicalImageSource:true});
 entryProofs.set(entry,token);return Object.freeze({entry,labels:labels.filter(x=>!exact.includes(x)).concat(entry),matchedOriginal:exact.length===1,marker:Object.freeze({owner:claim.rgbaSHA,box})});
}
export function publicTechnicalImageTarget(token,entry){return readVerifiedPublicImageOwner(token,claim)&&entryProofs.get(entry)===token&&entry?.publicTechnicalImageSource===true&&entry.text===source&&entry.readingOnly===true&&!entry.box&&!entry.figure?target:null;}
// Old saved rows without a provenance marker or actual source placement
// cannot be relabeled merely from their text. Preserve them and ask the
// normal scanner to revalidate just this original page.
export function revalidatePublicTechnicalImageSection(token,section){
 if(!readVerifiedPublicImageOwner(token,claim)||!section||!Array.isArray(section.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return null;
 const hits=section.lines.flatMap((s,i)=>s===source?[i]:[]);
 if(hits.length!==1)return null;
 const i=hits[0],markers=section.publicImageSourceReadings?.filter(m=>m.i===i)??[];
 if(markers.length===1&&markers[0].owner===claim.rgbaSHA&&same(markers[0].box,box)&&section.result[i]===target&&!section.labelBoxes?.some(b=>b.i===i))return section;
 // Only saved physical label coordinates can justify updating this old row.
 const placements=section.labelBoxes?.filter(b=>b.i===i&&same(b.figure,claim.anchor)&&near(b.box,box))??[];
 if(placements.length!==1||markers.length)return null;
 const result=section.result.slice();result[i]=target;const flags=section.unresolved?.slice();if(flags)flags[i]=false;
 const review=section.imageReview;
 return {...section,result,review:true,labelBoxes:section.labelBoxes.filter(b=>b.i!==i),...(flags?{unresolved:flags}:{}),
  ...(review?{imageReview:{...review,untranslated:Math.max(0,review.untranslated-Number(section.result[i]===source)),unplaced:(review.unplaced??0)+1}}:{}),
  publicImageSourceReadings:[...(section.publicImageSourceReadings??[]),{i,owner:claim.rgbaSHA,box:box.slice()}]};
}

// A fresh physically matched OCR witness can reconcile an old source-only
// untranslated row with no persisted location. Only the single original
// label changes; unrelated saved pairs and placements remain as they were.
export function reconcilePublicTechnicalImageAfterFresh(token,recovery,oldSection){
 if(!readVerifiedPublicImageOwner(token,claim)||!recovery?.matchedOriginal||publicTechnicalImageTarget(token,recovery.entry)!==target||!oldSection||!Array.isArray(oldSection.lines)||!Array.isArray(oldSection.result)||oldSection.lines.length!==oldSection.result.length)return null;
 const hits=oldSection.lines.flatMap((s,i)=>s===source?[i]:[]);
 if(hits.length===0){
  const i=oldSection.lines.length;
  if(oldSection.publicImageSourceReadings?.length)return null;
  const prior=oldSection.imageReview??{images:1,labels:0,uncertain:0,untranslated:0};
  return {...oldSection,label:oldSection.label.replace(/（\d+ 段）/u,'（'+(prior.labels+1)+' 段）'),lines:[...oldSection.lines,source],result:[...oldSection.result,target],review:true,...(oldSection.unresolved?{unresolved:[...oldSection.unresolved,false]}:{}),publicImageSourceReadings:[{i,owner:claim.rgbaSHA,box:box.slice()}],imageReview:{...prior,labels:prior.labels+1,unplaced:(prior.unplaced??0)+1}};
 }
 if(hits.length!==1)return null;
 const i=hits[0];if(oldSection.result[i]!==source||oldSection.publicImageSourceReadings?.some(x=>x.i===i)||oldSection.labelBoxes?.some(x=>x.i===i))return null;
 const result=oldSection.result.slice();result[i]=target;const flags=oldSection.unresolved?.slice();if(flags)flags[i]=false;
 return {...oldSection,result,review:true,...(flags?{unresolved:flags}:{}),publicImageSourceReadings:[...(oldSection.publicImageSourceReadings??[]),{i,owner:claim.rgbaSHA,box:box.slice()}],imageReview:{...oldSection.imageReview,untranslated:Math.max(0,(oldSection.imageReview?.untranslated??1)-1),unplaced:(oldSection.imageReview?.unplaced??0)+1}};
}
