import {hostNativePhaseObserver} from './pdf-native-host-observation.mjs';
import {workerNativeHostProofLock} from './pdf-native-final-review.mjs';
import {copyAndPaintFractionalNativeRegion,fractionalRegionOriginalMatches,verifyFractionalNativePresentation} from './pdf-native-fractional-region.mjs';
import {reopenVerifiedFractionalOriginal,releaseFractionalHostOriginal} from './pdf-native-fractional-crop.mjs';
import {produceLocalNativeReplacement} from './pdf-native-local-provider.mjs';
import {matchesNativeReviewDeadline} from './pdf-native-review-budget.mjs';
import {boundedNativeWorkerRequest} from './pdf-native-ordinary-worker-request.mjs';

const attemptedJobs=new WeakSet();
const maxSource=8*1024*1024,maxArchive=8*1024*1024,minRemaining=300;
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const keys=(o,allowed)=>o&&typeof o==='object'&&Object.keys(o).every(k=>allowed.includes(k));
const list=(a,n)=>Array.isArray(a)&&a.length>0&&a.length<=n&&Object.keys(a).length===a.length;
function boundedRecipeKeys(plan,units){
 const unit=u=>keys(u,['text','boxes'])&&list(u.boxes,24)&&u.boxes.every(b=>keys(b,['text','x','y','w','h']));
 return keys(plan,['pageNumber','pageCount','source','localized','code','markedPath','scope','placement','unit','segments'])&&
  list(plan.scope,4)&&keys(plan.placement,['x','y','size'])&&unit(plan.unit)&&
  list(plan.segments,3)&&plan.segments.every(segment=>keys(segment,['text','role']))&&list(units,192)&&units.every(unit);
}


// Default-off proof primitive. Bind exactly the same renderer function used
// by the host's original view. Production is not wired to this factory.
export function createSameHostNativeReproof({open,createCanvas,OPS,onPhase}={}){
 const DetachedCanvas=globalThis.OffscreenCanvas;
 if(typeof open!=='function'||typeof createCanvas!=='function'||!OPS||typeof DetachedCanvas!=='function')return null;
 const note=hostNativePhaseObserver(onPhase);
 let busy=false;
 return async function review({source,workerReview,plan,allPageUnits,renderer,signal,remaining}={}){
  const lock=workerNativeHostProofLock(workerReview);
  if(busy||renderer!==open||!lock||lock.renderer!==renderer||lock.signal!==signal||lock.remaining!==remaining||
     !matchesNativeReviewDeadline(signal,remaining)||attemptedJobs.has(signal)||
     !(source instanceof Uint8Array)||source.length<14||source.length>maxSource||
     !plan||plan.source!==lock.source||plan.localized!==lock.localized||plan.pageNumber!==lock.pageNumber||
     plan.pageCount!==lock.pageCount||!same(plan.scope,lock.scope)||!Array.isArray(allPageUnits)||allPageUnits.length>1024)return null;
  const alive=()=>{
   const left=remaining();
   return matchesNativeReviewDeadline(signal,remaining)&&left>0&&(left===Infinity||Number.isFinite(left)&&left<=9000);
  };
  busy=true;
  let fractionalOriginalWitness;
  try{
   if(!alive()||remaining()<minRemaining||!boundedRecipeKeys(plan,allPageUnits))return null;
   const normalized=boundedNativeWorkerRequest({source,sourceSha:lock.sourceSha,plan,allPageUnits,
    renderMode:'opaque',fractionalPreview:true},lock.version);
   if(!normalized||JSON.stringify([normalized.plan,normalized.allPageUnits])!==lock.recipeKey||
      await hash(normalized.source)!==lock.sourceSha||!alive()||attemptedJobs.has(signal))return null;
   attemptedJobs.add(signal);note('host-admitted');
   const {source:sourceSnapshot,plan:use,allPageUnits:units}=normalized;
   let original=await reopenVerifiedFractionalOriginal({source:sourceSnapshot,sourceSha:lock.sourceSha,scope:lock.scope,
    pageNumber:lock.pageNumber,pageCount:lock.pageCount,open,createCanvas,signal,fullOnMismatch:true,captureHostWitness:true});
   fractionalOriginalWitness=original?.hostWitness;
   if(!fractionalOriginalWitness||!alive())return null;
   note('host-original-reopened');
   let edge;
   const view={sourceSha:lock.sourceSha,finalSha:lock.finalSha,page:lock.pageNumber,width:original.width,height:original.height,
    transform:original.transform,scope:original.crop};
   if(fractionalRegionOriginalMatches(lock.token,view,original.rgba)!==false||remaining()<minRemaining)return null;
   note('host-original-mismatch');
   // Drop the displayed copy. The opaque single-use lease allows reuse
   // only of the independently reopened same-host original. The handoff
   // still checks the actual live view and all candidate/neighbor pixels.
   original=null;
   let peakArchive=0;
   const candidate=await produceLocalNativeReplacement({source:sourceSnapshot,sourceSha:lock.sourceSha,plan:use,allPageUnits:units,
    open,createCanvas,OPS,signal,opaquePaperReview:true,fractionalPreview:true,fractionalOriginalWitness,
    onMemory:r=>{peakArchive=Math.max(peakArchive,r.peak);},
    onPhase:phase=>note('host-'+phase),
    onFractional:r=>{edge=r;note('host-fractional-proved');}});
   if(!alive()||!edge||!candidate||candidate.binding.finalSha!==lock.finalSha||
      peakArchive>maxArchive||edge.view.width!==view.width||edge.view.height!==view.height||
      !same(edge.view.transform,view.transform)||!same(edge.view.scope,view.scope))return null;
   note('host-candidate-matched');
   // Constrain the output to private preview placement. Do not rebrand the
   // independently reviewed Worker Save or allow unrelated renderer use.
   const exactView=Object.freeze({...view,
    transform:Object.freeze(view.transform.slice()),scope:Object.freeze(view.scope.slice())});
   let available=true;
   return Object.freeze({peakArchive,commit(request={}){
    // Never accept a target from the caller. Production must not route a
    // displayed canvas through any partially completed write sequence.
    if(!request||typeof request!=='object'||'target' in request)return null;
    const {source,renderer,shouldStop}=request;
    if(!available||renderer!==open||typeof shouldStop!=='function'||!alive()||
       globalThis.OffscreenCanvas!==DetachedCanvas)return null;
    available=false;
    let canvas,context,timer;
    let staged=false;
    const dispose=()=>{
     clearTimeout(timer);signal.removeEventListener('abort',dispose);
     const hidden=canvas;canvas=null;context=null;
     try{if(hidden)hidden.width=hidden.height=1;}catch{/* keep discarded even if the backend is closed */}
    };
    try{
     // A stopped/expired view must not even read the source context.
     const stopped=()=>!alive()||shouldStop()||!alive();
     if(stopped())return null;
     const sourceCanvas=source?.canvas;
     const stop=()=>stopped()||source?.canvas!==sourceCanvas;
     if(!sourceCanvas||stop())return null;
     const target=new DetachedCanvas(view.width,view.height);
     if(!(target instanceof DetachedCanvas)||target===sourceCanvas||target.ownerDocument||target.parentNode||target.isConnected)return null;
     canvas=target;
     context=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
     if(!context||context.canvas!==canvas)return null;
     const args={receipt:edge.receipt,view:exactView,source,target:context,signal};
     const pixels=copyAndPaintFractionalNativeRegion({...args,shouldStop:stop});
     if(!pixels||stop())return null;
     signal.addEventListener('abort',dispose,{once:true});
     timer=setTimeout(dispose,remaining());
     staged=true;note('host-stage-painted');
     // No canvas access until an explicit same-view synchronous handoff.
     // Revalidate the whole frame: even exterior changes in the live source
     // after paint must invalidate this specific staged image.
     let taking=false;
     return Object.freeze({take(current={}){
      if(taking||!canvas||!context)return null;
      // Claim before evaluating any caller property or callback. Reentrant
      // take cannot consume; reentrant discard can only revoke this claim.
      taking=true;
      const stagedCanvas=canvas,stagedContext=context;
      const owned=()=>canvas===stagedCanvas&&context===stagedContext;
      try{
       const currentGuard=current?.shouldStop;
       if(current?.source!==source||current.renderer!==open||typeof currentGuard!=='function'||!owned())return null;
       const privateStop=()=>!owned()||!alive()||source.canvas!==sourceCanvas;
       if(privateStop()||shouldStop()||privateStop()||currentGuard.call(current)||privateStop())return null;
       // No caller-supplied view callbacks after the final pixel scan starts.
       // The captured source/stage are trusted native rendering contexts;
       // their readback, the private lease and stage ownership stay checked.
       if(!verifyFractionalNativePresentation({...args,shouldStop:privateStop})||privateStop())return null;
       canvas=null;context=null;note('host-stage-adopted');
       return Object.freeze({canvas:stagedCanvas,pixels:pixels.pixels,runs:pixels.runs});
      }catch{return null;}
      finally{dispose();}
     },discard:dispose});
    }catch{return null;}
    finally{if(!staged)dispose();}
   }});
  }catch{return null;}
  finally{if(fractionalOriginalWitness)releaseFractionalHostOriginal(fractionalOriginalWitness);busy=false;}
 };
}
