// Original source proof from the independently verified tiled cover and
// the exact photo note. No old preview image, source OCR, or output geometry.
import notes from './public-local-photo-labels.json' with {type:'json'};
import {captureFo10TiledCoverSourceOwners,fo10TiledCoverEdition} from './fo10-tiled-cover-source.mjs';
import {adjacentWordmarkRows} from './reviewed-adjacent-wordmark.mjs';
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const photoEdition='91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const photoOwners=Object.freeze([
 Object.freeze({operatorIndex:303,width:598,height:528,box:Object.freeze([305.28,462.42,501.05999999999995,635.22]),matrix:Object.freeze([195.78,0,0,172.8,305.28,462.42]),key:'rgba:598x528:12e06d428be08b9bb4b47215a837a5b89fda6dd73a9404e3fba19416d5f87320'}),
 Object.freeze({operatorIndex:389,width:590,height:506,box:Object.freeze([139.08,207.66,332.28,373.26]),matrix:Object.freeze([193.2,0,0,165.6,139.08,207.66]),key:'rgba:590x506:3fe44ac68d7eec2b8fc3f1e08832b94c6ac261d782feb241e7617031fc4f54b2'})
]);
export const hasCompactTiledOrPhotoSource=(edition,page)=>edition===fo10TiledCoverEdition&&page===1||edition===photoEdition&&page===2;
const near=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<1e-6);
export function readCompactTiledOrPhotoSource({doc,page,bytes,current,overridden}={}){
 try{
  const edition=doc?.fileDigest,sections=doc?.sections,native=sections?.[page-1],inventory=doc?.graphicInventoryAt?.(page);
  if(!hasCompactTiledOrPhotoSource(edition,page)||!verifiedCanonicalPublicSourceOrigin(edition,bytes,sections.length)||current?.()!==true||typeof overridden!=='function'||native?.p!==page||native.view?.rotation!==0||!inventory||inventory.annotationUnknown!==false||inventory.unboundRaster!==false)return null;
  let sourceCurrent,rows,reviewedCount,images,claim=null,tiledSource=null;
  if(edition===fo10TiledCoverEdition){
   if(inventory.rasterCount!==2332)return null;
   // Actual raw graph lease and exact complete contiguous tile partition,
   // not a revised old OCR count. No source body or raster is copied here.
   const owners=captureFo10TiledCoverSourceOwners(doc,page,[0]),lease=owners?.get(0);if(!lease?.current())return null;
   sourceCurrent=lease.current;rows=adjacentWordmarkRows.map(x=>({source:x.source,target:x.translation,evidenceSHA:'a94ef51da2f8aa28ac15b462d230e2f28bea28b5472a93a850ab3ed2b9ad2032'}));reviewedCount=2332;images=4;
   tiledSource=Object.freeze({anchor:Object.freeze([218.16,635.04,398.64,724.8]),current:sourceCurrent});
  }else{
   const named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page),original=doc.originalNamedRasterOwnersAt?.(page),entry=notes.pages.find(x=>x.edition===edition&&x.page===page);
   if(inventory.rasterCount!==2||inventory.annotation!==false||!entry||H(entry)!=='d5f38ba94e471f5c1dff434f2511b216e87b9d0377d9fe4285c91eabc54014ac'||entry.groups.length!==1||!Array.isArray(named)||named.length!==2||!Array.isArray(raster)||raster.length!==2)return null;
   [claim]=entry.groups;if(claim.ownerKey!==photoOwners[0].key||claim.operatorIndex!==photoOwners[0].operatorIndex||!near(claim.ownerBox,photoOwners[0].box))return null;
   const valid=()=>doc.namedRasterOwnersAt(page)===named&&doc.rasterAt(page)===raster&&photoOwners.every(o=>raster.filter(b=>near(b,o.box)).length===1&&named.filter(n=>n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.anchor,o.box)).length===1)&&(!original||doc.originalNamedRasterOwnersAt(page)===original&&original.length===2&&photoOwners.every(o=>original.filter(n=>n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.matrix,o.matrix)).length===1));
   if(!valid())return null;const stamp=H([named,raster,original??null]);sourceCurrent=()=>valid()&&H([named,raster,original??null])===stamp;
   rows=[{source:claim.sourceBasis.join('；'),target:claim.lines.join('；'),evidenceSHA:'f4a539bd179abf436aaac06829a16d42b91315978abc6a214230d9425c93428b'}];reviewedCount=images=2;
  }
  const approved=()=>rows.every(r=>{
   const a=readAcceptedPageAssociation({edition,page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition,page,kind:'image'});
   return !overridden(r.source)&&a?.translation===r.target&&a.evidenceSHA===r.evidenceSHA&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA;
  });
  const stamp=H(inventory);let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===native&&doc.graphicInventoryAt(page)===inventory&&H(inventory)===stamp&&sourceCurrent()&&approved();}catch{return valid=false;}};
  return live()?Object.freeze({rows:Object.freeze(rows.map(r=>Object.freeze({source:r.source,target:r.target,literal:false}))),reviewedCount,images,claim,tiledSource,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
