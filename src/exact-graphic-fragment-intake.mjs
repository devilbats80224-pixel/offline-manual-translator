// An installed source-only reading may contain several independently visible
// fragments and literal controls within one current reading row. Geometry and
// pixels are verified against the actual decoded original image, never fabricated
// OCR confidence or a durable native/Save claim.
import installed from './public-graphic-fragment-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as shaText} from './bounded-source-sha.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from './pdf-image-bounds.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {decodeCanonicalFragmentJpeg} from './canonical-fragment-jpeg.mjs';
import {publicCompositedSourceGroups} from './public-composited-source-claims.mjs';
import {exactAlphaCompositedRegion} from './public-composited-source-reader.mjs';
import {bulkImageClaimsAt,verifiedBulkSavedMarkers} from './public-technical-image-bulk.mjs';
import {publicGraphicHeldRegions,publicImageProtectedContexts} from './public-technical-image-reading-catalog.mjs';
import {exactPublicTechnicalImageClaim} from './public-technical-image-claim.mjs';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const catalogue=freeze(installed);
const exactFragmentRows=new WeakMap();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const rect=(r,w,h)=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h&&r[2]>r[0]&&r[3]>r[1];
const contains=(a,b)=>b.every((v,i)=>i<2?v>=a[i]:v<=a[i]);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
// Full-width display punctuation is equivalent for a reading target, but
// genuine printed literal bytes remain untouched outside every exact frame.
const literal=x=>x.replace(/[！-～]/gu,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/\s/gu,'');
const occurrenceStarts=(text,part)=>{const positions=[];if(!part)return positions;for(let i=0;(i=text.indexOf(part,i))>=0;i+=part.length)positions.push(i);return positions;};
const exactOccurrence=(f,source,target)=>{const a=occurrenceStarts(source,f.source),b=occurrenceStarts(target,f.target);if(f.occurrence===undefined)return a.length===1&&b.length===1&&a[0]===f.sourceRange[0]&&b[0]===f.targetRange[0];return Number.isSafeInteger(f.occurrence)&&f.occurrence>=0&&a.length>1&&a.length===b.length&&a[f.occurrence]===f.sourceRange[0]&&b[f.occurrence]===f.targetRange[0];};
const range=(r,s)=>Array.isArray(r)&&r.length===2&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>r[0]&&r[1]<=s.length;
const cut=(pixels,width,[l,t,r,b])=>{const w=r-l,result=new Uint8Array(w*(b-t)*4);for(let y=t;y<b;y++)result.set(pixels.subarray((y*width+l)*4,(y*width+r)*4),(y-t)*w*4);return result;};
export function validateExactGraphicFragmentGroup(group,section,width,height){
 try{
  if(!Number.isSafeInteger(group?.ordinal)||group.ordinal<0||!Array.isArray(section?.lines)||!Array.isArray(section?.result)||section.lines.length!==section.result.length||section.unresolved?.[group.ordinal]!==false||!Array.isArray(group.fragments)||!group.fragments.length||group.fragments.length>16)return null;
  const i=group.ordinal,source=section.lines[i],target=section.result[i];
  if(typeof source!=='string'||typeof target!=='string'||shaText(source)!==group.sourceSHA||shaText(target)!==group.targetSHA||!printedNumericInvariant(source,target).exact)return null;
  let si=0,ti=0;const frames=[];
  for(const f of group.fragments){
   if(!range(f.sourceRange,source)||!range(f.targetRange,target)||f.sourceRange[0]<si||f.targetRange[0]<ti||!digest(f.frameRGBAsha)||
      source.slice(...f.sourceRange)!==f.source||target.slice(...f.targetRange)!==f.target||!exactOccurrence(f,source,target)||shaText(f.source)!==f.sourceSHA||shaText(f.target)!==f.targetSHA||
      (f.preserveOriginal!==undefined&&f.preserveOriginal!==true)||(f.controlRole!==undefined&&f.controlRole!=='disabled-stippled')||f.source===f.target||! /\p{Script=Han}/u.test(f.target)||!printedNumericInvariant(f.source,f.target).exact||
      literal(source.slice(si,f.sourceRange[0]))!==literal(target.slice(ti,f.targetRange[0]))||
      !rect(f.framePixels,width,height)||!rect(f.sourcePixels,width,height)||!contains(f.framePixels,f.sourcePixels)||!Array.isArray(f.wordPixels)||!f.wordPixels.length||f.wordPixels.length>85||
      f.wordPixels.some((r,j)=>!rect(r,width,height)||!contains(f.sourcePixels,r)||f.wordPixels.slice(0,j).some(q=>overlap(q,r)))||
      frames.some(r=>overlap(r,f.framePixels)))return null;
   si=f.sourceRange[1];ti=f.targetRange[1];frames.push(f.framePixels);
  }
  if(group.sourceScopePixels!==undefined||group.sourceScopeRGBAsha!==undefined){
   if(!rect(group.sourceScopePixels,width,height)||!digest(group.sourceScopeRGBAsha)||frames.some(f=>!contains(group.sourceScopePixels,f)))return null;
  }
  return literal(source.slice(si))===literal(target.slice(ti))?{source,target}:null;
 }catch{return null;}
}
// Pure source asset validation does not mint a runtime lease.
export async function validateExactGraphicFragmentAsset(claim,section,pixels){return validateSourceAsset(claim,section,pixels,claim?.groups);}
async function validateSourceAsset(claim,section,pixels,active){
 try{
  const {width,height,groups}=claim??{},n=width*height;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||n>2_000_000||!(pixels instanceof Uint8Array||pixels instanceof Uint8ClampedArray)||pixels.length!==n*4||!digest(claim.rawImageSHA)||!Array.isArray(groups)||!groups.length||groups.length>24||claim.readingOnly!==true||claim.paintAuthority!==false||claim.saveAuthority!==false||claim.automaticStore!==false)return false;
  const data=new Uint8Array(pixels),snapshot=section.lines?.slice(),targets=section.result?.slice(),flags=section.unresolved?.slice();
  if(!snapshot||!targets||!flags||await hash(data)!==claim.rawImageSHA)return false;
  for(let i=3;i<data.length;i+=4)if(data[i]!==255)return false;
  const frames=[],seen=new Set();
  for(const g of groups){
   const mapped=active.find(x=>(x.canonicalOrdinal??x.ordinal)===g.ordinal);
   if(seen.has(g.ordinal)||(mapped&&!validateExactGraphicFragmentGroup(mapped,section,width,height)))return false;seen.add(g.ordinal);
   if(g.sourceScopePixels!==undefined&&(!rect(g.sourceScopePixels,width,height)||await hash(cut(data,width,g.sourceScopePixels))!==g.sourceScopeRGBAsha))return false;
   for(const f of g.fragments){if(!rect(f.framePixels,width,height)||frames.some(r=>overlap(r,f.framePixels))||await hash(cut(data,width,f.framePixels))!==f.frameRGBAsha)return false;frames.push(f.framePixels);}
  }
  return equal(section.lines,snapshot)&&equal(section.result,targets)&&equal(section.unresolved,flags)&&pixels.every((v,i)=>v===data[i]);
 }catch{return false;}
}
// A pixel cell intersecting the already verified original crop is the
// physical unit of the mounted raster. Inward rounding can discard genuine
// antialiased source ink; floor/ceil select exactly the intersecting cells,
// no extra whole pixel. This is geometry only -- the source mask pair and
// protected target transaction still independently prove the actual pixels.
export function exactFragmentPixelCellFrame(frame,source,view,protectedFrames=[]){
 try{
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[2]>q[0]&&q[3]>q[1];
  if(!valid(frame)||!valid(source)||!contains(frame,source)||view?.rotation!==0||view.offsetX!==0||view.offsetY!==0||!(view.scale>0)||!Array.isArray(view.transform)||view.transform.length!==6||view.transform[0]!==view.scale||view.transform[1]!==0||view.transform[2]!==0||view.transform[3]!==-view.scale)return null;
  const project=q=>[...view.convertToViewportPoint(q[0],q[3]),...view.convertToViewportPoint(q[2],q[1])];
  const f=project(frame);if(!valid(f))return null;
  const cells=q=>q.map((v,i)=>i<2?Math.floor(v):Math.ceil(v)),original=cells(f),sourceCells=cells(project(source));
  if(!original.every(Number.isSafeInteger)||!valid(original)||original.some((v,i)=>Math.abs(v-f[i])>=1)||!valid(sourceCells)||!contains(original,sourceCells)||!Array.isArray(protectedFrames)||protectedFrames.some(q=>!valid(q)))return null;
  // Two independently disjoint native crops may map onto a shared
  // display cell. Retain every cell of this source's actual ink extent;
  // remove only optional padding where it overlaps another owner's
  // rounded physical crop. This does not release a foreign protection.
  // If the other owner shares a required source cell, hold instead.
  let pixel=original.slice();
  const protectedCells=protectedFrames.map(q=>cells(project(q)));
  if(protectedCells.some(q=>!valid(q)||!q.every(Number.isSafeInteger)||overlap(sourceCells,q)))return null;
  const area=q=>(q[2]-q[0])*(q[3]-q[1]);
  for(const q of protectedCells){
   if(!overlap(pixel,q))continue;
   const trims=[[pixel[0],pixel[1],q[0],pixel[3]],[q[2],pixel[1],pixel[2],pixel[3]],[pixel[0],pixel[1],pixel[2],q[1]],[pixel[0],q[3],pixel[2],pixel[3]]].filter(r=>valid(r)&&contains(pixel,r)&&contains(r,sourceCells)&&!overlap(r,q)).sort((a,b)=>area(b)-area(a));
   if(!trims.length)return null;
   pixel=trims[0];
  }
  if(!contains(original,pixel)||!contains(pixel,sourceCells)||protectedCells.some(q=>overlap(pixel,q)))return null;
  const [l,t,r,b]=pixel,e=1e-7,rect=[...view.convertToPdfPoint(l+e,b-e),...view.convertToPdfPoint(r-e,t+e)];
  if(!valid(rect)||!contains(rect,source)||!equal(project(rect).map((v,i)=>i<2?Math.floor(v):Math.ceil(v)),pixel))return null;
  return Object.freeze({rect:Object.freeze(rect),pixel:Object.freeze(pixel)});
 }catch{return null;}
}
// One exact current fragment group supersedes its own overlapping whole-row
// OCR candidate; it does not supersede another current source row or image.
// The fragment lease must have been minted from the actual raw asset/crops.
export function exactGraphicFragmentOwnsOcrCandidate(lease,candidate,fragment=null){
 try{
  if(!lease?.current()||!Array.isArray(lease.rows)||!Number.isSafeInteger(candidate?.i)||!Array.isArray(candidate.box)||candidate.box.length!==4||!candidate.box.every(Number.isFinite)||candidate.box[0]>=candidate.box[2]||candidate.box[1]>=candidate.box[3])return false;
  const members=lease.rows.filter(r=>r.ordinal===candidate.i&&equal(r.figure,candidate.figure)&&exactFragmentRows.get(r)?.()===true);
  if(fragment&&(!members.includes(fragment)||!exactFragmentRows.get(fragment)?.()))return false;
  return members.some(r=>overlap(r.box,candidate.box));
 }catch{return false;}
}
export function readExactGraphicFragmentHostFrame(fragment,frame,source,view){
 try{const live=exactFragmentRows.get(fragment);return live?.()===true&&fragment.frame===frame&&fragment.box===source?exactFragmentPixelCellFrame(frame,source,view,fragment.neighbors):null;}catch{return null;}
}
// Independently inspected original crop, never new OCR or a paint pin.
// Keep the exact printed UltraSOLV® brand and the untouched lower row.
// Only these intersecting cells of the actual opaque alpha subregion may
// enter the existing dual-plane mask / fitted target / exterior transaction.
const compositeFragmentPins=freeze([{group:'oxs-package-composited',claimIndex:0,source:'ScrubPAD',target:'清潔研磨墊（ScrubPAD）',framePixels:[105,91,173,106],sourcePixels:[108,93,170,105],wordPixels:[[108,93,170,105]],protectedPixels:[[16,87,104,111],[16,108,186,111]]}]);
const compositePinned=(edition,page)=>compositeFragmentPins.flatMap(pin=>publicCompositedSourceGroups.filter(g=>g.id===pin.group&&g.edition===edition&&g.page===page).map(g=>({pin,g,c:g.claims[pin.claimIndex]})));
export function hasExactGraphicFragmentPage(edition,page){return (typeof __LITE__==='undefined'||!__LITE__)&&(catalogue.some(c=>c.edition===edition&&c.page===page)||compositePinned(edition,page).length>0);}
const compositedFragments=new WeakMap();
function compositeFragmentDefinition({pin,g,c}){
 try{
  const o=g.owners[0],region=o.regions[pin.claimIndex],w=c.width,h=c.height;
  if(!c||g.kind!=='alpha-inclusive'||g.owners.length!==1||region.subRegionOpaque!==true||!exactAlphaCompositedRegion(c,g,pin.claimIndex,c.sourceReadingBox)||
    !rect(pin.framePixels,w,h)||!contains(region.rawPixelBox,pin.framePixels)||!rect(pin.sourcePixels,w,h)||!contains(pin.framePixels,pin.sourcePixels)||
    !pin.wordPixels.length||pin.wordPixels.some(q=>!rect(q,w,h)||!contains(pin.sourcePixels,q))||pin.protectedPixels.some(q=>!rect(q,w,h)||overlap(q,pin.framePixels)))return null;
  const sourceAt=c.source.indexOf(pin.source),targetAt=c.target.indexOf(pin.target);
  if(sourceAt<0||targetAt<0||c.source.lastIndexOf(pin.source)!==sourceAt||c.target.lastIndexOf(pin.target)!==targetAt||c.source.slice(0,sourceAt)!==c.target.slice(0,targetAt)||c.source.slice(sourceAt+pin.source.length)!==c.target.slice(targetAt+pin.target.length)||!printedNumericInvariant(pin.source,pin.target).exact)return null;
  return {pin,g,c};
 }catch{return null;}
}
export function prepareCompositedGraphicFragmentLease({edition,page,originalPage,operatorList,OPS,section,sourceToken,current}={}){
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||originalPage?.pageNumber!==page||typeof current!=='function'||current()!==true||!section?.publicImageSourceReadings?.length||section.imageAnchor)return null;
  const choices=compositePinned(edition,page).map(compositeFragmentDefinition).filter(Boolean);
  if(choices.length!==1)return null;const {pin,g,c}=choices[0];
  if(originalPage.rotate!==c.rotation||shaText(JSON.stringify([originalPage.view,originalPage.rotate]))!==c.sourceGeometrySHA)return null;
  const owner=uniqueFragmentOwner(operatorList,OPS,c);if(!owner)return null;
  const originalArgs=operatorList.argsArray[c.operatorIndex],originalOp=operatorList.fnArray[c.operatorIndex],markers=section.publicImageSourceReadings,lines=section.lines,result=section.result,flags=section.unresolved,labels=section.labelBoxes,observations=section.publicImageOcrObservations;
  const stamp=()=>JSON.stringify([section.lines,section.result,section.unresolved,section.labelBoxes,section.publicImageSourceReadings,section.publicImageOcrObservations]);
  const snapshot=stamp(),verified=()=>verifiedBulkSavedMarkers(sourceToken,section,edition,page,c.rotation,()=>false);
  // The private fresh-worker receipt must verify every current source-only
  // marker of this composited group. A JSON assertion/caller token is not proof.
  const pair=verified(),memberFor=claim=>pair.filter(m=>m.owner===claim.rgbaSHA&&equal(m.box,claim.sourceReadingBox)&&lines[m.i]===claim.source&&result[m.i]===claim.target&&flags[m.i]===false);
  if(g.claims.some(claim=>memberFor(claim).length!==1))return null;
  const member=memberFor(c)[0],owned=markers.find(m=>m===member);
  if(!owned)return null;
  const [x0,y0,x1,y1]=owner.anchor,project=([l,t,r,b])=>Object.freeze([x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)]);
  const frame=project(pin.framePixels),box=project(pin.sourcePixels);
  // Other exact/held/protected original boxes are independent blockers.
  // The sole current composited claim remains excluded only from this
  // exact subframe; bulk source-reading paint guards otherwise stay intact.
  const foreign=[...bulkImageClaimsAt(edition,page,c.rotation).filter(x=>x!==c).map(x=>x.sourceReadingBox),...[...publicGraphicHeldRegions,...publicImageProtectedContexts].filter(([e,p])=>e===edition&&p===page).map(([, ,b])=>b)];
  const legacy=exactPublicTechnicalImageClaim(edition,page,c.rotation);if(legacy?.regionPixels)foreign.push(legacy.sourceReadingBox);
  if(foreign.some(b=>overlap(b,frame)))return null;
  let valid=true;const live=()=>{try{
   return valid=valid&&current()===true&&section.lines===lines&&section.result===result&&section.unresolved===flags&&section.labelBoxes===labels&&section.publicImageSourceReadings===markers&&section.publicImageOcrObservations===observations&&!section.imageAnchor&&stamp()===snapshot&&operatorList.argsArray[c.operatorIndex]===originalArgs&&operatorList.fnArray[c.operatorIndex]===originalOp&&verified().includes(owned);
  }catch{return valid=false;}};
  const fragment=Object.freeze({ordinal:owned.i,fragmentIndex:0,source:pin.source,target:pin.target,box,frame,figure:Object.freeze(owner.anchor.slice()),words:Object.freeze(pin.wordPixels.map(project)),neighbors:Object.freeze([...pin.protectedPixels.map(project),...foreign.map(b=>Object.freeze(b.slice()))]),paperWordFit:true});
  if(!live())return null;exactFragmentRows.set(fragment,live);compositedFragments.set(fragment,{c,live});
  return Object.freeze({rows:Object.freeze([fragment]),current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function readCurrentCompositedGraphicFragment(fragment,edition,page,rotation){
 const v=compositedFragments.get(fragment);return v?.c.edition===edition&&v.c.page===page&&v.c.rotation===rotation&&v.live()?v.c:null;
}
// A real browser JPEG ImageBitmap can differ by one channel from the pinned
// software-decoded original RGB. Never accept approximate bytes: only a
// current independent original decoder may recover the exact pinned asset.
function readFragmentImagePixels(claim,image,createCanvas){
 try{
  if(!image||image.width!==claim.width||image.height!==claim.height)return null;
  const n=claim.width*claim.height;let pixels;
  if(image.data?.length===n*4)pixels=new Uint8Array(image.data);
  else if(image.data?.length===n*3){pixels=new Uint8Array(n*4);for(let i=0;i<n;i++){pixels.set(image.data.subarray(i*3,i*3+3),i*4);pixels[i*4+3]=255;}}
  else if(image.bitmap&&typeof createCanvas==='function'){
   const canvas=createCanvas(claim.width,claim.height);try{const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image.bitmap,0,0);pixels=new Uint8Array(ctx.getImageData(0,0,claim.width,claim.height).data);}finally{canvas.width=canvas.height=0;}
  }else return null;
  return pixels;
 }catch{return null;}
}
function currentFragmentGroups(claim,section){
 if(!claim||!Array.isArray(claim.groups)||section?.labelBoxes?.length||section?.imageAnchor||section?.publicImageSourceReadings?.length)return [];
 const pageGroups=catalogue.filter(c=>c.edition===claim.edition&&c.page===claim.page).flatMap(c=>c.groups),positionByPair=new Map(),sourcePairs=new Map();
 for(const [i,source] of (section.lines??[]).entries()){if(section.unresolved?.[i]!==false)continue;const k=shaText(source)+':'+shaText(section.result?.[i]),positions=positionByPair.get(k)??[];positions.push(i);positionByPair.set(k,positions);}
 for(const q of pageGroups){const key=q.sourceSHA+':'+q.targetSHA;sourcePairs.set(key,(sourcePairs.get(key)??0)+1);}
 return claim.groups.flatMap(g=>{
  // A fresh exact source reading may precede other OCR rows. Rebind only
  // a unique exact source/target identity within the same original page.
  // An ambiguous duplicate never obtains a different physical owner.
  const key=g.sourceSHA+':'+g.targetSHA,positions=positionByPair.get(key)??[],unique=sourcePairs.get(key)===1;
  if(unique&&positions.length!==1)return [];
  if(!unique&&positions.length!==1)return validateExactGraphicFragmentGroup(g,section,claim.width,claim.height)?[g]:[];
  const i=positions[0];if(!unique&&i!==g.ordinal)return [];
  const selected=i===g.ordinal?g:Object.freeze({...g,canonicalOrdinal:g.ordinal,ordinal:i});
  return validateExactGraphicFragmentGroup(selected,section,claim.width,claim.height)?[selected]:[];
 });
}
// This is exact installed original-source evidence, not OCR confidence.
// The edition/size/page roster and current native owner must all agree;
// actual paint repeats the independent raw-pixel/mask proof later.
export function prepareCurrentExactGraphicFragmentIntake({doc,page,bytes,section,labels,current,overridden=()=>false}={}){
 try{
  if(!hasExactGraphicFragmentPage(doc?.fileDigest,page)||current?.()!==true||!Array.isArray(labels)||!verifiedCanonicalPublicSourceOrigin(doc.fileDigest,bytes,doc.sections?.length))return null;
  const native=doc.sections[page-1],named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page),edition=doc.fileDigest;
  if(native?.p!==page||!Array.isArray(named)||!Array.isArray(raster))return null;
  const choices=catalogue.filter(c=>c.edition===edition&&c.page===page&&c.rotation===native.view?.rotation);
  if(!choices.length||choices.some((c,i)=>choices.slice(0,i).some(q=>overlap(q.anchor,c.anchor))))return null;
  const sameRect=(a,b)=>Array.isArray(a)&&a.length===4&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<1e-6);
  const validBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
  const merge=boxes=>[Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),Math.max(...boxes.map(b=>b[2])),Math.max(...boxes.map(b=>b[3]))];
  const candidates=[],groups=choices.flatMap(c=>c.groups),rows=new Map();
  for(const c of choices){
   if(named.filter(n=>sameUprightRasterPlacement(n,c)).length!==1||raster.filter(a=>sameRect(a,c.anchor)).length!==1)continue;
   const [l,b,r,t]=c.anchor,dx=(r-l)/c.width,dy=(t-b)/c.height,project=([x,y,X,Y])=>[l+x*dx,t-Y*dy,l+X*dx,t-y*dy];
   for(const g of c.groups){
    const reading=validateExactGraphicFragmentGroup(g,section,c.width,c.height);
    if(!reading||overridden(reading.source)||groups.filter(x=>x.sourceSHA===g.sourceSHA&&x.targetSHA===g.targetSHA).length!==1)continue;
    const boxes=g.fragments.map(f=>project(f.sourcePixels)),box=merge(boxes),frames=g.fragments.map(f=>project(f.framePixels));
    const label=Object.freeze({kind:'label',text:reading.source,box:Object.freeze(box),figure:Object.freeze(c.anchor.slice())});
    candidates.push({label,reading,c,g,boxes,frames,scope:g.sourceScopePixels?project(g.sourceScopePixels):null,dx,dy});rows.set(label,reading);
   }
  }
  if(!candidates.length)return null;
  const original=labels.slice(),labelStamp=JSON.stringify(original.map(x=>[x.text,x.box,x.figure,x.kind,x.readingOnly])),sourceRefs=[section.lines,section.result,section.unresolved],sourceValues=sourceRefs.map(x=>x.slice());let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===native&&doc.namedRasterOwnersAt(page)===named&&doc.rasterAt(page)===raster&&labels.length===original.length&&original.every((x,i)=>labels[i]===x)&&JSON.stringify(original.map(x=>[x.text,x.box,x.figure,x.kind,x.readingOnly]))===labelStamp&&section.lines===sourceRefs[0]&&section.result===sourceRefs[1]&&section.unresolved===sourceRefs[2]&&sourceRefs.every((x,i)=>equal(x,sourceValues[i]))&&[...new Set(candidates.map(q=>q.c))].every(c=>named.filter(n=>sameUprightRasterPlacement(n,c)).length===1&&raster.filter(a=>sameRect(a,c.anchor)).length===1)&&candidates.every(({reading})=>!overridden(reading.source));}catch{return valid=false;}};
  const selected=[],consumed=new Set();
  for(const x of original){
   if(x?.kind!=='label'||!validBox(x.box)||overridden(x.text)){selected.push(x);continue;}
   const candidatesAtSource=candidates.filter(q=>sameRect(x.figure,q.c.anchor));
   const hits=candidatesAtSource.filter(q=>{
    // Independently reviewed complete source scope includes unchanged
    // printed prefixes/suffixes and literal toolbar cells. An OCR error
    // wholly inside that exact original row is not a second obligation.
    // The fallback scope is only an individual independently bound
    // translated source frame, never a guessed whole row or its gaps.
    const pad=b=>[b[0]-q.dx,b[1]-q.dy,b[2]+q.dx,b[3]+q.dy];
    return q.scope?contains(pad(q.scope),x.box):q.frames.some(b=>contains(pad(b),x.box))||x.text===q.reading.source&&contains(pad(merge(q.frames)),x.box)&&q.boxes.every(b=>contains(pad(x.box),b));
   });
   if(hits.length===1){
    const q=hits[0];
    // A crop straddling a different translated original source frame
    // cannot be erased merely because its OCR spelling matches.
    const [l,b,r,t]=q.c.anchor,project=([x,y,X,Y])=>[l+x*q.dx,t-Y*q.dy,l+X*q.dx,t-y*q.dy];
    if(!q.c.groups.some(g=>g!==q.g&&g.fragments.some(f=>overlap(project(f.sourcePixels),x.box)))){
     consumed.add(x);continue;
    }
   }
   // No whole/cell ownership proved. Preserve the unchanged independent
   // OCR observation and its ordinary source/recognition path.
   selected.push(x);
  }
  const output=Object.freeze([...candidates.map(q=>q.label),...selected]);
  return live()?Object.freeze({labels:output,current:live,reading:x=>live()?rows.get(x)??null:null,consumed:x=>live()&&consumed.has(x)}):null;
 }catch{return null;}
}
// A fresh, exactly transcribed source may use its independently reviewed
// current fragment reading instead of a new model guess. Geometry binds
// the current OCR owner to the same original pinned graphic. One source
// pixel of rounding is permitted, not approximate source spelling.
export function readExactCurrentGraphicSourceDraft({doc,page,section,label,current}={}){
 try{
  if(typeof current!=='function'||!current()||typeof label?.text!=='string'||!Array.isArray(label.box)||label.box.length!==4||!Array.isArray(label.figure)||label.figure.length!==4)return null;
  const native=doc.sections?.[page-1],named=doc.namedRasterOwnersAt?.(page),raster=doc.rasterAt?.(page);
  if(native?.p!==page||!Array.isArray(named)||!Array.isArray(raster)||!label.box.every(Number.isFinite)||label.box[0]>=label.box[2]||label.box[1]>=label.box[3])return null;
  const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Math.abs(v-b[i])<1e-6);
  const matches=[];
  for(const c of catalogue.filter(c=>c.edition===doc.fileDigest&&c.page===page&&c.rotation===native.view?.rotation&&same(c.anchor,label.figure))){
   if(named.filter(n=>sameUprightRasterPlacement(n,c)).length!==1||raster.filter(a=>same(a,c.anchor)).length!==1)continue;
   const [l,b,r,t]=c.anchor,dx=(r-l)/c.width,dy=(t-b)/c.height,expanded=[label.box[0]-dx,label.box[1]-dy,label.box[2]+dx,label.box[3]+dy];
   for(const g of currentFragmentGroups(c,section)){
    const reading=validateExactGraphicFragmentGroup(g,section,c.width,c.height);
    if(reading?.source!==label.text||!g.fragments.every(f=>{const [x,y,X,Y]=f.sourcePixels;return contains(expanded,[l+x*dx,t-Y*dy,l+X*dx,t-y*dy]);}))continue;
    matches.push({reading,c,g});
   }
  }
  if(matches.length!==1||!current()||doc.sections[page-1]!==native||doc.namedRasterOwnersAt(page)!==named||doc.rasterAt(page)!==raster)return null;
  const {reading}=matches[0];
  return Object.freeze({source:reading.source,translation:reading.target,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
 }catch{return null;}
}
function exactFragmentReadingCurrent(claim,section){return currentFragmentGroups(claim,section).length>0;}
export function hasCurrentExactGraphicFragmentReading(edition,page,section){
 return hasExactGraphicFragmentPage(edition,page)&&catalogue.some(c=>c.edition===edition&&c.page===page&&exactFragmentReadingCurrent(c,section));
}
// Current ordinary visual evidence only: an independently reviewed whole
// screenshot source may contain several independently painted fragments and
// untouched printed literals. The actual fragment records carry exact
// source owner geometry, unique occurrence, and protected local mask result.
// No synthetic full-row stamp or native/Save authority is created.
export function ordinaryExactGraphicFragmentCoverage({edition,page,rotation=0,section,layout}={}){
 const result=new Map(),seen=new Set();try{if(!Array.isArray(layout)||!hasExactGraphicFragmentPage(edition,page))return result;
  const sameRect=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Number.isFinite(v)&&Number.isFinite(b[i])&&Math.abs(v-b[i])<1e-6)&&a[0]<a[2]&&a[1]<a[3];
  for(const c of catalogue.filter(c=>c.edition===edition&&c.page===page&&c.rotation===rotation&&exactFragmentReadingCurrent(c,section))){
   const [x0,y0,x1,y1]=c.anchor,project=([l,t,r,b])=>[x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)];
   for(const g of currentFragmentGroups(c,section)){if(seen.has(g.ordinal)){result.delete(g.ordinal);continue;}seen.add(g.ordinal);const current=validateExactGraphicFragmentGroup(g,section,c.width,c.height);if(!current)continue;const actual=layout.filter(r=>r?.page===page&&r.sourceFragmentOnly===true&&r.sourceRowOrdinal===g.ordinal);
    const placed=actual.length===g.fragments.length&&g.fragments.every((f,index)=>{const hits=actual.filter(r=>r.fragmentIndex===index);if(hits.length!==1)return false;const r=hits[0];return r.state==='ocr-image-text-replaced'&&r.source===f.source&&r.translation===f.target&&r.tightMask===true&&r.previewDraft===true&&(f.controlRole===undefined||r.sourceControlRole===f.controlRole)&&Number.isSafeInteger(r.sourceMaskPixels)&&r.sourceMaskPixels>0&&r.semanticApproved===false&&r.saveVerified===false&&sameRect(r.sourceBox,project(f.sourcePixels))&&sameRect(r.anchor,c.anchor)&&sameRect(r.box,r.box)&&r.box.every((v,i)=>i<2?v>=c.anchor[i]-1e-6:v<=c.anchor[i]+1e-6);});
    result.set(g.ordinal,Object.freeze({...current,placed,anchor:c.anchor}));
   }
  }return result;
 }catch{return new Map();}
}
export async function decodeExactGraphicFragmentAsset(args={}){return decodeFragmentAsset(args,false);}
async function decodeFragmentAsset({claim,section,image,current,createCanvas,canonical}={},partial=false){
 try{
  const groups=currentFragmentGroups(claim,section);
  if(typeof current!=='function'||!current()||!groups.length||(!partial&&groups.length!==claim.groups.length)||(partial&&!catalogue.includes(claim)))return null;
  let pixels=readFragmentImagePixels(claim,image,createCanvas);if(!pixels||!current())return null;
  const raw=await hash(pixels);if(!current())return null;
  if(raw!==claim.rawImageSHA){
   // The only fallback is for native bitmap JPEG decoding. Wrong software
   // bytes, geometry, reading, source custody or crop pins remain held.
   if(!image.bitmap||typeof canonical!=='function')return null;
   const decoded=await canonical();if(!current()||!decoded||decoded.bitmap||!decoded.data)return null;
   pixels=readFragmentImagePixels(claim,decoded,undefined);
  }
  return pixels&&current()&&await validateSourceAsset(claim,section,pixels,groups)&&current()?pixels:null;
 }catch{return null;}
}
function uniqueFragmentOwner(list,OPS,claim){
 const positions=namedUprightRasterPlacements(list,OPS),hits=positions.filter(p=>sameUprightRasterPlacement(p,claim));
 return hits.length===1&&positions.filter(p=>equal(p.anchor,hits[0].anchor)).length===1?hits[0]:null;
}
// The page may contain several independently observed embedded source
// graphics. Validate each actual owner and its private current asset in
// isolation, then publish one ordered, disjoint set. A held asset never
// grants its own rows, and duplicate/overlapping claims remain refused.
export async function prepareExactGraphicFragmentLease({edition,page,originalPage,operatorList,OPS,artwork,section,current,createCanvas,readCanonicalSource,onStage}={}){
 const note=stage=>{try{onStage?.(stage);}catch{}};
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||typeof current!=='function'||current()!==true||section?.labelBoxes?.length||section?.imageAnchor||section?.publicImageSourceReadings?.length)return null;
  const choices=catalogue.filter(c=>c.edition===edition&&c.page===page&&c.rotation===originalPage?.rotate);
  if(!choices.length||originalPage.pageNumber!==page||new Set(choices.map(c=>c.operatorIndex)).size!==choices.length)return null;
  // The same reading ordinal may not borrow two separate physical owners.
  // Do not permit an ambiguous shared image rectangle either.
  const ordinals=choices.flatMap(c=>c.groups.map(g=>g.ordinal));
  if(new Set(ordinals).size!==ordinals.length||choices.some((c,i)=>choices.slice(0,i).some(q=>overlap(q.anchor,c.anchor))))return null;
  const lines=section.lines,result=section.result,unresolved=section.unresolved,labelBoxes=section.labelBoxes,markers=section.publicImageSourceReadings;
  const lineValues=lines?.slice(),targetValues=result?.slice(),flagValues=unresolved?.slice();
  const refs=choices.map(c=>[c.operatorIndex,operatorList.argsArray[c.operatorIndex],operatorList.fnArray[c.operatorIndex]]);
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&section.lines===lines&&section.result===result&&section.unresolved===unresolved&&section.labelBoxes===labelBoxes&&!section.imageAnchor&&section.publicImageSourceReadings===markers&&equal(lines,lineValues)&&equal(result,targetValues)&&equal(unresolved,flagValues)&&refs.every(([i,arg,op])=>operatorList.argsArray[i]===arg&&operatorList.fnArray[i]===op);}catch{return valid=false;}};
  const rows=[],heldFrames=[];
  for(const c of choices){
   if(!live())return null;
   const groups=currentFragmentGroups(c,section);if(!groups.length){note('graphic-fragment-reading-held');continue;}
   const owner=uniqueFragmentOwner(operatorList,OPS,c);if(!owner){note('graphic-fragment-owner-held');continue;}
   const image=await artwork.read(owner.name.startsWith('g_')?originalPage.commonObjs:originalPage.objs,owner.name);
   if(!live())return null;
   if(!image){note('graphic-fragment-image-held');continue;}
   const pixels=await decodeFragmentAsset({claim:c,section,image,current:live,createCanvas,canonical:typeof readCanonicalSource==='function'?()=>{note('graphic-fragment-canonical-decode');return decodeCanonicalFragmentJpeg({source:readCanonicalSource(),edition,page,claim:c,current:live});}:undefined},true);
   if(!live())return null;
   if(!pixels){note('graphic-fragment-asset-held');continue;}note('graphic-fragment-asset-current');
   const [x0,y0,x1,y1]=owner.anchor,project=([l,t,r,b])=>Object.freeze([x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)]);
   heldFrames.push(...c.groups.filter(g=>!groups.some(q=>(q.canonicalOrdinal??q.ordinal)===g.ordinal)).flatMap(g=>g.fragments.map(f=>project(f.framePixels))));
   rows.push(...groups.flatMap(g=>g.fragments.map((f,index)=>({ordinal:g.ordinal,fragmentIndex:index,source:f.source,target:f.target,...(f.preserveOriginal===true?{preserveOriginal:true}:{}),...(f.controlRole?{controlRole:f.controlRole}:{}),box:project(f.sourcePixels),frame:project(f.framePixels),words:Object.freeze(f.wordPixels.map(project)),figure:Object.freeze(owner.anchor.slice())}))));
  }
  if(!rows.length||!live()||rows.some((r,i)=>rows.slice(0,i).some(q=>overlap(q.frame,r.frame))))return null;
  // Only current qualified fragments become drawable candidates. Retain the
  // entire other source owner rectangle as protected geometry, including
  // an independently held image; do not manufacture its reading/placement.
  const sealed=Object.freeze(rows.map(q=>Object.freeze({...q,neighbors:Object.freeze([...rows.filter(r=>r!==q).map(r=>r.frame),...heldFrames,...choices.filter(c=>!equal(c.anchor,q.figure)).map(c=>Object.freeze(c.anchor.slice()))]),paperWordFit:true})));
  if(!live())return null;for(const fragment of sealed)exactFragmentRows.set(fragment,live);
  return Object.freeze({rows:sealed,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
