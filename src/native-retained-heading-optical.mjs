// A retained heading's complete independently protected native + vector
// source-only optical support. No original PDF path is removed. A proof
// only inventories precisely the crossed geometric envelopes whose actual
// paint has independently remained identical. It grants no physical paint.
import {atomicSourceProtectedGeometry,retainedHeadingProtectedOverlap} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {captureNativeProtectedNeighborPlan,prepareNativeProtectedNeighborSupport,nativeProtectedNeighborTargetCurrent} from './native-protected-neighbor-optical.mjs';
import {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent} from './native-vector-optical-protection.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const plans=new WeakMap(),proofs=new WeakMap();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const immutable=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))immutable(x);Object.freeze(v);}return v;};
const view=v=>new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
export function captureRetainedHeadingOpticalPlan({page,raw,list,view:pageView,OPS,sourceScope,selectedRaw,selectedShows,baseline,height,sourceSha,pageNumber,annotations,current,onStage}={}){
 try{
  if(page?.rotate!==0||page.pageNumber!==pageNumber||!rect(pageView)||!rect(sourceScope)||!Array.isArray(raw?.items)||!Array.isArray(selectedRaw)||!Array.isArray(selectedShows)||typeof current!=='function'||!Array.isArray(annotations)||annotations.length)return null;
  const snap=adjacentOperatorSnapshot(list),rawItems=raw.items,stamp=JSON.stringify([rawItems,pageView,sourceScope,selectedRaw,selectedShows,baseline,height,sourceSha,pageNumber,OPS,annotations]);
  if(!snap)return null;
  let valid=true;const fixed=()=>page.rotate===0&&page.pageNumber===pageNumber&&raw.items===rawItems&&adjacentOperatorSnapshot(list)?.seal===snap.seal&&JSON.stringify([rawItems,pageView,sourceScope,selectedRaw,selectedShows,baseline,height,sourceSha,pageNumber,OPS,annotations])===stamp;
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  const stage=name=>{if(!live())return false;try{onStage?.(name);}catch{}return live();};
  if(!live())return null;
  const protectedRecords=atomicSourceProtectedGeometry(raw,new Set(selectedRaw),list,pageView,OPS,{fillGeometry:true,records:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length);
  if(!protectedRecords||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!retainedHeadingProtectedOverlap({sourceScope,baseline,height,protectedRecords,raster,list,OPS})||!live())return null;
  const crossed=protectedRecords.filter(r=>overlap(r.scope,sourceScope)),vectors=crossed.filter(r=>r.kind==='vector'),natives=crossed.filter(r=>r.kind==='native');
  if(vectors.length!==1||natives.length>4||crossed.length!==vectors.length+natives.length)return null;
  // Never coalesce distinct owners merely because their conservative
  // envelopes coincide. Refine only complete, uniquely inventoried items.
  const covered=crossed.map(r=>r.scope.slice());
  if(covered.some(q=>protectedRecords.filter(r=>same(r.scope,q)).length!==1||raster.some(r=>same(q,r))))return null;
  // Empty native crossing is established by the complete current inventory,
  // not by a failed native selection. Keep every native envelope protected.
  const neighbor=natives.length?captureNativeProtectedNeighborPlan({page,raw,list,view:pageView,OPS,sourceScope,selectedRaw,selectedShows,sourceSha,pageNumber,current:live}):null;
  if(natives.length&&(!neighbor||!stage('native-plan-current'))){stage('native-plan-held');return null;}
  if(!natives.length&&!stage('native-plan-none-current'))return null;
  const vector=captureNativeVectorOpticalSelection({list,OPS,view:pageView,indices:vectors.map(r=>r.index),current:live});
  if(!vector||!stage('vector-plan-current')){stage('vector-plan-held');return null;}
  const plan=Object.freeze({sourceOnly:true,paintAuthority:false});
  plans.set(plan,{neighbor,vector,sourceSha,pageNumber,scope:immutable(sourceScope.slice()),protected:immutable([...protectedRecords.map(r=>r.scope.slice()),...raster.map(r=>r.slice())]),covered:immutable(covered),live});
  return plan;
 }catch{return null;}
}
function targetBytes(v){const clamped=reviewedFixedBytes(v,true);return clamped||reviewedFixedBytes(v)?copyReviewedFixedBytes(v,clamped):null;}
export async function prepareRetainedHeadingOpticalSupport({plan,source,cleanPdf,sourceSha,cleanSha,pageNumber,expectedOriginal,expectedClean,open,createCanvas,scale,current,signal,onStage,borrowOriginal}={}){
 try{
  const p=plans.get(plan);
  if(!p||sourceSha!==p.sourceSha||pageNumber!==p.pageNumber||typeof current!=='function')return null;
  const a=own(expectedOriginal,'renders'),b=own(expectedClean,'renders'),ra=a?.[0],rb=b?.[0],ap=own(ra,'pixels'),bp=own(rb,'pixels'),original=targetBytes(ap),clean=targetBytes(bp);
  if(!Array.isArray(a)||a.length!==1||!Array.isArray(b)||b.length!==1||!original||!clean||original.length!==clean.length)return null;
  let valid=true;const fixed=()=>own(expectedOriginal,'renders')===a&&own(expectedClean,'renders')===b&&a.length===1&&b.length===1&&a[0]===ra&&b[0]===rb&&own(ra,'pixels')===ap&&own(rb,'pixels')===bp&&reviewedFixedBytes(ap,true)&&reviewedFixedBytes(bp,true)&&equalReviewedFixedBytes(view(ap),original)&&equalReviewedFixedBytes(view(bp),clean);
  const live=()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&p.live()&&fixed()&&current()===true&&fixed()&&!signal?.aborted;}catch{return valid=false;}};
  const stage=name=>{if(!live())return false;try{onStage?.(name);}catch{}return live();};
  if(!live())return null;
  const args={source,cleanPdf,sourceSha,cleanSha,pageNumber,expectedOriginal,expectedClean,open,createCanvas,scale,current:live,signal};
  // Sequential: at most one bounded original/clean counterfactual renderer
  // is active. Each independently matches the same actual carrier baseline.
  const nativeMask=p.neighbor?await prepareNativeProtectedNeighborSupport({plan:p.neighbor,...args}):null;
  if(p.neighbor&&(!nativeMask||!stage('native-proof-current'))){stage('native-proof-held');return null;}
  const vectorMask=await prepareNativeVectorRenderedSupport({plan:p.vector,...args,borrowOriginal,borrowSourceCurrent:current,onStage:s=>stage('vector-'+s),onRefusal:reason=>stage('vector-refusal-'+reason)});if(!vectorMask||!stage('vector-proof-current')){stage('vector-proof-held');return null;}
  if(p.neighbor&&!nativeProtectedNeighborTargetCurrent(nativeMask,{target:clean,current:live})||!nativeProtectedVectorTargetCurrent(vectorMask,{target:clean,current:live})||!live())return null;
  const token=Object.freeze({sourceOnly:true,paintAuthority:false});proofs.set(token,{p,nativeMask,vectorMask,original,clean,live,held:false});return token;
 }catch{return null;}
}
// These internal exact geometry sets are source-only, not an authority to
// remove them from any final target/host/protected proof. Consumers must
// retain the optical token and independently verify the eventual actual
// target pixels; no rectangle, hash or raw frame is emitted to public UI.
export function readRetainedHeadingOpticalSource(token){
 const r=proofs.get(token);if(!r||r.held)return null;
 try{
  if(!r.live()||r.p.neighbor&&!nativeProtectedNeighborTargetCurrent(r.nativeMask,{target:r.clean,current:r.live})||!nativeProtectedVectorTargetCurrent(r.vectorMask,{target:r.clean,current:r.live})||!r.live()){r.held=true;return null;}
  return Object.freeze({sourceScope:r.p.scope,allProtectedScopes:r.p.protected,verifiedRefinableEnvelopes:r.p.covered,sourceOnly:true,paintAuthority:false});
 }catch{r.held=true;return null;}
}
export function retainedHeadingOpticalTargetCurrent(token,{target,current}={}){
 const r=proofs.get(token);if(!r||r.held)return false;
 try{
  const sealed=targetBytes(target);
  const fixed=()=>sealed&&(reviewedFixedBytes(target)||reviewedFixedBytes(target,true))&&equalReviewedFixedBytes(view(target),sealed);
  const live=()=>r.live()&&fixed()&&current()===true&&fixed()&&r.live()&&fixed();
  if(!sealed||typeof current!=='function'||!live()||r.p.neighbor&&!nativeProtectedNeighborTargetCurrent(r.nativeMask,{target:sealed,current:live})||!nativeProtectedVectorTargetCurrent(r.vectorMask,{target:sealed,current:live})||!live())return r.held=true,false;
  return true;
 }catch{return r.held=true,false;}
}

// Only exact current source witness can refine its complete list. All
// other foreign rectangles remain independently protected, in order.
export function retainedHeadingEffectiveProtectedScopes(token,{sourceScopes,protectedScopes,current}={}){
 try{
  if(!Array.isArray(sourceScopes)||sourceScopes.length!==1||!Array.isArray(protectedScopes)||typeof current!=='function')return null;
  const refs=protectedScopes.slice(),sourceRefs=sourceScopes.slice(),stamp=JSON.stringify([sourceScopes,protectedScopes]),fixed=()=>sourceScopes.length===sourceRefs.length&&sourceRefs.every((q,i)=>q===sourceScopes[i])&&protectedScopes.length===refs.length&&refs.every((q,i)=>q===protectedScopes[i])&&JSON.stringify([sourceScopes,protectedScopes])===stamp;
  const proof=readRetainedHeadingOpticalSource(token);
  if(!proof||!fixed()||!same(proof.sourceScope,sourceScopes[0])||!same(proof.allProtectedScopes,protectedScopes)||proof.verifiedRefinableEnvelopes.some(q=>protectedScopes.filter(r=>same(q,r)).length!==1)||current()!==true||!fixed()||!readRetainedHeadingOpticalSource(token)||!fixed())return null;
  const remaining=protectedScopes.filter(q=>!proof.verifiedRefinableEnvelopes.some(r=>same(q,r))).map(q=>q.slice());
  return immutable(remaining);
 }catch{return null;}
}
// Same actual protected masks must survive subsequent legitimate disjoint
// owner merges. Never substitute a detached frame for the live canvas.
export function captureRetainedHeadingHostScopeCurrent({token,scopeCurrent,readActual}={}){
 let valid=true;return ()=>{if(!valid)return false;try{
  if(typeof scopeCurrent!=='function'||typeof readActual!=='function'||scopeCurrent()!==true)return valid=false;
  const actual=targetBytes(readActual());if(!actual||!retainedHeadingOpticalTargetCurrent(token,{target:actual,current:scopeCurrent}))return valid=false;
  const last=readActual();return valid=(reviewedFixedBytes(last)||reviewedFixedBytes(last,true))&&equalReviewedFixedBytes(view(last),actual);
 }catch{return valid=false;}};
}
