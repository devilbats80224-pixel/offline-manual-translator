import {borrowRetainedAdaptiveAuthoredOriginalBaseline} from './pdf-native-display-replacement.mjs';
import {readOwnedTightGraphicComposition} from './ocr-flat-label-layout.mjs';
import {readCommittedProtectedOwnerCrop} from './pdf-native-scoped-layout.mjs';
// Source/optical control only. A genuine fill or stroke remains in the
// original PDF and in every final output. Counterfactual filters remove
// exactly one independently matched renderer operation in a temporary
// comparison frame; they never alter source/clean bytes or grant paint.
import {adjacentOperatorSnapshot,displayProtectedRect} from './rotated-native-frame.mjs';
import {projectPdfjsDisplayPathFolds} from './native-pdfjs-display-path-fold.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const plans=new WeakMap(),probes=new WeakMap(),supports=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// A structural boundary contains only exact own-data reads, never an
// owner/renderer/current callback. Reuse a fresh computed seal only for
// the same actual list reference inside that boundary. Never persist it.
const boundarySeal=(list,memo)=>{if(memo.has(list))return memo.get(list);const seal=adjacentOperatorSnapshot(list)?.seal;memo.set(list,seal);return seal;};
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
// Geometry and selected-index custody must itself be callback-free; no
// caller-owned array JSON/toJSON, inherited method or accessor invocation.
const denseNumericEqual=(a,b)=>dense(a)&&dense(b)&&a.length===b.length&&Array.from({length:a.length},(_,i)=>{const x=own(a,String(i)),y=own(b,String(i));return typeof x==='number'&&Number.isFinite(x)&&x===y;}).every(Boolean);
const numericView=q=>dense(q)&&q.length===4&&[0,1,2,3].every(i=>typeof own(q,String(i))==='number'&&Number.isFinite(own(q,String(i))))&&own(q,'0')<own(q,'2')&&own(q,'1')<own(q,'3');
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
 const projected=projectPdfjsDisplayPathFolds(list,OPS);if(!projected)return null;
 const geometry=atomicSourceProtectedGeometry({items:[]},new Set(),list,view,OPS,{fillGeometry:true,records:true}),canonical=atomicSourceProtectedGeometry({items:[]},new Set(),projected.list,view,OPS,{fillGeometry:true,records:true});
 if(!Array.isArray(geometry)||!Array.isArray(canonical))return null;
 const records=[];
 for(const r of geometry){
  if(r.kind!=='vector'||!valid(r.scope)||!Number.isSafeInteger(r.index)||r.index<0)return null;
  const path=exactPath(list,OPS,r.index);
  if(path){const j=projected.orig.indexOf(r.index),matches=canonical.filter(q=>q.kind==='vector'&&q.index===j&&valid(q.scope)),signature=exactPath(projected.list,OPS,j);if(matches.length!==1||!signature)return null;records.push({...signature,index:r.index,scope:r.scope.slice(),canonicalScope:matches[0].scope.slice()});}
 }
 // Independently retain all real path, clipping, geometric and optical
 // state operations in the exact original order (no font alias identity).
 const stateSet=new Set(stateKeys.map(k=>OPS[k]).filter(Number.isSafeInteger)),state={fnArray:[],argsArray:[]};
 for(const [i,op] of projected.list.fnArray.entries())if(stateSet.has(op)){state.fnArray.push(op);state.argsArray.push(projected.list.argsArray[i]);}
 const seal=adjacentOperatorSnapshot(state)?.seal;
 return seal?{records,seal}:null;
}
// Source selection must be unique among the actual painter commands.
// Exact graphics-state sequence, source geometry and raw path signatures
// are independently re-read in the clean renderer. Ambiguity fails closed.
export function captureNativeVectorOpticalSelection({list,OPS,view,indices,current}={}){
 try{
  if(!OPS||!Number.isSafeInteger(OPS.constructPath)||!numericView(view)||!dense(indices)||!indices.length||indices.length>(Array.isArray(list?.fnArray)?list.fnArray.length:0)||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=indices[i-1])||typeof current!=='function')return null;
  const opState=captureOps(OPS),snap=adjacentOperatorSnapshot(list),copy=Array.from({length:indices.length},(_,i)=>own(indices,String(i))),viewCopy=Array.from({length:4},(_,i)=>own(view,String(i)));
  if(!snap||!opState)return null;const old=vectorInventory(snap.list,opState.snapshot,viewCopy);if(!old)return null;
  const chosen=copy.map(i=>old.records.find(r=>r.index===i));
  if(chosen.some(r=>!r||old.records.filter(q=>q.seal===r.seal&&q.draw===r.draw&&same(q.canonicalScope,r.canonicalScope)).length!==1))return null;
  let live=true;const stable=(memo=new Map())=>opState.current()&&denseNumericEqual(indices,copy)&&denseNumericEqual(view,viewCopy)&&boundarySeal(list,memo)===snap.seal;
  const structural=(memo=new Map())=>{if(!live)return false;try{return live=stable(memo);}catch{return live=false;}};
  const active=()=>{if(!live)return false;try{return live=structural()&&current()===true&&structural();}catch{return live=false;}};
  if(!active())return null;const token=Object.freeze({});plans.set(token,{OPS:opState.snapshot,list,sourceSeal:snap.seal,view:viewCopy,stateSeal:old.seal,chosen,active,structural});return token;
 }catch{return null;}
}
// A temporary operationsFilter may withhold ONE known paint operator in
// an independently opened source or numeric-clean comparison. Its exact
// selected geometry and complete graphic-state sequence must re-match.
// A false/duplicate callbacks cannot mint proof.
export function bindNativeVectorCounterfactual(plan,{list,view,ordinal,mode,current,onRefusal,requireSameList=false,sourceSelectionToken=null}={}){
 const held=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const p=plans.get(plan);if(!p||!p.structural()||!['original','clean'].includes(mode)||!Number.isSafeInteger(ordinal)||ordinal<0||ordinal>=p.chosen.length||!denseNumericEqual(view,p.view)||typeof current!=='function')return held('path-entry-held');
  const sourceWitness=requireSameList?probes.get(sourceSelectionToken):null;
  const sourceFence=(memo=new Map())=>!requireSameList||sourceWitness?.plan===plan&&sourceWitness.ordinal===ordinal&&sourceWitness.mode===mode&&sourceWitness.sourceOnly()&&sourceWitness.sourceStructural(memo);
  if(!sourceFence())return held('path-entry-held');
  const snap=adjacentOperatorSnapshot(list),now=snap&&vectorInventory(snap.list,p.OPS,p.view);
  if(!now||now.seal!==p.stateSeal)return held('path-state-held');
  const selected=p.chosen[ordinal],matches=now.records.filter(r=>r.seal===selected.seal&&r.draw===selected.draw&&same(r.canonicalScope,selected.canonicalScope));
  if(matches.length!==1)return held('path-unique-held');const index=matches[0].index,viewCopy=Array.from({length:4},(_,i)=>own(view,String(i)));
  let live=true,omitted=0,renderList=null,bound=false,listMismatch=false;
  const stable=(memo=new Map())=>denseNumericEqual(view,viewCopy)&&boundarySeal(list,memo)===snap.seal&&p.structural(memo)&&sourceFence(memo);
  const sourceStructural=(memo=new Map())=>{if(!live)return false;try{return live=stable(memo);}catch{return live=false;}};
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
  const structural=(memo=new Map())=>{if(!live)return false;try{return live=bound&&omitted===1&&(!requireSameList||renderList===list)&&boundarySeal(renderList,memo)===snap.seal&&stable(memo);}catch{return live=false;}};
  const seal=()=>{try{return live=active()&&structural();}catch{return live=false;}};
  const token=Object.freeze({filter,current:seal});probes.set(token,{plan,ordinal,mode,index,scope:selected.scope.slice(),seal,structural,invalidate:()=>{live=false;},list,listMismatch:()=>listMismatch,sourceStructural,sourceOnly:()=>!requireSameList&&!bound&&omitted===0});
  return token;
 }catch{return held('path-exception-held');}
}
function frameBytes(v,width,height){return reviewedFixedBytes(v)&&v.length===width*height*4;}
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
function retainedVectorCurrent({p,original,clean,originalBytes,cleanBytes,viewport,projection,viewportStamp,tokens,current}){
 let retained=true;
 const exact=()=>{const memo=new Map();return equalReviewedFixedBytes(original,originalBytes)&&equalReviewedFixedBytes(clean,cleanBytes)&&viewport.convertToViewportPoint===projection&&JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox])===viewportStamp&&p.structural(memo)&&tokens.every(t=>probes.get(t)?.structural(memo)===true);};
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
  const p=plans.get(plan);if(!p||!p.structural()||typeof current!=='function'||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!Number.isSafeInteger(width*height*4*(4+4*p.chosen.length))||!frameBytes(original,width,height)||!frameBytes(clean,width,height)||!dense(originalProbes)||!dense(cleanProbes)||originalProbes.length!==p.chosen.length||cleanProbes.length!==p.chosen.length||!viewport||typeof viewport.convertToViewportPoint!=='function'||Math.ceil(viewport.width)!==width||Math.ceil(viewport.height)!==height||!same(viewport.viewBox,p.view)||!Array.isArray(viewport.transform)||viewport.transform.length!==6||!viewport.transform.every(Number.isFinite)||!Number.isFinite(viewport.scale)||viewport.scale<=0)return held('support-custody-held');
  const all=[...originalProbes,...cleanProbes],refs=all.map(x=>[x?.token,x?.pixels]);
  if(refs.some(([t,b])=>!probes.has(t)||!frameBytes(b,width,height))||new Set(refs.map(x=>x[0])).size!==refs.length||new Set([original,clean,...refs.map(x=>x[1])]).size!==refs.length+2||new Set([original,clean,...refs.map(x=>x[1])].map(v=>v.buffer)).size!==refs.length+2)return held('support-custody-held');
  const originalBytes=copyReviewedFixedBytes(original),cleanBytes=copyReviewedFixedBytes(clean),snapshots=refs.map(x=>copyReviewedFixedBytes(x[1]));
  const exactProbes=(memo=new Map())=>refs.every(([token],i)=>{const r=probes.get(token);return r?.plan===plan&&r.ordinal===i%p.chosen.length&&r.mode===(i<p.chosen.length?'original':'clean')&&r.structural(memo);});
  if(!exactProbes())return held('support-custody-held');
  const projection=viewport.convertToViewportPoint,viewportStamp=JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox]);
  const rectangles=p.chosen.map(r=>displayProtectedRect(r.scope,viewport));if(rectangles.some(r=>!valid(r)))return held('support-custody-held');
  let validState=true;const structure=()=>{const memo=new Map();return equalReviewedFixedBytes(original,originalBytes)&&equalReviewedFixedBytes(clean,cleanBytes)&&dense(originalProbes)&&dense(cleanProbes)&&originalProbes.length===p.chosen.length&&cleanProbes.length===p.chosen.length&&all.length===refs.length&&[...originalProbes,...cleanProbes].every((x,i)=>x===all[i]&&x.token===refs[i][0]&&x.pixels===refs[i][1])&&refs.every((x,i)=>equalReviewedFixedBytes(x[1],snapshots[i]))&&viewport.convertToViewportPoint===projection&&JSON.stringify([viewport.width,viewport.height,viewport.scale,viewport.rotation,viewport.transform,viewport.viewBox])===viewportStamp&&p.structural(memo)&&exactProbes(memo);};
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
  const token=Object.freeze({});supports.set(token,{live:retainedLive,originalBytes,cleanBytes,mask,width,height,counts:Object.freeze(counts)});return token;
 }catch{return held('support-exception-held');}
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
// A previous actual owner can legitimately paint translated glyphs over
// retained vector background. Its independently checked commit, never a
// broad protection rectangle, supplies exact current cropped pixel custody.
const priorVectorOwners=new WeakMap();
export function captureNativeVectorPriorOwner({before,after,region,composition,transaction,current}={}){
 try{
  const width=before?.width,height=before?.height;
  if(before===after||after?.width!==width||after?.height!==height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!dense(region)||region.length!==4||!region.every(Number.isSafeInteger)||!valid(region)||region[0]<0||region[1]<0||region[2]>width||region[3]>height||typeof current!=='function')return null;
  const [l,t,r,b]=region,w=r-l,h=b-t;
  const composed=readOwnedTightGraphicComposition(composition),committed=readCommittedProtectedOwnerCrop(transaction);
  if(!composed||!committed||composed.w!==w||composed.h!==h||committed.canvas!==after||!same(committed.region,region))return null;
  const sourcePixels=composed.source,resultPixels=composed.target;
  const copy=p=>copyReviewedFixedBytes(p,reviewedFixedBytes(p,true));
  if(!Number.isSafeInteger(w*h*4))return null;
  const source=copy(sourcePixels),target=copy(resultPixels),rect=Object.freeze(region.slice());
  if(source.length!==w*h*4||target.length!==source.length||!equalReviewedFixedBytes(source,copy(committed.source))||!equalReviewedFixedBytes(target,copy(committed.target)))return null;
  if(equalReviewedFixedBytes(source,target))return null;
  let live=true;
  const fixed=()=>before.width===width&&before.height===height&&after.width===width&&after.height===height&&equalReviewedFixedBytes(copy(before.getContext('2d',{willReadFrequently:true}).getImageData(l,t,w,h).data),source)&&equalReviewedFixedBytes(copy(after.getContext('2d',{willReadFrequently:true}).getImageData(l,t,w,h).data),target);
  const active=()=>{try{return live=live&&fixed()&&current()===true&&fixed();}catch{return live=false;}};
  if(!active())return null;
  const token=Object.freeze({});priorVectorOwners.set(token,{before,after,width,height,rect,source,target,active});return token;
 }catch{return null;}
}
// The isolated adaptive owner must STILL retain every pristine vector
// support pixel. Only prior actual owner deltas may differ in the host.
// The new owner's delta cannot change any of those mounted support pixels.
export function captureNativeVectorHostDelta({token,isolated,base,merged,before,after,priorOwners=[],current}={}){
 const r=supports.get(token);
 try{
  if(!r||r.targetHeld||!frameBytes(isolated,r.width,r.height)||!frameBytes(base,r.width,r.height)||!frameBytes(merged,r.width,r.height)||before===after||before?.width!==r.width||before?.height!==r.height||after?.width!==r.width||after?.height!==r.height||!dense(priorOwners)||priorOwners.length>24||new Set(priorOwners).size!==priorOwners.length||typeof current!=='function')return null;
  const isolatedSnapshot=copyReviewedFixedBytes(isolated),source=copyReviewedFixedBytes(base),expected=copyReviewedFixedBytes(merged),refs=priorOwners.slice();
  const stable=()=>equalReviewedFixedBytes(isolated,isolatedSnapshot)&&equalReviewedFixedBytes(base,source)&&equalReviewedFixedBytes(merged,expected)&&dense(priorOwners)&&refs.length===priorOwners.length&&refs.every((x,i)=>own(priorOwners,String(i))===x);
  let validState=true;const check=()=>{try{return validState=validState&&stable()&&current()===true&&stable();}catch{return validState=false;}};
  if(!nativeProtectedVectorTargetCurrent(token,{target:isolatedSnapshot,current:check})||!stable())return null;
  const priors=refs.map(x=>priorVectorOwners.get(x));if(priors.some(x=>!x||x.before!==before||x.after!==after||!stable()||!x.active()||!stable()))return null;
  const count=r.mask.reduce((n,x)=>n+Number(x!==0),0),selected=new Uint32Array(count),pixels=new Uint8Array(count*4);let priorChanged=0,pos=0;
  for(let j=0;j<r.mask.length;j++)if(r.mask[j]){
   const i=j*4;if(!eq(source,expected,i))return null;
   if(!eq(source,r.cleanBytes,i)){
    const x=j%r.width,y=Math.floor(j/r.width),matches=priors.filter(p=>{
     const [l,t,rr,bb]=p.rect;if(x<l||x>=rr||y<t||y>=bb)return false;
     const k=((y-t)*(rr-l)+x-l)*4;
     return [0,1,2,3].every(c=>p.source[k+c]===r.cleanBytes[i+c]&&p.target[k+c]===source[i+c])&&!eq(p.source,p.target,k);
    });
    if(matches.length!==1)return null;priorChanged++;
   }
   selected[pos]=i;pixels.set(source.subarray(i,i+4),pos*4);pos++;
  }
  if(!stable()||!r.live()||!stable()||!check()||!r.live()||!stable()||priors.some(p=>!stable()||!p.active()||!stable()))return null;
  let live=true;
  const active=(actual,check)=>{try{
   if(!live||!frameBytes(actual,r.width,r.height)||typeof check!=='function')return live=false;
   const fixed=()=>selected.every((i,j)=>[0,1,2,3].every(c=>actual[i+c]===pixels[j*4+c]));
   return live=fixed()&&r.live()&&fixed()&&check()===true&&fixed()&&priors.every(p=>fixed()&&p.active()&&fixed())&&r.live()&&fixed();
  }catch{return live=false;}};
  return Object.freeze({current:active,priorChanged});
 }catch{return null;}
}
// Passive exact same-host support accounting after the strict vector
// transaction holds. The geometry classes are observed committed metadata,
// not evidence that an unproved prior change is safe. Never returns pixels.
export function observeNativeVectorHostMismatch({token,isolated,base,merged,before,after,priorOwners=[],scopes=[],current}={}){
 const r=supports.get(token);
 try{
  if(!r||!frameBytes(isolated,r.width,r.height)||!frameBytes(base,r.width,r.height)||!frameBytes(merged,r.width,r.height)||before===after||before?.width!==r.width||before?.height!==r.height||after?.width!==r.width||after?.height!==r.height||!dense(priorOwners)||priorOwners.length>24||new Set(priorOwners).size!==priorOwners.length||!dense(scopes)||scopes.length>2048||typeof current!=='function')return null;
  const source=copyReviewedFixedBytes(base),isolate=copyReviewedFixedBytes(isolated),expected=copyReviewedFixedBytes(merged),refs=priorOwners.slice();
  const kinds=['native','protected-paint','stamp'];
  const boxes=scopes.map(q=>{const kind=own(q,'kind'),rect=own(q,'rect');if(!kinds.includes(kind)||!dense(rect)||rect.length!==4||!rect.every(Number.isSafeInteger)||!valid(rect)||rect[0]<0||rect[1]<0||rect[2]>r.width||rect[3]>r.height)throw Error('observation scope');return {kind,ref:q,rectRef:rect,rect:rect.slice()};});
  const fixed=()=>equalReviewedFixedBytes(base,source)&&equalReviewedFixedBytes(isolated,isolate)&&equalReviewedFixedBytes(merged,expected)&&dense(priorOwners)&&priorOwners.length===refs.length&&refs.every((t,i)=>own(priorOwners,String(i))===t)&&dense(scopes)&&scopes.length===boxes.length&&boxes.every((q,i)=>own(scopes,String(i))===q.ref&&own(q.ref,'kind')===q.kind&&own(q.ref,'rect')===q.rectRef&&denseNumericEqual(q.rectRef,q.rect));
  const live=()=>fixed()&&r.live()&&fixed()&&current()===true&&fixed()&&r.live()&&fixed();
  if(!live())return null;
  const priors=[];for(const ref of refs){const p=priorVectorOwners.get(ref);if(!p||p.before!==before||p.after!==after)continue;if(!fixed())return null;const active=p.active();if(!fixed())return null;if(active)priors.push(p);}
  const priorsCurrent=()=>priors.every(p=>fixed()&&p.active()&&fixed());
  if(!live()||!priorsCurrent()||!live())return null;
  const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  let support=0,isolatedDelta=0,baseDelta=0,mergedDelta=0,matched=0,ambiguous=0,unmatched=0,native=0,protectedPaint=0,stamp=0,unlocated=0;
  for(let j=0;j<r.mask.length;j++)if(r.mask[j]){
   const i=j*4;support++;if(!eq(isolate,r.cleanBytes,i))isolatedDelta++;if(!eq(source,expected,i))mergedDelta++;
   if(eq(source,r.cleanBytes,i))continue;baseDelta++;
   const x=j%r.width,y=Math.floor(j/r.width),found=priors.filter(p=>{const [l,t,rr,bb]=p.rect;if(!contains(p.rect,x,y))return false;const k=((y-t)*(rr-l)+x-l)*4;return [0,1,2,3].every(c=>p.source[k+c]===r.cleanBytes[i+c]&&p.target[k+c]===source[i+c])&&!eq(p.source,p.target,k);});
   if(found.length===1){matched++;continue;}if(found.length>1)ambiguous++;unmatched++;
   const roles=new Set(boxes.filter(q=>contains(q.rect,x,y)).map(q=>q.kind));if(roles.has('native'))native++;if(roles.has('protected-paint'))protectedPaint++;if(roles.has('stamp'))stamp++;if(!roles.size)unlocated++;
  }
  if(!live()||!priorsCurrent()||!live())return null;
  return Object.freeze({support,isolatedDelta,baseDelta,mergedDelta,tokens:priors.length,matched,ambiguous,unmatched,native,protectedPaint,stamp,unlocated});
 }catch{return null;}
}
// Only the actual completed normal display task can supply the display
// operator list for the independently reopened page. PDF.js OPLIST and
// display lists can differ; do not infer display indices from an OPLIST.
// The caller still separately verifies the OPLIST graphic state/path and
// exact full normal readback before a single temporary filter is bound.
function finishedVectorRenderTask(task,page,canvas,viewport,filter,list){
 try{
  const r=task?._internalRenderTask;
  return !!r&&r.running===false&&r.cancelled===false&&r.graphicsReady===true&&
   r._pageIndex===page.pageNumber-1&&r.commonObjs===page.commonObjs&&r.objs===page.objs&&
   r.params?.canvas===canvas&&r.params.viewport===viewport&&r.params.background==='white'&&r.params.transform===null&&
   r._operationsFilter===filter&&r.operatorList===list&&list?.lastChunk===true&&Array.isArray(list.fnArray)&&Array.isArray(list.argsArray)&&
   r.operatorListIdx===list.fnArray.length&&list.fnArray.length===list.argsArray.length;
 }catch{return false;}
}
// Reopen the exact already source-bound original and numeric-clean bytes
// independently. Both actual full baselines must match the readbacks used
// by the physical carrier before a single vector counterfactual is admitted.
// This helper never publishes PDF bytes or grants a physical placement.
export async function prepareNativeVectorRenderedSupport({plan,source,cleanPdf,sourceSha,cleanSha,pageNumber,expectedOriginal,expectedClean,open,createCanvas,scale,current,signal,onRefusal,onStage}={}){
 let task,firstRefusal=null,phase='entry-held';const held=reason=>{firstRefusal??=reason;return null;};
 try{
  const p=plans.get(plan),hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  if(!p||!p.structural()||![source,cleanPdf].every(v=>reviewedFixedBytes(v)&&v.length>13&&v.length<=8*1024*1024)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Number.isFinite(scale)||scale<=0||scale>1.8||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function')return held('entry-held');
  const sourceBytes=copyReviewedFixedBytes(source),cleanBytes=copyReviewedFixedBytes(cleanPdf),a=expectedOriginal?.renders?.[0],b=expectedClean?.renders?.[0];
  if(!a||!b||expectedOriginal.renders.length!==1||expectedClean.renders.length!==1||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w!==b.w||a.h!==b.h||!Number.isSafeInteger(a.w*a.h*4*(4+4*p.chosen.length))||!same(a.viewportTransform,b.viewportTransform)||!same(expectedOriginal.view,expectedClean.view)||!same(expectedOriginal.view,p.view)||!reviewedFixedBytes(a.pixels,true)||!reviewedFixedBytes(b.pixels,true))return held('frame-held');
  phase='hash-current-held';
  const aRenders=expectedOriginal.renders,bRenders=expectedClean.renders,aPixels=a.pixels,bPixels=b.pixels;
  const original=copyReviewedFixedBytes(aPixels,true),clean=copyReviewedFixedBytes(bPixels,true),width=a.w,height=a.h,stamp=JSON.stringify([expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,a.viewportTransform,b.viewportTransform,expectedOriginal.pages,expectedClean.pages]);
  const fixed=()=>equalReviewedFixedBytes(source,sourceBytes)&&equalReviewedFixedBytes(cleanPdf,cleanBytes)&&expectedOriginal.renders===aRenders&&expectedClean.renders===bRenders&&aRenders.length===1&&bRenders.length===1&&aRenders[0]===a&&bRenders[0]===b&&a.pixels===aPixels&&b.pixels===bPixels&&a.w===width&&a.h===height&&b.w===width&&b.h===height&&reviewedFixedBytes(a.pixels,true)&&reviewedFixedBytes(b.pixels,true)&&equalReviewedFixedBytes(new Uint8Array(a.pixels.buffer,a.pixels.byteOffset,a.pixels.byteLength),original)&&equalReviewedFixedBytes(new Uint8Array(b.pixels.buffer,b.pixels.byteOffset,b.pixels.byteLength),clean)&&JSON.stringify([expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,a.viewportTransform,b.viewportTransform,expectedOriginal.pages,expectedClean.pages])===stamp&&p.structural();
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&current()===true&&fixed()&&!signal?.aborted;}catch{return valid=false;}};
  // The retained original parser has already independently hashed the
  // exact same byte identity. Its sticky current fence checks those bytes
  // at every actual boundary; only an absent retained proof hashes here.
  const originalBorrow=borrowRetainedAdaptiveAuthoredOriginalBaseline(expectedOriginal,{source,sourceSha,pageNumber,scale,current});
  if(!live()||(originalBorrow?!originalBorrow.current():await hash(sourceBytes)!==sourceSha)||await hash(cleanBytes)!==cleanSha||!live())return held('hash-current-held');
  const originalProbes=[],cleanProbes=[],seen=new WeakSet();let viewport=null;
  for(const [mode,bytes,readback,baseline] of [['original',sourceBytes,expectedOriginal,original],['clean',cleanBytes,expectedClean,clean]]){
   phase=mode==='original'?'original-readback-held':'clean-readback-held';
   const borrowed=mode==='original'?originalBorrow:null;
   let pg,vp,text,list,docPages;
   if(borrowed){pg=borrowed.page;vp=borrowed.vp;text=borrowed.raw;list=borrowed.list;docPages=readback.pages;try{onStage?.('original-baseline-reused');}catch{}}
   else{task=open(copyReviewedFixedBytes(bytes));const doc=await task.promise;pg=await doc.getPage(pageNumber);vp=pg.getViewport({scale});text=await pg.getTextContent();list=await pg.getOperatorList();docPages=doc.numPages;}
   const items=text.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);
   if(!live()||borrowed&&!borrowed.current()||pg.pageNumber!==pageNumber||pg.rotate!==0||docPages!==readback.pages||!same(pg.view,readback.view)||!same(items,readback.items)||!same(vp.transform,a.viewportTransform)||Math.ceil(vp.width)!==width||Math.ceil(vp.height)!==height)return held(mode==='original'?'original-readback-held':'clean-readback-held');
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
   const normal=borrowed?{pixels:new Uint8Array(borrowed.pixels.buffer,borrowed.pixels.byteOffset,borrowed.pixels.byteLength),list:borrowed.display,seal:adjacentOperatorSnapshot(borrowed.display)?.seal}:await render(null);
   if(!normal?.seal||!equalReviewedFixedBytes(normal.pixels,baseline)||!live()||borrowed&&!borrowed.current())return held(mode==='original'?'original-baseline-held':'clean-baseline-held');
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
    const filtered=await render(token,normal);if(!filtered||!live()||borrowed&&!borrowed.current())return held(probes.get(token)?.listMismatch()?(mode==='original'?'original-filter-list-held':'clean-filter-list-held'):(mode==='original'?'original-filter-held':'clean-filter-held'));
    (mode==='original'?originalProbes:cleanProbes).push(Object.freeze({token,pixels:filtered.pixels}));
   }
   phase='support-current-held';
   if(task){await task.destroy();task=null;}if(!live()||borrowed&&!borrowed.current())return held('support-current-held');
  }
  phase='support-exception-held';
  return proveNativeVectorOpticalSupport({plan,original,clean,originalProbes,cleanProbes,width,height,viewport,current:live,onRefusal:held});
 }catch{return held(phase);}finally{await task?.destroy().catch(()=>{});if(firstRefusal)try{onRefusal?.(firstRefusal);}catch{}}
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

import {matchPreviewSourcePlaneGraphicLeases} from './native-preview-source-plane-cache.mjs';

// Exact one-use prior graphic commit. The previous Preview must already have
// a genuine owned composition and committed protected transaction, and a
// complete current returned base frame. This is never a Save/carrier proof.
export function createNativeGraphicOwnerReuse(){
 let saved=null,epoch=0;
 const copy=p=>copyReviewedFixedBytes(p,reviewedFixedBytes(p,true)),eqBytes=(a,b)=>equalReviewedFixedBytes(a,b);
 const live=c=>{try{return c.current()===true;}catch{return false;}};
 const geometry=v=>{try{const keys=['viewBox','transform','rotation','scale','userUnit','offsetX','offsetY','width','height'],a=keys.map(k=>own(v,k));return Array.isArray(a[0])&&a[0].length===4&&Array.isArray(a[1])&&a[1].length===6&&a[0].every(Number.isFinite)&&a[1].every(Number.isFinite)&&a.slice(2).every(Number.isFinite)?JSON.stringify(a):null;}catch{return null;}};
 const input=c=>!!c&&!!c.document&&!!c.pageObject&&!!c.section&&!!c.notes&&typeof c.glossary==='string'&&c.glossary.length>0&&typeof c.edition==='string'&&/^[a-f0-9]{64}$/u.test(c.edition)&&Number.isSafeInteger(c.page)&&c.page>0&&c.section.p===c.page&&c.pageObject.pageNumber===c.page&&c.before!==c.after&&Number.isSafeInteger(c.before?.width)&&Number.isSafeInteger(c.before?.height)&&c.before.width>0&&c.before.height>0&&Number.isSafeInteger(c.before.width*c.before.height*4)&&c.after?.width===c.before.width&&c.after?.height===c.before.height&&geometry(c.viewport)!==null&&live(c);
 const identity=(c,r)=>input(c)&&c.document===r.document&&c.pageObject===r.pageObject&&c.section===r.section&&c.notes===r.notes&&c.glossary===r.glossary&&c.edition===r.edition&&c.page===r.page&&geometry(c.viewport)===r.viewport&&c.before.width===r.width&&c.before.height===r.height;
 const crop=(c,rect)=>{const [l,t,r,b]=rect;return copy(c.getContext('2d',{willReadFrequently:true}).getImageData(l,t,r-l,b-t).data);};
 const exactOld=(p)=>p.before.width===p.width&&p.before.height===p.height&&p.after.width===p.width&&p.after.height===p.height&&eqBytes(crop(p.before,p.rect),p.source)&&eqBytes(crop(p.after,p.rect),p.target);
 function clear(){epoch++;saved=null;}
 function remember(c,entries){
  clear();const generation=epoch;
  try{
   if(!input(c)||!Array.isArray(entries)||!entries.length||entries.length>24)return false;
   const width=c.before.width,height=c.before.height,r={document:c.document,pageObject:c.pageObject,section:c.section,notes:c.notes,glossary:c.glossary,edition:c.edition,page:c.page,viewport:geometry(c.viewport),width,height,before:c.before,plane:c.plane,rows:new Map()};
   for(const e of entries){
    const p=priorVectorOwners.get(e?.token);
    if(!p||p.before!==c.before||p.after!==c.after||typeof e.key!=='string'||!e.key||e.key.length>100000||r.rows.has(e.key)||!reviewedFixedBytes(e.high,true)||e.high.length<4||e.high.length>1400000||!Number.isSafeInteger(e.count)||e.count<1||!['tight','varied'].includes(e.mode)||!Number.isFinite(e.size)||e.size<=0||typeof e.current!=='function'||e.current()!==true||!p.active()||!exactOld(p))return false;
    r.rows.set(e.key,{p,high:copy(e.high),count:e.count,mode:e.mode,size:e.size,entryCurrent:e.current});
   }
   if(generation!==epoch||!identity(c,r)||[...r.rows.values()].some(({p,entryCurrent})=>entryCurrent()!==true||!p.active()||!exactOld(p))||generation!==epoch||!identity(c,r)||!c.plane)return false;
   for(const q of r.rows.values())delete q.entryCurrent; saved=r;return true;
  }catch{return false;}
 }
 function take(c){
  const r=saved,generation=++epoch;saved=null;
  if(!r)return null;
  let dwelling=true;
  const fixed=()=>{try{return dwelling=dwelling&&generation===epoch&&identity(c,r)&&matchPreviewSourcePlaneGraphicLeases(r.plane,c.plane,{before:c.before})&&identity(c,r)&&generation===epoch;}catch{return dwelling=false;}};
  if(!fixed())return null;
  const used=new Set();
  const read=({key,region,high,current,after}={})=>{
   try{
    if(used.has(key)||typeof current!=='function'||after!==c.after||!fixed())return null;
    const q=r.rows.get(key);used.add(key);
    if(!q||!same(region,q.p.rect)||!reviewedFixedBytes(high,true)||!eqBytes(copy(high),q.high)||!exactOld(q.p))return null;
    const p=q.p,source=p.source,target=p.target,ready=()=>{try{return dwelling&&generation===epoch&&identity(c,r)&&current()===true&&exactOld(p)&&eqBytes(crop(c.before,p.rect),source)&&eqBytes(copy(high),q.high)&&generation===epoch&&fixed()&&eqBytes(crop(c.before,p.rect),source)&&eqBytes(copy(high),q.high)&&exactOld(p);}catch{return false;}};
    if(!ready()||!eqBytes(crop(after,p.rect),source)||!ready()||!matchPreviewSourcePlaneGraphicLeases(r.plane,c.plane,{before:c.before,terminal:true}))return null;
    let rebound=false,committedOwner=false,verified=true;
    const rebind=(transaction,durable)=>{
     if(rebound||typeof durable!=='function')return null;rebound=true;
     try{
      const committed=readCommittedProtectedOwnerCrop(transaction);
      if(!committed||committed.canvas!==after||!same(committed.region,p.rect)||!eqBytes(copy(committed.source),source)||!eqBytes(copy(committed.target),target)||!ready()||!eqBytes(crop(after,p.rect),target)||!ready())return null;
      // Fresh private owner token is supported by the new actual transaction.
      let valid=true;const fixedNew=()=>c.before.width===r.width&&c.before.height===r.height&&after.width===r.width&&after.height===r.height&&eqBytes(crop(c.before,p.rect),source)&&eqBytes(crop(after,p.rect),target);
      const active=()=>{try{return valid=valid&&fixedNew()&&durable()===true&&fixedNew();}catch{return valid=false;}};
      if(!active()||!matchPreviewSourcePlaneGraphicLeases(r.plane,c.plane,{before:c.before,terminal:true}))return null;
      const token=Object.freeze({});priorVectorOwners.set(token,{before:c.before,after,width:r.width,height:r.height,rect:p.rect,source:copy(source),target:copy(target),active});committedOwner=true;return token;
     }catch{return null;}
    };
    const verify=()=>{try{return verified=verified&&committedOwner&&ready()&&eqBytes(crop(after,p.rect),target)&&matchPreviewSourcePlaneGraphicLeases(r.plane,c.plane,{before:c.before,terminal:true})&&eqBytes(crop(after,p.rect),target);}catch{return verified=false;}};
    return Object.freeze({source:new Uint8ClampedArray(source),target:new Uint8ClampedArray(target),count:q.count,mode:q.mode,size:q.size,rebind,verify});
   }catch{return null;}
  };
  return Object.freeze({read,close(){dwelling=false;}});
 }
 return Object.freeze({remember,take,clear});
}

// A completed direct preview can retain display custody after a later optional
// export refuses. This is a snapshot of an actually admitted owner, not a
// carrier, render generation, new paint, or Save proof.
const graphicDisplayFrames=new WeakMap();
export function bindNativeGraphicDisplayFrame(result,{before,after,owners}={}){
 try{
  if(!result||result.direct!==true||result.blob!==null||!dense(owners)||!owners.length||new Set(owners).size!==owners.length||before===after||graphicDisplayFrames.has(result))return false;
  const records=owners.map(t=>priorVectorOwners.get(t));if(records.some(r=>!r||r.before!==before||r.after!==after||!r.active()))return false;
  const width=before.width,height=before.height;if(width!==after.width||height!==after.height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))return false;
  const read=c=>copyReviewedFixedBytes(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data,true);
  const source=read(before),target=read(after);let live=true;
  const fixed=()=>{try{return live=live&&before.width===width&&before.height===height&&after.width===width&&after.height===height&&equalReviewedFixedBytes(read(before),source)&&equalReviewedFixedBytes(read(after),target);}catch{return live=false;}};
  if(!fixed()||records.some(r=>!r.active())||!fixed())return false;
  graphicDisplayFrames.set(result,{before,after,records,fixed,claimed:false});return true;
 }catch{return false;}
}
// Scheduling-only: absence of a registered physical display owner is
// enough to skip the optional retention proof. This grants no pixels.
export function hasUnclaimedNativeGraphicDisplayFrame(result,before,after){const r=graphicDisplayFrames.get(result);return !!r&&!r.claimed&&r.before===before&&r.after===after;}
export function claimNativeGraphicDisplayFrame(result,{before,after}={}){
 try{
  const r=graphicDisplayFrames.get(result);if(!r||r.claimed||r.before!==before||r.after!==after||!r.fixed()||r.records.some(x=>!x.active())||!r.fixed())return null;
  r.claimed=true;return Object.freeze({currentPixels:r.fixed,previewOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
