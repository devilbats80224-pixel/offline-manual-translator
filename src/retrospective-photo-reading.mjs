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
function currentPhotoSourceDisposition(doc,page,bytes,inventory){
 const edition=doc?.fileDigest,e=[...sourceOnlyPhotoReview.entries,...additionalSourcePhotoReview.entries,...batchSourcePhotoReview.entries].find(r=>r.edition===edition&&r.sourceBytes===bytes&&r.page===page);
 const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
 if(!e||sourceOnlyPhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||additionalSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||batchSourcePhotoReview.schema!=='exact-current-photo-source-reading-only-v1'||e.sourceOnly!==true||e.semanticApproved!==false||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||e.rotation!==0||!e.objects.length||e.vectorReview?.disposition!=='native-callout-outline-arrow-underline-only'||!Number.isSafeInteger(e.vectorReview.count)||e.vectorReview.count<1||!sha(e.vectorReview.sourcePathSHA))return null;
 if(!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:edition,rawBytes:bytes},verifiedCanonicalPublicSourceOrigin(edition,bytes,e.pageCount),e.pageCount)||!inventory||doc.graphicInventoryAt?.(page)!==inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.rasterCount!==e.objects.length)return null;
 const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
 if(!closed(raster,e.objects.length)||!closed(named,e.objects.length))return null;
 const usedRaster=new Set(),usedNamed=new Set();
 for(const o of e.objects){
  if(!sourcePhotoRoles.has(o.disposition)||!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!Number.isSafeInteger(o.xref)||o.xref<1||o.opaque!==true||o.nonOpaquePixels!==0||!Number.isSafeInteger(o.operatorIndex)||!Number.isSafeInteger(o.width)||!Number.isSafeInteger(o.height)||o.width<1||o.height<1)return null;
  const ri=raster.findIndex((q,i)=>!usedRaster.has(i)&&near(q,o.box));
  const ni=named.findIndex((q,i)=>!usedNamed.has(i)&&q.operatorIndex===o.operatorIndex&&q.width===o.width&&q.height===o.height&&near(q.anchor,o.box));
  if(ri<0||ni<0)return null;usedRaster.add(ri);usedNamed.add(ni);
 }
 const literal=e.printedLiteralRows;
 if(literal!==undefined&&(!Array.isArray(literal)||!literal.length||literal.some(s=>typeof s!=='string'||!/^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$|^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/u.test(s))||e.objects.filter(o=>o.disposition==='printed-camera-timestamp-preserve').length!==literal.length))return null;
 return Object.freeze({page,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,currentPhotoSourceOnly:true,reviewedCount:e.objects.length,ambiguousOriginal:0,...(literal?{printedLiteralRows:Object.freeze(literal.slice())}:{})});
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
