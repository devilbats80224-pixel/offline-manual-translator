import {finishedNativeVectorRenderTask as finishedVectorRenderTask,takeNativeVectorRetainedBaseline} from './native-vector-retained-baseline.mjs';
export {finishedNativeVectorRenderTask as finishedVectorRenderTask} from './native-vector-retained-baseline.mjs';
// Source/optical control only. A genuine fill or stroke remains in the
// original PDF and in every final output. Counterfactual filters remove
// exactly one independently matched renderer operation in a temporary
// comparison frame; they never alter source/clean bytes or grant paint.
import {adjacentOperatorSnapshot,displayProtectedRect} from './rotated-native-frame.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const plans=new WeakMap(),probes=new WeakMap(),supports=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const paintNames=['fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke'];
const unsupportedPaintNames=[...paintNames,'shadingFill','paintSolidColorImageMask'];
const stateKeys=['save','restore','transform','setLineWidth','setLineCap','setLineJoin','setMiterLimit','setDash','setFillRGBColor','setStrokeRGBColor','setFillGray','setStrokeGray','setFillColor','setStrokeColor','setFillColorN','setStrokeColorN','setFillColorSpace','setStrokeColorSpace','setGState','clip','eoClip','constructPath','paintFormXObjectBegin','paintFormXObjectEnd'];
const opsKeys=[...new Set([...unsupportedPaintNames,...stateKeys])];
function captureOps(OPS){
 try{const values=Object.fromEntries(opsKeys.map(k=>{const d=Object.getOwnPropertyDescriptor(OPS,k);if(d&&!Object.hasOwn(d,'value')||!d&&k in OPS)throw Error('operator data');return [k,d?.value];}));
  if(!Number.isSafeInteger(values.constructPath)||!Number.isSafeInteger(values.fill)||!Number.isSafeInteger(values.stroke))return null;
  const snapshot=Object.freeze(values);return {snapshot,current:()=>opsKeys.every(k=>{const d=Object.getOwnPropertyDescriptor(OPS,k);return d?Object.hasOwn(d,'value')&&d.value===snapshot[k]:!(k in OPS)&&snapshot[k]===undefined;})};
 }catch{return null;}
}
const exactPath=(list,OPS,i)=>{
 if(list.fnArray[i]!==OPS.constructPath)return null;
 const args=list.argsArray[i],draw=paintNames.find(k=>Number.isSafeInteger(OPS[k])&&OPS[k]===args?.[0]);
 if(!draw)return null;
 const seal=adjacentOperatorSnapshot({fnArray:[list.fnArray[i]],argsArray:[args]})?.seal;
 return seal?{draw,seal}:null;
};
function vectorInventory(list,OPS,view){
 const unsupported=new Set(unsupportedPaintNames.map(k=>OPS[k]).filter(Number.isSafeInteger));if(list.fnArray.some(op=>unsupported.has(op)))return null;
 const geometry=atomicSourceProtectedGeometry({items:[]},new Set(),list,view,OPS,{fillGeometry:true,records:true});
 if(!Array.isArray(geometry))return null;
 const records=[];
 for(const r of geometry){
  if(r.kind!=='vector'||!valid(r.scope)||!Number.isSafeInteger(r.index)||r.index<0)return null;
  const path=exactPath(list,OPS,r.index);
  if(path)records.push({...path,index:r.index,scope:r.scope.slice()});
 }
 // Independently retain all real path, clipping, geometric and optical
 // state operations in the exact original order (no font alias identity).
 const stateSet=new Set(stateKeys.map(k=>OPS[k]).filter(Number.isSafeInteger)),state={fnArray:[],argsArray:[]};
 for(const [i,op] of list.fnArray.entries())if(stateSet.has(op)){state.fnArray.push(op);state.argsArray.push(list.argsArray[i]);}
 const seal=adjacentOperatorSnapshot(state)?.seal;
 return seal?{records,seal,geometry:geometry.map(r=>({index:r.index,scope:r.scope.slice()}))}:null;
}
// Source selection must be unique among the actual painter commands.
// Exact graphics-state sequence, source geometry and raw path signatures
// are independently re-read in the clean renderer. Ambiguity fails closed.
export function captureNativeVectorOpticalSelection({list,OPS,view,indices,current}={}){
 try{
  if(!OPS||!Number.isSafeInteger(OPS.constructPath)||!valid(view)||!dense(indices)||!indices.length||indices.length>4||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=indices[i-1])||typeof current!=='function')return null;
  const opState=captureOps(OPS),snap=adjacentOperatorSnapshot(list),copy=indices.slice(),viewCopy=view.slice();
  if(!snap||!opState)return null;const old=vectorInventory(snap.list,opState.snapshot,viewCopy);if(!old)return null;
  const chosen=copy.map(i=>old.records.find(r=>r.index===i));
  if(chosen.some(r=>!r||old.records.filter(q=>q.seal===r.seal).length!==1))return null;
  let live=true;const stable=()=>opState.current()&&dense(indices)&&same(indices,copy)&&same(view,viewCopy)&&adjacentOperatorSnapshot(list)?.seal===snap.seal;
  const structural=()=>{if(!live)return false;try{return live=stable();}catch{return live=false;}};
  const active=()=>{if(!live)return false;try{return live=structural()&&current()===true&&structural();}catch{return live=false;}};
  if(!active())return null;const token=Object.freeze({});plans.set(token,{OPS:opState.snapshot,list,sourceSeal:snap.seal,view:viewCopy,stateSeal:old.seal,chosen,allGeometry:old.geometry,active,structural});return token;
 }catch{return null;}
}
// A temporary operationsFilter may withhold ONE known paint operator in
// an independently opened source or numeric-clean comparison. Its exact
// selected geometry and complete graphic-state sequence must re-match.
// A false/duplicate callbacks cannot mint proof.
export function bindNativeVectorCounterfactual(plan,{list,view,ordinal,mode,current,onRefusal,requireSameList=false,sourceSelectionToken=null}={}){
 const held=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const p=plans.get(plan);if(!p||!p.structural()||!['original','clean'].includes(mode)||!Number.isSafeInteger(ordinal)||ordinal<0||ordinal>=p.chosen.length||!same(view,p.view)||typeof current!=='function')return held('path-entry-held');
  const sourceWitness=requireSameList?probes.get(sourceSelectionToken):null;
  const sourceFence=()=>!requireSameList||sourceWitness?.plan===plan&&sourceWitness.ordinal===ordinal&&sourceWitness.mode===mode&&sourceWitness.sourceOnly()&&sourceWitness.sourceStructural();
  if(!sourceFence())return held('path-entry-held');
  const snap=adjacentOperatorSnapshot(list),now=snap&&vectorInventory(snap.list,p.OPS,p.view);
  if(!now||now.seal!==p.stateSeal)return held('path-state-held');
  const selected=p.chosen[ordinal],matches=now.records.filter(r=>r.seal===selected.seal&&r.draw===selected.draw&&same(r.scope,selected.scope));
  if(matches.length!==1)return held('path-unique-held');const index=matches[0].index,viewCopy=view.slice();
  let live=true,omitted=0,renderList=null,bound=false,listMismatch=false;
  const stable=()=>same(view,viewCopy)&&adjacentOperatorSnapshot(list)?.seal===snap.seal&&p.structural()&&sourceFence();
  const sourceStructural=()=>{if(!live)return false;try{return live=stable();}catch{return live=false;}};
  const active=()=>{if(!live)return false;try{return live=stable()&&p.active()&&stable()&&current()===true&&stable();}catch{return live=false;}};
  if(!active())return held('path-current-held');
  const filter=(i,actual)=>{
   if(i!==index)return true;
   const exactActual=()=>actual&&(!requireSameList||actual===list)&&adjacentOperatorSnapshot(actual)?.seal===snap.seal;
   if(!live||omitted){live=false;return true;}
   if(!exactActual()){listMismatch=true;live=false;return true;}
   if(!active()){live=false;return true;}
   if(!exactActual()){listMismatch=true;live=false;return true;}
   renderList=actual;bound=true;omitted++;return false;
  };
  const structural=()=>{if(!live)return false;try{return live=bound&&omitted===1&&(!requireSameList||renderList===list)&&adjacentOperatorSnapshot(renderList)?.seal===snap.seal&&stable();}catch{return live=false;}};
  const seal=()=>{try{return live=active()&&structural();}catch{return live=false;}};
  const token=Object.freeze({filter,current:seal});probes.set(token,{plan,ordinal,mode,index,scope:selected.scope.slice(),seal,structural,invalidate:()=>{live=false;},list,listMismatch:()=>listMismatch,sourceStructural,sourceOnly:()=>!requireSameList&&!bound&&omitted===0});
  return token;
 }catch{return held('path-exception-held');}
}
function frameBytes(v,width,height){return reviewedFixedBytes(v)&&v.length===width*height*4;}
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
function retainedVectorCurrent({p,original,clean,originalBytes,cleanBytes,viewport,projection,viewportStamp,tokens,current}){
 let retained=true;
 const exact=()=>equalReviewedFixedBytes(original,originalBytes)&&equalReviewedFixedBytes(clean,cleanBytes)&&viewport.convertToViewportPoint===projection&&JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox])===viewportStamp&&p.structural()&&tokens.every(t=>probes.get(t)?.structural()===true);
 return ()=>{if(!retained)return false;try{return retained=exact()&&p.active()&&exact()&&tokens.every(t=>probes.get(t)?.seal()===true)&&exact()&&current()===true&&exact();}catch{return retained=false;}};
}
// Build the complete observed union from original and numeric-clean
// counterfactuals for each actual vector. Two overlapped painters are
// measured individually, not removed together where one could mask the
// other. Every counterfactual delta must remain inside its independently
// bound conservative footprint and actual protected cells must have
// identical original and clean content. All other source/target proof
// requirements remain the caller's mandatory gates.
export function proveNativeVectorOpticalSupport({plan,original,clean,originalProbes,cleanProbes,width,height,viewport,current,onRefusal}={}){
 const held=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const p=plans.get(plan);if(!p||!p.structural()||typeof current!=='function'||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1500000||!frameBytes(original,width,height)||!frameBytes(clean,width,height)||!dense(originalProbes)||!dense(cleanProbes)||originalProbes.length!==p.chosen.length||cleanProbes.length!==p.chosen.length||!viewport||typeof viewport.convertToViewportPoint!=='function'||Math.ceil(viewport.width)!==width||Math.ceil(viewport.height)!==height||!same(viewport.viewBox,p.view)||!Array.isArray(viewport.transform)||viewport.transform.length!==6||!viewport.transform.every(Number.isFinite)||!Number.isFinite(viewport.scale)||viewport.scale<=0)return held('support-custody-held');
  const all=[...originalProbes,...cleanProbes],refs=all.map(x=>[x?.token,x?.pixels]);
  if(refs.some(([t,b])=>!probes.has(t)||!frameBytes(b,width,height))||new Set(refs.map(x=>x[0])).size!==refs.length||new Set([original,clean,...refs.map(x=>x[1])]).size!==refs.length+2||new Set([original,clean,...refs.map(x=>x[1])].map(v=>v.buffer)).size!==refs.length+2)return held('support-custody-held');
  const originalBytes=copyReviewedFixedBytes(original),cleanBytes=copyReviewedFixedBytes(clean),snapshots=refs.map(x=>copyReviewedFixedBytes(x[1]));
  const exactProbes=()=>refs.every(([token],i)=>{const r=probes.get(token);return r?.plan===plan&&r.ordinal===i%p.chosen.length&&r.mode===(i<p.chosen.length?'original':'clean')&&r.structural();});
  if(!exactProbes())return held('support-custody-held');
  const projection=viewport.convertToViewportPoint,viewportStamp=JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox]);
  const rectangles=p.chosen.map(r=>displayProtectedRect(r.scope,viewport));if(rectangles.some(r=>!valid(r)))return held('support-custody-held');
  let validState=true;const structure=()=>equalReviewedFixedBytes(original,originalBytes)&&equalReviewedFixedBytes(clean,cleanBytes)&&dense(originalProbes)&&dense(cleanProbes)&&originalProbes.length===p.chosen.length&&cleanProbes.length===p.chosen.length&&all.length===refs.length&&[...originalProbes,...cleanProbes].every((x,i)=>x===all[i]&&x.token===refs[i][0]&&x.pixels===refs[i][1])&&refs.every((x,i)=>equalReviewedFixedBytes(x[1],snapshots[i]))&&viewport.convertToViewportPoint===projection&&JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox])===viewportStamp&&p.structural()&&exactProbes();
  const invalidate=()=>{validState=false;for(const [token] of refs)probes.get(token)?.invalidate();return false;};
  const live=()=>{if(!validState)return false;try{return validState=structure()&&p.active()&&structure()&&refs.every(([token],i)=>{const r=probes.get(token);return r.plan===plan&&r.ordinal===i%p.chosen.length&&r.mode===(i<p.chosen.length?'original':'clean')&&r.seal();})&&structure()&&current()===true&&structure()?true:invalidate();}catch{return invalidate();}};
  if(!live())return held('support-current-held');
  const mask=new Uint8Array(width*height),counts=[];
  for(let q=0;q<p.chosen.length;q++){
   const rect=rectangles[q];let diff=0;
   for(const [base,filtered] of [[originalBytes,snapshots[q]],[cleanBytes,snapshots[p.chosen.length+q]]]){
    for(let i=0;i<base.length;i+=4){
     if(base[i+3]!==255||filtered[i+3]!==255)return held('support-opacity-held');if(eq(base,filtered,i))continue;
     const x=i/4%width,y=Math.floor(i/4/width);
     if(x<rect[0]||x>=rect[2]||y<rect[1]||y>=rect[3])return held('support-exterior-held');
     mask[i/4]=1;diff++;
    }
   }counts.push(diff);
  }
  // Exact zero visible support is also measurable: it never means the
  // raw painter is removed, and the genuine filter receipt is still required.
  for(let j=0;j<mask.length;j++)if(mask[j]&&!eq(originalBytes,cleanBytes,j*4))return held('support-protected-delta-held');
  if(!live())return held('support-current-held');
  // Full counterfactual frame arrays are needed only during this proof.
  // Retain private source/clean witnesses and the exact support mask, not
  // every temporary comparison surface. The source/renderer plan remains
  // current through its sealed actual operator receipts.
  const tokens=refs.map(x=>x[0]),retainedLive=retainedVectorCurrent({p,original,clean,originalBytes,cleanBytes,viewport,projection,viewportStamp,tokens,current});
  // Only a rectangle whose every original coincident vector geometry is
  // independently selected can later replace a previous *coarse* vector
  // box. Unknown/unselected geometry, even identical bounds, stays hard.
  const allRectangles=p.allGeometry.map(r=>({index:r.index,box:displayProtectedRect(r.scope,viewport)}));
  const covered=allRectangles.every(r=>valid(r.box))?rectangles.filter(box=>{const coincident=allRectangles.filter(r=>same(r.box,box));return coincident.length>0&&coincident.every(r=>p.chosen.some(c=>c.index===r.index));}):[];
  const token=Object.freeze({});supports.set(token,{live:retainedLive,originalBytes,cleanBytes,mask,width,height,counts:Object.freeze(counts),covered:Object.freeze(covered.map(q=>Object.freeze(q.slice()))),viewportStamp});return token;
 }catch{return held('support-exception-held');}
}
// Private support can identify exact caller box references, never arbitrary
// geometry or foreign source. This is a candidate exclusion proof only;
// actual retained target pixels are still independently verified.
export function nativeProtectedVectorHostCoveredBoxes(token,{original,viewport,boxes,current}={}){
 const r=supports.get(token);
 try{
  if(!r||r.targetHeld||!frameBytes(original,r.width,r.height)||typeof current!=='function'||!dense(boxes)||boxes.length>2048||!boxes.every(q=>dense(q)&&valid(q)))return null;
  const refs=boxes.slice(),values=refs.map(q=>q.slice()),keys=['width','height','scale','rotation'],dimensions=keys.map(k=>own(viewport,k)),transform=own(viewport,'transform'),view=own(viewport,'viewBox');
  if(!dimensions.every(Number.isFinite)||!dense(transform)||transform.length!==6||!transform.every(Number.isFinite)||!dense(view)||!valid(view))return null;
  const t=transform.slice(),v=view.slice(),stamp=JSON.stringify([...dimensions,t,v]);
  const fixed=()=>dense(boxes)&&boxes.length===refs.length&&refs.every((q,i)=>own(boxes,String(i))===q&&dense(q)&&same(q,values[i]))&&keys.every((k,i)=>own(viewport,k)===dimensions[i])&&own(viewport,'transform')===transform&&own(viewport,'viewBox')===view&&dense(transform)&&dense(view)&&same(transform,t)&&same(view,v)&&stamp===r.viewportStamp&&equalReviewedFixedBytes(original,r.originalBytes);
  if(!fixed()||!r.live()||!fixed()||current()!==true||!fixed()||!r.live()||!fixed())return null;
  return Object.freeze(refs.filter((_,i)=>r.covered.some(q=>same(q,values[i]))));
 }catch{return null;}
}
// Hypothetical next frame only. A rejected proposal is not an observed
// change to a prior committed frame; do not poison its still-current mask.
export function nativeProtectedVectorProposedHostRetains(token,{target,current}={}){
 const r=supports.get(token);
 try{
  if(!r||r.targetHeld||!frameBytes(target,r.width,r.height)||typeof current!=='function')return false;
  const candidate=copyReviewedFixedBytes(target);
  if(!r.live()||!equalReviewedFixedBytes(target,candidate)||current()!==true||!equalReviewedFixedBytes(target,candidate)||!r.live()||!equalReviewedFixedBytes(target,candidate))return false;
  for(let j=0;j<r.mask.length;j++)if(r.mask[j]&&!eq(r.cleanBytes,candidate,j*4))return false;
  return equalReviewedFixedBytes(target,candidate);
 }catch{return false;}
}
export function nativeProtectedVectorTargetCurrent(token,{target,current}={}){
 const r=supports.get(token);
 try{
  if(!r||r.targetHeld||!frameBytes(target,r.width,r.height)||typeof current!=='function')return false;
  const candidate=copyReviewedFixedBytes(target);
  if(!r.live()||current()!==true||!r.live()||!equalReviewedFixedBytes(target,candidate)){r.targetHeld=true;return false;}
  for(let j=0;j<r.mask.length;j++)if(r.mask[j]&&!eq(r.cleanBytes,candidate,j*4)){r.targetHeld=true;return false;}
  return equalReviewedFixedBytes(target,candidate);
 }catch{return false;}
}
// Only the actual completed normal display task can supply the display
// operator list for the independently reopened page. PDF.js OPLIST and
// display lists can differ; do not infer display indices from an OPLIST.
// The caller still separately verifies the OPLIST graphic state/path and
// exact full normal readback before a single temporary filter is bound.
export async function prepareNativeVectorRenderedSupport({plan,source,cleanPdf,sourceSha,cleanSha,pageNumber,expectedOriginal,expectedClean,open,createCanvas,scale,current,signal,onRefusal,borrowOriginal,borrowSourceCurrent=current}={}){
 let task,borrowed=null,firstRefusal=null,phase='entry-held';const held=reason=>{firstRefusal??=reason;return null;};
 try{
  const p=plans.get(plan),hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  if(!p||!p.structural()||![source,cleanPdf].every(v=>reviewedFixedBytes(v)&&v.length>13&&v.length<=8*1024*1024)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Number.isFinite(scale)||scale<=0||scale>1.8||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function')return held('entry-held');
  const sourceBytes=copyReviewedFixedBytes(source),cleanBytes=copyReviewedFixedBytes(cleanPdf),a=expectedOriginal?.renders?.[0],b=expectedClean?.renders?.[0];
  if(!a||!b||expectedOriginal.renders.length!==1||expectedClean.renders.length!==1||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w>1200||a.h>1200||a.w!==b.w||a.h!==b.h||!same(a.viewportTransform,b.viewportTransform)||!same(expectedOriginal.view,expectedClean.view)||!same(expectedOriginal.view,p.view)||!reviewedFixedBytes(a.pixels,true)||!reviewedFixedBytes(b.pixels,true))return held('frame-held');
  phase='hash-current-held';
  const aRenders=expectedOriginal.renders,bRenders=expectedClean.renders,aPixels=a.pixels,bPixels=b.pixels;
  const original=copyReviewedFixedBytes(aPixels,true),clean=copyReviewedFixedBytes(bPixels,true),width=a.w,height=a.h,stamp=JSON.stringify([expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,a.viewportTransform,b.viewportTransform,expectedOriginal.pages,expectedClean.pages]);
  const fixed=()=>equalReviewedFixedBytes(source,sourceBytes)&&equalReviewedFixedBytes(cleanPdf,cleanBytes)&&expectedOriginal.renders===aRenders&&expectedClean.renders===bRenders&&aRenders.length===1&&bRenders.length===1&&aRenders[0]===a&&bRenders[0]===b&&a.pixels===aPixels&&b.pixels===bPixels&&a.w===width&&a.h===height&&b.w===width&&b.h===height&&reviewedFixedBytes(a.pixels,true)&&reviewedFixedBytes(b.pixels,true)&&equalReviewedFixedBytes(new Uint8Array(a.pixels.buffer,a.pixels.byteOffset,a.pixels.byteLength),original)&&equalReviewedFixedBytes(new Uint8Array(b.pixels.buffer,b.pixels.byteOffset,b.pixels.byteLength),clean)&&JSON.stringify([expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,a.viewportTransform,b.viewportTransform,expectedOriginal.pages,expectedClean.pages])===stamp&&p.structural();
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&current()===true&&fixed()&&!signal?.aborted;}catch{return valid=false;}};
  if(!live()||await hash(sourceBytes)!==sourceSha||await hash(cleanBytes)!==cleanSha||!live())return held('hash-current-held');
  const originalProbes=[],cleanProbes=[],seen=new WeakSet();let viewport=null;
  for(const [mode,bytes,readback,baseline] of [['original',sourceBytes,expectedOriginal,original],['clean',cleanBytes,expectedClean,clean]]){
   phase=mode==='original'?'original-readback-held':'clean-readback-held';
   if(mode==='original'&&typeof borrowOriginal==='function'){const lease=borrowOriginal();if(lease){borrowed=takeNativeVectorRetainedBaseline(lease,{source,sourceSha,readback:expectedOriginal,pageNumber,scale,current:borrowSourceCurrent});if(!borrowed)return held('original-readback-held');}}
   let pg,vp,list,items,pages;
   if(borrowed&&mode==='original'){if(!borrowed.current())return held('original-readback-held');pg=borrowed.page;vp=borrowed.viewport;list=borrowed.sourceList;items=readback.items;pages=readback.pages;}
   else{task=open(copyReviewedFixedBytes(bytes));const doc=await task.promise;pg=await doc.getPage(pageNumber);vp=pg.getViewport({scale});const text=await pg.getTextContent();list=await pg.getOperatorList();items=text.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);pages=doc.numPages;}
   if(!live()||pg.pageNumber!==pageNumber||pg.rotate!==0||pages!==readback.pages||!same(pg.view,readback.view)||!same(items,readback.items)||!same(vp.transform,a.viewportTransform)||Math.ceil(vp.width)!==width||Math.ceil(vp.height)!==height||borrowed&&mode==='original'&&!borrowed.current())return held(mode==='original'?'original-readback-held':'clean-readback-held');
   viewport??=vp;
   const render=async(token,expectedDisplay=null)=>{let canvas;try{
    canvas=createCanvas(width,height);if(!canvas||seen.has(canvas))return null;seen.add(canvas);
    const ctx=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();
    if(!ctx||attrs?.alpha!==true||attrs.colorSpace!=='srgb'||ctx!==canvas.getContext('2d'))return null;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);
    const filter=token?token.filter:null,task=pg.render({canvas,viewport:vp,background:'white',...(token?{operationsFilter:filter}:{})});await task.promise;
    const internal=task?._internalRenderTask,display=internal?.operatorList,displaySeal=adjacentOperatorSnapshot(display)?.seal;
    const completed=()=>task._internalRenderTask===internal&&finishedVectorRenderTask(task,pg,canvas,vp,filter,display)&&
     canvas.width===width&&canvas.height===height&&ctx===canvas.getContext('2d')&&adjacentOperatorSnapshot(display)?.seal===displaySeal&&
     (!expectedDisplay||display===expectedDisplay.list&&displaySeal===expectedDisplay.seal);
    if(!displaySeal||!completed()||!live()||token&&!token.current()||!completed())return null;
    const pixels=copyReviewedFixedBytes(ctx.getImageData(0,0,width,height).data,true);
    return completed()?{pixels,list:display,seal:displaySeal}:null;
   }finally{if(canvas)canvas.width=canvas.height=1;}};
   phase=mode==='original'?'original-baseline-held':'clean-baseline-held';
   const normal=borrowed&&mode==='original'?borrowed.normal:await render(null);if(!normal||!equalReviewedFixedBytes(normal.pixels,baseline)||!live()||borrowed&&mode==='original'&&!borrowed.current())return held(mode==='original'?'original-baseline-held':'clean-baseline-held');
   for(let ordinal=0;ordinal<p.chosen.length;ordinal++){
    phase=mode==='original'?'original-path-held':'clean-path-held';
    const diagnostic=reason=>held(mode==='original'?'original-'+reason:'clean-'+reason);
    // Retain the existing independent source OPLIST state/unique path gate.
    const sourceSelection=bindNativeVectorCounterfactual(plan,{list,view:vp.viewBox,ordinal,mode,current:live,onRefusal:diagnostic});
    if(!sourceSelection||adjacentOperatorSnapshot(normal.list)?.seal!==normal.seal)return held(mode==='original'?'original-path-held':'clean-path-held');
    // Independently rebind the same selected vector to the exact completed
    // actual display list; compare all graphic state, raw path and geometry.
    // The temporary filter must receive this exact display list and final
    // filtered task must finish with the same list and seal.
    const token=bindNativeVectorCounterfactual(plan,{list:normal.list,view:vp.viewBox,ordinal,mode,current:live,onRefusal:diagnostic,requireSameList:true,sourceSelectionToken:sourceSelection});
    if(!token)return held(mode==='original'?'original-path-held':'clean-path-held');
    phase=mode==='original'?'original-filter-held':'clean-filter-held';
    const filtered=await render(token,normal);if(!filtered||!live()||borrowed&&mode==='original'&&!borrowed.current())return held(probes.get(token)?.listMismatch()?(mode==='original'?'original-filter-list-held':'clean-filter-list-held'):(mode==='original'?'original-filter-held':'clean-filter-held'));
    (mode==='original'?originalProbes:cleanProbes).push(Object.freeze({token,pixels:filtered.pixels}));
   }
   phase='support-current-held';
   if(borrowed&&mode==='original'){if(!borrowed.current())return held('support-current-held');borrowed.release();borrowed=null;}else{await task.destroy();task=null;}if(!live())return held('support-current-held');
  }
  phase='support-exception-held';
  return proveNativeVectorOpticalSupport({plan,original,clean,originalProbes,cleanProbes,width,height,viewport,current:live,onRefusal:held});
 }catch{return held(phase);}finally{borrowed?.release();await task?.destroy().catch(()=>{});if(firstRefusal)try{onRefusal?.(firstRefusal);}catch{}}
}
// A previous owner's scope remains current after a legitimate disjoint
// later merge only if its actual vector support remains unchanged. The
// final host read follows every callback; a detached pixel snapshot alone
// cannot authorize a mutated live canvas.
export function captureNativeVectorHostScopeCurrent({token,scopeCurrent,readActual}={}){
 let valid=true;
 return ()=>{if(!valid)return false;try{
  if(typeof scopeCurrent!=='function'||typeof readActual!=='function'||scopeCurrent()!==true)return valid=false;
  const actual=copyReviewedFixedBytes(readActual());
  if(!nativeProtectedVectorTargetCurrent(token,{target:actual,current:scopeCurrent})||!equalReviewedFixedBytes(actual,readActual()))return valid=false;
  return true;
 }catch{return valid=false;}};
}
