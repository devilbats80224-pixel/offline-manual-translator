import {fo13CurrentNativeStrokeInventory} from './fo13-source-stroke-inventory.mjs';
import {createAdaptiveTransparentRendererReceipts} from './adaptive-transparent-renderer-receipts.mjs';
import {readAdaptiveParagraphSource,ordinaryUniformAuthoredSourceMatches,ordinaryNeutralRecordedSourceCurrent,ordinaryExactLiteralRecordedSourceCurrent} from './native-ordinary-primary-adaptive-source.mjs';
import {readRecoveredAuthoredInkPolicy} from './pdf-adaptive-paragraph-style.mjs';
import {bindRecoveredNativeDisplayShows,recoveredNativeDisplayTaskFinished,beginAdaptiveRecordedRender,finishAdaptiveRecordedRender} from './native-recovered-display-binding.mjs';
import {readAdaptivePreviewSourceForRender} from './adaptive-preview-source-session.mjs';
import {prepareAdaptiveDisjointSourceCohort} from './pdf-adaptive-disjoint-source-cohort.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {adaptiveDrawImageOps,copyAdaptiveOpticalImagePage,consumeAdaptiveOpticalGraphImageCopies} from './native-original-resource-preservation.mjs';
export {copyAdaptiveOpticalImagePage} from './native-original-resource-preservation.mjs';
import {disjointFitWireRequest,disjointFitWireProof} from './pdf-native-disjoint-fit-wire.mjs';
import {exactMixedCarrierReadback,mixedCarrierLineReceipt} from './pdf-native-mixed-member-fit.mjs';
import {prepareAtomicPrimaryNativeSource,atomicPrimaryNativeSourceCurrent,prepareAtomicPrimaryNativeSourceVisibility,atomicPrimaryNativeSourceVisibilityCurrent} from './pdf-native-primary-group-source.mjs';
import {proveAtomicDefaultSourceRemoval} from './pdf-native-atomic-removal-proof.mjs';
import {paintAtomicPrimaryMixedCandidate,verifyMixedCarrierOccurrenceReadback,measureAtomicPrimaryMemberLines} from './pdf-native-mixed-primary-carrier.mjs';
import {sameAtomicPrimaryResourceSubset,sameAtomicPrimaryNonselectedPages} from './pdf-native-resource-witness.mjs';
import {samePreservedRasterOriginalSubset} from './pdf-preserved-raster-resource-closure.mjs';
import {bindFo13ProtectedTileGeometry,fo13NativeEdition,fo13CanonicalSource,fo13CanonicalTarget,fo13NativeScopes,fo13LineHashes,fo13OperatorGroups,fo13RasterSHA,fo13TargetParts,exactFo13NativeRequest,fo13ProtectedOverlap,fo13RasterBounds,sealFo13Source,sameFo13Source,fo13Page4Source,fo13Page4Target,fo13Page4Scope,fo13Page4Operators,fo13Page4RasterBounds,fo13Page4RasterSHA,exactFo13Page4Request,fo13ExteriorStrokeScope} from './public-fo13-native-binding.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading} from './public-technical-phrases.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {boundedSourceSHA256 as textSHA} from './bounded-source-sha.mjs';
import {PDFDocument,PDFArray,PDFDict,PDFName,PDFNumber,PDFRef,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {verifyDualBomWorkerRows} from './public-dual-bom-worker-proof.mjs';
import {exactDualBomScopes} from './public-dual-bom-descriptor.mjs';
import {sameTelOriginalResourceSubset,sameFo13OriginalResourceSubset,sameFo13NonselectedPages} from './pdf-native-resource-witness.mjs';
import {isVerifiedTelComposite,telCompositeBytes,telCompositeEdition,telCompositeScopes,exactTelCompositeFit} from './public-tel-composite.mjs';
import {isVerifiedLegacyPrimarySingleTarget,verifyLegacyPrimarySingleWorker,legacyPrimarySingleWire} from './native-legacy-primary-single.mjs';
import {isVerifiedNativeContextualTarget} from './native-contextual-worker-proof.mjs';
import {fenceDisplayScope,fenceJointDisplayScopes} from './display-neighbor-fence.mjs';
// A display-oriented native replacement is staged locally only after typed
// source reading, exact original glyph/ink/font binding, source stream
// omission, transparent CJK foreground and final independent readback.
import {nativeContextualDisplayFrame,nativeDisplayFrame,sourceInkFont} from './native-artwork-source.mjs';
import {prepareNativeFitDisjointSource,nativeFitDisjointSourceCurrent,readNativeFitDisjointOmission} from './native-fit-disjoint-source.mjs';
import {nativeRasterHeadingReproof} from './native-raster-heading-reproof.mjs';
import {prepareDisplayBoundPageOmission,preparePreservedRasterSourceOmission,reviewedSingletonSelectedRawSHAs,reviewedSingletonSelectedRawSnapshot} from './pdf-native-scoped-omission.mjs';
import {prepareTrailingUrlNativeOmission,readTrailingUrlNativeSourcePlan} from './native-trailing-url-omission.mjs';
import {currentTrailingUrlReading} from './public-trailing-url-host-intent.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {proveMixedTrailingUrlPixels,verifyMixedTrailingUrlTranscript} from './pdf-native-mixed-url-contract.mjs';
import {splitNativeFromWhitePage,adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers,paintScopedPageCjkCandidate,appendScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {readScopedNativePlan} from './pdf-native-scoped-literals.mjs';
import {blankCaptionStart,quietMaterialTile} from './pdf-native-scoped-replacement.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {renderText,parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),flat=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
const number=x=>Number.isFinite(x)&&Math.abs(x)<16384;
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const matrix=rotation=>({0:[1,0,0,1],90:[0,1,-1,0],180:[-1,0,0,-1],270:[0,-1,1,0]})[rotation];
function range(points){return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];}
function scopeFromFrame(frame,viewport){
 // A two-pixel safety halo accommodates glyph antialiasing while the
 // independent native item/neighbor and final-pixel checks keep it bounded.
 const [l,t,r,b]=frame.rect,[L,T,R,B]=[l-2,t-2,r+2,b+2];
 return range([[L,T],[L,B],[R,T],[R,B]].map(q=>viewport.convertToPdfPoint(...q)));
}
function nativeItemBounds(item){
 const t=item?.transform,w=item?.width,h=item?.height;
 if(!Array.isArray(t)||t.length!==6||!t.every(number)||![w,h].every(number)||w<=0||h<=0)return null;
 const [a,b,c,d,x,y]=t,n=Math.hypot(a,b),v=Math.hypot(c,d);
 if(!n||!v)return null;
 return range([[0,-h*.22],[w,-h*.22],[0,h*.88],[w,h*.88]].map(([u,t])=>[x+a*u/n+c*t/v,y+b*u/n+d*t/v]));
}
// Exact trailing-URL proof only: initialize the fresh destination as
// alpha-enabled sRGB before PDF.js asks for its default opaque context.
// Browser substituted font fillText may use RGB subpixel antialiasing on an
// opaque destination. We do not convert or normalize any source pixels;
// independently render every original/clean/visible/final plane with the
// same white backing and require the existing exact per-channel proof.
export function prepareTrailingUrlRasterContext(canvas){
 try{
  const ctx=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
  const a=ctx?.getContextAttributes?.();
  if(!ctx||a?.alpha!==true||a.colorSpace!=='srgb'||ctx!==canvas.getContext('2d'))return null;
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);
  return ctx;
 }catch{return null;}
}
export async function readPage(open,bytes,pageNumber,createCanvas,signal,whiteBackedAlpha=false,includeRawItems=false,onStage,preparePage){
 return readPageScales(open,bytes,pageNumber,createCanvas,signal,whiteBackedAlpha,includeRawItems,onStage,preparePage,[1,1.5],2_000_000);
}
// Only the separate reviewed-singleton candidate can call this one-scale
// readback. Original normal and dual renderer bounds are unchanged.
export async function readReviewedSingletonPageAtScale(open,bytes,pageNumber,createCanvas,signal,scale,onStage,preparePage){
 if(![1,1.8,2.7,4,5].includes(scale))return null;
 return readPageScales(open,bytes,pageNumber,createCanvas,signal,false,true,onStage,preparePage,[scale],13_000_000);
}
// Browser host default-font proof only. Reuse the existing independent
// white-backed alpha sRGB renderer rather than trying to accept arbitrary
// RGB fringes from an opaque destination. Source and target bytes are not
// changed, and the full strict ink/exterior/protected proof is unchanged.
export function prepareReviewedSingletonHostRasterContext(canvas){
 return prepareTrailingUrlRasterContext(canvas);
}
// The selected normal direct adaptive lane must use the same fresh
// white-backed alpha/sRGB surface as its independent physical proof,
// BEFORE PDF.js can fix a fresh source canvas to its default no-alpha
// context. No other direct rendering mode changes. An incompatible
// existing context refuses only adaptive Preview, not ordinary fallback.
export function prepareAdaptiveOrdinaryHostRasterPair({before,after,selected,current}={}){
 try{
  if(selected!==true)return 'not-selected';
  if(!before||!after||before===after||before.width!==after.width||before.height!==after.height||typeof current!=='function'||current()!==true)return 'held';
  const a=prepareReviewedSingletonHostRasterContext(before);if(!a||current()!==true)return 'held';
  const b=prepareReviewedSingletonHostRasterContext(after);return b&&current()===true?'current':'held';
 }catch{return 'held';}
}
export async function readReviewedSingletonHostPageAtScale(open,bytes,pageNumber,createCanvas,signal,scale,onStage){
 if(![1,1.8,2.7,4,5].includes(scale))return null;
 return readPageScales(open,bytes,pageNumber,createCanvas,signal,true,true,onStage,undefined,[scale],13_000_000);
}
// Actual web viewport only; never an admissible native Save scale.
const reviewedVisiblePreviewFrameGeometry=new WeakMap();
// Preview follows its actual mounted viewport. Keep only positive, exactly
// representable dimensions; allocation/render failure is a real hold, not
// a nominal zoom or side-length limit. Native Save proof scales stay fixed.
const actualViewportGeometry=(w,h)=>Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>0&&h>0&&Number.isSafeInteger(w*h*4);
const visibleByteGeometry=Number.MAX_SAFE_INTEGER/4;
const allocateVisibleCanvas=(createCanvas,w,h)=>{if(!actualViewportGeometry(w,h))throw Error('visible-preview-bounds');const c=createCanvas(w,h);if(!c||c.width!==w||c.height!==h)throw Error('visible-preview-allocation');return c;};
const positivePaintedSize=row=>Number.isFinite(row?.placement?.size)&&row.placement.size>0;
// Only the actual independently opened PDF.js page can mint this viewport
// geometry. Source/clean frame buffers are still independently sealed by
// the vacancy and physical compositor; no supplied transform is authority.
export function readReviewedVisiblePreviewFrameGeometry(frame){
 try{const r=reviewedVisiblePreviewFrameGeometry.get(frame);return r?.current()===true?r.view:null;}catch{return null;}
}
export async function readReviewedVisiblePreviewPageAtScale(open,bytes,pageNumber,createCanvas,signal,scale,onStage){
 if(!Number.isFinite(scale)||scale<=0)return null;
 const boundedCanvas=(w,h)=>allocateVisibleCanvas(createCanvas,w,h);
 try{return await readPageScales(open,bytes,pageNumber,boundedCanvas,signal,true,true,onStage,undefined,[scale],visibleByteGeometry,null,null,true);}catch{return null;}
}
// The already independently authenticated target-only glyph layer uses one
// immutable PDF.js parse for four/five real separate Canvas renders. No
// original/clean document, native Save, or other source route uses this.
export async function readReviewedVisibleGlyphLayerPagesAtScale({open,bytes,createCanvas,signal,scale,colored=false,current}={}){
 let task;try{
  if(typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!reviewedFixedBytes(bytes)||!bytes.length||!Number.isFinite(scale)||scale<=0)return null;
  const sealed=copyReviewedFixedBytes(bytes),numbers=colored===true?[1,2,2,3,4]:[1,2,2,3],count=colored===true?4:3;
  let valid=true;const live=async()=>{try{return valid=valid&&!signal?.aborted&&equalReviewedFixedBytes(bytes,sealed)&&await current()===true&&!signal?.aborted&&equalReviewedFixedBytes(bytes,sealed);}catch{return valid=false;}};
  if(!await live())return null;
  task=open(copyReviewedFixedBytes(sealed));const doc=await task.promise;
  if(doc.numPages!==count||!await live())return null;
  const seen=new WeakSet(),boundedCanvas=(w,h)=>{const c=allocateVisibleCanvas(createCanvas,w,h);if(seen.has(c))throw Error('visible-preview-canvas-alias');seen.add(c);return c;},results=[];
  // The preceding post-read fence is also the next pre-read fence:
  // no caller callback or await occurs between these two points.
  for(const number of numbers){
   const q=await readPageScales(open,sealed,number,boundedCanvas,signal,true,true,undefined,undefined,[scale],visibleByteGeometry,null,null,true,{doc});
   if(!q||q.pages!==count||q.renders.length!==1||q.rawItems.length!==0||!await live())return null;
   results.push(q);
  }
  await task.destroy();task=null;
  return await live()?results:null;
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
}
// Ordinary direct Preview's tiny authored glyph PDF has three independent
// combined/mask pages and one isolated target row per remaining page.
// Parse once, stream the actual independent target row render, never keep
// all row raster copies or open/copy the original PDF as a target variant.
export async function prepareAdaptiveDirectGlyphLayerRenderSession({open,layer,createCanvas,signal,scale,rows,view,transform,current}={}){
 let task,owned=false;
 try{
  if(typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||typeof layer?.current!=='function'||!reviewedFixedBytes(layer.bytes)||!Number.isSafeInteger(rows)||rows<1||rows>24||!Array.isArray(view)||view.length!==4||!Array.isArray(transform)||transform.length!==6||!Number.isFinite(scale)||scale<=0)return null;
  const bytes=layer.bytes,sealed=copyReviewedFixedBytes(bytes),v=view.slice(),t=transform.slice(),count=rows+3,seen=new WeakSet();let valid=true,closed=false,next=0;
  const fixed=()=>!closed&&!signal?.aborted&&layer.bytes===bytes&&equalReviewedFixedBytes(bytes,sealed)&&same(view,v)&&same(transform,t);
  const live=()=>{try{return valid=valid&&fixed()&&layer.current()===true&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;task=open(copyReviewedFixedBytes(sealed));const doc=await task.promise;if(doc.numPages!==count||!live())return null;
  const boundedCanvas=(w,h)=>{const c=allocateVisibleCanvas(createCanvas,w,h);if(seen.has(c))throw Error('direct-layer-canvas-alias');seen.add(c);return c;};
  const read=async number=>{if(!live())return null;const q=await readPageScales(open,sealed,number,boundedCanvas,signal,true,true,undefined,undefined,[scale],visibleByteGeometry,null,null,true,{doc});return q&&q.pages===count&&q.rotation===0&&same(q.view,v)&&q.renders.length===1&&q.rawItems.length===0&&same(q.renders[0].viewportTransform,t)&&live()?q.renders[0]:null;};
  const a=await read(1),b=a&&await read(2),black=b&&await read(3);if(!a||!b||!black||!live())return null;
  const close=async()=>{if(closed)return;closed=true;const q=task;task=null;await q?.destroy().catch(()=>{});};
  const readIsolated=async i=>{if(i!==next||i<0||i>=rows||!live())return null;next++;return read(i+4);};
  owned=true;return Object.freeze({combined:Object.freeze([a,b,black]),current:live,readIsolated,close});
 }catch{return null;}finally{if(!owned&&task)await task.destroy().catch(()=>{});}
}
// Actual original PDF.js text-show paint support at the same Preview
// viewport. Raw operands are rebound before rendering; the renderer's
// conservative recorded glyph bounds, including its own clip transform,
// are not inferred from text widths or the derivative PDF.
export async function readAdaptiveAuthoredSourcePageAtScale(open,bytes,pageNumber,createCanvas,signal,scale,proof,onStage){
 if(!Number.isFinite(scale)||scale<=0||!proof)return null;
 const boundedCanvas=(w,h)=>allocateVisibleCanvas(createCanvas,w,h);
 try{return await readPageScales(open,bytes,pageNumber,boundedCanvas,signal,true,true,onStage,undefined,[scale],visibleByteGeometry,proof);}catch{return null;}
}

// A recorded authored Preview readback may retain its own independently
// opened PDF.js page for exactly one same-scale full-viewport source filter.
// No parsed page or canvas is exposed through the readback; callers cannot
// substitute an ordinary frame or skip the original authored render.
const retainedAdaptiveAuthoredReadbacks=new WeakMap(),issuedAdaptiveAuthoredReadbacks=new WeakSet();
// Read the actual recorded original already retained by this exact
// source carrier. Borrowing never transfers the parser or grants paint;
// the neighbor counterfactual must still independently render every owner.
export function borrowRetainedAdaptiveAuthoredOriginalBaseline(readback,{source,sourceSha,pageNumber,scale,current}={}){
 try{
  const r=retainedAdaptiveAuthoredReadbacks.get(readback),n=r?.native;
  if(!r||!n?.raw||!n.displayBinding||!n.recordProof||r.source!==source||r.proof.sourceSha!==sourceSha||r.pageNumber!==pageNumber||r.scale!==scale||r.current!==current||typeof current!=='function'||!r.live()||!n.current())return null;
  const page=r.page,vp=r.vp,display=n.recordProof.display,record=n.recordProof.record,pixels=readback.renders[0].pixels,raw=n.raw,list=n.list,valid=()=>{try{return retainedAdaptiveAuthoredReadbacks.get(readback)===r&&r.live()&&n.current()&&n.recordProof.display===display&&n.recordProof.record===record&&page.recordedBBoxes===record&&readback.renders[0].pixels===pixels&&current()===true;}catch{return false;}};
  return valid()?Object.freeze({page,vp,raw,list,display,recordProof:n.recordProof,pixels,current:valid,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
export async function releaseRetainedAdaptiveAuthoredReadback(readback){
 const r=retainedAdaptiveAuthoredReadbacks.get(readback);if(!r)return;
 retainedAdaptiveAuthoredReadbacks.delete(readback);r.valid=false;
 if(!r.sharedSource)try{r.page.cleanup();}finally{await r.task?.destroy().catch(()=>{});}
}
export async function readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,pageNumber,createCanvas,signal,scale,proof,current,onStage,sourceSession=null){
 try{
  if(!reviewedFixedBytes(source)||!Number.isFinite(scale)||scale<=0||!proof||typeof current!=='function')return null;
  const sealed=copyReviewedFixedBytes(source);let valid=true;
  const sourceCurrent=()=>{try{return valid=valid&&!signal?.aborted&&equalReviewedFixedBytes(source,sealed)&&current()===true&&equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
  if(!sourceCurrent()||await hash(sealed)!==proof.sourceSha||!sourceCurrent())return null;
  const shared=sourceSession?await readAdaptivePreviewSourceForRender(sourceSession,{source,page:pageNumber,edition:proof.sourceSha}):null;if(sourceSession&&!shared)return null;
  const boundedCanvas=(w,h)=>allocateVisibleCanvas(createCanvas,w,h);
  const retain=(readback,task,page,vp,operators)=>{
   const frame=readback.renders[0],pixels=frame.pixels,point=frame.point,w=frame.w,h=frame.h,transform=vp.transform.slice();
   if(readback.renders.length!==1||!reviewedFixedBytes(pixels,true)||pixels.length!==w*h*4||!Array.isArray(frame.sourcePaintSupport))return false;
   const frameBytes=copyReviewedFixedBytes(pixels,true),stamp=JSON.stringify([readback.items,readback.nativeItems,readback.rawItems,readback.pages,readback.view,readback.rotation,frame.sourcePaintSupport,frame.sourceDecorationPaintSupport,frame.viewportTransform]);
   const fixed=()=>readback.renders.length===1&&readback.renders[0]===frame&&frame.pixels===pixels&&frame.point===point&&frame.w===w&&frame.h===h&&reviewedFixedBytes(pixels,true)&&equalReviewedFixedBytes(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength),frameBytes)&&same(vp.transform,transform)&&JSON.stringify([readback.items,readback.nativeItems,readback.rawItems,readback.pages,readback.view,readback.rotation,frame.sourcePaintSupport,frame.sourceDecorationPaintSupport,frame.viewportTransform])===stamp;
   // The exact original getOperatorList() was already independently read
   // before painting. Retain only that genuine private list and its exact
   // own-data seal; no extra document/parser or synthetic metadata.
   let native=null,operatorValid=true;
   if(operators){const {list,seal,current:rawCurrent,displayBinding,recordProof,raw}=operators,own=(k)=>Object.getOwnPropertyDescriptor(list,k)?.value,fn=own('fnArray'),args=own('argsArray');
    const operatorCurrent=()=>{try{return operatorValid=operatorValid&&own('fnArray')===fn&&own('argsArray')===args&&(rawCurrent?rawCurrent():adjacentOperatorSnapshot(list)?.seal===seal);}catch{return operatorValid=false;}};
    if(!operatorCurrent())return false;native=Object.freeze({list,raw,current:()=>operatorCurrent()&&(!displayBinding||displayBinding.current()&&recordProof?.current()),displayBinding,recordProof});
   }
   const r={source,sealed,proof,current,pageNumber,scale,task,page,vp,native,sharedSource:shared,valid:true,live:null};
   // Every actual async/stage boundary of the retained source filter
   // invokes this same baseline live fence. Check the exact full original
   // operator snapshot before and after its external source callback;
   // observed drift is sticky, never reparse or substitute a fresh list.
   const structural=()=>fixed()&&(!native||native.current())&&(!shared||shared.leaseCurrent()===true);
   r.live=()=>{try{return r.valid=r.valid&&structural()&&sourceCurrent()&&structural();}catch{return r.valid=false;}};
   if(!r.live())return false;retainedAdaptiveAuthoredReadbacks.set(readback,r);issuedAdaptiveAuthoredReadbacks.add(readback);return true;
  };
  const stage=s=>{if(sourceCurrent()){try{onStage?.(s);}finally{sourceCurrent();}}};
  const readback=await readPageScales(open,sealed,pageNumber,boundedCanvas,signal,true,true,stage,undefined,[scale],visibleByteGeometry,proof,retain,false,null,shared);
  if(!readback||!retainedAdaptiveAuthoredReadbacks.get(readback)?.live()){await releaseRetainedAdaptiveAuthoredReadback(readback);return null;}return readback;
 }catch{return null;}
}

// PDF.js independently executes the original operator list, suppressing
// only the proven line's selected showText indices. Every callback for a
// selected operator must match the exact native opcode and occur once.
function bindAdaptiveSourceOperationsFilterExact(indices,operatorCount,showOpCode,allowEmpty=false,limit=24){
 try{
  if(!Array.isArray(indices)||!indices.length&&!allowEmpty||indices.length>limit||!Number.isSafeInteger(operatorCount)||operatorCount<1||operatorCount>6000||!Number.isSafeInteger(showOpCode)||indices.some((v,i)=>!Number.isSafeInteger(v)||v<0||v>=operatorCount||i&&v<=indices[i-1]))return null;
  const wanted=new Set(indices),seen=new Set(),seenAll=new Set();let valid=true;
  return Object.freeze({filter(i,list){
   if(!valid||!Number.isSafeInteger(i)||i<0||i>=operatorCount||!Array.isArray(list?.fnArray)||i>=list.fnArray.length){valid=false;return false;}
   seenAll.add(i);if(!wanted.has(i))return true;
   if(seen.has(i)||list.fnArray[i]!==showOpCode){valid=false;return false;}
   seen.add(i);return false;
  },current:()=>valid,complete:()=>valid&&seen.size===wanted.size&&seenAll.size===operatorCount});
 }catch{return null;}
}

export function bindAdaptiveSourceOperationsFilter(indices,operatorCount,showOpCode,allowEmpty=false){
 return bindAdaptiveSourceOperationsFilterExact(indices,operatorCount,showOpCode,allowEmpty,24);
}

// Suppress selected native fill paint without skipping its showText
// operation: native glyph advance, transform and text state still run.
// Restore the exact Canvas alpha before every next original operation.
function bindAdaptiveAlphaFilter(f,indices,context){
 if(!f||!context)return null;
 const selected=new Set(indices);let saved=null,valid=true;
 const restore=()=>{try{if(saved===null)return valid;const prior=saved;saved=null;if(context.globalAlpha!==0)valid=false;context.globalAlpha=prior;return valid=valid&&context.globalAlpha===prior;}catch{return valid=false;}};
 return Object.freeze({filter(i,list){
  if(!restore())return false;
  const normal=f.filter(i,list);
  if(!f.current())return valid=false;
  if(normal)return true;
  if(!selected.has(i))return valid=false;
  try{const a=context.globalAlpha;if(!Number.isFinite(a)||a<=0||a>1)return valid=false;saved=a;context.globalAlpha=0;return valid=context.globalAlpha===0;}catch{return valid=false;}
 },complete:()=>restore()&&valid&&f.complete(),restore});
}

export function bindAdaptiveAlphaPaintFilter(indices,operatorCount,showOpCode,context){
 return bindAdaptiveAlphaFilter(bindAdaptiveSourceOperationsFilter(indices,operatorCount,showOpCode),indices,context);
}
// Recovered whole native source has already established exact selected raw
// hashes/complete display list and the existing whole source slot budget.
// No separate 24-show line cap; every selected show and every operation
// must still complete the exact private filter.
export function bindAdaptiveRecoveredAlphaPaintFilter(indices,operatorCount,showOpCode,context){
 return bindAdaptiveAlphaFilter(bindAdaptiveSourceOperationsFilterExact(indices,operatorCount,showOpCode,false,332),indices,context);
}

// Separate cohort route: every source group retains the original per-line
// count/identity limit; the exact union may include multiple disjoint lines.
export function bindAdaptiveGroupedAlphaPaintFilter(groups,operatorCount,showOpCode,context){
 try{
  if(!Array.isArray(groups)||groups.length<2||groups.length>24||groups.some(g=>!Array.isArray(g)||!g.length||g.length>24||g.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=operatorCount||i&&n<=g[i-1])))return null;
  const flat=groups.flat(),indices=flat.slice().sort((a,b)=>a-b);if(new Set(indices).size!==indices.length)return null;
  return bindAdaptiveAlphaFilter(bindAdaptiveSourceOperationsFilterExact(indices,operatorCount,showOpCode,false,24*24),indices,context);
 }catch{return null;}
}

// The independently recorded source support defines the integer viewport
// crop; unfiltered crop pixels must exactly equal the original full frame.
// Subsequent isolated crops can only replace pixels inside that same
// rect. The full-frame exterior is copied from the original, never drawn.
export function prepareAdaptiveSourceCrop({original,scopes}={}){
 try{
  const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;},w=own(original,'w'),h=own(original,'h'),pixels=own(original,'pixels'),point=own(original,'point'),view=p=>reviewedFixedBytes(p,true)?new Uint8Array(p.buffer,p.byteOffset,p.byteLength):null;
  if(!actualViewportGeometry(w,h)||!reviewedFixedBytes(pixels,true)||pixels.length!==w*h*4||typeof point!=='function'||!Array.isArray(scopes)||!scopes.length||scopes.length>24)return null;
  const sealed=copyReviewedFixedBytes(pixels,true),scopeSnapshot=scopes.map(q=>{if(!Array.isArray(q)||q.length!==4||q.some(x=>!Number.isFinite(x))||q[0]>=q[2]||q[1]>=q[3])throw Error('scope');return q.slice();}),points=scopeSnapshot.flatMap(q=>[[q[0],q[1]],[q[2],q[3]]].map(x=>point(...x)));
  if(points.some(q=>!Array.isArray(q)||q.length!==2||q.some(x=>!Number.isFinite(x)))||!equalReviewedFixedBytes(view(pixels),sealed)||!same(scopeSnapshot,scopes))return null;
  const bounds=pair=>[Math.floor(Math.min(...pair.map(q=>q[0]))),Math.floor(Math.min(...pair.map(q=>q[1]))),Math.ceil(Math.max(...pair.map(q=>q[0]))),Math.ceil(Math.max(...pair.map(q=>q[1])))];
  const [l,top,r,bottom]=bounds(points),width=r-l,height=bottom-top,linePoints=scopeSnapshot.map((_q,i)=>points.slice(i*2,i*2+2).map(q=>q.slice())),lineBounds=linePoints.map(bounds);
  if(l<0||top<0||r>w||bottom>h||!actualViewportGeometry(width,height))return null;
  const expected=new Uint8Array(width*height*4);for(let y=0;y<height;y++)expected.set(sealed.subarray(((top+y)*w+l)*4,((top+y)*w+r)*4),y*width*4);
  let valid=true,baseline=false;const current=()=>{try{return valid=valid&&own(original,'pixels')===pixels&&own(original,'w')===w&&own(original,'h')===h&&own(original,'point')===point&&same(scopeSnapshot,scopes)&&equalReviewedFixedBytes(view(pixels),sealed);}catch{return valid=false;}};
  const checked=rgba=>reviewedFixedBytes(rgba,true)&&rgba.length===expected.length;
  // Compare exactly the contiguous exterior bands, not a four-element
  // allocation and coordinate division for every pixel. This private
  // original snapshot already binds the whole page and recorded scopes.
  const exterior=(frameBytes,q)=>{
   if(!current()||!reviewedFixedBytes(frameBytes,true)||frameBytes.length!==sealed.length||!q)return false;
   const [left,upper,right,lower]=q,full=view(frameBytes),stride=w*4;
   if(left<0||upper<0||right>w||lower>h||left>=right||upper>=lower)return false;
   const exact=(start,end)=>start===end||equalReviewedFixedBytes(full.subarray(start,end),sealed.subarray(start,end));
   if(!exact(0,upper*stride)||!exact(lower*stride,sealed.length))return false;
   for(let y=upper;y<lower;y++){const start=y*stride;if(!exact(start,start+left*4)||!exact(start+right*4,start+stride))return false;}
   return current();
  };
  // Each independent full-frame source line reuses the same sealed
  // original and its pre-recorded integer geometry. Re-read the two
  // original projection points before use, and hold on any geometry drift.
  const verifyLineExterior=(index,frameBytes)=>{try{
   if(!current()||!Number.isSafeInteger(index)||index<0||index>=scopeSnapshot.length)return false;
   const q=scopeSnapshot[index],p=[[q[0],q[1]],[q[2],q[3]]].map(v=>point(...v));
   if(!same(p,linePoints[index])||!current())return valid=false;
   return exterior(frameBytes,lineBounds[index]);
  }catch{return valid=false;}};
  return Object.freeze({l,top,width,height,transform:Object.freeze([1,0,0,1,-l,-top]),current,verifyLineExterior,
   verifyBaseline(rgba){if(!current()||!checked(rgba))return valid=false;baseline=equalReviewedFixedBytes(view(rgba),expected);return valid=valid&&baseline&&current();},
   extract(frameBytes){if(!current()||!reviewedFixedBytes(frameBytes,true)||frameBytes.length!==sealed.length)return null;const full=view(frameBytes),out=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)out.set(full.subarray(((top+y)*w+l)*4,((top+y)*w+r)*4),y*width*4);return current()?out:null;},
   verifyExterior(frameBytes){return exterior(frameBytes,[l,top,r,bottom]);},
   compose(rgba){if(!baseline||!current()||!checked(rgba))return null;const crop=copyReviewedFixedBytes(rgba,true),out=new Uint8ClampedArray(sealed);for(let y=0;y<height;y++)out.set(crop.subarray(y*width*4,(y+1)*width*4),((top+y)*w+l)*4);return current()?{w,h,pixels:out,point}:null;}});
 }catch{return null;}
}
// A cropped PDF.js destination can rasterize authored fonts differently
// from the actual full Preview viewport. Try this cheaper plane only
// when its unfiltered pixels exactly equal the known original. Otherwise
// use a separately reproduced full viewport with exact RGBA equality.
// Neither path accepts a changed source baseline.
export async function prepareAdaptiveSourceBaselineViewport({page,vp,createCanvas,original,crop,current,stage}={}){
 const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;},w=own(original,'w'),h=own(original,'h'),pixels=own(original,'pixels'),point=own(original,'point');
 if(!actualViewportGeometry(w,h)||w!==Math.ceil(vp?.width)||h!==Math.ceil(vp?.height)||!reviewedFixedBytes(pixels,true)||pixels.length!==w*h*4||typeof point!=='function'||!crop?.current()||typeof current!=='function'||typeof stage!=='function')return null;
 const sealed=copyReviewedFixedBytes(pixels,true);let valid=true;
 const samePixels=(a,b)=>reviewedFixedBytes(a,true)&&reviewedFixedBytes(b,true)&&equalReviewedFixedBytes(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),new Uint8Array(b.buffer,b.byteOffset,b.byteLength));
 const originalCurrent=()=>{try{return valid=valid&&crop.current()&&own(original,'pixels')===pixels&&own(original,'w')===w&&own(original,'h')===h&&own(original,'point')===point&&reviewedFixedBytes(pixels,true)&&equalReviewedFixedBytes(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength),sealed)&&current()===true&&crop.current()&&own(original,'pixels')===pixels&&own(original,'w')===w&&own(original,'h')===h&&own(original,'point')===point&&reviewedFixedBytes(pixels,true)&&equalReviewedFixedBytes(new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength),sealed);}catch{return valid=false;}};
 const render=async(full)=>{let canvas;
  try{
   if(!originalCurrent())return {kind:'stale'};
   const width=full?w:crop.width,height=full?h:crop.height;canvas=createCanvas(width,height);if(canvas.width!==width||canvas.height!==height)return {kind:'context'};const g=prepareTrailingUrlRasterContext(canvas);
   if(!g)return {kind:'context'};
   if(!originalCurrent())return {kind:'stale'};
   try{await page.render({canvas,viewport:vp,...(full?{}:{transform:crop.transform}),background:'white'}).promise;}catch{return {kind:'render'};}
   if(!originalCurrent())return {kind:'stale'};
   if(canvas.width!==width||canvas.height!==height||canvas.getContext('2d')!==g)return {kind:'context'};
   const actual=g.getImageData(0,0,width,height).data;if(!reviewedFixedBytes(actual,true)||actual.length!==width*height*4)return {kind:'context'};
   const expected=full?pixels:crop.extract(pixels);
   if(!expected||!samePixels(actual,expected))return {kind:'mismatch'};
   if(!full&&!crop.verifyBaseline(actual)||!originalCurrent())return {kind:'stale'};
   return {kind:'exact'};
  }catch{return {kind:'render'};}
  finally{if(canvas)canvas.width=canvas.height=1;}
 };
 if(!originalCurrent()||!stage('filtered-source-crop-baseline'))return null;
 const cropped=await render(false);
 if(cropped.kind==='exact')return stage('filtered-source-crop-current')&&originalCurrent()?Object.freeze({full:false,current:originalCurrent}):null;
 if(cropped.kind==='stale'||!originalCurrent()||!stage('filtered-source-crop-'+cropped.kind+'-held'))return null;
 if(!originalCurrent()||!stage('filtered-source-full-baseline'))return null;
 const full=await render(true);
 if(full.kind!=='exact'){if(full.kind!=='stale'&&originalCurrent())stage('filtered-source-full-'+full.kind+'-held');return null;}
 return stage('filtered-source-full-current')&&originalCurrent()?Object.freeze({full:true,current:originalCurrent}):null;
}

// Full fallback does not inherit the crop's geometric confinement.
 // Independently reject any raw isolated change outside this selected
 // line's actual recorded paint support, even if later host composition
 // would preserve the original pixel.
export function verifyAdaptiveFullSourceExterior({original,scopes,index,pixels}={}){
 try{
  if(!Array.isArray(scopes)||!Number.isSafeInteger(index)||index<0||index>=scopes.length)return false;
  const line=prepareAdaptiveSourceCrop({original,scopes:[scopes[index]]});return !!line?.verifyExterior(pixels)&&line.current();
 }catch{return false;}
}
// One exact original page is opened once for all isolated Preview lines.
// No complete derivative PDF or graph inventory is materialized per line.
// Original selected raw operator operands are independently rebound; all
// raster comparisons and protected source support remain mandatory later.
export async function prepareAdaptiveAuthoredSourceFilterSession({open,source,pageNumber,createCanvas,signal,scale,proof,expected,expectedClean=null,sourceScopes,current,onStage}={}){
 let task,page,busy=false,closed=false,stageCurrent=()=>false;
 const stage=s=>{if(!stageCurrent())return false;try{onStage?.(s);}catch{}return stageCurrent();};
 try{
  if(!reviewedFixedBytes(source)||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!proof||!expected||!Number.isFinite(scale)||scale<=0)return null;
  const sealed=copyReviewedFixedBytes(source);let valid=true;
  const retained=retainedAdaptiveAuthoredReadbacks.get(expected);
  if(!retained&&issuedAdaptiveAuthoredReadbacks.has(expected))return null;
  if(retained){
   // Claim the task before the first external callback. A refusal cannot
   // replay a stale readback or replace it with a generated frame.
   retainedAdaptiveAuthoredReadbacks.delete(expected);task=retained.task;page=retained.page;
   if(retained.source!==source||retained.proof!==proof||retained.current!==current||retained.pageNumber!==pageNumber||retained.scale!==scale)return null;
  }
  const live=()=>{try{return valid=valid&&!closed&&!signal?.aborted&&equalReviewedFixedBytes(source,sealed)&&(retained?retained.live():current()===true)&&equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==proof.sourceSha||!live()||!stage('filtered-source-open'))return null;
  let docsPages,vp;
  if(retained){docsPages=expected.pages;vp=retained.vp;}
  else{task=open(copyReviewedFixedBytes(sealed));const doc=await task.promise;page=await doc.getPage(pageNumber);docsPages=doc.numPages;vp=page.getViewport({scale});}
  let items,list;const native=retained?.native;
  if(native){
   // A one-use exact current retained task already has genuine source
   // text and operators. Keep the existing raw selected/decoration hash
   // checks below, but do not start another PDF.js text stream or query.
   if(!live())return null;
   items=expected.items;list=native.list;
  }else{const all=(await page.getTextContent()).items;items=all.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);list=await page.getOperatorList();}
  const w=Math.ceil(vp.width),h=Math.ceil(vp.height);
  const {sourceShowGroups,sourceShowHashes,sourceOperatorCount,sourceShowOpCode}=proof;
  if(docsPages!==expected.pages||page.rotate!==expected.rotation||!same(page.view,expected.view)||!same(items,expected.items)||!live()||!actualViewportGeometry(w,h)||
   !Array.isArray(sourceShowGroups)||!sourceShowGroups.length||list.fnArray.length!==sourceOperatorCount||!same(reviewedSingletonSelectedRawSHAs(list,{showText:sourceShowOpCode},sourceShowGroups),sourceShowHashes))return null;
  const recovered=proof.ownerRole==='native-run-in-celsius-complete-source'||Boolean(ordinaryRecordedDisplay(proof)),displayBinding=native?.displayBinding;
  if(recovered&&(!retained||!displayBinding?.current()||proof.sourceUnderlineGroups?.flat().length))return null;
  const groups=(recovered?displayBinding.groups:sourceShowGroups).map(g=>g.slice()),flat=groups.flat(),displayCount=recovered?displayBinding.count:sourceOperatorCount;
  const decorations=proof.sourceUnderlineGroups??groups.map(()=>[]),decorationHashes=proof.sourceUnderlineHashes;
  if(!Array.isArray(decorations)||decorations.length!==groups.length||decorations.some(g=>!Array.isArray(g))||new Set(decorations.flat()).size!==decorations.flat().length||decorations.flat().some(n=>flat.includes(n)))return null;
  if(decorations.flat().length&&(!Number.isSafeInteger(proof.sourceUnderlineOpCode)||!Array.isArray(decorationHashes)||!same(decorations.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:proof.sourceUnderlineOpCode},[g])?.[0]:[]),decorationHashes)))return null;if(new Set(flat).size!==flat.length||flat.some((v,i)=>i&&v<=flat[i-1]))return null;
  if(!stage('filtered-source-bound'))return null;
  const crop=prepareAdaptiveSourceCrop({original:expected.renders?.[0],scopes:sourceScopes});
  if(!crop||!live())return null;
  let baseline;
  if(retained){
   // Same actual independent recorded source render, same PDF.js page
   // and viewport. Full-frame exterior is still compared per isolated
   // row, so a changed rasterization cannot be hidden by a cropped plane.
   const baselineCurrent=()=>crop.current()&&live()&&crop.current();
   baseline=Object.freeze({full:true,current:baselineCurrent});
   if(!baselineCurrent())return null;stageCurrent=baselineCurrent;
   if(!stage('filtered-source-retained-full-current'))return null;
  }else baseline=await prepareAdaptiveSourceBaselineViewport({page,vp,createCanvas,original:expected.renders[0],crop,current:live,stage});
  if(!baseline?.current())return null;
  // The locally minted baseline policy already invokes this exact session
  // live callback and independently fences the original frame and crop.
  // Once the baseline exists, use it at every existing stage/async
  // checkpoint rather than call live() again at the same synchronous
  // boundary. Before/after stage callbacks still independently recheck
  // the complete source and the exact original frame.
  stageCurrent=baseline.current;
  // Only the genuine retained independent original page can authorize this
  // proposal. Save and unsupported/overlap/decoration rows keep the old
  // full independent isolated renderer. No source proof is minted here.
  let cohortRefusal=null,wholeOwnerRefusal=null,wholeOwnerDetail=null;
  // Recovered native rows use the independently mapped completed display
  // list, not raw source indices. Its actual glyph supports can prove the
  // same disjoint cohort as ordinary raw rows. No inferred paint or skipped
  // foreign ownership: the joint render and each exact returned row still
  // undergo the existing full source/clean and per-owner readback proof.
  const recoveredCohort=recovered&&displayBinding?.current()===true&&retained?.native?.recordProof?.current()===true&&!decorations.flat().length;
  const cohortArgs=(!recovered||recoveredCohort)&&retained&&baseline.full&&expectedClean?{original:expected.renders[0],clean:expectedClean,scopes:sourceScopes,protectedScopes:proof.protectedScopes,groups,decorations,operatorCount:displayCount,current:baseline.current,sourceGeometry:readReviewedVisiblePreviewFrameGeometry(expected.renders[0]),cleanGeometry:readReviewedVisiblePreviewFrameGeometry(expectedClean),recoveredDisplay:recoveredCohort}:null;
  let cohort=cohortArgs?prepareAdaptiveDisjointSourceCohort({...cohortArgs,onRefusal:r=>{cohortRefusal=r;}}):null;
  // Only the exact retained original and complete ordinary source-only
  // owner may try one joint full render for all selected raw shows and
  // raw-owned decorations. Generic/typed/micro-unit routes stay unchanged.
  const ordinaryOwner=retained?.native&&proof.sourceOnly===true&&proof.paintAuthority===false&&!proof.sourceMicroUnitRows?.length&&(!proof.ownerRole&&/^[a-f0-9]{64}$/u.test(proof.sourceRowSha??'')||proof.ownerRole==='reviewed-native-paragraph-v1'&&/^[a-f0-9]{64}$/u.test(proof.sourceGroupSha??''));
  if(cohortArgs&&ordinaryOwner&&(!cohort||cohort.indices.length!==groups.length)){
   const whole=prepareAdaptiveDisjointSourceCohort({...cohortArgs,wholeOwner:true,onRefusal:(r,d)=>{wholeOwnerRefusal=r;wholeOwnerDetail=d;}});if(whole)cohort=whole;
   else if(wholeOwnerRefusal==='geometry'&&wholeOwnerDetail!=='opacity'){const partial=prepareAdaptiveDisjointSourceCohort({...cohortArgs,wholeOwner:true,partialOwner:true});if(partial&&(!cohort||partial.indices.length>cohort.indices.length))cohort=partial;}
  }
  if(!cohort&&cohortRefusal&&!stage('filtered-source-cohort-'+cohortRefusal+'-held'))return null;
  if(wholeOwnerRefusal&&!stage('filtered-source-whole-owner-'+wholeOwnerRefusal+'-held'))return null;
  if(wholeOwnerDetail&&!stage('filtered-source-whole-owner-'+wholeOwnerDetail+'-held'))return null;
  let cohortTried=false,cohortReady=false,wholeClaimed=false,wholeFallback=false;
  const renderCohort=async()=>{
   let canvas;
   try{
    if(!cohort?.current()||!baseline.current())return false;
    canvas=createCanvas(w,h);if(canvas.width!==w||canvas.height!==h)return false;
    const g=prepareTrailingUrlRasterContext(canvas),selected=cohort.groups.flat().slice().sort((a,b)=>a-b);
    const f=g&&(recoveredCohort?bindAdaptiveAlphaFilter(bindAdaptiveSourceOperationsFilterExact(selected,displayCount,sourceShowOpCode,false,displayCount),selected,g):bindAdaptiveGroupedAlphaPaintFilter(cohort.groups,sourceOperatorCount,sourceShowOpCode,g));if(!f||!stage(cohort.partialOwner?'filtered-source-partial-owner-render':cohort.wholeOwner?'filtered-source-whole-owner-render':'filtered-source-cohort-render'))return false;
    const owned=new Set(cohort.wholeOwner?cohort.indices.flatMap(i=>decorations[i]):[]),seen=new Set();let filterCurrent=true;
    const filter=(n,l)=>{if(recoveredCohort&&!displayBinding.sameList(l)){filterCurrent=false;return false;}const ok=f.filter(n,l);if(!owned.has(n))return ok;if(!ok||seen.has(n))filterCurrent=false;seen.add(n);return false;};
    if(cohort.wholeOwner)wholeClaimed=true;
    const useFilter=recoveredCohort||owned.size?filter:f.filter;
    try{const rendered=page.render({canvas,viewport:vp,background:'white',operationsFilter:useFilter});await rendered.promise;
     if(recoveredCohort){const actual=rendered?._internalRenderTask?.operatorList;if(!displayBinding.sameList(actual)||!displayBinding.current()||!recoveredNativeDisplayTaskFinished(rendered,page,canvas,vp,useFilter,actual))filterCurrent=false;}
    }catch(error){f.restore();throw error;}
    if(!filterCurrent||seen.size!==owned.size||!f.complete()||!baseline.current()||canvas.width!==w||canvas.height!==h||canvas.getContext('2d')!==g||g.getContextAttributes?.()?.alpha!==true||g.getContextAttributes?.()?.colorSpace!=='srgb')return false;
    const raw=g.getImageData(0,0,w,h).data;if(!reviewedFixedBytes(raw,true)||raw.length!==w*h*4||!baseline.current())return false;
    const actual={w,h,pixels:new Uint8ClampedArray(copyReviewedFixedBytes(raw,true)),point:expected.renders[0].point};
    return cohort.admit(actual)&&stage(cohort.partialOwner?'filtered-source-partial-owner-current':cohort.wholeOwner?'filtered-source-whole-owner-current':'filtered-source-cohort-current');
   }catch{return false;}finally{if(canvas)canvas.width=canvas.height=1;}
  };
  const ownedTask=task;const close=async()=>{if(closed)return;closed=true;if(!retained?.sharedSource)try{page?.cleanup();}finally{await ownedTask?.destroy().catch(()=>{});}};
  const read=async i=>{
   let canvas,acquired=false;
   try{
    if(busy||wholeClaimed&&!cohortReady||!Number.isSafeInteger(i)||i<0||i>=groups.length||!baseline.current())return null;busy=true;acquired=true;
    if(cohort?.indices.includes(i)){
     if(!cohortTried){cohortTried=true;cohortReady=await renderCohort();if(!cohortReady){if(cohort.wholeOwner){if(wholeClaimed){stage('filtered-source-whole-owner-render-held');return null;}if(!stage('filtered-source-whole-owner-render-held'))return null;wholeFallback=true;}else if(!stage('filtered-source-cohort-held'))return null;}}
     if(cohortReady){const isolated=cohort.read(i);return isolated&&stage(cohort.partialOwner?'filtered-source-partial-owner-row-current':cohort.wholeOwner?'filtered-source-whole-owner-row-current':'filtered-source-cohort-row-current')?isolated:null;}
     if(cohort.wholeOwner&&!wholeFallback)return null;
    }
    const width=baseline.full?w:crop.width,height=baseline.full?h:crop.height;
    canvas=createCanvas(width,height);if(canvas.width!==width||canvas.height!==height)return null;const context=prepareTrailingUrlRasterContext(canvas);if(!context||!baseline.current())return null;
    const f=(recovered?bindAdaptiveRecoveredAlphaPaintFilter:bindAdaptiveAlphaPaintFilter)(groups[i],displayCount,sourceShowOpCode,context);if(!f)return null;
    if(!stage('filtered-source-render'))return null;
    const owned=new Set(decorations[i]),seen=new Set();let filterCurrent=true;
    const filter=(n,l)=>{if(recovered&&!displayBinding.sameList(l)){filterCurrent=false;return false;}const ok=f.filter(n,l);if(!owned.has(n))return ok;if(!ok||seen.has(n))filterCurrent=false;seen.add(n);return false;};
    const useFilter=recovered||owned.size?filter:f.filter;
    try{const filtered=page.render({canvas,viewport:vp,...(baseline.full?{}:{transform:crop.transform}),background:'white',operationsFilter:useFilter});await filtered.promise;
     if(recovered){const actual=filtered?._internalRenderTask?.operatorList;if(!baseline.full||!displayBinding.sameList(actual)||!displayBinding.current()||!recoveredNativeDisplayTaskFinished(filtered,page,canvas,vp,useFilter,actual))filterCurrent=false;}
    }catch(error){f.restore();throw error;}
    if(!filterCurrent||seen.size!==owned.size||!f.complete()||!baseline.current())return null;
    if(canvas.width!==width||canvas.height!==height)return null;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),raw=ctx.getImageData(0,0,width,height).data;
    if(!reviewedFixedBytes(raw,true)||raw.length!==width*height*4)return null;
    // Seal the full frame before any injected context attribute, stage or
    // currentness callback. The raw Canvas alias cannot alter the exact
    // isolated pixels already verified and returned to the carrier.
    const pixels=baseline.full?new Uint8ClampedArray(copyReviewedFixedBytes(raw,true)):raw;
    if(ctx!==context||ctx.getContextAttributes?.()?.alpha!==true||ctx.getContextAttributes?.()?.colorSpace!=='srgb')return null;
    for(let k=3;k<pixels.length;k+=4)if(pixels[k]!==255)return null;
    if(baseline.full&&!crop.verifyLineExterior(i,pixels)){stage('filtered-source-full-raw-exterior-held');return null;}
    if(!stage('filtered-source-current'))return null;
    // The full fallback supplies every raw pixel to the existing
    // independent selected-show support, combined/isolated removal and
    // protected exterior proof; it never silently crops foreign changes.
    return baseline.full?{w,h,pixels,point:expected.renders[0].point}:crop.compose(pixels);
   }catch{return null;}finally{if(acquired)busy=false;if(canvas)canvas.width=canvas.height=1;}
  };
  const session=Object.freeze({read,close,current:retained?baseline.current:live,sourceOnly:true,paintAuthority:false,previewOnly:true});task=null;
  // Retain a closure over the open task rather than transfer it to another
  // consumer. Close is explicit and always invoked by the Preview caller.
  return session;
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
}

// Optical Preview rows are independently rendered from the same exact
// graph-bound visible page. Only other uniquely bound appended image
// paint operators are suppressed; native text and graphics state remain
// untouched. The unfiltered actual target crop must equal the full
// visible renderer before any isolated row can be composed.
export async function prepareAdaptiveOpticalTargetFilterSession({open,visible,visibleSha,pageNumber,createCanvas,signal,scale,expected,opticalTiles,targetScopes,sourceRasterCount,OPS,current,onStage}={}){
 let task,page,closed=false,busy=false,stageCurrent=()=>false;
 const stage=s=>{if(!stageCurrent())return false;try{onStage?.(s);}catch{}return stageCurrent();};
 try{
  if(!reviewedFixedBytes(visible)||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!expected||!Array.isArray(opticalTiles)||!opticalTiles.length||opticalTiles.length>24||!Array.isArray(targetScopes)||targetScopes.length!==opticalTiles.length||!Number.isSafeInteger(sourceRasterCount)||sourceRasterCount<0||!OPS||!Number.isFinite(scale)||scale<=0)return null;
  const sealed=copyReviewedFixedBytes(visible);let valid=true;
  const live=()=>{try{return valid=valid&&!closed&&!signal?.aborted&&equalReviewedFixedBytes(visible,sealed)&&current()===true&&equalReviewedFixedBytes(visible,sealed);}catch{return valid=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==visibleSha||!stage('target-filter-open'))return null;
  task=open(copyReviewedFixedBytes(sealed));const pdf=await task.promise;page=await pdf.getPage(pageNumber);
  const items=(await page.getTextContent()).items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]),list=await page.getOperatorList(),vp=page.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
  if(pdf.numPages!==expected.pages||page.rotate!==expected.rotation||!same(page.view,expected.view)||!same(items,expected.items)||!Array.isArray(list.fnArray)||!list.fnArray.length||list.fnArray.length>6000||!live()||w!==expected.renders?.[0]?.w||h!==expected.renders?.[0]?.h)return null;
  const named=[],paints=[],rasters=rasterBounds(list,OPS,{onUprightNamed:r=>named.push(r),onRasterPaint:r=>paints.push(r)});
  if(rasters.length!==sourceRasterCount+opticalTiles.length||paints.some(r=>r.malformed||r.expected!==r.bound))return null;
  const indices=opticalTiles.map((tile,i)=>{
   if(!Array.isArray(tile.box)||tile.box.length!==4||!tile.box.every(Number.isFinite)||!Number.isSafeInteger(tile.width)||!Number.isSafeInteger(tile.height)||tile.width<1||tile.height<1||!inside(tile.box,targetScopes[i]))throw Error('target-image-geometry');
   const matches=named.filter(r=>r.width===tile.width&&r.height===tile.height&&r.anchor.every((v,j)=>Math.abs(v-tile.box[j])<1e-6));
   if(matches.length!==1||list.fnArray[matches[0].operatorIndex]!==OPS.paintImageXObject)throw Error('target-image-identity');return matches[0].operatorIndex;
  });
  if(new Set(indices).size!==indices.length||indices.some((v,i)=>i&&v<=indices[i-1])||!stage('target-filter-image-bound'))return null;
  const crop=prepareAdaptiveSourceCrop({original:expected.renders[0],scopes:targetScopes});if(!crop||!stage('target-filter-full-baseline'))return null;
  // PDF image interpolation depends on the actual full viewport. A
  // smaller translated renderer canvas is not equivalent. Independently
  // reproduce the exact raw visible FULL frame, then extract only the
  // verified target union from each actual full filtered render.
  let baseline;try{baseline=createCanvas(w,h);const g=prepareTrailingUrlRasterContext(baseline);if(!g||!live())return null;
   await page.render({canvas:baseline,viewport:vp,background:'white'}).promise;
   const full=g.getImageData(0,0,w,h).data,part=crop.extract(full);
   if(!live()||!equalReviewedFixedBytes(copyReviewedFixedBytes(full,true),copyReviewedFixedBytes(expected.renders[0].pixels,true))||!part||!crop.verifyBaseline(part))return null;
  }finally{if(baseline)baseline.width=baseline.height=1;}
  if(!stage('target-filter-full-baseline-current'))return null;
  const ownedTask=task,close=async()=>{if(closed)return;closed=true;try{page?.cleanup();}finally{await ownedTask.destroy().catch(()=>{});}};
  const read=async i=>{let canvas,acquired=false;try{
   if(busy||!Number.isSafeInteger(i)||i<0||i>=indices.length||!live())return null;busy=true;acquired=true;
   const f=bindAdaptiveSourceOperationsFilter(indices.filter((_,j)=>j!==i),list.fnArray.length,OPS.paintImageXObject,true);if(!f)return null;
   canvas=createCanvas(w,h);const g=prepareTrailingUrlRasterContext(canvas);if(!g||!crop.current()||!stage('target-filter-render'))return null;
   await page.render({canvas,viewport:vp,background:'white',operationsFilter:f.filter}).promise;
   if(!f.complete()||!live())return null;const pixels=g.getImageData(0,0,w,h).data;for(let k=3;k<pixels.length;k+=4)if(pixels[k]!==255)return null;
   if(!crop.verifyExterior(pixels)){stage('target-filter-raw-exterior-held');return null;}
   const part=crop.extract(pixels);return part&&stage('target-filter-current')?crop.compose(part):null;
  }catch{return null;}finally{if(acquired)busy=false;if(canvas)canvas.width=canvas.height=1;}};
  const session=Object.freeze({read,close,current:live,sourceOnly:true,paintAuthority:false,previewOnly:true});task=null;return session;
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
}

// A target-only isolated image has no other source graphics. Every
// exterior pixel must be exactly the authored background, and its actual
// image pixels may only occupy independently vacant clean source pixels.
export function composeAdaptiveOpticalImage({isolated,clean,scope,background,authoredInkPolicy=null,authoredTarget=null}={}){
 try{
  const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;},w=own(clean,'w'),h=own(clean,'h'),a=own(clean,'pixels'),b=own(isolated,'pixels'),point=own(clean,'point'),otherPoint=own(isolated,'point');
  if(w!==own(isolated,'w')||h!==own(isolated,'h')||!actualViewportGeometry(w,h)||!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||a.length!==w*h*4||b.length!==a.length||typeof point!=='function'||typeof otherPoint!=='function'||!Array.isArray(scope)||scope.length!==4||!scope.every(Number.isFinite)||!Array.isArray(background)||background.length!==4||background.some(v=>!Number.isInteger(v)||v<0||v>255)||background[3]!==255)return null;
  const aa=copyReviewedFixedBytes(a,true),bb=copyReviewedFixedBytes(b,true),scopeCopy=scope.slice(),bg=background.slice(),p1=point(scopeCopy[0],scopeCopy[1]),p2=point(scopeCopy[2],scopeCopy[3]);if(!same(p1,otherPoint(scopeCopy[0],scopeCopy[1]))||!same(p2,otherPoint(scopeCopy[2],scopeCopy[3]))||!same(scope,scopeCopy)||!same(background,bg))return null;
  const q=[Math.floor(Math.min(p1[0],p2[0])),Math.floor(Math.min(p1[1],p2[1])),Math.ceil(Math.max(p1[0],p2[0])),Math.ceil(Math.max(p1[1],p2[1]))],out=new Uint8ClampedArray(aa);let changed=0;
  for(let k=0;k<bb.length;k+=4){if(bg.every((z,j)=>bb[k+j]===z))continue;const x=k/4%w,y=Math.floor(k/4/w);if(x<q[0]||x>=q[2]||y<q[1]||y>=q[3]||bb[k+3]!==255||bg.some((z,j)=>aa[k+j]!==z))return null;out.set(bb.subarray(k,k+4),k);changed++;}
  return (authoredInkPolicy?!!readRecoveredAuthoredInkPolicy(authoredInkPolicy,authoredTarget)&&changed>0:changed>=20)&&own(clean,'pixels')===a&&own(isolated,'pixels')===b&&own(clean,'point')===point&&own(isolated,'point')===otherPoint&&same(scope,scopeCopy)&&same(background,bg)&&equalReviewedFixedBytes(copyReviewedFixedBytes(a,true),aa)&&equalReviewedFixedBytes(copyReviewedFixedBytes(b,true),bb)?{w,h,pixels:out,point}:null;
 }catch{return null;}
}
// Only this verified image session owns minting capability. Consumers can
// derive exact clipped copies and read bound coverage, never mint arbitrary input.
const authoredTransparentReceipts=createAdaptiveTransparentRendererReceipts();
export const bindAdaptiveTransparentTargetClip=args=>authoredTransparentReceipts.bindClip(args);
export const readAdaptiveTransparentTargetCoverage=args=>authoredTransparentReceipts.consume(args);
// PDF-lib emits the explicit identity Decode on its SMask; exactly equivalent
// to absent. No other decode mapping or RGB Decode entry is admitted.
export function exactAdaptiveUniformMaskDecodeIdentity(value){return value===undefined||value instanceof PDFArray&&value.size()===2&&value.get(0) instanceof PDFNumber&&value.get(1) instanceof PDFNumber&&value.get(0).asNumber()===0&&value.get(1).asNumber()===1;}
async function exactUniformIsolatedImage(bytes,tile,ink,current){
 try{
  const doc=await PDFDocument.load(copyReviewedFixedBytes(bytes),{updateMetadata:false,throwOnInvalidObject:true}),N=PDFName.of;
  if(doc.getPageCount()!==1)return false;const x=doc.getPage(0).node.Resources()?.lookup(N('XObject'));if(!(x instanceof PDFDict)||x.keys().length!==1)return false;
  const ref=x.get(x.keys()[0]),image=ref instanceof PDFRef?doc.context.lookup(ref):null;
  if(!(image instanceof PDFRawStream))return false;const maskRef=image.dict.get(N('SMask')),mask=maskRef instanceof PDFRef?doc.context.lookup(maskRef):null;
  const shape=(s,space)=>s instanceof PDFRawStream&&String(s.dict.get(N('Type')))==='/XObject'&&String(s.dict.get(N('Subtype')))==='/Image'&&String(s.dict.get(N('ColorSpace')))===space&&String(s.dict.get(N('BitsPerComponent')))==='8'&&String(s.dict.get(N('Width')))===String(tile.width)&&String(s.dict.get(N('Height')))===String(tile.height)&&(space==='/DeviceGray'?exactAdaptiveUniformMaskDecodeIdentity(s.dict.get(N('Decode'))):!s.dict.has(N('Decode')))&&!s.dict.has(N('DecodeParms'))&&!s.dict.has(N('Mask'))&&!s.dict.has(N('ImageMask'))&&!s.dict.has(N('Matte'));
  if(!shape(image,'/DeviceRGB')||!shape(mask,'/DeviceGray')||mask.dict.has(N('SMask'))||!current())return false;
  const rgb=decodePDFRawStream(image).decode(),alpha=decodePDFRawStream(mask).decode(),palette=ink.slice(1).match(/../g).map(x=>parseInt(x,16));
  if(rgb.length!==tile.width*tile.height*3||alpha.length!==tile.width*tile.height)return false;
  let opaque=0;for(let i=0;i<alpha.length;i++)if(alpha[i]){if(palette.some((z,j)=>rgb[i*3+j]!==z))return false;if(alpha[i]>=192)opaque++;}
  return opaque>=8&&current();
 }catch{return false;}
}
async function mintExactTransparentTarget({frame,baseline,white,page,viewport,w,h,scope,background,owner,policy,target,row,ink,createCanvas,whiteCanvas,current}){
 let trans,replay;
 try{
  const openCanvas=c=>{const g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),a=g?.getContextAttributes?.();if(a?.alpha!==true||a.colorSpace!=='srgb'||g!==c.getContext('2d'))return null;return g;};
  trans=createCanvas(w,h);replay=createCanvas(w,h);if(trans===replay||trans===whiteCanvas||replay===whiteCanvas)return false;
  const tg=openCanvas(trans),rg=openCanvas(replay);if(!tg||!rg||!current())return false;
  tg.clearRect(0,0,w,h);await page.render({canvas:trans,viewport,background:'rgba(0,0,0,0)'}).promise;
  const transparent=tg.getImageData(0,0,w,h).data;if(!reviewedFixedBytes(transparent,true)||transparent.length!==w*h*4||!current())return false;
  const palette=ink.slice(1).match(/../g).map(x=>parseInt(x,16));for(let k=0;k<transparent.length;k+=4)if(transparent[k+3]===255&&palette.some((z,j)=>transparent[k+j]!==z))return false;
  rg.fillStyle='rgb('+background.slice(0,3).join(',')+')';rg.fillRect(0,0,w,h);rg.drawImage(trans,0,0);
  const replayed=rg.getImageData(0,0,w,h).data;if(!reviewedFixedBytes(replayed,true)||!current())return false;
  return authoredTransparentReceipts.mint({frame,baseline,white,transparent,replayed,scope,background,owner,policy,target,row,current});
 }catch{return false;}finally{if(trans&&trans!==whiteCanvas)trans.width=trans.height=1;if(replay&&replay!==whiteCanvas)replay.width=replay.height=1;}
}
export async function prepareAdaptiveOpticalTargetImageSession({open,clean,cleanSha,visible,visibleSha,pageNumber,createCanvas,signal,scale,expected,expectedClean,opticalTiles,targetScopes,sourceRasterCount,OPS,authoredBackground,current,onStage,imageToken,authoredInkPolicy=null,authoredTarget=null,ordinarySourceToken=null}={}){
 let task,closed=false,busy=false,stageCurrent=()=>false;const stage=s=>{if(!stageCurrent())return false;try{onStage?.(s);}catch{}return stageCurrent();};
 try{
  if(!reviewedFixedBytes(clean)||!reviewedFixedBytes(visible)||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!expected||!expectedClean||!Array.isArray(opticalTiles)||!opticalTiles.length||opticalTiles.length>24||!Array.isArray(targetScopes)||targetScopes.length!==opticalTiles.length||!Number.isSafeInteger(sourceRasterCount)||sourceRasterCount<0||!OPS||!Number.isFinite(scale)||scale<=0)return null;
  const a=copyReviewedFixedBytes(clean),b=copyReviewedFixedBytes(visible),tiles=JSON.parse(JSON.stringify(opticalTiles)),scopes=JSON.parse(JSON.stringify(targetScopes)),bg=authoredBackground?.slice(),ops={...OPS};
  if(!Array.isArray(bg)||bg.length!==4||bg[3]!==255||bg.some(v=>!Number.isInteger(v)||v<0||v>255)||Object.values(ops).some(v=>!Number.isSafeInteger(v)))return null;
  const frameLease=expectedFrame=>{const frame=expectedFrame.renders?.[0],p=frame?.pixels,point=frame?.point,w=frame?.w,h=frame?.h,stamp=JSON.stringify([expectedFrame.items,expectedFrame.view,expectedFrame.pages,expectedFrame.rotation,w,h]);if(!reviewedFixedBytes(p,true)||typeof point!=='function'||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||p.length!==w*h*4)return null;const sealed=copyReviewedFixedBytes(p,true);
   return {frame:{w,h,pixels:new Uint8ClampedArray(sealed),point},current:()=>expectedFrame.renders?.[0]===frame&&frame.pixels===p&&frame.point===point&&stamp===JSON.stringify([expectedFrame.items,expectedFrame.view,expectedFrame.pages,expectedFrame.rotation,frame.w,frame.h])&&reviewedFixedBytes(p,true)&&equalReviewedFixedBytes(new Uint8Array(p.buffer,p.byteOffset,p.byteLength),sealed)};};
  const cleanFrame=frameLease(expectedClean),visibleFrame=frameLease(expected);if(!cleanFrame||!visibleFrame)return null;let valid=true;
  const exact=()=> (!authoredInkPolicy||!!readRecoveredAuthoredInkPolicy(authoredInkPolicy,authoredTarget))&&equalReviewedFixedBytes(clean,a)&&equalReviewedFixedBytes(visible,b)&&same(tiles,opticalTiles)&&same(scopes,targetScopes)&&same(bg,authoredBackground)&&same(ops,OPS)&&cleanFrame.current()&&visibleFrame.current();
  const live=()=>{try{return valid=valid&&!closed&&!signal?.aborted&&exact()&&current()===true&&exact();}catch{return valid=false;}};
  stageCurrent=live;if(!live()||await hash(a)!==cleanSha||await hash(b)!==visibleSha||!stage('target-image-source-current'))return null;
  let isolated=null,visibleDoc=null,names=null,now=null;
  if(imageToken!==undefined){
   isolated=await consumeAdaptiveOpticalGraphImageCopies({token:imageToken,clean,visible,cleanSha,visibleSha,pageNumber,tiles,view:expected.view,current});
   if(!isolated||isolated.length!==tiles.length||!live())return null;
  }else{
   const N=PDFName.of,cleanDoc=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true});visibleDoc=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
   const cp=cleanDoc.getPage(pageNumber-1),vp=visibleDoc.getPage(pageNumber-1),old=cp.node.Resources()?.lookup(N('XObject'));now=vp.node.Resources()?.lookup(N('XObject'));
   if(old!==undefined&&!(old instanceof PDFDict)||!(now instanceof PDFDict)||!live())return null;
   names=now.keys().filter(k=>!old?.has(k)).sort((x,y)=>Number(String(x).replace('/LocalRoleImage',''))-Number(String(y).replace('/LocalRoleImage','')));
   if(names.length!==tiles.length||names.some(k=>!/^\/LocalRoleImage[0-9]{1,3}$/u.test(String(k))))return null;
   const contents=vp.node.get(N('Contents'));if(!(contents instanceof PDFArray))return null;const wrapper=visibleDoc.context.lookup(contents.get(contents.size()-1));
   if(!(wrapper instanceof PDFRawStream)||new TextDecoder().decode(decodePDFRawStream(wrapper).decode())!=='Q\n'+names.map((n,i)=>adaptiveDrawImageOps(n,tiles[i])).join(''))return null;
  }
  // Independently rebind actual combined renderer image geometry and native
  // readback before extracting the exact resource streams.
  task=open(copyReviewedFixedBytes(b));const doc=await task.promise,page=await doc.getPage(pageNumber),list=await page.getOperatorList(),named=[],paints=[],rasters=rasterBounds(list,ops,{onUprightNamed:r=>named.push(r),onRasterPaint:r=>paints.push(r)});
  const items=(await page.getTextContent()).items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);
  if(!same(page.view,expected.view)||page.rotate!==expected.rotation||doc.numPages!==expected.pages||!same(items,expected.items)||rasters.length!==sourceRasterCount+tiles.length||paints.some(r=>r.malformed||r.expected!==r.bound)||!live())return null;
  for(const [i,tile] of tiles.entries()){if(!inside(tile.box,scopes[i])||named.filter(r=>r.width===tile.width&&r.height===tile.height&&r.anchor.every((v,j)=>Math.abs(v-tile.box[j])<1e-6)).length!==1)return null;}
  await task.destroy();task=null;if(!stage('target-image-operator-current'))return null;
  if(!isolated){isolated=[];for(const [i,name] of names.entries()){const one=await copyAdaptiveOpticalImagePage(visibleDoc,now.get(name),name,tiles[i],expected.view);if(!one||!live())return null;isolated.push(one.bytes);}}
  if(!stage('target-image-copies-current'))return null;
  const ordinaryProof=ordinarySourceToken&&readAdaptiveParagraphSource(ordinarySourceToken),uniform=ordinaryProof&&ordinaryProof.sourceOnly===true&&ordinaryProof.paintAuthority===false&&!ordinaryProof.ownerRole&&!ordinaryProof.sourceUnderlineGroups?.flat().length&&!ordinaryProof.sourceMicroUnitRows?.length&&ordinaryProof.cleanSha===cleanSha&&ordinaryProof.page===pageNumber&&ordinaryUniformAuthoredSourceMatches(ordinarySourceToken,authoredTarget,ordinaryProof.sourceScopes.length,authoredInkPolicy)&&readRecoveredAuthoredInkPolicy(authoredInkPolicy,authoredTarget);
  const uniformInk=imageToken!==undefined&&uniform?.styleProjection==='authored-uniform-owner'&&uniform.palette.length===1?uniform.palette[0]:null;
  const close=async()=>{closed=true;};
  const read=async i=>{let t,canvas,acquired=false;try{
   if(busy||!Number.isSafeInteger(i)||i<0||i>=isolated.length||!live())return null;busy=true;acquired=true;
   t=open(copyReviewedFixedBytes(isolated[i]));const doc=await t.promise,p=await doc.getPage(1),viewport=p.getViewport({scale}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);
   const list=await p.getOperatorList(),placements=[];const rs=rasterBounds(list,ops,{onUprightNamed:r=>placements.push(r)}),text=(await p.getTextContent()).items;
   if(doc.numPages!==1||p.rotate!==0||!same(p.view,expected.view)||w!==expectedClean.renders[0]?.w||h!==expectedClean.renders[0]?.h||rs.length!==1||placements.length!==1||text.some(x=>typeof x.str==='string'&&x.str.trim())||placements[0].width!==tiles[i].width||placements[0].height!==tiles[i].height||placements[0].anchor.some((v,j)=>Math.abs(v-tiles[i].box[j])>=1e-6)||!live())return null;
   canvas=createCanvas(w,h);const g=prepareTrailingUrlRasterContext(canvas);if(!g||!stage('target-image-render'))return null;
   await p.render({canvas,viewport,background:'rgb('+bg.slice(0,3).join(',')+')'}).promise;if(!live())return null;
   const pixels=g.getImageData(0,0,w,h).data,frame={w,h,pixels,point:(x,y)=>viewport.convertToViewportPoint(x,y)};
   const composed=composeAdaptiveOpticalImage({isolated:frame,clean:cleanFrame.frame,scope:scopes[i],background:bg,authoredInkPolicy,authoredTarget});
   if(composed&&uniformInk){const exactCurrent=()=>live()&&ordinaryUniformAuthoredSourceMatches(ordinarySourceToken,authoredTarget,ordinaryProof.sourceScopes.length,authoredInkPolicy);if(await exactUniformIsolatedImage(isolated[i],tiles[i],uniformInk,exactCurrent)&&await mintExactTransparentTarget({frame:composed,baseline:cleanFrame.frame,white:pixels,page:p,viewport,w,h,scope:scopes[i],background:bg,owner:ordinarySourceToken,policy:authoredInkPolicy,target:authoredTarget,row:i,ink:uniformInk,createCanvas,whiteCanvas:canvas,current:exactCurrent}))stage('target-image-alpha-minted-current');}
   return composed&&stage('target-image-current')?composed:null;
  }catch{return null;}finally{if(acquired)busy=false;if(canvas)canvas.width=canvas.height=1;await t?.destroy().catch(()=>{});}};
  return Object.freeze({read,close,current:live,sourceOnly:true,paintAuthority:false,previewOnly:true});
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
// Only independently authored ordinary uniform source proof, no decoration
// or micro-unit route. Require the existing finished-record witness whenever
// such source ordinals are consumed; never use guessed renderer ordinals.
const ordinaryUniformRecordedDisplay=proof=>!proof?.ownerRole&&proof?.sourceOnly===true&&proof?.paintAuthority===false&&/^[a-f0-9]{64}$/u.test(proof?.sourceRowSha??'')&&!proof.sourceUnderlineGroups?.flat().length&&!proof.sourceMicroUnitRows?.length&&readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,proof.target)?.styleProjection==='authored-uniform-owner';
const ordinaryRecordedDisplay=proof=>ordinaryUniformRecordedDisplay(proof)||ordinaryNeutralRecordedSourceCurrent(proof)||ordinaryExactLiteralRecordedSourceCurrent(proof);
async function readPageScales(open,bytes,pageNumber,createCanvas,signal,whiteBackedAlpha,includeRawItems,onStage,preparePage,scales,maxPixels,selectedPaintProof=null,retainAuthored=null,capturePreviewTransform=false,sharedGlyphLayer=null,sharedAuthoredSource=null){
 let task,prepared,sharedPage;const stage=s=>{try{onStage?.(s);}catch{}};
 try{
  stage('open');if(!sharedGlyphLayer&&!sharedAuthoredSource)task=open(new Uint8Array(bytes));const doc=sharedAuthoredSource?.pdf??sharedGlyphLayer?.doc??await task.promise,page=sharedAuthoredSource?.page??await doc.getPage(pageNumber);
  if(sharedAuthoredSource&&(!retainAuthored||!selectedPaintProof||page.pageNumber!==pageNumber||!sharedAuthoredSource.current()))return null;
  if(sharedGlyphLayer){sharedPage=page;if(page.pageNumber!==pageNumber||typeof page.cleanup!=='function')return null;}
  if(!Number.isSafeInteger(doc.numPages)||doc.numPages<1||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>doc.numPages||signal?.aborted)return null;
  if(preparePage){stage('embedded-fonts');prepared=await preparePage(page);if(!prepared||typeof prepared.release!=='function')return null;}
  stage('native-text');const rawText=sharedAuthoredSource?.raw??await page.getTextContent(),all=rawText.items,native=all.filter(i=>typeof i.str==='string'&&i.str.trim());
  const items=native.map(i=>[i.str,i.transform,i.width,i.height]);
  const nativeItems=native.map(i=>[i.str,i.dir,i.transform,i.width,i.height]);
  const renders=[];
  let paintGroups=null,decorationGroups=null,retainedViewport=null,retainedOperators=null;
  if(selectedPaintProof){
   stage('source-paint-operator-rebind');
   const {sourceShowGroups,sourceShowHashes,sourceOperatorCount,sourceShowOpCode}=selectedPaintProof;
   const list=sharedAuthoredSource?.list??await page.getOperatorList();
   if(!Array.isArray(sourceShowGroups)||!sourceShowGroups.length||!Number.isSafeInteger(sourceOperatorCount)||sourceOperatorCount<1||list.fnArray.length!==sourceOperatorCount||!Number.isSafeInteger(sourceShowOpCode))return null;
   const raw=reviewedSingletonSelectedRawSnapshot(list,{showText:sourceShowOpCode},sourceShowGroups,Boolean(retainAuthored));
   if(!raw||!same(raw.hashes,sourceShowHashes))return null;
   if(retainAuthored)retainedOperators={list,raw:rawText,seal:raw.seal,current:raw.current};
   const flat=sourceShowGroups.flat();if(!flat.length||new Set(flat).size!==flat.length||flat.some((v,i)=>i&&v<=flat[i-1]))return null;
   paintGroups=sourceShowGroups.map(g=>g.slice());
   // Optional independently rebound owned decoration draw operands. An
   // unsupported/empty decoration recorder leaves the old row render path.
   const dg=selectedPaintProof.sourceUnderlineGroups,dh=selectedPaintProof.sourceUnderlineHashes,op=selectedPaintProof.sourceUnderlineOpCode;
   if(retainAuthored&&Array.isArray(dg)&&dg.length===paintGroups.length&&dg.every(Array.isArray)&&dg.flat().length&&Number.isSafeInteger(op)&&Array.isArray(dh)&&new Set(dg.flat()).size===dg.flat().length&&dg.flat().every(i=>!flat.includes(i))&&same(dg.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:op},[g])?.[0]:[]),dh))decorationGroups=dg.map(g=>g.slice());
  }
  for(const scale of scales){
   if(signal?.aborted)return null;
   stage('viewport');const vp=page.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
   if(!(w>0&&h>0&&Number.isSafeInteger(w*h*4)))return null;
   stage('canvas');const canvas=createCanvas(w,h);
   try{
    const urlContext=whiteBackedAlpha?prepareTrailingUrlRasterContext(canvas):null;
    if(whiteBackedAlpha&&!urlContext)return null;
    stage('render');if(sharedAuthoredSource&&!sharedAuthoredSource.current())return null;
    const recoveredRecorded=selectedPaintProof?.ownerRole==='native-run-in-celsius-complete-source'||Boolean(retainAuthored&&ordinaryRecordedDisplay(selectedPaintProof));
    const recordedStart=paintGroups?beginAdaptiveRecordedRender({page,canvas,viewport:vp}):null;
    if(recoveredRecorded&&!recordedStart)return null;
    const normalTask=page.render({canvas,viewport:vp,background:'white',...(paintGroups?{recordOperations:true}:{})});await normalTask.promise;
    const recordedWitness=recordedStart?finishAdaptiveRecordedRender(recordedStart,normalTask):null;
    const recordedDisplay=recoveredRecorded?recordedWitness?.display:null,recordProof=recoveredRecorded?recordedWitness:null;
    if(recoveredRecorded&&(!recordProof?.current()||!recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,recordedDisplay)))return null;
    if(sharedAuthoredSource&&!sharedAuthoredSource.current())return null;
    stage('pixels');const ctx=canvas.getContext('2d',{willReadFrequently:true}),raw=ctx.getImageData(0,0,w,h).data,pixels=retainAuthored?new Uint8ClampedArray(copyReviewedFixedBytes(raw,true)):raw;
    if(whiteBackedAlpha&&(ctx!==urlContext||ctx.getContextAttributes?.()?.alpha!==true||ctx.getContextAttributes?.()?.colorSpace!=='srgb'))return null;
    if(whiteBackedAlpha)for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255)return null;
    let sourcePaintSupport=null,sourceDecorationPaintSupport=null;
    if(paintGroups){
     stage('source-paint-recorded-bounds');
     const record=page.recordedBBoxes;
     let recordedGroups=paintGroups,recordedCount=selectedPaintProof.sourceOperatorCount;
     if(recoveredRecorded){
      // Both independently supported owner routes require actual display custody.
      // A selected owned decoration needs its own mapping; do not silently
      // use source ordinals against the renderer's recorded list.
      if(!retainedOperators||selectedPaintProof.sourceUnderlineGroups?.flat().length||decorationGroups)return null;
      const display=recordedDisplay,ops={...selectedPaintProof.sourceRasterOps,dependency:selectedPaintProof.sourceDisplayDependencyOpCode,showText:selectedPaintProof.sourceShowOpCode};
      if(!recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,display))return null;
      const binding=bindRecoveredNativeDisplayShows({sourceList:retainedOperators.list,displayList:display,ops,groups:selectedPaintProof.sourceShowGroups,hashes:selectedPaintProof.sourceShowHashes});
      if(!binding?.current()||!recordProof?.current()||recordProof.record!==record||page.recordedBBoxes!==record||!recoveredNativeDisplayTaskFinished(normalTask,page,canvas,vp,null,display))return null;
      retainedOperators.displayBinding=binding;retainedOperators.recordProof=recordProof;recordedGroups=binding.groups;recordedCount=binding.count;
     }
     if(!record||!Number.isSafeInteger(record.length)||record.length<recordedCount||record.length>10000)return null;
     const recordedScope=i=>{
      if(record.isEmpty(i))throw Error('source-paint-empty');
      const v=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)];
      if(!v.every(Number.isFinite)||v[0]<0||v[1]<0||v[2]>1||v[3]>1||v[0]>=v[2]||v[1]>=v[3]||v[0]===0&&v[1]===0&&v[2]===1&&v[3]===1)throw Error('source-paint-bounds');
      const a=vp.convertToPdfPoint(Math.floor(v[0]*w),Math.floor(v[1]*h)),b=vp.convertToPdfPoint(Math.ceil(v[2]*w),Math.ceil(v[3]*h));
      return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
     };
     sourcePaintSupport=recordedGroups.map(g=>g.map(recordedScope));
     if(retainedOperators?.displayBinding&&(!retainedOperators.displayBinding.current()||!recordProof?.current()||page.recordedBBoxes!==record))return null;
     if(decorationGroups)try{sourceDecorationPaintSupport=decorationGroups.map(g=>g.map(recordedScope));}catch{sourceDecorationPaintSupport=null;}
    }
    const frame={w,h,pixels,point:(x,y)=>vp.convertToViewportPoint(x,y),...(sourcePaintSupport?{sourcePaintSupport}:{}),...(sourceDecorationPaintSupport?{sourceDecorationPaintSupport}:{}),...(retainAuthored||capturePreviewTransform?{viewportTransform:Object.freeze(vp.transform.slice())}:{})};
    if(capturePreviewTransform||retainAuthored){const transform=frame.viewportTransform,point=frame.point;if(!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite))return null;
     let valid=true;const current=()=>{try{return valid=valid&&frame.w===w&&frame.h===h&&frame.pixels===pixels&&frame.point===point&&frame.viewportTransform===transform&&same(vp.transform,transform);}catch{return valid=false;}};
     reviewedVisiblePreviewFrameGeometry.set(frame,{current,view:Object.freeze({transform,current})});
    }
    renders.push(frame);if(retainAuthored)retainedViewport=vp;
   }finally{canvas.width=canvas.height=1;}
  }
  stage('complete');const readback={items,nativeItems,renders,pages:doc.numPages,view:page.view,rotation:page.rotate,...(includeRawItems?{rawItems:all.filter(i=>typeof i.str==='string'&&i.str.length>0).map(i=>[i.str,i.transform,i.width,i.height])}:{})};
  if(retainAuthored){if(!paintGroups||scales.length!==1||!retainedViewport||sharedAuthoredSource&&!sharedAuthoredSource.current()||!retainAuthored(readback,task,page,retainedViewport,retainedOperators))return null;task=null;}
  return readback;
 }finally{try{if(sharedPage&&sharedPage.cleanup()!==true)throw Error('glyph-layer-page-cleanup');if(prepared&&!prepared.release()){stage('embedded-font-release');throw Error('embedded-font-release');}}finally{if(task)await task.destroy().catch(()=>{});}}
}
function delta(a,b,scopes,onRefusal){
 const held=reason=>{onRefusal?.(reason);return null;};
 if(a.w!==b.w||a.h!==b.h||a.pixels.length!==b.pixels.length)return held('shape');
 const regions=scopes.map(([l,bot,r,t])=>range([[l,bot],[l,t],[r,bot],[r,t]].map(q=>a.point(...q))));const counts=regions.map(()=>0);
 for(let i=0;i<a.pixels.length;i+=4){
  if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2]&&a.pixels[i+3]===b.pixels[i+3])continue;
  const x=i/4%a.w,y=Math.floor(i/4/a.w),owners=regions.flatMap(([l,t,r,b],j)=>x>=Math.floor(l)&&x<Math.ceil(r)&&y>=Math.floor(t)&&y<Math.ceil(b)?[j]:[]);
  if(owners.length!==1)return held(owners.length?'shared':'foreign');
  counts[owners[0]]++;
 }
 return counts.every(n=>n>=20)?counts:held('ink-count');
}
// Additional exact protection for a native heading over a preserved image.
// Ordinary delta already proved the entire exterior unchanged. Here even
// inside the owned tile no colored/nonwhite underlying detail may be touched.
export function preservedRasterHeadingPixels(before,clean,visible,scope){
 if(!before||!clean||!visible||!Array.isArray(scope)||scope.length!==4||
    [clean,visible].some(x=>x.w!==before.w||x.h!==before.h||x.pixels.length!==before.pixels.length)||
    !Number.isSafeInteger(before.w)||!Number.isSafeInteger(before.h)||before.pixels.length!==before.w*before.h*4)return false;
 const [l,b,r,t]=scope,[L,T,R,B]=range([[l,b],[l,t],[r,b],[r,t]].map(q=>before.point(...q))).map((v,i)=>i<2?Math.floor(v):Math.ceil(v));
 if(![L,T,R,B].every(Number.isSafeInteger)||L<0||T<0||R>before.w||B>before.h||L>=R||T>=B)return false;
 const neutral=(p,k)=>p[k+3]===255&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=2;
 let removed=0,added=0;
 for(let y=T;y<B;y++)for(let x=L;x<R;x++){
  const k=(y*before.w+x)*4,a=before.pixels,c=clean.pixels,v=visible.pixels;
  const changed=(p,q)=>[0,1,2,3].some(j=>p[k+j]!==q[k+j]);
  if(changed(a,c)){
   if(!neutral(a,k)||!neutral(c,k)||Math.min(c[k],c[k+1],c[k+2])<244||[0,1,2].some(j=>a[k+j]>c[k+j]))return false;
   if(Math.max(a[k],a[k+1],a[k+2])<128)removed++;
  }
  if(changed(c,v)){
   if(!neutral(c,k)||!neutral(v,k)||Math.min(c[k],c[k+1],c[k+2])<244||[0,1,2].some(j=>v[k+j]>c[k+j]))return false;
   if(Math.max(v[k],v[k+1],v[k+2])<128)added++;
  }
 }
 return removed>=8&&added>=8;
}
function sameFrame(a,b){return a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length&&a.pixels.every((v,i)=>v===b.pixels[i]);}
export function carrierOwner(item,rows,rotation){
 const [text,tr,w,h]=item;if(!Array.isArray(tr)||tr.length!==6||!tr.every(number)||![w,h].every(number)||w<=0||h<=0)return -1;
 const axis=matrix(rotation),owners=[];
 for(const [i,row] of rows.entries()){
  const {x,y,size}=row.placement;
  if(!positivePaintedSize(row)||flat(text)!==flat(row.localized)||tr.slice(0,4).some((v,j)=>Math.abs(v-axis[j]*size)>.08)||
     Math.abs(tr[4]-x)>.08||Math.abs(tr[5]-y)>.08)continue;
  const [a,b,c,d]=axis;
  const rect=range([[0,-size*.2],[w,-size*.2],[0,size*.9],[w,size*.9]].map(([u,v])=>[x+a*u+c*v,y+b*u+d*v]));
  if(inside(rect,row.box,.2))owners.push(i);
 }
 return owners.length===1?owners[0]:-1;
}
// Painter exclusions must cover the same rounded protected raster pixels
// which the independent final proof already requires, at BOTH proof scales.
// This is an enlargement of the *forbidden* area only, never a paint scope.
export function roundedFo13InkExclusions(rasters,scope,viewports){
 if(!Array.isArray(rasters)||!Array.isArray(viewports)||viewports.length!==2||
    !Array.isArray(scope)||scope.length!==4||!scope.every(number))return null;
 const out=[];
 for(const r of rasters){
  if(!Array.isArray(r)||r.length!==4||!r.every(number)||r[0]>=r[2]||r[1]>=r[3])return null;
  const bounds=[r];
  for(const [i,v] of viewports.entries()){
   const k=[1,1.5][i];
   if(v?.scale!==k||v.rotation!==0||!same(v.viewBox,[0,0,612,792])||
      !same(v.transform,[k,0,0,-k,0,792*k])||v.width!==612*k||v.height!==792*k)return null;
   const pix=[r[0]*k,(792-r[3])*k,r[2]*k,(792-r[1])*k];
   const [l,t,R,b]=[Math.floor(pix[0]),Math.floor(pix[1]),Math.ceil(pix[2]),Math.ceil(pix[3])];
   const q=[l/k,792-b/k,R/k,792-t/k];
   if(!q.every(number)||!inside(r,q))return null;
   bounds.push(q);
  }
  const expanded=[Math.min(...bounds.map(b=>b[0])),Math.min(...bounds.map(b=>b[1])),Math.max(...bounds.map(b=>b[2])),Math.max(...bounds.map(b=>b[3]))];
  if(overlap(expanded,scope))out.push(expanded);
 }
 return out;
}
// Reconstruct the two exact native physical lines of one reviewed reading.
// This is source admission only. No visible or searchable placement is
// granted until the omission/fit/raster/carrier/reopen chain completes.
export async function readFo13NativeCandidateInputs({source,sourceSha,request,open,OPS,signal}={}){
 let task,admitted=null;
 try{
  if(signal?.aborted||typeof open!=='function'||!OPS||!exactFo13NativeRequest(sourceSha,request))return null;
  const sealed=sealFo13Source(source);if(!sealed)return null;
  const live=()=>!signal?.aborted&&sameFo13Source(source,sealed)&&exactFo13NativeRequest(sourceSha,request);
  if(await hash(sealed)!==fo13NativeEdition||!live())return null;
  task=open(new Uint8Array(sealed));const doc=await task.promise;if(!live())return null;
  const page=await doc.getPage(5);if(!live())return null;
  if(doc.numPages!==6||page.rotate!==0||!same(page.view,request.view))return null;
  const raw=await page.getTextContent();if(!live())return null;
  const list=await page.getOperatorList();
  if(!live()||textSHA(JSON.stringify(list.fnArray))!=='347b7f4c059d38a2bd7813df70ae91ffeb2a4795735c8f8d37de268530e5867a')return null;
  const retainedStrokes=fo13CurrentNativeStrokeInventory({edition:sourceSha,list,OPS});

  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:5,OPS});if(!live())return null;
  const unit=section.units[8],row=request.rows[0],sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[4]=section;
  const token=await preparePublicTechnicalPhrasePage({fileDigest:fo13NativeEdition,sections},section);if(!live())return null;
  const reading=publicTechnicalPhraseReading(token,unit);
  if(!reading||reading.sourceSHA!==fo13CanonicalSource||reading.targetSHA!==fo13CanonicalTarget||reading.text!==row.localized||reading.sourceOnly!==true||reading.paintAuthority!==false||
     !unit||unit.orig!==row.original||unit.boxes.length!==2||unit.boxes.some((b,i)=>['x','y','w','h'].some(k=>b[k]!==row.boxes[i][k])))return null;
  const rasters=rasterBounds(list,OPS),annotations=await page.getAnnotations({intent:'any'});
  if(!live()||rasters.length!==7||textSHA(JSON.stringify(rasters))!==fo13RasterSHA||!same(rasters,fo13RasterBounds)||
     !Array.isArray(annotations)||annotations.length!==1||annotations.some(a=>!Array.isArray(a?.rect)||a.rect.length!==4||
      !a.rect.every(number)||a.rect[0]>=a.rect[2]||a.rect[1]>=a.rect[3]||!inside(a.rect,page.view)||fo13NativeScopes.some(s=>overlap(a.rect,s)))||
      textSHA(JSON.stringify(annotations.map(a=>a.rect)))!=='1805cc64e1b920bce1ac7c705e9de42097406ac3d61b70bbdddbc6fe1ffb00b8')return null;
  const parts=fo13TargetParts(reading.text),rows=[];
  for(let i=0;i<2;i++){
   const item=raw.items[19+i],original=item?.str?.trim(),box=fo13NativeScopes[i].slice(),p=row.boxes[i];
   const style=sourceInkFont(list,fo13OperatorGroups[i],OPS);
   if(textSHA(original)!==fo13LineHashes[i]||style?.ink!=='#000000'||!style.font||
      !same([item.transform[4],item.transform[5],item.width,item.height],[p.x,p.y,p.w,p.h]))return null;
   const traits=pdfFontTraits(page.commonObjs.get(style.font));
   if(traits.bold||traits.italic)return null;
   // Keep the original baseline and scope. A sub-point inward origin is
   // needed by the unchanged 2px antialiasing border, not a larger box.
   const inkExclusion=roundedFo13InkExclusions(rasters,box,[page.getViewport({scale:1}),page.getViewport({scale:1.5})]);if(!inkExclusion)return null;
   const tile={box,original,localized:parts[i],placement:{x:p.x+.75,y:p.y,size:p.h},ink:style.ink,traits,inkExclusion},geometry=bindFo13ProtectedTileGeometry(tile,{edition:sourceSha,page:5});if(!geometry)return null;rows.push({...tile,fo13ProtectedTileGeometry:geometry});
  }
  if(!live())return null;
  admitted={rows,rasters,sourceOnly:true,paintAuthority:false,retainedStrokes};
  // Cleanup is an awaited boundary too. Never return a proof which went
  // stale when the owned PDF.js source task was destroyed.
  await task.destroy();task=null;
  return live()?admitted:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export function fo13ProtectedForegroundUnchanged(clean,visible,rasters,onRefusal){
 const held=reason=>{onRefusal?.(reason);return false;};
 if(!clean||!visible||!Number.isSafeInteger(clean.w)||!Number.isSafeInteger(clean.h)||clean.w<1||clean.h<1||clean.w!==visible.w||clean.h!==visible.h||
    clean.pixels?.length!==clean.w*clean.h*4||visible.pixels?.length!==clean.pixels.length||typeof clean.point!=='function'||typeof visible.point!=='function'||!Array.isArray(rasters)||rasters.length!==7&&!same(rasters,fo13Page4RasterBounds))return held('protected-shape');
 // No new foreground may overwrite any nonwhite retained original content,
 // even when it is a vector mark rather than an image.
 for(let i=0;i<clean.pixels.length;i+=4)if([0,1,2,3].some(j=>clean.pixels[i+j]!==visible.pixels[i+j])&&(Math.min(clean.pixels[i],clean.pixels[i+1],clean.pixels[i+2])<244||clean.pixels[i+3]!==255)){
  // First failing predicate is unchanged; classify its source region only
  // for the exact refusal report. No pixel coordinate/value leaves here.
  if(onRefusal){const x=i/4%clean.w,y=Math.floor(i/4/clean.w),owner=rasters.findIndex(([l,b,r,t])=>{
   const q=range([[l,b],[l,t],[r,b],[r,t]].map(p=>clean.point(...p)));
   return x>=Math.floor(q[0])&&x<Math.ceil(q[2])&&y>=Math.floor(q[1])&&y<Math.ceil(q[3]);
  });if(owner>=0)return held('retained-nonwhite-raster-'+(owner+1));}
  return held('retained-nonwhite');
 }
 for(const [rasterIndex,scope] of rasters.entries()){
  const [l,b,r,t]=scope,points=[[l,b],[l,t],[r,b],[r,t]],box=range(points.map(p=>clean.point(...p)));
  if(!same(box,range(points.map(p=>visible.point(...p)))))return held('protected-geometry');
  const L=Math.max(0,Math.floor(box[0])),T=Math.max(0,Math.floor(box[1])),R=Math.min(clean.w,Math.ceil(box[2])),B=Math.min(clean.h,Math.ceil(box[3]));
  if(L>=R||T>=B)return held('protected-empty');
  for(let y=T;y<B;y++)for(let x=L;x<R;x++)for(let j=0;j<4;j++){
   const k=(y*clean.w+x)*4+j;if(clean.pixels[k]!==visible.pixels[k])return held('protected-raster-'+(rasterIndex+1));
  }
 }
 return true;
}
// The existing independent predicates, with refusal-only attribution.
export function proveFo13PixelScale(original,clean,visible,final,scopes,rasters,scale,onRefusal){
 const suffix=scale===1?'1':scale===1.5?'15':null;
 if(!suffix)return null;
 const fail=reason=>{onRefusal?.('fo13-pixel-'+reason+'-s'+suffix);return null;};
 const written=delta(clean,visible,scopes,reason=>fail('written-'+reason));if(!written)return null;
 const finalDelta=delta(original,final,scopes,reason=>fail('final-'+reason));if(!finalDelta)return null;
 if(!sameFrame(visible,final))return fail('carrier-drift');
 if(!fo13ProtectedForegroundUnchanged(clean,visible,rasters,fail))return null;
 return {written,finalDelta};
}
// Diagnostic only: compare the ORIGINAL, independently omitted, and final
// frames over the identical protected raster envelopes. The existing omission,
// resource closure, visible-paint and host exterior gates remain mandatory.
// A nonzero removed count does not authorize pixel replacement.
export function protectedRasterTransitionCounts(original,clean,final,rasters){
 try{
  const frames=[original,clean,final],{w,h}=original;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
     frames.some(f=>f?.w!==w||f.h!==h||f.pixels?.length!==w*h*4||typeof f.point!=='function')||
     !Array.isArray(rasters)||rasters.length!==7)return null;
  const differs=(a,b,k)=>[0,1,2,3].some(j=>a.pixels[k+j]!==b.pixels[k+j]);
  const rows=[];
  for(const scope of rasters){
   if(!Array.isArray(scope)||scope.length!==4||!scope.every(Number.isFinite)||scope[0]>=scope[2]||scope[1]>=scope[3])return null;
   const [l,b,r,t]=scope,points=[[l,b],[l,t],[r,b],[r,t]],box=range(points.map(q=>original.point(...q)));
   if(!box.every(Number.isFinite)||frames.slice(1).some(f=>!same(box,range(points.map(q=>f.point(...q))))))return null;
   const [L,T,R,B]=box.map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
   if(L<0||T<0||R>w||B>h||L>=R||T>=B)return null;
   let removed=0,finalDelta=0,retainedDelta=0;
   for(let y=T;y<B;y++)for(let x=L;x<R;x++){
    const k=(y*w+x)*4;
    if(differs(original,clean,k))removed++;
    if(differs(original,final,k))finalDelta++;
    if(differs(clean,final,k))retainedDelta++;
   }
   rows.push({removed,finalDelta,retainedDelta});
  }
  return rows;
 }catch{return null;}
}
// A new host-side, original-only omission proof. It returns no placement
// authority: the independent source pixels and resource closure must still
// agree with the actual visible host frame before it can be used.
const fo13HostCleanProofs=new WeakMap();
export async function prepareFo13HostCleanSource({source,request,open,OPS,signal,current}={}){
 const page=request?.pageNumber,profile=page===4?{valid:()=>exactFo13Page4Request(fo13NativeEdition,request,fo13NativeEdition),read:readFo13Page4CandidateInputs,operators:3,scopes:[fo13Page4Scope]}:page===5?{valid:()=>exactFo13NativeRequest(fo13NativeEdition,request),read:readFo13NativeCandidateInputs,operators:9,scopes:fo13NativeScopes}:null;
 const live=()=>!!profile&&!signal?.aborted&&typeof current==='function'&&current()&&profile.valid();
 try{
  if(!live())return null;
  const sealed=sealFo13Source(source);if(!sealed||!live())return null;
  const plan=await profile.read({source:sealed,sourceSha:fo13NativeEdition,request,open,OPS,signal});
  if(!plan||!live()||!sameFo13Source(source,sealed))return null;
  const targets=plan.rows.map(r=>({original:r.original,scope:r.box.slice()}));
  const omitted=await prepareDisplayBoundPageOmission({source:sealed,sourceSha:fo13NativeEdition,open,OPS,pageNumber:page,displayRotation:0,targets});
  if(!live()||!sameFo13Source(source,sealed)||!omitted||omitted.binding.sourceSha!==fo13NativeEdition||omitted.binding.operators!==profile.operators||!same(omitted.binding.scopes,profile.scopes))return null;
  if(await hash(omitted.bytes)!==omitted.binding.sha||!live()||!sameFo13Source(source,sealed))return null;
  if(page===5&&plan.retainedStrokes?.length)fo13HostCleanProofs.set(omitted,{sha:omitted.binding.sha,source:sealed,strokes:plan.retainedStrokes});
  return omitted;
 }catch{return null;}
}

// Current worker candidate may wrap its exact clean original in q/Q and
// append only two owned image tiles and their invisible carrier commands.
// Preserve the source stream byte for byte; a foreign vector change or
// extra paint op cannot use the exterior reproduction route.
export async function fo13ExteriorRetainedGraph({clean,candidate,source,current}={}){
 const proof=clean&&fo13HostCleanProofs.get(clean),live=()=>!!proof&&typeof current==='function'&&current()===true&&sameFo13Source(source,proof.source);
 try{
  if(!live()||!reviewedFixedBytes(candidate)||await hash(clean.bytes)!==proof.sha||!live())return null;
  const nextBytes=copyReviewedFixedBytes(candidate),old=await PDFDocument.load(clean.bytes,{updateMetadata:false,throwOnInvalidObject:true}),next=await PDFDocument.load(nextBytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(!live()||!equalReviewedFixedBytes(candidate,nextBytes)||!await sameFo13OriginalResourceSubset(next,5,'carrier')||!live())return null;
  const streams=doc=>{const p=doc.getPage(4),v=p.node.get(PDFName.of('Contents')),refs=v instanceof PDFArray?v.asArray():[v];return refs.map(ref=>{const r=doc.context.lookup(ref);return r instanceof PDFRawStream?decodePDFRawStream(r).decode():null;});};
  const a=streams(old),b=streams(next),str=v=>new TextDecoder('latin1').decode(v);
  if(a.length!==1||b.length!==5||a.some(v=>!v)||b.some(v=>!v)||!equalReviewedFixedBytes(a[0],b[1])||str(b[0]).trim()!=='q'||str(b[2]).trim()!=='Q')return null;
  const number='(-?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+))',image=new RegExp('^q\\s+1 0 0 1 '+number+' '+number+' cm\\s+1 0 0 1 0 0 cm\\s+'+number+' 0 0 '+number+' 0 0 cm\\s+1 0 0 1 0 0 cm\\s+(/Image-\\d+) Do\\s+Q$','u');
  const tokens=str(b[3]).trim().match(/q\s+[\s\S]*?\s+Q(?=\s|$)/gu);
  if(tokens?.length!==2||tokens.join('\n')!==str(b[3]).trim())return null;
  const aliases=new Set();
  for(const [i,t] of tokens.entries()){const m=image.exec(t),scope=fo13NativeScopes[i];if(!m)return null;const [x,y,w,h]=m.slice(1,5).map(Number);if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||x!==scope[0]||y!==scope[1]||x+w>scope[2]||y+h>scope[3]||aliases.has(m[5]))return null;aliases.add(m[5]);}
  const carrier=str(b[4]).trim().split(/\n/u);
  if(carrier.length!==2||carrier.some((line,i)=>!new RegExp('^q /LocalDisplayCjkAlpha'+i+' gs BT /LocalDisplayCjkText'+i+' [-0-9.]+ Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 [-0-9.]+ [-0-9.]+ Tm <[0-9A-Fa-f]+> Tj ET Q$','u').test(line)))return null;
  if(!live()||!equalReviewedFixedBytes(candidate,nextBytes))return null;
  return Object.freeze({stroke:fo13ExteriorStrokeScope,strokes:Object.freeze(proof.strokes.map(r=>r.scope)),current:()=>live()&&equalReviewedFixedBytes(candidate,nextBytes)});
 }catch{return null;}
}
const fo13VerifiedPrior=new WeakMap();
export function verifiedFo13Page5Bytes(result,source,sha){const p=fo13VerifiedPrior.get(result);return !!p&&p.sha===sha&&sameFo13Source(source,p.bytes);}
export async function prepareFo13TwoLineNativeCandidate({source,sourceSha,request,open,OPS,createCanvas,signal,onStage}={}){
 let sealed;
 const live=()=>!signal?.aborted&&exactFo13NativeRequest(sourceSha,request)&&(!sealed||sameFo13Source(source,sealed));
 const note=stage=>{if(!live())throw Error('stale-fo13-source');try{onStage?.(stage);}catch{}if(!live())throw Error('stale-fo13-source');};
 try{
  if(!live()||typeof createCanvas!=='function'||typeof open!=='function'||!OPS)return null;
  sealed=sealFo13Source(source);if(!sealed)return null;
  note('typed-reading');if(!live())return null;
  const plan=await readFo13NativeCandidateInputs({source:sealed,sourceSha,request,open,OPS,signal});if(!plan||!live())return null;
  const {rows,rasters}=plan,scopes=rows.map(r=>r.box);
  note('source-omission');
  const omitted=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber:5,displayRotation:0,
    targets:rows.map(r=>({scope:r.box,original:r.original})),onStage:stage=>note('omission-'+stage)});
  if(!live()||!omitted||omitted.binding.operators!==9||!same(omitted.binding.scopes,scopes))return null;
  note('omission-raster');
  const original=await readPage(open,sealed,5,createCanvas,signal);if(!live())return null;
  const clean=await readPage(open,omitted.bytes,5,createCanvas,signal);
  if(!live()||!original||!clean||original.pages!==clean.pages||!same(original.view,clean.view)||original.rotation!==clean.rotation)return null;
  const removed=original.renders.map((r,i)=>delta(r,clean.renders[i],scopes));if(removed.some(x=>!x))return null;
  note('visible-paint');
  const painted=await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber:5,displayRotation:0,
    rows:rows.map(r=>({...r,createCanvas})),signal,onStage:note});
  if(!live()||!painted||!await sameFo13OriginalResourceSubset(await PDFDocument.load(painted.visiblePdf,{updateMetadata:false,throwOnInvalidObject:true}),5,'visible'))return null;
  note('search-layer');
  const visibleSha=await hash(painted.visiblePdf);if(!live())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha,pageNumber:5,displayRotation:0,rows:painted.rows,signal});
  if(!live()||!final||!await sameFo13OriginalResourceSubset(await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),5,'carrier'))return null;
  note('independent-reopen');
  const v=await readPage(open,painted.visiblePdf,5,createCanvas,signal);if(!live())return null;
  const f=await readPage(open,final,5,createCanvas,signal);
  if(!live()||!v||!f||[v,f].some(r=>r.pages!==original.pages||r.rotation!==0||!same(r.view,original.view))||!same(clean.items,v.items))return null;
  note('native-readback');
  const additions=[];let next=0;
  for(const item of f.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length||additions.length!==2||!additions.every((item,i)=>carrierOwner(item,painted.rows,0)===i)||
    flat(additions.map(r=>r[0]).join(' '))!==flat(request.rows[0].localized)||
    f.items.some(r=>fo13LineHashes.includes(textSHA(r[0].trim()))))return null;
  note('pixel-proof');
  const changes=[],rasterAttribution=[];
  for(const [i,scale] of [1,1.5].entries()){
   const proof=proveFo13PixelScale(original.renders[i],clean.renders[i],v.renders[i],f.renders[i],scopes,rasters,scale,note);if(!proof)return null;
   changes.push({scale,removed:removed[i],...proof});
   rasterAttribution.push({scale,rasters:protectedRasterTransitionCounts(original.renders[i],clean.renders[i],f.renders[i],rasters)});
  }
  const sha=await hash(final);
  if(!live())return null;
  try{if(!await sameFo13NonselectedPages(await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),5)){note('fo13-other-page-graph-held');return null;}}catch{note('fo13-other-page-graph-held');return null;}
  if(!live())return null;
  const result={bytes:final,binding:{sourceSha,pageNumber:5,displayRotation:0,scopes,sha,changes},rasterAttribution};
  fo13VerifiedPrior.set(result,{bytes:final.slice(),sha});return result;
 }catch{return null;}
}

// Exact single Fo13 page-4 reading. Its original native glyph descenders
// overlap a raster's pixel envelope. Only the independently clean omitted
// page may be the protection baseline; the actual image resources are
// separately sealed and every new foreground pixel is outside the raster.
export async function readFo13Page4CandidateInputs({source,sourceSha,request,open,OPS,signal}={}){
 let task;
 try{
  if(signal?.aborted||typeof open!=='function'||!OPS||!exactFo13Page4Request(sourceSha,request,fo13NativeEdition))return null;
  const sealed=sealFo13Source(source);if(!sealed||await hash(sealed)!==sourceSha)return null;
  const live=()=>!signal?.aborted&&sameFo13Source(source,sealed)&&exactFo13Page4Request(sourceSha,request,fo13NativeEdition);
  task=open(new Uint8Array(sealed));const doc=await task.promise,page=await doc.getPage(4);if(!live()||doc.numPages!==6||page.rotate!==0||!same(page.view,request.view))return null;
  const raw=await page.getTextContent(),list=await page.getOperatorList();if(!live()||textSHA(JSON.stringify(list.fnArray))!=='ef67ba0fdda8e9f827b742c5b1ad9b92f13078fa35f83889453479b014ea455b')return null;
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:4,OPS});if(!live())return null;
  const unit=section.units[11],row=request.rows[0],sections=Array.from({length:6},(_,i)=>({p:i+1}));sections[3]=section;
  const token=await preparePublicTechnicalPhrasePage({fileDigest:fo13NativeEdition,sections},section),reading=publicTechnicalPhraseReading(token,unit);
  if(!live()||!reading||reading.sourceSHA!==fo13Page4Source||reading.targetSHA!==fo13Page4Target||reading.text!==row.localized||reading.sourceOnly!==true||reading.paintAuthority!==false||unit?.orig!==row.original||unit.boxes.length!==1||['x','y','w','h'].some(k=>unit.boxes[0][k]!==row.boxes[0][k]))return null;
  const rasters=rasterBounds(list,OPS),annotations=await page.getAnnotations({intent:'any'}),items=raw.items.filter(i=>i.str?.trim()===row.original&&i.dir==='ltr');
  if(!live()||items.length!==1||textSHA(JSON.stringify(rasters))!==fo13Page4RasterSHA||!same(rasters,fo13Page4RasterBounds)||annotations.length!==1||textSHA(JSON.stringify(annotations.map(a=>a.rect)))!=='1805cc64e1b920bce1ac7c705e9de42097406ac3d61b70bbdddbc6fe1ffb00b8'||annotations.some(a=>!inside(a.rect,page.view)||overlap(a.rect,fo13Page4Scope)))return null;
  const item=items[0],p=row.boxes[0],style=sourceInkFont(list,fo13Page4Operators,OPS);
  if(style?.ink!=='#000000'||!style.font||!same([item.transform[4],item.transform[5],item.width,item.height],[p.x,p.y,p.w,p.h]))return null;
  const traits=pdfFontTraits(page.commonObjs.get(style.font));if(traits.bold||traits.italic)return null;
  const inkExclusion=roundedFo13InkExclusions(rasters,fo13Page4Scope,[page.getViewport({scale:1}),page.getViewport({scale:1.5})]);if(!inkExclusion)return null;
  const tile={box:fo13Page4Scope.slice(),original:row.original,localized:row.localized,placement:{x:p.x+.75,y:p.y,size:p.h},ink:style.ink,traits,inkExclusion},geometry=bindFo13ProtectedTileGeometry(tile,{edition:fo13NativeEdition,page:4});if(!geometry)return null;const result={rows:[{...tile,fo13ProtectedTileGeometry:geometry}],rasters,sourceOnly:true,paintAuthority:false};
  await task.destroy();task=null;return live()?result:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export async function prepareFo13Page4NativeCandidate({source,sourceSha,original,priorPage5,request,open,OPS,createCanvas,signal,onStage}={}){
 let sealed,originalSealed;
 const live=()=>!signal?.aborted&&(!originalSealed||sameFo13Source(original,originalSealed))&&exactFo13Page4Request(sourceSha,request,fo13NativeEdition)&&(!sealed||sameFo13Source(source,sealed));
 const note=stage=>{if(!live())throw Error('stale-fo13-page4-source');try{onStage?.(stage);}catch{}if(!live())throw Error('stale-fo13-page4-source');};
 try{
  if(!live()||typeof createCanvas!=='function'||typeof open!=='function'||!OPS)return null;
  sealed=sealFo13Source(source);if(!sealed)return null;
  if(sourceSha!==fo13NativeEdition){if(!verifiedFo13Page5Bytes(priorPage5,source,sourceSha))return null;originalSealed=sealFo13Source(original);if(!originalSealed||await hash(originalSealed)!==fo13NativeEdition||!live())return null;}else if(original!==undefined||priorPage5!==undefined)return null;
  note('typed-reading');const plan=await readFo13Page4CandidateInputs({source:sealed,sourceSha,request,open,OPS,signal});if(!plan||!live())return null;
  if(originalSealed&&!await readFo13Page4CandidateInputs({source:originalSealed,sourceSha:fo13NativeEdition,request,open,OPS,signal}))return null;if(!live())return null;
  const {rows,rasters}=plan,scopes=rows.map(r=>r.box);
  note('source-omission');const omitted=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber:4,displayRotation:0,targets:rows.map(r=>({scope:r.box,original:r.original})),...(originalSealed?{fo13Page4Original:originalSealed,fo13PriorPage5:priorPage5}:{}),onStage:stage=>note('omission-'+stage)});
  if(!live()||!omitted||omitted.binding.operators!==3||!same(omitted.binding.scopes,scopes))return null;
  note('omission-raster');const originalPage=await readPage(open,sealed,4,createCanvas,signal);if(!live())return null;
  const clean=await readPage(open,omitted.bytes,4,createCanvas,signal);if(!live()||!originalPage||!clean||originalPage.pages!==clean.pages||!same(originalPage.view,clean.view)||originalPage.rotation!==clean.rotation)return null;
  const removed=originalPage.renders.map((r,i)=>delta(r,clean.renders[i],scopes));if(removed.some(x=>!x))return null;
  note('visible-paint');const painted=await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber:4,displayRotation:0,rows:rows.map(r=>({...r,createCanvas})),signal,onStage:note});
  if(!live()||!painted||!await sameFo13OriginalResourceSubset(await PDFDocument.load(painted.visiblePdf,{updateMetadata:false,throwOnInvalidObject:true}),4,'visible'))return null;
  note('search-layer');const visibleSha=await hash(painted.visiblePdf);if(!live())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha,pageNumber:4,displayRotation:0,rows:painted.rows,signal});
  if(!live()||!final||!await sameFo13OriginalResourceSubset(await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),4,'carrier'))return null;
  note('independent-reopen');const v=await readPage(open,painted.visiblePdf,4,createCanvas,signal);if(!live())return null;
  const f=await readPage(open,final,4,createCanvas,signal);if(!live()||!v||!f||[v,f].some(r=>r.pages!==originalPage.pages||r.rotation!==0||!same(r.view,originalPage.view))||!same(clean.items,v.items))return null;
  note('native-readback');const additions=[];let next=0;for(const item of f.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length||additions.length!==1||carrierOwner(additions[0],painted.rows,0)!==0||flat(additions[0][0])!==flat(request.rows[0].localized)||f.items.some(r=>textSHA(r[0].trim())===fo13Page4Source))return null;
  note('pixel-proof');const changes=[];for(const [i,scale] of [1,1.5].entries()){
   const proof=proveFo13PixelScale(originalPage.renders[i],clean.renders[i],v.renders[i],f.renders[i],scopes,rasters,scale,note);if(!proof)return null;
   changes.push({scale,removed:removed[i],...proof});
  }
  try{if(!await sameFo13NonselectedPages(await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}))){note('fo13-other-page-graph-held');return null;}}catch{note('fo13-other-page-graph-held');return null;}
  const sha=await hash(final);if(!live())return null;return {bytes:final,binding:{sourceSha,pageNumber:4,displayRotation:0,scopes,sha,changes},cleanBytes:omitted.bytes,cleanSha:omitted.binding.sha};
 }catch{return null;}
}

// Prefer the existing source-profile measured width and minimal extra
// quarter-point right edge when that exact original vacancy is proved.
// The original owner can instead use a smaller measured font. Never extend
// into foreign ink or accept a caller width estimate.
function validDisjointFitGeometry(plan){
 const a=plan?.placementScope,b=plan?.measuredFenceScope,p=plan?.placement;
 return Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&[...a,...b,p?.x].every(Number.isFinite)&&a[0]<a[2]&&a[1]<a[3]&&a[0]===b[0]&&a[1]===b[1]&&a[3]===b[3]&&b[2]>=a[2]&&p.x>=a[0]&&p.x<a[2];
}
export function minimalMeasuredNativeFitScope(plan,metrics){
 if(!validDisjointFitGeometry(plan)||!Number.isFinite(metrics?.requiredPx)||metrics.requiredPx<=0)return null;
 const a=plan.placementScope,b=plan.measuredFenceScope,p=plan.placement;
 const start=(p.x-a[0])*4,need=Math.ceil(start+metrics.requiredPx+2);
 if(need<=Math.floor((a[2]-a[0])*4))return a.slice();
 const right=a[0]+need/4;
 if(right<=a[2]||right>b[2]||Math.floor((right-a[0])*4)<need)return null;
 return [a[0],a[1],right,a[3]];
}
// The additional rounded strip must be actual unmodified, strictly opaque
// white in BOTH original and clean renders. This is stronger than checking
// only changed pixels and independent of coarse native bounds.
export function exactDisjointFitExtensionVacancy(before,clean,base,expanded){
 if(!Array.isArray(base)||!Array.isArray(expanded)||base.length!==4||expanded.length!==4||![...base,...expanded].every(Number.isFinite)||
  base[0]!==expanded[0]||base[1]!==expanded[1]||base[3]!==expanded[3]||expanded[2]<base[2])return false;
 if(expanded[2]===base[2])return true;
 if(!before||!clean||before.w!==clean.w||before.h!==clean.h||before.pixels?.length!==before.w*before.h*4||clean.pixels?.length!==before.pixels.length)return false;
 const [l,t,r,b]=range([[base[2],base[1]],[base[2],base[3]],[expanded[2],base[1]],[expanded[2],base[3]]].map(q=>before.point(...q)));
 const sameRegion=range([[base[2],base[1]],[base[2],base[3]],[expanded[2],base[1]],[expanded[2],base[3]]].map(q=>clean.point(...q)));
 if(!same([l,t,r,b],sameRegion)||![l,t,r,b].every(Number.isFinite))return false;
 const L=Math.floor(l),T=Math.floor(t),R=Math.ceil(r),B=Math.ceil(b);
 if(L<0||T<0||R>before.w||B>before.h||R<=L||B<=T)return false;
 for(let y=T;y<B;y++)for(let x=L;x<R;x++){const k=(y*before.w+x)*4;
  for(let j=0;j<4;j++)if(before.pixels[k+j]!==255||clean.pixels[k+j]!==255)return false;}
 return true;
}
export function selectMeasuredNativeFitScope(plan,metrics,before,clean){
 if(!validDisjointFitGeometry(plan)||!Number.isFinite(metrics?.requiredPx)||metrics.requiredPx<=0||!Array.isArray(before)||!before.length||!Array.isArray(clean)||clean.length!==before.length)return null;
 const preferred=minimalMeasuredNativeFitScope(plan,metrics),base=plan.placementScope;
 if(preferred&&before.every((r,i)=>exactDisjointFitExtensionVacancy(r,clean[i],base,preferred)))return preferred;
 // No extension: actual glyph metrics, renderer and independent final
 // protected pixels still decide whether the original source owner fits.
 return base.slice();
}
function measuredDisjointFitMetrics(plan,target,createCanvas){
 let c;try{
  c=createCanvas(8,8);const g=c.getContext('2d');
  g.font=(plan.traits.italic?'italic ':'')+(plan.traits.bold?'bold ':'')+'32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const m=g.measureText(target),carrier=Array.from(target).map(ch=>g.measureText(ch).width/32);
  if(![m.width,m.actualBoundingBoxRight,m.actualBoundingBoxLeft,...carrier].every(Number.isFinite)||carrier.some(x=>!Number.isSafeInteger(Math.round(x*1000))||Math.round(x*1000)<=0))return null;
  return {requiredPx:Math.max(m.width,m.actualBoundingBoxRight,carrier.reduce((n,x)=>n+Math.round(x*1000),0)*32/1000)};
 }catch{return null;}finally{if(c)c.width=c.height=1;}
}

// Separate one-row verified fit candidate. Reuse actual native carrier
// measured geometry and dual-scale source/clean/visible/final
// proof. Source-only geometry is never enough to return a worker receipt.
export async function prepareNativeFitDisjointReplacement({source,sourceSha,pageNumber,rowIndex,original,target,expectedBox,open,OPS,createCanvas,signal,onStage}={}){
 if(typeof createCanvas!=='function'||signal?.aborted||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(source,k))||source.length>8*1024*1024)return null;
 const sealed=source.slice();
 const note=stage=>{try{onStage?.(stage);}catch{}};
 try{
  note('disjoint-fit-source');
  const plan=await prepareNativeFitDisjointSource({source:sealed,sourceSha,pageNumber,rowIndex,original,target,expectedBox,open,OPS,signal});
  if(!plan)return null;
  const omitted=readNativeFitDisjointOmission(plan,source),current=()=>!signal?.aborted&&nativeFitDisjointSourceCurrent(plan,source);
  if(!omitted||!current())return null;
  const sourceScope=plan.sourceScope;
  note('disjoint-fit-omission-raster');
  const before=await readPage(open,sealed.slice(),pageNumber,createCanvas,signal);
  const clean=await readPage(open,omitted,pageNumber,createCanvas,signal);
  if(!before||!clean||before.rotation!==0||clean.rotation!==0||before.pages!==clean.pages||!same(before.view,clean.view)||!current())return null;
  const removed=before.renders.map((r,i)=>delta(r,clean.renders[i],[sourceScope]));if(removed.some(x=>!x))return null;
  const metrics=measuredDisjointFitMetrics(plan,target,createCanvas);
  const scope=selectMeasuredNativeFitScope(plan,metrics,before.renders,clean.renders);
  if(!scope)return null;
  note('disjoint-fit-visible');
  const painted=await paintDisplayNativeCjkCandidate({omissionPdf:omitted,omissionSha:plan.omissionSha,pageNumber,displayRotation:0,
   rows:[{box:scope,localized:target,placement:plan.placement,ink:plan.ink,traits:plan.traits,createCanvas}],signal,onStage:note});
  if(!painted||painted.rows.length!==1||!current())return null;
  note('disjoint-fit-carrier');
  const final=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha:await hash(painted.visiblePdf),pageNumber,displayRotation:0,rows:painted.rows,signal});
  if(!final||!current())return null;
  const v=await readPage(open,painted.visiblePdf,pageNumber,createCanvas,signal),f=await readPage(open,final,pageNumber,createCanvas,signal);
  if(!v||!f||[v,f].some(r=>r.pages!==before.pages||r.rotation!==0||!same(r.view,before.view))||!same(clean.items,v.items)||!current())return null;
  let n=0;const additions=[];for(const item of f.items){if(n<clean.items.length&&same(item,clean.items[n]))n++;else additions.push(item);}
  if(n!==clean.items.length||additions.length!==1||carrierOwner(additions[0],painted.rows,0)!==0)return null;
  if(!await sameAtomicPrimaryNonselectedPages(await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber)||!current())return null;
  note('disjoint-fit-pixel-proof');
  const changes=[];
  for(const [i,scale] of [1,1.5].entries()){
   const base=clean.renders[i],next=v.renders[i],written=delta(base,next,[scope]),finalDelta=delta(before.renders[i],f.renders[i],[scope]);
   if(!written||!finalDelta||!sameFrame(next,f.renders[i]))return null;
   // The new foreground may touch only strictly white, opaque clean
   // pixels. Nonwhite neighbor/line/artwork ink inside a candidate scope
   // is still protected, even when a coarse text box was disjoint.
   for(let k=0;k<base.pixels.length;k+=4){
    if([0,1,2,3].every(j=>base.pixels[k+j]===next.pixels[k+j]))continue;
    if([0,1,2,3].some(j=>base.pixels[k+j]!==255)||next.pixels[k+3]!==255)return null;
   }
   changes.push({scale,removed:removed[i],written,finalDelta});
  }
  const outputSha=await hash(final);if(!current())return null;
  return {bytes:final,binding:{sourceSha,pageNumber,displayRotation:0,scopes:[scope],sourceScope,sha:outputSha,changes,sourceSHA:plan.sourceSHA,targetSHA:plan.targetSHA,measuredFenceUsed:scope[2]>plan.placementScope[2],requiredPx:metrics.requiredPx,placement:{...painted.rows[0].placement},advances:Array.from(target,ch=>Math.round(painted.rows[0].measure(ch)*1000))}};
 }catch{return null;}
}

// A later URL worker must not alter the already verified different-page fit.
 // Bind both exact actual byte digests, the complete nonselected graph, and
 // independent native transcript + full prior fit pixels at both scales.
export async function verifyDisjointFitUrlSuccessor({source,sourceSha,candidate,finalSha,fitPage,urlPage,open,createCanvas,signal,current}={}){
 const live=()=>!signal?.aborted&&current?.()===true;
 try{
  if(!live()||!Number.isSafeInteger(fitPage)||fitPage<1||fitPage>24||urlPage!==2||fitPage===urlPage||!(source instanceof Uint8Array)||!(candidate instanceof Uint8Array)||sourceSha===finalSha||await hash(source)!==sourceSha||!live()||await hash(candidate)!==finalSha||!live())return false;
  const a=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),b=await PDFDocument.load(candidate,{updateMetadata:false,throwOnInvalidObject:true});
  if(!await sameAtomicPrimaryNonselectedPages(a,b,urlPage)||!live())return false;
  const before=await readPage(open,source,fitPage,createCanvas,signal),after=await readPage(open,candidate,fitPage,createCanvas,signal);
  if(!before||!after||!live()||before.pages!==after.pages||before.rotation!==after.rotation||!same(before.view,after.view)||!same(before.nativeItems,after.nativeItems)||before.renders.length!==2||after.renders.length!==2)return false;
  for(const [i,r] of before.renders.entries()){
   const t=after.renders[i];if(r.w!==t.w||r.h!==t.h||r.pixels.length!==t.pixels.length)return false;
   for(let j=0;j<r.pixels.length;j++)if(r.pixels[j]!==t.pixels[j])return false;
  }
  return live()&&await hash(source)===sourceSha&&live()&&await hash(candidate)===finalSha&&live();
 }catch{return false;}
}

// All frames are independently rendered using one outline renderer/context
// family. The input is only a pixel comparison, never placement authority.
// Exact white opaque background, sameFrame and existing exterior/ink proof
// are mandatory; any one-pixel foreign or expected/actual difference holds.
export function proveNativeFitOutlineScale({original:a,clean:b,expected:v,candidate:f,sourceScope,placementScope,scope}={}){
 const frames=[a,b,v,f];
 if(!a||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w*a.h>2_000_000||frames.some(r=>!r||r.w!==a.w||r.h!==a.h||r.pixels?.length!==a.w*a.h*4||typeof r.point!=='function'))return 'shape';
 for(const r of frames)for(let k=3;k<r.pixels.length;k+=4)if(r.pixels[k]!==255)return 'opacity';
 let reason;
 if(!delta(a,b,[sourceScope],r=>{reason=r;}))return 'omission-'+reason;
 if(!delta(b,v,[scope],r=>{reason=r;}))return 'expected-'+reason;
 if(!delta(a,f,[scope],r=>{reason=r;}))return 'candidate-'+reason;
 if(!sameFrame(v,f))return 'expected-candidate';
 if(!exactDisjointFitExtensionVacancy(a,b,placementScope,scope))return 'vacancy';
 // Exact expected foreground, not a worker-provided pixel count. Any
 // changed nonwhite clean ink, even inside the proposed scope, is held.
 for(let k=0;k<b.pixels.length;k+=4)if([0,1,2,3].some(j=>b.pixels[k+j]!==v.pixels[k+j])&&([0,1,2,3].some(j=>b.pixels[k+j]!==255)||v.pixels[k+3]!==255))return 'protected-ink';
 return 'pass';
}

// Independent actual window-side verification of the transferred candidate.
// The worker's geometry/receipt is not authority. Re-derive source, exact
// target and clean PDF, rebuild the expected target foreground on the host,
// and compare real outline pixels plus actual default-renderer exterior.
export async function verifyNativeFitDisjointHostCandidate({source,sourceSha,request,candidate,receipt,open,OPS,createCanvas,signal,current,onStage}={}){
 let plan,last='fit-host-admission';
 const stage=s=>{last=s;try{onStage?.(s);}catch{}},hold=s=>{stage(s);return false;};
 const live=()=>!signal?.aborted&&current?.()===true&&(!plan||nativeFitDisjointSourceCurrent(plan,source));
 try{
  const wire=disjointFitWireRequest(sourceSha,request);
  if(!wire||!live()||!(candidate instanceof Uint8Array)||!receipt||receipt.sourceSha!==sourceSha||await hash(candidate)!==receipt.finalSha||!live())return hold('fit-host-admission-held');
  const p=disjointFitWireProof(wire,sourceSha,receipt.scopes,receipt.proofs,receipt.nativeFit),r=wire.rows[0];
  if(!p)return hold('fit-host-wire-held');
  stage('fit-host-source');
  plan=await prepareNativeFitDisjointSource({source,sourceSha,pageNumber:wire.pageNumber,rowIndex:r.rowIndex,original:r.original,target:r.localized,expectedBox:r.boxes[0],open,OPS,signal});
  const omitted=plan&&readNativeFitDisjointOmission(plan,source);
  if(!plan||!omitted||!live()||!same(plan.sourceScope,p.sourceScope)||plan.sourceSHA!==p.sourceSHA||plan.targetSHA!==p.targetSHA)return hold('fit-host-source-held');
  const metrics=measuredDisjointFitMetrics(plan,r.localized,createCanvas),preferred=minimalMeasuredNativeFitScope(plan,metrics),scope=p.measuredFenceUsed?preferred:(validDisjointFitGeometry(plan)?plan.placementScope:null);
  if(!scope||!same(scope,p.placementScope)||metrics?.requiredPx!==p.requiredPx||(scope[2]>plan.placementScope[2])!==p.measuredFenceUsed)return hold('fit-host-measured-scope-held');
  stage('fit-host-expected-foreground');
  const expected=await paintDisplayNativeCjkCandidate({omissionPdf:omitted,omissionSha:plan.omissionSha,pageNumber:wire.pageNumber,displayRotation:0,
   rows:[{box:scope,localized:r.localized,placement:plan.placement,ink:plan.ink,traits:plan.traits,createCanvas}],signal});
  const expectedRow=expected?.rows?.[0];
  if(!expectedRow||expected.rows.length!==1||!same(expectedRow.placement,p.placement)||!same(Array.from(r.localized,ch=>Math.round(expectedRow.measure(ch)*1000)),p.advances)||!live())return hold('fit-host-expected-foreground-held');
  const raw=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),next=await PDFDocument.load(candidate,{updateMetadata:false,throwOnInvalidObject:true});
  if(!await sameAtomicPrimaryNonselectedPages(raw,next,wire.pageNumber)||!live())return hold('fit-host-nonselected-held');
  const read=async(o,bytes,alpha=false)=>readPage(o,bytes,wire.pageNumber,createCanvas,signal,alpha);
  stage('fit-host-default-renders');
  const d=await read(open,source),dc=await read(open,omitted),e=await read(open,candidate);
  if(!d||!dc||!e||!live()||[d,dc,e].some(q=>q.rotation!==0||q.pages!==d.pages||!same(q.view,wire.view)))return hold('fit-host-default-render-held');
  for(const [i,f] of d.renders.entries())if(!delta(f,e.renders[i],[scope])||!exactDisjointFitExtensionVacancy(f,dc.renders[i],plan.placementScope,scope))return hold('fit-host-default-exterior-held');
  d.renders.length=dc.renders.length=e.renders.length=0;
  stage('fit-host-outline-renders');
  // The private worker renders all four in its default outline context.
  // Match the context convention across every host outline comparison,
  // without borrowing worker pixels or dropping per-channel opacity.
  const outline=atomicPrimaryOutlineOpen(open),before=await read(outline,source),clean=await read(outline,omitted),visible=await read(outline,expected.visiblePdf),final=await read(outline,candidate);
  if(!before||!clean||!visible||!final||!live()||[before,clean,visible,final].some(q=>q.rotation!==0||q.pages!==d.pages||!same(q.view,wire.view))||!same(visible.items,clean.items))return hold('fit-host-outline-render-held');
  let n=0;const additions=[];for(const item of final.items){if(n<clean.items.length&&same(item,clean.items[n]))n++;else additions.push(item);}
  if(n!==clean.items.length||additions.length!==1||carrierOwner(additions[0],expected.rows,0)!==0)return hold('fit-host-native-readback-held');
  for(const [i,a] of before.renders.entries()){
   const proof=proveNativeFitOutlineScale({original:a,clean:clean.renders[i],expected:visible.renders[i],candidate:final.renders[i],sourceScope:plan.sourceScope,placementScope:plan.placementScope,scope});
   if(proof!=='pass')return hold('fit-host-outline-'+(i===0?'one':'one-five')+'-'+proof+'-held');
  }
  if(!live()||await hash(candidate)!==receipt.finalSha||!live())return hold('fit-host-custody-held');
  stage('fit-host-proved');return true;
 }catch{return hold(last+'-exception');}
}

export async function prepareDisplayNativePageReplacement({source,sourceSha,pageNumber,displayRotation,targets,open,OPS,createCanvas,signal,onStage}={}){
 const claimedComposite=source instanceof Uint8Array&&source.length===telCompositeBytes&&sourceSha===telCompositeEdition&&displayRotation===0&&pageNumber===1&&Array.isArray(targets)&&targets.length===1;
 const first=claimedComposite?Object.getOwnPropertyDescriptor(targets,'0'):null;
 const compositeTarget=first&&Object.hasOwn(first,'value')&&isVerifiedTelComposite(first.value,{sourceSha,pageNumber})?first.value:null;
 const composite=!!compositeTarget;
 const liveComposite=()=>{try{const d=Object.getOwnPropertyDescriptor(targets,'0');return targets.length===1&&d&&Object.hasOwn(d,'value')&&d.value===compositeTarget;}catch{return false;}};
 let preservedHeadingCurrent=null;
 const check=()=>{if(composite&&!liveComposite()||preservedHeadingCurrent&&!preservedHeadingCurrent())throw Error('stale-native-target');};
 if(!(source instanceof Uint8Array)||source.length<14||source.length>8*1024*1024&&!composite||
    !/^[a-f0-9]{64}$/u.test(sourceSha??'')||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
    ![0,90,180,270].includes(displayRotation)||!Array.isArray(targets)||!targets.length||targets.length>192||
    typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted)return null;
 const note=stage=>{check();try{onStage?.(stage);}catch{}check();};
 try{
  const sealed=source.slice();if(await hash(sealed)!==sourceSha)return null;check();
  note('typed-reading');
  let task,rows=[];
  try{
   task=open(sealed.slice());const doc=await task.promise;check();const page=await doc.getPage(pageNumber);check();
   if(doc.numPages>24||page.rotate!==displayRotation)return null;
   const viewport=page.getViewport({scale:2}),list=await page.getOperatorList();check();const raw=await page.getTextContent(),items=raw.items;check();
   if(list.fnArray.length>6000||items.length>1500)return null;
   const lines=items.filter(i=>typeof i.str==='string').map(i=>i.str);
   const headingReproof=nativeRasterHeadingReproof({page,raw,list,OPS,viewport,rotation:displayRotation});
   if(targets.some(t=>t?.kind==='public-bom')){
    rows=await verifyDualBomWorkerRows({source:sealed,sourceSha,page,pageCount:doc.numPages,items,list,OPS,targets,signal});
    if(!rows||!exactDualBomScopes(rows.map(r=>r.box)))return null;
    rows.forEach(r=>{r.createCanvas=createCanvas;});
   }else for(const t of composite?compositeTarget.boxes:targets){

    if(!t||typeof t.original!=='string'||typeof t.localized!=='string'||!composite&&['tel-composite','tel-composite-member'].includes(t.kind))return null;
    if(t.kind==='material'||t.kind==='caption'){
     const typed=displayRotation===0&&readScopedNativePlan({kind:t.kind,source:t.original,localized:t.localized});
     if(!typed||!Array.isArray(t.scope)||t.scope.length!==4||!t.scope.every(number)||!inside(t.scope,page.view)||
       rows.some(r=>overlap(r.box,t.scope))||![t.placement?.x,t.placement?.y,t.placement?.size].every(number))return null;
     rows.push({kind:t.kind,typed,box:t.scope,original:typed.original,localized:typed.target,placement:t.placement,createCanvas});continue;
    }
    if(!t.box)return null;
    let headingBound=null;
    if(composite){if(t.kind!=='tel-composite-member')return null;}else if(t.kind==='contextual'){if(!isVerifiedNativeContextualTarget(t,{sourceSha,pageNumber})||displayRotation!==0)return null;}else if(t.kind==='legacy-primary-single'){if(targets.length!==1||!isVerifiedLegacyPrimarySingleTarget(t,{sourceSha,pageNumber})||displayRotation!==0)return null;}else{
    let calls=0;
    const reading=await renderText(t.original,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},
     {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:lines});
    if(calls||reading.issue||reading.untranslated||flat(reading.text)!==flat(t.localized)){
     const source=t.original,target=t.localized,box=t.box;
     headingBound=await headingReproof({source,target,box,current:()=>!signal?.aborted&&targets.includes(t)&&t.original===source&&t.localized===target&&t.box===box});
     if(!headingBound||targets.length!==1||t.kind!=='display')return null;
     const coords=[box.x,box.y,box.w,box.h];
     preservedHeadingCurrent=()=>!signal?.aborted&&targets.length===1&&targets[0]===t&&t.original===source&&t.localized===target&&t.box===box&&[box.x,box.y,box.w,box.h].every((v,i)=>v===coords[i]);
    }
    }
    const frame=['contextual','legacy-primary-single'].includes(t.kind)?nativeContextualDisplayFrame:nativeDisplayFrame;
    const bound=headingBound??frame({source:t.original,target:t.localized,box:t.box,items,list,ops:OPS,viewport,rotation:displayRotation});
    if(!bound)return null;
    const expanded=scopeFromFrame(bound.frame,viewport);
    if(!inside(expanded,page.view))return null;
    const item=items.find(i=>i.str?.trim()===t.original&&i.dir==='ltr');
    const neighbors=items.filter(i=>i!==item&&i.str?.trim()).map(nativeItemBounds);
    if(!item)return null;
    const nativeSource=nativeItemBounds(item),scope=fenceDisplayScope(expanded,nativeSource,neighbors);
    if(!scope)return null;
    let font;try{font=page.commonObjs.get(bound.font);}catch{return null;}
    if(!item||!font)return null;
    rows.push({kind:'display',box:scope,nativeSource,original:t.original,localized:t.localized,placement:{x:item.transform[4],y:item.transform[5],size:item.height},
      ink:bound.ink,traits:pdfFontTraits(font),createCanvas,...(headingBound?{preservedRasterOwner:headingBound.rasterOwner}:{})});
   }
  }finally{if(task)await task.destroy().catch(()=>{});check();}
  const boundRows=rows.filter(r=>r.kind==='display'),joint=fenceJointDisplayScopes(boundRows.map(r=>({scope:r.box,source:r.nativeSource})));
  if(!joint||boundRows.some(r=>r.publicBom)&&!exactDualBomScopes(joint))return null;boundRows.forEach((r,i)=>{r.box=joint[i];});
  const scopes=rows.map(r=>r.box);
  if(composite&&!same(scopes,telCompositeScopes))return null;
  if(scopes.some((a,i)=>scopes.some((b,j)=>j!==i&&overlap(a,b))))return null;
  // The source witness already caps raw Tj/TJ slots at192. Bind all
  // disjoint rows to that single immutable transcript; one raw probe and
  // one omission preserve every nonselected native operation. Canvas work
  // below is strictly sequential and disposed per row.
  const special=rows.filter(r=>r.kind!=='display'),display=rows.filter(r=>r.kind==='display');

  note('source-omission');
  const heading=display.length===1&&display[0].preservedRasterOwner;
  if(heading&&(!overlap(scopes[0],heading)||rows.length!==1||!preservedHeadingCurrent))return null;
  const omissionArgs={source:sealed,sourceSha,open,OPS,pageNumber,displayRotation,targets:rows.map(r=>({scope:r.box,original:r.original})),onStage:stage=>note('omission-'+stage)};
  const omitted=heading?await preparePreservedRasterSourceOmission(omissionArgs):
    await prepareDisplayBoundPageOmission({...omissionArgs,contextualFontDefaults:targets.every(t=>t.kind==='contextual'&&isVerifiedNativeContextualTarget(t,{sourceSha,pageNumber}))});
  check();if(!omitted||signal?.aborted)return null;
  const omissionBytes=omitted.bytes,omissionSha=omitted.binding.sha;
  const preservedOriginal=heading?await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}):null;check();
  note('omission-raster');
  const original=await readPage(open,sealed,pageNumber,createCanvas,signal);check();const clean=await readPage(open,omissionBytes,pageNumber,createCanvas,signal);check();
  if(!original||!clean||original.pages!==clean.pages||!same(original.view,clean.view)||original.rotation!==clean.rotation)return null;
  const removed=original.renders.map((r,i)=>delta(r,clean.renders[i],scopes));if(removed.some(x=>!x))return null;
  note('visible-paint');
  let visibleBytes=omissionBytes,visibleSha=omissionSha;const visibleRows=[],typedRows=[];
  if(special.length){
   const variants=special.some(t=>t.kind==='material')?[[0,0],[1.05,-1.05],[1.05,1.05],[2.1,-.55]]:[[0,0]];
   let painted;
   for(const [dx,dy] of variants){
    const planned=special.map(r=>{const caption=r.kind==='caption',damp=caption&&r.typed.literals.grit&&!r.typed.literals.volume;
     return {box:r.box,localized:r.localized,placement:caption?r.placement:{...r.placement,x:r.placement.x+dx,y:r.placement.y+dy},createCanvas,
      ...(caption?{openPaper:geometry=>{const starts=clean.renders.map(frame=>blankCaptionStart(frame,geometry));return starts.every(Number.isFinite)?Math.max(...starts):null;},
      ...(damp?{allowCondensedCaption:true,quietPaper:(...args)=>quietMaterialTile(clean.renders,createCanvas,...args)}:{})}:
      {quietPaper:(...args)=>quietMaterialTile(clean.renders,createCanvas,...args)})};});
    painted=await paintScopedPageCjkCandidate({omissionPdf:visibleBytes,omissionSha:visibleSha,pageNumber,rows:planned,typedPageBatch:true,signal});if(painted)break;
   }
   if(!painted)return null;visibleBytes=painted.visiblePdf;visibleSha=await hash(visibleBytes);typedRows.push(...painted.rows);
  }
  if(display.length){
   if(signal?.aborted)return null;
   // All display rows are embedded into one page resource/content owner;
   // each painter row has one canvas and immediate disposal. No new stream
   // for every four rows and no accumulation of duplicate whole PDFs.
   const painted=await paintDisplayNativeCjkCandidate({omissionPdf:visibleBytes,omissionSha:visibleSha,pageNumber,displayRotation,rows:display,signal,onStage:note,...(composite?{telCompositeTarget:compositeTarget}:{})});
   check();if(!painted)return null;
   visibleBytes=painted.visiblePdf;visibleSha=await hash(visibleBytes);check();
   if(heading&&!await samePreservedRasterOriginalSubset(preservedOriginal,await PDFDocument.load(visibleBytes,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'visible'))return null;check();
   if(composite&&!await sameTelOriginalResourceSubset(await PDFDocument.load(visibleBytes,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'visible')){note('visible-tel-resource-closure');return null;}check();visibleRows.push(...painted.rows);
  }
  note('search-layer');
  let final=visibleBytes,finalSha=visibleSha;
  if(typedRows.length){final=await appendScopedPageCarriers({visiblePdf:final,visibleSha:finalSha,pageNumber,rows:typedRows,typedPageBatch:true,signal});if(!final)return null;finalSha=await hash(final);}
  if(visibleRows.length){
   if(signal?.aborted)return null;
   final=await appendDisplayScopedPageCarriers({visiblePdf:final,visibleSha:finalSha,pageNumber,displayRotation,rows:visibleRows,signal});check();
   if(!final||final.length>32*1024*1024)return null;
   finalSha=await hash(final);check();
   if(heading&&!await samePreservedRasterOriginalSubset(preservedOriginal,await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'carrier'))return null;check();
   if(composite&&!await sameTelOriginalResourceSubset(await PDFDocument.load(final,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'carrier')){note('search-tel-resource-closure');return null;}check();
  }
  note('independent-reopen');
  const v=await readPage(open,visibleBytes,pageNumber,createCanvas,signal);check();const f=await readPage(open,final,pageNumber,createCanvas,signal);check();
  if(!v||!f||[v,f].some(r=>r.pages!==original.pages||r.rotation!==displayRotation||!same(r.view,original.view))||!same(clean.items,v.items))return null;
  note('native-readback');
  const additions=[];let next=0;
  for(const item of f.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length)return null;
  const typedAdditions=typedRows.map(()=>[]),displayAdditions=[];
  for(const item of additions){
   const [text,tr,w,h]=item;const owners=typedRows.flatMap((r,i)=>tr[4]>=r.box[0]&&tr[4]+w<=r.box[2]+.2&&tr[5]-h*.2>=r.box[1]&&tr[5]+h*.9<=r.box[3]?[i]:[]);
   if(owners.length>1)return null;
   if(owners.length)typedAdditions[owners[0]].push({text,x:tr[4],y:tr[5]});else displayAdditions.push(item);
  }
  for(const [i,entries] of typedAdditions.entries()){
   entries.sort((a,b)=>Math.abs(a.y-b.y)<.1?a.x-b.x:b.y-a.y);
   if(flat(entries.map(e=>e.text).join(''))!==flat(typedRows[i].localized))return null;
  }
  const owners=displayAdditions.map(item=>carrierOwner(item,visibleRows,displayRotation));
  if(owners.length!==display.length||owners.some(x=>x<0)||new Set(owners).size!==display.length)return null;
  note('pixel-proof');
  const changes=[];
  for(const [i,scale] of [1,1.5].entries()){
   const written=delta(clean.renders[i],v.renders[i],scopes),finalDelta=delta(original.renders[i],f.renders[i],scopes);
   if(!written||!finalDelta||!sameFrame(v.renders[i],f.renders[i]))return null;
   if(heading&&!preservedRasterHeadingPixels(original.renders[i],clean.renders[i],v.renders[i],scopes[0]))return null;
   // Preserve the existing scoped painter's strict blank-underlay proof.
   const frame=clean.renders[i],next=v.renders[i];
   for(const r of [...special,...display.filter(r=>r.publicBom||r.preservedRasterOwner)]){const [l,bot,right,top]=r.box,region=range([[l,bot],[l,top],[right,bot],[right,top]].map(q=>frame.point(...q)));
    for(let y=Math.floor(region[1]);y<Math.ceil(region[3]);y++)for(let x=Math.floor(region[0]);x<Math.ceil(region[2]);x++){
     const k=(y*frame.w+x)*4;if([0,1,2,3].some(j=>frame.pixels[k+j]!==next.pixels[k+j])&&Math.min(frame.pixels[k],frame.pixels[k+1],frame.pixels[k+2])<244)return null;
    }
   }
   changes.push({scale,removed:removed[i],written,finalDelta});
  }
  if(signal?.aborted)return null;
  const telFit=composite?visibleRows.map(r=>r.telFit):null;if(composite&&!exactTelCompositeFit(telFit))return null;
  const outputSha=await hash(final);check();
  if((composite||heading)&&(source.length!==sealed.length||!sealed.every((b,i)=>b===source[i])))return null;
  return {bytes:final,binding:{sourceSha,pageNumber,displayRotation,scopes,sha:outputSha,changes,...(telFit?{telFit}:{})}};
 }catch{return null;}
}

// Same exact native preparation used by the worker and its focused real
// source regression. The private transport must still bind its reply/nonce.
export async function prepareLegacyPrimarySingleNativeCandidate({source,sourceSha,request,open,OPS,createCanvas,signal,onStage}={}){
 const wire=legacyPrimarySingleWire(sourceSha,request);
 if(!wire||!(source instanceof Uint8Array)||signal?.aborted)return null;
 const bytes=source.slice(),stamp=JSON.stringify(wire);
 const current=()=>!signal?.aborted&&JSON.stringify(legacyPrimarySingleWire(sourceSha,request))===stamp;
 const target=await verifyLegacyPrimarySingleWorker({source:bytes,sourceSha,request:wire,open,OPS,signal});
 if(!target||!current())return null;
 const result=await prepareDisplayNativePageReplacement({source:bytes,sourceSha,pageNumber:wire.pageNumber,displayRotation:0,targets:[target],open,OPS,createCanvas,signal,onStage});
 return current()?result:null;
}

// Exact primitive proof used solely on independently rendered original,
// numeric omission, visible and carrier-reopened frames. Keeping the URL
// outside the rounded scope preserves its original blue glyphs and any
// associated vector marks rather than painting a new link.
function trailingUrlFrameRect(frames,plan){
 const original=frames[0];
 if(!plan?.sourceOnly||plan.paintAuthority!==false||!Array.isArray(plan.box)||plan.box.length!==4||!plan.box.every(number)||!number(plan.urlX)||
    frames.some(f=>!f||!Number.isSafeInteger(f.w)||!Number.isSafeInteger(f.h)||f.w<1||f.h<1||
      !(f.pixels instanceof Uint8Array||f.pixels instanceof Uint8ClampedArray)||f.pixels.length!==f.w*f.h*4||typeof f.point!=='function')||
    frames.some(f=>f.w!==original.w||f.h!==original.h))return null;
 const [l,b,r,t]=plan.box;
 if(l>=r||b>=t||r>=plan.urlX)return null;
 const coords=f=>range([[l,b],[l,t],[r,b],[r,t]].map(q=>f.point(...q)));
 const measured=coords(original),rect=[Math.floor(measured[0]),Math.floor(measured[1]),Math.ceil(measured[2]),Math.ceil(measured[3])];
 const [L,T,R,B]=rect,urlPixel=original.point(plan.urlX,plan.baseline)[0];
 if(!rect.every(Number.isSafeInteger)||L<0||T<0||R>original.w||B>original.h||L>=R||T>=B||
    !Number.isFinite(urlPixel)||R>=Math.floor(urlPixel)||frames.some(f=>!same(coords(f),measured)))return null;
 return rect;
}
export function trailingUrlPrefixRemoval(original,clean,plan){
 const rect=trailingUrlFrameRect([original,clean],plan);
 if(!rect||!splitNativeFromWhitePage(original.pixels,clean.pixels,original.w,rect,{blackInk:true}))return null;
 let strong=0;const [L,T,R,B]=rect;for(let y=T;y<B;y++)for(let x=L;x<R;x++){const i=(y*original.w+x)*4,a=original.pixels,b=clean.pixels;if((a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])&&Math.max(a[i],a[i+1],a[i+2])<=35)strong++;}
 if(strong<8)return null;
 return delta(original,clean,[plan.box]);
}
export function trailingUrlPrefixPixels(original,clean,visible,final,plan){
 const rect=trailingUrlFrameRect([original,clean,visible,final],plan);if(!rect)return null;
 const removed=trailingUrlPrefixRemoval(original,clean,plan),written=delta(clean,visible,[plan.box]),finalDelta=delta(original,final,[plan.box]);
 // The existing independent final carrier proof also requires a positive
 // visible change; a search-only text layer cannot meet this condition.
 if(!removed||!written||!finalDelta||!sameFrame(visible,final))return null;
 // The existing CJK painter emits black glyphs. Verify all changed pixels
 // from the white omitted backing are opaque neutral and actually darken.
 const [L,T,R,B]=rect;let strong=0;
 for(let y=T;y<B;y++)for(let x=L;x<R;x++){
  const i=(y*original.w+x)*4,a=visible.pixels;
  if([0,1,2,3].every(j=>a[i+j]===clean.pixels[i+j]))continue;
  if(a[i+3]!==255||Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2])>2)return null;
  if(Math.max(a[i],a[i+1],a[i+2])<=35)strong++;
 }
 if(!strong)return null;
 return {removed,written,finalDelta};
}

// Isolated worker-stage candidate. Not admitted by the host/runtime wire.
// It reuses the existing omission, exact display painter and searchable
// CJK carrier; it emits a receipt only after independent two-scale
// physical proof. Host adoption still requires a separate protected-range
// reproof and real ordinary/SOP Preview+Save+reopen acceptance.
export async function prepareTrailingUrlNativeReplacement({source,sourceSha,pageNumber,original,target,open,OPS,createCanvas,signal,onStage}={}){
 if(!(source instanceof Uint8Array)||source.length>8*1024*1024||!/^[a-f0-9]{64}$/u.test(sourceSha??'')||typeof createCanvas!=='function'||signal?.aborted)return null;
 const sealed=source.slice(),live=()=>!signal?.aborted&&source.length===sealed.length&&source.every((v,i)=>v===sealed[i]);
 const note=s=>{if(!live())throw Error('trailing-url-stale');try{onStage?.(s);}catch{}if(!live())throw Error('trailing-url-stale');};
 try{
  if(await hash(sealed)!==sourceSha||!live())return null;
  note('trailing-url-source');
  const omitted=await prepareTrailingUrlNativeOmission({source:sealed,sourceSha,pageNumber,original,target,open,OPS,signal});
  if(!omitted||!live())return null;
  const plan=omitted.binding.plan,scope=plan.box;
  const protectedScope=Object.freeze([scope[0],scope[1],plan.urlEnd,scope[3]]);
  if(plan.paintAuthority!==false||!plan.sourceOnly||!plan.traits||plan.prefixTarget.length>96)return null;
  note('trailing-url-omission-raster');
  const before=await readPage(open,sealed,pageNumber,createCanvas,signal,true);if(!live())return null;
  const clean=await readPage(open,omitted.bytes,pageNumber,createCanvas,signal,true);if(!live())return null;
  if(!before||!clean||before.pages!==clean.pages||before.rotation!==0||clean.rotation!==0||!same(before.view,clean.view))return null;
  // Prove exact source ink was removed, and the blue URL/exterior and
  // white backing were already preserved, before invoking the painter.
  const removal=before.renders.map((f,i)=>trailingUrlPrefixRemoval(f,clean.renders[i],plan));
  if(removal.some(x=>!x))return null;
  const placement={x:scope[0]+.8,y:plan.baseline,size:plan.size};
  note('trailing-url-visible');
  const painted=await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber,displayRotation:0,
   rows:[{box:scope.slice(),localized:plan.prefixTarget,placement,ink:plan.prefixInk,traits:plan.traits,createCanvas}],signal});
  if(!painted||!live()||painted.rows.length!==1||!positivePaintedSize(painted.rows[0]))return null;
  const visibleSha=await hash(painted.visiblePdf);if(!live())return null;
  note('trailing-url-carrier');
  const bytes=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha,pageNumber,displayRotation:0,rows:painted.rows,signal});
  if(!bytes||!live())return null;
  note('trailing-url-reopen');
  const v=await readPage(open,painted.visiblePdf,pageNumber,createCanvas,signal,true);if(!live())return null;
  const f=await readPage(open,bytes,pageNumber,createCanvas,signal,true);if(!live())return null;
  if(!v||!f||[v,f].some(q=>q.pages!==before.pages||q.rotation!==0||!same(q.view,before.view))||!same(clean.items,v.items))return null;
  const additions=[];let next=0;
  for(const item of f.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length||additions.length!==1||carrierOwner(additions[0],painted.rows,0)!==0)return null;
  note('trailing-url-pixel-proof');
  const changes=before.renders.map((r,i)=>{const q=trailingUrlPrefixPixels(r,clean.renders[i],v.renders[i],f.renders[i],plan);return q?{scale:[1,1.5][i],...q}:null;});
  if(changes.length!==2||changes.some(q=>!q))return null;
  const sha=await hash(bytes);if(!live())return null;
  return {bytes,binding:Object.freeze({sourceSha,pageNumber,displayRotation:0,sha,scopes:Object.freeze([scope]),protectedScope,changes,points:painted.rows[0].placement.size,
   sourceOmissionSHA:omitted.binding.sha,workerCandidate:true,hostAdmitted:false,paintAuthority:false})};
 }catch{return null;}
}

// Host paints other rows only after worker-owned source replacement. Reopen
// candidate and final PDF independently; no downstream stamp may touch the
// proved region or its one-pixel halo, nor reintroduce source text.
export async function verifyDisplayNativeAfterPaint({candidate,output,pageNumber,scopes,open,createCanvas,signal,onStage,telComposite=false,fo13TwoLine=false,preservedRasterOriginal}={}){
 const note=stage=>{try{onStage?.(stage);}catch{}};
 try{
  note('host-reopen');
  if(!Array.isArray(scopes)||!scopes.length||signal?.aborted)return false;
  if((typeof __LITE__==='undefined'||!__LITE__)&&preservedRasterOriginal&&!await samePreservedRasterOriginalSubset(await PDFDocument.load(preservedRasterOriginal,{updateMetadata:false,throwOnInvalidObject:true}),await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'host-final'))return false;
  if(fo13TwoLine&&!await sameFo13OriginalResourceSubset(await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'host-final'))return false;
  if(telComposite&&!await sameTelOriginalResourceSubset(await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber,'host-final'))return false;
  const a=await readPage(open,candidate,pageNumber,createCanvas,signal),b=await readPage(open,output,pageNumber,createCanvas,signal);
  if(!a||!b||a.pages!==b.pages||a.rotation!==b.rotation||!same(a.view,b.view)||!same(a.items,b.items)){note('host-native-transcript-drift');return false;}
  note('host-protected-pixels');
  for(const [i,r] of a.renders.entries()){
   const t=b.renders[i];if(r.w!==t.w||r.h!==t.h)return false;
   for(const scope of scopes){
    const [l,bot,right,top]=scope,box=range([[l,bot],[l,top],[right,bot],[right,top]].map(q=>r.point(...q)));
    const L=Math.max(0,Math.floor(box[0])-1),T=Math.max(0,Math.floor(box[1])-1),R=Math.min(r.w,Math.ceil(box[2])+1),B=Math.min(r.h,Math.ceil(box[3])+1);
    if(L>=R||T>=B)return false;
    for(let y=T;y<B;y++)for(let x=L;x<R;x++)for(let j=0;j<4;j++){
     const k=(y*r.w+x)*4+j;if(r.pixels[k]!==t.pixels[k])return false;
    }
   }
  }
  if(signal?.aborted)return false;note('host-reproof-verified');return true;
 }catch{note('host-reproof-exception');return false;}
}

// Worker-only narrow joint transaction: one verified publisher video prefix
// and independently bound upright black-on-white ordinary native rows.
// This is never called by the host or by the authenticated worker wire yet.
export async function prepareMixedTrailingUrlNativeReplacement({source,sourceSha,pageNumber,targets,open,OPS,createCanvas,signal,onStage,onPixelFailure}={}){
 const data=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value');});
 const keys=['kind','rowIndex','original','target','box'],geometry=['x','y','w','h'];
 const targetShape=t=>data(t,keys)&&['trailing-url-prefix','display'].includes(t.kind)&&Number.isSafeInteger(t.rowIndex)&&t.rowIndex>=0&&t.rowIndex<=249&&
   typeof t.original==='string'&&t.original.length>=2&&t.original.length<=240&&typeof t.target==='string'&&t.target.length<=96&&/[\p{Script=Han}]/u.test(t.target)&&
   data(t.box,geometry)&&geometry.every(k=>number(t.box[k]))&&t.box.w>0&&t.box.h>0;
 const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
 if(!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||source.length>8*1024*1024||!/^[a-f0-9]{64}$/u.test(sourceSha??'')||
   !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!dense(targets)||targets.length<2||targets.length>192||
   !targets.every(targetShape)||targets.filter(t=>t.kind==='trailing-url-prefix').length!==1||new Set(targets.map(t=>t.rowIndex)).size!==targets.length||
   typeof createCanvas!=='function'||typeof open!=='function'||!OPS||signal?.aborted)return null;
 const sealed=source.slice(),refs=targets.slice(),boxRefs=targets.map(t=>t.box),snapshot=JSON.stringify(targets),rows=targets.map(t=>Object.freeze({...t,box:Object.freeze({...t.box})}));
 const live=()=>!signal?.aborted&&source.length===sealed.length&&sealed.every((v,i)=>v===source[i])&&dense(targets)&&targets.length===refs.length&&
  targets.every((t,i)=>t===refs[i]&&targetShape(t)&&t.box===boxRefs[i])&&JSON.stringify(targets)===snapshot;
 const note=stage=>{if(!live())throw Error('mixed-source-stale');try{onStage?.(stage);}catch{}if(!live())throw Error('mixed-source-stale');};
 try{
  if(await hash(sealed)!==sourceSha||!live())return null;note('mixed-source-bind');
  const prefix=rows.find(t=>t.kind==='trailing-url-prefix');
  const sourcePlan=await readTrailingUrlNativeSourcePlan({source:sealed,sourceSha,pageNumber,original:prefix.original,target:prefix.target,open,OPS,signal});
  if(!sourcePlan||!live())return null;const plan=sourcePlan.plan;const bound=[];
  let task;
  try{
   task=open(sealed.slice());const doc=await task.promise;if(!live())return null;
   const page=await doc.getPage(pageNumber);if(!live()||doc.numPages!==sourcePlan.pageCount||page.rotate!==0||!same(page.view,sourcePlan.view))return null;
   const raw=await page.getTextContent();if(!live())return null;const list=await page.getOperatorList();if(!live())return null;
   const items=raw.items,search=items.filter(i=>typeof i.str==='string'&&i.str.trim()),viewport=page.getViewport({scale:2});
   const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:pageNumber,OPS});if(!live())return null;
   for(const r of rows){
    const u=section.units[r.rowIndex];if(!u||u.text!==r.original||u.orig!==r.original||u.boxes.length!==1||geometry.some(k=>u.boxes[0][k]!==r.box[k]))return null;
    const candidates=search.filter(i=>i.str===r.original);
    if(candidates.length!==1||candidates[0].dir!=='ltr')return null;
    const item=candidates[0],nativeIndex=search.indexOf(item);
    const sourceSHA=await hash(new TextEncoder().encode(r.original));if(!live())return null;
    const targetSHA=await hash(new TextEncoder().encode(r.target));if(!live())return null;
    const identity={kind:r.kind,rowIndex:r.rowIndex,nativeIndex,original:r.original,target:r.target,sourceSHA,targetSHA};
    if(r===prefix){
     const protectedScope=[plan.box[0],plan.box[1],plan.urlEnd,plan.box[3]];
     if(!inside(protectedScope,page.view)||plan.prefixInk!=='#000000'||plan.prefixTarget!==r.target.slice(0,-plan.url.length).trimEnd())return null;
     bound.push({identity:{...identity,scope:plan.box.slice(),protectedScope,url:plan.url,urlX:plan.urlX,urlEnd:plan.urlEnd,prefixTarget:plan.prefixTarget},
      omit:r.original.slice(0,-plan.url.length),paint:{box:plan.box.slice(),localized:plan.prefixTarget,placement:{x:plan.box[0]+.8,y:plan.baseline,size:plan.size},ink:plan.prefixInk,traits:plan.traits,createCanvas}});
    }else{
     if(/^Step\s+\d+\s*[:：]?$/iu.test(r.original)){
      if(!live()||!currentTrailingUrlReading('display',r.original,r.target))return null;
     }else{
      let calls=0;const reading=await renderText(r.original,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},
       {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:items.filter(i=>typeof i.str==='string').map(i=>i.str)});
      if(!live()||calls||reading.issue||reading.review||reading.untranslated||reading.text!==r.target)return null;
     }
     const frame=nativeDisplayFrame({source:r.original,target:r.target,box:u.boxes[0],items,list,ops:OPS,viewport,rotation:0});
     if(!frame||frame.ink!=='#000000')return null;
     const nativeSource=nativeItemBounds(item),scope=fenceDisplayScope(scopeFromFrame(frame.frame,viewport),nativeSource,search.filter(x=>x!==item).map(nativeItemBounds));
     if(!scope||!inside(scope,page.view))return null;
     let font;try{font=page.commonObjs.get(frame.font);}catch{return null;}
     if(!font)return null;const traits=pdfFontTraits(font);
     bound.push({identity:{...identity,scope:scope.slice()},omit:r.original,paint:{box:scope.slice(),localized:r.target,placement:{x:item.transform[4],y:item.transform[5],size:item.height},ink:frame.ink,traits,createCanvas}});
    }
   }
  }finally{if(task)await task.destroy().catch(()=>{});}
  if(!live()||bound.length!==rows.length)return null;
  // Reject a mixed plan before omission if any other row touches the full
  // protected URL region; the independent pixel contract later rechecks
  // both scales and their rounded one-pixel halos.
  const protection=bound.map(r=>r.identity.protectedScope??r.identity.scope);
  if(protection.some((r,i)=>protection.some((s,j)=>i!==j&&overlap(r,s))))return null;
  note('mixed-joint-omission');
  const omitted=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,pageNumber,displayRotation:0,open,OPS,
   targets:bound.map(r=>({scope:r.identity.scope.slice(),original:r.omit})),onStage:stage=>note('mixed-omission-'+stage)});
  if(!omitted||!live()||omitted.binding.operators!==bound.length||!same(omitted.binding.scopes,bound.map(r=>r.identity.scope)))return null;
  note('mixed-original-clean');
  const before=await readPage(open,sealed,pageNumber,createCanvas,signal,true);if(!live())return null;
  const clean=await readPage(open,omitted.bytes,pageNumber,createCanvas,signal,true);if(!live()||!before||!clean)return null;
  if([before,clean].some(r=>r.pages!==sourcePlan.pageCount||r.rotation!==0||!same(r.view,sourcePlan.view)))return null;
  note('mixed-joint-visible');
  const painted=await paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sha,pageNumber,displayRotation:0,rows:bound.map(r=>r.paint),signal,onStage:note});
  if(!painted||!live()||painted.rows.length!==bound.length||painted.rows.some(r=>!positivePaintedSize(r)))return null;
  const visibleSha=await hash(painted.visiblePdf);if(!live())return null;
  note('mixed-joint-carrier');
  const bytes=await appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha,pageNumber,displayRotation:0,rows:painted.rows,signal});
  if(!bytes||!live())return null;
  note('mixed-independent-reopen');
  const visible=await readPage(open,painted.visiblePdf,pageNumber,createCanvas,signal,true);if(!live())return null;
  const final=await readPage(open,bytes,pageNumber,createCanvas,signal,true);if(!live()||!visible||!final||[visible,final].some(r=>r.pages!==sourcePlan.pageCount||r.rotation!==0||!same(r.view,sourcePlan.view))||!same(clean.items,visible.items))return null;
  // Existing independently reopened carrierOwner maps each searchable
  // addition to its exact painter row, using measured placement and size.
  const additions=[];let next=0;
  for(const item of final.nativeItems){if(next<clean.nativeItems.length&&same(item,clean.nativeItems[next]))next++;else additions.push(item);}
  if(next!==clean.nativeItems.length||additions.length!==bound.length||
     additions.some((item,i)=>carrierOwner([item[0],item[2],item[3],item[4]],painted.rows,0)!==i))return null;
  const identities=bound.map((r,i)=>({...r.identity,carrier:additions[i]}));
  note('mixed-joint-transcript');
  if(!verifyMixedTrailingUrlTranscript({rows:identities,before:before.nativeItems,clean:clean.nativeItems,visible:visible.nativeItems,final:final.nativeItems}))return null;
  note('mixed-joint-pixels');
  const proof=proveMixedTrailingUrlPixels({rows:identities,scales:[1,1.5].map((scale,i)=>({scale,original:before.renders[i],clean:clean.renders[i],visible:visible.renders[i],final:final.renders[i]}))},onPixelFailure);
  if(!proof)return null;
  const stale=()=>{try{onPixelFailure?.({reason:'live-stale',scale:null,rows:identities.length,counts:null,delta:null});}catch{}return null;};
  if(!live())return stale();
  const sha=await hash(bytes);if(!live())return stale();
  return {bytes,binding:{sourceSha,pageNumber,sha,displayRotation:0,scopes:bound.map(r=>r.identity.scope),rows:identities,proofs:proof.proofs,carrierCount:bound.length,transactionCount:1,sourceOmissionSHA:omitted.binding.sha,sourceOnly:true,hostAdmitted:false,paintAuthority:false}};
 }catch{return null;}
}

// Independent complete same-page group physical candidate proof. This is not
// yet an application worker-channel receipt; host Preview and Save must still
// independently verify the actual candidate before release.
export async function prepareAtomicPrimaryNativeCandidate({source,sourceSha,request,open,OPS,createCanvas,signal,onStage}={}){
 let plan;
 const live=()=>!signal?.aborted&&(!plan||atomicPrimaryNativeSourceCurrent(plan));
 const note=stage=>{if(!live())throw Error('stale-atomic-primary');try{onStage?.(stage);}catch{}if(!live())throw Error('stale-atomic-primary');};
 try{
  if(!live()||typeof createCanvas!=='function')return null;
  note('mixed-source');plan=await prepareAtomicPrimaryNativeSource({source,sourceSha,request,open,OPS,signal});if(!plan||!live())return null;
  const pageNumber=plan.omitted.binding.pageNumber,scopes=plan.omitted.binding.scopes;
  note('mixed-omission-raster');const original=await readPage(open,source,pageNumber,createCanvas,signal);if(!live())return null;
  const clean=await readPage(open,plan.omitted.bytes,pageNumber,createCanvas,signal);if(!live()||!original||!clean||original.pages!==clean.pages||!same(original.view,clean.view)||original.rotation!==0||clean.rotation!==0)return null;
  const removed=original.renders.map((r,i)=>delta(r,clean.renders[i],scopes));if(removed.some(x=>!x))return null;
  note('mixed-visible-fit');const painted=await paintAtomicPrimaryMixedCandidate({plan,createCanvas,signal,onStage:note});if(!painted||!live())return null;
  const sourceDoc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
  const visibleDoc=await PDFDocument.load(painted.visible,{updateMetadata:false,throwOnInvalidObject:true}),finalDoc=await PDFDocument.load(painted.final,{updateMetadata:false,throwOnInvalidObject:true});
  note('mixed-visible-resource-projection');if(!await sameAtomicPrimaryResourceSubset(sourceDoc,visibleDoc,pageNumber,painted.lines)||!live())return null;
  note('mixed-final-resource-projection');if(!await sameAtomicPrimaryResourceSubset(sourceDoc,finalDoc,pageNumber,painted.lines,true)||!live())return null;
  note('mixed-nonselected-pages');if(!await sameAtomicPrimaryNonselectedPages(sourceDoc,finalDoc,pageNumber)||!live())return null;
  note('mixed-raw-carrier-occurrences');if(!await verifyMixedCarrierOccurrenceReadback(painted.final,pageNumber,painted.lines)||!live())return null;
  note('mixed-independent-reopen');const visible=await readPage(open,painted.visible,pageNumber,createCanvas,signal);if(!live())return null;
  const final=await readPage(open,painted.final,pageNumber,createCanvas,signal);
  if(!live()||!visible||!final||[visible,final].some(r=>r.pages!==original.pages||r.rotation!==0||!same(r.view,original.view))||!same(clean.items,visible.items))return null;
  const additions=[];let next=0;
  for(const item of final.items){if(next<clean.items.length&&same(item,clean.items[next]))next++;else additions.push(item);}
  if(next!==clean.items.length||additions.length!==painted.lines.length||additions.some((item,i)=>!exactMixedCarrierReadback(item,painted.lines[i])))return null;
  for(const member of plan.members){const lines=painted.lines.filter(r=>r.rowIndex===member.rowIndex);if(lines.map(r=>r.localized).join('')!==member.target)return null;}
  note('mixed-pixel-proof');const changes=[];
  for(const [i,scale] of [1,1.5].entries()){
   const a=original.renders[i],b=clean.renders[i],c=visible.renders[i],d=final.renders[i],written=delta(b,c,scopes),finalDelta=delta(a,d,scopes);
   if(!written||!finalDelta||!sameFrame(c,d)||scopes.some(q=>!preservedRasterHeadingPixels(a,b,c,q)))return null;
   changes.push({scale,removed:removed[i],written,finalDelta});
  }
  const lineReceipts=painted.lines.map(line=>{const r=mixedCarrierLineReceipt(line);return r?{rowIndex:line.rowIndex,...r,chars:line.localized.length,placement:{...line.placement},advances:line.glyphs.map(g=>g.advance)}:null;});if(lineReceipts.some(r=>!r))return null;
  const finalSha=await hash(painted.final);if(!live())return null;
  return {bytes:painted.final,binding:{sourceSha,pageNumber,displayRotation:0,scopes,sha:finalSha,changes,lineReceipts,members:plan.members.map(m=>({rowIndex:m.rowIndex,sourceSHA:m.sourceSHA,targetSHA:m.targetSHA,scopes:m.scopes.length,boldSpans:m.spans.length})),workerCandidate:true,hostAdmitted:false,paintAuthority:false}};
 }catch{return null;}
}

// Host-only diagnostic: quantify the exact same delta predicate without
// retaining bytes, source text or any pixel coordinate. It cannot grant paint.
export function atomicPrimaryDeltaEvidence(a,b,scopes){
 try{
  if(!a||!b||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w*a.h>2_000_000||a.w!==b.w||a.h!==b.h||a.pixels.length!==a.w*a.h*4||b.pixels.length!==a.pixels.length||!Array.isArray(scopes)||scopes.length<2||scopes.length>12)return {state:'shape',outside:0,shared:0,owned:[]};
  const regions=scopes.map(([l,bt,r,t])=>range([[l,bt],[l,t],[r,bt],[r,t]].map(q=>a.point(...q)))).map(q=>q.map((v,i)=>i<2?Math.floor(v):Math.ceil(v)));
  if(regions.some(q=>q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h||q[0]>=q[2]||q[1]>=q[3]||!q.every(Number.isSafeInteger)))return {state:'shape',outside:0,shared:0,owned:[]};
  const owned=regions.map(()=>0);let outside=0,shared=0;
  for(let k=0;k<a.pixels.length;k+=4){
   if(a.pixels[k]===b.pixels[k]&&a.pixels[k+1]===b.pixels[k+1]&&a.pixels[k+2]===b.pixels[k+2]&&a.pixels[k+3]===b.pixels[k+3])continue;
   const x=k/4%a.w,y=Math.floor(k/4/a.w),owner=regions.flatMap(([L,T,R,B],i)=>x>=L&&x<R&&y>=T&&y<B?[i]:[]);
   if(owner.length===1)owned[owner[0]]++;else if(owner.length===0)outside++;else shared++;
  }
  return {state:outside?'foreign':shared?'shared':owned.some(n=>n<20)?'ink-count':'pass',outside,shared,owned};
 }catch{return {state:'shape',outside:0,shared:0,owned:[]};}
}
// Ordinary renderer independently proves actual white-source removal and
// new dark ink. Controlled outline proof does not excuse a foreign pixel
// or color change on the user's normal canvas.
function atomicDefaultVisibleInk(a,b,scopes){
 try{
  for(const [l,bt,r,t] of scopes){
   const [L,T,R,B]=range([[l,bt],[l,t],[r,bt],[r,t]].map(q=>a.point(...q))).map((v,i)=>i<2?Math.floor(v):Math.ceil(v));
   if(![L,T,R,B].every(Number.isSafeInteger)||L<0||T<0||R>a.w||B>a.h||L>=R||T>=B)return false;
   let removed=0,added=0;
   for(let y=T;y<B;y++)for(let x=L;x<R;x++){
    const k=(y*a.w+x)*4,p=a.pixels,q=b.pixels;if([0,1,2,3].every(j=>p[k+j]===q[k+j]))continue;
    const hiA=Math.max(p[k],p[k+1],p[k+2]),loA=Math.min(p[k],p[k+1],p[k+2]),hiB=Math.max(q[k],q[k+1],q[k+2]),loB=Math.min(q[k],q[k+1],q[k+2]);
    if(p[k+3]!==255||q[k+3]!==255||hiA-loA>2||hiB-loB>2)return false;
    if(hiA<128&&loB>=244)removed++;
    if(loA>=244&&hiB<128)added++;
   }
   if(removed<8||added<8)return false;
  }
  return true;
 }catch{return false;}
}
// Exact existing full controlled omission proof AND full actual ordinary
// renderer original→candidate exterior/ink. Ordinary clean is an additional
// diagnostic, never a substitute for either physical witness.
export function proveAtomicPrimaryHostRenderScale({outlineOriginal:a,outlineClean:b,outlineCandidate:c,defaultOriginal:d,defaultCandidate:e,scopes}={}){
 try{
  if(!delta(a,b,scopes))return 'omission';
  if(!delta(b,c,scopes))return 'foreground';
  if(!delta(a,c,scopes))return 'final';
  if(scopes.some(q=>!preservedRasterHeadingPixels(a,b,c,q)))return 'protected';
  if(!delta(d,e,scopes))return 'default-final';
  if(!atomicDefaultVisibleInk(d,e,scopes))return 'default-ink';
  return 'pass';
 }catch{return 'shape';}
}
// Only the private atomic source-proof opens use glyph outline rendering;
// the ordinary display renderer and its actual candidate check stay default.
export const atomicPrimaryOutlineOpen=open=>(data,extra={})=>open(data,{...extra,disableFontFace:true});
// Host independently rebuilds the source/style/omission proof from original
// bytes and validates the actual transferred candidate, not merely a claimed
// worker count. Nothing is published here; the host must still run direct
// canvas and final Save protection against this exact candidate.
export async function verifyAtomicPrimaryNativeHostCandidate({source,sourceSha,request,candidate,receipt,open,OPS,createCanvas,signal,current,onStage,onRasterEvidence}={}){
 let plan,last='host-admission';
 const live=()=>!signal?.aborted&&current?.()===true&&(!plan||atomicPrimaryNativeSourceCurrent(plan));
 const stage=s=>{last=s;try{onStage?.(s);}catch{}};
 const hold=s=>{stage(s);return false;};
 try{
  if(!live()||!(candidate instanceof Uint8Array)||typeof createCanvas!=='function'||!receipt||receipt.sourceSha!==sourceSha||await hash(candidate)!==receipt.finalSha||!live())return hold('host-admission-held');
  stage('host-source-plan');plan=await prepareAtomicPrimaryNativeSource({source,sourceSha,request,open,OPS,signal});if(!plan||!live())return hold('host-source-plan-held');
  if(!same(plan.omitted.binding.scopes,receipt.scopes))return hold('host-source-scopes-held');
  stage('host-carrier-plan');const lines=[];let ix=0;
  for(const m of plan.members){let offset=0;
   for(const q of m.scopes){const r=receipt.atomicPrimary.lines[ix++],localized=m.target.slice(offset,offset+r.chars),{x,y,size}=r.placement;let cursor=x;
    if(r.rowIndex!==m.rowIndex||textSHA(localized)!==r.targetSHA)return hold('host-carrier-target-held');
    const glyphs=Array.from(localized,(text,i)=>{const advance=r.advances[i],glyph={text,bold:m.spans.some(s=>offset+i>=s.start&&offset+i<s.end),italic:false,x:cursor,advance};cursor+=advance*size/1000;return glyph;});
    const line={rowIndex:m.rowIndex,localized,placement:{x,y,size},glyphs,box:q},verified=mixedCarrierLineReceipt(line);if(!verified||verified.targetSHA!==r.targetSHA||Math.abs(verified.width-r.width)>1e-6)return hold('host-carrier-plan-held');
    lines.push(line);offset+=r.chars;
   }if(offset!==m.target.length)return hold('host-carrier-target-held');
  }
  if(ix!==receipt.scopes.length||!live()||receipt.atomicPrimary.members.some((m,i)=>m.boldSpans!==plan.members[i].spans.length))return hold('host-carrier-style-held');
  stage('host-font-fit');const independentlyMeasured=measureAtomicPrimaryMemberLines(plan,createCanvas);
  if(!independentlyMeasured||!live())return hold('host-font-fit-held');
  // Exact same equality as the prior gate, but distinguish its actual
  // independent source/geometry/metric mismatch without recording text.
  if(independentlyMeasured.length!==lines.length||independentlyMeasured.some((l,i)=>l.rowIndex!==lines[i].rowIndex||l.localized!==lines[i].localized))return hold('host-font-line-held');
  if(independentlyMeasured.some((l,i)=>!same(l.box,lines[i].box)||!same(l.placement,lines[i].placement)))return hold('host-font-placement-held');
  const glyphKey=g=>[g.text,g.bold,g.italic,g.x,g.advance];
  if(independentlyMeasured.some((l,i)=>!same(l.glyphs.map(glyphKey),lines[i].glyphs.map(glyphKey)))||!live())return hold('host-font-advances-held');
  stage('host-resource-projection');const raw=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),next=await PDFDocument.load(candidate,{updateMetadata:false,throwOnInvalidObject:true});
  if(!live()||!await sameAtomicPrimaryResourceSubset(raw,next,request.pageNumber,lines,true)||!live())return hold('host-resource-projection-held');
  stage('host-nonselected-pages');if(!await sameAtomicPrimaryNonselectedPages(raw,next,request.pageNumber)||!live())return hold('host-nonselected-pages-held');
  stage('host-raw-carrier');if(!await verifyMixedCarrierOccurrenceReadback(candidate,request.pageNumber,lines)||!live())return hold('host-raw-carrier-held');
  // Keep the actual ordinary window renderer independent. Render the
  // same original, omitted and actual candidate; preserve the omitted
  // comparison as typed evidence even when the intermediate renderer
  // disagrees. The actual ordinary candidate still must be exact exterior.
  stage('host-original-render');const ordinaryOriginal=await readPage(open,source,request.pageNumber,createCanvas,signal);if(!live()||!ordinaryOriginal)return hold('host-original-render-held');
  stage('host-clean-render');const ordinaryClean=await readPage(open,plan.omitted.bytes,request.pageNumber,createCanvas,signal);if(!live()||!ordinaryClean)return hold('host-clean-render-held');
  stage('host-candidate-render');const ordinaryCandidate=await readPage(open,candidate,request.pageNumber,createCanvas,signal);
  if(!live()||!ordinaryCandidate)return hold('host-candidate-render-held');
  if([ordinaryOriginal,ordinaryClean,ordinaryCandidate].some(r=>r.rotation!==0||r.pages!==ordinaryOriginal.pages||!same(r.view,request.view)))return hold('host-candidate-geometry-held');
  const comparison=ordinaryOriginal.renders.map((r,i)=>({scale:[1,1.5][i],defaultOmission:atomicPrimaryDeltaEvidence(r,ordinaryClean.renders[i],receipt.scopes),defaultCandidate:atomicPrimaryDeltaEvidence(r,ordinaryCandidate.renders[i],receipt.scopes)}));
  // Keep the independent ordinary omitted pixels only for a potential
  // tightly source-bound visibility comparison after both outline scales.
  try{onRasterEvidence?.(comparison);}catch{}if(!live())return hold('host-final-custody-held');
  // Independently render controlled source glyph outlines on this host;
  // never borrow the private worker's pixels. Same exact original/omission
  // bytes, same scopes, and unchanged original/clean/candidate checks.
  const outline=atomicPrimaryOutlineOpen(open);
  stage('host-outline-original-render');const before=await readPage(outline,source,request.pageNumber,createCanvas,signal);if(!live()||!before)return hold('host-outline-original-render-held');
  stage('host-outline-clean-render');const clean=await readPage(outline,plan.omitted.bytes,request.pageNumber,createCanvas,signal);if(!live()||!clean)return hold('host-outline-clean-render-held');
  stage('host-outline-candidate-render');const final=await readPage(outline,candidate,request.pageNumber,createCanvas,signal,true);
  if(!live()||!final)return hold('host-outline-candidate-render-held');
  if([before,clean,final].some(r=>r.rotation!==0||r.pages!==ordinaryOriginal.pages||!same(r.view,request.view)))return hold('host-candidate-geometry-held');
  stage('host-native-transcript');
  if(!same(before.items,ordinaryOriginal.items)||!same(clean.items,ordinaryClean.items)||!same(final.items,ordinaryCandidate.items))return hold('host-renderer-transcript-held');
  const additions=[];let cursor=0;for(const item of final.items){if(cursor<clean.items.length&&same(item,clean.items[cursor]))cursor++;else additions.push(item);}
  if(cursor!==clean.items.length||additions.length!==lines.length)return hold('host-native-transcript-held');
  if(additions.some((item,i)=>!exactMixedCarrierReadback(item,lines[i])))return hold('host-native-carrier-held');
  let needsVisibility=false;
  for(const [i,a] of before.renders.entries()){const scale=i===0?'one':'one-five';
   stage('host-pixels-'+scale);
   const proved=proveAtomicPrimaryHostRenderScale({outlineOriginal:a,outlineClean:clean.renders[i],outlineCandidate:final.renders[i],defaultOriginal:ordinaryOriginal.renders[i],defaultCandidate:ordinaryCandidate.renders[i],scopes:receipt.scopes});
   if(proved==='default-final'||proved==='default-ink')needsVisibility=true;
   else if(proved!=='pass')return hold('host-'+proved+'-pixels-'+scale+'-held');
  }
  if(needsVisibility){
   // Controlled outline proof passed both scales. Independently reopen
   // exact one-use source visibility variants in the actual default mode.
   stage('host-source-visibility');if(!Array.isArray(plan.protectedSource))return hold('host-source-visibility-held');
   const visibility=await prepareAtomicPrimaryNativeSourceVisibility(plan,{open,OPS,signal,current:live});
   const visibilityLive=()=>live()&&atomicPrimaryNativeSourceVisibilityCurrent(plan,visibility);
   if(!visibilityLive())return hold('host-source-visibility-held');
   before.renders.length=clean.renders.length=final.renders.length=0;
   const isolated=[];
   for(const variant of visibility.variants){
    if(!visibilityLive())return hold('host-source-visibility-held');
    const r=await readPage(open,variant.bytes,request.pageNumber,createCanvas,signal);
    if(!visibilityLive()||!r||r.rotation!==0||r.pages!==ordinaryOriginal.pages||!same(r.view,request.view)||!same(r.nativeItems,ordinaryOriginal.nativeItems))return hold('host-source-visibility-held');
    isolated.push(r);
   }
   for(const [i,r] of ordinaryOriginal.renders.entries()){
    const scale=i===0?'one':'one-five';stage('host-source-removal-'+scale);
    const evidence=proveAtomicDefaultSourceRemoval({original:r,clean:ordinaryClean.renders[i],candidate:ordinaryCandidate.renders[i],isolated:isolated.map(v=>v.renders[i]),scopes:receipt.scopes,protectedSource:plan.protectedSource,allowFringe:i===0});
    if(!evidence||!visibilityLive())return hold('host-source-removal-'+scale+'-held');
    comparison[i].sourceRemoval=evidence;
   }
   if(!visibilityLive())return hold('host-source-visibility-held');
   try{onRasterEvidence?.(comparison);}catch{}if(!visibilityLive())return hold('host-source-visibility-held');
  }
  if(!live()||await hash(candidate)!==receipt.finalSha||!live())return hold('host-final-custody-held');
  stage('host-proved');return live();
 }catch{return hold(last+'-exception');}
}
