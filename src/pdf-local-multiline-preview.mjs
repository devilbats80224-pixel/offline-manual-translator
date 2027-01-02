import {isCurrentFo13SeparateFigureLabelOwner,prepareCurrentFo13SeparateFigureLabels} from './current-fo13-figure-source.mjs';
import {nativeCountedItemGroup,readNativeCountedItemBoundaries} from './pdf-legacy-counted-bom.mjs';
import {ordinaryAuthoredOwnerRefusalStage,ordinaryPhysicalFirstRefusalStage,ordinaryAuthoredOwnerExceptionStage,ordinaryLocalExceptionCheckpoint,ordinaryLocalExceptionKind} from './ordinary-source-stage-diagnostic.mjs';
import {matchOwnedSharedShowLine,readNativeSharedShowOwnerSource} from './native-shared-show-owner-source.mjs';
import {ordinaryAuthoredUnderlineCandidate,bindOrdinaryAuthoredUnderline,bindOrdinaryAuthoredUnderlineDisplay,ordinaryUnderlineTargetStyles,extendOrdinaryAuthoredUnderlineDeltaSupports,captureOrdinaryAuthoredShowFringe,readOrdinaryAuthoredShowFringe,verifyOrdinaryAuthoredUnderlineClean,proveOrdinarySharedAuthoredMarkDelta,renderOrdinarySharedAuthoredMarkPlane,readOrdinarySharedAuthoredMarkVacancy,readOrdinarySharedRetainedText} from './ordinary-authored-inline-underline.mjs';
import {defaultRecipeReferenceSource} from './publisher-profilometer-ui-relations.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
import {acquireAdaptivePreviewSourcePage,readAdaptivePreviewSessionSource,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
// Local native multiline preview. Exact original SHOW paint only; the
// candidate is cropped to the selected owner and never constitutes PDF Save.
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureBoundedNativeLogicalOmissionTranscript,captureOrdinaryVisualLogicalSourceTranscript,ordinarySelectedShowHashes,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows,matchOwnedMixedBaselineLineShows,matchOwnedNativeFiLigatureLineShows} from './native-recovered-line-matching.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {bindRecoveredNativeDisplayShows,bindOrdinaryPreviewDisplayShows,readAdaptiveRecordedOriginalFrame,readRecordedOrdinarySelectedShowRanges,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveAlphaPaintFilter,bindAdaptiveGroupedAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {proveAdaptiveAuthoredShowFonts,readOrdinaryWhiteRenderedShowRoles,readOrdinaryExactSkuInkSpans,readOrdinaryExactRunInHeadingSpans,readOrdinaryNumberedProcedureSpans,readOrdinaryFlexibleAuthoredSpans} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {uprightTrailingUrlSourcePlan} from './native-artwork-source.mjs';
import {publicTrailingUrlRows,currentTrailingUrlReading} from './public-trailing-url-host-intent.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {pdfVectorMarks} from './pdf-style.mjs';
import {scopedCjkGlyphCoverage,geometryFontSizeAttempts} from './pdf-native-chinese-carrier.mjs';
import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner,nativeItemOwnershipForPage,captureNativeItemOwnershipRowsForDocument} from './native-item-ownership.mjs';
import {reconcileOrdinaryLocalOwnerInk,mergeOrdinaryLocalOwnerHost,ordinaryPreviewVacancyIndex} from './ordinary-rendered-page-preview.mjs';
import {planAdaptivePdfParagraph} from './pdf-paragraph-reflow.mjs';
import {ordinaryLocalVacantArea,reflowOrdinaryLocalTarget,reflowOrdinaryDistinctSourceRows,separateNativeSourceWritingBands,ordinarySourceTrademarkMarker,trademarkMarkerTargetStyles} from './ordinary-local-target-reflow.mjs';
import {createOrdinaryVisualBoundaryCheck} from './ordinary-visual-boundary.mjs';
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
export function fitNativeLocalLines(text,widths,measure){
 if(typeof text!=='string'||!text||!Array.isArray(widths)||!widths.length||widths.some(w=>!Number.isFinite(w)||w<=0)||typeof measure!=='function')return null;
 // Keep Latin/number/brand runs indivisible; allow natural CJK character
 // wrapping without introducing/removing an original space or punctuation.
 const tokens=text.match(/[A-Za-z0-9][A-Za-z0-9®™+._/-]*|[\s\S]/gu)??[],rows=[];let row='',i=0,offset=0;
 for(const token of tokens){
  if(measure(row+token,offset)<=widths[i]){row+=token;continue;}
  if(!row||++i>=widths.length||measure(token,offset+row.length)>widths[i])return null;
  rows.push(row);offset+=row.length;row=token;
 }
 if(row)rows.push(row);return rows.join('')===text?rows:null;
}
// The mounted source pixels themselves are authoritative. Local renderer
// subpixel/hinting can differ; only the independently bound SHOW/line support
// with opaque white clean backing can remove dark neutral actual ink. Host
// equality is required at every removed pixel; unrelated pixels remain exact.
export function mergeMountedNativeMultilinePixels({mounted,localOriginal,clean,host,width:w,height:h,supports,ink=[0,0,0],blocked=()=>false,retainedVector=()=>false}={}){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,localOriginal,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[2]<=q[0]||q[3]<=q[1]))return null;
 const samePixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
 if(!Array.isArray(ink)||ink.length!==3||!ink.every(v=>v===0||v===255)||ink.every(v=>v===255)||typeof blocked!=='function'||typeof retainedVector!=='function')return null;
 const authoredInk=(p,k)=>{const low=ink.flatMap((v,i)=>v===0?[p[k+i]]:[]);return p[k+3]===255&&Math.max(...low)-Math.min(...low)<=12&&ink.every((v,i)=>v===0||p[k+i]>=243);};
 const counts=supports.map(()=>({local:0,mounted:0})),pixels=host.slice();let changed=0,x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*4,found=supports.flatMap((q,i)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]?[i]:[]),localDelta=!samePixel(localOriginal,clean,k);
  if(localDelta){if(found.length!==1||blocked(x,y)||!white(clean,k)||!authoredInk(localOriginal,k))return null;counts[found[0]].local++;}
  if(!found.length||white(mounted,k))continue;
  // A vector envelope is conservative geometry, not a mask of actual ink.
  // The exact independently omitted backing must retain the source mark
  // unchanged on all four planes. Never remove or redraw that mark.
  if(!localDelta&&!white(clean,k)&&retainedVector(x,y)&&!blocked(x,y)&&samePixel(mounted,clean,k)&&samePixel(mounted,host,k))continue;
  if(found.length!==1||blocked(x,y)||!white(clean,k)||!authoredInk(mounted,k)||!samePixel(mounted,host,k))return null;
  const c=counts[found[0]];c.mounted++;
  pixels.set([255,255,255,255],k);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
 }
 return counts.every(c=>c.local>0&&c.mounted>0)?{pixels,changed,box:[x0,y0,x1,y1]}:null;
}
// The original source reconciling proof and the actual host delta are
// separate: neighboring committed owners need not equal the original crop.
// No selected source change may overwrite prior host pixels.
export function reconcileRetainedVectorLocalHost({mounted,localOriginal,clean,host,width:w,height:h,palette,allowMismatch=false,sourceAllowed,extraAllowed}={}){
 const exact=reconcileOrdinaryLocalOwnerInk({localOriginal,localClean:clean,mounted,w,h,palette,allowMismatch,sourceAllowed,extraAllowed});
 if(!exact)return null;
 const joined=mergeOrdinaryLocalOwnerHost({original:mounted,rendered:exact.pixels,host});
 return joined?{pixels:joined.pixels,changed:joined.changedPixels,box:exact.bounds,priorPixels:joined.priorPixels}:null;
}
// Exact selected SHOW source delta only: restore its genuine clean
// backing, including a neighboring glyph edge, without a drift tolerance.
export function mergeExactNativeMultilineBacking({mounted,localOriginal,clean,host,width:w,height:h,supports,palette}={}){
 if(![mounted,localOriginal,clean,host].every(v=>v instanceof Uint8ClampedArray&&v.length===w*h*4)||!Array.isArray(supports)||!supports.length||!eq(localOriginal,mounted))return null;
 const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],counts=supports.map(()=>0),sourceAllowed=(x,y)=>supports.filter(q=>contains(q,x,y)).length===1;
 for(let k=0;k<localOriginal.length;k+=4)if(!eq(localOriginal.subarray(k,k+4),clean.subarray(k,k+4))){
  const x=(k/4)%w,y=Math.floor(k/(4*w)),which=supports.flatMap((q,i)=>contains(q,x,y)?[i]:[]);
  if(which.length!==1)return null;counts[which[0]]++;
 }
 if(!counts.every(n=>n>0))return null;
 const exact=reconcileOrdinaryLocalOwnerInk({mounted,localOriginal,localClean:clean,w,h,palette,allowMismatch:false,sourceAllowed,extraAllowed:sourceAllowed});
 const joined=exact&&mergeOrdinaryLocalOwnerHost({original:mounted,rendered:exact.pixels,host});
 return joined?{pixels:joined.pixels,changed:joined.changedPixels,box:exact.bounds}:null;
}
// Ordinary mixed SKU is an exact selected-SHOW transaction. Every actual
// removed pixel must have the independently authored color in its own SHOW
// support and an opaque measured backing. The host can differ elsewhere;
// no foreign/prior painting may be overwritten. Renderer AA is permitted
// only under the measured source role, not a color-distance threshold.
const localSkuRect=(q,w,h)=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3];
const localSkuContains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
const localSkuInk=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&v.some(n=>n<255);
const localSkuSame=(a,b,k)=>eq(a.subarray(k,k+4),b.subarray(k,k+4));
function localSkuSourceBlend(p,back,k,ink){
 if(p[k+3]!==255||back[k+3]!==255)return false;
 // Opaque white browser source replay can use Skia's exact 8-bit
 // premultiplied source-over quantization, not one continuous alpha rounded
 // to nearest for all channels. A zero authored channel binds a unique
 // integer alpha; demand exact output in *all* channels. No tolerance,
 // nonwhite backdrop admission, or detached source-pixel inference.
 if(white(back,k)){
  const zero=ink.indexOf(0);
  if(zero>=0){const alpha=255-p[k+zero];if(alpha>0&&ink.every((v,c)=>((v*(alpha+1))>>8)+255-alpha===p[k+c]))return true;}
 }
 let low=0,high=1;
 for(let c=0;c<3;c++){const b=back[k+c],d=ink[c]-b,x=p[k+c]-b;if(!d){if(x!==0)return false;continue;}const a=(x-.51)/d,z=(x+.51)/d;low=Math.max(low,Math.min(a,z));high=Math.min(high,Math.max(a,z));if(high<low)return false;}
 return high>=Math.max(low,0)&&high>0;
}
export function mergeOrdinaryMixedLocalSkuBacking({mounted,localOriginal,clean,host,width:w,height:h,supports,roles,blocked=()=>false}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,localOriginal,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!localSkuRect(q,w,h))||!Array.isArray(roles)||roles.length<2||roles.some(r=>!localSkuRect(r.box,w,h)||!localSkuInk(r.ink))||typeof blocked!=='function')return null;
  const roleAt=(x,y,p,k)=>roles.filter(r=>localSkuContains(r.box,x,y)&&localSkuSourceBlend(p,clean,k,r.ink)),counts=supports.map(()=>({local:0,mounted:0})),palette=new Set(roles.map(r=>r.ink.join(','))),seen=new Set(),mask=new Uint8Array(w*h),pixels=host.slice();let changed=0,x0=w,y0=h,x1=0,y1=0;
  if(palette.size<2)return null;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4;if(localSkuSame(localOriginal,clean,k))continue;
   const owners=supports.flatMap((q,i)=>localSkuContains(q,x,y)?[i]:[]),matches=roleAt(x,y,localOriginal,k);if(owners.length!==1||!matches.length)return null;
   counts[owners[0]].local++;mask[k/4]=1;matches.forEach(r=>seen.add(r.ink.join(',')));
  }
  if(seen.size!==palette.size)return null;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,owners=supports.flatMap((q,i)=>localSkuContains(q,x,y)?[i]:[]),selected=mask[k/4]===1;
   if(localSkuSame(mounted,clean,k))continue;
   if(selected){if(!localSkuSame(mounted,localOriginal,k)&&(blocked(x,y)||!white(clean,k)||!roleAt(x,y,mounted,k).length))return null;}
   else{
    if(owners.length!==1||!roles.some(r=>localSkuContains(r.box,x,y))||!white(clean,k)||!white(localOriginal,k))continue;
    if(blocked(x,y)||!roleAt(x,y,mounted,k).length)return null;
    // One actual AA edge may differ within the same authored SHOW support.
    // It must touch a measured selected omission and no other backing.
    let adjacent=false;for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++)if(mask[yy*w+xx])adjacent=true;
    if(!adjacent)return null;
   }
   if(owners.length!==1||!localSkuSame(mounted,host,k)||!roleAt(x,y,mounted,k).length)return null;
   counts[owners[0]].mounted++;pixels.set(clean.subarray(k,k+4),k);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
  }
  return counts.every(c=>c.local>0&&c.mounted>0)?{pixels,changed,box:[x0,y0,x1,y1]}:null;
 }catch{return null;}
}
// Ordinary prior text placements can overlap only in geometric whitespace.
// Compare actual changed cells in the already-current local owner operation;
// never reject a mere rectangle touching, nor overwrite prior translated ink.
export function ordinaryRetainedOverlapConflict({original,host,next,width:w,height:h,x=0,y=0,priorText=[],protectedBoxes=[],currentOrdinaryTargetBoxes=null}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![original,host,next].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||!Array.isArray(priorText)||!Array.isArray(protectedBoxes))return true;
  const contains=(q,X,Y)=>Array.isArray(q)&&q.length===4&&X>=q[0]&&X<q[2]&&Y>=q[1]&&Y<q[3];
  // A previous source omission may have cleared real whitespace inside its
  // geometric readback envelope. The current independently prepared target
  // can use that vacancy; a source/strict/foreign scope still forbids any
  // actual delta. No prior visible translated ink may lie inside the new
  // target glyph envelope (including holes between target strokes).
  const boxes=Array.isArray(currentOrdinaryTargetBoxes)&&currentOrdinaryTargetBoxes.length&&currentOrdinaryTargetBoxes.every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=x&&q[1]>=y&&q[2]<=x+w&&q[3]<=y+h&&q[0]<q[2]&&q[1]<q[3])?currentOrdinaryTargetBoxes:null;
  let clearedVacancy=false;
  for(let k=0;k<next.length;k+=4){if(localSkuSame(next,host,k))continue;const X=x+(k/4%w),Y=y+Math.floor(k/(w*4));
   if(protectedBoxes.some(q=>contains(q,X,Y)))return true;
   if(!localSkuSame(original,host,k)&&priorText.some(q=>contains(q,X,Y))){
    if(!boxes?.some(q=>contains(q,X,Y))||!white(host,k)||next[k+3]!==255||white(next,k))return true;
    clearedVacancy=true;
   }
  }
  if(clearedVacancy)for(const [l,t,r,b] of boxes)for(let Y=t;Y<b;Y++)for(let X=l;X<r;X++){
   const k=((Y-y)*w+X-x)*4;
   if(!white(host,k)&&!localSkuSame(original,host,k)&&priorText.some(q=>contains(q,X,Y)))return true;
  }
  return false;
 }catch{return true;}
}
// Current ordinary selected SHOW omission is already bound to the exact raw
// owner. Use that actual authored change and the genuinely vacant backing,
// not a reverse RGB/AA model. In a disjoint white source support, mounted
// source edges may differ from the local renderer; both actually retained
// original planes own the same glyphs. Foreign text, raster and retained
// vector backing are never inferred by RGB and never cleared by this rule.
export function mergeCurrentOrdinarySelectedSource({mounted,localOriginal,clean,host,width:w,height:h,supports,blocked=()=>false,retainedVector=()=>false,authoredBacking=false,foreignTextBlocked=blocked,selectedInkAt=()=>false,authoredShowFringe=null,onHold}={}){
 const fail=(reason,detail)=>{try{onHold?.(reason,detail);}catch{}return null;};
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,localOriginal,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!localSkuRect(q,w,h))||typeof blocked!=='function'||typeof retainedVector!=='function')return null;
  const counts=supports.map(()=>[0,0]),pixels=host.slice(),fringe=authoredBacking&&authoredShowFringe?readOrdinaryAuthoredShowFringe(authoredShowFringe,{mounted,original:localOriginal,clean,host,width:w,height:h}):null;let changed=0,x0=w,y0=h,x1=0,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,localDelta=!localSkuSame(localOriginal,clean,k),mountedDelta=!localSkuSame(mounted,clean,k),owners=supports.flatMap((q,i)=>localSkuContains(q,x,y)?[i]:[]);
   if(localDelta&&owners.length===0&&fringe?.(x,y)){
    if(mountedDelta){pixels.set(clean.subarray(k,k+4),k);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}continue;
   }
   if(localDelta){if(owners.length!==1)return fail('local-outside',Object.freeze({support:owners.length===0?'local-zero-support':'local-multiple-support',category:foreignTextBlocked(x,y)?'local-foreign':retainedVector(x,y)?'local-vector':blocked(x,y)?'local-blocked':selectedInkAt(x,y)?'local-selected-ink':'local-unclassified'}));if(localOriginal[k+3]!==255||clean[k+3]!==255)return fail('opacity');counts[owners[0]][0]++;}
   if(!mountedDelta)continue;
   if(owners.length!==1){if(localDelta)return fail('local-outside');continue;}
   const exactLocal=localDelta&&localSkuSame(mounted,localOriginal,k),safeWhite=!blocked(x,y)&&!retainedVector(x,y)&&white(clean,k)&&mounted[k+3]===255&&(localDelta||white(localOriginal,k));
   // For an authentic nonwhite authored overlay, independently render the
   // original underlay with ONLY its selected SHOW removed. Reuse that
   // underlay inside the exact current source support, including different
   // renderer antialias edges. Never restore elsewhere or over prior ink.
   const exactAuthored=authoredBacking&&(!foreignTextBlocked(x,y)||localDelta&&selectedInkAt(x,y))&&mounted[k+3]===255&&clean[k+3]===255&&(localDelta||!white(clean,k)&&localSkuSame(mounted,host,k));
   if(!exactLocal&&!safeWhite&&!exactAuthored){if(localDelta)return fail('protected-backing');continue;}
   // A mounted-only edge with no independently omitted SHOW delta may
   // belong to a previously committed neighboring translation; keep it.
   // Real selected source changes remain an uncompromised live host gate.
   if(!localSkuSame(mounted,host,k)){if(!localDelta)continue;return fail('host-selected-current');}
   pixels.set(clean.subarray(k,k+4),k);counts[owners[0]][1]++;changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
  }
  return counts.every(([local,mounted])=>local>0&&mounted>0)?{pixels,changed,box:[x0,y0,x1,y1]}:fail('source-coverage');
 }catch{return null;}
}
export function composeOrdinaryLocalSkuGlyphs({glyphs,clean,merged,width:w,height:h,roles,blocked=()=>false}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![glyphs,clean,merged].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(roles)||!roles.length||roles.some(r=>!localSkuRect(r.box,w,h)||!localSkuInk(r.ink))||typeof blocked!=='function')return null;
  const pixels=merged.slice(),seen=new Set(),seenColoredRoles=new Set(),palette=new Set(roles.map(r=>r.ink.join(',')));let count=0,x0=w,y0=h,x1=0,y1=0;
  for(let k=0;k<glyphs.length;k+=4){const a=glyphs[k+3];if(!a)continue;const x=k/4%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||blocked(x,y)||!white(clean,k)||!white(merged,k))return null;
   // Compare exact premultiplied channel quantization for the actual glyph
   // alpha, not the unstable unpremultiplied low-alpha RGB.
   const found=roles.filter(r=>localSkuContains(r.box,x,y)&&r.ink.every((v,i)=>Math.round(v*a/255)===Math.round(glyphs[k+i]*a/255))),colors=[...new Set(found.map(r=>r.ink.join(',')))];if(colors.length!==1)return null;
   const c=found[0].ink;if(a>=128){seen.add(colors[0]);if(c.some(v=>v!==0))found.forEach(r=>seenColoredRoles.add(r));}for(let i=0;i<3;i++)pixels[k+i]=Math.round((c[i]*a+255*(255-a))/255);count++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
  }
  return seen.size===palette.size&&roles.filter(r=>r.ink.some(v=>v!==0)).every(r=>seenColoredRoles.has(r))&&count?{pixels,count,box:[x0,y0,x1,y1]}:null;
 }catch{return null;}
}
// A current independently reviewed special native owner was purposely
// left out of the normal ordinary phase. In an explicitly visual draft
// only, defer its one independent local transaction until adjacent
// ordinary owners have settled. Never defer a competing/ambiguous source.
export function deferredOrdinaryLocalOwner({ordinaryVisual,section,reading,layout,placements}={}){
 try{
  const {ordinal,unit,source}=reading??{};
  if(ordinaryVisual!==true||!Number.isSafeInteger(ordinal)||section?.units?.[ordinal]!==unit||unit.orig!==source||unit.boxes?.length<2||section.units.filter(u=>u.orig===source).length!==1||typeof reading.current!=='function'||!reading.current()||!Array.isArray(placements)||placements.some(p=>p.rowId===ordinal)||!Array.isArray(layout))return null;
  const pending=layout.filter(r=>r.page===section.p&&r.source===source&&['unsupported-layout','unresolved'].includes(r.state)&&['fo13-native-proof-pending','native-contextual-proof-pending','native-display-proof-pending'].includes(r.kind));
  return pending.length===1?pending[0]:null;
 }catch{return null;}
}
// Current BODY reading only, not a source/paint/Save proof. This captures
// the exact row even if carry/primary bookkeeping left unit.tr unset.
const currentLocalReadingReceipts=new WeakSet();
export function readCurrentLocalMultilineReadingReceipt(reading){
 try{return currentLocalReadingReceipts.has(reading)&&reading.current()===true?reading:null;}catch{return null;}
}
export function captureCurrentLocalMultilineReadings({section,body,current,blocked=()=>false,readPrimary=()=>null,approvedReadings=[],ordinaryTerms=null}={}){
 if(!section?.units||!Array.isArray(body?.lines)||!Array.isArray(body?.result)||typeof current!=='function'||!current())return [];
 const units=section.units,lines=body.lines,results=body.result,unresolved=body.unresolved,rows=[];
 for(const [ordinal,unit] of units.entries()){
  const source=unit.orig,nativeTarget=unit.tr,sourceReading=results[ordinal],wasUnresolved=unresolved?.[ordinal]===true;
  // Reviewed single-member group custody deliberately stores the raw
  // original in the body. Its already committed exact target must still
  // be available to the independent ordinary local glyph painter.
  const exact=approvedReadings.filter(r=>r?.ordinals?.length===1&&r.ordinals[0]===ordinal&&r.source===source&&typeof r.text==='string'&&r.current()===true);
  const reviewed=wasUnresolved&&nativeTarget===null&&sourceReading===source&&exact.length===1?exact[0]:null,target=reviewed?.text??sourceReading;
  if(!Array.isArray(unit.boxes)||unit.boxes.length<1||typeof source!=='string'||unit.text!==source||lines[ordinal]!==source||typeof target!=='string'||target===source||!/\p{Script=Han}/u.test(target)||wasUnresolved&&!reviewed||nativeTarget!=null&&nativeTarget!==target||blocked(unit))continue;
  // The current primary-only reading records source/target identity rather
  // than native paint authority. A complete nonliteral source-only marker
  // may enter this verified preview list without mutating unit.tr. Other
  // markers (native-only, literal, changed target, unresolved) stay held.
  const marker=readPrimary(unit);
  if(reviewed&&marker)continue;
  let primaryProjectionCurrent=()=>true;
  if(marker){
   if(nativeTarget!==null||marker.primaryOnly!==true||marker.nativeOnly===true||marker.literal!==false||marker.sourceOnly!==true||marker.review!==true||marker.paintAuthority!==false||marker.ownerApproved!==false||marker.sourceSHA!==boundedSourceSHA256(source)||marker.targetSHA!==boundedSourceSHA256(marker.text))continue;
   if(marker.text!==target){
    // Ordinary-only: the same genuine pinned primary reading already
    // passed the source readiness gate with the user's exact required
    // terminology. Keep native pin/authority unchanged, and prove the
    // current local lexical projection rather than treating it as stale.
    const intent=captureReviewedReconstructedTermIntent(ordinaryTerms,source);
    if(!intent||projectRequiredTerminology(source,marker.text,ordinaryTerms,{retainHeldReading:true})!==target||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target)||!exactBrandOrder(source,target)||translationIssues(source,target,true).length||!intent())continue;
    primaryProjectionCurrent=intent;
   }
  }
  let active=true;const live=()=>{try{return active=active&&current()&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===nativeTarget&&body.lines===lines&&body.result===results&&body.unresolved===unresolved&&lines[ordinal]===source&&results[ordinal]===sourceReading&&(reviewed?unresolved?.[ordinal]===true&&reviewed.current()===true&&reviewed.text===target:unresolved?.[ordinal]!==true)&&readPrimary(unit)===marker&&primaryProjectionCurrent()&&!blocked(unit);}catch{return active=false;}};
  if(live()){const row=Object.freeze({ordinal,unit,source,target,current:live,...(marker?{primaryReading:marker}:{}),...(reviewed?{reviewedGroupReading:reviewed}:{})});currentLocalReadingReceipts.add(row);rows.push(row);}
 }
 return Object.freeze(rows);
}
// The local display line may contain multiple native raw PDF items.
// Reuse the same private original source membership as the standard
// ordinary writer, and rehash the independent current raw source lines.
// No source text similarity, geometric guessing, or neighboring item
// selection can substitute for this exact ordered membership.
export function resolveLocalNativeLineMembership({doc,section,ordinal,unit,raw}={}){
 try{
  const page=section?.p,boxes=unit?.boxes,items=raw?.items;
  if(!Number.isSafeInteger(page)||doc?.sections?.[page-1]!==section||section.units?.[ordinal]!==unit||!Array.isArray(boxes)||!Array.isArray(items))return null;
  const receipt=nativeOwnedOrdinaryLineIndicesForDocument(doc,page,ordinal),proof=receipt&&readNativeOwnedMultilineLineIndicesAndOwner(receipt,{doc,page,ordinal});
  if(!proof||receipt.lines.length!==boxes.length)return null;
  const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
  const stable=(b,line,i)=>boundedSourceSHA256(JSON.stringify(['native-line-source-v1',page,ordinal,i,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),line.indices,line.indices.map(n=>['str','dir','transform','width','height','hasEOL'].map(k=>own(items[n],k)))]));
  const matches=()=>raw.items===items&&unit.boxes===boxes&&section.units[ordinal]===unit&&receipt.lines.every((line,i)=>line.indices.length>0&&line.indices.every(n=>Number.isSafeInteger(n)&&n>=0&&n<items.length&&typeof items[n]?.fontName==='string'&&items[n]?.str?.trim())&&stable(boxes[i],line,i)===line.stableLineSHA);
  let active=true;const current=()=>{try{return active=active&&receipt.current()===true&&matches();}catch{return active=false;}};
  const lines=receipt.lines.map(line=>Object.freeze(line.indices.slice()));
  const flat=lines.flat();if(new Set(flat).size!==flat.length||!current())return null;
  return Object.freeze({lines:Object.freeze(lines),current});
 }catch{return null;}
}
const ordinaryCleanPlaneReceipts=new WeakMap();
// One actual text-free page at the existing original display scale. Each
// eligible local owner can consume a private immutable crop of this same
// plane; no rerender of source/clean when the exact protected merge passes.
export async function renderOrdinarySharedCleanPlane({page,canvas,viewport,OPS,current}={}){
 try{
  if(!page||!canvas||!viewport||typeof current!=='function'||!current()||canvas.width!==Math.ceil(viewport.width)||canvas.height!==Math.ceil(viewport.height))return null;
  const text=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);let display=null,valid=true;
  const filter=(i,list)=>{display??=list;if(display!==list)valid=false;return !text.has(list.fnArray[i]);};
  const task=page.render({canvas,viewport,background:'white',operationsFilter:filter});await task.promise;
  if(!current())return null;
  const context=canvas.getContext('2d',{willReadFrequently:true}),token=Object.freeze({}),width=canvas.width,height=canvas.height,transform=viewport.transform.slice();
  if(valid&&display&&recoveredNativeDisplayTaskFinished(task,page,canvas,viewport,filter,display)){
   const pixels=context.getImageData(0,0,width,height).data.slice();ordinaryCleanPlaneReceipts.set(token,{page,canvas,viewport,transform,width,height,pixels,current});
  }
  return {pv:viewport,clean:{canvas,context},token};
 }catch{return null;}
}
function ordinarySharedCleanCrop(token,{scene,page,list,viewport,L,T,R,B}={}){
 try{const r=ordinaryCleanPlaneReceipts.get(token);
  if(!r||r.page!==page||r.viewport!==viewport||!eq(r.transform,viewport.transform)||r.canvas.width!==r.width||r.canvas.height!==r.height||!r.current()||!currentOrdinaryVisualOperatorScene(scene,{page,list})||L<0||T<0||R>r.width||B>r.height||!(L<R&&T<B))return null;
  const w=R-L,h=B-T,out=new Uint8ClampedArray(w*h*4);for(let y=T;y<B;y++)out.set(r.pixels.subarray((y*r.width+L)*4,(y*r.width+R)*4),(y-T)*w*4);
  return out;
 }catch{return null;}
}
// The authenticated same-page no-text backing may omit every source row.
// Project it onto one exact selected SHOW owner only when those actual
// glyph envelopes are disjoint from other native text/protected artwork.
// Other source text in the crop stays mounted; no inferred RGB or global
// bitmap equality is used as a translation admission rule.
const sharedRetainedCells=new WeakMap();
export function readOrdinarySharedRetainedCells(pixels){return sharedRetainedCells.get(pixels)??null;}
export function projectOrdinarySharedSelectedClean({mounted,clean,host,width:w,height:h,supports,selectedShows,foreign=[],sharedSourceOwners=[],sourceMarkProof,selectedFullShowOmitted,onHold}={}){
 const fail=(reason,cell)=>{try{onHold?.(reason,cell);}catch{}return null;};
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(supports)||!Array.isArray(selectedShows)||!Array.isArray(foreign)||!Array.isArray(sharedSourceOwners)||!supports.length||!selectedShows.length||![...supports,...selectedShows].every(q=>localSkuRect(q,w,h))||!foreign.every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3]))return fail('input');
  const shared=sharedSourceOwners.length>0,current=()=>sharedSourceOwners.every(p=>readNativeSharedShowOwnerSource(p));
  if(shared&&(!(host instanceof Uint8ClampedArray)||host.length!==mounted.length||!current()))return fail('source-current');
  if(!shared&&selectedShows.some(q=>foreign.some(f=>overlap(q,f))))return fail('foreign-envelope');
  const retained=new Set(),retention=shared&&selectedFullShowOmitted?readOrdinarySharedRetainedText(sourceMarkProof,{mounted,clean,host,width:w,height:h,selectedFullShowOmitted}):null;
  const result=mounted.slice(),counts=supports.map(()=>0),sourceMarkVacant=shared?readOrdinarySharedAuthoredMarkVacancy(sourceMarkProof,{mounted,clean,host,width:w,height:h}):null;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4;if(localSkuSame(mounted,clean,k))continue;
   const owners=supports.flatMap((q,i)=>localSkuContains(q,x,y)?[i]:[]);if(!owners.length)continue;
   if(owners.length!==1||mounted[k+3]!==255||clean[k+3]!==255)return fail('source-delta');
   // A shared SHOW's neighboring source can have a conservatively
   // overlapping raw envelope. If its actual live host is already the
   // independently rendered clean backing, leave it exactly as it is.
   // Do not copy a clean pixel there, erase existing foreign ink, or infer
   // that the nominal overlap belongs to the selected source. Keep the
   // ordinary non-shared source projection's strict envelope behavior.
   if(foreign.some(q=>localSkuContains(q,x,y))&&!sourceMarkVacant?.(x,y)){
    if(shared&&localSkuSame(host,clean,k))continue;
    // The exact all-text and selected-SHOW counterfactual retain this
    // same visible nonselected ink. It may lie inside a conservative
    // selected envelope. Keep its original/host bytes and block target
    // ink there; the proof grants no clearance or foreign paint authority.
    if(retention?.allows(x,y)){retained.add(y*w+x);continue;}
    return fail('foreign-current',{x,y});
   }
   if(!selectedShows.some(q=>localSkuContains(q,x,y))){if(retention?.allows(x,y)){retained.add(y*w+x);continue;}return fail('selected-delta',{x,y});}
   result.set(clean.subarray(k,k+4),k);counts[owners[0]]++;
  }
  if(!current()||retained.size&&!retention.current())return fail('source-current');
  if(!counts.every(n=>n>0))return fail('source-coverage');
  if(retained.size)sharedRetainedCells.set(result,(x,y)=>retained.has(y*w+x));
  return result;
 }catch{return fail('exception');}
}
// Passive classification of the first rejected actual cell. Full SHOW
// envelopes include unselected slices: neither envelope nor text-plane
// equality grants paint authority or proves glyph ownership.
export function ordinarySelectedDeltaObservation({cell,mounted,clean,width:w,height:h,fullShows,fullTextMarkFree}={}){
 try{
  const x=cell?.x,y=cell?.y;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<0||y<0||x>=w||y>=h||![mounted,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(fullShows)||!fullShows.every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)))return [];
  const k=(y*w+x)*4;if(localSkuSame(mounted,clean,k))return [];
  const envelope=fullShows.some(q=>localSkuContains(q,x,y))?'full-show-envelope':'outside-full-show-envelope';
  const plane=!(fullTextMarkFree instanceof Uint8ClampedArray)||fullTextMarkFree.length!==mounted.length?'unavailable':localSkuSame(fullTextMarkFree,mounted,k)?'retained':localSkuSame(fullTextMarkFree,clean,k)?'clean':'other';
  return ['selected-delta-'+envelope,'selected-delta-text-plane-'+plane];
 }catch{return [];}
}
// A failed selected-only projection cannot erase a neighboring native
// owner's original ink. If its actual collision belongs uniquely to one
// separately translated native owner, defer this owner until that genuine
// placement commits. No raster/vector/link collision can create a retry.
export function captureOrdinaryForeignOwnerDependency({doc,section,ordinal,sharedSources,native,raster,links,project,cell,current}={}){
 try{
  if(doc?.sections?.[section?.p-1]!==section||!current?.()||!Array.isArray(sharedSources)||!sharedSources.length||!sharedSources.every(p=>readNativeSharedShowOwnerSource(p))||!Number.isSafeInteger(cell?.x)||!Number.isSafeInteger(cell?.y)||typeof project!=='function'||!Array.isArray(native)||!Array.isArray(raster)||!Array.isArray(links))return null;
  const at=scope=>project([scope]).some(q=>localSkuContains(q,cell.x,cell.y));
  if([...raster,...links,...native.filter(r=>r.kind!=='native').map(r=>r.scope)].some(at))return null;
  const indices=native.filter(r=>r.kind==='native'&&at(r.scope)).map(r=>r.index);if(!indices.length||new Set(indices).size!==indices.length)return null;
  const owners=nativeItemOwnershipForPage(section),matches=owners?.rows.flatMap((o,i)=>o?.role==='native-extraction-source-items-only'&&indices.some(n=>o.indices.includes(n))?[i]:[])??[];
  if(matches.length!==1||matches[0]===ordinal||!indices.every(n=>owners.rows[matches[0]].indices.includes(n)))return null;
  const neighbor=matches[0],unit=section.units[neighbor],source=unit.orig,target=unit.tr;
  if(typeof target!=='string'||!target||target===source||!/[\p{Script=Han}]/u.test(target))return null;
  const own=captureNativeItemOwnershipRowsForDocument(doc,section.p,[ordinal,neighbor]);if(own?.size!==2)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&sharedSources.every(p=>readNativeSharedShowOwnerSource(p))&&own.get(ordinal).current()&&own.get(neighbor).current()&&section.units[neighbor]===unit&&unit.orig===source&&unit.tr===target;}catch{return valid=false;}};
  const committed=placements=>live()&&Array.isArray(placements)&&placements.filter(p=>p.rowId===neighbor&&!p.wholeNativeGroup&&(!p.memberOrdinals||p.memberOrdinals.length===1)&&p.source===source&&p.translation===target&&p.boxes?.length).length===1;
  return live()?Object.freeze({ordinal:neighbor,current:live,committed,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
export function ordinaryLocalCropAdmissible({area,pixelBounds,pageSize,shows,naturalOrdinary=false}={}){
 try{if(!Array.isArray(pixelBounds)||pixelBounds.length!==4||!pixelBounds.every(Number.isSafeInteger)||!Array.isArray(pageSize)||pageSize.length!==2||!pageSize.every(x=>Number.isSafeInteger(x)&&x>0)||!Array.isArray(area)||area.length!==4||!area.every(Number.isFinite)||area[0]>=area[2]||area[1]>=area[3]||!Array.isArray(shows)||!shows.length)return false;
 const [L,T,R,B]=pixelBounds,[width,height]=pageSize,w=R-L,h=B-T;
 // The ordinary source-owned route already has the actual source scene
 // and exact mounted original. A real in-page crop may exceed the old
 // fixed allocation threshold (including a one-pixel viewport roundtrip).
 // Actual omission, protected ink and target fit remain independent.
 if(L<0||T<0||R>width||B>height||w<=0||h<=0||!Number.isSafeInteger(w*h*4))return false;
 return shows.every(s=>Array.isArray(s?.bounds)&&s.bounds.length===4&&s.bounds.every(Number.isFinite)&&s.bounds[0]<s.bounds[2]&&s.bounds[1]<s.bounds[3]&&s.bounds[0]>=area[0]&&s.bounds[1]>=area[1]&&s.bounds[2]<=area[2]&&s.bounds[3]<=area[3]);
 }catch{return false;}
}
// Separate the first actual source/geometry/reading predicate. This is a
// closed diagnostic of the existing admission, not a new acceptance rule.
// A current approved reading can still lack a native source placement proof.
export function ordinaryLocalAdmissionRefusal({unit,committedTarget=unit?.tr,source,page,edition,current,adjacent=null,context={maintenanceContext:true}}={}){
 const orig=unit?.orig,translated=committedTarget,boxes=unit?.boxes;
 if(!current())return 'admission-source-current';
 if(page?.rotate!==0)return 'admission-source-rotation';
 if(!source)return 'admission-source-input';
 if(!/^[a-f0-9]{64}$/u.test(edition))return 'admission-source-edition';
 if(typeof orig!=='string'||typeof translated!=='string'||orig===translated||!/[\p{Script=Han}]/u.test(translated))return 'admission-reading-shape';
 if(!Array.isArray(boxes)||boxes.length<1)return 'admission-source-boxes';
 for(const b of boxes){if(b.noOverlay)return 'admission-source-overlay';if(!b.text||!Number.isFinite(b.h)||b.h<=0)return 'admission-source-box-geometry';}
 if(boxes.map(b=>b.text).join(' ')!==orig)return 'admission-source-box-identity';
 if(!printedNumericInvariant(orig,translated).exact)return 'admission-reading-numeric';
 if(translationIssues(orig,translated,context.maintenanceContext).length)return 'admission-reading-quality';
 if(!admitsDomainSentence(orig,translated,context))return 'admission-reading-domain';
 if(!conditionScreen(orig,translated,adjacent))return 'admission-reading-condition';
 if(!exactBrandOrder(orig,translated))return 'admission-reading-brand-order';
 if(!acceptsApprovedEtchText(orig,translated))return 'admission-reading-etch';
 if(!acceptsApprovedBrandText(orig,translated,context))return 'admission-reading-brand';
 return null;
}
export async function prepareNativeLocalMultilinePreview({unit,committedTarget=unit?.tr,source,sourceSession=null,sourceDocument=null,sourceSection=null,sourceOrdinal=null,edition,page,list,OPS,before,target,viewport,current,createCanvas,onStage,context={maintenanceContext:true},ordinaryVisual=false,ordinaryCleanToken=null,sourceRoleOnly=false,requireOrdinaryAuthoredInline=false,countedSiblingCurrent=null,onForeignOwnerPending}={}){
 let lastCheckpoint="begin";const made=[],note=p=>{if(ordinaryLocalExceptionCheckpoint(p))lastCheckpoint=p;try{onStage?.("local-multiline-"+p);}catch{}},ownerRefusal=p=>{if(requireOrdinaryAuthoredInline||ordinaryVisual===true){const stage=ordinaryAuthoredOwnerRefusalStage(sourceOrdinal,p);if(stage)try{onStage?.(stage);}catch{}}},hold=p=>{ownerRefusal(p);note(p+"-held");return null;};try{
  note("begin");
  const orig=unit?.orig;let translated=committedTarget,boxes=unit?.boxes;
  // Reuse the actual adjacent native owner's current translation. An open
  // conditional may not claim a separate inquiry without its valid tail.
  const next=Number.isSafeInteger(sourceOrdinal)&&sourceSection?.units?.[sourceOrdinal]===unit?sourceSection.units[sourceOrdinal+1]:null;
  const adjacent=next?.orig===next?.text&&typeof next?.tr==='string'?{source:next.orig,target:next.tr}:null;

  const admissionRefusal=ordinaryLocalAdmissionRefusal({unit,committedTarget,source,page,edition,current,adjacent,context});if(admissionRefusal)return hold(admissionRefusal);
  // Ordinary complete uniform authored-color text, not heading, table,
  // diagram, overlapping original glyphs or arbitrary colored authored art.
  if(before===target.canvas||before.width!==target.canvas.width||before.height!==target.canvas.height||(!Number.isFinite(viewport.scale)||viewport.scale<=0)||viewport.rotation!==0)return hold("viewport");
  const shared=sourceSession?await acquireAdaptivePreviewSourcePage(sourceSession,{source,page:page.pageNumber,edition}):null;
  const retainedSource=!!shared&&shared.page===page&&shared.list===list&&shared.current();
  const ordinaryScene=ordinaryVisual===true&&retainedSource?currentOrdinaryVisualOperatorScene(shared,{page,list}):null;
  // Source-only probes cannot publish a legacy role. No reason to parse a
  // separate document or raw text when the shared ordinary scene is absent.
  if(sourceRoleOnly&&!ordinaryScene)return hold("source-role-scene");
  const raw=retainedSource?shared.raw:await page.getTextContent(),items=raw.items,trace=ordinaryScene?captureOrdinaryVisualLogicalSourceTranscript(page,list,OPS,ordinaryScene,{onRefusal:reason=>note("trace-"+reason+"-held")}):captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  const traceAllowed=ordinaryVisualTracePaintModesAllowed(trace,!!ordinaryScene);
  if(!traceAllowed&&trace?.modes.length)note("trace-nonzero-mode-held");
  if(!traceAllowed||!current())return hold("trace");
  const membership=sourceDocument?.fileDigest===edition?resolveLocalNativeLineMembership({doc:sourceDocument,section:sourceSection,ordinal:sourceOrdinal,unit,raw}):null;
  if(sourceRoleOnly&&!membership?.current())return hold("source-role-membership");
  if(membership){const callerCurrent=current;current=()=>callerCurrent()&&membership.current();}
  // Only finite positive source geometry; actual raw membership, SHOW
  // identity and foreign backing proof determine eligibility at every size.
  if(boxes.some(b=>!ordinaryLocalSourceLineHeightAllowed(b,membership?.current()&&ordinaryScene?ordinaryScene:null)))return hold("source-height");
  // Independently reviewed exact printed URL rows keep the original URL
  // and its graphic mark in place. The ordinary local writer may omit only
  // the proved black prefix SHOW, never the blue URL or its link artwork.
  const urlPin=ordinaryScene&&membership?.current()&&boxes.length===1&&page.pageNumber===2&&publicTrailingUrlRows(edition)?.find(r=>r.kind==='trailing-url-prefix'&&r.sourceSHA===boundedSourceSHA256(orig)&&currentTrailingUrlReading(r.kind,orig,committedTarget));
  const urlPlan=urlPin&&uprightTrailingUrlSourcePlan({source:orig,target:committedTarget,items,list,ops:OPS,rotation:page.rotate,annotations:shared.annotations});
  let trailingUrl=null;
  if(urlPlan){
   const prefix=trace.out.find(q=>q.i===urlPlan.prefixOperator),url=trace.out.find(q=>q.i===urlPlan.urlOperator);
   if(!prefix?.eligible||!url?.eligible||prefix.text!==orig.slice(0,-urlPlan.url.length)||url.text!==urlPlan.url||membership.lines.length!==1||membership.lines[0].length!==1||items[membership.lines[0][0]]?.str!==orig||prefix.bounds[2]>url.bounds[0]+.05)return hold('show-match');
   trailingUrl={prefix,url};const b=boxes[0];boxes=[{...b,text:prefix.text,orig:prefix.text,w:urlPlan.prefixEnd-urlPlan.prefixX}];translated=urlPlan.prefixTarget;
  }
  const scopes=boxes.map(scope),groups=[],selectedRaw=[],rawLines=[],allShows=[],sharedShowSources=[];
  if(trailingUrl)scopes[0]=trailingUrl.prefix.bounds.slice();
  for(const [i,b] of boxes.entries()){
   const found=membership?.lines[i]??items.flatMap((v,n)=>v.str?.trim()===b.text.trim()&&v.transform?.length===6&&Math.abs(v.transform[4]-b.x)<.05&&Math.abs(v.transform[5]-b.y)<.05&&Math.abs(v.width-b.w)<.05&&Math.abs(v.height-b.h)<.05?[n]:[]);
   if(!found.length||!membership&&found.length!==1||found.some(n=>selectedRaw.includes(n)))return hold("raw-line");
   let refusal,detail,match=trailingUrl?[[trace.out.indexOf(trailingUrl.prefix)]]:matchBoundedNativeLineShows(trace.out,scopes[i],b.text,{microIdentity:true,genericOwned:!!ordinaryScene&&membership?.current()===true,onRefusal:(a,b)=>{refusal=a;detail=b;}});
   // Only the independently owned raised/lowered literal can extend the
   // nominal line scope. The shared exact matcher rejects foreign glyphs.
   if(ordinaryScene&&membership?.current()&&match?.length===0&&refusal==='m7'&&detail==='n10'){
    const shifted=matchOwnedShiftedNativeLineShows(trace.out,scopes[i],b,items,found)??matchOwnedMixedBaselineLineShows(trace.out,scopes[i],b,items,found);
    if(shifted){scopes[i]=shifted.scope;match=shifted.matches;}
   }
   const fi=ordinaryScene&&membership?.current()&&match?.length===0?matchOwnedNativeFiLigatureLineShows(trace.out,scopes[i],b,items,found):null;if(fi)match=fi.matches;
   const partial=ordinaryScene&&membership?.current()&&match?.length===0&&!trailingUrl?matchOwnedSharedShowLine(trace.out,scopes[i],b,items,found,current):null;
   if(partial?.current()){sharedShowSources.push(partial);scopes[i]=partial.scope.slice();match=[partial.entries.map(e=>e.rowIndex)];}
   if(match?.length!==1)return hold("show-match");
   const shows=partial?partial.entries.map(e=>({...trace.out[e.rowIndex],text:e.roleText,bounds:e.selectedBounds})):match[0].map(n=>trace.out[n]),identity=compileNativeMicroUnitIdentity(b.text),spelling=shows.map(s=>s.text).join('');if(shows.some(s=>!s.eligible)||identity?.differences(fi?spelling.replace(/\uFB01/gu,'fi'):spelling)!==0)return hold("show-identity");
   groups.push(shows.map(s=>s.i));allShows.push(...shows);rawLines.push(found);selectedRaw.push(...found);
  }
  const partialShared=sharedShowSources.length>0;if(partialShared){const initialCurrent=current;current=()=>initialCurrent()&&sharedShowSources.every(p=>readNativeSharedShowOwnerSource(p));if(!current())return hold('source-current');note('shared-show-slice-current');}
  const ids=groups.flat();if(ids.some((v,i)=>i&&v<=ids[i-1])||ordinaryScene&&!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,ids))return null;
  // A shared SHOW slice deliberately excludes the separate trademark
  // marker path. Its absent proof must be null, not boolean false (the
  // subsequent optional proof call would otherwise invoke undefined).
  const trademarkMarker=ordinaryScene&&membership?.current()&&!partialShared&&!trailingUrl?ordinarySourceTrademarkMarker({source:orig,target:translated,raw:items,rows:trace.out,owned:rawLines,groups,current}):null;
  const markerOwner=trademarkMarker&&nativeItemOwnershipForPage(sourceSection);
  let markerStyle=null;
  if(trademarkMarker?.current()){
   // Only an unassigned source literal may join its independently proven
   // preceding trademark. A foreign body owner must keep its own glyph.
   if(!markerOwner||markerOwner.rows.some(r=>r?.indices.includes(trademarkMarker.rawIndex))||!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,[...ids,trademarkMarker.show.i]))return hold('trademark-marker-source');
   const markerProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:page.pageNumber,page,list,OPS,indices:[trademarkMarker.show.i],sourceSession,current,ordinaryAuthoredInk:true});
   if(!markerProof?.current()||markerProof.roles.length!==1||markerProof.roles[0].text!=='*'||markerProof.roles[0].renderedFont!==items[trademarkMarker.rawIndex].fontName)return hold('trademark-marker-source');
   markerStyle=markerProof.roles[0];const markerCurrent=current;current=()=>markerCurrent()&&trademarkMarker.current()&&markerProof.current();
   selectedRaw.push(trademarkMarker.rawIndex);const q=trademarkMarker.show.bounds;scopes[0]=[Math.min(scopes[0][0],q[0]),Math.min(scopes[0][1],q[1]),Math.max(scopes[0][2],q[2]),Math.max(scopes[0][3],q[3])];
  }
  note("source-lines-current");if(!current())return hold("source-current");
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:viewport.viewBox});if(!marks||partialShared&&marks.length)return hold("marks");
  const annotations=retainedSource?shared.annotations:await page.getAnnotations(),geometry=ordinaryScene&&readOrdinarySourceSceneGeometry(ordinaryScene,new Set(selectedRaw),viewport.viewBox,OPS,{onRefusal:reason=>note('foreign-geometry-'+reason+'-held')}),links=ordinaryScene?geometry?.links:capturePassivePreviewLinkScopes(annotations,viewport.viewBox);
  const native=ordinaryScene?geometry?.native:atomicSourceProtectedGeometry(raw,new Set(selectedRaw),list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),raster=ordinaryScene?geometry?.raster:rasterBounds(list,OPS);
  if(ordinaryScene&&!geometry)return hold("foreign-geometry");
  let area=[Math.min(...scopes.map(q=>q[0]))-2,Math.min(...scopes.map(q=>q[1]))-2,Math.max(...scopes.map(q=>q[2]))+2,Math.max(...scopes.map(q=>q[3]))+2];
  // Keep unrelated native glyphs, raster images and links hard blocked.
  // Vector paths are not removed: their actual independently rendered
  // backing is preserved exactly, including genuine underline pixels.
  const foreign=[...(native??[]).filter(q=>q.kind!=='vector').map(q=>q.scope),...raster,...(trailingUrl?[trailingUrl.url.bounds]:[])];
  let vectors=(native??[]).filter(q=>q.kind==='vector').map(q=>q.scope);
  if(!native)return hold("foreign-geometry-native");
  if(!links?.current())return hold("foreign-geometry-link-scope");
  if(!links.disjoint([area]))return hold("foreign-geometry-link-overlap");
  if(!current())return hold("foreign-geometry-source-current");
  const overlappingBacking=foreign.some(q=>scopes.some(s=>overlap(q,s)));
  // The independently current ordinary source scene already owns every
  // raw member and selected SHOW. Preserve its complete exact SKU token's
  // authored colored prefix without imposing the strict uniform role gate.
  const roleCurrent=current,ordinaryRoleProof=ordinaryScene&&membership?.current()?await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:page.pageNumber,page,list,OPS,indices:ids,sourceSession,current:roleCurrent,ordinaryAuthoredInk:true,sharedShowSources}):null;
  // A uniquely bound actual underline on the complete figure identifier
  // is original artwork, not another authored text color. Preserve the
  // path in the independently selected clean backing. No other marked
  // mixed text role is admitted, and target ink still cannot touch the path.
  const figureIdentifier=orig.match(/^Fig\s+\d+[a-z]?(?=:)/iu)?.[0];
  const markedFigure=marks.length===1&&figureIdentifier&&ordinaryRoleProof?.current()&&(()=>{
   const m=marks[0],indices=m.showIndices??[m.showIndex],rs=indices.map(id=>ordinaryRoleProof.roles.find(r=>r.index===id));
   return rs.length>0&&rs.every(r=>r?.bold===true&&r.ink==='#000000')&&rs.map(r=>r.text).join('')===figureIdentifier&&m.sourceSpanSHA===boundedSourceSHA256(figureIdentifier)&&m.sourceOnly===true&&m.paintAuthority===false;
  })();
  const numbered=marks.length===0&&ordinaryRoleProof&&readOrdinaryNumberedProcedureSpans({source:orig,target:translated,roleProof:ordinaryRoleProof,adjacent});
  const exactMixed=numbered||(ordinaryRoleProof&&(marks.length===0||markedFigure)&&readOrdinaryExactSkuInkSpans({source:orig,target:translated,roleProof:ordinaryRoleProof}));
  const flexible=!exactMixed&&!trailingUrl&&ordinaryScene&&membership?.current()&&ordinaryRoleProof&&readOrdinaryFlexibleAuthoredSpans({source:orig,target:translated,roleProof:ordinaryRoleProof,nativePageLines:orig===defaultRecipeReferenceSource?sourceSection?.units?.map(u=>u.orig):undefined,edition,page:page.pageNumber});
  const mixed=exactMixed||flexible;
  const inlineHint=ordinaryScene&&membership?.current()&&ordinaryAuthoredUnderlineCandidate({edition,page:page.pageNumber,source:orig,target:translated,boxes,marks:pdfVectorMarks(list,OPS)});
  const inline=inlineHint&&ordinaryRoleProof?.current()?bindOrdinaryAuthoredUnderline({edition,page:page.pageNumber,source:orig,target:translated,list,OPS,trace:trace.out,selected:ids,roles:ordinaryRoleProof.roles,annotations}):null;
  if((inlineHint||requireOrdinaryAuthoredInline)&&(!inline?.length||inline.some(m=>!native.some(q=>q.kind==='vector'&&q.index===m.index))))return hold('inline-authored-source');
  if(inline?.length){
   // Only the exact source-authenticated authored flat yellow fills are
   // backing for these marked cells. They are not foreign line artwork.
   // The independently rendered clean backing must still be identical
   // at every selected source/target pixel; all other vectors remain.
   const authoredBackdrop=new Set(inline.flatMap(m=>m.backgroundIndices??[]));
   vectors=native.filter(q=>q.kind==='vector'&&!inline.some(m=>m.index===q.index)&&!authoredBackdrop.has(q.index)).map(q=>q.scope);
  }

  // The terminal source-only predicate admits mixed/URL roles exclusively.
  // Do not invoke the strict PDF/font parser when that predicate is impossible.
  if(sourceRoleOnly&&!mixed&&!trailingUrl&&!inline?.length)return hold("source-role-unadmitted");
  const authored=mixed||trailingUrl||inline?.length||partialShared?ordinaryRoleProof:await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page.pageNumber,page,list,OPS,indices:ids,adaptiveDecorationResources:raster.length>0,sourceSession:retainedSource?sourceSession:null,current});
  const role=mixed?mixed.baseStyle:authored?.roles?.[0];
  if(!role||!authored||authored.roles.length!==ids.length||authored.roles.some((r,i)=>r.index!==ids[i]||!mixed&&(r.ink!==role.ink||r.bold!==role.bold||r.italic!==role.italic))||!mixed&&!inline?.length&&!['#000000','#ff0000','#0000ff'].includes(role.ink)||!current())return hold('authored-roles');
  if(mixed||trailingUrl||inline?.length||partialShared){current=()=>roleCurrent()&&(mixed?mixed.current():ordinaryRoleProof.current());if(mixed)note(flexible?'flexible-authored-current':numbered?'numbered-procedure-role-current':'mixed-sku-current');if(!current())return hold('source-current');}
  const rgb=role.ink.slice(1).match(/../g).map(v=>parseInt(v,16));
  for(const [i,g] of groups.entries()){
   const rawAliases=new Set(rawLines[i].map(n=>items[n].fontName)),showAliases=new Set(g.map(n=>authored.roles.find(r=>r.index===n)?.renderedFont));
   if(rawAliases.size!==showAliases.size||[...rawAliases].some(f=>!showAliases.has(f)))return hold('authored-alias');
  }
  // Before a competing ordinary carrier can shorten this same owner, allow
  // the exact source/target and authored mixed role to be checked without
  // creating a canvas, rendering, or granting any placement authority.
  if(sourceRoleOnly)return ordinaryScene&&membership?.current()&&(mixed?.current?.()||(trailingUrl||inline?.length)&&ordinaryRoleProof?.current())&&current()?Object.freeze({current,sourceOnly:true,paintAuthority:false,saveAuthority:false,inlineAuthored:!!inline?.length}):null;
  const naturalOrdinary=!!(ordinaryScene&&membership?.current()&&!trailingUrl);
  if(markerStyle){
   if(!naturalOrdinary||!mixed?.current()||inline?.length||markerStyle.ink!==role.ink||authored.roles.some(r=>r.ink!==role.ink)||!current())return hold('trademark-marker-source');
   groups[0].push(trademarkMarker.show.i);allShows.push(trademarkMarker.show);note('trademark-marker-source-current');
  }
  if(naturalOrdinary){
   const extended=ordinaryLocalVacantArea({allowAdjacentVacancy:true,area,sourceScopes:scopes,viewport,before,host:target,foreign:[...foreign,...(links.scopes??[])],nominalSize:Math.min(...boxes.map(b=>b.h)),allowAuthoredColorVacancy:true,allowCountedSiblingRightBand:countedSiblingCurrent?.()===true});
   if(extended&&links.disjoint([extended]))area=extended;
  }
  const [l0,t0]=viewport.convertToViewportPoint(area[0],area[3]),[r0,b0]=viewport.convertToViewportPoint(area[2],area[1]),L=Math.floor(l0),T=Math.floor(t0),R=Math.ceil(r0),B=Math.ceil(b0),w=R-L,h=B-T;
  if(!ordinaryLocalCropAdmissible({area,pixelBounds:[L,T,R,B],pageSize:[before.width,before.height],shows:allShows,naturalOrdinary}))return hold("crop-geometry");
  const pixelRegions=regions=>regions.filter(q=>overlap(q,area)).map(q=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0])-L,Math.floor(a[1])-T,Math.ceil(b[0])-L,Math.ceil(b[1])-T];});
  const protectedPixels=pixelRegions(foreign),vectorPixels=pixelRegions(vectors),foreignTextPixels=pixelRegions([...(native??[]).filter(q=>q.kind!=='vector').map(q=>q.scope),...(trailingUrl?[trailingUrl.url.bounds]:[]),...(links.scopes??[])]);
  const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  const blocked=(x,y)=>protectedPixels.some(q=>contains(q,x,y)),retainedVector=(x,y)=>vectorPixels.some(q=>contains(q,x,y));
  const make=()=>{const c=createCanvas(w,h);if(!c||c===before||c===target.canvas||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const read=ctx=>ctx.getImageData(L,T,w,h),originalCtx=before.getContext('2d'),snapshot=read(originalCtx),attrs=originalCtx.getContextAttributes?.(),hashes=ordinaryScene?ordinarySelectedShowHashes(ordinaryScene,{page,list,OPS,groups}):reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!hashes)return null;
  const plane=async omit=>{
   if(partialShared)return null; // no whole-SHOW omission for shared boundary
   const c=make(),g=c.getContext('2d',{alpha:attrs?.alpha??true,colorSpace:attrs?.colorSpace??'srgb',willReadFrequently:true});let binding=null,alpha=null,valid=true,inlinePaths=null,seenInline=new Set();
   const filter=(i,actual)=>{if(!valid)return false;if(!binding){binding=(ordinaryScene?bindOrdinaryPreviewDisplayShows:bindRecoveredNativeDisplayShows)({sourceList:list,displayList:actual,ops:OPS,groups,hashes});alpha=binding&&(binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));if(inline?.length)inlinePaths=binding&&bindOrdinaryAuthoredUnderlineDisplay(inline,groups,binding,actual,OPS);}if(!binding?.sameList(actual)||!alpha||inline?.length&&!inlinePaths){valid=false;return false;}const pass=alpha.filter(i,actual);if(inlinePaths?.has(i)){seenInline.add(i);return false;}return pass;};
   try{await page.render({canvas:c,viewport,transform:[1,0,0,1,-L,-T],background:'white',...(omit?{operationsFilter:filter}:{})}).promise;}finally{alpha?.restore();}
   if(!current()||omit&&(!valid||!binding?.current()||!alpha?.complete()||inline?.length&&seenInline.size!==inlinePaths?.size))return null;return g.getImageData(0,0,w,h).data;
  };
  const supports=scopes.map(q=>{const [x,y]=viewport.convertToViewportPoint(q[0],q[3]),[X,Y]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.max(1,Math.floor(x)-L-1),Math.max(1,Math.floor(y)-T-1),Math.min(w-1,Math.ceil(X)-L+1),Math.min(h-1,Math.ceil(Y)-T+1)];});
  // If one-pixel quantization halos touch between adjacent lines, split only
  // the shared blank gap at its midpoint. Both original rows remain owned.
  for(let i=1;i<supports.length;i++)if(supports[i-1][3]>supports[i][1]){const y=Math.floor((supports[i-1][3]+supports[i][1])/2);supports[i-1][3]=supports[i][1]=y;}
  if(trailingUrl){const [edge]=viewport.convertToViewportPoint(urlPlan.prefixEnd,urlPlan.baseline);supports[0][2]=Math.min(supports[0][2],Math.ceil(edge)-L+1);if(supports[0][2]<=supports[0][0])return hold('crop-geometry');}
  const selectedShowPixels=pixelRegions(allShows.map(show=>show.bounds));
  const mixedInk=mixed&&authored.roles.some(r=>r.ink!==role.ink);
  const mixedSourceRoles=mixedInk?allShows.map((show,i)=>{const b=show.bounds,[x,y]=viewport.convertToViewportPoint(b[0],b[3]),[X,Y]=viewport.convertToViewportPoint(b[2],b[1]);return {box:[Math.max(1,Math.floor(x)-L-1),Math.max(1,Math.floor(y)-T-1),Math.min(w-1,Math.ceil(X)-L+1),Math.min(h-1,Math.ceil(Y)-T+1)],ink:authored.roles[i].ink.slice(1).match(/../g).map(v=>parseInt(v,16))};}):null;
  let urlSearchBox=null,urlBefore=null,readUrl=null;
  if(trailingUrl){
   const b=trailingUrl.url.bounds,[x,y]=viewport.convertToViewportPoint(b[0],b[3]),[X,Y]=viewport.convertToViewportPoint(b[2],b[1]);
   urlSearchBox=[Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];
   if(urlSearchBox[0]<0||urlSearchBox[1]<0||urlSearchBox[2]>before.width||urlSearchBox[3]>before.height||urlSearchBox[0]>=urlSearchBox[2]||urlSearchBox[1]>=urlSearchBox[3])return hold('crop-geometry');
   readUrl=ctx=>ctx.getImageData(urlSearchBox[0],urlSearchBox[1],urlSearchBox[2]-urlSearchBox[0],urlSearchBox[3]-urlSearchBox[1]).data;
   urlBefore=readUrl(originalCtx);if(!eq(urlBefore,readUrl(target)))return hold('mounted-source');
  }
  const host=read(target);let old,clean,merged;
  const sharedCrop=()=>ordinaryScene&&ordinarySharedCleanCrop(ordinaryCleanToken,{scene:ordinaryScene,page,list,viewport,L,T,R,B});
  let sharedClean=!inline?.length&&!trailingUrl&&sharedCrop(),sharedSupports=supports,sharedSelected=selectedShowPixels,sourceMarkVacant=null,sourceMarkProof=null,sharedFullTextMarkFree=null,renderSelectedFullShowOmission=null,selectedRetained=null;
  if(partialShared&&inline?.length&&!trailingUrl&&ordinaryScene){
   // Never omit an individual shared SHOW as a translated owner. This
   // bounded all-text-free original source plane is a backing witness only.
   // The one independently source-bound authored path may be omitted and
   // projected solely to its real delta plus the selected source slice.
   const localNoText=async (omitMark,preserveText=false,omitSelectedShows=false)=>{
    const c=make(),g=c.getContext('2d',{alpha:attrs?.alpha??true,colorSpace:attrs?.colorSpace??'srgb',willReadFrequently:true});
    return renderOrdinarySharedAuthoredMarkPlane({marks:inline,page,list,OPS,groups,hashes,canvas:c,context:g,viewport,box:{L,T,R,B},omitMark,preserveText,omitSelectedShows,current});
   };
   const markFree=await localNoText(true);
   if(!markFree||!current()||!eq(read(originalCtx).data,snapshot.data)||!eq(read(target).data,host.data))return hold('shared-mark-source-current');
   const hardPixels=pixelRegions([...raster,...(links.scopes??[]),...(trailingUrl?[trailingUrl.url.bounds]:[])]),hardBlocked=(x,y)=>hardPixels.some(q=>contains(q,x,y));
   const markEnvelopes=pixelRegions(inline.map(m=>m.sourceBox));
   const overlapsText=markEnvelopes.some(q=>foreignTextPixels.some(f=>overlap(q,f)));
   // Reuse the existing shared text-free frame; when actual source envelopes
   // overlap, the alternate omission retains every original text operation.
   // No extra full-page render or invented color/coordinate tolerance.
   const fullTextMarkFree=overlapsText?await localNoText(true,true):null;sharedFullTextMarkFree=fullTextMarkFree;if(fullTextMarkFree)renderSelectedFullShowOmission=()=>localNoText(true,true,true);
   if(!current()||!eq(read(originalCtx).data,snapshot.data)||!eq(read(target).data,host.data))return hold('shared-mark-source-current');
   let lastMarkRefusal='no-text-plane';const foreignTextBlocked=(x,y)=>foreignTextPixels.some(q=>contains(q,x,y)),prove=noText=>noText&&proveOrdinarySharedAuthoredMarkDelta({marks:inline,project:q=>pixelRegions([q])[0],mounted:snapshot.data,host:host.data,noText,markFree,width:w,height:h,supports,blocked,retainedVector,foreignTextBlocked,fullTextMarkFree,hardBlocked,current,onRefusal:r=>{lastMarkRefusal=r;}});
   let proof=prove(sharedCrop());
   if(!proof){const noText=await localNoText(false);if(!current()||!eq(read(originalCtx).data,snapshot.data)||!eq(read(target).data,host.data))return hold('shared-mark-source-current');proof=prove(noText);}
   if(!proof){ownerRefusal('mark-delta-'+lastMarkRefusal);return hold('shared-mark-source-delta');}
   sourceMarkProof=proof;sourceMarkVacant=readOrdinarySharedAuthoredMarkVacancy(proof,{mounted:snapshot.data,clean:markFree,host:host.data,width:w,height:h});
   sharedClean=markFree;sharedSupports=proof.supports;sharedSelected=[...selectedShowPixels,...proof.runs];note('shared-mark-source-current');
  }
  if(!partialShared&&!mixedInk&&sharedClean&&current()){
   // The strict merge rejects any delta outside the selected source supports
   // (including a neighbouring glyph). Shared clean never uses the weaker
   // fallback paths; those require a real independently selected local plane.
   merged=mergeMountedNativeMultilinePixels({mounted:snapshot.data,localOriginal:snapshot.data,clean:sharedClean,host:host.data,width:w,height:h,supports,ink:rgb,blocked,retainedVector});
   if(merged){old=snapshot.data;clean=sharedClean;note('shared-clean-current');}
  }
  if(!merged&&naturalOrdinary&&sharedClean&&current()){
   let projectionRefusal=null;const projectArgs={mounted:snapshot.data,clean:sharedClean,host:host.data,width:w,height:h,supports:sharedSupports,selectedShows:sharedSelected,foreign:[...foreignTextPixels,...protectedPixels],sharedSourceOwners:sharedShowSources,sourceMarkProof,onHold:(reason,cell)=>{projectionRefusal=reason;if(partialShared){note('shared-show-projection-'+reason+'-held');if(reason==='selected-delta'){const fullShows=pixelRegions(trace.out.filter(s=>ids.includes(s.i)).map(s=>s.bounds));for(const fact of ordinarySelectedDeltaObservation({cell,mounted:snapshot.data,clean:sharedClean,width:w,height:h,fullShows,fullTextMarkFree:sharedFullTextMarkFree}))note('shared-show-projection-'+fact);}if(reason==='foreign-current'&&typeof onForeignOwnerPending==='function'){const dependency=captureOrdinaryForeignOwnerDependency({doc:sourceDocument,section:sourceSection,ordinal:sourceOrdinal,sharedSources:sharedShowSources,native,raster,links:links.scopes??[],project:pixelRegions,cell,current});if(dependency)onForeignOwnerPending(dependency);}}}};
   let isolated=projectOrdinarySharedSelectedClean(projectArgs);
   if(!isolated&&['selected-delta','foreign-current'].includes(projectionRefusal)&&renderSelectedFullShowOmission&&current()){
    // One bounded exact source counterfactual only on a genuine selected
    // delta hold. The full SHOW omission is never a paintable backing.
    const selectedFullShowOmitted=await renderSelectedFullShowOmission();
    if(!selectedFullShowOmitted||!current()||!eq(read(originalCtx).data,snapshot.data)||!eq(read(target).data,host.data))return hold('shared-show-clean');
    isolated=projectOrdinarySharedSelectedClean({...projectArgs,selectedFullShowOmitted});
    if(isolated)note('shared-show-retained-text-current');
   }
   if(isolated){const actual=mergeCurrentOrdinarySelectedSource({mounted:snapshot.data,localOriginal:snapshot.data,clean:isolated,host:host.data,width:w,height:h,supports:sharedSupports,blocked:(x,y)=>blocked(x,y)&&!sourceMarkVacant?.(x,y),retainedVector,onHold:reason=>{if(partialShared)note('shared-show-host-'+reason+'-held');}});if(actual){merged=actual;old=snapshot.data;clean=isolated;selectedRetained=readOrdinarySharedRetainedCells(isolated);note('shared-selected-clean-current');}}
  }
  if(partialShared&&!merged){if(!sharedClean)note('shared-show-clean-token-held');return hold('shared-show-clean');}
  if(!merged){
   old=await plane(false);if(!old||!current())return hold('local-original');
   clean=await plane(true);if(!clean||!current()||!eq(read(originalCtx).data,snapshot.data))return hold('local-clean');
   const sourceDeltaSupports=inline?.length?extendOrdinaryAuthoredUnderlineDeltaSupports({supports,marks:inline,project:q=>pixelRegions([q])[0],mounted:snapshot.data,original:old,clean,host:host.data,width:w,height:h,blocked,retainedVector,current}):supports;
   if(!sourceDeltaSupports)return hold('inline-authored-source-support');
   if(naturalOrdinary&&current()){
    const foreignTextBlocked=(x,y)=>foreignTextPixels.some(q=>contains(q,x,y));
    const fringeInput={marks:inline,shows:allShows.map(show=>({index:show.i,box:pixelRegions([show.bounds])[0],ink:authored.roles.find(r=>r.index===show.i)?.ink})),mounted:snapshot.data,original:old,clean,host:host.data,width:w,height:h,blocked,retainedVector,foreignTextBlocked,current};
    const authoredShowFringe=inline?.length&&ordinaryRoleProof?.current()?captureOrdinaryAuthoredShowFringe(fringeInput):null;
    let omissionHold=null;
    const mergeInput={mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports:sourceDeltaSupports,blocked,retainedVector,authoredBacking:true,foreignTextBlocked,selectedInkAt:(x,y)=>selectedShowPixels.some(q=>contains(q,x,y)),onHold:(r,detail)=>{omissionHold=r;ownerRefusal('selected-omission-'+r);note('selected-omission-'+r+'-held');for(const fact of [detail?.support,detail?.category]){const stage=ordinaryPhysicalFirstRefusalStage(sourceOrdinal,fact);if(stage)try{onStage?.(stage);}catch{}}}};
    merged=mergeCurrentOrdinarySelectedSource({...mergeInput,authoredShowFringe});
    // A genuine selected authored SHOW can have visible glyph ink outside
    // the nominal PDF advance rectangle. On that actual failure only, read
    // the current already-recorded original operation bounds. Its actual
    // source/clean/host delta and foreign blockers still prove each pixel.
    if(!merged&&omissionHold==='local-outside'&&inline?.length&&ordinaryRoleProof?.current()&&current()){
     const recorded=readRecordedOrdinarySelectedShowRanges({page,canvas:before,viewport,sourceList:list,OPS,groups,hashes});
     const observed=reason=>{const stage=ordinaryPhysicalFirstRefusalStage(sourceOrdinal,reason);if(stage)try{onStage?.(stage);}catch{}};
     if(!recorded?.current())observed('recorded-unavailable');
     if(recorded?.current()){
      const measured=recorded.ranges.map(r=>{const q=r.box.map((v,i)=>v-(i%2?T:L)),s=allShows.find(s=>s.i===r.show),role=authored.roles.find(r=>r.index===s?.i);return s&&role&&overlap(q,pixelRegions([s.bounds])[0])?{box:q,ink:role.ink}:null;});
      if(measured.length===allShows.length&&measured.every(Boolean)){
       const measuredFringe=captureOrdinaryAuthoredShowFringe({...fringeInput,recordedSelection:{proof:recorded,origin:[L,T]},current:()=>current()&&recorded.current()});
       const candidate=measuredFringe&&mergeCurrentOrdinarySelectedSource({...mergeInput,authoredShowFringe:measuredFringe});
       if(candidate&&recorded.verifyOriginal()&&current()){merged=candidate;note('selected-omission-recorded-show-current');}else observed(!measuredFringe?'recorded-fringe-held':!candidate?'recorded-candidate-held':'recorded-original-held');
      }else observed('recorded-range-held');
     }
    }
    if(merged)note('selected-omission-source-current');
   }
   if(!merged)merged=mixedInk?mergeOrdinaryMixedLocalSkuBacking({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports,roles:mixedSourceRoles,blocked}):mergeMountedNativeMultilinePixels({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports,ink:rgb,blocked,retainedVector});
  }
  // When actual glyph anti-alias touches a retained underline, use the
  // existing exact selected-SHOW local backing reconciler (not white
  // restoration). A different crop raster kernel needs the real mounted
  // original recording with the exact selected SHOW binding, never a
  // caller-chosen tolerance. Only the independently measured source delta
  // is applied to the host; unrelated prior owners remain byte-identical.
  if(!mixedInk&&!merged&&scopes.length===1&&vectorPixels.length){
   let recordedCurrent=()=>false,recordedEnvelope=[];
   if(!eq(old,snapshot.data)){
    const recorded=readAdaptiveRecordedOriginalFrame({page,canvas:before,viewport});
    const bound=recorded&&bindRecoveredNativeDisplayShows({sourceList:list,displayList:recorded.proof.display,ops:OPS,groups,hashes});
    if(recorded?.proof.current()&&bound?.current()){
     const rec=recorded.proof.record;
     for(const id of bound.groups[0]){
      const q=[Math.floor(rec.minX(id)*before.width)-L,Math.floor(rec.minY(id)*before.height)-T,Math.ceil(rec.maxX(id)*before.width)-L,Math.ceil(rec.maxY(id)*before.height)-T];
      if(rec.isEmpty(id)||!q.every(Number.isFinite)||q[2]<=q[0]||q[3]<=q[1]||!overlap(q,supports[0])){recordedEnvelope=[];break;}
      recordedEnvelope.push(q);
     }
     if(recordedEnvelope.length===bound.groups[0].length)recordedCurrent=()=>recorded.proof.current()&&bound.current();
    }
   }
   const allowMismatch=recordedCurrent();
   const sourceAllowed=(x,y)=>contains(supports[0],x,y)&&!blocked(x,y)&&(white(clean,(y*w+x)*4)||retainedVector(x,y))&&(!allowMismatch||recordedEnvelope.some(q=>contains(q,x,y)));
   if(eq(old,snapshot.data)||allowMismatch){
    merged=reconcileRetainedVectorLocalHost({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,palette:[role.ink],allowMismatch,sourceAllowed,extraAllowed:sourceAllowed});
    if(allowMismatch&&!recordedCurrent())return hold('recorded-source-current');
    if(merged?.priorPixels)note('source-neighbor-preserved');
   }
  }
  // For a nominal foreign envelope crossing the exact selected SHOW,
  // restore independently measured original backing, including an actual
  // neighboring glyph edge. This is removal only: new target ink remains
  // forbidden anywhere in the foreign protected boxes below. No drift
  // tolerance and no changes to any non-selected original pixel.
  if(!trailingUrl&&!mixedInk&&!merged&&overlappingBacking){
   merged=mergeExactNativeMultilineBacking({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports,palette:[role.ink]});
   if(merged)note('selected-source-backing-current');
  }
  if(inline?.length){
   if(!merged||!old||!clean)return hold('inline-authored-clean');
   const markClean=verifyOrdinaryAuthoredUnderlineClean({marks:inline,shows:allShows.map(show=>({index:show.i,box:pixelRegions([show.bounds])[0],ink:authored.roles.find(r=>r.index===show.i)?.ink})),project:q=>pixelRegions([q])[0],mounted:snapshot.data,original:old,clean,host:host.data,merged:merged.pixels,width:w,height:h,blocked:(x,y)=>blocked(x,y)&&!sourceMarkVacant?.(x,y),current});
   if(markClean!=='current')return hold('inline-authored-'+markClean);
  }
  if(!merged||!merged.changed)return hold('mounted-source');
  note(eq(old,snapshot.data)?'source-exact':'mounted-source-current');
  let size=0,lines=null,glyphs=null,mixedTarget=null,separateLabelTargets=null;
  if(naturalOrdinary){
   // Native text/links remain hard obstacles. A genuine selected authored
   // label may overlay its own original photograph, not any neighboring art.
   const targetBlocked=(x,y)=>selectedRetained?.(x,y)||foreignTextPixels.some(q=>contains(q,x,y))||blocked(x,y)&&!supports.some(q=>contains(q,x,y));
   const itemGroup=nativeCountedItemGroup(orig,boxes),itemBreaks=itemGroup?readNativeCountedItemBoundaries({source:orig,target:translated,boxes}):null;
   if(itemGroup&&!itemBreaks?.current())return hold('target-fit');
   const separateFigure=isCurrentFo13SeparateFigureLabelOwner({edition,page:page.pageNumber,ordinal:sourceOrdinal,source:orig});
   const separate=separateFigure&&prepareCurrentFo13SeparateFigureLabels({doc:sourceDocument,section:sourceSection,ordinal:sourceOrdinal,source:orig,target:translated,unit,membership,approved:readAcceptedPageAssociation({edition,page:page.pageNumber,kind:'body',source:orig})});
   if(separateFigure&&(!separate?.current()||mixed?.spans?.length||inline?.length))return hold('separate-figure-label-source');
   const fitArgs={target:markerStyle?trademarkMarker.visualTarget:translated,requiredLineStarts:itemBreaks?.breaks??[],supports,width:w,height:h,sourceOriginal:snapshot.data,clean,clearedHost:merged.pixels,baseStyle:mixed?.baseStyle??{ink:role.ink,bold:role.bold,italic:role.italic},styles:markerStyle?trademarkMarkerTargetStyles(mixed?.spans??[],trademarkMarker,markerStyle):inline?.length?ordinaryUnderlineTargetStyles(mixed?.baseStyle??{ink:role.ink,bold:role.bold,italic:role.italic},mixed?.spans??[],inline,translated):mixed?.spans??[],nominalSize:Math.min(...boxes.map(b=>b.h))*viewport.scale,blocked:targetBlocked,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,current,onHold:r=>note('target-fit-'+r+'-held'),createCanvas:(W,H)=>{if(W!==w||H!==h)throw Error('target canvas');return make();},fontFamily:'"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'};
   const bands=separate&&separateNativeSourceWritingBands(supports,w,h);
   if(separate&&!bands)return hold('separate-figure-label-target');
   const labelBlocked=(x,y)=>{if(targetBlocked(x,y))return true;if(supports.some(q=>contains(q,x,y)))return false;const k=(y*w+x)*4;return !white(snapshot.data,k)||!white(clean,k)||!white(merged.pixels,k);};
   const labelSupports=separate?supports.map((q,i)=>[q[0],Math.max(q[1],bands[i][1]),q[2],Math.min(q[3],bands[i][3])]):null;
   const natural=separate?reflowOrdinaryDistinctSourceRows({...fitArgs,supports:labelSupports,writingBands:bands,blocked:labelBlocked,target:separate.targets.join(''),segments:separate.targets.map((target,i)=>({target,rows:[i],nominalSize:boxes[i].h*viewport.scale})),styles:[],requiredLineStarts:[],current:()=>current()&&separate.current()}):reflowOrdinaryLocalTarget(fitArgs);
   if(!natural||separate&&(natural.lines.length!==separate.targets.length||natural.lines.some((text,i)=>text!==separate.targets[i])||natural.segmentBoxes?.length!==separate.targets.length))return hold(separate?'separate-figure-label-target':'target-fit');
   if(separate){separateLabelTargets=Object.freeze(separate.targets.map((text,i)=>Object.freeze({text,box:Object.freeze(natural.segmentBoxes[i].map((v,k)=>v+(k%2?T:L)))})));note('separate-figure-label-target-current');}
   if(markerStyle&&natural.lines.join('')!==trademarkMarker.visualTarget)return hold('trademark-marker-target');
   if(markerStyle&&!natural.lines.some(line=>line.includes('*')&&/[®™]\*/u.test(line)))return hold('trademark-marker-target');
   mixedTarget=natural;lines=natural.lines;glyphs=true;note('natural-target-current');
  }else{
  const c=make(),g=c.getContext('2d');const font=(size,bold=role.bold)=>(role.italic?'italic ':'')+(bold?'bold ':'')+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const fits=pixels=>{let count=0;for(let k=0;k<pixels.length;k+=4){if(!pixels[k+3])continue;const x=(k/4)%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||blocked(x,y)||!white(clean,k)||!white(merged.pixels,k))return false;count++;}return count>0;};
  // Maintain one coherent font size, then tune to actual available room.
  // No source-relative floor; exact measured ink/foreign protection below.
  const nominal=Math.min(...boxes.map(b=>b.h))*viewport.scale;
  for(const chosen of geometryFontSizeAttempts(nominal,[.95,.9,.85,.8].map(q=>nominal*q))){
   size=chosen;g.font=font(size);lines=fitNativeLocalLines(translated,boxes.map(b=>b.w*viewport.scale-2),(x,start)=>{if(!mixed)return g.measureText(x).width;const end=start+x.length,edges=[...new Set([start,end,...mixed.spans.flatMap(s=>[s.start,s.end]).filter(n=>n>start&&n<end)])].sort((a,b)=>a-b);let width=0;for(let j=1;j<edges.length;j++){const a=edges[j-1],b=edges[j],style=mixed.spans.find(s=>s.start<=a&&s.end>=b);g.font=font(size,style?.bold??false);width+=g.measureText(translated.slice(a,b)).width;}return width;});if(!lines)continue;
   for(const dy of vectorPixels.length||overlappingBacking?[0,-1,-2,1,2]:[0]){
    g.clearRect(0,0,w,h);g.font=font(size);g.fillStyle=role.ink;g.textAlign='left';g.textBaseline='alphabetic';
    let at=0,targetRoles=[];
    for(const [i,line] of lines.entries()){const [x,y]=viewport.convertToViewportPoint(boxes[i].x,boxes[i].y);if(!mixed)g.fillText(line,x-L,y-T+dy);else{
      const end=at+line.length,edges=[...new Set([at,end,...mixed.spans.flatMap(s=>[s.start,s.end]).filter(n=>n>at&&n<end)])].sort((a,b)=>a-b);let advance=0;
      for(let j=1;j<edges.length;j++){const a=edges[j-1],b=edges[j],text=translated.slice(a,b),style=mixed.spans.find(s=>s.start<=a&&s.end>=b),ink=style?.ink??role.ink;g.font=font(size,style?.bold??false);const m=g.measureText(text),tx=x-L+advance,ty=y-T+dy;g.fillStyle=ink;g.fillText(text,tx,ty);advance+=m.width;
       if(text.trim())targetRoles.push({box:[Math.floor(tx-m.actualBoundingBoxLeft)-1,Math.floor(ty-m.actualBoundingBoxAscent)-1,Math.ceil(tx+m.actualBoundingBoxRight)+1,Math.ceil(ty+m.actualBoundingBoxDescent)+1],ink:ink.slice(1).match(/../g).map(v=>parseInt(v,16))});
      }
    }at+=line.length;}
    const trial=g.getImageData(0,0,w,h).data;if(mixed){const candidate=composeOrdinaryLocalSkuGlyphs({glyphs:trial,clean,merged:merged.pixels,width:w,height:h,roles:targetRoles,blocked});if(candidate?.count>0){mixedTarget=candidate;glyphs=trial;break;}}else if(fits(trial)){glyphs=trial;break;}
   }
   if(glyphs)break;
  }
  }
  if(!glyphs||!lines)return hold('target-fit');if(!current())return hold('target-current');
  const rendered=mixedTarget?.pixels??merged.pixels.slice();let ink=mixedTarget?.count??0,[x0,y0,x1,y1]=mixedTarget?.box??[w,h,0,0];
  for(let k=0;!mixedTarget&&k<rendered.length;k+=4){const a=glyphs[k+3];if(!a)continue;const x=(k/4)%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||blocked(x,y)||rgb.some((v,i)=>glyphs[k+i]!==v)||!white(clean,k)||!white(merged.pixels,k))return hold('target-backing');for(let i=0;i<3;i++)rendered[k+i]=Math.round((rgb[i]*a+255*(255-a))/255);ink++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
  if(!ink||!current()||!eq(read(target).data,host.data))return hold('host-current');
  const imageData=target.createImageData(w,h);imageData.data.set(rendered);
  const boxesOut=separateLabelTargets?[[L+merged.box[0],T+merged.box[1],L+merged.box[2],T+merged.box[3]],...separateLabelTargets.map(q=>q.box)]:[merged.box,[x0,y0,x1,y1]].map(q=>[L+q[0],T+q[1],L+q[2],T+q[3]]),bounds=boxesOut.map(q=>{const [x,y]=viewport.convertToPdfPoint(q[0],q[3]),[X,Y]=viewport.convertToPdfPoint(q[2],q[1]);return [x,y,X,Y];});
  if(trailingUrl){
   if(!eq(urlBefore,readUrl(target)))return hold('host-current');
   // The candidate's local crop may touch the protected URL edge. It
   // must be byte-identical to the existing host wherever that happens.
   for(let y=Math.max(T,urlSearchBox[1]);y<Math.min(B,urlSearchBox[3]);y++)for(let x=Math.max(L,urlSearchBox[0]);x<Math.min(R,urlSearchBox[2]);x++){
    const k=((y-T)*w+x-L)*4;if(!eq(rendered.subarray(k,k+4),host.data.subarray(k,k+4)))return hold('host-protection');
   }
  }
  note('prepared');return {imageData,x:L,y:T,boxes:boxesOut,bounds,current,sourceLines:boxes.length,targetLines:lines.length,...(separateLabelTargets?{separateLabelTargets}:{}),...(urlSearchBox?{retainedLiteralSearchBox:urlSearchBox}: {})};
 }catch(error){if(requireOrdinaryAuthoredInline||ordinaryVisual===true){const stage=ordinaryAuthoredOwnerExceptionStage(sourceOrdinal,ordinaryLocalExceptionKind(error),lastCheckpoint);if(stage)try{onStage?.(stage);}catch{}}return hold('exception');}finally{for(const c of made)c.width=c.height=0;}
}


// An independently prepared local owner may follow a sealed strict native
// page only if its *actual full-frame delta* is also accepted by the same
// existing protected-owner ledger. No raster/source mask is changed. On
// refusal restore the prior exact host; the caller must reseal before mount.
export function commitProtectedLocalMultilinePreview({prepared,host,ledger,current,verify}={}){
 let backup,changed=false;
 try{
  if(!prepared?.imageData||typeof prepared.current!=='function'||typeof ledger?.accept!=='function'||typeof current!=='function'||typeof verify!=='function'||current()!==true||prepared.current()!==true||verify()!==true)return false;
  const {width,height}=host.canvas,{x,y,boxes,imageData}=prepared;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!Number.isSafeInteger(width*height*4)||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<0||y<0||imageData.width<1||imageData.height<1||x+imageData.width>width||y+imageData.height>height||!Array.isArray(boxes)||!boxes.length)return false;
  backup=host.getImageData(0,0,width,height);
  if(current()!==true||prepared.current()!==true||verify()!==true)return false;
  changed=true;host.putImageData(imageData,x,y);
  if(current()!==true||!verify()||!ledger.accept(backup.data,host.getImageData(0,0,width,height).data,boxes))return false;
  changed=false;return true;
 }catch{return false;}finally{if(changed&&backup)try{host.putImageData(backup,0,0);}catch{/* final strict ledger seal will refuse the frame */}}
}

// Last-resort ordinary visual draft in an already inspected plain-white
// paragraph. All source ownership comes from the original document; the
// whole-page all-text-free plane is useful only after every foreign source
// scope is independently excluded. No native PDF replacement or Save proof.
const whiteRect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const rectUnion=a=>[Math.min(...a.map(q=>q[0])),Math.min(...a.map(q=>q[1])),Math.max(...a.map(q=>q[2])),Math.max(...a.map(q=>q[3]))];
const clipProject=(q,v)=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>v.convertToViewportPoint(...p));return [Math.floor(Math.min(...a.map(p=>p[0]))),Math.floor(Math.min(...a.map(p=>p[1]))),Math.ceil(Math.max(...a.map(p=>p[0]))),Math.ceil(Math.max(...a.map(p=>p[1])))];};
const whiteContains=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
// Typed ordinary source pixels come from the actual selected renderer
// SHOW/mark and independent exact local omission. Avoid inferring an
// ideal alpha or allowing arbitrary foreground: the closed blue role
// must preserve blue channel ordering even in antialiased edge pixels.
const ordinaryBlueInk=ink=>{const rgb=typeof ink==='string'&&ink.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/u)?.slice(1).map(v=>parseInt(v,16));return !!rgb&&rgb[2]>rgb[0]+48&&rgb[2]>rgb[1]+20;};
const ordinaryBluePixel=(p,k)=>p[k+3]===255&&p[k]<=p[k+1]&&p[k+1]<=p[k+2];
export function matchesOrdinaryTypedOpaqueColor(pixel,ink){
 const rgb=typeof ink==='string'&&ink.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/u)?.slice(1).map(v=>parseInt(v,16));return !!rgb&&pixel.length===4&&pixel[3]===255&&rgb.every((v,i)=>v===pixel[i]);
}
const ordinaryNumericFigureSource=s=>/^Fig\s+\d+(?:\s*(?:,|&|and)\s*\d+)*:/iu.test(s);
const typedFigureSource=s=>/^Fig\s+\d+[a-z]?(?:\s*(?:,|&|and)\s*\d+[a-z]?)*:/iu.test(s);
function actualTypedUnderlineMarks(list,OPS,roles,shows){
 const marks=pdfVectorMarks(list,OPS),out=[];
 for(const r of roles){
  if(!r.text.trim())continue;
  const q=shows.find(x=>x.i===r.index),h=(q.bounds[3]-q.bounds[1])/1.1,base=q.bounds[1]+.22*h;
  const m=marks.filter(m=>m.ink===r.ink&&m.pathIndex>r.index&&m.pathIndex-r.index<=3&&list.fnArray[m.pathIndex]===OPS.constructPath&&list.argsArray[m.pathIndex]?.[0]===OPS.fill&&list.fnArray.slice(r.index+1,m.pathIndex).every(x=>x===OPS.endText||x===OPS.endMarkedContent)&&list.fnArray[m.pathIndex-1]===OPS.endText&&Math.abs(m.box[0]-q.bounds[0])<=.08&&Math.abs(m.box[2]-q.bounds[2])<=.08&&m.box[3]>m.box[1]&&m.box[3]-m.box[1]<=h*.14&&m.box[1]>=base-h*.31&&m.box[3]<=base-h*.06);
  if(m.length>1)return null;if(m.length===1)out.push({show:r.index,ink:r.ink,pathIndex:m[0].pathIndex,box:m[0].box,offset:(base-m[0].box[3])/h,thickness:(m[0].box[3]-m[0].box[1])/h});
 }
 return out;
}
export function readOrdinaryTypedFigureStyles({source,target,roles,marks}={}){
 if(!typedFigureSource(source)||typeof target!=='string'||!Array.isArray(roles)||!Array.isArray(marks)||roles.some(r=>r.italic)||!printedNumericInvariant(source,target).exact)return null;
 const f=source.match(/^(Fig\s+\d+[a-z]?(?:\s*(?:,|&|and)\s*\d+[a-z]?)*):/iu),t=target.match(/^(圖\s*\d+[a-z]?(?:[、，,\s]+\d+[a-z]?)*)[：:]/iu);if(!f||!t||JSON.stringify(f[1].match(/\d+[a-z]?/gi))!==JSON.stringify(t[1].match(/\d+[a-z]?/gi)))return null;
 const meaningful=roles.filter(r=>r.text.trim()),bold=meaningful.filter(r=>r.bold),blue=meaningful.filter(r=>r.ink!=='#000000');
 if(bold.length<1||bold.length>2||bold[0].ink!=='#000000'||bold[0].text.trim()!==f[1]||bold.length===2&&(bold[1].ink!=='#000000'||bold[1].text.trim()!==':'||marks.some(m=>m.show===bold[1].index))||blue.some(r=>r.bold||!ordinaryBlueInk(r.ink)||!/^[-A-Z0-9]+$/u.test(r.text)))return null;
 // A suffixed before/after figure sometimes has the colon in the
 // ordinary body SHOW and separately underlines the comparison word.
 // Preserve that precise source role, never classify an arbitrary rule
 // merely from a suffix. The current typed owner still independently
 // authenticates exact mark paths, ink, source cleanup and target pixels.
 if(!blue.length&&/\d+[a-z]/iu.test(f[1])&&marks.length===2&&bold.length===1&&meaningful[0]===bold[0]&&/^\s*:/u.test(meaningful[1]?.text??'')){
  const norm=x=>x.replace(/\s/gu,''),goodMark=m=>m.ink==='#000000'&&Number.isFinite(m.offset)&&m.offset>=.06&&m.offset<=.31&&Number.isFinite(m.thickness)&&m.thickness>0&&m.thickness<=.14;
  const heading=marks.find(m=>m.show===bold[0].index),word=meaningful.find(r=>!r.bold&&/^(before|after)$/iu.test(r.text.trim())),mark=word&&marks.find(m=>m.show===word.index),which=word?.text.trim().toLowerCase();
  if(!heading||!mark||!marks.every(goodMark)||norm(roles.map(r=>r.text).join(''))!==norm(source)||!new RegExp('\\b'+which+'\\s+scrub\\b','iu').test(source))return null;
  const comparison=which==='before'?'前':'後',hits=[...target.matchAll(new RegExp('(?:擦洗|刷洗)('+comparison+')','gu'))];
  if(hits.length!==1||hits[0].index<t[0].length)return null;
  const end=hits[0].index+hits[0][0].length;
  return [{start:0,end:t[1].length,bold:true,ink:'#000000',underlineOffset:heading.offset,underlineThickness:heading.thickness},{start:end-1,end,bold:false,ink:'#000000',underlineOffset:mark.offset,underlineThickness:mark.thickness}];
 }
 // A monochrome figure caption may have only the genuine black underlined
 // figure identifier and a separate bold colon, with no printed blue SKU.
 // Do not borrow the multi-color route's blue-mark requirement or flatten
 // the independently observed black heading/underline into body styling.
 if(!blue.length){
  const mark=marks[0],norm=x=>x.replace(/\s/gu,'');
  if(bold.length!==2||meaningful[0]!==bold[0]||meaningful[1]!==bold[1]||meaningful.slice(2).some(r=>r.bold||r.ink!=='#000000')||
     norm(roles.map(r=>r.text).join(''))!==norm(source)||marks.length!==1||mark.show!==bold[0].index||mark.ink!=='#000000'||!Number.isFinite(mark.offset)||mark.offset<.06||mark.offset>.31||!Number.isFinite(mark.thickness)||mark.thickness<=0||mark.thickness>.14)return null;
  return [{start:0,end:t[1].length,bold:true,ink:'#000000',underlineOffset:mark.offset,underlineThickness:mark.thickness},{start:t[1].length,end:t[1].length+1,bold:true,ink:'#000000'}];
 }
 const sku=blue.map(r=>r.text).join('');if(!/^[A-Z][A-Z0-9-]{2,29}\d[A-Z0-9-]*$/u.test(sku)||source.indexOf(sku)<0||source.indexOf(sku)!==source.lastIndexOf(sku)||target.indexOf(sku)<0||target.indexOf(sku)!==target.lastIndexOf(sku)||marks.length!==1+blue.length)return null;
 const style=(r,start,end)=>{const m=marks.find(x=>x.show===r.index&&x.ink===r.ink);return m?{start,end,bold:r.bold,ink:r.ink,underlineOffset:m.offset,underlineThickness:m.thickness}:null;};
 const spans=[style(bold[0],0,t[1].length)];if(bold.length===2)spans.push({start:t[1].length,end:t[1].length+1,bold:true,ink:'#000000'});let offset=target.indexOf(sku);for(const r of blue){spans.push(style(r,offset,offset+r.text.length));offset+=r.text.length;}
 if(spans.some(x=>!x)||spans.some((x,i)=>i&&x.start<spans[i-1].end)||meaningful.some(r=>r!==bold[0]&&!blue.includes(r)&&marks.some(m=>m.show===r.index)))return null;return spans;
}
export function verifyOrdinaryWhiteParagraphPixels({original,host,clean,width:w,height:h,sourceLines,target,targetLines,protectedBoxes=[],sourceColors=[],targetColors=[],onHeld=()=>{}}={}){
 const fail=reason=>{try{onHeld(reason);}catch{}return null;};
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||![original,host,clean,target].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!eq(original,host)||!Array.isArray(sourceLines)||!Array.isArray(targetLines)||!sourceLines.length||!targetLines.length||[...sourceLines,...targetLines,...protectedBoxes].some(q=>!whiteRect(q)))return fail('shape');
 const sourceCounts=sourceLines.map(()=>0),targetCounts=targetLines.map(()=>0);let sourceInk=0,targetInk=0,targetStrong=0;
 for(let k=0;k<original.length;k+=4){
  const x=(k/4)%w,y=Math.floor(k/(4*w));if(!white(clean,k))return fail('backing');
  if(!white(original,k)){
   const allowed=sourceColors.filter(c=>whiteContains(c.box,x,y));if(original[k+3]!==255||((original[k]!==original[k+1]||original[k]!==original[k+2])&&!allowed.some(c=>ordinaryBlueInk(c.ink)&&ordinaryBluePixel(original,k)))||protectedBoxes.some(q=>whiteContains(q,x,y)))return fail('color-or-protected');
   const a=sourceLines.flatMap((q,i)=>whiteContains(q,x,y)?[i]:[]);if(a.length!==1)return fail('source-scope');sourceCounts[a[0]]++;sourceInk++;
  }
  if(!white(target,k)){
   const allowed=targetColors.filter(c=>whiteContains(c.box,x,y));if(target[k+3]!==255||((target[k]!==target[k+1]||target[k]!==target[k+2])&&!allowed.some(c=>ordinaryBlueInk(c.ink)&&ordinaryBluePixel(target,k)))||protectedBoxes.some(q=>whiteContains(q,x,y)))return fail('color-or-protected');
   const a=targetLines.flatMap((q,i)=>whiteContains(q,x,y)?[i]:[]);if(a.length!==1)return fail('target-scope');targetCounts[a[0]]++;targetInk++;if(target[k]<128)targetStrong++;
  }
 }
 return sourceCounts.every(n=>n>0)&&targetCounts.every(n=>n>0)&&targetInk>0?{sourceInk,targetInk,targetStrong}:fail('counts');
}
// Ordinary natural text crops may enclose untouched coloured/vector
// backdrop outside the selected row. Restore only the actual source ink
// delta from the same-page text-free plane and add one actual black glyph
// alpha layer to its measured white target geometry. Every other original
// pixel remains byte exact; strict/native/typed routes never consume this.
export function composeOrdinaryNaturalOwner({original,host,clean,alpha,width:w,height:h,sourceBox,targetBoxes,background=[255,255,255,255],ink=[0,0,0],targetInkRoles=null,targetRoleLayers=null,onHold}={}){
 const fail=reason=>{try{onHold?.(reason);}catch{}return null;};
 try{
  if(!Array.isArray(background)||background.length!==4||background[3]!==255||!Array.isArray(ink)||ink.length!==3||[...background,...ink].some(v=>!Number.isInteger(v)||v<0||v>255))return fail('palette');
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||![original,host,clean,alpha].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!whiteRect(sourceBox)||!Array.isArray(targetBoxes)||!targetBoxes.length||targetBoxes.some(q=>!whiteRect(q)))return fail('input');
  if(targetRoleLayers!==null&&(!Array.isArray(targetRoleLayers)||!targetRoleLayers.length||targetRoleLayers.some(r=>!Array.isArray(r.ink)||r.ink.length!==3||r.ink.some(v=>!Number.isInteger(v)||v<0||v>255)||!(r.alpha instanceof Uint8ClampedArray)||r.alpha.length!==w*h*4)))return fail('target-role-layers');
  const out=host.slice(),lineCounts=targetBoxes.map(()=>0),isBackground=(pixels,k)=>background.every((v,i)=>pixels[k+i]===v);let sourceInk=0,strong=0,targetInk=0;
  for(let k=0;k<original.length;k+=4){const x=k/4%w,y=Math.floor(k/(4*w)),owned=whiteContains(sourceBox,x,y),sourceDelta=original[k]!==clean[k]||original[k+1]!==clean[k+1]||original[k+2]!==clean[k+2]||original[k+3]!==clean[k+3];
   if(owned&&sourceDelta){if(original[k+3]!==255||clean[k+3]!==255)return fail('source-opacity');if(!eq(original.subarray(k,k+4),host.subarray(k,k+4)))return fail('source-host-current');out.set(clean.subarray(k,k+4),k);sourceInk++;}
   if(alpha[k+3]){const lines=targetBoxes.flatMap((q,i)=>whiteContains(q,x,y)?[i]:[]);if(lines.length!==1)return fail('target-line');if(!isBackground(clean,k)||!isBackground(out,k))return fail('target-backing');if(!owned&&!isBackground(original,k))return fail('target-foreign');
    let composed;
    if(targetRoleLayers){const active=targetRoleLayers.filter(r=>r.alpha[k+3]);if(!active.length||active.some(r=>targetInkRoles&&!targetInkRoles.some(v=>whiteContains(v.box,x,y)&&v.ink.every((n,i)=>n===r.ink[i]))))return fail('target-ink-role');composed=background.slice(0,3);for(const r of active){const a=r.alpha[k+3]/255;composed=composed.map((v,i)=>Math.round(r.ink[i]*a+v*(1-a)));}}
    else{const candidates=targetInkRoles?targetInkRoles.filter(r=>whiteContains(r.box,x,y)).map(r=>r.ink):[ink];const chosen=candidates.length&&candidates.every(r=>r.every((v,i)=>v===candidates[0][i]))?candidates[0]:candidates.find(r=>r.every((v,i)=>v===alpha[k+i]));if(!chosen||alpha[k+3]===255&&chosen.some((v,i)=>v!==alpha[k+i]))return fail('target-ink-role');const coverage=alpha[k+3]/255;composed=chosen.map((v,i)=>Math.round(v*coverage+clean[k+i]*(1-coverage)));}
    if(composed.some((v,i)=>v!==clean[k+i])){out.set([...composed,255],k);lineCounts[lines[0]]++;targetInk++;if(alpha[k+3]>=128&&composed.some((v,i)=>Math.abs(v-clean[k+i])>=24))strong++;}}
  }
  return sourceInk>0&&targetInk>0&&lineCounts.every(n=>n>0)?{pixels:out,sourceInk,targetInk,strong}:fail(!sourceInk?'source-ink':!targetInk?'target-ink':'target-coverage');
 }catch{return null;}
}
// Exact ordinary owner delta, independent of untouched rectangle margins.
// The initial transaction still verifies the entire original/host crop.
// Only later independently committed owners may change its untouched cells.
export function captureOrdinaryNaturalDelta(before,after,targetAlpha=null){
 if(!(before instanceof Uint8ClampedArray)||!(after instanceof Uint8ClampedArray)||before.length!==after.length||before.length%4||targetAlpha!==null&&(!(targetAlpha instanceof Uint8ClampedArray)||targetAlpha.length!==after.length))return null;
 const cells=[];for(let i=0;i<before.length;i+=4)if(targetAlpha?.[i+3]||before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]||before[i+3]!==after[i+3])cells.push([i,after[i],after[i+1],after[i+2],after[i+3]]);
 if(!cells.length)return null;
 let valid=true;return Object.freeze({current:p=>{try{return valid=valid&&p instanceof Uint8ClampedArray&&p.length===after.length&&cells.every(([i,r,g,b,a])=>p[i]===r&&p[i+1]===g&&p[i+2]===b&&p[i+3]===a);}catch{return valid=false;}}});
}
// Actual source run-in heading only: a wholly bold first source role
// ending before its printed dash maps to the current target's first colon.
export function readOrdinaryRunInBoldPrefix(source,target,firstBold){
 if(typeof source!=='string'||typeof target!=='string'||typeof firstBold!=='string')return null;
 const heading=source.match(/^([A-Za-z][A-Za-z0-9 /()-]{2,78})\s+[–—-]\s+\S/u),translated=target.match(/^([^：:，。；]{2,60})[：:]/u);
 return heading&&translated&&firstBold===heading[1].trim()&&/\p{Script=Han}/u.test(translated[1])?translated[1]:null;
}
const adjacentWhiteRows=(a,b)=>{
 const aa=a?.unit?.boxes,bb=b?.unit?.boxes,x=aa?.at(-1),y=bb?.[0];
 return !!x&&!!y&&b.ordinal===a.ordinal+1&&/^Step\s+\d+:/iu.test(a.source)&&!/[.!?;:]\s*$/u.test(a.source)&&!/^Step\s+\d+:/iu.test(b.source)&&x.y>y.y&&x.y-y.y<=Math.max(x.h,y.h)*1.7&&x.y-y.y>=Math.min(x.h,y.h)*.75&&y.x>=x.x&&y.x-x.x<=x.h*6;
};
export function ordinaryWhiteParagraphCandidates(readings){
 const grouped=[];for(let i=0;i<readings.length;i++){const a=readings[i],b=readings[i+1];if(adjacentWhiteRows(a,b)){grouped.push([a,b]);i++;}else grouped.push([a]);}return grouped;
}
const ordinaryVisualSceneGeometry=new WeakMap(),ordinaryWhiteSceneVacancy=new WeakMap();
// Actual viewport/crop, SHOW and target geometry bound the work in both
// modes. A current source scene must be live; no positive source point
// size is prohibited merely because of an old font range.
export function ordinaryLocalSourceLineHeightAllowed(box,ordinaryScene){
 return Number.isFinite(box?.h)&&box.h>0&&(!ordinaryScene||ordinaryScene.current()===true);
}

// The ordinary paragraph transaction already owns the real text-free
// backdrop and exact source/host protection. Keep the inexpensive ordinary
// route for uniform white pages; an independently measured colored field
// can have staggered or narrow writing bands, so search those actual cells
// rather than shrinking a fixed longest line around the original baseline.
export function planOrdinaryBackedParagraph(options,background){
 const authoredColoredField=Array.isArray(background)&&background.length===4&&background[3]===255&&background.slice(0,3).some(v=>v!==255);
 return planAdaptivePdfParagraph({...options,ordinaryActualInkVacancy:authoredColoredField});
}
export async function prepareOrdinaryWhiteParagraphPreview({readings,doc,section,sourceSession,page,edition,list,OPS,before,host,viewport,cleanProof,protectedBoxes,createCanvas,current,onStage,ordinarySingleDraw=false}={}){
 const made=[],note=p=>{try{onStage?.('white-paragraph-'+p);}catch{}},hold=p=>{note(p+'-held');return null;};
 try{
  if(!Array.isArray(readings)||!readings.length||readings.length>2||readings.length===2&&!adjacentWhiteRows(...readings)||!doc||doc.fileDigest!==edition||doc.sections?.[section?.p-1]!==section||!sourceSession||page?.pageNumber!==section.p||!cleanProof?.clean?.canvas||!cleanProof?.pv||!before||!host||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||viewport.rotation!==0||!Number.isFinite(viewport.scale)||viewport.scale<=0||!Array.isArray(protectedBoxes)||!protectedBoxes.every(whiteRect)||typeof createCanvas!=='function'||typeof current!=='function')return hold('input');
  if(readings.some(r=>isCurrentFo13SeparateFigureLabelOwner({edition,page:section.p,ordinal:r.ordinal,source:r.source})))return hold('separate-figure-label-local-owner');
  const source=readAdaptivePreviewSessionSource(sourceSession,{doc,page:section.p,edition});if(!source)return hold('source-current');
  const fixedProtected=JSON.stringify(protectedBoxes);
  // A genuine primary or reviewed *single* source reading can be placed
  // in an ordinary visual draft by the same complete raw SHOW, white
  // backing, foreign geometry and actual target-ink checks. It grants no
  // native approval; the prior strict producer still owns explicit Save.
  const sourceReadingAllowed=r=>!r.primaryReading&&!r.reviewedGroupReading||ordinarySingleDraw===true&&readings.length===1&&printedNumericInvariant(r.source,r.target).exact&&!translationIssues(r.source,r.target,true).length&&admitsDomainSentence(r.source,r.target,{maintenanceContext:true})&&conditionScreen(r.source,r.target)&&exactBrandOrder(r.source,r.target)&&acceptsApprovedEtchText(r.source,r.target)&&acceptsApprovedBrandText(r.source,r.target,{maintenanceContext:true});
  const exactActive=()=>current()===true&&JSON.stringify(protectedBoxes)===fixedProtected&&readings.every(r=>currentLocalReadingReceipts.has(r)&&r.current()===true&&section.units[r.ordinal]===r.unit&&r.unit.orig===r.source&&r.unit.text===r.source&&typeof r.target==='string'&&/\p{Script=Han}/u.test(r.target)&&r.target!==r.source&&sourceReadingAllowed(r));
  const operation=ordinarySingleDraw===true?createOrdinaryVisualBoundaryCheck({cheap:()=>readings.every(r=>section.units[r.ordinal]===r.unit&&r.unit.orig===r.source&&r.unit.text===r.source),exact:exactActive}):null,active=operation?.current??exactActive,terminalActive=operation?.terminal??exactActive;
  if(!active()||!printedNumericInvariant(readings.map(r=>r.source).join(' '),readings.map(r=>r.target).join(' ')).exact)return hold('reading');
  const shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page:section.p,edition,doc});if(!shared?.current()||shared.page!==page||shared.list!==list)return hold('source-page');
  const raw=shared.raw,ordinaryScene=ordinarySingleDraw===true?currentOrdinaryVisualOperatorScene(shared,{page,list}):null,trace=ordinaryScene?captureOrdinaryVisualLogicalSourceTranscript(page,list,OPS,ordinaryScene):captureBoundedNativeLogicalOmissionTranscript(page,list,OPS),links=ordinaryScene?readOrdinarySourceSceneGeometry(ordinaryScene,new Set(),viewport.viewBox,OPS)?.links:capturePassivePreviewLinkScopes(shared.annotations,viewport.viewBox);if(!ordinaryVisualTracePaintModesAllowed(trace,!!ordinaryScene)||!links?.current()||!active())return hold('source-trace');
  if(ordinaryScene&&readings.some(r=>ordinaryAuthoredUnderlineCandidate({edition,page:section.p,source:r.source,target:r.target,boxes:r.unit.boxes,marks:pdfVectorMarks(list,OPS)})))return hold('authored-inline-local-owner');
  const typed=readings.length===1&&(ordinaryNumericFigureSource(readings[0].source)||typedFigureSource(readings[0].source)&&readAcceptedPageAssociation({edition,page:section.p,kind:'body',source:readings[0].source})?.translation===readings[0].target);
  const selected=[],ids=[],lines=[],members=[];
  for(const reading of readings){
   const unit=reading.unit,member=resolveLocalNativeLineMembership({doc,section,ordinal:reading.ordinal,unit,raw});if(!member?.current()||!Array.isArray(unit.boxes)||unit.boxes.length<1||unit.boxes.some(b=>b.noOverlay||!b.text||!ordinaryLocalSourceLineHeightAllowed(b,ordinaryScene))||unit.boxes.map(b=>b.text).join(' ')!==reading.source)return hold('owner');
   const row={reading,member,lines:[]};members.push(row);
   for(const [i,b] of unit.boxes.entries()){
    let q=scope(b),identity=compileNativeMicroUnitIdentity(b.text),refusal,detail,m=identity&&matchBoundedNativeLineShows(trace.out,q,b.text,{microIdentity:true,onRefusal:(a,b)=>{refusal=a;detail=b;}});if((typed||ordinaryScene)&&m?.length===0&&refusal==='m7'&&detail==='n10'&&member.current()){const shifted=matchOwnedShiftedNativeLineShows(trace.out,q,b,raw.items,member.lines[i])??(ordinaryScene?matchOwnedMixedBaselineLineShows(trace.out,q,b,raw.items,member.lines[i]):null);if(shifted){q=shifted.scope;m=shifted.matches;}}const fi=ordinaryScene&&member.current()&&m?.length===0?matchOwnedNativeFiLigatureLineShows(trace.out,q,b,raw.items,member.lines[i]):null;if(fi)m=fi.matches;if(!identity||identity.unitCount>0||m?.length!==1)return hold('show-match');
    const shows=m[0].map(n=>trace.out[n]),is=shows.map(x=>x.i),rawIndices=member.lines[i],spelling=shows.map(x=>x.text).join('');if(ordinaryScene&&!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,is)||!shows.every(x=>x.eligible&&whiteRect(x.bounds))||!identity.exact(fi?spelling.replace(/\uFB01/gu,'fi'):spelling)||is.some(x=>ids.includes(x))||rawIndices.some(x=>selected.includes(x)))return hold('show-identity');
    const item={box:b,scope:q,shows,ids:is,rawIndices,extent:rectUnion(shows.map(x=>x.bounds))};row.lines.push(item);lines.push(item);ids.push(...is);selected.push(...rawIndices);
   }
  }
  if(ids.some((x,i)=>i&&x<=ids[i-1])||selected.some((x,i)=>i&&x<=selected[i-1]))return hold('source-order');
  const marks=ordinaryScene&&!typed?[]:proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:viewport.viewBox});if(!marks||!typed&&marks.length)return hold('marks');
  let geometry=ordinaryScene&&ordinaryVisualSceneGeometry.get(ordinaryScene);if(!geometry){const paints=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,rasters,paints,shared.annotations.length),native=ordinaryScene?readOrdinarySourceSceneGeometry(ordinaryScene,new Set(),viewport.viewBox,OPS)?.native:atomicSourceProtectedGeometry(raw,new Set(selected),list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true});geometry={native,rasters,inventory};if(ordinaryScene&&native&&inventory.unboundRaster===false)ordinaryVisualSceneGeometry.set(ordinaryScene,geometry);}
  const selectedItems=new Set(selected),native=ordinaryScene?geometry.native?.filter(r=>r.kind!=='native'||!selectedItems.has(r.index)):geometry.native,{rasters,inventory}=geometry;
  if(!native||inventory.unboundRaster!==false||inventory.rasterCount!==rasters.length)return hold('foreign');
  // A vector's conservative transformed/miter envelope is not its
  // actual painted pixels. Preserve all foreign native text (including
  // rotated text), raster and link geometry as hard exclusions. A vector
  // envelope may cross the candidate only when the independent original
  // text-free plane below proves every pixel is opaque pure white.
  const foreign=[...native.filter(q=>q.kind!=='vector').map(q=>q.scope),...rasters,...links.scopes],vectors=native.filter(q=>q.kind==='vector').map(q=>q.scope),area=rectUnion(lines.flatMap(l=>[l.extent,l.scope]));
  if(vectors.some(q=>!whiteRect(q)))return hold('vector-geometry');
  // Exact SHOW support is allowed to reach its raw line envelope. Crop
  // cannot grow into any foreign object, protected paint or other text.
  const sourceRect=clipProject(area,viewport);let rect=sourceRect,[L,T,R,B]=rect,w=R-L,h=B-T;
  const cropAllowed=(box,nativeArea)=>{const [l,t,r,b]=box,width=r-l,height=b-t;return whiteRect(nativeArea)&&whiteRect(box)&&width>0&&height>0&&Number.isSafeInteger(width*height*4)&&l>=0&&t>=0&&r<=before.width&&b<=before.height&&links.disjoint([nativeArea])&&!foreign.some(q=>!whiteRect(q)||overlap(clipProject(q,viewport),box))&&!protectedBoxes.some(q=>overlap(q,box));};
  if(!cropAllowed(rect,area))return hold('vacancy-geometry');
  const authored=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:section.p,page,list,OPS,indices:ids,sourceSession,current:active,typedCallout:typed,ordinaryAuthoredInk:!!ordinaryScene});
  const ordinaryInk=ordinarySingleDraw===true&&!typed&&authored?.roles.length&&authored.roles.every(r=>r.ink===authored.roles[0].ink)&&/^#[0-9a-f]{6}$/iu.test(authored.roles[0].ink)?authored.roles[0].ink:null;
  const mixedArgs=ordinaryScene&&!typed&&members.length===1?{source:members[0].reading.source,target:members[0].reading.target,roleProof:authored}:null;
  const ordinaryMixed=mixedArgs?(readOrdinaryExactRunInHeadingSpans(mixedArgs)??(!ordinaryInk?readOrdinaryExactSkuInkSpans(mixedArgs):null)??(ordinarySingleDraw===true?readOrdinaryFlexibleAuthoredSpans({...mixedArgs,nativePageLines:mixedArgs.source===defaultRecipeReferenceSource?section.units.map(u=>u.orig):undefined,edition,page:page.pageNumber}):null)):null;
  if(!authored?.current()||authored.roles.length!==ids.length||authored.roles.some((r,i)=>r.index!==ids[i]||!typed&&!ordinaryInk&&!ordinaryMixed&&r.ink!=='#000000'||r.italic&&!ordinaryMixed)||!active()||!shared.current())return hold('roles');
  const roles=new Map(authored.roles.map(r=>[r.index,r]));
  const typedMarks=typed?actualTypedUnderlineMarks(list,OPS,authored.roles,lines.flatMap(l=>l.shows)):[];if(typed&&!typedMarks)return hold('typed-marks');
  for(const row of members){const rr=row.lines.flatMap(l=>l.ids.map(x=>roles.get(x)));for(const l of row.lines){const rawAliases=new Set(l.rawIndices.map(n=>raw.items[n].fontName)),aliases=new Set(l.ids.map(n=>roles.get(n).renderedFont));if(rawAliases.size!==aliases.size||[...rawAliases].some(x=>!aliases.has(x)))return hold('aliases');}
   const typedStyles=typed?readOrdinaryTypedFigureStyles({source:row.reading.source,target:row.reading.target,roles:rr,marks:typedMarks}):null;if(typed&&(typedMarks.length||rr.some(r=>r.ink!=='#000000'))&&!typedStyles)return hold('typed-style');
   if(ordinaryMixed){row.style={...ordinaryMixed.baseStyle,prefix:'',ordinaryInkSpans:ordinaryMixed.spans};continue;}
   if(typedStyles){row.style={bold:false,prefix:'',spans:typedStyles};continue;}
   const bold=rr.every(r=>r.bold),regular=rr.every(r=>!r.bold);let prefix='';
   if(!bold&&!regular){const sourcePrefix=row.reading.source.match(/^Step\s+(\d+):/iu),targetPrefix=row.reading.target.match(/^步驟\s*(\d+)\s*[：:]/u),first=rr.filter(r=>r.bold).map(r=>r.text).join('').trim();const step=sourcePrefix&&targetPrefix&&sourcePrefix[1]===targetPrefix[1]&&first===sourcePrefix[0],runIn=readOrdinaryRunInBoldPrefix(row.reading.source,row.reading.target,first);
    if((!step&&!runIn)||rr.findIndex(r=>!r.bold)<1||rr.slice(rr.findIndex(r=>!r.bold)).some(r=>r.bold))return hold('mixed-role');prefix=step?targetPrefix[0]:runIn;}row.style={bold,prefix};
  }
  const cleanCanvas=cleanProof.clean.canvas,cp=cleanProof.pv,expected=page.getViewport({scale:cp.scale});
  if(!eq(expected.transform,cp.transform)||Math.ceil(cp.width)!==cleanCanvas.width||Math.ceil(cp.height)!==cleanCanvas.height||!eq(page.getViewport({scale:viewport.scale}).transform,viewport.transform))return hold('clean-viewport');
  const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';let natural=null,naturalBackground=[255,255,255,255];
  if(ordinarySingleDraw===true&&!typed&&members.length===1&&eq(cp.transform,viewport.transform)&&cleanCanvas.width===before.width&&cleanCanvas.height===before.height){
   // Determine the actual field from the source-owned clean crop. The
   // modal backdrop is only a vacancy candidate; every target pixel must
   // independently equal it, so lines/figures are never flattened. Other
   // colors and pixels in the bounding crop remain exact original.
   const [sl,st,sr,sb]=sourceRect,field=cleanProof.clean.context.getImageData(sl,st,sr-sl,sb-st).data,colors=new Map();for(let k=0;k<field.length;k+=4)if(field[k+3]===255){const rgb=field[k]*65536+field[k+1]*256+field[k+2];colors.set(rgb,(colors.get(rgb)??0)+1);}let chosen=16777215,count=0;for(const [rgb,n] of colors)if(n>count){chosen=rgb;count=n;}naturalBackground=[chosen>>16,chosen>>8&255,chosen&255,255];
   let cached=ordinaryWhiteSceneVacancy.get(cleanCanvas);if(!cached||cached.before!==before||cached.width!==before.width||cached.height!==before.height){cached={before,width:before.width,height:before.height,original:before.getContext('2d').getImageData(0,0,before.width,before.height).data,clean:cleanProof.clean.context.getImageData(0,0,before.width,before.height).data,fields:new Map()};ordinaryWhiteSceneVacancy.set(cleanCanvas,cached);}
   let fieldIndex=cached.fields.get(chosen);if(!fieldIndex){fieldIndex={index:ordinaryPreviewVacancyIndex(cached.original,cached.clean,cached.width,cached.height,naturalBackground),cleanIndex:ordinaryPreviewVacancyIndex(cached.clean,cached.clean,cached.width,cached.height,naturalBackground)};if(cached.fields.size<4)cached.fields.set(chosen,fieldIndex);}
   if(fieldIndex.index){const row=members[0],target=row.reading.target,m=createCanvas(8,8);made.push(m);const g=m.getContext('2d'),toPDF=q=>{const p=viewport.convertToPdfPoint(q[0],q[1]),z=viewport.convertToPdfPoint(q[2],q[3]);return [Math.min(p[0],z[0]),Math.min(p[1],z[1]),Math.max(p[0],z[0]),Math.max(p[1],z[1])];};
    const authoredInk=row.style.ink??ordinaryInk??'#000000',baseStyle={bold:row.style.bold,italic:row.style.italic??false,ink:authoredInk},styles=row.style.ordinaryInkSpans??(row.style.prefix?[{start:0,end:row.style.prefix.length,bold:true,italic:false,ink:authoredInk}]:[]);
    const measure=(text,size,style)=>{g.font=`${style.italic?'italic ':''}${style.bold?'bold ':''}${size*viewport.scale}px ${font}`;const q=g.measureText(text);return {width:q.width/viewport.scale,left:q.actualBoundingBoxLeft/viewport.scale,right:q.actualBoundingBoxRight/viewport.scale,ascent:q.actualBoundingBoxAscent/viewport.scale,descent:q.actualBoundingBoxDescent/viewport.scale};};
    const protectedScopes=[...foreign,...protectedBoxes.map(toPDF)],vacant=q=>fieldIndex.index(clipProject(q,viewport));
    const plan=planOrdinaryBackedParagraph({target,sourceScopes:[area],page:viewport.viewBox,protectedScopes,nominalSize:Math.min(...row.lines.map(l=>l.box.h)),measure,baseStyle,styles,isVacant:vacant,targetInkVacant:q=>fieldIndex.cleanIndex?.(clipProject(q,viewport))===true,current:active,memoizedMeasurement:true,fullVacantOwnerArea:true},naturalBackground);
    if(plan?.complete&&plan.lines.map(l=>l.text).join('')===target){const grown=rectUnion([area,...plan.targetScopes]),candidate=clipProject(grown,viewport);if(cropAllowed(candidate,grown)){natural=plan;rect=candidate;[L,T,R,B]=rect;w=R-L;h=B-T;note('natural-fit-current');}}
   }
  }
  // Ordinary complete single-owner display uses only the natural fit. Do not
  // fall back to the historical line-count/percentage shrinker when geometry
  // cannot place the current reading. Typed, cohort and strict lanes keep their
  // independently defined behavior.
  if(ordinarySingleDraw===true&&!typed&&members.length===1&&!natural)return hold('mixed-natural-fit');
  if(ordinaryMixed&&!natural)return hold('mixed-natural-fit');
  const aa=viewport.convertToPdfPoint(L,T),zz=viewport.convertToPdfPoint(R,B),cropArea=[Math.min(aa[0],zz[0]),Math.min(aa[1],zz[1]),Math.max(aa[0],zz[0]),Math.max(aa[1],zz[1])],naturalComposite=!!natural&&ordinarySingleDraw===true&&!typed,cr=naturalComposite?rect.slice():clipProject(cropArea,cp);
  if(cr[0]<0||cr[1]<0||cr[2]>cleanCanvas.width||cr[3]>cleanCanvas.height)return hold('clean-crop');
  const backing=cleanProof.clean.context.getImageData(cr[0],cr[1],cr[2]-cr[0],cr[3]-cr[1]).data;
  if(backing.length<4)return hold('clean-not-white');
  if(!naturalComposite&&!backing.every(v=>v===255)){
   if(!typed||!typedMarks.length)return hold('clean-not-white');
   const markScopes=typedMarks.map(m=>({ink:m.ink,box:clipProject(m.box,cp)})),cw=cr[2]-cr[0];
   for(let i=0;i<backing.length;i+=4)if(!white(backing,i)){const x=i/4%cw+cr[0],y=Math.floor(i/(4*cw))+cr[1];if(!markScopes.some(m=>whiteContains(m.box,x,y)&&(m.ink==='#000000'?backing[i]===backing[i+1]&&backing[i]===backing[i+2]&&backing[i+3]===255:ordinaryBlueInk(m.ink)&&ordinaryBluePixel(backing,i))))return hold('typed-clean-other-ink');}
   const local=createCanvas(w,h);if(!local||local===before||local===host.canvas||local.width!==w||local.height!==h)return hold('typed-local-canvas');made.push(local);
   const vp=page.getViewport({scale:viewport.scale,offsetX:-L,offsetY:-T}),sourceGroups=lines.map(l=>l.ids),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,sourceGroups),observed=new Set(),textOps=new Set([OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText]);let sameList=true,binding=null,displayList=null,paths=null;if(!hashes)return hold('typed-path-source');
   const filter=(i,actual)=>{
    if(!sameList)return false;
    if(!binding){displayList=actual;binding=bindRecoveredNativeDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:sourceGroups,hashes});if(!binding){sameList=false;return false;}
     const mapped=new Map(sourceGroups.flatMap((g,n)=>g.map((id,j)=>[id,binding.groups[n][j]])));paths=new Set();
     for(const m of typedMarks){const at=mapped.get(m.show),matches=[];for(let j=at+2;j<=at+3;j++)if(actual.fnArray[j]===OPS.constructPath&&JSON.stringify(actual.argsArray[j])===JSON.stringify(list.argsArray[m.pathIndex])&&actual.fnArray[j-1]===OPS.endText&&actual.fnArray.slice(at+1,j).every(x=>x===OPS.endText||x===OPS.endMarkedContent))matches.push(j);if(matches.length!==1||paths.has(matches[0])){sameList=false;return false;}paths.add(matches[0]);}
    }
    if(!sameList||!binding.sameList(actual)){sameList=false;return false;}if(paths.has(i)){observed.add(i);return false;}return !textOps.has(actual.fnArray[i]);
   };
   const task=page.render({canvas:local,viewport:vp,background:'white',operationsFilter:filter});await task.promise;
   const g=local.getContext('2d',{willReadFrequently:true}),actual=g.getImageData(0,0,w,h).data;if(!sameList||!paths||observed.size!==paths.size||!binding?.current()||!recoveredNativeDisplayTaskFinished(task,page,local,vp,filter,displayList)||!actual.every(x=>x===255)||!active()||!authored.current())return hold('typed-selected-mark-clean');
  }
  const originalContext=before.getContext('2d'),snapshot=originalContext.getImageData(L,T,w,h),prior=host.getImageData(L,T,w,h);if(!naturalComposite&&!eq(snapshot.data,prior.data))return hold('host-conflict');
  const local=q=>[q[0]-L,q[1]-T,q[2]-L,q[3]-T];
  const supports=lines.map(l=>local(clipProject(rectUnion([l.extent,l.scope]),viewport)));
  // Adjacent raw line bands may touch after integral quantization. Split
  // their common fence at the measured baseline midpoint only.
  for(let i=1;i<supports.length;i++)if(supports[i-1][3]>supports[i][1]){const m=Math.floor((supports[i-1][3]+supports[i][1])/2);supports[i-1][3]=m;supports[i][1]=m;}
  const whiteBacking=new Uint8ClampedArray(w*h*4);whiteBacking.fill(255);
  const create=()=>{const c=createCanvas(w,h);if(!c||c===before||c===host.canvas||c===cleanCanvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  if(!scopedCjkGlyphCoverage(createCanvas))return hold('target-glyph');
  const one=ordinarySingleDraw===true&&!typed,c=create(),g=c.getContext('2d',{willReadFrequently:true});if(!g)return hold('target-canvas');
  const targetPlans=[],targetBounds=[];
  if(natural){const row=members[0],plan=[];for(const l of natural.lines){const band=local(clipProject(l.scope,viewport)),run=[];for(const r of l.runs){const [X,Y]=viewport.convertToViewportPoint(l.x+r.advance,l.y),f=`${r.italic?'italic ':''}${r.bold?'bold ':''}${l.size*viewport.scale}px ${font}`;g.font=f;const m=g.measureText(r.text),x=X-L,y=Y-T,inkBox=[Math.floor(x-m.actualBoundingBoxLeft),Math.floor(y-m.actualBoundingBoxAscent),Math.ceil(x+m.actualBoundingBoxRight),Math.ceil(y+m.actualBoundingBoxDescent)];if(!whiteRect(inkBox)||inkBox[0]<band[0]||inkBox[1]<band[1]||inkBox[2]>band[2]||inkBox[3]>band[3])return hold('natural-ink-fit');run.push({text:r.text,bold:r.bold,ink:r.ink,font:f,x,y,inkBox});}plan.push({run,band});}
   targetPlans.push({row,plan});targetBounds.push(...plan.map(x=>x.band));
  }
  let at=0;for(const row of natural?[]:members){
   const bands=supports.slice(at,at+row.lines.length);at+=row.lines.length;
   const width=bands.map(b=>Math.max(0,w-2-Math.max(0,b[0]))),text=row.reading.target;
   let plan=null;
   const nominal=Math.min(...row.lines.map(l=>l.box.h))*viewport.scale;
   for(const size of geometryFontSizeAttempts(nominal,Array.from({length:7},(_,i)=>nominal*Math.pow(.96,i+1)))){if(plan)break;
    const fontAt=(bold)=>`${bold?'bold ':''}${size}px ${font}`;
    const measure=(value)=>{g.font=fontAt(row.style.bold||!!row.style.prefix);return g.measureText(value).width;};
    const wrapped=fitNativeLocalLines(text,width,measure);if(!wrapped)continue;let index=0,linesPlan=[];
    for(const [n,t] of wrapped.entries()){const band=bands[n],l=row.lines[n],base=viewport.convertToViewportPoint(l.box.x,l.box.y),x=Math.max(1,band[0]),y=Math.max(band[1]+1,Math.min(band[3]-1,base[1]-T)),run=[];if(row.style.spans){const points=[...new Set([index,index+t.length,...row.style.spans.flatMap(s=>[Math.max(index,s.start),Math.min(index+t.length,s.end)]).filter(x=>x>index&&x<index+t.length)])].sort((a,b)=>a-b);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],style=row.style.spans.find(s=>s.start<=a&&s.end>=b);run.push({text:text.slice(a,b),bold:style?.bold??false,ink:style?.ink??'#000000',...(style?{underlineOffset:style.underlineOffset,underlineThickness:style.underlineThickness}:{})});}}
     else{const split=Math.min(t.length,Math.max(0,row.style.prefix.length-index));if(split)run.push({text:t.slice(0,split),bold:true});if(split<t.length)run.push({text:t.slice(split),bold:row.style.bold});}let advance=0,valid=true;
     for(const r of run){g.font=fontAt(r.bold);const m=g.measureText(r.text);if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||x+advance-m.actualBoundingBoxLeft<band[0]||x+advance+m.actualBoundingBoxRight>w-1||y-m.actualBoundingBoxAscent<band[1]||y+m.actualBoundingBoxDescent>band[3]){valid=false;break;}r.font=fontAt(r.bold);r.x=x+advance;r.y=y;r.inkBox=[Math.floor(r.x-m.actualBoundingBoxLeft),Math.floor(y-m.actualBoundingBoxAscent),Math.ceil(r.x+m.actualBoundingBoxRight),Math.ceil(y+m.actualBoundingBoxDescent)];if(r.underlineOffset!==undefined){r.underline=[r.x,y+size*r.underlineOffset,m.width,size*r.underlineThickness];if(r.underline[1]+r.underline[3]>band[3]){valid=false;break;}r.inkBox=rectUnion([r.inkBox,[Math.floor(r.underline[0]),Math.floor(r.underline[1]),Math.ceil(r.underline[0]+r.underline[2]),Math.ceil(r.underline[1]+r.underline[3])]]);}advance+=m.width;}
     if(!valid){linesPlan=[];break;}linesPlan.push({run,band:[band[0],band[1],w-1,band[3]]});index+=t.length;
    }
    if(linesPlan.length===wrapped.length&&index===text.length)plan=linesPlan;
   }
   if(!plan)return hold('target-fit');targetPlans.push({row,plan});targetBounds.push(...plan.map(x=>x.band));
  }
  const inkRuns=targetPlans.flatMap(q=>q.plan.flatMap(p=>p.run)).filter(r=>r.text.trim());
  const paint=(ctx,transparent=false)=>{if(transparent)ctx.clearRect(0,0,w,h);else{ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const r of targetPlans.flatMap(q=>q.plan.flatMap(p=>p.run))){ctx.font=r.font;ctx.fillStyle=r.ink??'#000000';if(typed&&ctx.fillStyle.toLowerCase()!==(r.ink??'#000000'))return null;ctx.fillText(r.text,r.x,r.y);if(r.underline)ctx.fillRect(...r.underline);}return ctx.getImageData(0,0,w,h).data;};
  let a,typedAlpha=null,naturalAlpha=null;
  if(naturalComposite){let naturalHeld=null;const colors=[...new Set(inkRuns.map(r=>r.ink??'#000000'))],targetRoleLayers=[];naturalAlpha=new Uint8ClampedArray(w*h*4);for(const color of colors){g.clearRect(0,0,w,h);g.fillStyle='#000000';g.textAlign='left';g.textBaseline='alphabetic';for(const r of inkRuns.filter(v=>(v.ink??'#000000')===color)){g.font=r.font;g.fillText(r.text,r.x,r.y);if(r.underline)g.fillRect(...r.underline);}const alpha=g.getImageData(0,0,w,h).data;targetRoleLayers.push({alpha,ink:color.slice(1).match(/../gu).map(v=>parseInt(v,16))});for(let k=3;k<alpha.length;k+=4)naturalAlpha[k]=Math.max(naturalAlpha[k],alpha[k]);}const merged=composeOrdinaryNaturalOwner({original:snapshot.data,host:prior.data,clean:backing,alpha:naturalAlpha,width:w,height:h,sourceBox:local(sourceRect),targetBoxes:targetBounds,background:naturalBackground,ink:(ordinaryInk??'#000000').slice(1).match(/../gu).map(v=>parseInt(v,16)),onHold:r=>{naturalHeld=r;},targetInkRoles:ordinaryMixed?inkRuns.map(r=>({box:r.inkBox,ink:r.ink.slice(1).match(/../gu).map(v=>parseInt(v,16))})):null,targetRoleLayers});if(!merged)return hold('natural-composite-'+(naturalHeld??'unknown'));a=merged.pixels;}
  else if(typed&&typedMarks.length){const alpha=paint(g,true);if(!alpha)return hold('typed-transparent-target');typedAlpha=alpha;
   // Each actual fully opaque pixel must carry one authored source role.
   // Partial AA is the single actual renderer output,
   // never a guessed color or an expanded classifier tolerance.
   for(let i=0;i<alpha.length;i+=4)if(alpha[i+3]===255){const x=i/4%w,y=Math.floor(i/(4*w));if(!inkRuns.some(r=>whiteContains(r.inkBox,x,y)&&matchesOrdinaryTypedOpaqueColor(alpha.subarray(i,i+4),r.ink??'#000000')))return hold('typed-opaque-target');}
   const replay=layer=>{const out=create(),ctx=out.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(layer,0,0);return ctx.getImageData(0,0,w,h).data;};a=replay(c);
  }else{a=paint(g);}
  if(!a)return hold('target-canvas');
  const inkAt=r=>{const q=r.inkBox;if(!whiteRect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h)return false;for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++)if(naturalAlpha?naturalAlpha[(y*w+x)*4+3]>0:!white(a,(y*w+x)*4))return true;return false;};
  if(inkRuns.some(r=>!inkAt(r)))return hold('target-ink');// For the ordinary single owner, the entire actual white crop has
  // already been independently proven to contain no foreign native item,
  // artwork, link or earlier placement. Its selected glyph ink need not
  // be divided into the same English line bands. The target still has
  // independently measured line/run coverage and exterior protection.
  let opticalHeld=null;if(!naturalComposite&&!verifyOrdinaryWhiteParagraphPixels({onHeld:r=>{opticalHeld=r;},original:snapshot.data,host:prior.data,clean:whiteBacking,width:w,height:h,sourceLines:one&&members.length===1?[local(sourceRect)]:supports,target:a,targetLines:targetBounds,sourceColors:typed?lines.flatMap(l=>l.shows.map(q=>({box:local(clipProject(q.bounds,viewport)),ink:roles.get(q.i).ink}))).concat(typedMarks.map(m=>({box:local(clipProject(m.box,viewport)),ink:m.ink}))):[],targetColors:typed?inkRuns.filter(r=>r.ink&&r.ink!=='#000000').map(r=>({box:r.inkBox,ink:r.ink})):[]})||!active()||!members.every(q=>q.member.current()))return hold('target-optical-'+(opticalHeld??'current'));
  const result=host.createImageData(w,h);result.data.set(a);const stable=()=>terminalActive()&&authored.current()&&members.every(q=>q.member.current())&&eq(originalContext.getImageData(L,T,w,h).data,snapshot.data)&&eq(cleanProof.clean.context.getImageData(cr[0],cr[1],cr[2]-cr[0],cr[3]-cr[1]).data,backing);
  if(!stable()||!eq(host.getImageData(L,T,w,h).data,prior.data))return hold('terminal-current');
  const placements=targetPlans.map(({row,plan})=>({rowId:row.reading.ordinal,source:row.reading.source,translation:row.reading.target,boxes:plan.map(q=>[q.band[0]+L,q.band[1]+T,q.band[2]+L,q.band[3]+T]),previewOnly:true,saveVerified:false}));
  const naturalDelta=naturalComposite?captureOrdinaryNaturalDelta(prior.data,a,naturalAlpha):null;if(naturalComposite&&!naturalDelta)return hold('natural-delta');
  let terminal=true;const readbackCurrent=()=>{try{return terminal=terminal&&terminalActive()&&members.every(q=>q.member.current())&&eq(originalContext.getImageData(L,T,w,h).data,snapshot.data)&&(naturalDelta?naturalDelta.current(host.getImageData(L,T,w,h).data):eq(host.getImageData(L,T,w,h).data,a));}catch{return terminal=false;}};
  const colorCounts=typed&&typedMarks.length?Object.freeze(Object.fromEntries([...new Set(inkRuns.map(r=>r.ink??'#000000'))].map(ink=>{let n=0;for(let i=0;i<a.length;i+=4)if(matchesOrdinaryTypedOpaqueColor(a.subarray(i,i+4),ink))n++;return [ink,n];}))):null;
  const roleInk=typedAlpha?inkRuns.filter(r=>ordinaryBlueInk(r.ink)).map(r=>{let changed=0,strong=0;for(let y=r.inkBox[1];y<r.inkBox[3];y++)for(let x=r.inkBox[0];x<r.inkBox[2];x++){const k=(y*w+x)*4;if(typedAlpha[k+3]&&!white(a,k)&&ordinaryBluePixel(a,k)){changed++;if(typedAlpha[k+3]>=128)strong++;}}return {ink:r.ink,changed,strong};}):[];
  if(colorCounts&&roleInk.some(r=>!r.changed))return hold('typed-color-ink');
  note('ready');return {x:L,y:T,imageData:result,backup:prior,placements,current:stable,scope:rect,readbackCurrent,...(colorCounts?{typedSourceStyle:Object.freeze({marks:typedMarks.length,opaqueTargetColorCounts:colorCounts,roleInk:Object.freeze(roleInk.map(Object.freeze)),sourceOnly:true,paintAuthority:false,saveAuthority:false})}:{})};
 }catch{return hold('exception');}finally{for(const c of made){c.width=0;c.height=0;}}
}
