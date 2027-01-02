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

// A complete actual preview can already contain the correct adjacent
// labels. Preserve it unchanged; do not require a fabricated local edit
// simply to qualify the existing proof. Source and visible ink are bound
// as integrity evidence, not a layout/pixel-equality target.
export function validateExistingCompleteAdjacentGraphic({q,source,cat,pack}){
 try{
  const g=q.existingGraphicReview,e=source.sourceReviewEvidence,rows=q.graphics;
  if(!g||g.schema!=='actual-existing-complete-adjacent-graphic-source-v1'||g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false||!cat||g.beforeSHA!==q.beforeSHA||g.afterSHA!==q.afterSHA||g.actualCaptureSHA!==q.actualCaptureSHA||e.existingGraphicReviewSHA!==H(g)||g.sourceCatalogPageSHA!==H(cat)||g.priorImageReadingSHA!==H(pack.images?.[q.page-1])||g.inkReviewSHA!==H(rows)||!Array.isArray(rows)||rows.length!==q.image.imageReview.labels||!same(e.sourceGraphicRows,rows.map(x=>({source:x.source,target:x.target,ownerRGBA:x.ownerRGBA,ownerXref:x.ownerXref})))||g.preservedOwners?.length!==source.objects.length||source.objects.length!==cat.sourceOwners.length)return false;
  const [l,b,r,t]=q.geometry.viewBox,sx=q.width/(r-l),sy=q.height/(t-b),occupied=q.rows.flatMap(x=>x.boxes);
  for(const [i,o]of source.objects.entries()){const x=g.preservedOwners[i],c=cat.sourceOwners[i],box=[Math.floor((o.box[0]-l)*sx),Math.floor((t-o.box[3])*sy),Math.ceil((o.box[2]-l)*sx),Math.ceil((t-o.box[1])*sy)];if(c.key.split(':').at(-1)!==o.rgbaSHA||c.operatorIndex!==o.operatorIndex||!same(c.box,o.box)||x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||!same(x.framePhotoBox,box)||!hex(x.sourcePhotoRGBASHA)||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA)return false;}
  for(const [i,x]of rows.entries()){const o=source.objects.find(v=>v.xref===x.ownerXref&&v.rgbaSHA===x.ownerRGBA);if(!o||x.source!==q.image.lines[i]||x.target!==q.image.result[i]||x.source===x.target||!within(x.sourceAssetBox,[0,0,o.width,o.height])||!hex(x.sourceAssetCropSHA)||!hex(x.priorCropSHA)||!hex(x.originalCropSHA)||x.priorCropSHA!==x.afterCropSHA||x.originalCropSHA===x.afterCropSHA||!Number.isSafeInteger(x.inkPixels)||x.inkPixels<1||!x.boxes?.length||x.boxes.some(b=>!within(b,[0,0,q.width,q.height])||occupied.some(v=>overlap(v,b))||g.preservedOwners.some(v=>overlap(v.framePhotoBox,b)))||!x.boxes.some(b=>within(x.inkBounds,b)))return false;occupied.push(...x.boxes);}
  return true;
 }catch{return false;}
}

// A current, independently reviewed source raster inventory can establish
// multiple adjacent readings even when the older OCR catalogue had no page
// entry. Every exact raster occurrence, raw asset, source crop, original
// visible mark and current graphic position stays bound to the sealed
// source record. No guessed fine print, photo replacement, Store or
// native Save authority is derived from this reading-only record.
// A scanned original can contain hundreds of one-row inline images rather
// than named photograph XObjects. Bind a composite to the real paint
// operators and contiguous decoded source strips, never to an invented xref.
export function exactStripCompositeSource(source){
 try{
  const p=source.compositeRasterProof,owners=source.objects,seen=new Set(),receipts=[],eps=1e-6;
  if(!p||p.schema!=='exact-contiguous-original-raster-strips-v1'||p.edition!==source.edition||p.page!==source.page||p.sourceBytes!==source.sourceBytes||p.sourceOnly!==true||p.semanticApproved!==false||p.automaticStore!==false||p.paintAuthority!==false||p.saveAuthority!==false||source.inventory?.unboundRaster!==false||source.inventory?.annotationUnknown!==false||!Number.isSafeInteger(p.operatorCount)||p.operatorCount<=0||!Array.isArray(owners)||!owners.length||p.ownersSHA!==H(owners)||source.sourceReviewEvidence?.compositeRasterProofSHA!==H(p))return false;
  const close=(a,b)=>Math.abs(a-b)<eps,ids=new Set();let named=0,inline=0;
  for(const [i,o]of owners.entries()){
   if(!o||Object.hasOwn(o,'xref')||o.ownerType!=='contiguous-inline-raster-strips'||!hex(o.rgbaSHA)||!hex(o.rawAssetSHA)||!hex(o.originalStripeInventorySHA)||!Number.isSafeInteger(o.width)||o.width<=1||!Number.isSafeInteger(o.height)||o.height<=1||!Array.isArray(o.parts)||o.parts.length!==o.height||o.stripeInventorySHA!==H(o.parts)||o.ownerId!=='stripes:'+o.stripeInventorySHA||ids.has(o.ownerId)||!Array.isArray(o.box)||o.box.length!==4||!o.box.every(Number.isFinite)||!within(o.box,source.view)||owners.slice(0,i).some(x=>overlap(x.box,o.box)))return false;
   ids.add(o.ownerId);const first=o.parts[0],step=first[3]-first[2];
   if(!(step>0)||!close((o.box[2]-o.box[0])/step,o.width)||!close((o.box[3]-o.box[1])/step,o.height)||!close(o.box[3],first[3])||!close(o.box[1],o.parts.at(-1)[2]))return false;
   for(const [j,v]of o.parts.entries()){
    if(!Array.isArray(v)||v.length!==5||!Number.isSafeInteger(v[0])||v[0]<0||v[0]>=p.operatorCount||seen.has(v[0])||!hex(v[4])||!Number.isFinite(v[2])||!Number.isFinite(v[3])||!close(v[3]-v[2],step)||j&&!close(v[3],o.parts[j-1][2]))return false;
    if(v[1]===0)named++;else if(v[1]===1)inline++;else return false;
    seen.add(v[0]);receipts.push({operatorIndex:v[0],expected:1,bound:1,malformed:false});
   }
  }
  receipts.sort((a,b)=>a.operatorIndex-b.operatorIndex);return receipts.length===p.paintCount&&p.paintCount===source.inventory.rasterCount&&p.namedCount===named&&p.inlineCount===inline&&p.paintCount===named+inline&&H(receipts)===p.operatorReceiptSHA;
 }catch{return false;}
}
// Ordinary xrefs remain numeric references. Composite identifiers are
// separate exact digests of their strip inventory, never coerced to xrefs.
export const boundGraphicSourceOwner=(o,v)=>o?.ownerType==='contiguous-inline-raster-strips'?typeof v?.ownerId==='string'&&v.ownerId===o.ownerId&&v.ownerXref===undefined&&v.xref===undefined:o?.ownerType===undefined&&v?.ownerId===undefined&&Number.isSafeInteger(o?.xref)&&o.xref===(v?.ownerXref??v?.xref);
export function validateCurrentSourceOwnedGraphicNotes({q,source,pack,photos,regions}){
 try{
  const g=q.localGraphicReview,p=q.localCorrection?.proof,e=source.sourceReviewEvidence,rows=q.graphics,owners=g.preservedOwners,marks=g.partialOriginalMarks;
  if(source.objects?.some(o=>o.ownerType!==undefined)&&!exactStripCompositeSource(source))return false;
  if(g.schema!=='actual-current-source-owned-graphic-notes-v1'||g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false||!p||source.edition!==q.edition||source.page!==q.page||source.inventory?.annotationUnknown!==false||source.inventory?.unboundRaster!==false||!source.sourceMatches||source.captureSHA!==q.actualCaptureSHA||e.currentOwnedGraphicReviewSHA!==H(g)||g.originalFullPageSHA!==q.beforeSHA||g.priorAfterSHA!==p.priorAfterSHA||g.afterSHA!==q.afterSHA||g.actualCaptureSHA!==q.actualCaptureSHA||g.sourceInventorySHA!==H(source.objects)||g.priorImageReadingSHA!==H(pack.images[q.page-1])||!Array.isArray(rows)||!Array.isArray(owners)||owners.length!==source.objects.length||!Array.isArray(marks)||g.inkReviewSHA!==H({rows,preservedOwners:owners,partialOriginalMarks:marks})||!same(e.sourceGraphicRows,rows.map(x=>({source:x.source,target:x.target,ownerRGBA:x.ownerRGBA,...(x.ownerId?{ownerId:x.ownerId}:{ownerXref:x.ownerXref})})))||rows.length!==q.image.imageReview.labels||rows.length!==q.image.lines.length||rows.length!==q.image.result.length||q.image.unresolved?.some(Boolean)||q.image.imageReview.unplaced!==0)return false;
  for(const [i,v]of owners.entries()){
   const o=source.objects[i];if(!o||!boundGraphicSourceOwner(o,v)||v.assetSHA!==o.rgbaSHA||v.rawAssetSHA!==o.rawAssetSHA||!same(v.framePhotoBox,photos[i])||!hex(v.sourcePhotoRGBASHA)||v.sourcePhotoRGBASHA!==v.afterPhotoRGBASHA||regions.some(b=>overlap(b,v.framePhotoBox)))return false;
  }
  const inserts=rows.filter(v=>v.insertedFromBlank===true);
  if(!Array.isArray(p.graphicRegions)||p.graphicRegions.length!==inserts.length)return false;
  const occupied=q.rows.flatMap(x=>x.boxes),prior=pack.images[q.page-1],pageBounds=[0,0,q.width,q.height],seenMarks=new Set();
  for(const [i,v]of rows.entries()){
   const owner=source.objects.find(o=>boundGraphicSourceOwner(o,v)&&o.rgbaSHA===v.ownerRGBA);
   if(!owner||v.source!==q.image.lines[i]||v.target!==q.image.result[i]||v.source===v.target||!within(v.sourceAssetBox,[0,0,owner.width,owner.height])||!hex(v.sourceAssetCropSHA)||!hex(v.priorCropSHA)||!hex(v.originalCropSHA)||!hex(v.afterCropSHA)||!Array.isArray(v.boxes)||v.boxes.length!==1||!within(v.boxes[0],pageBounds)||!within(v.inkBounds,v.boxes[0])||!Number.isSafeInteger(v.inkPixels)||v.inkPixels<=0||[...occupied,...photos,...regions].some(b=>overlap(b,v.boxes[0])))return false;
   if(v.insertedFromBlank===true){
    const proof=p.graphicRegions[inserts.indexOf(v)];
    if(!proof||proof.source!==v.source||proof.target!==v.target||!boundGraphicSourceOwner(owner,proof)||proof.ownerRGBA!==v.ownerRGBA||!same(proof.sourceAssetBox,v.sourceAssetBox)||!same(proof.region,v.boxes[0])||v.priorCropSHA!==v.originalCropSHA||v.afterCropSHA===v.priorCropSHA)return false;
   }else{
    if(!Number.isSafeInteger(v.originalIndex)||v.priorCropSHA!==v.afterCropSHA||v.originalCropSHA===v.afterCropSHA)return false;
    if(v.priorReadingAuthority==='actual-capture'){
     const capture=g.capturedImageReading,row=capture?.rows?.[v.originalIndex];
     // The actual held output can contain an already correct adjacent label
     // missing from the historical OCR pack. Admit only the exact sealed
     // current capture row and identical visible ink, not a new inference.
     if(!capture||capture.captureSHA!==q.actualCaptureSHA||!hex(capture.imageSHA)||e.capturedImageReadingSHA!==H(capture)||row?.index!==v.originalIndex||row.source!==v.source||row.target!==v.target)return false;
    }else if(v.priorReadingAuthority!==undefined||prior.lines[v.originalIndex]!==v.source||prior.result[v.originalIndex]!==v.target)return false;
   }
   occupied.push(v.boxes[0]);
  }
  for(const mark of marks){
   const owner=source.objects.find(o=>boundGraphicSourceOwner(o,mark)),key=JSON.stringify([mark.ownerId??mark.xref,mark.sourceAssetBox]);
   if(!owner||seenMarks.has(key)||mark.assetSHA!==owner.rgbaSHA||mark.rawAssetSHA!==owner.rawAssetSHA||!within(mark.sourceAssetBox,[0,0,owner.width,owner.height])||!hex(mark.sourceAssetCropSHA)||typeof mark.visibleFragment!=='string'||!mark.visibleFragment.includes('…')||!(mark.disposition==='clipped-original-brand-or-identifier-preserved-not-learned'||owner.ownerType==='contiguous-inline-raster-strips'&&mark.disposition==='clipped-or-unreadable-original-physical-mark-preserved-not-learned')||mark.automaticStore!==false)return false;
   seenMarks.add(key);
  }
  return true;
 }catch{return false;}
}

// Independently localized UI screenshots are not equipment photographs.
// Only exact source-owner label rectangles may change; all actual nontext
// pixels (buttons, icons, field values and diagram geometry) remain bound to
// the original frame. This sealed reading-only archive grants no native
// paint, Store or Save authority, and never promotes uncertain OCR strings.
// Exact decoded all-zero alpha annotation placeholders own no visible
// frame pixels. Their source bytes remain pinned, but overlapping visible
// body/photograph geometry belongs to the actual paint occurrences.
export function reviewedInvisibleSourceRaster(source,o){
 try{const all=source.sourceReviewEvidence?.invisibleSourceRasterOwners,rec=all?.filter(x=>x.operatorIndex===o.operatorIndex);if(!Array.isArray(all)||source.sourceReviewEvidence.invisibleSourceRasterOwnersSHA!==H(all)||rec.length!==1)return false;const a=rec[0],n=o.width*o.height;return Number.isSafeInteger(n)&&n>0&&o.opaque===false&&o.nonOpaquePixels===n&&o.disposition==='exact-source-zero-alpha-raster-no-visible-owner'&&a.xref===o.xref&&a.assetSHA===o.rgbaSHA&&a.rawAssetSHA===o.rawAssetSHA&&a.alphaZeroCount===n&&a.alphaNonzeroCount===0&&hex(a.alphaPlaneSHA)&&a.width===o.width&&a.height===o.height&&a.visiblePaint===false;}catch{return false;}
}
export function validateCurrentSourceUILocalization({q,source,pack,photos,regions}){
 try{
  const g=q.localGraphicReview,p=q.localCorrection?.proof,e=source.sourceReviewEvidence,rows=q.graphics,owners=g.screenOwners;
  if(g.schema!=='actual-current-source-ui-localization-v1'||g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false||q.photoOnly!==false||q.localCorrection?.sourceKind!=='native-ui'||!p||source.edition!==q.edition||source.page!==q.page||source.inventory?.annotationUnknown!==false||source.inventory?.unboundRaster!==false||!source.sourceMatches||source.captureSHA!==q.actualCaptureSHA||e.currentUILocalizationSHA!==H(g)||g.originalFullPageSHA!==q.beforeSHA||g.priorAfterSHA!==p.priorAfterSHA||g.afterSHA!==q.afterSHA||g.actualCaptureSHA!==q.actualCaptureSHA||g.sourceInventorySHA!==H(source.objects)||g.priorImageReadingSHA!==H(pack.images[q.page-1])||!Array.isArray(rows)||!rows.length||!Array.isArray(owners)||owners.length!==source.objects.length||g.inkReviewSHA!==H({rows,screenOwners:owners})||!same(e.sourceGraphicRows,rows.map(x=>({source:x.source,target:x.target,ownerRGBA:x.ownerRGBA,ownerXref:x.ownerXref})))||rows.length!==q.image.imageReview.labels||rows.length!==q.image.lines.length||rows.length!==q.image.result.length||q.image.unresolved?.some(Boolean)||q.image.imageReview.unplaced!==0)return false;
  const occupied=[...regions,...q.rows.flatMap(x=>x.boxes)],valueCounts=new Map(),pageBounds=[0,0,q.width,q.height];
  for(const [i,v]of owners.entries()){
   const o=source.objects[i],b=v.sourceFrameBox,area=(b[2]-b[0])*(b[3]-b[1]);
   if(o?.disposition==='exact-source-zero-alpha-raster-no-visible-owner'){
    if(!reviewedInvisibleSourceRaster(source,o)||v.ownerXref!==o.xref||v.ownerOperatorIndex!==o.operatorIndex||v.assetSHA!==o.rgbaSHA||v.rawAssetSHA!==o.rawAssetSHA||!same(b,photos[i])||!within(b,pageBounds)||v.noVisiblePaint!==true||v.regionPixelCount!==0||v.preservedPixelCount!==0||rows.some(r=>r.ownerOperatorIndex===o.operatorIndex||r.ownerOperatorIndex===undefined&&r.ownerXref===o.xref))return false;continue;
   }
   if(!o||v.noVisiblePaint===true||v.ownerOperatorIndex!==undefined&&v.ownerOperatorIndex!==o.operatorIndex||v.ownerXref!==o.xref||v.assetSHA!==o.rgbaSHA||v.rawAssetSHA!==o.rawAssetSHA||!same(b,photos[i])||!within(b,pageBounds)||!hex(v.sourceFrameRGBA)||!hex(v.afterFrameRGBA)||!hex(v.sourceNontextRGBA)||v.sourceNontextRGBA!==v.afterNontextRGBA||!Number.isSafeInteger(v.preservedPixelCount)||v.preservedPixelCount<=0||!Number.isSafeInteger(v.regionPixelCount)||v.regionPixelCount<0||v.preservedPixelCount+v.regionPixelCount!==area||occupied.some(a=>overlap(a,b)))return false;
   // Mixed source pages may preserve actual photos, logos and physical
   // control pictograms verbatim. This branch cannot host any localized
   // label, and the complete original/after crop hash must be the *same*
   // nontext witness for every pixel of the exact original owner.
   if(o.disposition==='exact-source-protected-raster-preserved-without-localization'){
    if(v.regionPixelCount!==0||v.preservedPixelCount!==area||v.sourceFrameRGBA!==v.afterFrameRGBA||v.sourceFrameRGBA!==v.sourceNontextRGBA||rows.some(r=>r.ownerXref===o.xref))return false;
   }else if(o.disposition!=='exact-source-ui-control-graphic-localized-not-physical-photo'||v.regionPixelCount<=0||v.sourceFrameRGBA===v.afterFrameRGBA)return false;
   valueCounts.set(o.xref,0);
  }
  for(const [i,v]of rows.entries()){
   const o=source.objects.find(x=>x.xref===v.ownerXref&&x.rgbaSHA===v.ownerRGBA),owner=owners.find(x=>x.ownerXref===v.ownerXref);
   if(!o||!owner||v.ownerOperatorIndex!==undefined&&v.ownerOperatorIndex!==o.operatorIndex||v.source!==q.image.lines[i]||v.target!==q.image.result[i]||v.source===v.target||!v.target?.trim()||!within(v.sourceAssetBox,[0,0,o.width,o.height])||!hex(v.sourceAssetCropSHA)||!hex(v.sourceCropSHA)||!hex(v.afterCropSHA)||v.sourceCropSHA===v.afterCropSHA||!Array.isArray(v.boxes)||v.boxes.length!==1||!within(v.boxes[0],owner.sourceFrameBox)||!within(v.inkBounds,v.boxes[0])||!Number.isSafeInteger(v.inkPixels)||v.inkPixels<=0||occupied.some(b=>overlap(b,v.boxes[0])))return false;
   const f=owner.sourceFrameBox,dx=(f[2]-f[0])/o.width,dy=(f[3]-f[1])/o.height,b=v.boxes[0],a=v.sourceAssetBox,targetBox=[Math.round(f[0]+a[0]*dx),Math.round(f[1]+a[1]*dy),Math.round(f[0]+a[2]*dx),Math.round(f[1]+a[3]*dy)],area=(b[2]-b[0])*(b[3]-b[1]);
   if(!same(targetBox,b)||v.inkPixels>area)return false;
   valueCounts.set(o.xref,valueCounts.get(o.xref)+area);occupied.push(b);
  }
  return owners.every(v=>v.noVisiblePaint===true?v.regionPixelCount===0:valueCounts.get(v.ownerXref)===v.regionPixelCount);
 }catch{return false;}
}

// A native text row split by an untouched embedded pictogram must keep
// its separate source-owned text interiors. No enclosing rectangle can
// authorize editing the protected icon, and no caller-supplied coordinates
// may replace the exact current source unit's original geometry.
export function validateCurrentDisjointNativeOwnerRegions({c,q,pack,photos,priorRegions=[]}={}){
 try{
  if(!c||!q||!pack||!Array.isArray(c.regions)||c.regions.length<2||!same(c.region,c.regions[0])||!Array.isArray(c.boxes)||!c.boxes.length||!Array.isArray(photos)||!Array.isArray(priorRegions)||!Number.isSafeInteger(c.ordinal)||c.ordinal<0)return false;
  const u=pack.nativeSkeleton?.[q.page-1]?.units?.[c.ordinal],g=q.geometry;if(!u||u.orig!==c.source||u.text!==c.source||!Array.isArray(u.boxes)||!u.boxes.length||!g||g.rotation!==0)return false;
  const [left,bottom,right,top]=g.viewBox,sx=q.width/(right-left),sy=q.height/(top-bottom);if(!(sx>0&&sy>0))return false;
  const sourceBoxes=u.boxes.map(v=>[Math.floor((v.x-left)*sx),Math.floor((top-v.y-v.h)*sy),Math.ceil((v.x+v.w-left)*sx),Math.ceil((top-v.y)*sy)]);
  if(!same(sourceBoxes,c.sourceBoxes)||sourceBoxes.some(b=>!within(b,[0,0,q.width,q.height])))return false;
  const occupied=[...photos,...priorRegions,...q.rows.filter(r=>r.rowId!==c.ordinal).flatMap(r=>r.boxes)];
  for(const [i,r] of c.regions.entries())if(!within(r,[0,0,q.width,q.height])||!sourceBoxes.some(b=>overlap(b,r))||occupied.some(b=>overlap(b,r))||c.regions.slice(0,i).some(b=>overlap(b,r)))return false;
  return c.boxes.every(b=>c.regions.filter(r=>within(b,r)).length===1);
 }catch{return false;}
}
