// Same-session original vector baseline custody. A token is minted only
// after the existing actual full authored renderer completed; reuse never
// replaces independently checked clean or vector counterfactual frames.
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const owners=new WeakMap(),borrows=new WeakMap(),own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
const dense=a=>{if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!Number.isFinite(own(a,String(i))))return false;return true;};
const nums=(a,b)=>{if(!dense(a)||!dense(b)||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(own(a,String(i))!==own(b,String(i)))return false;return true;};
export function finishedNativeVectorRenderTask(task,page,canvas,viewport,filter,list){
 try{const r=task?._internalRenderTask;return !!r&&r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r._pageIndex===page.pageNumber-1&&r.commonObjs===page.commonObjs&&r.objs===page.objs&&r.params?.canvas===canvas&&r.params.viewport===viewport&&r.params.background==='white'&&r.params.transform===null&&r._operationsFilter===filter&&r.operatorList===list&&list?.lastChunk===true&&Array.isArray(list.fnArray)&&Array.isArray(list.argsArray)&&r.operatorListIdx===list.fnArray.length&&list.fnArray.length===list.argsArray.length;}catch{return false;}
}
// Capture prior to releasing the existing render Canvas, same task and
// exact source OPLIST (independent of actual completed display list).
export function captureNativeVectorRetainedBaseline({renderTask,page,canvas,viewport,sourceList,frame,raw}={}){
 try{
  const internal=renderTask?._internalRenderTask,display=internal?.operatorList,sourceSeal=adjacentOperatorSnapshot(sourceList)?.seal,displaySeal=adjacentOperatorSnapshot(display)?.seal;
  if(!sourceSeal||!displaySeal||!finishedNativeVectorRenderTask(renderTask,page,canvas,viewport,null,display)||!frame||frame.w!==canvas.width||frame.h!==canvas.height||!reviewedFixedBytes(raw,true)||!reviewedFixedBytes(frame.pixels,true)||raw.length!==frame.w*frame.h*4||!dense(viewport.transform)||!nums(frame.viewportTransform,viewport.transform))return null;
  const pixels=copyReviewedFixedBytes(frame.pixels,true),rawCopy=copyReviewedFixedBytes(raw,true);if(!equalReviewedFixedBytes(pixels,rawCopy))return null;
  const transform=viewport.transform.slice(),view=viewport.viewBox.slice(),w=frame.w,h=frame.h,p=frame.pixels,point=frame.point;
  let valid=true;const structural=()=>{try{return valid=valid&&renderTask._internalRenderTask===internal&&finishedNativeVectorRenderTask(renderTask,page,canvas,viewport,null,display)&&adjacentOperatorSnapshot(sourceList)?.seal===sourceSeal&&adjacentOperatorSnapshot(display)?.seal===displaySeal&&nums(viewport.transform,transform)&&nums(viewport.viewBox,view)&&frame.w===w&&frame.h===h&&frame.pixels===p&&frame.point===point&&nums(frame.viewportTransform,transform)&&reviewedFixedBytes(p,true)&&equalReviewedFixedBytes(new Uint8Array(p.buffer,p.byteOffset,p.byteLength),pixels);}catch{return valid=false;}};
  if(!structural())return null;const token=Object.freeze({});owners.set(token,{page,viewport,sourceList,normal:Object.freeze({pixels,list:display,seal:displaySeal}),frame,structural,bound:null,used:false});return token;
 }catch{return null;}
}
// The actual retained source reader alone supplies its private exact source
// fingerprint/current closure. A token cannot be rebound/replayed.
export function bindNativeVectorRetainedBaseline(token,{source,sourceSha,readback,pageNumber,scale,current,retainedCurrent,page,viewport}={}){
 const p=owners.get(token);if(!p||p.bound||p.used)return false;
 try{if(p.page!==page||p.viewport!==viewport||readback?.renders?.length!==1||readback.renders[0]!==p.frame||page.pageNumber!==pageNumber||viewport.scale!==scale||!reviewedFixedBytes(source)||typeof current!=='function'||typeof retainedCurrent!=='function'||!p.structural())return false;
  const bytes=copyReviewedFixedBytes(source);let valid=true;const fixed=()=>p.structural()&&equalReviewedFixedBytes(source,bytes)&&readback.renders.length===1&&readback.renders[0]===p.frame;
  const live=()=>{try{return valid=valid&&fixed()&&retainedCurrent()===true&&fixed();}catch{return valid=false;}};
  if(!live())return false;p.bound={source,sourceSha,readback,pageNumber,scale,current,live};return true;
 }catch{return false;}
}
export function consumeNativeVectorRetainedBaseline(token,{source,sourceSha,readback,pageNumber,scale,current,release}={}){
 const p=owners.get(token);if(!p||p.used)return null;p.used=true;owners.delete(token);
 try{const b=p.bound;if(!b||b.source!==source||b.sourceSha!==sourceSha||b.readback!==readback||b.pageNumber!==pageNumber||b.scale!==scale||b.current!==current||typeof release!=='function'||!b.live())return null;
 const lease=Object.freeze({});borrows.set(lease,{p,b,release});return lease;
 }catch{return null;}
}

// The vector verifier consumes an opaque one-use borrow, never a caller
// supplied page/display object or closure. Stale/foreign consumption releases
// only the owned retained reader and cannot be used again.
export function takeNativeVectorRetainedBaseline(lease,{source,sourceSha,readback,pageNumber,scale,current}={}){
 const q=borrows.get(lease);if(!q)return null;borrows.delete(lease);
 try{const {p,b}=q;if(b.source!==source||b.sourceSha!==sourceSha||b.readback!==readback||b.pageNumber!==pageNumber||b.scale!==scale||b.current!==current||!b.live()){q.release();return null;}
  let active=true;return Object.freeze({page:p.page,viewport:p.viewport,sourceList:p.sourceList,normal:p.normal,current:()=>active&&b.live(),release:()=>{if(active){active=false;q.release();}}});
 }catch{try{q.release();}catch{}return null;}
}
