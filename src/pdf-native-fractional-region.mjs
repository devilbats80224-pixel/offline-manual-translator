import {nativeWorkerFractionalWire} from './pdf-native-worker-boundary.mjs';
// Non-active raster transaction prototype. A trusted adapter must derive all
// inputs independently from sealed PDF content/ops at the ACTUAL fractional
// viewer transform. This comparison cannot authenticate caller-supplied ink
// on its own; no UI or export path imports it.
const receipts=new WeakMap();
// Seven input planes, one staged output, one source snapshot plus one
// bounded writeback image, and 8,192 compact dirty runs stay below 8MiB.
const maxPixels=200_000,maxRuns=8192;
// At smaller fractional viewports, group aligned rows into one readback
// call without increasing the existing two-buffer 4096×32×4 byte cap.
// Every original and target pixel still participates in all three scans.
const fractionalReadRows=width=>Math.min(128,Math.max(32,Math.floor(4096/width)*32));
const hash=s=>typeof s==='string'&&/^[\da-f]{64}$/u.test(s);
const ints=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isSafeInteger);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
function geometry(id){
 return id&&hash(id.sourceSha)&&hash(id.finalSha)&&id.sourceSha!==id.finalSha&&
  [id.page,id.width,id.height].every(n=>Number.isSafeInteger(n)&&n>0)&&id.page<=24&&
  id.width<=4096&&id.height<=4096&&id.width*id.height<=13_000_000&&
  Array.isArray(id.transform)&&id.transform.length===6&&id.transform.every(v=>Number.isFinite(v)&&Math.abs(v)<=16384)&&
  id.transform[0]>0&&id.transform[3]===-id.transform[0]&&id.transform[1]===0&&id.transform[2]===0;
}
const within=(l,r)=>r[0]>=l[0]&&r[1]>=l[1]&&r[2]<=l[2]&&r[3]<=l[3]&&r[0]<r[2]&&r[1]<r[3];
const white=(b,i)=>b[i]===255&&b[i+1]===255&&b[i+2]===255&&b[i+3]===255;
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
const std=(b,n)=>(b instanceof Uint8Array||b instanceof Uint8ClampedArray)&&b.byteLength===n&&
 !(typeof SharedArrayBuffer!=='undefined'&&b.buffer instanceof SharedArrayBuffer);

export function stageFractionalNativeRegion({identity,scope,patchRect,host,original,owned,omitted,retained,freshInk,reopened,signal}={}){
 if(signal?.aborted||!geometry(identity)||!ints(scope,4)||!ints(patchRect,4)||
    !within([0,0,identity.width,identity.height],scope)||!within(scope,patchRect))return null;
 const [left,top,right,bottom]=scope,w=right-left,h=bottom-top;
 const all=[host,original,owned,omitted,retained,freshInk,reopened];
 const size=w*h*4;
 if(w*h>maxPixels||all.some(x=>!std(x,size)))return null;
 // The source-omission and retained constructions must agree exactly.
 // The only allowed new strokes come from independently rendered, approved
 // ink on independently verified opaque paper. The reopened final crop is
 // only a cross-check, never the pixel source applied to the viewer.
 const out=new Uint8Array(size);
 const runs=[];let oldCount=0,newCount=0,pixels=0;
 for(let i=0;i<size;i+=4){
  if(signal?.aborted||all.some(x=>x[i+3]!==255)||!eq(host,original,i)||!eq(omitted,retained,i))return null;
  const old=white(owned,i)?null:owned;
  if(old?(!white(retained,i)||!eq(original,old,i)):!eq(original,retained,i))return null;
  if(old)oldCount++;
  const x=left+i/4%w,y=top+Math.floor(i/(4*w));
  const paper=x>=patchRect[0]&&x<patchRect[2]&&y>=patchRect[1]&&y<patchRect[3];
  if(paper?!white(retained,i):!white(freshInk,i))return null;
  const chosen=paper?freshInk:retained;
  if(paper&&!white(chosen,i))newCount++;
  if(!eq(reopened,chosen,i))return null;
  out.set(chosen.subarray(i,i+4),i);
  if(!eq(host,chosen,i)){
   pixels++;
   const lx=x-left,ly=y-top,last=runs.length-3;
   if(last>=0&&runs[last]===ly&&runs[last+1]+runs[last+2]===lx)runs[last+2]++;
   else{
    if(runs.length>=maxRuns*3)return null;
    runs.push(ly,lx,1);
   }
  }
 }
 if(!oldCount||!newCount||!pixels)return null;
 const result=Object.freeze({role:'fractional-native-region-only'});
 receipts.set(result,{sourceSha:identity.sourceSha,finalSha:identity.finalSha,page:identity.page,width:identity.width,height:identity.height,
  transform:identity.transform.slice(),scope:scope.slice(),x:left,y:top,w,h,rgba:out,host:new Uint8Array(host),runs:Uint32Array.from(runs),pixels});
 return result;
}

function boundFractionalRegion(receipt,view){
 const witness=receipts.get(receipt);
 if(!witness||!geometry(view)||!['sourceSha','finalSha','page','width','height'].every(k=>witness[k]===view[k])||
    !same(witness.transform,view.transform)||!same(witness.scope,view.scope))return null;
 return witness;
}
// No clone or transfer of the original witness. Unknown binding is not a
// disagreement and must never authorize a second proof.
export function fractionalRegionOriginalMatches(receipt,view,rgba){
 const r=boundFractionalRegion(receipt,view);
 if(!r||!std(rgba,r.host.length))return null;
 return rgba.every((value,i)=>value===r.host[i]);
}

export function fractionalRegionPixels(receipt,view){
 const witness=boundFractionalRegion(receipt,view);
 return witness?{x:witness.x,y:witness.y,width:witness.w,height:witness.h,rgba:witness.rgba.slice()}:null;
}

export function wireFractionalNativeRegion(receipt,view){
 const r=boundFractionalRegion(receipt,view);
 return r?{view:{...view,scope:view.scope.slice(),transform:view.transform.slice()},host:r.host.slice(),rgba:r.rgba.slice()}:null;
}

// Only the private client can brand this transport receipt. Recompute the
// dirty runs locally; do not let a Worker packet name arbitrary destinations.
export function importWorkerFractionalNativeRegion(workerReceipt){
 const wire=nativeWorkerFractionalWire(workerReceipt);
 if(!wire)return null;
 const {view,host,rgba}=wire,[x,y,right,bottom]=view.scope,w=right-x,h=bottom-y;
 const runs=[];let pixels=0;
 for(let i=0;i<rgba.length;i+=4){
  if(host[i+3]!==255||rgba[i+3]!==255)return null;
  if(eq(host,rgba,i))continue;
  const row=Math.floor(i/(4*w)),column=i/4%w,last=runs.length-3;
  pixels++;
  if(last>=0&&runs[last]===row&&runs[last+1]+runs[last+2]===column)runs[last+2]++;
  else{
   if(runs.length>=maxRuns*3)return null;
   runs.push(row,column,1);
  }
 }
 if(!pixels)return null;
 const token=Object.freeze({role:'source-bound-worker-fractional-region'});
 receipts.set(token,{...view,x,y,w,h,host,rgba,runs:Uint32Array.from(runs),pixels});
 return token;
}

// Only on an unexposed staging canvas. A failed or interrupted paint is
// discarded by the caller and never replaces the transport/display canvas.
export function paintFractionalNativeRegion({receipt,view,context,signal,shouldStop}={}){
 const witness=boundFractionalRegion(receipt,view);
 if(!witness||signal?.aborted||shouldStop?.()||context?.canvas?.width!==view.width||context.canvas.height!==view.height)return null;
 const {x,y,w,h,host,rgba,runs,pixels}=witness;
 try{
  const existing=context.getImageData(x,y,w,h).data;
  if(!std(existing,host.length)||!existing.every((v,i)=>host[i]===v)||signal?.aborted)return null;
  const ink=context.createImageData(w,h);ink.data.set(rgba);
  for(let i=0;i<runs.length;i+=3){
   if(signal?.aborted||shouldStop?.())return null;
   const [row,column,count]=runs.subarray(i,i+3);
   context.putImageData(ink,x,y,column,row,count,1);
  }
  return signal?.aborted||shouldStop?.()?null:{pixels,runs:runs.length/3};
 }catch{return null;}
}

// Establish authority from the rendered original (not context option
// reporting). Neither context can alias the other. Staging is private until
// exact signed interior and full source exterior have been read back.
export function copyAndPaintFractionalNativeRegion({receipt,view,source,target,signal,shouldStop}={}){
 const proof=boundFractionalRegion(receipt,view);
 if(!proof||!source?.canvas||!target?.canvas||source.canvas===target.canvas||source===target)return null;
 const {width,height}=proof;
 const valid=()=>!signal?.aborted&&!shouldStop?.()&&source.canvas.width===width&&source.canvas.height===height&&
  target.canvas.width===width&&target.canvas.height===height;
 if(!valid())return null;
 // At most two 4096×32×4-byte buffers (1MiB total). No full-frame
 // clone or additional Canvas is allocated.
 const rows=fractionalReadRows(width);
 try{
  for(let top=0;top<height;top+=rows){
   if(!valid())return null;
   const n=Math.min(rows,height-top),image=source.getImageData(0,top,width,n),before=image.data;
   if(!std(before,width*n*4))return null;
   for(let i=3;i<before.length;i+=4)if(before[i]!==255)return null;
   target.putImageData(image,0,top);
   const after=target.getImageData(0,top,width,n).data;
   if(!std(after,before.length)||!before.every((v,i)=>v===after[i]))return null;
  }
  const painted=paintFractionalNativeRegion({receipt,view,context:target,signal,shouldStop});
  if(!painted)return null;
  if(!verifyFractionalNativePresentation({receipt,view,source,target,signal,shouldStop}))return null;
  return valid()?painted:null;
 }catch{return null;}
}

// Read-only revalidation immediately before exposing a staged target. Keep
// the same exact interior, exterior, alpha and source ownership predicates.
export function verifyFractionalNativePresentation({receipt,view,source,target,signal,shouldStop}={}){
 const proof=boundFractionalRegion(receipt,view);
 if(!proof||!source?.canvas||!target?.canvas||source===target||source.canvas===target.canvas)return false;
 const {width,height,x,y,w,h,host,rgba}=proof,rows=fractionalReadRows(width);
 const valid=()=>!signal?.aborted&&!shouldStop?.()&&source.canvas.width===width&&source.canvas.height===height&&
  target.canvas.width===width&&target.canvas.height===height;
 try{
  for(let top=0;top<height;top+=rows){
   if(!valid())return false;
   const n=Math.min(rows,height-top),before=source.getImageData(0,top,width,n).data,
    after=target.getImageData(0,top,width,n).data;
   if(!std(before,width*n*4)||!std(after,before.length))return false;
   for(let row=0;row<n;row++){
    const yy=top+row,inRegion=yy>=y&&yy<y+h;
    for(let xx=0;xx<width;xx++){
     const i=(row*width+xx)*4;
     if(before[i+3]!==255)return false;
     if(inRegion&&xx>=x&&xx<x+w){
      const j=((yy-y)*w+xx-x)*4;
      if(host[j]!==before[i]||host[j+1]!==before[i+1]||host[j+2]!==before[i+2]||host[j+3]!==before[i+3])return false;
      if(rgba[j]!==after[i]||rgba[j+1]!==after[i+1]||rgba[j+2]!==after[i+2]||rgba[j+3]!==after[i+3])return false;
     }else if(!eq(before,after,i))return false;
    }
   }
  }
  return valid();
 }catch{return false;}
}
