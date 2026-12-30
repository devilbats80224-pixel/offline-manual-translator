// Source-reading disposition only; never a native, semantic, paint, Save or archive token.
// These records are exact authored sources and retained ordinary preview pairs,
// independently reviewed at original resolution, with direct opaque image owner
// RGBA hashes. Photo interiors remain unchanged; existing bilingual print is
// preserved. Two actual visible body mistranslations remain explicitly held.
import reviewed from './retrospective-photo-reading-fo25-33.json' with {type:'json'};
import additional from './retrospective-photo-reading-fo28-remaining.json' with {type:'json'};
const entries=Object.freeze([...reviewed.entries,...additional.entries]);
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {matchesCanonicalPublicRawOrigin} from './reviewed-figure-scope.mjs';
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<=.0001);
const closed=(x,keys)=>Array.isArray(x)&&x.length===keys&&x.every((v,i)=>Object.hasOwn(x,i)&&v!==null&&v!==undefined);
const valid=e=>e.sourceOnly===true&&e.semanticApproved===false&&e.paintAuthority===false&&e.saveAuthority===false&&e.rotation===0&&e.objects.length>0&&e.objects.every(o=>o.opaque===true&&o.actualInteriorChangedPixels===0&&o.actualInteriorComparedPixels>0&&/^[a-f0-9]{64}$/.test(o.rgbaSHA)&&Array.isArray(o.box)&&o.box.length===4);
export function readRetrospectiveReviewedPhotoDisposition(doc,page,{bytes,inventory=doc?.graphicInventoryAt?.(page)}={}){
 try{
  const edition=doc?.fileDigest,e=entries.find(r=>r.edition===edition&&r.sourceBytes===bytes&&r.page===page);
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
