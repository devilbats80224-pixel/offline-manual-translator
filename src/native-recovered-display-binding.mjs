import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Exact selected native source OPLIST/finished DISPLAY state relation.
// Image drawing/dependency notices alone may be represented differently;
// the existing independent resource graph and full raw pixel proof remain.
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
import {projectPdfjsDisplayPathFolds} from './native-pdfjs-display-path-fold.mjs';
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function bindRecoveredNativeDisplayShows({sourceList,displayList,ops,groups,hashes}={}){
 try{
  if(!Array.isArray(groups)||!groups.length||groups.some(g=>!Array.isArray(g)||!g.length)||new Set(groups.flat()).size!==groups.flat().length)return null;
  const show=own(ops,'showText'),names=['dependency','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'],skip=new Set(names.map(k=>own(ops,k)));
  if(!Number.isSafeInteger(show)||skip.size!==names.length||[...skip].some(x=>!Number.isSafeInteger(x))||skip.has(show))return null;
  const a=adjacentOperatorSnapshot(sourceList,{retainCurrent:true,genericOwned:true}),b=adjacentOperatorSnapshot(displayList,{retainCurrent:true,genericOwned:true});
  if(!a||!b||!equal(reviewedSingletonSelectedRawSHAs(a.list,{showText:show},groups,true),hashes))return null;
  const state=(list,fold=false)=>{const p=fold?projectPdfjsDisplayPathFolds(list,ops):{list,orig:list.fnArray.map((_,i)=>i)};if(!p)return null;const orig=[],fnArray=[],argsArray=[];for(const [i,n] of p.list.fnArray.entries())if(!skip.has(n)){orig.push(p.orig[i]);fnArray.push(n);argsArray.push(p.list.argsArray[i]);}return {orig,seal:adjacentOperatorSnapshot({fnArray,argsArray},{genericOwned:true})?.seal};};
  let sa=state(a.list),sb=state(b.list);if(!sa?.seal||sa.seal!==sb?.seal){sa=state(a.list,true);sb=state(b.list,true);}if(!sa?.seal||sa.seal!==sb?.seal)return null;
  const mapped=groups.map(g=>Object.freeze(g.map(n=>sb.orig[sa.orig.indexOf(n)])));
  if(mapped.flat().some((n,i,q)=>!Number.isSafeInteger(n)||i&&n<=q[i-1])||!equal(reviewedSingletonSelectedRawSHAs(b.list,{showText:show},mapped,true),hashes))return null;
  const sourceCurrent=captureAdjacentOperatorCurrent(sourceList,a),displayCurrent=captureAdjacentOperatorCurrent(displayList,b);if(!sourceCurrent||!displayCurrent)return null;
  const sourceRefs=[own(sourceList,'fnArray'),own(sourceList,'argsArray')],displayRefs=[own(displayList,'fnArray'),own(displayList,'argsArray')];
  let valid=true;const current=()=>{try{return valid=valid&&own(sourceList,'fnArray')===sourceRefs[0]&&own(sourceList,'argsArray')===sourceRefs[1]&&own(displayList,'fnArray')===displayRefs[0]&&own(displayList,'argsArray')===displayRefs[1]&&sourceCurrent()&&displayCurrent();}catch{return valid=false;}};
  const sameList=list=>{try{return valid=valid&&list===displayList&&own(displayList,'fnArray')===displayRefs[0]&&own(displayList,'argsArray')===displayRefs[1];}catch{return valid=false;}};
  return current()?Object.freeze({groups:Object.freeze(mapped),count:b.list.fnArray.length,current,sameList,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
// Ordinary visual Preview only. A genuine exact source/display object pair
// may serve several distinct owners on the same retained parser. The complete
// source/display state and both sticky operand-graph guards are established
// once; the selected SHOW hashes remain independently computed each time.
// Strict native callers keep bindRecoveredNativeDisplayShows unchanged.
const ordinaryDisplayPairs=new WeakMap();
function selectedDetachedShowHashes(list,show,groups){
 const out=[];for(const g of groups){const row=[];for(const i of g){
  if(!Number.isSafeInteger(i)||i<0||list.fnArray[i]!==show)return null;
  const snap=adjacentOperatorSnapshot({fnArray:[list.fnArray[i]],argsArray:[list.argsArray[i]]},{genericOwned:true}),digest=snap&&exactSourceSHA256(snap.seal);
  if(!digest)return null;row.push(digest);
 }out.push(row);}return out;
}
export function bindOrdinaryPreviewDisplayShows({sourceList,displayList,ops,groups,hashes}={}){
 try{
  if(!sourceList||!displayList||!ops||!Array.isArray(groups)||!groups.length||groups.some(g=>!Array.isArray(g)||!g.length)||new Set(groups.flat()).size!==groups.flat().length)return null;
  const show=own(ops,'showText'),names=['dependency','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'],skip=new Set(names.map(k=>own(ops,k)));
  if(!Number.isSafeInteger(show)||skip.size!==names.length||[...skip].some(x=>!Number.isSafeInteger(x))||skip.has(show))return null;
  let displays=ordinaryDisplayPairs.get(sourceList);if(!displays){displays=new WeakMap();ordinaryDisplayPairs.set(sourceList,displays);}
  let pair=displays.get(displayList);
  if(!pair){
   const a=adjacentOperatorSnapshot(sourceList,{retainCurrent:true,genericOwned:true,completeCurrentGraph:true}),b=adjacentOperatorSnapshot(displayList,{retainCurrent:true,genericOwned:true,completeCurrentGraph:true});
   if(!a||!b)return null;
   const state=(list,fold=false)=>{const p=fold?projectPdfjsDisplayPathFolds(list,ops):{list,orig:list.fnArray.map((_,i)=>i)};if(!p)return null;const orig=[],fnArray=[],argsArray=[];for(const [i,n] of p.list.fnArray.entries())if(!skip.has(n)){orig.push(p.orig[i]);fnArray.push(n);argsArray.push(p.list.argsArray[i]);}return {orig,seal:adjacentOperatorSnapshot({fnArray,argsArray},{genericOwned:true})?.seal};};
   let sa=state(a.list),sb=state(b.list);if(!sa?.seal||sa.seal!==sb?.seal){sa=state(a.list,true);sb=state(b.list,true);}if(!sa?.seal||sa.seal!==sb?.seal)return null;
   const sourceCurrent=captureAdjacentOperatorCurrent(sourceList,a),displayCurrent=captureAdjacentOperatorCurrent(displayList,b);if(!sourceCurrent||!displayCurrent)return null;
   const opKeys=Reflect.ownKeys(ops),opEntries=opKeys.map(k=>[k,own(ops,k)]),map=new Map(sa.orig.map((n,i)=>[n,sb.orig[i]])),sourceRefs=[own(sourceList,'fnArray'),own(sourceList,'argsArray')],displayRefs=[own(displayList,'fnArray'),own(displayList,'argsArray')];
   let valid=true;const current=()=>{try{return valid=valid&&Reflect.ownKeys(ops).length===opKeys.length&&opEntries.every(([k,v])=>Object.hasOwn(ops,k)&&Object.is(own(ops,k),v))&&own(sourceList,'fnArray')===sourceRefs[0]&&own(sourceList,'argsArray')===sourceRefs[1]&&own(displayList,'fnArray')===displayRefs[0]&&own(displayList,'argsArray')===displayRefs[1]&&sourceCurrent()&&displayCurrent();}catch{return valid=false;}};
   const sameList=list=>list===displayList&&own(displayList,'fnArray')===displayRefs[0]&&own(displayList,'argsArray')===displayRefs[1];
   pair={ops,a:a.list,b:b.list,current,sameList,map};if(!current())return null;displays.set(displayList,pair);
  }
  if(pair.ops!==ops||!pair.current())return null;const selected=selectedDetachedShowHashes(pair.a,show,groups);if(!selected||!equal(selected,hashes))return null;
  const mapped=groups.map(g=>Object.freeze(g.map(n=>pair.map.get(n))));
  if(mapped.flat().some((n,i,q)=>!Number.isSafeInteger(n)||i&&n<=q[i-1]))return null;const mappedHashes=selectedDetachedShowHashes(pair.b,show,mapped);if(!mappedHashes||!equal(mappedHashes,hashes))return null;
  let valid=true;const current=()=>{try{return valid=valid&&pair.current();}catch{return valid=false;}},sameList=list=>{try{return valid=valid&&pair.sameList(list);}catch{return valid=false;}};
  return current()?Object.freeze({groups:Object.freeze(mapped),count:pair.b.fnArray.length,current,sameList,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
export function recoveredNativeDisplayTaskFinished(task,page,canvas,vp,filter,list){
 try{const r=task?._internalRenderTask;return !!r&&r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r._pageIndex===page.pageNumber-1&&r.commonObjs===page.commonObjs&&r.objs===page.objs&&r.params?.canvas===canvas&&r.params.viewport===vp&&r.params.background==='white'&&r.params.transform===null&&r._operationsFilter===filter&&r.operatorList===list&&list?.lastChunk===true&&r.operatorListIdx===list.fnArray.length&&list.fnArray.length===list.argsArray.length;}catch{return false;}
}

// A completed bounded local source crop has a real translation transform,
// unlike the separately authenticated full-frame recorder above. Do not
// weaken that full-frame contract, accept arbitrary scale, or infer the
// actual crop from caller-provided pixels.
export function recoveredNativeDisplayCropTaskFinished(task,page,canvas,vp,filter,list,{L,T,R,B}={}){
 try{
  if(![L,T,R,B].every(Number.isSafeInteger)||L<0||T<0||R<=L||B<=T||R>Math.ceil(vp.width)||B>Math.ceil(vp.height)||canvas.width!==R-L||canvas.height!==B-T)return false;
  const r=task?._internalRenderTask,transform=[1,0,0,1,-L,-T];
  return !!r&&r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r._pageIndex===page.pageNumber-1&&r.commonObjs===page.commonObjs&&r.objs===page.objs&&r.params?.canvas===canvas&&r.params.viewport===vp&&r.params.background==='white'&&equal(r.params.transform,transform)&&r._operationsFilter===filter&&r.operatorList===list&&list?.lastChunk===true&&r.operatorListIdx===list.fnArray.length&&list.fnArray.length===list.argsArray.length;
 }catch{return false;}
}

// PDF.js completes recordOperations before its real render promise settles.
// Capture only that actual BBoxReader's bounded raw buffer, before a
// subsequent source/stage callback; observed replacement/mutation is sticky.
export function captureRecoveredRecordedBBoxes(page,record,operatorCount){
 try{
  if(own(page,'recordedBBoxes')!==record||!record||!Number.isSafeInteger(operatorCount)||operatorCount<1||!Number.isSafeInteger(record.length)||record.length<operatorCount)return null;
  const backing=record.buffer,n=record.length,bytes=new Uint8Array(backing);
  if(bytes.length!==4*n||!reviewedFixedBytes(bytes))return null;
  const sealed=copyReviewedFixedBytes(bytes);let valid=true;
  const current=()=>{try{return valid=valid&&own(page,'recordedBBoxes')===record&&record.length===n&&record.buffer===backing&&reviewedFixedBytes(bytes)&&equalReviewedFixedBytes(bytes,sealed);}catch{return valid=false;}};
  return current()?Object.freeze({record,current}):null;
 }catch{return null;}
}

// PDF.js only records operation bounds on the first render of a retained
// page. A later owner may reuse exactly that completed record, never an
// unbranded/debugger record or a record from another page/viewport/list.
// This is source-only recorder custody; physical paint remains independent.
const adaptiveRecordedPages=new WeakMap(),adaptiveRecordedStarts=new WeakMap();
const viewStamp=vp=>{try{
 const keys=['width','height','rotation','scale','userUnit','offsetX','offsetY'],values=keys.map(k=>vp[k]);
 if(values.some(v=>!Number.isFinite(v))||!Array.isArray(vp.transform)||vp.transform.length!==6||!vp.transform.every(Number.isFinite)||!Array.isArray(vp.viewBox)||vp.viewBox.length!==4||!vp.viewBox.every(Number.isFinite))return null;
 return JSON.stringify([values,vp.transform,vp.viewBox]);
}catch{return null;}};
export function beginAdaptiveRecordedRender({page,canvas,viewport}={}){
 try{
  const stamp=viewStamp(viewport),record=own(page,'recordedBBoxes');
  if(!page||!canvas||!stamp||record===undefined)return null;
  const existing=record===null?null:adaptiveRecordedPages.get(page);
  if(record!==null&&(!existing||existing.record!==record||existing.stamp!==stamp||!existing.current()))return null;
  const token=Object.freeze({});adaptiveRecordedStarts.set(token,{page,canvas,viewport,stamp,record,existing});
  return token;
 }catch{return null;}
}
export function finishAdaptiveRecordedRender(token,task){
 try{
  const r=adaptiveRecordedStarts.get(token);if(!r)return null;adaptiveRecordedStarts.delete(token);
  const {page,canvas,viewport,stamp,record:before,existing}=r,display=task?._internalRenderTask?.operatorList,record=own(page,'recordedBBoxes');
  if(stamp!==viewStamp(viewport)||!recoveredNativeDisplayTaskFinished(task,page,canvas,viewport,null,display))return null;
  if(existing)return before===record&&existing.record===record&&existing.display===display&&existing.current()?existing:null;
  if(before!==null||!record||adaptiveRecordedPages.has(page))return null;
  const proof=captureRecoveredRecordedBBoxes(page,record,display?.fnArray?.length),snap=adjacentOperatorSnapshot(display,{retainCurrent:true,genericOwned:true}),listCurrent=snap&&captureAdjacentOperatorCurrent(display,snap);
  if(!proof?.current()||!listCurrent||!listCurrent())return null;
  const fn=own(display,'fnArray'),args=own(display,'argsArray');
  let valid=true;const current=()=>{try{return valid=valid&&proof.current()&&own(display,'fnArray')===fn&&own(display,'argsArray')===args&&listCurrent();}catch{return valid=false;}};
  const witness=Object.freeze({record,display,stamp,current,sourceOnly:true,paintAuthority:false});
  if(!current())return null;
  adaptiveRecordedPages.set(page,witness);return witness;
 }catch{return null;}
}

// The page's recorder belongs to its exact first full viewport, not any
// later crop/canvas. A caller can reuse the branded operator proof alone
// when the same original page/viewport is independently live. This grants
// no mounted-pixel authority; source crop parity must be proved separately.
export function readAdaptiveRecordedPageOperationProof({page,viewport}={}){
 try{
  const r=page&&adaptiveRecordedPages.get(page),stamp=viewStamp(viewport);
  return r&&stamp&&r.stamp===stamp&&own(page,'recordedBBoxes')===r.record&&r.current()?r:null;
 }catch{return null;}
}
// A normal direct original is itself a genuine recorded renderer frame.
// The private receipt binds its actual task, viewport, page and all pixels;
// only that unchanged canvas can avoid a second original-page render.
const recordedOriginalFrames=new WeakMap();
export function finishAdaptiveRecordedOriginalFrame(token,task){
 try{const start=adaptiveRecordedStarts.get(token),proof=finishAdaptiveRecordedRender(token,task);if(!start||!proof)return null;
  const {page,canvas,stamp}=start,w=canvas.width,h=canvas.height;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4))return null;
  const pixels=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,bytes=copyReviewedFixedBytes(pixels,true);
  if(!proof.current())return null;recordedOriginalFrames.set(canvas,{page,stamp,w,h,proof,bytes,valid:true});return proof;
 }catch{return null;}
}
export function readAdaptiveRecordedOriginalFrame({page,canvas,viewport}={}){
 try{const r=canvas&&recordedOriginalFrames.get(canvas);if(!r||!r.valid||r.page!==page||r.stamp!==viewStamp(viewport))return null;
  if(canvas.width!==r.w||canvas.height!==r.h||!r.proof.current()){r.valid=false;return null;}
  const pixels=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,r.w,r.h).data;
  if(!equalReviewedFixedBytes(pixels,r.bytes,true,false)||!r.proof.current()){r.valid=false;return null;}
  return Object.freeze({proof:r.proof,pixels});
 }catch{return null;}
}

// Reuse the already-mounted genuine original operation record only. Exact
// source/display SHOW pairing derives measured actual paint bounds; no
// guessed glyph halo or second source rendering. The caller must still
// independently verify original/clean/host pixels and foreign ownership.
const issuedRecordedSelectedShowRanges=new WeakSet();
export function currentRecordedOrdinarySelectedShowRanges(proof){
 try{return issuedRecordedSelectedShowRanges.has(proof)&&proof.current()===true;}catch{return false;}
}
export function readRecordedOrdinarySelectedShowRanges({page,canvas,viewport,sourceList,OPS,groups,hashes}={}){
 try{
  const recorded=readAdaptiveRecordedOriginalFrame({page,canvas,viewport});
  if(!recorded)return null;
  const bound=bindOrdinaryPreviewDisplayShows({sourceList,displayList:recorded.proof.display,ops:OPS,groups,hashes});
  if(!bound?.current()||!recorded.proof.current()||!Array.isArray(groups)||groups.length!==bound.groups.length||groups.some((g,i)=>g.length!==bound.groups[i].length))return null;
  const w=canvas.width,h=canvas.height,rec=recorded.proof.record,stamp=viewStamp(viewport),ranges=[];
  for(const [i,ids] of bound.groups.entries())for(const [j,id] of ids.entries()){
   const box=[Math.floor(rec.minX(id)*w),Math.floor(rec.minY(id)*h),Math.ceil(rec.maxX(id)*w),Math.ceil(rec.maxY(id)*h)];
   if(rec.isEmpty(id)||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>w||box[3]>h||box[2]<=box[0]||box[3]<=box[1])return null;
   ranges.push(Object.freeze({show:groups[i][j],box:Object.freeze(box)}));
  }
  if(!ranges.length||new Set(ranges.map(r=>r.show)).size!==ranges.length)return null;
  const current=()=>recorded.proof.current()&&bound.current()&&canvas.width===w&&canvas.height===h&&viewStamp(viewport)===stamp;
  const verifyOriginal=()=>current()&&readAdaptiveRecordedOriginalFrame({page,canvas,viewport})?.proof===recorded.proof&&current();
  if(!current())return null;const receipt=Object.freeze({ranges:Object.freeze(ranges),current,verifyOriginal,sourceOnly:true,paintAuthority:false,saveAuthority:false});issuedRecordedSelectedShowRanges.add(receipt);return receipt;
 }catch{return null;}
}

// The actual PDF.js operator stream may arrive slowly under device load.
// Preserve its complete source/display identity and cancellation, not an
// elapsed-time admission cap. Only the current actual caller owns the task;
// closing/settling the render always releases any scheduled continuation.
export function waitForCurrentNativeDisplayOperators(task,current,onRefusal=()=>{},schedule=fn=>setTimeout(fn,0),cancelScheduled=id=>clearTimeout(id)){
 if(!task||typeof current!=='function'||typeof task.cancel!=='function'||typeof schedule!=='function'||typeof cancelScheduled!=='function')return null;
 let closed=false,timer=null;
 const close=()=>{closed=true;if(timer!==null){cancelScheduled(timer);timer=null;}};
 task.onContinue=resume=>{
  if(closed)return;
  const wait=()=>{
   timer=null;if(closed)return;
   let valid=false;try{valid=current()===true&&task._internalRenderTask?.cancelled!==true;}catch{}
   if(!valid||typeof resume!=='function'){close();try{onRefusal();}finally{task.cancel();}return;}
   if(task._internalRenderTask?.operatorList?.lastChunk===true){resume();return;}
   timer=schedule(wait);
  };wait();
 };
 return close;
}
