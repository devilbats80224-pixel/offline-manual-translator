// Source-reading disposition only; never a native, semantic, paint, Save or archive token.
// These records are exact authored sources and retained ordinary preview pairs,
// independently reviewed at original resolution, with direct opaque image owner
// RGBA hashes. Photo interiors remain unchanged; existing bilingual print is
// preserved. Two actual visible body mistranslations remain explicitly held.
import reviewed from './retrospective-photo-reading-fo25-33.json' with {type:'json'};
import additional from './retrospective-photo-reading-fo28-remaining.json' with {type:'json'};
import nextReviewed from './retrospective-photo-reading-next.json' with {type:'json'};
import telLithius from './retrospective-photo-reading-tel-lithius.json' with {type:'json'};
import fo21 from './retrospective-photo-reading-fo21.json' with {type:'json'};
import sourceOnlyPhotoReview from './current-photo-source-reading-a1.json' with {type:'json'};
import additionalSourcePhotoReview from './current-photo-source-reading-a1-second.json' with {type:'json'};
import batchSourcePhotoReview from './current-photo-source-reading-a1-third.json' with {type:'json'};
import soleReviewed from './current-photo-source-reading-sole.json' with {type:'json'};
import cameraCorrections from './current-camera-source-corrections.json' with {type:'json'};
import nativeContamination from './current-photo-native-contamination-corrections.json' with {type:'json'};
import sourceReviewedRecords from './recovered-reviewed-preview-data.mjs';
import {readExactRetainedCameraLiterals} from './retained-camera-literals.mjs';
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';
const sourcePhotoReceipts=new WeakMap(),nativeContaminationReceipts=new WeakMap(),currentCameraSections=new WeakMap(),sourceCameraClosureReceipts=new WeakMap(),sourceEquipmentLiteralReceipts=new WeakMap();
const contaminationRows=nativeContamination.entries.map(x=>x.sourceRecord);
const cameraRows=cameraCorrections.entries.map(x=>x.sourceRecord);
const entries=Object.freeze([...reviewed.entries,...additional.entries,...nextReviewed.entries,...telLithius.entries,...fo21.entries]);
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {matchesCanonicalPublicRawOrigin} from './reviewed-figure-scope.mjs';
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<=.0001);
const closed=(x,keys)=>Array.isArray(x)&&x.length===keys&&x.every((v,i)=>Object.hasOwn(x,i)&&v!==null&&v!==undefined);
const exactTransparentLogo=(e,o)=>e.id==='yale-kla-p7'&&e.edition==='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'&&e.page===1&&o.ref==='332R'&&o.operatorIndex===273&&o.width===60&&o.height===60&&o.nonOpaquePixels===3359&&o.disposition==='exact-transparent-yale-wordmark-preserve'&&o.rgbaSHA==='66150b66afd456b71d5e8feb9ce28cfc5a23658e4b016433965c31ebd4155e9b';
const valid=e=>e.sourceOnly===true&&e.semanticApproved===false&&e.paintAuthority===false&&e.saveAuthority===false&&e.rotation===0&&e.objects.length>0&&e.objects.every(o=>(o.opaque===true||exactTransparentLogo(e,o))&&o.actualInteriorChangedPixels===0&&o.actualInteriorComparedPixels>0&&/^[a-f0-9]{64}$/.test(o.rgbaSHA)&&Array.isArray(o.box)&&o.box.length===4);
// Independent source inspection can establish that no translatable image
// words remain without claiming any output-pixel or body-completion proof.
// Exact original file identity binds the reviewed vector paths and raw
// raster bytes; current page inventory and every named owner must match.
const sourcePhotoRoles=new Set(['equipment-photo-no-independent-readable-text','printed-hardware-identifiers-preserve','existing-chinese-background-label-preserve','equipment-photo-distant-unreadable-background-preserve','printed-camera-timestamp-preserve']);
const currentPhotoSources=[...sourceOnlyPhotoReview.entries,...additionalSourcePhotoReview.entries,...batchSourcePhotoReview.entries,...soleReviewed.entries,...cameraRows,...contaminationRows];
const currentPhotoKeys=new Set(currentPhotoSources.map(e=>e.edition+':'+e.page));
export const hasCurrentPhotoSourceDispositionPage=(edition,page)=>currentPhotoKeys.has(edition+':'+page);
// Newer reviewed source-camera records are not a generic permission to
// disregard photo contents. Bind their exact independently inspected
// original raster roster to the existing camera closure (source literal
// only). No prior target image bytes or historical translated body read.
function currentExactCameraSourceClosure(e){
 try{
  if(!e?.sourceReviewEvidence?.cameraLiteralClosureSHA||!e.objects?.every(o=>o.disposition==='equipment-photo-and-original-camera-date-preserve-no-independent-instruction')||
   !['native-caption-red-outline-and-arrow-kept','original-red-caption-outline-and-arrows-retained'].includes(e.vectorReview?.disposition))return null;
  const candidates=sourceReviewedRecords.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
  if(candidates.length!==1)return null;
  const q=candidates[0],camera=q.cameraLiteralClosure;
  if(q.photoOnly!==true||!camera||sourceHash(JSON.stringify(camera))!==e.sourceReviewEvidence.cameraLiteralClosureSHA||
   q.rawBytes!==e.sourceBytes||q.documentPageCount!==e.pageCount||camera.sourcePhotoReview?.length!==e.objects.length||
   camera.sourcePhotoReview.some((r,i)=>r.xref!==e.objects[i].xref||r.assetSHA!==e.objects[i].rgbaSHA||r.rawAssetSHA!==e.objects[i].rawAssetSHA))return null;
  const literal=readExactRetainedCameraLiterals({q:{...camera,retrospectiveProofSHA:q.sourceReviewSHA},oldImage:q.image});
  return literal?Object.freeze(literal.map(r=>r.source)):null;
 }catch{return null;}
}
// A printed chemical acronym is not an instruction or a translated photo
// overlay. This existing independently reviewed original-only roster also
// identifies a non-text arrow and an actually unreadable clipped mark.
// Authenticate that exact full original source closure, not old OCR output.
function currentExactPrintedPhotoClosure(e,sha){
 try{
  if(!e?.sourceReviewEvidence?.retainedPhotoOcrDispositionsSHA||e.vectorReview?.disposition!=='native-arrow-outline-underlines-preserved'||!Array.isArray(e.objects)||e.objects.length!==2)return null;
  const candidates=sourceReviewedRecords.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
  if(candidates.length!==1)return null;
  const q=candidates[0],c=q.retainedPhotoOcrDispositions;
  if(q.photoOnly!==true||q.rawBytes!==e.sourceBytes||q.documentPageCount!==e.pageCount||!c||sourceHash(JSON.stringify(c))!==e.sourceReviewEvidence.retainedPhotoOcrDispositionsSHA||c.dispositions?.length!==3||c.preservedOwners?.length!==e.objects.length)return null;
  const [arrow,printed,unreadable]=c.dispositions;
  if(arrow.source!=='→'||arrow.reason!=='original-graphic-arrow-not-text'||printed.source!=='IPA'||printed.reason!=='original-printed-IPA-kept-verbatim'||unreadable.reason!=='unreadable-mark-not-qualified-as-word'||c.dispositions.some(r=>r.automaticStore!==false))return null;
  const roles=['original-printed-IPA-and-clipped-brand-keep-verbatim','equipment-photo-distant-unreadable-mark-preserve'];
  if(!e.objects.every((o,i)=>{
    const witness=c.preservedOwners[i],r=[printed,unreadable][i],b=r.sourceAssetBox;
    return o.disposition===roles[i]&&sha(o.rawAssetSHA)&&witness.xref===o.xref&&witness.assetSHA===o.rgbaSHA&&witness.rawAssetSHA===o.rawAssetSHA&&r.ownerXref===o.xref&&r.assetSHA===o.rgbaSHA&&r.rawAssetSHA===o.rawAssetSHA&&sha(r.sourceAssetCropSHA)&&Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[0]<b[2]&&b[1]<b[3]&&b[2]<=o.width&&b[3]<=o.height;
  }))return null;
  return Object.freeze([printed.source]);
 }catch{return null;}
}
// The independently reviewed original equipment photo contains a specific
// product name and printed model, not an instruction or a translated overlay.
// Its exact current raw edition, full one-owner photo roster, vector review
// and prior OCR receipt are already in the installed original source record.
function currentExactEquipmentPhotoLiteralClosure(e){
 try{
  if(!e||sourceHash(JSON.stringify(e))!=='f55a18df9ca7883cbaa07869b7661cab0c423ca309bfb5ffb6b4616311971a38'||e.sourceReviewEvidence?.partialUnknownReadingsNotLearned!==true||e.objects.length!==1||e.objects[0].disposition!=='original-equipment-photo-name-and-model-preserved-native-caption-only'||e.vectorReview?.disposition!=='original-frame-arrows-and-native-callout-borders-preserved')return null;
  const marks=e.sourceReviewEvidence.retainedPhotoOriginalMarks,roles=e.sourceReviewEvidence.retainedPhotoOriginalDispositions;
  if(JSON.stringify(marks)!=='["coolflow","SYSTEM IV"]'||JSON.stringify(roles)!=='["original-product-brand","original-model-identifier-no-translation"]'||e.sourceReviewEvidence.priorImageReadingSHA!=='4025c6b28ae0bc4e641716d5fe329aaab4b3618f5924b06942b57346f397c19f')return null;
  return Object.freeze(marks.slice());
 }catch{return null;}
}
export function currentPhotoSourceDisposition(doc,page,bytes,inventory){
 const edition=doc?.fileDigest,e=currentPhotoSources.find(r=>r.edition===edition&&r.sourceBytes===bytes&&r.page===page);
 const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),cameraClosure=currentExactCameraSourceClosure(e),printedPhotoClosure=currentExactPrintedPhotoClosure(e,sha),equipmentClosure=currentExactEquipmentPhotoLiteralClosure(e);
 if(!e||sourceOnlyPhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||additionalSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||batchSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||soleReviewed.schema!=='exact-current-photo-source-reading-only-v1'||cameraCorrections.schema!=='exact-source-current-camera-literal-reading-correction-proposal-v1'||nativeContamination.schema!=='exact-source-no-independent-photo-text-with-old-native-ocr-v1'||e.sourceOnly!==true||e.semanticApproved!==false||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||e.rotation!==0||!e.objects.length||e.vectorReview?.disposition!=='native-callout-outline-arrow-underline-only'&&!cameraClosure&&!printedPhotoClosure&&!equipmentClosure||!Number.isSafeInteger(e.vectorReview.count)||e.vectorReview.count<1||!sha(e.vectorReview.sourcePathSHA))return null;
 if(!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:edition,rawBytes:bytes},verifiedCanonicalPublicSourceOrigin(edition,bytes,e.pageCount),e.pageCount)||!inventory||doc.graphicInventoryAt?.(page)!==inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==e.objects.length)return null;
 const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),rotatedCount=e.objects.filter(o=>o.orthogonalMatrix!==undefined).length,rotated=rotatedCount?doc.orthogonalRasterOwnersAt?.(page):[];
 if(!closed(raster,e.objects.length)||!closed(named,e.objects.length-rotatedCount)||!closed(rotated,rotatedCount))return null;
 const usedRotated=new Set(),eqMatrix=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===6&&b.length===6&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<=.0001);
 const rightAngle=m=>Array.isArray(m)&&m.length===6&&m.every(Number.isFinite)&&Math.abs(m[0])<1e-7&&Math.abs(m[3])<1e-7&&-m[1]*m[2]>1e-7;
 const usedRaster=new Set(),usedNamed=new Set();
 for(const o of e.objects){
  if(!sourcePhotoRoles.has(o.disposition)&&!(cameraClosure&&o.disposition==='equipment-photo-and-original-camera-date-preserve-no-independent-instruction')&&!printedPhotoClosure&&!equipmentClosure||!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!Number.isSafeInteger(o.xref)||o.xref<1||o.opaque!==true||o.nonOpaquePixels!==0||!Number.isSafeInteger(o.operatorIndex)||!Number.isSafeInteger(o.width)||!Number.isSafeInteger(o.height)||o.width<1||o.height<1)return null;
  const ri=raster.findIndex((q,i)=>!usedRaster.has(i)&&near(q,o.box));
  const ni=named.findIndex((q,i)=>!usedNamed.has(i)&&q.operatorIndex===o.operatorIndex&&q.width===o.width&&q.height===o.height&&near(q.anchor,o.box));
  if(ri<0)return null;
  if(o.orthogonalMatrix!==undefined){if(!rightAngle(o.orthogonalMatrix))return null;const oi=rotated.findIndex((q,i)=>!usedRotated.has(i)&&q.operatorIndex===o.operatorIndex&&q.width===o.width&&q.height===o.height&&rightAngle(q.matrix)&&eqMatrix(q.matrix,o.orthogonalMatrix));if(oi<0)return null;usedRotated.add(oi);}
  else{if(ni<0)return null;usedNamed.add(ni);}usedRaster.add(ri);
 }
 const literal=equipmentClosure??printedPhotoClosure??(cameraClosure?cameraClosure.length?cameraClosure:undefined:e.printedLiteralRows),amendment=cameraCorrections.entries.find(q=>q.sourceRecord===e);
 // A clipped/obscured stamp is an authenticated partial observation of
 // original factual metadata, not permission to infer a missing digit or
 // retain arbitrary English prose. The exact installed amended owner must
 // independently establish the stamp role against the full source roster.
 const literalOwners=e.objects.filter(o=>o.disposition==='printed-camera-timestamp-preserve'),observations=e.sourceReviewEvidence?.actualCameraOwners;
 const extended=Array.isArray(observations)&&observations.some(o=>o.observationRole!==undefined);
 const month='(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)';
 const completeMonth=new RegExp('^'+month+' (?:0?[1-9]|[12]\\d|3[01]) \\d{4}$','u'),partialMonth=new RegExp('^'+month+'$','u');
 const partialNumeric=/^(?:…\/\d{2}\/\d{2} (?:[01]\d|2[0-3]):(?:[0-5]\d|…)|… (?:[01]\d|2[0-3]):[0-5]…)$/u;
 const extendedLiteral=(s,i)=>{const o=observations?.[i],a=literalOwners[i];
  if(!extended||!amendment||!o||!a||observations.length!==literalOwners.length||amendment.currentExactSourceLiterals[i]!==s||amendment.currentExactTargetLiterals[i]!==s||o.originalLiteral!==s||o.xref!==a.xref||o.operatorIndex!==a.operatorIndex||o.rgbaSHA!==a.rgbaSHA||o.originalRGBSHA!==a.originalRGBSHA||!sha(o.rawAssetSHA)||!sha(o.exactOriginalVisualEvidenceSHA)||!['no-independent-readable-text','distant-warning-placard-unreadable-original-preserved'].includes(o.otherReadingDisposition))return false;
  return o.observationRole==='partial-camera-numeric-observation'?partialNumeric.test(s):o.observationRole==='partial-camera-month-observation'?partialMonth.test(s):o.observationRole==='complete-camera-month-date-observation'?completeMonth.test(s):o.observationRole==='complete-camera-numeric-observation'&&completeLiteral(s);
 };

 const completeLiteral=s=>typeof s==='string'&&/^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$|^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/u.test(s);
 const partialLiteral=s=>!!amendment&&typeof s==='string'&&/^\d{2}\.\d{2}\.\d{4} \d{2}$/u.test(s)&&amendment.currentExactSourceLiterals.includes(s);
 // A time-only camera UI is an original numeric literal, not permission
 // to synthesize a missing date. Require the exact installed reviewed
 // amendment plus actual original camera owner count and bounded clock.
 const timeOnlyLiteral=s=>!!amendment&&typeof s==='string'&&/^(?:[01]?\d|2[0-3]):[0-5]\d$/u.test(s)&&amendment.currentExactSourceLiterals.includes(s);
 if(!cameraClosure&&!printedPhotoClosure&&!equipmentClosure&&literal!==undefined&&(!Array.isArray(literal)||!literal.length||literal.some((s,i)=>extended?!extendedLiteral(s,i):!completeLiteral(s)&&!partialLiteral(s)&&!timeOnlyLiteral(s))||e.objects.filter(o=>o.disposition==='printed-camera-timestamp-preserve').length!==literal.length))return null;
 const ownerStamp=JSON.stringify([raster,named,rotated,inventory]);let valid=true;const current=()=>{try{return valid=valid&&JSON.stringify([raster,named,rotated,inventory])===ownerStamp&&doc.fileDigest===edition&&doc.graphicInventoryAt?.(page)===inventory&&doc.rasterAt?.(page)===raster&&doc.namedRasterOwnersAt?.(page)===named&&(!rotatedCount||doc.orthogonalRasterOwnersAt?.(page)===rotated);}catch{return valid=false;}};
 if(!current())return null;
 const proof=Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,currentPhotoSourceOnly:true,reviewedCount:e.objects.length,ambiguousOriginal:0,current,...(literal?{printedLiteralRows:Object.freeze(literal.slice())}:{}),...(cameraClosure?{currentExactCameraClosure:true}:{}),...(equipmentClosure?{currentExactEquipmentPhotoClosure:true}:{})});
 if(amendment)sourcePhotoReceipts.set(proof,amendment);
 if(cameraClosure)sourceCameraClosureReceipts.set(proof,{sourceRecord:e,literalRows:cameraClosure,priorImageReadingSHA:e.sourceReviewEvidence.priorImageReadingSHA});
 if(equipmentClosure)sourceEquipmentLiteralReceipts.set(proof,{sourceRecord:e,literalRows:equipmentClosure,priorImageReadingSHA:e.sourceReviewEvidence.priorImageReadingSHA});
 const contamination=nativeContamination.entries.find(q=>q.sourceRecord===e);
 if(contamination&&e.objects.every(o=>o.disposition==='equipment-photo-no-independent-readable-text'))nativeContaminationReceipts.set(proof,contamination);return proof;
}
export function readRetrospectiveReviewedPhotoDisposition(doc,page,{bytes,inventory=doc?.graphicInventoryAt?.(page)}={}){
 try{
  const edition=doc?.fileDigest,e=entries.find(r=>r.edition===edition&&r.sourceBytes===bytes&&r.page===page);
  if(!e)return currentPhotoSourceDisposition(doc,page,bytes,inventory);
  if(!e||!valid(e)||!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:e.edition,rawBytes:e.sourceBytes},verifiedCanonicalPublicSourceOrigin(e.edition,bytes,e.pageCount),e.pageCount)||!inventory||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==e.objects.length||doc.graphicInventoryAt?.(page)!==inventory)return null;
  const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
  if(!closed(raster,e.objects.length)||!closed(named,e.objects.length))return null;
  const usedRaster=new Set(),usedNamed=new Set();
  for(const o of e.objects){
   const ri=raster.findIndex((q,i)=>!usedRaster.has(i)&&near(q,o.box));
   const ni=named.findIndex((q,i)=>!usedNamed.has(i)&&q.operatorIndex===o.operatorIndex&&q.width===o.width&&q.height===o.height&&near(q.anchor,o.box));
   if(ri<0||ni<0)return null;usedRaster.add(ri);usedNamed.add(ni);
  }
  return Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,reviewedCount:e.objects.length,ambiguousOriginal:0,retrospectiveBodySemanticHold:Object.freeze([...e.semanticHeldBodyOrdinals]),retrospectiveComplete:e.semanticHeldBodyOrdinals.length===0});
 }catch{return null;}
}

// The prior OCR text remains immutable in the installed archive. A currently
// genuine exact source-photo receipt can supersede only its explicitly
// reviewed literal OCR rows in the ordinary reading state. No pixels or
// translation authority, and no inference of missing timestamp digits.
export function correctReviewedCameraLiteralReading(section,proof){
 try{
  const a=sourcePhotoReceipts.get(proof),r=section?.imageReview;
  const same=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&x.length===y.length&&x.every((v,i)=>v===y[i]);
  const equipment=sourceEquipmentLiteralReceipts.get(proof);
  if(equipment){
   const lit=equipment.literalRows;
   if(!proof.current()||Number(section?.label?.match(/^PDF 第 (\d+) 頁/u)?.[1])!==proof.page||!r||r.images!==proof.reviewedCount||section.labelBoxes?.length||section.publicImageOcrObservations?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
   const exactPrior=sourceHash(JSON.stringify(section))===equipment.priorImageReadingSHA,alreadyCurrent=r.labels===lit.length&&same(section.lines,lit)&&same(section.result,lit)&&same(section.unresolved,lit.map(()=>false))&&r.untranslated===0&&(r.uncertain??0)===0&&(r.unplaced??0)===0;
   // The exact historical OCR error is not learned. A different, newly
   // added or changed observation may not be reclassified by this proof.
   if(!exactPrior&&!alreadyCurrent)return null;
   const out={...section,label:`PDF 第 ${proof.page} 頁 · 圖片辨識`,lines:lit.slice(),result:lit.slice(),unresolved:lit.map(()=>false),review:false,imageReview:{...r,labels:lit.length,uncertain:0,untranslated:0,unplaced:0,graphicSourceUnknown:0}},stamp=JSON.stringify(out);
   let valid=true;currentCameraSections.set(out,{edition:equipment.sourceRecord.edition,page:proof.page,current:()=>{try{return valid=valid&&proof.current()&&JSON.stringify(out)===stamp;}catch{return valid=false;}}});return out;
  }
  const closure=sourceCameraClosureReceipts.get(proof);
  if(closure){
   const lit=closure.literalRows;
   if(!proof.current()||Number(section?.label?.match(/^PDF 第 (\d+) 頁/u)?.[1])!==proof.page||!r||r.images!==proof.reviewedCount||r.untranslated!==0||(r.unplaced??0)!==0||(r.uncertain??0)!==0||!Array.isArray(section.unresolved)||section.unresolved.length!==section.lines?.length||section.unresolved.some(Boolean)||section.labelBoxes?.length||section.publicImageOcrObservations?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
   const lines=lit.length?lit:['本頁無可確認的圖中文字。'],result=lit.length?lit:['已核對原照片可辨內容，保留原圖。'];
   if(!(r.labels===lit.length&&same(section.lines,lines)&&same(section.result,result))&&(!closure.priorImageReadingSHA||sourceHash(JSON.stringify(section))!==closure.priorImageReadingSHA))return null;
   const out={...section,lines:lines.slice(),result:result.slice(),unresolved:lines.map(()=>false),imageReview:{...r,labels:lit.length,graphicSourceUnknown:0}},stamp=JSON.stringify(out);
   if(lit.length){let valid=true;currentCameraSections.set(out,{edition:closure.sourceRecord.edition,page:proof.page,current:()=>{try{return valid=valid&&proof.current()&&JSON.stringify(out)===stamp;}catch{return valid=false;}}});}
   return out;
  }
  if(!a||!proof.current()||a.sourceCorrectionOnly!==true||a.semanticApproved!==false||a.paintAuthority!==false||a.saveAuthority!==false||!same(a.currentExactSourceLiterals,proof.printedLiteralRows)||!same(a.currentExactTargetLiterals,proof.printedLiteralRows)||Number(section?.label?.match(/^PDF 第 (\d+) 頁/u)?.[1])!==proof.page||!r||r.images!==proof.reviewedCount||r.untranslated!==0||(r.unplaced??0)!==0||(r.uncertain??0)!==0||!Array.isArray(section.unresolved)||section.unresolved.length!==section.lines?.length||section.unresolved.some(Boolean)||section.labelBoxes?.length||section.publicImageOcrObservations?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
  const original=r.labels===a.oldLines.length&&same(section.lines,a.oldLines)&&same(section.result,a.oldResult);
  const alreadyCurrent=r.labels===proof.printedLiteralRows.length&&same(section.lines,proof.printedLiteralRows)&&same(section.result,proof.printedLiteralRows);
  if(!original&&!alreadyCurrent)return null;
  const out={...section,lines:proof.printedLiteralRows.slice(),result:proof.printedLiteralRows.slice(),unresolved:proof.printedLiteralRows.map(()=>false),imageReview:{...r,labels:proof.printedLiteralRows.length,graphicSourceUnknown:0}},stamp=JSON.stringify(out);
  let valid=true;currentCameraSections.set(out,{edition:a.sourceRecord.edition,page:proof.page,current:()=>{try{return valid=valid&&proof.current()&&JSON.stringify(out)===stamp;}catch{return valid=false;}}});
  return out;
 }catch{return null;}
}
// Only a section returned by current original camera source proof may
// preserve a literal containing an English month. Copy/stale/foreign
// sections cannot borrow the exception or create a search/paint row.
export function hasCurrentReviewedCameraLiteralReading(section,{edition,page,index,source,target}={}){
 try{const r=currentCameraSections.get(section);return !!r&&r.current()&&r.edition===edition&&r.page===page&&Number.isSafeInteger(index)&&section.lines[index]===source&&section.result[index]===target&&source===target&&section.unresolved[index]===false;}catch{return false;}
}



// Old recognition covered the entire rendered page, so native captions and
// nontext marks were duplicated into image reading. Only a sealed current
// full photo + vector roster with no independent text may retire its exact
// historic section. Current body ownership/placement is not affected.
export function reconcileReviewedNativeContamination(section,proof){
 try{
  const a=nativeContaminationReceipts.get(proof),old=a?.oldSection,r=section?.imageReview;
  if(!a||!proof.current()||!old||!r||a.sourceOnly!==true||a.semanticApproved!==false||a.paintAuthority!==false||a.saveAuthority!==false||a.automaticStore!==false||r.images!==proof.reviewedCount||section.label!==old.label||section.labelBoxes?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  for(const k of ['lines','result','unresolved','publicImageOcrObservations'])if(!same(section[k]??null,old[k]??null))return null;
  const fields=x=>Object.fromEntries(Object.entries(x).filter(([k])=>k!=='graphicSourceUnknown').sort(([a],[b])=>a.localeCompare(b)));
  if(!same(fields(r),fields(old.imageReview))||!Array.isArray(a.oldImageRowDisposition)||a.oldImageRowDisposition.length!==r.labels||a.oldImageRowDisposition.some((q,i)=>q.ordinal!==i||!['native-page-text-contamination','nontext-or-damaged-OCR-observation'].includes(q.kind)))return null;
  // Never promote a source receipt to native, semantic, paint or Save proof.
  // Archive data stays immutable; the current reading removes only proven
  // duplicate/noise rows, retaining all true native document rows.
  const out={...section,label:`PDF 第 ${proof.page} 頁 · 圖片辨識`,lines:['本頁無可確認的圖中文字。'],result:['已核對原照片可辨內容，保留原圖。'],unresolved:[false],review:false,imageReview:{images:proof.reviewedCount,labels:0,uncertain:0,untranslated:0,unplaced:0,graphicSourceUnknown:0}};
  delete out.publicImageOcrObservations;return out;
 }catch{return null;}
}
