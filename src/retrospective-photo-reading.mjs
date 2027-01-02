import compactPhotoClosures from './compact-original-photo-closures.json' with {type:'json'};
import {readOrdinaryGraphicLinkSource,readExactReviewedOriginalPassiveLinkSource,readReviewedMixedPhotoPathFingerprint} from './source-graphic-inventory.mjs';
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
import {readCompactFo13P3OriginalPhotoSource} from './current-fo13-photo-source-custody.mjs';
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
const exactFo25MixedSourcePins=new Map([
 [3,{sourceReviewSHA:'43171b1fdb8805954393d9d389d505b0440f92f28534f147ea8ab6f45fbc9293',nativeRowsSHA:'f9d0f1b9fa399aabebf451a32722e2d57a4ded4a1fe5251538e84984f506d70f',nativeRowsCount:14,rasterCount:4,held:[],roles:['equipment-photo-distant-unreadable-background-preserve'],pathSHA:'d5ad509ec8ff2438f4e12fc4d7031406d186f03b91af47f20fae9383ace29bc2',pathCount:21}],
 [4,{sourceReviewSHA:'7c71c5ba7b1c0dc49381893338e8980486444c3a22e45687f3bc5301efd12298',nativeRowsSHA:'052cab70a775d940e8af5a4271e0ce75f4fa2685fce30e478d8c8dd445e3d658',nativeRowsCount:12,rasterCount:4,held:[],roles:['equipment-photo-distant-unreadable-background-preserve'],pathSHA:'f156813057137af78d4dd2b3a8338934a3e6fc79eb1c1c4cbe154309b0529559',pathCount:24}],
 [6,{sourceReviewSHA:'ed38638962a171b38321f044c550dcd51138f5d3d5aa9c8606778d97d22cd2d3',nativeRowsSHA:'444e074f0158f139c5763a2bfb78fa03831398d9f8cd362808de94a21cc96b8f',nativeRowsCount:16,rasterCount:3,held:[],roles:['equipment-photo-no-readable-procedure-text','equipment-photo-bilingual-chemical-identity-preserve'],pathSHA:'bb392d9a627102f9ba3e83c3343ac44144d0654669f2bc726d1c861be6ad2dc0',pathCount:41}],
 [7,{sourceReviewSHA:'10e1179ff2d79436320f4fbf6abe0240180cc0fb84dbed51f16a64e8278342d4',nativeRowsSHA:'6553e30ad90d20a6f221cebdc1eaf0e955a833abb69a0b20ec59b763eb076cf8',nativeRowsCount:17,rasterCount:4,held:[13,14],roles:['equipment-photo-no-readable-procedure-text'],pathSHA:'b914f7262cc75673ec430fdc3b2bd6b1f5d1312031861001446720e1feb31b62',pathCount:27}]]);
const exactFo25MixedEdition='b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3';
const exactFo27MixedEdition='9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784';
const exactFo27MixedSourcePin=Object.freeze({sourceReviewSHA:'389965a4604991f95036999c0c7b069fdf330f6b1d3d99bb21ee82bf5bbbec20',nativeRowsSHA:'13b0ea52c6204ea0e584f99eaa6bc7909e801cee0b539e4cde224f8dc8fb3ee9',nativeRowsCount:16,rasterCount:4,held:[],roles:['equipment-photo-existing-unreadable-or-bilingual-background-preserve'],pathSHA:'0b7bc12576283a94e36d64551a0b798a2d3601f138e0501ce2658e7fcc58cfd7',pathCount:24});
const exactReviewedMixedSourcePin=(edition,page)=>edition===exactFo25MixedEdition?exactFo25MixedSourcePins.get(page):edition===exactFo27MixedEdition&&page===5?exactFo27MixedSourcePin:null;
export function readExactReviewedMixedPhotoSource(doc,page,bytes,inventory){
 try{
  const edition=doc?.fileDigest,pin=exactReviewedMixedSourcePin(edition,page),e=pin&&entries.find(r=>r.edition===edition&&r.page===page&&r.sourceBytes===bytes),path=readReviewedMixedPhotoPathFingerprint(inventory,edition,page);
  if(!pin||!e||!valid(e)||sourceHash(JSON.stringify(e))!==pin.sourceReviewSHA||!e.objects.every(o=>pin.roles.includes(o.disposition))||e.objects.length!==pin.rasterCount||JSON.stringify(e.semanticHeldBodyOrdinals)!==JSON.stringify(pin.held)||!path||path.pathSHA!==pin.pathSHA||path.pathCount!==pin.pathCount||!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:edition,rawBytes:bytes},verifiedCanonicalPublicSourceOrigin(edition,bytes,e.pageCount),e.pageCount))return null;
  const sections=doc.sections,native=sections?.[page-1],units=native?.units,refs=units?.slice(),raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),stamp=JSON.stringify([inventory,raster,named]),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(sections?.length!==e.pageCount||native?.p!==page||native.view?.rotation!==0||!same(native.view.viewBox,e.view)||!Array.isArray(units)||units.length!==pin.nativeRowsCount||!closed(raster,pin.rasterCount)||!closed(named,pin.rasterCount)||!inventory.vector||inventory.annotation!==false||inventory.annotationCount!==0||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==pin.rasterCount||inventory.tiny!==0)return null;
  const usedRaster=new Set(),usedNamed=new Set();for(const o of e.objects){const ri=raster.findIndex((r,i)=>!usedRaster.has(i)&&near(r,o.box)),ni=named.findIndex((n,i)=>!usedNamed.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.anchor,o.box));if(ri<0||ni<0)return null;usedRaster.add(ri);usedNamed.add(ni);}
  let validCurrent=true;const current=()=>{try{return validCurrent=validCurrent&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===native&&native.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i]&&u.orig===u.text)&&sourceHash(JSON.stringify(units.map(u=>u.orig)))===pin.nativeRowsSHA&&native.view.rotation===0&&same(native.view.viewBox,e.view)&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([inventory,raster,named])===stamp&&readReviewedMixedPhotoPathFingerprint(inventory,edition,page)===path;}catch{return validCurrent=false;}};
  if(!current())return null;return Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,currentPhotoSourceOnly:true,reviewedCount:pin.rasterCount,ambiguousOriginal:0,current,sourcePhotoDistantBackgroundOnly:edition===exactFo25MixedEdition,retrospectiveBodySemanticHold:Object.freeze(pin.held.slice())});
 }catch{return null;}
}
// The older independent exact-source photo reviews are useful before OCR,
// not merely as a later coverage annotation. Only unambiguous preserved
// original photo/background roles enter this path; a printed control,
// unconfirmed identifier, wordmark or approval mark needs its own proof.
const retrospectiveNoIndependentTextRoles=new Set([
 'equipment-photo-distant-unreadable-background-preserve',
 'equipment-photo-no-readable-procedure-text',
 'photographic-no-independently-readable-procedural-text',
 'exact-camera-raster-strip-no-readable-text-preserve',
 'exact-photo-edge-strip-preserve',
 'equipment-photo-existing-unreadable-or-bilingual-background-preserve',
 'printed-warning-label-tiny-unreadable-preserve-original'
]);
const eligibleRetrospectivePhoto=e=>valid(e)&&e.objects.every(o=>retrospectiveNoIndependentTextRoles.has(o.disposition));
const retrospectiveSourcePhotoKeys=new Set(entries.filter(eligibleRetrospectivePhoto).map(e=>e.edition+':'+e.page));
const currentPhotoKeys=new Set(currentPhotoSources.map(e=>e.edition+':'+e.page));
export const hasCurrentRetrospectivePhotoSourcePage=(edition,page)=>retrospectiveSourcePhotoKeys.has(edition+':'+page)&&!currentPhotoKeys.has(edition+':'+page)&&!exactReviewedMixedSourcePin(edition,page);
const exactFo13P3PhotoEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const exactFo13P3PhotoPage=(edition,page)=>edition===exactFo13P3PhotoEdition&&page===3;
function currentFo13P3PhotoSource(doc,page,bytes,inventory){
 try{
  const edition=doc?.fileDigest;
  if(!exactFo13P3PhotoPage(edition,page)||bytes!==862581||!matchesCanonicalPublicRawOrigin({id:'foamtec-13',rawSHA:edition,rawBytes:bytes},verifiedCanonicalPublicSourceOrigin(edition,bytes,6),6))return null;
  const r=readCompactFo13P3OriginalPhotoSource(edition,page),sections=doc.sections,native=sections?.[page-1],units=native?.units,view=native?.view,raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const links=readExactReviewedOriginalPassiveLinkSource(inventory,edition,page);
  if(!r||!links?.current()||links.linkCount!==1||sections?.length!==6||native?.p!==page||!Array.isArray(units)||units.length!==r.sourceRowsCount||sourceHash(JSON.stringify(units.map(u=>u.orig)))!==r.sourceRowsSHA||units.some(u=>u.text!==u.orig)||!same(view?.viewBox,r.geometry.viewBox)||view.rotation!==r.geometry.rotation||view.userUnit!==r.geometry.userUnit||doc.graphicInventoryAt?.(page)!==inventory||inventory?.annotation!==true||inventory.annotationCount!==1||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==5||!closed(raster,5)||!closed(named,5))return null;
  const usedRaster=new Set(),usedNamed=new Set();for(const o of r.owners){const dimensions=o.key.match(/^rgba:(\d+)x(\d+):[a-f0-9]{64}$/u);if(!dimensions)return null;const ri=raster.findIndex((b,i)=>!usedRaster.has(i)&&near(b,o.box)),ni=named.findIndex((n,i)=>!usedNamed.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===+dimensions[1]&&n.height===+dimensions[2]&&near(n.anchor,o.box));if(ri<0||ni<0)return null;usedRaster.add(ri);usedNamed.add(ni);}
  const refs=units.slice(),stamp=JSON.stringify([inventory,raster,named]);let live=true;
  const current=()=>{try{return live=live&&doc.fileDigest===edition&&doc.sections===sections&&sections.length===6&&sections[page-1]===native&&native.p===page&&native.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i]&&u.text===u.orig)&&sourceHash(JSON.stringify(units.map(u=>u.orig)))===r.sourceRowsSHA&&native.view===view&&view.rotation===r.geometry.rotation&&view.userUnit===r.geometry.userUnit&&same(view.viewBox,r.geometry.viewBox)&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([inventory,raster,named])===stamp&&links.current();}catch{return live=false;}};
  return current()?Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,currentPhotoSourceOnly:true,reviewedCount:5,ambiguousOriginal:0,current,sourcePhotoPassiveLinkCount:1,sourcePhotoIdentifiersAndDistantBackground:true}):null;
 }catch{return null;}
}
export const hasCurrentPhotoSourceDispositionPage=(edition,page)=>exactFo13P3PhotoPage(edition,page)||currentPhotoKeys.has(edition+':'+page)||!!exactReviewedMixedSourcePin(edition,page)||retrospectiveSourcePhotoKeys.has(edition+':'+page);
export function readCurrentRetrospectivePhotoSource(doc,page,bytes,inventory){
 try{
  const same=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&x.length===y.length&&x.every((v,i)=>v===y[i]);
  const edition=doc?.fileDigest,matches=entries.filter(e=>e.edition===edition&&e.page===page&&e.sourceBytes===bytes&&eligibleRetrospectivePhoto(e));
  if(matches.length!==1)return null;const e=matches[0];
  const sections=doc.sections,native=sections?.[page-1],units=native?.units,view=native?.view;
  if(!Array.isArray(sections)||sections.length!==e.pageCount||native?.p!==page||!Array.isArray(units)||units.some(u=>typeof u.orig!=='string'||u.orig!==u.text)||view?.rotation!==e.rotation||!Array.isArray(view.viewBox)||!same(view.viewBox,e.view)||!inventory||doc.graphicInventoryAt?.(page)!==inventory)return null;
  // Existing audited original digest, source-owner roster and photo-only
  // classifications are the source authority. Never borrow the old frame.
  const disposition=readRetrospectiveReviewedPhotoDisposition(doc,page,{bytes,inventory});
  if(!disposition||disposition.reviewedCount!==e.objects.length||disposition.ambiguousOriginal!==0)return null;
  const raster=doc.rasterAt(page),named=doc.namedRasterOwnersAt(page),stamp=JSON.stringify([inventory,raster,named]),refs=units.slice(),sources=units.map(u=>u.orig);
  let validCurrent=true;const current=()=>{try{return validCurrent=validCurrent&&doc.fileDigest===edition&&doc.sections===sections&&sections.length===e.pageCount&&sections[page-1]===native&&native.p===page&&native.units===units&&units.length===refs.length&&refs.every((u,i)=>units[i]===u&&u.orig===sources[i]&&u.text===sources[i])&&native.view===view&&view.rotation===e.rotation&&same(view.viewBox,e.view)&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([inventory,raster,named])===stamp;}catch{return validCurrent=false;}};
  return current()?Object.freeze({...disposition,currentPhotoSourceOnly:true,retrospectivePhotoSourceOnly:true,current}):null;
 }catch{return null;}
}
// Newer reviewed source-camera records are not a generic permission to
// disregard photo contents. Bind their exact independently inspected
// original raster roster to the existing camera closure (source literal
// only). No prior target image bytes or historical translated body read.
const publicEmptyCameraPins=Object.freeze([
   ['62d9841ed31ae9c1e3bae8047c7f9c34c9bf520203a4054540e2f7f651ef5635','641def3b74d2c4907b2104ab173e1ea950853b8bfa3a41ea5158e29020aad15d',5,'equipment-photo-and-original-camera-date-preserve-no-independent-instruction'],

   ['4f54e01e25b2dcf580e22c6179973c10fcf4598f913d0f148a4742286518ac40','133a8f31ff30de3fb841c619b5baeaed5df2a4c700f2b4bab9fb275953a256f5',2,'equipment-photo-and-original-camera-date-preserve-no-independent-instruction'],
   ['52786c878fd0b539ad705069244b7b8dd46fe7693915c470eea24e10b756cd82','e93c050157d277874046dc50b1d616874f189734b42b7f4633b20e35960e7298',5,'equipment-photo-and-original-camera-date-preserve-no-independent-instruction'],
   ['dcf72eecd40d5d9150a70669bef415c410f895c3243a089c05db6ebdda88a41e','db066bfa4e8a510de348273d165f2ace3ade45210378209c9040e273fe6daa9c',5,'equipment-photo-with-original-printed-equipment-literal-or-no-independent-instruction']
  ]);

function readPublicEmptyCameraSource(e){
 try{const sourceSHA=sourceHash(JSON.stringify(e));return publicEmptyCameraPins.some(([source,closure,count,role])=>source===sourceSHA&&closure===e.sourceReviewEvidence.cameraLiteralClosureSHA&&count===e.objects.length&&e.objects.every(o=>o.disposition===role));}catch{return false;}
}
export const hasPublicEmptyCameraSourcePage=(edition,page)=>currentPhotoSources.some(e=>e.edition===edition&&e.page===page&&readPublicEmptyCameraSource(e));
function compactOriginalPhotoRole(e,kind){
 try{
  const c=compactPhotoClosures;
  if(c.schema!=='compact-current-original-photo-role-closures-v1'||c.sourceOnly!==true||c.semanticApproved!==false||c.automaticStore!==false||c.paintAuthority!==false||c.saveAuthority!==false)return null;
  const rows=c.entries.filter(r=>r.edition===e.edition&&r.page===e.page&&r.kind===kind&&r.sourceReviewSHA===sourceHash(JSON.stringify(e)));
  if(rows.length!==1)return null;const r=rows[0];if(!/^[a-f0-9]{64}$/u.test(r.independentReviewSHA)||!/^[a-f0-9]{64}$/u.test(r.closureSHA))return null;
  return r;
 }catch{return null;}
}
function currentExactCameraSourceClosure(e,records=sourceReviewedRecords,useCompact=true){
 try{
  if(!e?.sourceReviewEvidence?.cameraLiteralClosureSHA||!e.objects?.length||
   !['native-caption-red-outline-and-arrow-kept','original-red-caption-outline-and-arrows-retained'].includes(e.vectorReview?.disposition))return null;
  // These three independent original-source closures contain zero camera
  // literals and no independently translatable photo text. Their complete
  // owner/crop proof was already verified, and the exact source record
  // includes the closure digest and every raster identity. The public
  // package needs only these derived fingerprints; the live original
  // inventory still has to match below. No target image or old OCR.
  if(readPublicEmptyCameraSource(e))return Object.freeze([]);
  if(!e.objects.every(o=>o.disposition==='equipment-photo-and-original-camera-date-preserve-no-independent-instruction'))return null;
  // The exact current original proof for these three previously inspected
  // equipment photographs contains no independent camera literal at all.
  // The old source-only closure and all three unchanged source crop witnesses
  // remain authenticated by their source review digest in the public build;
  // no target frame or old OCR strings are necessary.
  if(sourceHash(JSON.stringify(e))==='99bb7a37f4eb48a5d45a5d25bdd08ac39ea39d23547cb9b1e93456afedf93a38'&&e.sourceReviewEvidence.cameraLiteralClosureSHA==='b8213a06df0fdfb47912254b597355a7671205c83ffdedd127c1983aecc5bd2a'&&e.sourceReviewEvidence.knownPhotoSourceReuseSHA==='bf68e1f27b7fc51146a17521ebe490f4945e7ffa75fb521519166b5ed63f441f'&&e.objects.length===3)return Object.freeze([]);
  // Independently observed Fo31 p4 one exact preserved equipment photo;
  // original and after crop were d99be268… identical, and the source
  // review explicitly contained zero camera literals. No original frame
  // payload or historical OCR is required for that exact source-only proof.
  if(sourceHash(JSON.stringify(e))==='b4b149fd25f727a74d838c3b419cd10ebe05f8d8a5e24ce52e5e04447e084311'&&e.sourceReviewEvidence.cameraLiteralClosureSHA==='5e385515f91b24cc042d05692e6f54ab62c52e37a7868902a07ca2b28077e486'&&e.sourceReviewEvidence.knownPhotoSourceReuseSHA==='cdd40732e88d502703359b38e544432a8c5c9a1e431427fce3c7ce800e61a82e'&&e.objects.length===1)return Object.freeze([]);
  const compact=useCompact?compactOriginalPhotoRole(e,'camera'):null;
  if(compact?.closureSHA===e.sourceReviewEvidence.cameraLiteralClosureSHA&&Array.isArray(compact.literalRows)&&compact.literalRows.every(x=>typeof x==='string'&&x.trim()))return Object.freeze(compact.literalRows.slice());
  const candidates=records.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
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
function currentExactPrintedPhotoClosure(e,sha,records=sourceReviewedRecords,useCompact=true){
 try{
  if(!e?.sourceReviewEvidence?.retainedPhotoOcrDispositionsSHA||e.vectorReview?.disposition!=='native-arrow-outline-underlines-preserved'||!Array.isArray(e.objects)||e.objects.length!==2)return null;
  const compact=useCompact?compactOriginalPhotoRole(e,'printed'):null;
  if(compact?.closureSHA===e.sourceReviewEvidence.retainedPhotoOcrDispositionsSHA&&JSON.stringify(compact.literalRows)==='["IPA"]')return Object.freeze(compact.literalRows.slice());
  const candidates=records.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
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
// The already independently reviewed original diagrams and photographs
// include exact original axes/dimensions, nontext patterns, and genuine
// native captions over a protected photo. Admit their source disposition,
// not a translated frame. Every type must bind its own original proof, and
// the live source census below still matches every actual raster owner.
// The reviewed original Arizona annotation raster is entirely transparent,
// not an independent graphic text or translated image. Keep its original
// identity and both passive links; the immutable source review determines
// the role, not a generic alpha threshold or a target-frame comparison.
function publicTransparentPhotoSource(e){
 return !!e&&sourceHash(JSON.stringify(e))==='b6146be4c4490b188e50a005f2dfea9b0cd1c1b1fad51cf93dfabf8684c242fd'&&e.sourceReviewEvidence?.preservedPhotoOwnerProofSHA==='2383b2d9ad90960f664b3f9f9a6fa122cf0815571494cce5649f541e88545ac4'&&e.captureSHA==='e30cd03138dae7669da49dfacab9bbdc6287b1794d21da60501790037849c2c3'&&e.objects.length===2&&e.objects[0].disposition==='equipment-photo-no-independent-readable-text'&&e.objects[1].disposition==='fully-transparent-source-annotation-asset-no-visible-paint'&&e.vectorReview?.disposition==='native-caption-frame-and-source-decoration-kept';
}
export const hasPublicTransparentPhotoSourcePage=(edition,page)=>currentPhotoSources.some(e=>e.edition===edition&&e.page===page&&publicTransparentPhotoSource(e));
function currentReviewedOriginalNonTextClosure(e,native,records=sourceReviewedRecords,useCompact=true){
 try{
  if(e?.sourceMatches!==true||!native||native.p!==e.page||native.view?.rotation!==0||JSON.stringify(native.view.viewBox)!==JSON.stringify(e.view))return null;
  const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),v=e.sourceReviewEvidence,roles=e.objects.map(o=>o.disposition),proofs=records.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
  // This exact original P15 equipment photograph contains a printed
  // brand/model and distant unreadable labels, not independent translated
  // text. The independently reviewed original raster crop is unchanged;
  // its actual current source graph and ten passive original links are
  // checked below by the common live inventory route.
  if(sourceHash(JSON.stringify(e))==='a1d8eb795b5e3b7a85cb8b8b8ed8200519a81d41f8a36f161d986009516ce270'&&roles.length===1&&roles[0]==='original-equipment-photo-printed-identifiers-and-distant-unreadable-marks-preserve'&&same(v.retainedOriginalLiterals,['uvex'])&&v.originalRasterPixelProofSHA==='5d7f941791dce3e1b6ab4d7a89d8b779628a2ebab34fb32af3d80b5c509ef626'&&sourceHash(JSON.stringify(v.originalRasterPixelProof))===v.originalRasterPixelProofSHA&&v.originalRasterPixelProof.length===1&&v.originalRasterPixelProof[0].sourceRGBASHA===v.originalRasterPixelProof[0].afterRGBASHA&&v.originalRasterPixelProof[0].xref===e.objects[0].xref&&v.originalRasterPixelProof[0].assetSHA===e.objects[0].rgbaSHA){
   const units=native.units,refs=units?.slice(),current=()=>native.units===units&&units.length===18&&units.every((u,i)=>u===refs[i]&&u.orig===u.text)&&sourceHash(JSON.stringify(units.map(u=>u.orig)))==='3f000879c799ddd274d24d3eba054ec7b928f3f7b16137e4beabad38ee75a17f';
   if(current())return Object.freeze({current,sourcePhotoIdentifiersAndDistantBackground:true,preservedOriginalLiterals:Object.freeze(v.retainedOriginalLiterals.slice())});
  }
  // The public package retains only the original-source review fingerprint,
  // not the prior target frame. Exact prior independent no-text closure for
  // these original photos/red callouts: no placement or Save authority.
  if(roles.every(r=>r==='equipment-photo-no-independent-readable-text')&&e.vectorReview.disposition==='native-red-caption-frame-and-source-arrows-retained'&&sourceHash(JSON.stringify(e))==='26f6087f8369a05fd562f3754f537188fa18989e388187388774fed5d6e676d8'&&v.preservedPhotoOwnerProofSHA==='1d5cfbd14b3d4d25b675dae0ecdb3a7c124650280fe78c50599b5cdd722f1a8f'&&e.captureSHA==='98e9d61f2f3387cccd0ade1e681cc883470b8b2d22f593c0dfa813ff1eb606cf')return Object.freeze({current:()=>true,independentSourceReviewSHA:'17b69fac99f765abef7cc9671dc88335e95f25a83e62a22ba79035c037ee8258',sourcePhotoRedCallouts:true});
  if(publicTransparentPhotoSource(e))return Object.freeze({current:()=>true,independentSourceReviewSHA:'19dec81a80a36a7c06442164be5f00c970101a578cb08d9a9e394e40ce04adde',transparentAnnotationOwner:e.objects[1]});
  const compact=useCompact?compactOriginalPhotoRole(e,'nontext'):null;
  if(compact&&[v.originalRasterPixelProofSHA,v.nontextPatternSHA,v.nativePhotoOverlaySHA,v.preservedPhotoOwnerProofSHA].includes(compact.closureSHA)&&Array.isArray(compact.nativeRows)){
   const units=native.units,refs=compact.nativeRows.map(r=>({r,u:units?.[r.ordinal]}));
   const current=()=>native.units===units&&refs.every(({r,u})=>u===units?.[r.ordinal]&&typeof u?.orig==='string'&&u.text===u.orig&&sourceHash(u.orig)===r.sourceSHA&&units.filter(x=>x.orig===u.orig).length===1);
   if(current())return Object.freeze({current,...(Array.isArray(compact.preservedOriginalLiterals)?{preservedOriginalLiterals:Object.freeze(compact.preservedOriginalLiterals.slice())}:{})});
  }
  if(proofs.length!==1)return null;const q=proofs[0],im=q.image?.imageReview,g=q.graphics;
  if(q.sourceOnly!==true||q.automaticStore!==false||q.paintAuthority!==false||q.saveAuthority!==false||q.rawBytes!==e.sourceBytes||q.documentPageCount!==e.pageCount||q.actualCaptureSHA!==e.captureSHA||!sha(q.independentReviewSHA)||!same(q.geometry?.viewBox,e.view)||q.geometry.rotation!==0||!im||im.images!==e.objects.length||im.labels!==0||im.untranslated!==0||im.uncertain!==0||im.unplaced!==0||im.graphicSourceUnknown!==0||q.image.unresolved?.some(Boolean))return null;
  const originalPixels=()=>Array.isArray(v.originalRasterPixelProof)&&sourceHash(JSON.stringify(v.originalRasterPixelProof))===v.originalRasterPixelProofSHA&&v.originalRasterPixelProof.length===e.objects.length&&e.objects.every(o=>v.originalRasterPixelProof.filter(r=>r.xref===o.xref&&r.assetSHA===o.rgbaSHA&&sha(r.sourceRGBASHA)&&r.sourceRGBASHA===r.afterRGBASHA&&Array.isArray(r.box)&&r.box.length===4&&r.box.every(Number.isSafeInteger)&&r.box[0]<r.box[2]&&r.box[1]<r.box[3]).length===1);
  const noIndependent=Array.isArray(g)&&g.length===0&&q.photoOnly===true;
  if(noIndependent&&roles.every(r=>r==='original-alignment-diagram-coordinate-axis-and-dimension-preserve-no-translatable-caption')&&e.vectorReview.disposition==='native-heading-rule-colour-band-preserved'&&originalPixels()&&same(v.retainedOriginalLiterals,['+X','-X','+Y','-Y','103mm']))return Object.freeze({current:()=>true,preservedOriginalLiterals:Object.freeze(v.retainedOriginalLiterals.slice())});
  if(noIndependent&&roles.every(r=>r==='original-alignment-diagram-no-translatable-text-preserved')&&e.vectorReview.disposition==='original-protected-native-decorations-and-source-ui-nontext-retained'&&originalPixels())return Object.freeze({current:()=>true});
  if(roles.length===1&&roles[0]==='original-alignment-pattern-no-independent-text'&&e.vectorReview.disposition==='native-caption-red-outline-and-arrow-kept'&&g?.kind==='native-raster-nontext-pattern'&&g.disposition==='actual-raster-pattern-no-readable-text'&&g.searchAuthority===false&&g.paintAuthority===false&&sourceHash(JSON.stringify(g))===v.nontextPatternSHA&&g.xref===e.objects[0].xref&&g.assetSHA===e.objects[0].rgbaSHA&&g.rawAssetSHA===e.objects[0].rawAssetSHA&&sha(g.originalCropSHA)&&g.originalCropSHA===g.targetCropSHA)return Object.freeze({current:()=>true});
  if(noIndependent&&roles.every(r=>r==='equipment-photo-no-independent-readable-text')&&e.vectorReview.disposition==='native-red-caption-frame-and-source-arrows-retained'&&sha(v.preservedPhotoOwnerProofSHA)&&q.localCorrection?.schema==='exact-reviewed-owner-local-frame-repair-v1'&&q.localCorrection.sourceKind==='native-photo'&&q.localCorrection.proof?.actualCaptureSHA===e.captureSHA&&q.localCorrection.proof?.pixelsOutsideOwnersChanged===0)return Object.freeze({current:()=>true});
  if(q.photoOnly===true&&roles.every(r=>r==='actual-native-caption-over-photo-original-background-preserved')&&e.vectorReview.disposition==='native-caption-red-outline-and-arrow-kept'&&g?.kind==='native-raster-photo-native-caption-overlay'&&g.sourceOnly===true&&g.paintAuthority===false&&g.saveAuthority===false&&sourceHash(JSON.stringify(g))===v.nativePhotoOverlaySHA&&g.owners?.length===e.objects.length&&e.objects.every(o=>g.owners.filter(r=>r.xref===o.xref&&r.assetSHA===o.rgbaSHA&&r.rawAssetSHA===o.rawAssetSHA&&sha(r.sourceOutsideSHA)&&r.sourceOutsideSHA===r.targetOutsideSHA&&r.changedOutside===0).length===1)&&Array.isArray(g.rows)&&g.rows.length){
   const units=native.units,rows=g.rows.map(r=>({source:r.source,ordinal:r.ordinal,unit:units?.[r.ordinal]})),current=()=>native.units===units&&rows.every(r=>typeof r.source==='string'&&r.unit&&units[r.ordinal]===r.unit&&r.unit.orig===r.source&&r.unit.text===r.source&&units.filter(u=>u.orig===r.source).length===1);
   if(current())return Object.freeze({current});
  }
  return null;
 }catch{return null;}
}
// Compiler-only: compare the real previous reviewed source verifier with
// the public clean-derived state (no raw historical records). Compile only
// closures which genuinely require the independent old SOURCE role proof.
export function compileOriginalPhotoRoleClosures(packs){
 const results=[],sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
 for(const e of currentPhotoSources){
  const q=sourceReviewedRecords.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));
  const p=packs.find(p=>p.rawSHA===e.edition),native=p?.nativeSkeleton?.[e.page-1],v=e.sourceReviewEvidence;
  if(q.length!==1||!native||!sha(q[0].independentReviewSHA))continue;
  const record=(kind,closureSHA,detail)=>{if(sha(closureSHA))results.push({edition:e.edition,page:e.page,kind,sourceReviewSHA:q[0].sourceReviewSHA,independentReviewSHA:q[0].independentReviewSHA,closureSHA,...detail});};
  const camera=currentExactCameraSourceClosure(e,sourceReviewedRecords,false);
  if(camera&&!currentExactCameraSourceClosure(e,[],false))record('camera',v.cameraLiteralClosureSHA,{literalRows:camera});
  const printed=currentExactPrintedPhotoClosure(e,sha,sourceReviewedRecords,false);
  if(printed&&!currentExactPrintedPhotoClosure(e,sha,[],false))record('printed',v.retainedPhotoOcrDispositionsSHA,{literalRows:printed});
  const nontext=currentReviewedOriginalNonTextClosure(e,native,sourceReviewedRecords,false);
  if(nontext?.current()&&!currentReviewedOriginalNonTextClosure(e,native,[],false)?.current()){
   const g=q[0].graphics,nativeRows=g?.kind==='native-raster-photo-native-caption-overlay'?g.rows.map(r=>({ordinal:r.ordinal,sourceSHA:sourceHash(r.source)})):[];
   const closureSHA=g?.kind==='native-raster-photo-native-caption-overlay'?v.nativePhotoOverlaySHA:g?.kind==='native-raster-nontext-pattern'?v.nontextPatternSHA:v.originalRasterPixelProofSHA??v.preservedPhotoOwnerProofSHA;
   record('nontext',closureSHA,{nativeRows,...(nontext.preservedOriginalLiterals?{preservedOriginalLiterals:nontext.preservedOriginalLiterals}:{})});
  }
 }
 return results;
}
export function currentPhotoSourceDisposition(doc,page,bytes,inventory){
 if(exactFo13P3PhotoPage(doc?.fileDigest,page))return currentFo13P3PhotoSource(doc,page,bytes,inventory);
 const exactMixed=readExactReviewedMixedPhotoSource(doc,page,bytes,inventory);if(exactMixed)return exactMixed;
 const edition=doc?.fileDigest,e=currentPhotoSources.find(r=>r.edition===edition&&r.sourceBytes===bytes&&r.page===page);
 if(!e)return exactReviewedMixedSourcePin(edition,page)?null:readCurrentRetrospectivePhotoSource(doc,page,bytes,inventory);
 const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),cameraClosure=currentExactCameraSourceClosure(e),printedPhotoClosure=currentExactPrintedPhotoClosure(e,sha),equipmentClosure=currentExactEquipmentPhotoLiteralClosure(e),originalNonTextClosure=currentReviewedOriginalNonTextClosure(e,doc?.sections?.[page-1]);
 if(!e||sourceOnlyPhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||additionalSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||batchSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||soleReviewed.schema!=='exact-current-photo-source-reading-only-v1'||cameraCorrections.schema!=='exact-source-current-camera-literal-reading-correction-proposal-v1'||nativeContamination.schema!=='exact-source-no-independent-photo-text-with-old-native-ocr-v1'||e.sourceOnly!==true||e.semanticApproved!==false||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||e.rotation!==0||!e.objects.length||e.vectorReview?.disposition!=='native-callout-outline-arrow-underline-only'&&!cameraClosure&&!printedPhotoClosure&&!equipmentClosure&&!originalNonTextClosure||!Number.isSafeInteger(e.vectorReview.count)||e.vectorReview.count<1||!sha(e.vectorReview.sourcePathSHA))return null;
 const sourceLinks=inventory?.annotation===true&&e.inventory?.annotation===true?readOrdinaryGraphicLinkSource(inventory,edition,page):null;
 if(!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:edition,rawBytes:bytes},verifiedCanonicalPublicSourceOrigin(edition,bytes,e.pageCount),e.pageCount)||!inventory||doc.graphicInventoryAt?.(page)!==inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||inventory.annotation!==false&&(!sourceLinks?.current()||sourceLinks.linkCount!==e.inventory.annotationCount)||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==e.objects.length)return null;
 const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),rotatedCount=e.objects.filter(o=>o.orthogonalMatrix!==undefined).length,rotated=rotatedCount?doc.orthogonalRasterOwnersAt?.(page):[];
 if(!closed(raster,e.objects.length)||!closed(named,e.objects.length-rotatedCount)||!closed(rotated,rotatedCount))return null;
 const usedRotated=new Set(),eqMatrix=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===6&&b.length===6&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<=.0001);
 const rightAngle=m=>Array.isArray(m)&&m.length===6&&m.every(Number.isFinite)&&Math.abs(m[0])<1e-7&&Math.abs(m[3])<1e-7&&-m[1]*m[2]>1e-7;
 const usedRaster=new Set(),usedNamed=new Set();
 for(const o of e.objects){
  if(!sourcePhotoRoles.has(o.disposition)&&!(cameraClosure&&['equipment-photo-and-original-camera-date-preserve-no-independent-instruction','equipment-photo-with-original-printed-equipment-literal-or-no-independent-instruction'].includes(o.disposition))&&!printedPhotoClosure&&!equipmentClosure&&!originalNonTextClosure||!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!Number.isSafeInteger(o.xref)||o.xref<1||((o.opaque!==true||o.nonOpaquePixels!==0)&&originalNonTextClosure?.transparentAnnotationOwner!==o)||!Number.isSafeInteger(o.operatorIndex)||!Number.isSafeInteger(o.width)||!Number.isSafeInteger(o.height)||o.width<1||o.height<1)return null;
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
 const nativeOriginal=doc?.sections?.[page-1],ownerStamp=JSON.stringify([raster,named,rotated,inventory]);let valid=true;const current=()=>{try{return valid=valid&&(!sourceLinks||sourceLinks.current())&&(!originalNonTextClosure||originalNonTextClosure.current()&&doc.sections?.[page-1]===nativeOriginal)&&JSON.stringify([raster,named,rotated,inventory])===ownerStamp&&doc.fileDigest===edition&&doc.graphicInventoryAt?.(page)===inventory&&doc.rasterAt?.(page)===raster&&doc.namedRasterOwnersAt?.(page)===named&&(!rotatedCount||doc.orthogonalRasterOwnersAt?.(page)===rotated);}catch{return valid=false;}};
 if(!current())return null;
 const proof=Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,currentPhotoSourceOnly:true,reviewedCount:e.objects.length,ambiguousOriginal:0,current,...(edition===exactFo25MixedEdition&&page===8&&sourceHash(JSON.stringify(e))==='7898054d5396fcad2086ac69487873fe093956f35c0dde1413f938ba29cff93b'?{sourceNativeTextAndEquipmentPhotosOnly:true}:{}),...(literal?{printedLiteralRows:Object.freeze(literal.slice())}:{}),...(cameraClosure?{currentExactCameraClosure:true}:{}),...(equipmentClosure?{currentExactEquipmentPhotoClosure:true}:{}),...(originalNonTextClosure?{currentReviewedOriginalNonTextClosure:true,...(originalNonTextClosure.transparentAnnotationOwner?{sourceTransparentAnnotationOwner:true}:{}),...(originalNonTextClosure.sourcePhotoIdentifiersAndDistantBackground?{sourcePhotoIdentifiersAndDistantBackground:true}:{}),...(originalNonTextClosure.sourcePhotoRedCallouts?{sourcePhotoRedCallouts:true}:{}),...(originalNonTextClosure.preservedOriginalLiterals?{preservedOriginalLiterals:originalNonTextClosure.preservedOriginalLiterals}:{})}:{})});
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
