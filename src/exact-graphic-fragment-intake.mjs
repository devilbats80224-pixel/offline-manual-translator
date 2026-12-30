// An installed source-only reading may contain several independently visible
// fragments and literal controls within one current reading row. Geometry and
// pixels are verified against the actual decoded original image, never fabricated
// OCR confidence or a durable native/Save claim.
import installed from './public-graphic-fragment-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as shaText} from './bounded-source-sha.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from './pdf-image-bounds.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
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
      source.slice(...f.sourceRange)!==f.source||target.slice(...f.targetRange)!==f.target||source.indexOf(f.source)!==f.sourceRange[0]||source.lastIndexOf(f.source)!==f.sourceRange[0]||target.indexOf(f.target)!==f.targetRange[0]||target.lastIndexOf(f.target)!==f.targetRange[0]||shaText(f.source)!==f.sourceSHA||shaText(f.target)!==f.targetSHA||
      f.source===f.target||! /\p{Script=Han}/u.test(f.target)||!printedNumericInvariant(f.source,f.target).exact||
      literal(source.slice(si,f.sourceRange[0]))!==literal(target.slice(ti,f.targetRange[0]))||
      !rect(f.framePixels,width,height)||!rect(f.sourcePixels,width,height)||!contains(f.framePixels,f.sourcePixels)||!Array.isArray(f.wordPixels)||!f.wordPixels.length||f.wordPixels.length>85||
      f.wordPixels.some((r,j)=>!rect(r,width,height)||!contains(f.sourcePixels,r)||f.wordPixels.slice(0,j).some(q=>overlap(q,r)))||
      frames.some(r=>overlap(r,f.framePixels)))return null;
   si=f.sourceRange[1];ti=f.targetRange[1];frames.push(f.framePixels);
  }
  return literal(source.slice(si))===literal(target.slice(ti))?{source,target}:null;
 }catch{return null;}
}
// Pure source asset validation does not mint a runtime lease.
export async function validateExactGraphicFragmentAsset(claim,section,pixels){
 try{
  const {width,height,groups}=claim??{},n=width*height;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||n>2_000_000||!(pixels instanceof Uint8Array||pixels instanceof Uint8ClampedArray)||pixels.length!==n*4||!digest(claim.rawImageSHA)||!Array.isArray(groups)||!groups.length||groups.length>24||claim.readingOnly!==true||claim.paintAuthority!==false||claim.saveAuthority!==false||claim.automaticStore!==false)return false;
  const data=new Uint8Array(pixels),snapshot=section.lines?.slice(),targets=section.result?.slice(),flags=section.unresolved?.slice();
  if(!snapshot||!targets||!flags||await hash(data)!==claim.rawImageSHA)return false;
  for(let i=3;i<data.length;i+=4)if(data[i]!==255)return false;
  const frames=[],seen=new Set();
  for(const g of groups){
   if(seen.has(g.ordinal)||!validateExactGraphicFragmentGroup(g,section,width,height))return false;seen.add(g.ordinal);
   for(const f of g.fragments){if(frames.some(r=>overlap(r,f.framePixels))||await hash(cut(data,width,f.framePixels))!==f.frameRGBAsha)return false;frames.push(f.framePixels);}
  }
  return equal(section.lines,snapshot)&&equal(section.result,targets)&&equal(section.unresolved,flags)&&pixels.every((v,i)=>v===data[i]);
 }catch{return false;}
}
// A pixel cell intersecting the already verified original crop is the
// physical unit of the mounted raster. Inward rounding can discard genuine
// antialiased source ink; floor/ceil select exactly the intersecting cells,
// no extra whole pixel. This is geometry only -- the source mask pair and
// protected target transaction still independently prove the actual pixels.
export function exactFragmentPixelCellFrame(frame,source,view){
 try{
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[2]>q[0]&&q[3]>q[1];
  if(!valid(frame)||!valid(source)||!contains(frame,source)||view?.rotation!==0||view.offsetX!==0||view.offsetY!==0||!(view.scale>0)||!Array.isArray(view.transform)||view.transform.length!==6||view.transform[0]!==view.scale||view.transform[1]!==0||view.transform[2]!==0||view.transform[3]!==-view.scale)return null;
  const project=q=>[...view.convertToViewportPoint(q[0],q[3]),...view.convertToViewportPoint(q[2],q[1])];
  const f=project(frame);if(!valid(f))return null;
  const pixel=f.map((v,i)=>i<2?Math.floor(v):Math.ceil(v));
  if(!pixel.every(Number.isSafeInteger)||!valid(pixel)||pixel.some((v,i)=>Math.abs(v-f[i])>=1))return null;
  const [l,t,r,b]=pixel,e=1e-7,rect=[...view.convertToPdfPoint(l+e,b-e),...view.convertToPdfPoint(r-e,t+e)];
  if(!valid(rect)||!contains(rect,source)||!equal(project(rect).map((v,i)=>i<2?Math.floor(v):Math.ceil(v)),pixel))return null;
  return Object.freeze({rect:Object.freeze(rect),pixel:Object.freeze(pixel)});
 }catch{return null;}
}
export function readExactGraphicFragmentHostFrame(fragment,frame,source,view){
 try{const live=exactFragmentRows.get(fragment);return live?.()===true&&fragment.frame===frame&&fragment.box===source?exactFragmentPixelCellFrame(frame,source,view):null;}catch{return null;}
}
export function hasExactGraphicFragmentPage(edition,page){return (typeof __LITE__==='undefined'||!__LITE__)&&catalogue.some(c=>c.edition===edition&&c.page===page);}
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
function exactFragmentReadingCurrent(claim,section){
 return !!claim&&Array.isArray(claim.groups)&&claim.groups.length>0&&!section?.labelBoxes?.length&&!section?.imageAnchor&&!section?.publicImageSourceReadings?.length&&claim.groups.every(g=>validateExactGraphicFragmentGroup(g,section,claim.width,claim.height));
}
export function hasCurrentExactGraphicFragmentReading(edition,page,section){
 return hasExactGraphicFragmentPage(edition,page)&&catalogue.some(c=>c.edition===edition&&c.page===page&&exactFragmentReadingCurrent(c,section));
}
export async function decodeExactGraphicFragmentAsset({claim,section,image,current,createCanvas,canonical}={}){
 try{
  if(typeof current!=='function'||!current()||!exactFragmentReadingCurrent(claim,section))return null;
  let pixels=readFragmentImagePixels(claim,image,createCanvas);if(!pixels||!current())return null;
  const raw=await hash(pixels);if(!current())return null;
  if(raw!==claim.rawImageSHA){
   // The only fallback is for native bitmap JPEG decoding. Wrong software
   // bytes, geometry, reading, source custody or crop pins remain held.
   if(!image.bitmap||typeof canonical!=='function')return null;
   const decoded=await canonical();if(!current()||!decoded||decoded.bitmap||!decoded.data)return null;
   pixels=readFragmentImagePixels(claim,decoded,undefined);
  }
  return pixels&&current()&&await validateExactGraphicFragmentAsset(claim,section,pixels)&&current()?pixels:null;
 }catch{return null;}
}
function uniqueFragmentOwner(list,OPS,claim){
 const positions=namedUprightRasterPlacements(list,OPS),hits=positions.filter(p=>sameUprightRasterPlacement(p,claim));
 return hits.length===1&&positions.filter(p=>equal(p.anchor,hits[0].anchor)).length===1?hits[0]:null;
}
async function readCanonicalFragmentImage({openCanonical,claim,displayOwner,OPS,artwork,current,page}){
 let task;try{
  if(typeof openCanonical!=='function'||!current())return null;
  task=openCanonical();if(!task?.promise||!current())return null;
  const doc=await task.promise;if(!current()||doc.numPages<page)return null;
  const original=await doc.getPage(page);if(!current()||original.pageNumber!==page||original.rotate!==claim.rotation)return null;
  const list=await original.getOperatorList({intent:'display'});if(!current())return null;
  const owner=uniqueFragmentOwner(list,OPS,claim);if(!owner||!sameUprightRasterPlacement(owner,displayOwner))return null;
  const image=await artwork.read(owner.name.startsWith('g_')?original.commonObjs:original.objs,owner.name);
  if(!current()||!image||image.bitmap||!image.data||image.width!==claim.width||image.height!==claim.height)return null;
  return {width:image.width,height:image.height,data:new Uint8Array(image.data)};
 }catch{return null;}finally{try{await task?.destroy();}catch{}}
}
export async function prepareExactGraphicFragmentLease({edition,page,originalPage,operatorList,OPS,artwork,section,current,createCanvas,openCanonical,onStage}={}){
 const note=stage=>{try{onStage?.(stage);}catch{}};
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||typeof current!=='function'||current()!==true||section?.labelBoxes?.length||section?.imageAnchor||section?.publicImageSourceReadings?.length)return null;
  const choices=catalogue.filter(c=>c.edition===edition&&c.page===page&&c.rotation===originalPage?.rotate);
  if(choices.length!==1||originalPage.pageNumber!==page)return null;const c=choices[0];
  if(!exactFragmentReadingCurrent(c,section)){note('graphic-fragment-reading-held');return null;}
  const owner=uniqueFragmentOwner(operatorList,OPS,c);if(!owner){note('graphic-fragment-owner-held');return null;}
  const lines=section.lines,result=section.result,unresolved=section.unresolved,labelBoxes=section.labelBoxes,markers=section.publicImageSourceReadings;
  const lineValues=lines?.slice(),targetValues=result?.slice(),flagValues=unresolved?.slice();
  const reference=operatorList.argsArray[c.operatorIndex],op=operatorList.fnArray[c.operatorIndex];
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&section.lines===lines&&section.result===result&&section.unresolved===unresolved&&section.labelBoxes===labelBoxes&&!section.imageAnchor&&section.publicImageSourceReadings===markers&&equal(lines,lineValues)&&equal(result,targetValues)&&equal(unresolved,flagValues)&&operatorList.argsArray[c.operatorIndex]===reference&&operatorList.fnArray[c.operatorIndex]===op;}catch{return valid=false;}};
  const image=await artwork.read(owner.name.startsWith('g_')?originalPage.commonObjs:originalPage.objs,owner.name);
  if(!image||!live()){note('graphic-fragment-image-held');return null;}
  const pixels=await decodeExactGraphicFragmentAsset({claim:c,section,image,current:live,createCanvas,canonical:typeof openCanonical==='function'?()=>{note('graphic-fragment-canonical-decode');return readCanonicalFragmentImage({openCanonical,claim:c,displayOwner:owner,OPS,artwork,current:live,page});}:undefined});
  if(!pixels||!live()){note('graphic-fragment-asset-held');return null;}note('graphic-fragment-asset-current');
  const [x0,y0,x1,y1]=owner.anchor,project=([l,t,r,b])=>Object.freeze([x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)]);
  const rows=c.groups.flatMap(g=>g.fragments.map((f,index)=>({ordinal:g.ordinal,fragmentIndex:index,source:f.source,target:f.target,box:project(f.sourcePixels),frame:project(f.framePixels),words:Object.freeze(f.wordPixels.map(project)),figure:Object.freeze(owner.anchor.slice())})));
  const sealed=Object.freeze(rows.map(q=>Object.freeze({...q,neighbors:Object.freeze(rows.filter(r=>r!==q).map(r=>r.frame)),paperWordFit:true})));
  if(!live())return null;for(const fragment of sealed)exactFragmentRows.set(fragment,live);
  return Object.freeze({rows:sealed,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
