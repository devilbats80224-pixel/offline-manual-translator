// Current original source role partition, never a prior target image replay.
// Known source readings are admitted from exact original source owners;
// all other raster owners stay in the normal recognition pipeline.
import pins from './reviewed-original-raster-partition-source.json' with {type:'json'};
import {readOrdinaryGraphicLinkSource} from './source-graphic-inventory.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {exactSourceSHA256 as sha} from './bounded-source-sha.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Number.isFinite(v)&&Number.isFinite(b[i])&&Math.abs(v-b[i])<=.0001);
const graph=x=>[x.p,x.view.viewBox,x.view.rotation,x.view.userUnit,x.units.map(u=>[u.orig,u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])];
const readingRoster=x=>x.units.map(u=>[u.orig,u.text]);
// Original immutable image owner geometry/roles and the current ordered
// native source text are the reading authority. Prior original native box
// hash is audit, not a renderer equality requirement. The full actual
// current native geometry is still sealed below and revoked on mutation.

const issued=new WeakMap(),labels=new WeakMap();
export function readReviewedOriginalRasterPartition({edition,page,bytes,section,inventory,raster,named,current=()=>false,diagnostic=null}={}){
 const matchesPage=pins.entries.some(e=>e.edition===edition&&e.page===page),note=reason=>{if(matchesPage&&typeof diagnostic==='function')try{diagnostic(reason);}catch{}return null;};
 try{
  if(pins.schema!=='reviewed-original-raster-partition-source-v1'||pins.sourceOnly!==true||pins.paintAuthority!==false||pins.saveAuthority!==false||pins.automaticStore!==false||current()!==true)return note('source-current-held');
  const entries=pins.entries.filter(e=>e.edition===edition&&e.page===page);if(entries.length!==1)return note('source-edition-role-held');
  // The clean-derived release deliberately omits historical paint/draft
  // catalogues. The independently reviewed original owner metadata is
  // compact, source-only and hash-identical to that original owner roster.
  const e=entries[0],sourceOwners=e.sourceOwnerMetadata;if(!Array.isArray(sourceOwners))return note('source-edition-role-held');if(e.sourceRoleProof!=='original-page-native-text-and-decoration-known-raster-owner-partition'||!hex(e.originalFrameSHA)||!hex(e.sourceCaptureSHA)||e.sourceBytes!==bytes||section.p!==page||section.view.rotation!==e.rotation||!same(section.view.viewBox,e.viewBox)||!hex(e.sourceNativeGraphSHA)||!hex(e.currentOriginalOwnerInventorySHA)||!hex(e.currentActualSourceCaptureSHA)||H(readingRoster(section))!==e.sourceNativeReadingRosterSHA||H(sourceOwners)!==e.sourceOwnerRosterSHA||!same(sourceOwners.map(o=>({operatorIndex:o.operatorIndex,key:o.key,box:o.box})),e.sourceOwners))return note('source-roster-held');
  if(inventory?.annotationUnknown!==false||inventory?.unboundRaster!==false||inventory?.rasterCount!==e.sourceOwners.length||!Array.isArray(raster)||!Array.isArray(named)||raster.length!==e.sourceOwners.length||named.length!==raster.length)return note('source-inventory-held');
  const passive=inventory.annotation===true?readOrdinaryGraphicLinkSource(inventory,edition,page):null;if(inventory.annotation!==false&&(!passive?.current()||passive.linkCount!==inventory.annotationCount))return note('source-annotation-held');
  const used=new Set(),boxes=new Set(),owners=new Map();
  for(const o of e.sourceOwners){const m=o.key.match(/^rgba:(\d+)x(\d+):([a-f0-9]{64})$/u);if(!m)return note('raster-owner-key-held');const list=named.map((n,i)=>({n,i})).filter(({n,i})=>!used.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===+m[1]&&n.height===+m[2]&&near(n.anchor,o.box)),b=raster.map((v,i)=>({v,i})).filter(({v,i})=>!boxes.has(i)&&near(v,o.box));if(list.length!==1||b.length!==1)return note('raster-owner-identity-held');used.add(list[0].i);boxes.add(b[0].i);owners.set(o.operatorIndex,{owner:o,raster:raster[b[0].i],index:b[0].i});}
  const known=new Set(),rows=[];
  for(const r of e.rows){const o=owners.get(r.ownerOperatorIndex),a=readAcceptedPageAssociation({edition,page,kind:'image',source:r.source}),v=readPositiveApprovedSense(r.source,{edition,page,kind:'image'}),[w,h]=e.originalFrameSize,[x,y,x1,y1]=r.sourceCropFramePixels,by=[e.viewBox[0]+x/w*(e.viewBox[2]-e.viewBox[0]),e.viewBox[3]-y1/h*(e.viewBox[3]-e.viewBox[1]),e.viewBox[0]+x1/w*(e.viewBox[2]-e.viewBox[0]),e.viewBox[3]-y/h*(e.viewBox[3]-e.viewBox[1])];
   const b=o?.raster,pixelHull=b&&[Math.floor((b[0]-e.viewBox[0])*w/(e.viewBox[2]-e.viewBox[0])),Math.floor((e.viewBox[3]-b[3])*h/(e.viewBox[3]-e.viewBox[1])),Math.ceil((b[2]-e.viewBox[0])*w/(e.viewBox[2]-e.viewBox[0])),Math.ceil((e.viewBox[3]-b[1])*h/(e.viewBox[3]-e.viewBox[1]))];if(!o||o.owner.key!==r.ownerKey||!hex(r.sourceCropRGBASHA)||!hex(r.sourceCropPNGSHA)||![x,y,x1,y1].every(Number.isSafeInteger)||x<0||y<0||x1<=x||y1<=y||x1>w||y1>h||x<pixelHull[0]||y<pixelHull[1]||x1>pixelHull[2]||y1>pixelHull[3]||known.has(o.index)||a?.sourceSHA!==r.sourceSHA||a.targetSHA!==r.targetSHA||a.evidenceSHA!==r.evidenceSHA||a.translation!==r.target||v?.scope!=='exact-source-origin'||v.targetSHA!==r.targetSHA)return note('reviewed-source-role-held');
   known.add(o.index);rows.push(Object.freeze({source:r.source,target:r.target,box:Object.freeze([Math.max(by[0],b[0]),Math.max(by[1],b[1]),Math.min(by[2],b[2]),Math.min(by[3],b[3])]),figure:o.raster,ownerIndex:o.index,sourceOwner:r.ownerKey}));}
  if(!known.size||known.size>=raster.length)return note('source-partition-held');
  const seal=H([graph(section),raster,named]);let valid=true;const live=()=>{try{return valid=valid&&current()===true&&(!passive||passive.current())&&H([graph(section),raster,named])===seal;}catch{return valid=false;}};
  const pending=Object.freeze(raster.flatMap((b,i)=>known.has(i)?[]:[b])),proof=Object.freeze({current:live,knownRows:Object.freeze(rows),knownOwnerIndices:Object.freeze([...known]),pending,sourceOnly:true,paintAuthority:false,saveAuthority:false,wholePageOcrNeeded:false});if(!live())return note('source-lifetime-held');issued.set(proof,{edition,page,section,raster,known,rows});note('accepted');return proof;
 }catch{return note('source-error');}
}
export function reviewedOriginalRasterPartitionLabels(proof,view){
 try{const p=issued.get(proof);if(!p||proof.current()!==true||typeof view?.convertToViewportPoint!=='function')return [];
  return p.rows.map(row=>{const a=view.convertToViewportPoint(row.box[0],row.box[1]),b=view.convertToViewportPoint(row.box[2],row.box[3]),entry=Object.freeze({text:row.source,kind:'label',readingOnly:true,confidence:0,reviewedOriginalRasterPartition:true,rect:Object.freeze({x:Math.min(a[0],b[0]),y:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0]),h:Math.abs(a[1]-b[1])}),box:row.box,figure:row.figure});labels.set(entry,{proof,row,p});return entry;});
 }catch{return [];}
}
export function readReviewedOriginalRasterPartitionLabel(entry,doc,page){
 try{const r=labels.get(entry);return r&&r.p.edition===doc?.fileDigest&&r.p.page===page&&r.p.section===doc.sections?.[page-1]&&r.proof.current()===true&&entry.text===r.row.source&&entry.box===r.row.box&&entry.figure===r.row.figure?Object.freeze({source:r.row.source,target:r.row.target,current:r.proof.current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;}catch{return null;}
}

// Preserve all unreviewed original raster owners. A genuine current source
// partition can suppress the broad whole-page OCR pass; individual unknown
// source crops remain independently eligible, including nested/composite
// members not represented by another source crop.
export function reviewedOriginalRasterPendingRegions(proof,regions){
 try{const p=issued.get(proof);if(!p||!proof.current()||!Array.isArray(regions)||regions.length!==p.raster.length||regions.some((r,i)=>r.ownerFigure!==p.raster[i]))return null;
  return Object.freeze(regions.filter((_,i)=>!p.known.has(i)));
 }catch{return null;}
}
