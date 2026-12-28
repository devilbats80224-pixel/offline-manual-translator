import {currentGraphicRepairOwner} from "./upload-coverage.mjs";
// Original-position preview-only draft admission. No approval, durable memory,
// Save authorization, or OCR/source invention. Actual source painting remains
// the independent protected-region renderer.
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const tokens=new WeakMap(),used=new WeakSet(),bound=new WeakMap(),repairTokens=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&'value' in d?d.value:undefined;};
const box=x=>Array.isArray(x)&&x.length===4&&[0,1,2,3].every(i=>Number.isFinite(own(x,String(i))))&&x[0]<x[2]&&x[1]<x[3];
const same=(a,b)=>box(a)&&box(b)&&a.every((v,i)=>v===b[i]);
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const contains=(outer,inner)=>inner.every((v,i)=>i<2?v>=outer[i]:v<=outer[i]);
const flags=['untranslated','caution','review','sourceConflict','issue','retryKind'];
const clear=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return !d||'value' in d&&(d.value===undefined||d.value===null||d.value===false);};
const dense=x=>Array.isArray(x)&&x.length<=1500&&Array.from({length:x.length},(_,i)=>Object.getOwnPropertyDescriptor(x,String(i))).every(d=>d&&'value' in d);
function rect(x){const q=own(x,'rect');const values=['x','y','w','h'].map(k=>own(q,k));return values.every(Number.isFinite)&&values[2]>0&&values[3]>0?[values[0],values[1],values[0]+values[2],values[1]+values[3]]:null;}
function geometry(entry,labels){
 const b=own(entry,'box'),f=own(entry,'figure'),r=rect(entry);
 if(!dense(labels)||!r||!box(b)||!box(f)||!contains(f,[b[0]-1.6,b[1]-1.6,b[2]+1.6,b[3]+1.6])||labels.filter(x=>x===entry).length!==1)return null;
 const padded=[b[0]-1.6,b[1]-1.6,b[2]+1.6,b[3]+1.6];
 for(const other of labels)if(other!==entry){const q=own(other,'box'),rr=rect(other);if(box(q)&&overlaps(padded,q)||!rr||overlaps(r,rr))return null;}
 return {box:b,figure:f,rect:r};
}
function currentGraphicRepair(entry,draft,repairDraft,labels,ordinal){
 const source=own(entry,"text"),target=own(draft,"text"),retryKind=own(draft,"retryKind");
 const exact=()=>own(entry,"text")===source&&own(draft,"text")===target&&own(draft,"review")===true&&own(draft,"issue")==="native-image-reading-draft"&&own(draft,"verifiedProcedure")===false&&own(draft,"retryKind")===retryKind&&own(draft,"untranslated")===false&&clear(draft,"caution")&&clear(draft,"sourceConflict");
 return exact()&&currentGraphicRepairOwner(repairDraft,{entry,labels,source,target,retryKind,ordinal})&&exact();
}
function cleanDraft(entry,draft,maintenance,repairDraft=null,labels=null,ordinal=null){
 const source=own(entry,'text'),target=own(draft,'text'),c=own(entry,'confidence');
 if(own(entry,'kind')!=='label'||!['readingOnly','sourceGroupedObservation','bulkImageSourceHeld','maskedOwnerGapReading','lowConfidenceSourceObservation'].every(k=>clear(entry,k))||
    !Number.isFinite(c)||c<82||c>100||typeof source!=='string'||typeof target!=='string'||source.length<2||source.length>85||target.length>70||/[\r\n\uFFFD\uFFFC]/u.test(source+target)||target===source||! /\p{Script=Han}/u.test(target)||
    !(repairDraft===null?flags.every(k=>clear(draft,k)):currentGraphicRepair(entry,draft,repairDraft,labels,ordinal))||translationIssues(source,target,maintenance).length||!printedNumericInvariant(source,target).exact||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target))return null;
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
export function prepareGraphicDraftPreviewWithReason({entry,draft,labels,ordinal,maintenance,current,repairDraft=null}={}){
 try{
  if(!dense(labels)||!Number.isSafeInteger(ordinal)||ordinal<0||typeof current!=='function'||current()!==true)return {token:null,reason:"draft-current-held"};
  const text=cleanDraft(entry,draft,maintenance,repairDraft,labels,ordinal),g=geometry(entry,labels);
  if(!text)return {token:null,reason:"draft-semantic-held"};if(!g)return {token:null,reason:"draft-geometry-held"};
  const refs=labels.slice(),box0=Object.freeze(g.box.slice()),figure0=Object.freeze(g.figure.slice()),rect0=g.rect.slice();
  const exact=()=>{const q=cleanDraft(entry,draft,maintenance,repairDraft,labels,ordinal),v=geometry(entry,labels);return !!q&&q.source===text.source&&q.target===text.target&&q.confidence===text.confidence&&!!v&&v.box===g.box&&v.figure===g.figure&&same(v.box,box0)&&same(v.figure,figure0)&&v.rect.every((x,i)=>x===rect0[i])&&labels.length===refs.length&&refs.every((x,i)=>labels[i]===x);};
  let valid=true;const live=()=>{try{return valid=valid&&exact()&&current()===true&&exact();}catch{return valid=false;}};
  if(!live())return {token:null,reason:"draft-current-held"};
  const token=Object.freeze({ordinal,source:text.source,target:text.target,box:box0,figure:figure0});tokens.set(token,live);if(repairDraft)repairTokens.set(token,{repairDraft,entry,labels});return {token,reason:"draft-candidate"};
 }catch{return {token:null,reason:"draft-current-held"};}
}
export function prepareGraphicDraftPreview(args){return prepareGraphicDraftPreviewWithReason(args).token;}
export function bindGraphicDraftPreview(section,items){
 try{
  if(!section||bound.has(section)||!dense(items)||!items.length||items.length>24||new Set(items).size!==items.length||new Set(items.map(t=>t.ordinal)).size!==items.length)return false;
  const lines=section.lines,result=section.result,unresolved=section.unresolved,trusted=section.labelBoxes;
  const exact=()=>section.lines===lines&&section.result===result&&section.unresolved===unresolved&&section.labelBoxes===trusted&&items.every(t=>lines[t.ordinal]===t.source&&result[t.ordinal]===t.target&&unresolved[t.ordinal]===false&&!(trusted??[]).some(q=>q.i===t.ordinal||overlaps(q.box,t.box)));
  if(!exact()||items.some(t=>{const repair=repairTokens.get(t);return used.has(t)||!tokens.get(t)?.()||repair&&!currentGraphicRepairOwner(repair.repairDraft,{entry:repair.entry,labels:repair.labels,source:t.source,target:t.target,retryKind:own(repair.repairDraft,"retryKind"),ordinal:t.ordinal,section});}))return false;
  const rows=Object.freeze(items.map(t=>Object.freeze({i:t.ordinal,box:t.box,figure:t.figure})));
  const refs=items.slice();let valid=true;const current=()=>{try{return valid=valid&&exact()&&refs.length===items.length&&refs.every((t,i)=>items[i]===t&&tokens.get(t)?.())&&exact();}catch{return valid=false;}};
  if(!current())return false;
  for(const t of refs)used.add(t);
  bound.set(section,Object.freeze({rows,current}));return true;
 }catch{return false;}
}
export function readGraphicDraftPreview(section){const lease=section&&bound.get(section);return lease?.current()?lease:null;}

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
