import {currentGraphicRepairOwner} from "./upload-coverage.mjs";
import {readScreenedWholeDraft} from './core.mjs';
// Original-position preview-only draft admission. No approval, durable memory,
// Save authorization, or OCR/source invention. Actual source painting remains
// the independent protected-region renderer.
import {readVectorGraphicOwner} from './graphic-vector-ocr-owner.mjs';
import {imagePlacementDecision} from './image-review.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const tokens=new WeakMap(),used=new WeakSet(),bound=new WeakMap(),repairTokens=new WeakMap(),trustedPreviewTokens=new WeakMap(),bindingAttempts=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&'value' in d?d.value:undefined;};
const box=x=>Array.isArray(x)&&x.length===4&&[0,1,2,3].every(i=>Number.isFinite(own(x,String(i))))&&x[0]<x[2]&&x[1]<x[3];
const same=(a,b)=>box(a)&&box(b)&&a.every((v,i)=>v===b[i]);
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const contains=(outer,inner)=>inner.every((v,i)=>i<2?v>=outer[i]:v<=outer[i]);
const flags=['untranslated','caution','review','sourceConflict','issue','retryKind'];
const clear=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return !d||'value' in d&&(d.value===undefined||d.value===null||d.value===false);};
const dense=x=>Array.isArray(x)&&x.length<=1500&&Array.from({length:x.length},(_,i)=>Object.getOwnPropertyDescriptor(x,String(i))).every(d=>d&&'value' in d);
function rect(x){const q=own(x,'rect');const values=['x','y','w','h'].map(k=>own(q,k));return values.every(Number.isFinite)&&values[2]>0&&values[3]>0?[values[0],values[1],values[0]+values[2],values[1]+values[3]]:null;}
// The 1.6pt preferred breathing room is not source ownership. Retain the
// whole observed source box and use only available space inside the owning
// figure, avoiding every other observed OCR rectangle. The actual renderer
// still independently proves flat original pixels, target ink and exterior.
function geometry(entry,labels){
 const b=own(entry,'box'),vector=readVectorGraphicOwner(entry,{labels}),f=vector?.frame??own(entry,'figure'),r=rect(entry);
 if(!dense(labels)||!r||!box(b)||!box(f)||!contains(f,b)||labels.filter(x=>x===entry).length!==1)return null;
 const frame=[Math.max(f[0],b[0]-1.6),Math.max(f[1],b[1]-1.6),Math.min(f[2],b[2]+1.6),Math.min(f[3],b[3]+1.6)];
 const sx=(b[2]-b[0])/(r[2]-r[0]),sy=(b[3]-b[1])/(r[3]-r[1]);
 const neighbors=[],wordRefs=own(entry,'sourceWordRects');
 const project=rr=>[b[0]+(rr[0]-r[0])*sx,b[3]-(rr[3]-r[1])*sy,b[0]+(rr[2]-r[0])*sx,b[3]-(rr[1]-r[1])*sy];
 if(wordRefs!==undefined&&(!dense(wordRefs)||!wordRefs.length||wordRefs.length>85||wordRefs.some(q=>!box(q)||!contains(r,q))))return null;
 const words=wordRefs?wordRefs.map(q=>project(q).map((v,i)=>i<2?Math.max(b[i],v):Math.min(b[i],v))):[];
 if(words.some(q=>!box(q)||!contains(b,q)))return null;
 for(const other of labels)if(other!==entry){
  const q=own(other,'box'),rr=rect(other);if(!rr||overlaps(r,rr))return null;
  // Exact non-rotated OCR projection from the same source frame as the
  // selected box; conservatively retain any independent bound box too.
  const mapped=project(rr);
  if(!box(mapped)||q!==undefined&&!box(q))return null;
  for(const foreign of box(q)?[q,mapped]:[mapped]){
   if(overlaps(b,foreign))return null;
   neighbors.push(foreign.slice());
   if(!overlaps(frame,foreign))continue;
   // Restrict the preferred margin, never source glyph ownership. More
   // than one separating axis may be available; choose the largest frame.
   const choices=[];
   if(b[2]<=foreign[0])choices.push([frame[0],frame[1],Math.min(frame[2],foreign[0]),frame[3]]);
   if(b[0]>=foreign[2])choices.push([Math.max(frame[0],foreign[2]),frame[1],frame[2],frame[3]]);
   if(b[3]<=foreign[1])choices.push([frame[0],frame[1],frame[2],Math.min(frame[3],foreign[1])]);
   if(b[1]>=foreign[3])choices.push([frame[0],Math.max(frame[1],foreign[3]),frame[2],frame[3]]);
   const best=choices.filter(x=>box(x)&&contains(x,b)&&!overlaps(x,foreign)).sort((a,z)=>(z[2]-z[0])*(z[3]-z[1])-(a[2]-a[0])*(a[3]-a[1]))[0];
   if(!best)return null;frame.splice(0,4,...best);
  }
 }
 if(!box(frame)||!contains(frame,b)||neighbors.some(q=>overlaps(q,frame)))return null;
 return {box:b,figure:f,rect:r,frame,neighbors,words,wordRefs,vector};
}
function currentGraphicRepair(entry,draft,repairDraft,labels,ordinal){
 const source=own(entry,"text"),target=own(draft,"text"),retryKind=own(draft,"retryKind");
 const exact=()=>own(entry,"text")===source&&own(draft,"text")===target&&own(draft,"review")===true&&own(draft,"issue")==="native-image-reading-draft"&&own(draft,"verifiedProcedure")===false&&own(draft,"retryKind")===retryKind&&own(draft,"untranslated")===false&&clear(draft,"caution")&&clear(draft,"sourceConflict");
 return exact()&&currentGraphicRepairOwner(repairDraft,{entry,labels,source,target,retryKind,ordinal})&&exact();
}
function cleanDraft(entry,draft,maintenance,repairDraft=null,labels=null,ordinal=null,trustedPreview=null,screenedDraft=null){
 const source=own(entry,'text'),target=own(draft,'text'),c=own(entry,'confidence');
 const screened=screenedDraft!==null&&readScreenedWholeDraft(screenedDraft,draft,source);
 if(own(entry,'kind')!=='label'||!['readingOnly','sourceGroupedObservation','bulkImageSourceHeld','maskedOwnerGapReading','lowConfidenceSourceObservation'].every(k=>clear(entry,k))||
    !Number.isFinite(c)||c<82||c>100||typeof source!=='string'||typeof target!=='string'||source.length<2||source.length>85||target.length>70||/[\r\n\uFFFD\uFFFC]/u.test(source+target)||target===source||! /\p{Script=Han}/u.test(target)||
    !(repairDraft===null?flags.every(k=>trustedPreview&&k==='review'||screened&&(k==='review'||k==='retryKind')||clear(draft,k)):currentGraphicRepair(entry,draft,repairDraft,labels,ordinal))||translationIssues(source,target,maintenance).length||!printedNumericInvariant(source,target).exact||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target))return null;
 return {source,target,confidence:c};
}
// A current verified complete procedure is not merely a dictionary label.
// It may use the same independently source/geometry-protected Preview-only
// transaction without acquiring any trusted label/Save/memory authority.
export function verifiedGraphicProcedureDraftCurrent(entry,rawDraft,draft,maintenance){
 try{
  if(own(rawDraft,"verifiedProcedure")!==true||own(draft,"verifiedProcedure")!==true||
     !["sourceOnlyCandidate","privateReviewedSlot","pageBoundRecovery","typedOccurrenceOnly","publicTechnicalToken","nativeContinuedParagraph","nativeSplitClip","nativeRawReconstructedBody","nativeClosedLabelGroup","nativeClosedStepBody","nativeOldProcedureCell","primaryOnly"].every(k=>clear(rawDraft,k)&&clear(draft,k))||
     !flags.every(k=>clear(rawDraft,k))||own(rawDraft,"text")!==own(draft,"text"))return false;
  return cleanDraft(entry,draft,maintenance)!==null;
 }catch{return false;}
}
// Existing trusted source/target authority may use the same current visual
// owner painter, without replacing the durable legacy label or granting this
// source-conditioned raster preview to PDF Save.
function trustedGraphicPreviewCurrent(trustedPreview,entry,draft,ordinal){
 if(!trustedPreview)return false;const row=own(trustedPreview,'row'),target=own(trustedPreview,'target');
 return own(row,'i')===ordinal&&own(row,'box')===own(entry,'box')&&own(row,'figure')===own(entry,'figure')&&typeof target==='string'&&!!target&&(target===own(draft,'text')||own(trustedPreview,'allowCurrentScreenDraft')===true)&&imagePlacementDecision({kind:own(entry,'kind'),text:own(entry,'text'),confidence:own(entry,'confidence'),box:own(entry,'box'),figure:own(entry,'figure'),lowConfidenceSourceObservation:own(entry,'lowConfidenceSourceObservation')},{text:own(draft,'text'),untranslated:own(draft,'untranslated'),caution:own(draft,'caution')},target,0).placement==='candidate';
}
export function prepareGraphicDraftPreviewWithReason({entry,draft,labels,ordinal,maintenance,current,repairDraft=null,trustedPreview=null,trustedVectorTarget=null,screenedDraft=null,paperWordFit=false}={}){

 try{
  if(!dense(labels)||!Number.isSafeInteger(ordinal)||ordinal<0||typeof current!=='function'||current()!==true)return {token:null,reason:"draft-current-held"};
  const trusted=trustedPreview!==null,vectorTrusted=trustedVectorTarget!==null;
  const vectorProof=vectorTrusted?readVectorGraphicOwner(entry,{labels}):null;
  if(vectorTrusted&&(!vectorProof||trusted||repairDraft!==null||typeof trustedVectorTarget!=='string'||trustedVectorTarget!==own(draft,'text')))return {token:null,reason:'draft-role-held'};
  if(trusted&&(!trustedGraphicPreviewCurrent(trustedPreview,entry,draft,ordinal)||repairDraft!==null))return {token:null,reason:"draft-role-held"};
  const trustedRow=trusted?trustedPreview.row:null,trustedTarget=trusted?trustedPreview.target:null,trustedExact=trusted&&trustedTarget===own(draft,'text'),trustedCurrentScreen=trusted&&own(trustedPreview,'allowCurrentScreenDraft')===true;
  const text=cleanDraft(entry,draft,maintenance,repairDraft,labels,ordinal,trustedExact||vectorTrusted,screenedDraft),g=geometry(entry,labels);
  if(!text)return {token:null,reason:"draft-semantic-held"};if(!g)return {token:null,reason:"draft-geometry-held"};
  const refs=labels.slice(),box0=Object.freeze(g.box.slice()),figure0=Object.freeze(g.figure.slice()),rect0=g.rect.slice(),frame0=Object.freeze(g.frame.slice()),neighbors0=Object.freeze(g.neighbors.map(q=>Object.freeze(q.slice()))),words0=Object.freeze(g.words.map(q=>Object.freeze(q.slice())));
  const exact=()=>{if(vectorTrusted&&(readVectorGraphicOwner(entry,{labels})!==vectorProof||trustedVectorTarget!==own(draft,'text')))return false;if(trusted&&(!trustedGraphicPreviewCurrent(trustedPreview,entry,draft,ordinal)||trustedPreview.row!==trustedRow||trustedPreview.target!==trustedTarget||(own(trustedPreview,'allowCurrentScreenDraft')===true)!==trustedCurrentScreen))return false;const q=cleanDraft(entry,draft,maintenance,repairDraft,labels,ordinal,trustedExact||vectorTrusted,screenedDraft),v=geometry(entry,labels);return !!q&&q.source===text.source&&q.target===text.target&&q.confidence===text.confidence&&!!v&&v.vector===g.vector&&v.box===g.box&&v.figure===g.figure&&same(v.box,box0)&&same(v.figure,figure0)&&v.rect.every((x,i)=>x===rect0[i])&&same(v.frame,frame0)&&v.neighbors.length===neighbors0.length&&v.neighbors.every((q,i)=>same(q,neighbors0[i]))&&v.wordRefs===g.wordRefs&&v.words.length===words0.length&&v.words.every((q,i)=>same(q,words0[i]))&&labels.length===refs.length&&refs.every((x,i)=>labels[i]===x);};
  let valid=true;const live=()=>{try{return valid=valid&&exact()&&current()===true&&exact();}catch{return valid=false;}};
  if(!live())return {token:null,reason:"draft-current-held"};
  const token=Object.freeze({ordinal,source:text.source,target:text.target,box:box0,figure:figure0,frame:frame0,neighbors:neighbors0,words:words0,...(paperWordFit===true&&g.words.length&&!g.vector?{paperWordFit:true}:{}),...(g.vector?{sourceKind:'vector'}:{})});tokens.set(token,live);if(trusted)trustedPreviewTokens.set(token,trustedRow);if(repairDraft)repairTokens.set(token,{repairDraft,entry,labels});return {token,reason:"draft-candidate"};
 }catch{return {token:null,reason:"draft-current-held"};}
}
export function prepareGraphicDraftPreview(args){return prepareGraphicDraftPreviewWithReason(args).token;}
export function bindGraphicDraftPreview(section,items){
 try{
  if(!section||bound.has(section)||!dense(items)||!items.length||new Set(items).size!==items.length||new Set(items.map(t=>t.ordinal)).size!==items.length)return false;
  // Record only after the existing structural admission; no new callback.
  if(items.every(t=>tokens.has(t)))bindingAttempts.set(section,Object.freeze({ordinals:Object.freeze(items.map(t=>t.ordinal+1)),binding:'held'}));
  const lines=section.lines,result=section.result,unresolved=section.unresolved,trusted=section.labelBoxes;
  const exact=()=>section.lines===lines&&section.result===result&&section.unresolved===unresolved&&section.labelBoxes===trusted&&items.every(t=>{
   if(lines[t.ordinal]!==t.source||result[t.ordinal]!==t.target||unresolved[t.ordinal]!==false)return false;
   const ownTrusted=trustedPreviewTokens.get(t);
   if(ownTrusted&&((trusted??[]).filter(q=>q===ownTrusted).length!==1||own(ownTrusted,'i')!==t.ordinal||!same(ownTrusted.box,t.box)||!same(ownTrusted.figure,t.figure)))return false;
   return !(trusted??[]).some(q=>q!==ownTrusted&&(q.i===t.ordinal||overlaps(q.box,t.frame)));
  });
  if(!exact()||items.some(t=>{const repair=repairTokens.get(t);return used.has(t)||!tokens.get(t)?.()||repair&&!currentGraphicRepairOwner(repair.repairDraft,{entry:repair.entry,labels:repair.labels,source:t.source,target:t.target,retryKind:own(repair.repairDraft,"retryKind"),ordinal:t.ordinal,section});}))return false;
  const rows=Object.freeze(items.map(t=>Object.freeze({i:t.ordinal,box:t.box,figure:t.figure,frame:t.frame,neighbors:t.neighbors,words:t.words,...(t.paperWordFit===true?{paperWordFit:true}:{}),...(t.sourceKind==='vector'?{sourceKind:'vector'}:{})})));
  const refs=items.slice();let valid=true;const current=()=>{try{return valid=valid&&exact()&&refs.length===items.length&&refs.every((t,i)=>items[i]===t&&tokens.get(t)?.())&&exact();}catch{return valid=false;}};
  if(!current())return false;
  for(const t of refs)used.add(t);
  const cohorts=Object.freeze(Array.from({length:Math.ceil(rows.length/24)},(_,i)=>Object.freeze(rows.slice(i*24,i*24+24))));
  bound.set(section,Object.freeze({rows,cohorts,current}));bindingAttempts.set(section,Object.freeze({ordinals:Object.freeze(rows.map(r=>r.i+1)),binding:"bound"}));return true;
 }catch{return false;}
}
// Passive actual bind and the actual lease delivered to this export.
export function graphicDraftBindingObservation(section,delivered=null){
 const r=section&&bindingAttempts.get(section);if(!r)return null;
 return Object.freeze({ordinals:r.ordinals,binding:r.binding,lease:r.binding==='bound'&&delivered!==null&&bound.get(section)===delivered?'current':'not-current'});
}
const physicalReasons=new Set(['placed','reviewed-control-preserve-original','budget-deferred','figure-mismatch','rotated-page','text-unverified','box-outside-figure','flat-backdrop','flat-draft-current-held','flat-draft-exterior-held','flat-draft-owner-held','flat-draft-protected-held','flat-draft-target-held','flat-font-fit','flat-owner-boundary','flat-pixel-size','flat-protected-overlap','flat-small-ink-color-held','flat-small-ink-geometry-held','flat-small-normalized-white-held','flat-small-owner-held','flat-small-proof-budget-held','flat-small-target-held','flat-small-white-held','flat-source-proof','flat-source-size','flat-stamp-held','flat-render-error','flat-protected-owner-held','flat-small-normalized-alpha','flat-small-normalized-dark-background','flat-small-normalized-detached-ink','flat-small-normalized-dimensions','flat-small-normalized-edge','flat-small-normalized-ink-density-or-contrast','flat-small-normalized-lighter-pigment','flat-small-normalized-mixed-pigment','flat-tight-source-held','flat-tight-host-held','flat-tight-target-held','flat-tight-exterior-held','flat-tight-current-held','other-held']);
const backdropReasons=new Set(['alpha','dark-background','detached-ink','dimensions','edge','ink-density-or-contrast','lighter-pigment','mixed-pigment','foreign-background','background-unresolved','foreign-ink','ink-unresolved','connected-foreign','unowned-component','word-ink-unresolved']);
export function graphicDraftPhysicalObservation(binding,attempts){
 if(!binding||!Array.isArray(binding.ordinals)||binding.ordinals.length<1||binding.ordinals.length>1500||new Set(binding.ordinals).size!==binding.ordinals.length||binding.ordinals.some(n=>!Number.isSafeInteger(n)||n<1||n>1500)||!['bound','held'].includes(binding.binding)||!['current','not-current'].includes(binding.lease)||binding.binding==='held'&&binding.lease==='current'||!Array.isArray(attempts)||attempts.length>binding.ordinals.length)return null;
 const rows=[];for(const r of attempts){
  if(!r||!binding.ordinals.includes(r.ordinal)||rows.some(q=>q.ordinal===r.ordinal)||binding.lease!=='current')return null;
  rows.push({ordinal:r.ordinal,reason:physicalReasons.has(r.reason)?r.reason:'other-held',backdrop:backdropReasons.has(r.backdrop)?r.backdrop:null,outer:['committed','held','stale','invalid','cancelled'].includes(r.outer)?r.outer:null,conflictingStamp:r.conflictingStamp===true,...(r.reason==='placed'&&r.sourceMask&&['raster','vector'].includes(r.sourceMask.kind)&&['tight','varied'].includes(r.sourceMask.mode)&&Number.isSafeInteger(r.sourceMask.pixels)&&r.sourceMask.pixels>0&&r.sourceMask.pixels<=350000?{sourceMask:{kind:r.sourceMask.kind,mode:r.sourceMask.mode,pixels:r.sourceMask.pixels}}:{})});
 }
 return {ordinals:binding.ordinals.slice(),binding:binding.binding,lease:binding.lease,attempts:rows,observationalOnly:true};
}
export function readGraphicDraftPreview(section){const lease=section&&bound.get(section);return lease?.current()?lease:null;}

// Convert only the admissible current source frame to whole host pixels.
// Tiny inward subpixel displacement avoids floating inverse roundoff at
// exact integral boundaries; the full recognized source must still fit.
export function graphicDraftInwardHostFrame(frame,source,view){
 try{
  if(!box(frame)||!box(source)||!contains(frame,source)||view.rotation!==0||!(view.scale>0))return null;
  const a=view.convertToViewportPoint(frame[0],frame[3]),z=view.convertToViewportPoint(frame[2],frame[1]),pixel=[Math.ceil(a[0]),Math.ceil(a[1]),Math.floor(z[0]),Math.floor(z[1])];
  if(!box(pixel))return null;
  const e=1e-7,lo=view.convertToPdfPoint(pixel[0]+e,pixel[3]-e),hi=view.convertToPdfPoint(pixel[2]-e,pixel[1]+e),rect=[...lo,...hi];
  return box(rect)&&contains(frame,rect)&&contains(rect,source)?{rect,pixel}:null;
 }catch{return null;}
}
export function graphicDraftExteriorScopes(width,height,region){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Array.isArray(region)||region.length!==4||!region.every(Number.isSafeInteger))return null;
 const [l,t,r,b]=region;if(l<0||t<0||r>width||b>height||r<=l||b<=t)return null;
 const exterior=[[0,0,width,t],[0,b,width,height],[0,t,l,b],[r,t,width,b]].filter(q=>q[0]<q[2]&&q[1]<q[3]);
 return exterior.length?exterior:null;
}
export function exactGraphicDraftDelta(before,after,width,height,region){
 const exterior=graphicDraftExteriorScopes(width,height,region);
 if(!exterior||!(before instanceof Uint8ClampedArray)||!(after instanceof Uint8ClampedArray)||before.length!==width*height*4||after.length!==before.length)return false;
 let changed=0;const [l,t,r,b]=region;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4;let different=false;for(let c=0;c<4;c++)if(before[i+c]!==after[i+c])different=true;if(different){if(x<l||x>=r||y<t||y>=b)return false;changed++;}}
 return changed>0;
}
