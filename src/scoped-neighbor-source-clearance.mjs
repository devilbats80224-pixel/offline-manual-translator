// The scoped worker owns its changed pixels, not unchanged neighboring
// native ink. A transparent legacy neighboring tile must not reveal the
// selected original glyphs. Source ownership, clean backing and current
// original/host equality are independently required; the existing scoped
// post-paint witness remains mandatory.
import {resolveLocalNativeLineMembership} from './pdf-local-multiline-preview.mjs';
import {captureBoundedNativeLogicalOmissionTranscript} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows,matchOwnedMixedBaselineLineShows} from './native-recovered-line-matching.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const issued=new WeakSet();
export function captureScopedNeighborSourceOwner({doc,section,ordinal,unit,box,raw,page,list,OPS,view,annotations,current}={}){
 try{
  if(typeof current!=='function'||!current()||!Array.isArray(annotations)||unit?.boxes?.length!==1||unit.boxes[0]!==box||box.noOverlay||unit.orig!==unit.text||unit.orig!==box.text||!rect(view))return null;
  const member=resolveLocalNativeLineMembership({doc,section,ordinal,unit,raw});if(!member?.current()||member.lines.length!==1)return null;
  const ids=member.lines[0],trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS,{glyphGeometry:true});if(!trace||trace.modes.length)return null;
  let scope=[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88],matches=matchBoundedNativeLineShows(trace.out,scope,unit.orig,{microIdentity:true});
  if(matches?.length!==1){const proof=matchOwnedShiftedNativeLineShows(trace.out,scope,box,raw.items,ids)??matchOwnedMixedBaselineLineShows(trace.out,scope,box,raw.items,ids);if(!proof)return null;matches=proof.matches;scope=proof.scope;}
  if(matches?.length!==1)return null;
  const chosen=new Set(matches[0]),selected=matches[0].map(i=>trace.out[i]?.bounds);
  const geometry=atomicSourceProtectedGeometry(raw,new Set(ids),list,view,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),rasters=rasterBounds(list,OPS);
  if(!geometry||!Array.isArray(rasters))return null;
  const foreign=[...trace.out.filter((r,i)=>!chosen.has(i)&&typeof r.text==='string'&&r.text.trim()).map(x=>x.bounds),...geometry.map(x=>x.scope),...rasters,...annotations.map(x=>x.rect)];
  if(!selected.length||![...selected,...foreign].every(rect))return null;
  let valid=true;const source=unit.orig,target=unit.tr,live=()=>{try{return valid=valid&&current()===true&&member.current()&&section.units[ordinal]===unit&&unit.boxes[0]===box&&unit.orig===source&&unit.text===source&&unit.tr===target;}catch{return valid=false;}};
  if(!live())return null;
  const token=Object.freeze({selected:Object.freeze(selected.map(q=>Object.freeze(q.slice()))),foreign:Object.freeze(foreign.map(q=>Object.freeze(q.slice()))),current:live});issued.add(token);return token;
 }catch{return null;}
}
// Pure pixel projection. Only pixels in a transparent-margin region and
// in the selected SHOW footprint are considered, and a source-owned delta
// is not erasable if it touches any foreign footprint. A changed mounted
// pixel already belongs to the worker/new stamp and is never overwritten.
export function planScopedNeighborSourceClearance({before,mounted,width,height,margin,selected,foreign,footprint,backing,current=()=>true}={}){
 try{
  if(!current()||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||![before,mounted].every(a=>a instanceof Uint8ClampedArray&&a.length===width*height*4)||!Array.isArray(margin)||!Array.isArray(selected)||!selected.length||!Array.isArray(foreign)||![...margin,...selected,...foreign].every(rect)||typeof footprint!=='function'||typeof backing!=='function')return null;
  const result=mounted.slice();let changed=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const p=footprint(x,y);if(!rect(p))return null;
   if(!margin.some(q=>overlap(q,p))||!selected.some(q=>overlap(q,p)))continue;
   const k=(y*width+x)*4,a=before.subarray(k,k+4),b=mounted.subarray(k,k+4);
   if(!equal(a,b))continue;
   const clean=backing(p);
   if(!clean||clean.length!==4||clean[3]!==255)return null;
   if(equal(a,clean))continue;
   if(foreign.some(q=>overlap(q,p)))return null;
   result.set(clean,k);changed++;
  }
  return current()?{pixels:result,changed}:null;
 }catch{return null;}
}
// Current exact text-free source plane already exists at its proof scale;
// accept a display pixel only when its entire backing footprint has one
// identical opaque RGBA value. Never infer white or resample a mixed edge.
export function restoreScopedNeighborSourceClearance({owner,before,host,viewport,proof,margin,current}={}){
 try{
  if(!issued.has(owner)||!owner.current()||!current()||!before||!host||!proof?.clean?.context||!Array.isArray(margin)||!margin.length||!margin.every(rect)||before.width!==host.canvas.width||before.height!==host.canvas.height)return null;
  const project=q=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
  const m=margin.map(project),L=Math.max(0,Math.min(...m.map(r=>r[0]))),T=Math.max(0,Math.min(...m.map(r=>r[1]))),R=Math.min(before.width,Math.max(...m.map(r=>r[2]))),B=Math.min(before.height,Math.max(...m.map(r=>r[3]))),w=R-L,h=B-T;if(w<=0||h<=0)return null;
  const original=before.getContext('2d',{willReadFrequently:true}),src=original.getImageData(L,T,w,h),dst=host.getImageData(L,T,w,h),pv=proof.pv,ctx=proof.clean.context;
  const footprint=(x,y)=>{const a=viewport.convertToPdfPoint(L+x,T+y),b=viewport.convertToPdfPoint(L+x+1,T+y+1);return [a[0],b[1],b[0],a[1]];};
  const backing=q=>{const a=pv.convertToViewportPoint(q[0],q[3]),b=pv.convertToViewportPoint(q[2],q[1]),x=Math.floor(a[0]),y=Math.floor(a[1]),r=Math.ceil(b[0]),t=Math.ceil(b[1]);if(x<0||y<0||r>ctx.canvas.width||t>ctx.canvas.height||r<=x||t<=y)return null;const v=ctx.getImageData(x,y,r-x,t-y).data,z=v.slice(0,4);return v.every((n,i)=>n===z[i%4])?z:null;};
  const out=planScopedNeighborSourceClearance({before:src.data,mounted:dst.data,width:w,height:h,margin,selected:owner.selected,foreign:owner.foreign,footprint,backing,current:()=>owner.current()&&current()});
  if(!out||!owner.current()||!current()||!equal(src.data,original.getImageData(L,T,w,h).data)||!equal(dst.data,host.getImageData(L,T,w,h).data))return null;
  if(out.changed){dst.data.set(out.pixels);host.putImageData(dst,L,T);}
  return owner.current()&&current()?out.changed:null;
 }catch{return null;}
}
