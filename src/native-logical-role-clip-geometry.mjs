// Source-geometry diagnostic only, not a placement mask or omission grant.
// PDF.js folds the painting operator into constructPath. An exact full-page
// clip followed by endPath changes clipping state but does not paint ink.
// Keep the actual operator list untouched; omit only that provably nonpainted
// rectangle from a *separate* geometry census. All render/Save gates retain
// their original source and protected comparisons.
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const identity=[1,0,0,1,0,0];
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
const typed=a=>a instanceof Float32Array&&Object.getPrototypeOf(a)===Float32Array.prototype&&!['buffer','length','byteLength','byteOffset','constructor','slice'].some(k=>Object.hasOwn(a,k))&&a.buffer instanceof ArrayBuffer&&a.buffer.resizable!==true;
const compose=([a,b,c,d,e,f],[g,h,j,k,x,y])=>[a*g+c*h,b*g+d*h,a*j+c*k,b*j+d*k,a*x+c*y+e,b*x+d*y+f];
function exactRectangle(args,view,OPS){
 if(!dense(args)||args.length!==3||args[0]!==OPS.endPath||!dense(args[1])||args[1].length!==1||!typed(args[1][0])||args[1][0].length!==13||
    !(typed(args[2])||dense(args[2]))||!same(Array.from(args[2]),view))return false;
 const a=Array.from(args[1][0]),[l,b,r,t]=view;if(a[0]!==0||a[3]!==1||a[6]!==1||a[9]!==1||a[12]!==4)return false;
 const corners=[[l,b],[r,b],[r,t],[l,t]],points=[[a[1],a[2]],[a[4],a[5]],[a[7],a[8]],[a[10],a[11]]];
 // Any winding or starting corner, but exactly the four page edges.
 return corners.some((_,start)=>[1,-1].some(dir=>points.every((p,i)=>same(p,corners[(start+dir*i+4)%4]))));
}
export function exactNonpaintingPageClips(list,view,OPS){
 try{
  if(!rect(view)||!dense(list?.fnArray)||!dense(list.argsArray)||list.fnArray.length!==list.argsArray.length||
    ![OPS.save,OPS.restore,OPS.clip,OPS.constructPath,OPS.endPath,OPS.transform].every(Number.isInteger))return null;
  let matrix=identity;const stack=[],candidates=[];
  for(const [i,op] of list.fnArray.entries()){
   const args=list.argsArray[i];
   if(op===OPS.save){stack.push({matrix,indices:[]});continue;}
   if(op===OPS.restore){const old=stack.pop();if(!old)return null;matrix=old.matrix;candidates.push(...old.indices);continue;}
   // A Form changes both CTM and clipping. Do not extend this direct-page
   // diagnostic into an unverified nested resource.
   if(op===OPS.paintFormXObjectBegin||op===OPS.paintFormXObjectEnd)return null;
   if(op===OPS.transform){if(!dense(args)||args.length!==6||!args.every(Number.isFinite))return null;matrix=compose(matrix,args);continue;}
   if(op===OPS.constructPath&&stack.length&&list.fnArray[i-2]===OPS.save&&list.fnArray[i-1]===OPS.clip&&same(matrix,identity)&&exactRectangle(args,view,OPS))stack.at(-1).indices.push(i);
  }
  return stack.length?null:Object.freeze(candidates.sort((a,b)=>a-b));
 }catch{return null;}
}
// Geometry only for the current exact independently extracted owner rows.
// Callers cannot use this result to remove an operator or paint pixels.
export function reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals,annotationCount}={}){
 try{
  if(section?.view?.rotation!==0||!dense(memberOrdinals)||!memberOrdinals.length||memberOrdinals.length>4||
    memberOrdinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i>0&&n!==memberOrdinals[i-1]+1))return null;
  const owners=nativeItemOwnershipForPage(section)?.rows,view=section.view.viewBox,selected=[],scopes=[];
  for(const n of memberOrdinals){const u=section.units[n],o=owners?.[n];if(!u||o?.role!=='native-extraction-source-items-only'||u.orig!==u.text||sha(u.orig)!==o.sourceSHA||o.indices.some(i=>selected.length&&i<=selected.at(-1))||u.boxes.some(b=>b.noOverlay!==false))return null;
   selected.push(...o.indices);scopes.push(...u.boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]));}
  if(!scopes.length||scopes.length>24||!scopes.every(q=>rect(q)&&q[0]>=view[0]&&q[1]>=view[1]&&q[2]<=view[2]&&q[3]<=view[3])||scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlap(q,r))))return null;
  const clips=exactNonpaintingPageClips(list,view,OPS);if(!clips)return null;
  const original=atomicSourceProtectedGeometry(raw,new Set(selected),list,view,OPS);
  // This shallow copy is only consumed by the protected-geometry census.
  // The original clip, its path and its graphics state remain untouched.
  const copy={fnArray:list.fnArray.slice(),argsArray:list.argsArray};for(const i of clips)copy.fnArray[i]=OPS.endPath;
  const protectedSource=atomicSourceProtectedGeometry(raw,new Set(selected),copy,view,OPS);
  const paint=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paint.push(r)}),inventory=sourceGraphicInventory(list,OPS,rasters,paint,annotationCount);
  if(!original||!protectedSource||inventory.annotation||inventory.annotationUnknown||inventory.unboundRaster)return null;
  const conflicts=scopes.flatMap((q,i)=>[...protectedSource,...rasters].some(b=>overlap(q,b))?[i]:[]);
  const oldConflicts=scopes.flatMap((q,i)=>[...original,...rasters].some(b=>overlap(q,b))?[i]:[]);
  return Object.freeze({scopes:Object.freeze(scopes.map(Object.freeze)),nonpaintingClips:clips,oldConflicts:Object.freeze(oldConflicts),conflicts:Object.freeze(conflicts),
   protectedSource:Object.freeze([...protectedSource,...rasters].map(q=>Object.freeze(q.slice()))),rasterCount:rasters.length,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',resourceClosure:'unknown'});
 }catch{return null;}
}
