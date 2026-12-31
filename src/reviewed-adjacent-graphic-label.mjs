// Independently observed source-photo labels. Match the exact original image,
// its page/occurrence and pre-existing reading; never infer cropped letters,
// erase photos, or apply a label from a different source owner.
import pins from './reviewed-adjacent-graphic-label-pins.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const within=(b,r)=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=r[0]&&b[1]>=r[1]&&b[2]<=r[2]&&b[3]<=r[3]&&b[0]<b[2]&&b[1]<b[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function validateReviewedAdjacentGraphicInsertion({q,source,cat,pack,photos,regions}){
 try{
  const g=q.localGraphicReview,p=q.localCorrection.proof,w=g.insertedGraphic,pin=pins.find(x=>x.edition===q.edition&&x.page===q.page),owner=source.objects.find(o=>o.xref===w?.ownerXref);
  const additions=q.graphics.filter(x=>x.insertedFromBlank===true),retained=q.graphics.filter(x=>x.insertedFromBlank!==true);
  if(!w||!pin||!owner||!cat||w.ownerXref!==pin.ownerXref||w.sourceLabelPinSHA!==H(pin)||source.sourceReviewEvidence?.insertedGraphicSHA!==H(w)||w.ownerKey!==`rgba:${owner.width}x${owner.height}:${owner.rgbaSHA}`||!cat.sourceOwners.some(o=>o.key===w.ownerKey&&o.operatorIndex===owner.operatorIndex&&same(o.box,owner.box))||pin.assetSHA!==owner.rgbaSHA||pin.rawAssetSHA!==owner.rawAssetSHA||w.priorImageReadingSHA!==pin.oldImageSHA||w.priorImageReadingSHA!==H(pack.images?.[q.page-1])||w.preservedOwners?.length!==source.objects.length||!same(additions.map(x=>({source:x.source,target:x.target,sourceAssetBox:x.sourceAssetBox,sourceAssetCropSHA:x.sourceAssetCropSHA,partial:x.partial})),pin.rows)||g.inkReviewSHA!==H({rows:q.graphics,preservedOwners:w.preservedOwners})||p.graphicRegions?.length!==pin.rows.length)return false;
  for(const [i,x]of w.preservedOwners.entries()){const o=source.objects[i];if(x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA||!hex(x.sourcePhotoRGBASHA)||!same(x.framePhotoBox,photos[i])||regions.some(b=>overlap(b,x.framePhotoBox)))return false;}
  for(const [i,row]of additions.entries()){
   const r=p.graphicRegions[i];if(row.ownerXref!==owner.xref||row.ownerRGBA!==owner.rgbaSHA||!within(row.sourceAssetBox,[0,0,owner.width,owner.height])||!hex(row.sourceAssetCropSHA)||row.partial&&(!row.source.includes('…')||!pin.nativeMeaning.length)||r.source!==row.source||r.target!==row.target||r.ownerXref!==row.ownerXref||r.ownerRGBA!==row.ownerRGBA||!same(r.sourceAssetBox,row.sourceAssetBox)||r.partial!==row.partial||!same(row.boxes,[r.region])||!within(row.inkBounds,r.region))return false;
  }
  // An independently verified existing adjacent reading is distinct from
  // a newly inserted label. Bind it to the previous image reading and exact
  // catalog photograph, and require the actual prior/after crop to agree.
  if(!same(retained.map(x=>({source:x.source,target:x.target,ownerXref:x.ownerXref,ownerRGBA:x.ownerRGBA,priorCropSHA:x.priorCropSHA,boxes:x.boxes})),pin.retainedExistingRows??[]))return false;
  for(const x of retained){
   const o=source.objects.find(v=>v.xref===x.ownerXref&&v.rgbaSHA===x.ownerRGBA),old=pack.images?.[q.page-1],i=x.originalIndex;
   if(!o||!Number.isSafeInteger(i)||old?.lines[i]!==x.source||old.result[i]!==x.target||!cat.sourceOwners.some(v=>v.key===`rgba:${o.width}x${o.height}:${o.rgbaSHA}`&&v.operatorIndex===o.operatorIndex&&v.state==='existing-reviewed-image-reading')||!hex(x.priorCropSHA)||x.priorCropSHA!==x.afterCropSHA||x.originalCropSHA===x.priorCropSHA||!x.boxes?.length||!x.boxes.some(b=>within(x.inkBounds,b)))return false;
  }
  // A cropped label is translated only in its already confirmed equipment
  // context, without promoting an invented spelling to a reusable sentence.
  if(pin.nativeMeaning.some(v=>!Number.isInteger(v.ordinal)||sha(q.body.lines[v.ordinal])!==v.sourceSHA||sha(q.body.result[v.ordinal])!==v.targetSHA))return false;
  return true;
 }catch{return false;}
}

// Existing original camera time and clipped date marks are physical
// metadata, not operating instructions or learned OCR strings.
export function validateRecoveredPreservedPhotoMetadata({q,source,photos,regions}){
 try{
  const g=q.localGraphicReview,owners=g.preservedPhotoOwners,marks=g.preservedCameraTimes,e=source.sourceReviewEvidence;
  if(!Array.isArray(owners)||owners.length!==source.objects.length||e.preservedPhotoOwnersSHA!==H(owners)||!Array.isArray(marks)||!marks.length||e.preservedCameraTimeSHA!==H(marks))return false;
  for(const [i,x]of owners.entries()){const o=source.objects[i];if(x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||!same(x.framePhotoBox,photos[i])||!hex(x.sourcePhotoRGBASHA)||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA||regions.some(b=>overlap(b,x.framePhotoBox)))return false;}
  const seen=new Set();
  for(const m of marks){const axis=source.objects.find(o=>o.xref===m.xref),photo=owners.find(o=>o.xref===m.xref);
   if(!axis||!photo||seen.has(m.xref)||m.assetSHA!==axis.rgbaSHA||m.rawAssetSHA!==axis.rawAssetSHA||!within(m.sourceAssetBox,[0,0,axis.width,axis.height])||!hex(m.sourceAssetCropSHA)||!same(m.framePhotoBox,photo.framePhotoBox)||m.sourcePhotoRGBASHA!==photo.sourcePhotoRGBASHA||m.afterPhotoRGBASHA!==photo.afterPhotoRGBASHA||! /^(?:[1-9]|1[0-2]):[0-5]\d(?:AM|PM)$/u.test(m.literal)||! /^\d{1,2}$/u.test(m.visibleDateFragment)||m.disposition!=='camera-time-and-cropped-date-kept-verbatim-not-operation'||m.automaticStore!==false||q.graphics.some(x=>x.ownerXref===m.xref))return false;seen.add(m.xref);
  }
  return true;
 }catch{return false;}
}
