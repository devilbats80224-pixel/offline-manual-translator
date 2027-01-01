import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {prepareNativeAuthoredColorWitness,verifyReviewedDirectSaveImages,prepareReviewedDirectGlyphLayerPdf} from './native-authored-color-witness.mjs';
// Hosted candidate only: one current exact reviewed role page. No app
// placement, Save or memory promotion. Ordinary workers retain their budgets.
import {readNativeLogicalRolePaintInputs,nativeLogicalRolePageOmissionCurrent,nativeReviewedDamagedPageOmissionCurrent,captureReviewedDamagedAuthoredInkRows,readReviewedDamagedAuthoredInkSegments,prepareReviewedDamagedAdaptivePaintPlan,reviewedDamagedAdaptivePaintPlanCurrent,reviewedDamagedAuthoredInkRowsCurrent,readReviewedDamagedCombinedVisibility,reviewedDamagedSemanticEmphasisSegments,retainedLiteralAnchor} from './native-logical-role-page-omission.mjs';
import {proveBoundedNativeRoleCarrierPreservation} from './native-original-resource-preservation.mjs';
import {paintAppendOnlyNativeLogicalRoleCandidate,paintReviewedDamagedCanvasTiles,buildReviewedDamagedDirectSave,readReviewedDamagedCanvasTiles,readReviewedDamagedOpticalTiles,appendDisplayScopedPageCarriers,measureReviewedLogicalRoleOpticalRow} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale,proveNativeReviewedDamagedCompositorScale,proveReviewedDamagedAdaptiveCompositorScale,proveReviewedDamagedBackgroundCompositorScale,independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
import {readPage,readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale,readReviewedVisiblePreviewPageAtScale,readReviewedVisiblePreviewFrameGeometry,readReviewedVisibleGlyphLayerPagesAtScale,carrierOwner} from './pdf-native-display-replacement.mjs';
import {pdfWrapAtoms} from './layout-report.mjs';
import {printedEngineeringLiteralRanges} from './operation-bindings.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const box=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
// Fallback when a greedy maximum prefix strands a later whole atom or
// whitespace at the next source line. Preserve old successful plans. Search
// only the original ordered slots, measured point attempts and exact atoms.
// A failed state is memoized; a deterministic measurement budget bounds
// malformed or unusually long inputs without a new rendering or inference.
// The real painter allocates a floor-rounded 4x optical tile. Apply its
// real ink margins and original carrier bounds during reviewed planning.
export function reviewedRoleOpticalFit(scope,p,size,m){
 const R=scope[0]+Math.floor((scope[2]-scope[0])*4)/4,T=scope[1]+Math.floor((scope[3]-scope[1])*4)/4;
 return p.x-m.left>=scope[0]+.5&&p.x+Math.max(m.width,m.right)<=R-.5&&p.x+m.carrier<=scope[2]&&p.y-m.descent>=scope[1]+.5&&p.y+m.ascent<=T-.5&&p.y-size*.2>=scope[1]&&p.y+size*.9<=scope[3];
}
function* roleSizes(size,scope,allowBelowPreferred){for(const n of geometryFitSizes(size,{preferred:8,absoluteGrid:false,coordinateExtent:Math.max(...scope.map(Math.abs))})){if(!allowBelowPreferred&&n<Math.min(size,8))break;yield n;}}
function recoverReviewedRoleFlow(atoms,lines,measure,opticalRaster=false,allowBelowPreferred=false){
 const failed=new Set();let remaining=24000;
 const fit=(text,size,l)=>{
  if(--remaining<0)throw Error('fit-search-budget');
  const {scope,placement:original,traits}=l,p={...original,x:original.x+.75},m=measure(text,size,traits);
  if(!m||![m.width,m.left,m.right,m.ascent,m.descent,m.carrier].every(Number.isFinite)||m.width<=0||m.carrier<=0||m.ascent<0||m.descent<0||m.ascent+m.descent<=0)throw Error('fit-measurement');
  return opticalRaster?reviewedRoleOpticalFit(scope,p,size,m):p.x-m.left>=scope[0]+.5&&p.x+Math.max(m.width,m.right,m.carrier)<=scope[2]-.5&&p.y-m.descent>=scope[1]+.5&&p.y+m.ascent<=scope[3]-.5&&p.y-size*.2>=scope[1]&&p.y+size*.9<=scope[3];
 };
 function solve(slot,at){
  if(at===atoms.length)return Array(lines.length-slot).fill(null);
  if(slot===lines.length)return null;
  const key=slot+':'+at;if(failed.has(key))return null;
  const l=lines[slot],choices=new Map();
  // A later valid boundary must not require trimming an original space.
  // No splitting or synthesizing a protected atom, and no moving anchors.
  for(const size of roleSizes(l.placement.size,l.scope,allowBelowPreferred)){
   let text='';
   for(let n=at;n<atoms.length;n++){
    text+=atoms[n];
    if(!fit(text,size,l))break;
    if(text.trim()!==text||!(/\p{Script=Han}/u.test(text))||n+1<atoms.length&&atoms[n+1].trimStart()!==atoms[n+1])continue;
    if(!choices.has(n+1))choices.set(n+1,{text,n:n+1,size});
   }
   if(choices.has(atoms.length))break;
  }
  for(const c of [...choices.values()].sort((a,b)=>b.n-a.n)){
   const tail=solve(slot+1,c.n);if(tail)return [c,...tail];
  }
  // An empty original line is legal in the existing physical contract;
  // no target may paint in its inherited scope.
  const tail=solve(slot+1,at);if(tail)return [null,...tail];
  failed.add(key);return null;
 }
 return solve(0,0);
}
// Complete reviewed target flow; line slices are only physical flow, never
// individual source/target associations. No expansion outside the proven original scopes.
export function planReviewedRoleTargetFlow(groups,measure,{opticalRaster=false}={}){
 // First preserve a readable source-sized multi-line solution. Only if no
 // complete geometry exists in that preferred range explore smaller ink.
 return reviewedRoleTargetFlowAt(groups,measure,opticalRaster,false)??reviewedRoleTargetFlowAt(groups,measure,opticalRaster,true);
}
function reviewedRoleTargetFlowAt(groups,measure,opticalRaster,allowBelowPreferred){
 try{
  if(!Array.isArray(groups)||!groups.length||groups.length>4||typeof measure!=='function')return null;
  const slots=[],rows=[];
  for(const g of groups){
   if(g.emphasis?.spans||typeof g.target!=='string'||!g.target.trim()||g.target.length>300||!Array.isArray(g.lines)||!g.lines.length||g.lines.length>4)return null;
   const atoms=pdfWrapAtoms(g.target,g.emphasis?[g.emphasis.span]:[]);if(atoms.join('')!==g.target||!atoms.length)return null;
   const measureGroup=(text,size,traits)=>measure(text,size,traits,g.emphasis?reviewedDamagedSemanticEmphasisSegments(text,g.emphasis,traits,g.lines[0].ink):null);
   let at=0;const slotStart=slots.length,rowStart=rows.length;
   for(const l of g.lines){
    const {scope,placement:original,traits}=l;
    const p=original&&{...original,x:original.x+.75};
    if(!box(scope)||![p?.x,p?.y,p?.size].every(Number.isFinite)||p.size<=0||!/^#[0-9a-f]{6}$/u.test(l.ink??'')||Math.max(...[1,3,5].map(i=>parseInt(l.ink.slice(i,i+2),16)))>200||typeof traits?.bold!=='boolean'||typeof traits?.italic!=='boolean'||slots.some(s=>overlap(s.scope,scope)))return null;
    let chosen=null;
    if(at<atoms.length)for(const size of roleSizes(p.size,scope,allowBelowPreferred)){
     let text='',n=at;
     while(n<atoms.length){const next=text+atoms[n];const m=measureGroup(next,size,traits);
      if(!m||![m.width,m.left,m.right,m.ascent,m.descent,m.carrier].every(Number.isFinite)||m.width<=0||m.carrier<=0||m.ascent<0||m.descent<0||m.ascent+m.descent<=0)return null;
      if(opticalRaster?!reviewedRoleOpticalFit(scope,p,size,m):p.x-m.left<scope[0]+.5||p.x+Math.max(m.width,m.right,m.carrier)>scope[2]-.5||p.y-m.descent<scope[1]+.5||p.y+m.ascent>scope[3]-.5||p.y-size*.2<scope[1]||p.y+size*.9>scope[3])break;
      text=next;n++;
      if(text.trim()===text&&/\p{Script=Han}/u.test(text)&&(!chosen||n>chosen.n))chosen={text,n,size};
     }
     if(n===atoms.length&&chosen)break;
    }
    slots.push({scope:scope.slice(),used:!!chosen,ink:l.ink});
    if(chosen){rows.push({box:scope.slice(),localized:chosen.text,placement:{x:p.x,y:p.y,size:chosen.size},ink:l.ink,traits:{...traits},ordinal:g.ordinal});at=chosen.n;}
   }
   if(at!==atoms.length){
    const recovered=recoverReviewedRoleFlow(atoms,g.lines,measureGroup,opticalRaster,allowBelowPreferred);if(!recovered)return null;
    rows.length=rowStart;slots.length=slotStart;
    for(const [i,l] of g.lines.entries()){
     const c=recovered[i],{scope,placement:p,traits}=l;
     slots.push({scope:scope.slice(),used:!!c,ink:l.ink});
     if(c)rows.push({box:scope.slice(),localized:c.text,placement:{x:p.x+.75,y:p.y,size:c.size},ink:l.ink,traits:{...traits},ordinal:g.ordinal});
    }
   }
   if(rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)return null;
  }
  return {rows,slots};
 }catch{return null;}
}
// Source-only planning for a native row with printed literal operators.
// An independently verified complete source/target, original operator ownership,
// actual styles, and exact pixel/graph witnesses are still required to paint.
// Retained literal operators stay untouched; no color or font approximation.
export function planRetainedNativeLiteralGroups({source,target,runs,placement,rightLimit,measure,neighborScopes=[]}={}){
 try{
  const normal=x=>x.normalize('NFC').replace(/\s/gu,''),literal=retainedLiteralAnchor;
  if(typeof source!=='string'||typeof target!=='string'||source.length>300||target.length>300||!Array.isArray(runs)||runs.length<3||runs.length>24||runs.some((r,i)=>!r?.eligible||!box(r.bounds)||typeof r.text!=='string'||!r.text.trim()||!Number.isSafeInteger(r.i)||i&&r.i<=runs[i-1].i)||normal(runs.map(r=>r.text).join(''))!==normal(source)||typeof measure!=='function'||!Number.isFinite(rightLimit)||!Number.isFinite(placement?.y)||!Number.isFinite(placement?.size))return null;
  const protectedLiteralSequence=x=>[x.match(/\d+(?:[.,]\d+)*/gu)??[],x.match(/[®™]/gu)??[],printedEngineeringLiteralRanges(x).map(([a,b])=>normal(x.slice(a,b)))];
  if(!same(protectedLiteralSequence(source),protectedLiteralSequence(target)))return null;
  const retained=runs.filter(r=>literal(r.text.trim()));if(retained.length<2||!retained.some(r=>/^[A-Z]/u.test(r.text.trim())))return null;
  // Unique, exact printed anchors in source and target, ordered without
  // crossing any other literal. Standalone quantities and bullets remain native.
  let cursor=0,prior=0,editing=[],groups=[],ordered=[];
  const flush=end=>{
   if(!editing.length){if(target.slice(prior,end).trim())return false;return true;}
   const translated=target.slice(prior,end).trim();if(!translated||!/\p{Script=Han}/u.test(translated))return false;
   const q=editing.map(r=>r.bounds),scope=[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[2])),Math.max(...q.map(v=>v[3]))];
   groups.push({ordinal:groups.length,sourceOperators:editing.map(r=>r.i),target:translated,scope});ordered.push(translated);editing=[];return true;
  };
  for(const r of runs){
   const a=r.text.trim();if(!literal(a)){editing.push(r);continue;}
   // Never align a substring of a different printed identifier.
   const at=target.indexOf(a,cursor);if(at<0||target.indexOf(a,at+a.length)>=0||target.indexOf(a)!==at||normal(source).split(normal(a)).length!==2||
      /[A-Z0-9]/u.test(a[0])&&(at>0&&/[A-Z0-9_-]/u.test(target[at-1])||/[A-Z0-9_-]/u.test(target[at+a.length]??'')))return null;
   if(!flush(at))return null;ordered.push(a);cursor=prior=at+a.length;
  }
  if(!flush(target.length)||!groups.length||normal(ordered.join(''))!==normal(target))return null;
  const protectedScopes=retained.map(r=>r.bounds.slice()),toFlow=g=>({ordinal:g.ordinal,target:g.target,lines:[{scope:g.scope,placement:{...placement,x:g.scope[0]},ink:'#000000',traits:{bold:false,italic:false}}]});
  // A single translated connector between two original printed SKU
  // owners may occupy the measured native inter-owner whitespace corridor.
  // Keep the original baseline and never exceed the source font size. Any
  // actual retained ink or nonwhite backing in it still vetoes physical proof.
  if(Array.isArray(neighborScopes)&&neighborScopes.length&&neighborScopes.every(box)){
   for(const g of groups){
    if(g.sourceOperators.length!==1||!/^\p{Script=Han}$/u.test(g.target))continue;
    const at=runs.findIndex(r=>r.i===g.sourceOperators[0]),a=runs[at-1],b=runs[at+1];
    if(!a||!b||!retained.includes(a)||!retained.includes(b)||!(/^[A-Z]/u.test(a.text.trim())&&/^[A-Z]/u.test(b.text.trim())))continue;
    const left=a.bounds[2]+.75,right=b.bounds[0]-.75;if(left>=g.scope[0]||right<=g.scope[2])continue;
    let bottom=g.scope[1],top=g.scope[3];
    const above=neighborScopes.filter(q=>q[0]<right&&q[2]>left&&q[1]>=top),below=neighborScopes.filter(q=>q[0]<right&&q[2]>left&&q[3]<=bottom);
    if(above.length)top=Math.max(top,Math.min(...above.map(q=>q[1]))-.5);
    if(below.length)bottom=Math.min(bottom,Math.max(...below.map(q=>q[3]))+.5);
    const expanded=[left,bottom,right,top];
    if(!neighborScopes.some(q=>overlap(q,expanded))&&box(expanded))g.scope=expanded;
   }
  }
  let flow=planReviewedRoleTargetFlow(groups.map(toFlow),measure),extension=0;
  // A complete tiny fit is not necessarily the best valid fit. For the final
  // edited group only, search its measured unobstructed right corridor before
  // accepting smaller typography. The extension is exactly the minimum
  // rounded width required by actual glyph metrics, not an arbitrary margin
  // or font-size acceptance threshold. Every pixel is independently verified.
  const last=groups.at(-1),terminal=last.sourceOperators.at(-1)===runs.at(-1).i,originalScope=last.scope.slice(),currentSize=flow?.rows.find(r=>r.ordinal===last.ordinal)?.placement.size??0;
  if(terminal&&rightLimit>originalScope[2]){
   for(const size of geometryFitSizes(placement.size,{preferred:8,absoluteGrid:false,coordinateExtent:Math.max(...originalScope.map(Math.abs),Math.abs(rightLimit))})){
    if(size<=currentSize)break;
    const m=measure(last.target,size,{bold:false,italic:false});
    if(!m||![m.width,m.left,m.right,m.ascent,m.descent,m.carrier].every(Number.isFinite)||m.width<=0||m.carrier<=0||m.ascent+m.descent<=0)continue;
    const p={x:originalScope[0]+.75,y:placement.y},extra=Math.ceil(Math.max(0,p.x+Math.max(m.width,m.right,m.carrier)+.5-originalScope[2])*4)/4;
    if(extra<=0||originalScope[2]+extra>rightLimit||p.x-m.left<originalScope[0]+.5||p.y-m.descent<originalScope[1]+.5||p.y+m.ascent>originalScope[3]-.5||p.y-size*.2<originalScope[1]||p.y+size*.9>originalScope[3])continue;
    const expanded=[originalScope[0],originalScope[1],originalScope[2]+extra,originalScope[3]],added=[originalScope[2],originalScope[1],expanded[2],originalScope[3]];
    if(neighborScopes.some(q=>overlap(q,added))||protectedScopes.some(q=>overlap(q,expanded)))continue;
    last.scope=expanded;const candidate=planReviewedRoleTargetFlow(groups.map(toFlow),measure);
    const row=candidate?.rows.find(r=>r.ordinal===last.ordinal);
    if(row&&row.placement.size>currentSize){flow=candidate;extension=extra;break;}
    last.scope=originalScope.slice();
   }
  }
  if(!flow||groups.some(g=>protectedScopes.some(q=>overlap(q,g.scope))))return null;
  return {sourceOnly:true,paintAuthority:false,groups,retainedOperators:retained.map(r=>r.i),protectedScopes,extension,flow:{...flow,rows:flow.rows.map(r=>({...r,retainedNativeLiteral:true}))}};
 }catch{return null;}
}
// PDF.js may emit a distinct, physically measured whitespace item inside
// a Type3 carrier. Retain the real fragment, never synthesize a space or
// normalize a target, and prove the complete original prefix unchanged.
// Preview has no searchable carrier. Preserve the exact complete native
// transcript of the clean original in two independently rendered visible frames.
export function proveReviewedDamagedVisibleNativeSequence(clean,visible,repeat){
 try{const bound=f=>Array.isArray(f?.items)&&Array.isArray(f.rawItems)&&f.rawItems.every(item=>Array.isArray(item)&&item.length===4&&typeof item[0]==='string'&&item[0].length>0)&&same(f.items,f.rawItems.filter(item=>item[0].trim()));
 return clean!==visible&&visible!==repeat&&clean!==repeat&&[clean,visible,repeat].every(bound)&&same(clean.rawItems,visible.rawItems)&&same(clean.rawItems,repeat.rawItems)&&same(clean.items,visible.items)&&same(clean.items,repeat.items);}catch{return false;}
}
export function proveNativeLogicalRoleCarrierSequence(clean,visible,final,rows,onRefusal){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return false;};
 try{
  const bound=f=>Array.isArray(f?.items)&&Array.isArray(f.rawItems)&&f.rawItems.every(item=>Array.isArray(item)&&item.length===4&&typeof item[0]==='string'&&item[0].length>0)&&same(f.items,f.rawItems.filter(item=>item[0].trim()));
  if(![clean,visible,final].every(bound)||!Array.isArray(rows)||!rows.length||rows.length>24)return hold('native-shape');
  if(!same(clean.items,visible.items)||!same(clean.rawItems,visible.rawItems))return hold('visible-native-changed');
  if(!same(clean.rawItems,final.rawItems.slice(0,clean.rawItems.length)))return hold('original-native-changed');
  const additions=final.rawItems.slice(clean.rawItems.length);let at=0;
  for(const [i,row] of rows.entries()){
   const {localized,placement:p,measure}=row??{};
   if(typeof localized!=='string'||!localized.trim()||localized.length>96||typeof measure!=='function'||![p?.x,p?.y,p?.size].every(Number.isFinite)||p.size<=0)return hold('carrier-row-shape');
   let text='',advance=0,first=null,last=null;
   while(at<additions.length&&text!==localized){
    const item=additions[at++];if(!Array.isArray(item)||item.length!==4)return hold('carrier-fragment-shape');
    const [part,tr,w,h]=item;
    if(typeof part!=='string'||!part.length||!localized.startsWith(text+part))return hold('carrier-text');
    if(!Array.isArray(tr)||tr.length!==6||!tr.every(Number.isFinite)||![w,h].every(Number.isFinite)||w<=0||
       [p.size,0,0,p.size,p.x+advance,p.y].some((n,j)=>Math.abs(tr[j]-n)>.08))return hold('carrier-fragment-position');
    const widths=Array.from(part,ch=>Math.round(measure(ch)*1000));
    if(widths.some(n=>!Number.isFinite(n)||n<110||n>1800))return hold('carrier-fragment-advance');
    const expected=widths.reduce((n,v)=>n+v,0)*p.size/1000;
    if(Math.abs(w-expected)>.08)return hold('carrier-fragment-advance');
    first??=item;last=item;text+=part;advance+=expected;
   }
   if(!first||text!==localized)return hold('carrier-text-incomplete');
   // Entire concatenated group must still have one and only one actual
   // candidate owner using the previous strict scope/transform verifier.
   const actualAdvance=last[1][4]+last[2]-first[1][4];
   if(Math.abs(actualAdvance-advance)>.16||carrierOwner([text,first[1],actualAdvance,first[3]],rows,0)!==i)return hold('carrier-owner');
  }
  if(at!==additions.length)return hold('carrier-extra');
  return true;
 }catch{return hold('carrier-exception');}
}
// The actual source omission must be branded. Both full-document graph
// preservation and native target transcript are checked independently of
// the visible painter. Any failure stays held, including unsupported fonts.
export async function prepareReviewedLogicalRolePhysicalCandidate(options={}){return prepareLogicalRoleCandidate(options,false);}
const damagedCarriers=new WeakMap(),damagedPreviews=new WeakMap(),damagedScales=Object.freeze([1,1.8,2.7,4,5]);
export async function prepareReviewedDamagedLogicalRolePreview(options={}){
 if(!await nativeReviewedDamagedPageOmissionCurrent(options.omission,options.source)){try{options.onStage?.('carrier-omission-current-held');}catch{}return null;}
 return prepareLogicalRoleCandidate(options,true,true);
}
export async function prepareReviewedDamagedLogicalRoleCarrier(options={}){
 if(!await nativeReviewedDamagedPageOmissionCurrent(options.omission,options.source))return null;
 return prepareLogicalRoleCandidate(options,true);
}
// Distinct genuine current logical-role carrier brand: composition readers
// use the exact independently rendered source/clean/visible/final layers,
// never impersonate a regular singleton worker receipt.
export function reviewedDamagedLogicalRoleHostCurrent(token){
 const r=damagedCarriers.get(token);if(!r?.valid)return false;try{return r.valid=r.sync()===true;}catch{return r.valid=false;}
}
export function readReviewedDamagedLogicalRoleJoinParts(token,source){
 const r=damagedCarriers.get(token);if(!r||r.source!==source||!reviewedDamagedLogicalRoleHostCurrent(token))return null;
 const current=()=>reviewedDamagedLogicalRoleHostCurrent(token);return Object.freeze({role:'reviewed-damaged-logical-carrier',sourceSHA:token.binding.sourceSha,pages:Object.freeze([token.binding.pageNumber]),current,readParts:()=>current()?[{page:token.binding.pageNumber,clean:copyReviewedFixedBytes(r.clean),visible:copyReviewedFixedBytes(r.visible),final:copyReviewedFixedBytes(r.sealed)}]:null});
}
export function readReviewedDamagedLogicalRoleSamePageLayers(token,source,page){
 const r=damagedCarriers.get(token);if(!r||r.source!==source||token.binding.pageNumber!==page||!reviewedDamagedLogicalRoleHostCurrent(token))return null;
 const current=()=>reviewedDamagedLogicalRoleHostCurrent(token);return Object.freeze({role:'reviewed-damaged-logical-carrier',page,sourceSHA:token.binding.sourceSha,cleanSHA:token.binding.cleanSha,finalSHA:token.binding.finalSha,scopes:token.binding.scopes,selectedOperators:r.selectedOperators,selectedRawSHAs:r.selectedRawSHAs,readClean:()=>current()?copyReviewedFixedBytes(r.clean):null,readFinal:()=>current()?copyReviewedFixedBytes(r.sealed):null,current});
}
// Physical line fragments are never repeated whole-group translations.
// All actual used slots must correspond to exactly one planned fragment;
// the complete target occurs once in the independent group metadata.
export function reviewedDamagedCarrierRowsForPlan(groups,plan){
 try{const rows=[],whole=[],used=new Set();let slot=0;
  for(const g of groups){const groupRows=[];for(const [line,l] of g.lines.entries()){
   const s=plan.slots[slot++];if(!s||!same(s.scope,l.scope)||typeof s.used!=='boolean'||s.ink!==l.ink)return null;
   const hits=plan.rows.filter(r=>r.ordinal===g.ordinal&&same(r.box,l.scope));
   if(hits.length!==(s.used?1:0)||hits.some(r=>used.has(r)||typeof r.localized!=='string'||!r.localized.length))return null;
   for(const h of hits)used.add(h);const fragment=hits[0]?.localized??null;
   const row=Object.freeze({ordinal:g.ordinal,line,scope:Object.freeze(l.scope.slice()),translation:fragment,used:s.used,targetSHA:g.targetSHA});rows.push(row);groupRows.push(row);
  }
   if(groupRows.filter(r=>r.used).map(r=>r.translation).join('')!==g.target)return null;
   whole.push(Object.freeze({ordinal:g.ordinal,target:g.target,targetSHA:g.targetSHA}));
  }
  if(slot!==plan.slots.length||used.size!==plan.rows.length)return null;
  return Object.freeze({rows:Object.freeze(rows),groups:Object.freeze(whole)});
 }catch{return null;}
}
function reviewedAdaptiveCarrierRowsForPlan(groups,plan,omission,source){
 try{if(!reviewedDamagedAdaptivePaintPlanCurrent(plan,groups,omission,source))return null;
 const rows=[],whole=[];for(const g of groups){const owner=plan.owners.find(o=>o.ordinal===g.ordinal);if(!owner)return null;const selected=plan.rows.slice(owner.start,owner.end);
 if(selected.map(r=>r.localized).join('')!==g.target||selected.some(r=>r.ordinal!==g.ordinal))return null;
 for(const [line,r] of selected.entries())rows.push(Object.freeze({ordinal:g.ordinal,line,scope:r.box,translation:r.localized,used:true,targetSHA:g.targetSHA}));
 whole.push(Object.freeze({ordinal:g.ordinal,target:g.target,targetSHA:g.targetSHA,sourceScopes:owner.sourceScopes,targetScopes:owner.targetScopes}));
 }return rows.length===plan.rows.length&&reviewedDamagedAdaptivePaintPlanCurrent(plan,groups,omission,source)?Object.freeze({rows:Object.freeze(rows),groups:Object.freeze(whole)}):null;
 }catch{return null;}
}
export function readReviewedDamagedLogicalRoleHost(token,source){
 const r=damagedCarriers.get(token);if(!r||r.source!==source||!reviewedDamagedLogicalRoleHostCurrent(token))return null;
 const current=()=>reviewedDamagedLogicalRoleHostCurrent(token);return Object.freeze({binding:token.binding,rows:r.rows,groups:r.groups,current,read:()=>current()?copyReviewedFixedBytes(r.sealed):null,token});
}
export async function readReviewedDamagedLogicalRoleCarrier(token,source){
 const r=damagedCarriers.get(token);if(!r||source!==r.source||!await r.live())return null;
 return Object.freeze({binding:token.binding,read:async()=>await r.live()?copyReviewedFixedBytes(r.sealed):null,current:r.live});
}
export function readReviewedDamagedLogicalRolePreviewHost(token,source){
 try{const r=damagedPreviews.get(token);if(!r||r.source!==source||!r.current())return null;
 return Object.freeze({binding:token.binding,rows:r.rows,groups:r.groups,current:r.current,read:()=>!r.direct&&r.current()?copyReviewedFixedBytes(r.sealed):null,...(r.direct?{readFrame:()=>r.current()?Object.freeze({w:r.direct.w,h:r.direct.h,transform:r.direct.transform,pixels:copyReviewedFixedBytes(r.sealed)}):null}:{}),previewOnly:true});}catch{return null;}
}
export async function verifyReviewedDamagedLogicalRoleCarrierPreview(options={}){
 return verifyDamagedDisplayFrame(damagedCarriers.get(options.token),options);
}
export async function verifyReviewedDamagedLogicalRoleVisiblePreview(options={}){
 return verifyDamagedDisplayFrame(damagedPreviews.get(options.token),options);
}
async function verifyDamagedDisplayFrame(r,{source,before,after}){
 try{const p=r?.reopen.get(r.displayScale??1);if(!r||source!==r.source||!p||!await r.live()||before===after||before.width!==p.w||after.width!==p.w||before.height!==p.h||after.height!==p.h)return false;
  const read=c=>{const ctx=c.getContext('2d',{willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();if(attrs?.alpha!==true||attrs.colorSpace!=='srgb')throw Error('host-preview-raster-context');const data=ctx.getImageData(0,0,p.w,p.h).data;if(!reviewedFixedBytes(data,true))throw Error('fixed-pixels');return data;};
  const a=read(before),b=read(after);if(a.length!==p.w*p.h*4||b.length!==a.length||a.buffer===b.buffer)return false;
  const sa=copyReviewedFixedBytes(a,true),sb=copyReviewedFixedBytes(b,true);
  if(await hash(sa)!==p.sourcePixelsSHA||await hash(sb)!==p.pixelsSHA||!await r.live()||await hash(read(before))!==p.sourcePixelsSHA||await hash(read(after))!==p.pixelsSHA||!await r.live())return false;
  return equalReviewedFixedBytes(copyReviewedFixedBytes(read(before),true),sa)&&equalReviewedFixedBytes(copyReviewedFixedBytes(read(after),true),sb);
 }catch{return false;}
}
export async function verifyReviewedDamagedLogicalRoleCarrierReopen({token,source,output,open,createCanvas,signal}={}){
 try{const r=damagedCarriers.get(token);if(!r||source!==r.source||!reviewedFixedBytes(output)||!await r.live()||await hash(output)!==token.binding.sha||!await r.live())return false;
 const current=async()=>!signal?.aborted&&await r.live()&&equalReviewedFixedBytes(output,r.sealed);
 if(!await current())return false;const actual=copyReviewedFixedBytes(output);if(!await current())return false;for(const scale of damagedScales){
  if(!await current())return false;
  const page=await readReviewedSingletonHostPageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),actual,token.binding.pageNumber,createCanvas,signal,scale);
  if(!page||page.renders.length!==1||!await current())return false;
  const frame=page.renders[0],expected=r.reopen.get(scale);
  if(!expected||frame.w!==expected.w||frame.h!==expected.h||await hash(frame.pixels)!==expected.pixelsSHA||await hash(new TextEncoder().encode(JSON.stringify(page.rawItems)))!==expected.textSHA||!await current())return false;
 }return await hash(actual)===token.binding.sha&&await current();}catch{return false;}
}
// Direct Canvas candidate proof. The two actual glyph-tile renders must be
// independently captured from one exact source-bound plan; callers of this
// pixel kernel alone only get diagnostics, never a host/Save capability.
// All source and candidate frames are exact full-page actual pixels.
// In pinned browser PDF.js, a premultiplied glyph channel and the
// separately rendered black alpha may each round once. Actual hosted
// deterministic RGBA proves maximum two integer levels (local max one).
// Only the partial-coverage pixel of a genuine raw-authenticated layer
// can use that two-step envelope; no tolerance for opaque/zero/exterior.
// Derive the number of actual PDF.js half-resampling stages plus its
// final image draw from exact projected tile dimensions. At most the two
// empirically proved integer quantization steps receive a wider envelope;
// more stages never silently increase it.
function glyphLayerQuantizationRounds(t,q){
 let w=t.width,h=t.height,ws=Math.max(w/q[2],1),hs=Math.max(h/q[3],1),rounds=1;
 while((ws>2&&w>1)||(hs>2&&h>1)){const W=ws>2&&w>1?Math.ceil(w/2):w,H=hs>2&&h>1?Math.ceil(h/2):h;ws/=w/W;hs/=h/H;w=W;h=H;rounds++;}
 return Math.min(rounds,2);
}
export function reviewedGlyphLayerColorPixel(coverage,ink,color,rounds=2){
 if((rounds!==1&&rounds!==2)||!Number.isSafeInteger(coverage)||coverage<0||coverage>255||!Array.isArray(ink)||ink.length!==3||!Array.isArray(color)||color.length!==3||![...ink,...color].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=255))return null;
 if(coverage===0)return color.every((v,j)=>v===ink[j])?'ink':null;
 if(coverage===255)return color.every(v=>v===255)?'white':null;
 // Each 8-bit resampling/compose step can quantize independently
 // by half a level. The black coverage measurement and color channel
 // each have the same finite half-step budget; propagate the former
 // through the exact authored ink affine mixture before applying the
 // latter. Clamp to actual authored color and white, not arbitrary RGB.
 const half=rounds/2,lower=Math.max(0,coverage-half),upper=Math.min(255,coverage+half);
 if(color.some((v,j)=>{const k=ink[j],lo=Math.max(k,Math.ceil(k+(255-k)*lower/255-half)),hi=Math.min(255,Math.floor(k+(255-k)*upper/255+half));return v<lo||v>hi;}))return null;
 if(color.every(v=>v===255))return 'unpainted-edge';
 return 'ink';
}
// The raw-authenticated RGB/SMask PDF and three independent actual
// same-renderer color frames establish authored color, not a quantized
// estimate from the separate black coverage image. Keep strict opaque
// color and white-edge support. This helper grants no layer authority.
export function reviewedRawGlyphLayerColorPixel(coverage,ink,colors,rounds){
 if(!Array.isArray(colors)||colors.length!==3||colors.some(c=>!Array.isArray(c)||c.length!==3||!c.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=255)||!same(c,colors[0])))return null;
 const color=colors[0],estimate=reviewedGlyphLayerColorPixel(coverage,ink,color,rounds);
 if(estimate)return estimate;
 if((rounds!==1&&rounds!==2)||!Number.isSafeInteger(coverage)||coverage<=0||coverage>=255||!Array.isArray(ink)||ink.length!==3||!ink.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=255)||color.every(v=>v===255))return null;
 // An independently sampled authored color must still be one
 // physically possible mixture of that exact raw RGB with white.
 // Intersect all three inverse channel intervals, using only the
 // finite half-step quantization derived from actual tile sampling.
 // The black layer independently establishes actual shape/support;
 // its separately rounded coverage is not an RGB channel oracle.
 let lower=0,upper=1;const half=rounds/2;
 for(let j=0;j<3;j++){const k=ink[j],v=color[j];if(v<k||v>255)return null;if(k===255){if(v!==255)return null;continue;}lower=Math.max(lower,(v-k-half)/(255-k));upper=Math.min(upper,(v-k+half)/(255-k));}
 if(lower>upper||upper<=0||lower>=1)return null;
 return 'raw-partial';
}
// Authored foreground on arbitrary exact background, not a brightness
// heuristic. Independent raw RGB+alpha and same-renderer color frames
// require physically possible single-opacity mixture; the separate raw
// mask establishes support and exact opaque/zero endpoints.
export function reviewedRawBackgroundGlyphColorPixel(coverage,ink,background,colors,rounds){
 if((rounds!==1&&rounds!==2)||!Number.isSafeInteger(coverage)||coverage<0||coverage>255||![ink,background].every(c=>Array.isArray(c)&&c.length===3&&c.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=255))||same(ink,background)||!Array.isArray(colors)||colors.length!==3||colors.some(c=>!Array.isArray(c)||c.length!==3||!c.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=255)||!same(c,colors[0])))return null;
 const color=colors[0];if(coverage===0)return same(color,ink)?'ink':null;if(coverage===255)return same(color,background)?'background':null;
 const half=rounds/2;let lower=0,upper=1;
 for(let j=0;j<3;j++){const a=ink[j],b=background[j],v=color[j],n=b-a;if(v<Math.min(a,b)||v>Math.max(a,b))return null;if(n===0){if(v!==a)return null;continue;}const p=(v-a-half)/n,q=(v-a+half)/n;lower=Math.max(lower,Math.min(p,q));upper=Math.min(upper,Math.max(p,q));}
 if(lower>upper||upper<=0||lower>=1&&!same(color,background))return null;
 if(same(color,background))return lower<=(coverage+half)/255&&upper>=(coverage-half)/255?'unpainted-edge':null;
 return 'ink';
}
const directGlyphLayerFrames=new WeakSet();
export function proveReviewedDamagedDirectCanvas({layers=null,original,clean,actualTiles,independentTiles,sourceScopes,targetScopes,sourceInks,protectedSource,sourceBackgrounds=null,targetBackgrounds=null,createCanvas,current=()=>false,onRefusal}={}){
 const note=reason=>{try{onRefusal?.(reason);}catch{}};let valid=true;
 try{
  if(!independentNativeParagraphFrames([original,clean])||typeof createCanvas!=='function'||typeof current!=='function'||!Array.isArray(actualTiles)||!Array.isArray(independentTiles)||!actualTiles.length||actualTiles.length!==independentTiles.length||actualTiles.length>24||actualTiles.length!==targetScopes?.length)return null;
  const w=original.w,h=original.h;if(w!==clean.w||h!==clean.h||w<1||h<1||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||!Number.isSafeInteger(w*h*4)||original.pixels.length!==w*h*4||clean.pixels.length!==w*h*4)return null;
  const typed=Object.getPrototypeOf(Uint8ClampedArray.prototype),get=k=>Object.getOwnPropertyDescriptor(typed,k).get,buffer=get('buffer'),offset=get('byteOffset'),length=get('byteLength');
  const view=p=>reviewedFixedBytes(p,true)?new Uint8Array(buffer.call(p),offset.call(p),length.call(p)):null;
  const snapshotFrame=f=>({ref:f,pixels:f.pixels,point:f.point,w:f.w,h:f.h,sealed:copyReviewedFixedBytes(f.pixels,true)});
  if(layers!==null&&(!directGlyphLayerFrames.has(layers)||!independentNativeParagraphFrames([original,clean,...layers])||layers.some(f=>f.w!==w||f.h!==h||!same(f.viewportTransform,original.viewportTransform))))return null;
  const colored=sourceBackgrounds!==null||targetBackgrounds!==null;if(colored&&(!layers||layers.length!==5||!Array.isArray(sourceBackgrounds)||sourceBackgrounds.length!==sourceScopes?.length||!Array.isArray(targetBackgrounds)||targetBackgrounds.length!==targetScopes?.length||[...sourceBackgrounds,...targetBackgrounds].some(v=>typeof v!=='string'||!/^#[0-9a-f]{6}$/u.test(v))))return null;if(!colored&&layers&&layers.length!==4)return null;
  const frames=[snapshotFrame(original),snapshotFrame(clean),...(layers??[]).map(snapshotFrame)],frameCurrent=()=>frames.every(f=>f.ref.pixels===f.pixels&&f.ref.point===f.point&&f.ref.w===f.w&&f.ref.h===f.h&&equalReviewedFixedBytes(view(f.pixels),f.sealed));
  const tileSeal=t=>{if(!t||!reviewedFixedBytes(t.alpha)||!Number.isSafeInteger(t.width)||!Number.isSafeInteger(t.height)||t.width<1||t.height<1||!Number.isSafeInteger(t.width*t.height*4)||t.alpha.length!==t.width*t.height||![t.x,t.y,t.drawWidth,t.drawHeight].every(Number.isFinite)||t.drawWidth!==t.width/4||t.drawHeight!==t.height/4||!/^#[0-9a-f]{6}$/u.test(t.ink))throw Error('direct-tile');
   return {ref:t,width:t.width,height:t.height,x:t.x,y:t.y,drawWidth:t.drawWidth,drawHeight:t.drawHeight,ink:t.ink,alphaRef:t.alpha,alpha:copyReviewedFixedBytes(t.alpha)};};
  const a=actualTiles.map(tileSeal),b=independentTiles.map(tileSeal),geometry=t=>[t.width,t.height,t.x,t.y,t.drawWidth,t.drawHeight,t.ink];
  if(a.some((t,i)=>t.ref===b[i].ref||t.alphaRef.buffer===b[i].alphaRef.buffer||!same(geometry(t),geometry(b[i]))||!equalReviewedFixedBytes(t.alpha,b[i].alpha)))return null;
  const all=[...a,...b],bytesSeen=new Set(all.map(t=>t.alphaRef.buffer));if(bytesSeen.size!==all.length)return null;
  // An actual PDF.js source/clean readback already owns the private
  // immutable affine viewport geometry. Coordinate multiplication itself
  // cannot invoke a renderer or mutate pixels; retain full byte/current
  // fences at the real callbacks and final proof, not at each pure point.
  // Unbranded/foreign/different transforms keep the old independent path.
  const sourceGeometry=readReviewedVisiblePreviewFrameGeometry(original),cleanGeometry=readReviewedVisiblePreviewFrameGeometry(clean),transform=sourceGeometry?.transform;
  const affine=sourceGeometry&&cleanGeometry&&Array.isArray(transform)&&transform.length===6&&transform.every(Number.isFinite)&&same(transform,cleanGeometry.transform)&&sourceGeometry.current()&&cleanGeometry.current()?Object.freeze(transform.slice()):null;
  const geometryCurrent=()=>!affine||sourceGeometry.current()===true&&cleanGeometry.current()===true&&same(sourceGeometry.transform,affine)&&same(cleanGeometry.transform,affine);
  const qStamp=JSON.stringify([sourceScopes,targetScopes,sourceInks,protectedSource,sourceBackgrounds,targetBackgrounds]),
   still=()=>valid&&geometryCurrent()&&frameCurrent()&&qStamp===JSON.stringify([sourceScopes,targetScopes,sourceInks,protectedSource,sourceBackgrounds,targetBackgrounds])&&a.every((t,i)=>actualTiles[i]===t.ref)&&b.every((t,i)=>independentTiles[i]===t.ref)&&all.every(t=>same(geometry(t),geometry(t.ref))&&t.ref.alpha===t.alphaRef&&equalReviewedFixedBytes(t.alphaRef,t.alpha));
  const live=()=>{try{return valid=still()&&current()===true&&still();}catch{return valid=false;}};
  if(!live())return null;
  const seen=new WeakSet();
  const canvas=(x,y)=>{const c=createCanvas(x,y);if(!still()||!c||c.width!==x||c.height!==y||seen.has(c))throw Error('direct-canvas');seen.add(c);
   const g=c.getContext('2d',{willReadFrequently:true,alpha:true,colorSpace:'srgb'}),attrs=g?.getContextAttributes?.();if(attrs?.alpha!==true||attrs.colorSpace!=='srgb'||!still())throw Error('direct-context');return [c,g];};
  const read=(g,x,y)=>{const p=g.getImageData(0,0,x,y).data;if(!reviewedFixedBytes(p,true)||p.length!==x*y*4||!still())throw Error('direct-pixels');return p;};
  const project=(x,y)=>{if(affine){const [a,b,c,d,e,f]=affine,p=[x*a+y*c+e,x*b+y*d+f];if(!geometryCurrent()||!p.every(Number.isFinite))throw Error('direct-geometry');return p;}
   const p=frames[0].point(x,y);if(!still())throw Error('direct-geometry');const q=frames[1].point(x,y);if(!still()||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!same(p,q))throw Error('direct-geometry');return p;};
  const projected=a.map(t=>{const A=project(t.x,t.y+t.drawHeight),B=project(t.x+t.drawWidth,t.y);if(A[0]<0||A[1]<0||B[0]>w||B[1]>h||A[0]>=B[0]||A[1]>=B[1])throw Error('direct-geometry');return [A[0],A[1],B[0]-A[0],B[1]-A[1]];});
  function compose(tiles,black=false){
   let stage;try{const [c,g]=canvas(w,h);stage=c;const data=g.createImageData(w,h);if(!still())return null;data.data.set(frames[1].sealed);g.putImageData(data,0,0);if(!still())return null;
    if(!equalReviewedFixedBytes(view(read(g,w,h)),frames[1].sealed)||!live())return null;
    for(const [i,t] of tiles.entries()){let tile;try{const [c2,g2]=canvas(t.width,t.height);tile=c2;const image=g2.createImageData(t.width,t.height);if(!still())return null;const rgb=black?[0,0,0]:t.ink.slice(1).match(/../gu).map(v=>parseInt(v,16));
     for(let k=0;k<t.alpha.length;k++){image.data[k*4]=rgb[0];image.data[k*4+1]=rgb[1];image.data[k*4+2]=rgb[2];image.data[k*4+3]=t.alpha[k];}
     g2.putImageData(image,0,0);if(!still())return null;const raw=read(g2,t.width,t.height);if(!t.alpha.every((v,k)=>raw[k*4+3]===v&&(v!==255||rgb.every((c,j)=>raw[k*4+j]===c)))||!still())return null;
     g.drawImage(c2,...projected[i]);if(!still())return null;
    }finally{if(tile){tile.width=tile.height=1;if(!still())valid=false;}}}
    const pixels=new Uint8ClampedArray(copyReviewedFixedBytes(read(g,w,h),true));if(!live())return null;return {w,h,pixels,point:frames[0].point};
   }finally{if(stage){stage.width=stage.height=1;if(!still())valid=false;}}
  }
  const composeLayer=i=>{
   // Layer was actually rendered by the same PDF.js engine as final
   // export. Transfer only real nonwhite authored pixels onto the exact
   // independently read clean white target area; never a rectangular fill.
   const source=frames[i+2].sealed,out=new Uint8ClampedArray(frames[1].sealed),baseline=colored?frames[6].sealed:null;
   if(colored&&i===3)return live()?{w,h,pixels:new Uint8ClampedArray(source),point:frames[0].point}:null;
   for(let k=0;k<source.length;k+=4){if(source[k+3]!==255||baseline&&baseline[k+3]!==255)return null;
    const bg=baseline?[baseline[k],baseline[k+1],baseline[k+2]]:[255,255,255];
    if(bg.every((v,j)=>source[k+j]===v))continue;
    if(!bg.every((v,j)=>out[k+j]===v)||out[k+3]!==255)return null;out[k]=source[k];out[k+1]=source[k+1];out[k+2]=source[k+2];}
   return live()?{w,h,pixels:out,point:frames[0].point}:null;
  };
  const candidate=layers?composeLayer(0):compose(a),visible=layers?composeLayer(1):compose(b),expected=layers?composeLayer(2):compose(b),mask=layers?composeLayer(3):compose(b,true);
  if(!candidate||!visible||!expected||!mask||!live()||!independentNativeParagraphFrames([original,clean,candidate,visible,expected,mask])){note('layer-compose-held');return null;}
  // The black mask is independently painted from the second actual
  // glyph alpha. Prove the resulting authored color, not merely three
  // canvases sharing a common wrong hue. Opaque core RGB is exact; partial
  // alpha permits only one integer-rounding step of the black-mask mix.
  const rgba=a.map(t=>t.ink.slice(1).match(/../gu).map(v=>parseInt(v,16))),regions=targetScopes.map(q=>{const A=project(q[0],q[3]),B=project(q[2],q[1]);return [Math.floor(A[0]),Math.floor(A[1]),Math.ceil(B[0]),Math.ceil(B[1])];});
  for(let i=0;i<mask.pixels.length;i+=4){
   const m=mask.pixels[i],base=clean.pixels;if(colored?m===255&&mask.pixels[i+1]===255&&mask.pixels[i+2]===255&&mask.pixels[i+3]===255:m===base[i]&&mask.pixels[i+1]===base[i+1]&&mask.pixels[i+2]===base[i+2]&&mask.pixels[i+3]===base[i+3])continue;
   if(m!==mask.pixels[i+1]||m!==mask.pixels[i+2]||mask.pixels[i+3]!==255){note('layer-mask-white-held');return null;}
   const x=i/4%w,y=Math.floor(i/4/w),owners=regions.flatMap((q,j)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]?[j]:[]);if(owners.length!==1){note('layer-mask-owner-held');return null;}
   const ink=rgba[owners[0]],bg=colored?targetBackgrounds[owners[0]].slice(1).match(/../gu).map(v=>parseInt(v,16)):[255,255,255];
   if(!bg.every((v,j)=>base[i+j]===v)||colored&&!bg.every((v,j)=>frames[6].sealed[i+j]===v)){note('layer-background-held');return null;}
   if(layers){
    const colors=[candidate,visible,expected].map(f=>[f.pixels[i],f.pixels[i+1],f.pixels[i+2]]);
    if(colors.some(c=>!same(c,colors[0]))){note('layer-color-repeat-held');return null;}
    const rounds=glyphLayerQuantizationRounds(a[owners[0]],projected[owners[0]]),verdict=colored?reviewedRawBackgroundGlyphColorPixel(m,ink,bg,colors,rounds):reviewedRawGlyphLayerColorPixel(m,ink,colors,rounds);if(!verdict){note(m===0?'layer-authored-opaque-color-held':colors[0].every(v=>v===255)?'layer-authored-white-edge-held':'layer-authored-color-held');return null;}
    // Black-only one/three alpha-code edge samples that all independent
    // authored color frames genuinely round to clean white are not
    // visible paint. Keep actual raw rendered black layer unchanged in
    // its sealed frame, and use white only in the compositor coverage
    // view (never change any actual candidate pixel).
    if(verdict==='unpainted-edge'){mask.pixels[i]=mask.pixels[i+1]=mask.pixels[i+2]=255;}
   }else for(const frame of [candidate,visible,expected])for(let j=0;j<3;j++){const v=frame.pixels[i+j],exact=Math.round(ink[j]+(255-ink[j])*m/255);if(m===0?v!==ink[j]:Math.abs(v-exact)>1)return null;}
  }
  const input={original,clean,expected,candidate,sourceScopes,targetScopes,protectedSource},proof=colored?proveReviewedDamagedBackgroundCompositorScale(input,sourceInks,{visible,mask,sourceBackgrounds,targetBackgrounds},reason=>note('compositor-'+reason)):proveReviewedDamagedAdaptiveCompositorScale(input,sourceInks,{visible,mask},reason=>note('compositor-'+reason),layers!==null);
  return proof&&live()?Object.freeze({candidate,proof,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
async function prepareLogicalRoleCandidate({source,omission,open,OPS,createCanvas,signal,onStage,onStyleHold,prepareDefaultFonts,displayScale=1}={},damaged,previewOnly=false){
 const stage=(s,detail)=>{try{onStage?.(s,detail);}catch{}},live=async()=>!signal?.aborted&&await (damaged?nativeReviewedDamagedPageOmissionCurrent:nativeLogicalRolePageOmissionCurrent)(omission,source);
 try{
  if(typeof createCanvas!=='function'||typeof open!=='function'||!damaged&&typeof prepareDefaultFonts!=='function'||previewOnly&&(!Number.isFinite(displayScale)||displayScale<=0)){if(previewOnly)stage('carrier-input-held');return null;}if(!await live()){if(previewOnly)stage('carrier-omission-current-held');return null;}
  stage('source-style');
  // Reviewed damaged Preview already explicitly opens its original
  // in disableFontFace proof mode. Keep the genuine same open identity
  // for its private style inspection; all other callers keep old wrappers.
  const styleOpen=damaged&&previewOnly?open:(b,extra={})=>open(b,{...extra,disableFontFace:true});
  const groups=await readNativeLogicalRolePaintInputs(omission,source,styleOpen,OPS,damaged&&previewOnly?onStyleHold:undefined,damaged&&previewOnly?stage:undefined);
  if(!groups||groups.some(g=>g.lines.some(l=>l.traits.italic))||groups.some(g=>g.background)&&!previewOnly||!await live())return null;
  stage('target-fit');let measureCanvas;
  let plan,retainedFrames=null,adaptive=false;
  const pageNumber=omission.binding.pageNumber,clean=omission.bytes;
  try{
   measureCanvas=createCanvas(8,8);const ctx=measureCanvas.getContext('2d');
   plan=planReviewedRoleTargetFlow(groups,(text,size,tr,segments)=>{
    if(damaged){
     const q=measureReviewedLogicalRoleOpticalRow({context:ctx,text,points:size,traits:tr,segments,previewOnly});if(!q)return null;const m=q.actual;
     return {width:m.width/4,left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4,carrier:q.carrier};
    }
    if(segments){let width=0,left=Infinity,right=-Infinity,ascent=0,descent=0,carrier=0;for(const s of segments){
     ctx.font=(s.traits.italic?'italic ':'')+(s.traits.bold?'bold ':'')+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';const m=ctx.measureText(s.text);
     left=Math.min(left,width-m.actualBoundingBoxLeft);right=Math.max(right,width+m.actualBoundingBoxRight);ascent=Math.max(ascent,m.actualBoundingBoxAscent);descent=Math.max(descent,m.actualBoundingBoxDescent);width+=m.width;carrier+=[...s.text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    }return {width,left:-left,right,ascent,descent,carrier};}
    ctx.font=(tr.italic?'italic ':'')+(tr.bold?'bold ':'')+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   },{opticalRaster:damaged});
   if(damaged&&previewOnly){
    const fixedPlan=plan;
    const opener=b=>open(b,{disableFontFace:false,fontExtraProperties:true});
    stage('adaptive-role-flow-original');const a=await readReviewedVisiblePreviewPageAtScale(opener,source,pageNumber,createCanvas,signal,displayScale);if(!a||!await live())return null;
    stage('adaptive-role-flow-clean');const b=await readReviewedVisiblePreviewPageAtScale(opener,clean,pageNumber,createCanvas,signal,displayScale);
    if(!b||a.rotation!==0||b.rotation!==0||a.pages!==b.pages||!same(a.view,b.view)||a.renders.length!==1||b.renders.length!==1||!independentNativeParagraphFrames([a.renders[0],b.renders[0]])||!await live())return null;
    stage('adaptive-role-flow-plan');
    plan=await prepareReviewedDamagedAdaptivePaintPlan({groups,omission,source,before:a.renders[0],clean:b.renders[0],page:a.view,measure:(text,size,style)=>{
     const q=measureReviewedLogicalRoleOpticalRow({context:ctx,text,points:size,traits:style,previewOnly:true});if(!q)return null;const m=q.actual;
     return {width:m.width/4,left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};
    },current:()=>!signal?.aborted});
    if(!await live())return null;
    if(plan&&reviewedDamagedAdaptivePaintPlanCurrent(plan,groups,omission,source)){adaptive=true;stage('adaptive-role-flow-current');}
    else if(fixedPlan&&!groups.some(g=>g.background))plan=fixedPlan;else return null;
    retainedFrames={a,b};
   }
  }finally{if(measureCanvas)measureCanvas.width=measureCanvas.height=1;}
  if(!plan||!await live())return null;
  // Each member independently excludes every protected region including the
  // other selected members. Intersection retains common protected content;
  // selected-member ownership and full exterior are checked separately.
  const protectedSource=groups[0].protectedSource.filter(q=>groups.every(g=>g.protectedSource.some(p=>same(p,q))));
  stage('visible');
  const rows=plan.rows.map(r=>({...r,createCanvas}));
  const authoredInk=damaged?await captureReviewedDamagedAuthoredInkRows({groups,rows,omission,source,...(adaptive?{adaptivePlan:plan}:{})}):undefined;if(damaged&&!authoredInk){stage('visible-authored-row-held');return null;}
  if(damaged&&previewOnly){
   // Interactive Preview never builds candidate/reference PDFs. The native
   // source omission already has an independent raw graph proof. Read the
   // real original and clean page once, compose two independent actual
   // optical glyph renders, and prove the full source/target/foreign frame.
   const opener=b=>open(b,{disableFontFace:false,fontExtraProperties:true});
   const read=async(data,role)=>{stage('preview-read-'+role);const p=await readReviewedVisiblePreviewPageAtScale(opener,data,pageNumber,createCanvas,signal,displayScale);return reviewedDamagedAuthoredInkRowsCurrent(authoredInk)&&await live()?p:null;};
   const a=retainedFrames?.a??await read(source,'original'),b=a&&(retainedFrames?.b??await read(clean,'clean'));
   if(!a||!b||a.rotation!==0||b.rotation!==0||a.pages!==b.pages||!same(a.view,b.view)||a.renders.length!==1||b.renders.length!==1||!independentNativeParagraphFrames([a.renders[0],b.renders[0]])||!same(a.renders[0].viewportTransform,b.renders[0].viewportTransform)||!a.renders[0].viewportTransform||!await live())return null;
   const combinedVisibility=await readReviewedDamagedCombinedVisibility(omission,source);if(!await live())return null;
   if(combinedVisibility){const h=await read(combinedVisibility,'combined-hidden');if(!h||h.pages!==b.pages||h.rotation!==b.rotation||!same(h.view,b.view)||h.renders.length!==1||!independentNativeParagraphFrames([h.renders[0],b.renders[0]])||h.renders[0].w!==b.renders[0].w||h.renders[0].h!==b.renders[0].h||!reviewedFixedBytes(h.renders[0].pixels,true)||!reviewedFixedBytes(b.renders[0].pixels,true)||!equalReviewedFixedBytes(copyReviewedFixedBytes(h.renders[0].pixels,true),copyReviewedFixedBytes(b.renders[0].pixels,true)))return null;}
   const opts={omissionPdf:clean,omissionSha:omission.binding.sha,pageNumber,displayRotation:0,rows,signal,reviewedDamagedAuthoredInk:authoredInk,reviewedDamagedPreviewOnly:true,onStage:s=>stage(s)};
   stage('direct-canvas-glyphs');const first=await paintReviewedDamagedCanvasTiles(opts);if(!first||!await live())return null;
   stage('direct-canvas-independent-glyphs');const second=await paintReviewedDamagedCanvasTiles(opts);if(!second||first===second||!same(first.rows,second.rows)||!await live())return null;
   const actualTiles=readReviewedDamagedCanvasTiles(first,authoredInk),independentTiles=readReviewedDamagedCanvasTiles(second,authoredInk);
   if(!actualTiles||!independentTiles||!await live())return null;
   const sourceScopes=adaptive?plan.sourceScopes:plan.slots.map(s=>s.scope),sourceInks=adaptive?plan.sourceInks:plan.slots.map(s=>s.ink),targetScopes=adaptive?plan.targetScopes:plan.rows.map(r=>r.box);
   const backgrounds=plan.backgrounds?.map(r=>({box:r.box,ink:r.ink}))??[],colored=backgrounds.length>0;stage('direct-canvas-glyph-layer');const layer=await prepareReviewedDirectGlyphLayerPdf({actualTiles,independentTiles,view:a.view,backgrounds,signal,current:()=>!signal?.aborted&&reviewedDamagedAuthoredInkRowsCurrent(authoredInk),onRefusal:reason=>stage("direct-canvas-glyph-layer-"+reason+"-held")});if(!layer||!await live())return null;
   const layerReadbacks=await readReviewedVisibleGlyphLayerPagesAtScale({open:opener,bytes:layer.bytes,createCanvas,signal,scale:displayScale,colored,current:async()=>layer.current()&&await live()});
   if(!layerReadbacks||layerReadbacks.some(q=>q.pages!==(colored?4:3)||q.rotation!==0||!same(q.view,a.view)||q.renders.length!==1||q.rawItems.length!==0||!same(q.renders[0].viewportTransform,a.renders[0].viewportTransform))||!layer.current()||!await live()){stage("direct-canvas-glyph-layer-render-held");return null;}
   const layerFrames=layerReadbacks.map(q=>q.renders[0]);
   const layers=Object.freeze(layerFrames);directGlyphLayerFrames.add(layers);stage('direct-canvas-glyph-layer-current');
   stage('direct-canvas-pixel-proof');const actual=proveReviewedDamagedDirectCanvas({layers,original:a.renders[0],clean:b.renders[0],actualTiles,independentTiles,sourceScopes,targetScopes,sourceInks,protectedSource,...(colored?{sourceBackgrounds:plan.sourceBackgrounds,targetBackgrounds:plan.targetBackgrounds}:{}),createCanvas,current:()=>!signal?.aborted&&layer.current(),onRefusal:reason=>stage('direct-canvas-'+reason)});directGlyphLayerFrames.delete(layers);
   if(!actual||!await live())return null;
   const frame=actual.candidate,sealed=copyReviewedFixedBytes(frame.pixels,true),before=copyReviewedFixedBytes(a.renders[0].pixels,true),sourcePixelsSHA=await hash(before),pixelsSHA=await hash(sealed),transform=Object.freeze(a.renders[0].viewportTransform.slice());
   const physical=adaptive?reviewedAdaptiveCarrierRowsForPlan(groups,plan,omission,source):reviewedDamagedCarrierRowsForPlan(groups,plan);
   if(!physical||!reviewedDamagedAuthoredInkRowsCurrent(authoredInk)||!await live()||!equalReviewedFixedBytes(copyReviewedFixedBytes(frame.pixels,true),sealed)||!equalReviewedFixedBytes(copyReviewedFixedBytes(a.renders[0].pixels,true),before))return null;
   const typed=Object.getPrototypeOf(Uint8ClampedArray.prototype),get=k=>Object.getOwnPropertyDescriptor(typed,k).get,buf=get('buffer'),off=get('byteOffset'),len=get('byteLength'),raw=frame.pixels;
   let valid=true;const current=()=>{try{return valid=valid&&!signal?.aborted&&frame.pixels===raw&&reviewedFixedBytes(raw,true)&&reviewedDamagedAuthoredInkRowsCurrent(authoredInk)&&frame.pixels===raw&&equalReviewedFixedBytes(new Uint8Array(buf.call(raw),off.call(raw),len.call(raw)),sealed);}catch{return valid=false;}};
   const layoutRows=Object.freeze(first.rows.map((p,i)=>Object.freeze({ordinal:rows[i].ordinal,box:p.box,localized:p.localized,placement:p.placement,ink:rows[i].ink,traits:Object.freeze({...rows[i].traits}),segments:readReviewedDamagedAuthoredInkSegments(authoredInk,rows[i]),targetSHA:groups.find(g=>g.ordinal===rows[i].ordinal)?.targetSHA})));
   if(layoutRows.some(p=>!p.targetSHA||!p.segments)||!current())return null;
   const layout=Object.freeze({schema:'reviewed-damaged-direct-layout-v1',sourceSHA:omission.binding.sourceSha,cleanSHA:omission.binding.sha,pageNumber,rows:layoutRows,sourceScopes:Object.freeze(sourceScopes.map(q=>Object.freeze(q.slice()))),targetScopes:Object.freeze(targetScopes.map(q=>Object.freeze(q.slice())))});
   const layoutSHA=await hash(new TextEncoder().encode(JSON.stringify(layout)));if(!current()||!await live())return null;
   const token=Object.freeze({binding:Object.freeze({sourceSha:omission.binding.sourceSha,pageNumber,ordinals:omission.binding.ordinals,visibleSHA:pixelsSHA,layoutSHA,previewOnly:true,directCanvas:true,displayScale,saveAuthority:false})}),reopen=new Map([[displayScale,{w:frame.w,h:frame.h,sourcePixelsSHA,pixelsSHA}]]);
   if(!current())return null;damagedPreviews.set(token,{source,sealed,rows:physical.rows,groups:physical.groups,current,reopen,displayScale,direct:Object.freeze({w:frame.w,h:frame.h,transform,layout,first,authoredInk,omission,cleanRaw:Object.freeze(b.rawItems.map(item=>Object.freeze([item[0],Object.freeze(item[1].slice()),item[2],item[3]])))}),live:async()=>current()&&await live()&&current()});stage('direct-canvas-current');return current()?token:null;
  }
  const visible=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:omission.binding.sha,pageNumber,displayRotation:0,rows,signal,...(damaged?{reviewedDamagedAuthoredInk:authoredInk,reviewedDamagedPreviewOnly:previewOnly,onStage:s=>stage(s)}:{})});
  if(!visible||visible.rows.length!==plan.rows.length||!await live()){if(damaged)stage('visible-carrier-held');return null;}
  if(!previewOnly)stage('carrier');
  const final=previewOnly?null:await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:await hash(visible.visiblePdf),pageNumber,displayRotation:0,rows:visible.rows,signal});
  if(!previewOnly&&!final||!await live())return null;
  // A reviewed visible-only candidate gets the same independently parsed
  // actual clean/visible graph inside the authored raw-image witness.
  // Do not parse/hash the identical graph a second time. The ordinary
  // and full Save routes retain their existing independent graph order.
  let beforeVisible=null;
  if(!damaged||!previewOnly){
   stage('graph-visible');
   beforeVisible=await proveBoundedNativeRoleCarrierPreservation({clean,cleanSha:omission.binding.sha,candidate:visible.visiblePdf,selectedPage:pageNumber,current:()=>!signal?.aborted,onRefusal:reason=>stage('graph-visible-'+reason)});
   if(!beforeVisible||!await live())return null;
  }
  if(!previewOnly)stage('graph-carrier');
  const beforeFinal=previewOnly?null:await proveBoundedNativeRoleCarrierPreservation({clean,cleanSha:omission.binding.sha,candidate:final,selectedPage:pageNumber,current:()=>!signal?.aborted,onRefusal:reason=>stage('graph-carrier-'+reason)});
  if(!previewOnly&&!beforeFinal||!await live())return null;
  if(damaged){
   const combinedVisibility=await readReviewedDamagedCombinedVisibility(omission,source);if(!await live())return null;
   stage('authored-witness');const optical=await readReviewedDamagedOpticalTiles(visible,authoredInk);
   if(!optical||!await live())return null;
   const authored=await prepareNativeAuthoredColorWitness({clean,cleanSha:omission.binding.sha,pageNumber,tiles:optical.tiles,actualVisible:visible.visiblePdf,actualVisibleSha:optical.visibleSha,current:()=>!signal?.aborted&&reviewedDamagedAuthoredInkRowsCurrent(authoredInk),signal,...(previewOnly?{onStage:s=>stage(s),reuseSourceGraph:true}:{})});
   if(!authored?.current()||!await live())return null;
   if(previewOnly){if(authored.actualSha!==optical.visibleSha||!authored.current()||!await live())return null;beforeVisible=Object.freeze({candidateSHA:authored.actualSha});stage('graph-visible');if(!authored.current()||!await live())return null;}
   const pixels=[],reopen=new Map(),seenFrames=new WeakSet(),seenBuffers=new WeakSet();
   for(const [mode,disableFontFace] of previewOnly?[['default',false]]:[['outline',true],['default',false]])for(const scale of previewOnly?[displayScale]:damagedScales){
    if(!authored.current()||!await live())return null;const prefix='independent-'+mode+'-'+scale,opener=b=>open(b,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
    const reader=previewOnly?readReviewedVisiblePreviewPageAtScale:disableFontFace?readReviewedSingletonPageAtScale:readReviewedSingletonHostPageAtScale;
    const read=async(data,role)=>{stage(previewOnly?'preview-read-'+role:prefix+'-'+role);const r=await reader(opener,data,pageNumber,createCanvas,signal,scale,s=>stage(prefix+'-'+role+'-'+s));return authored.current()&&await live()?r:null;};
    const a=retainedFrames?.a??await read(source,'original');if(!a)return null;const b=retainedFrames?.b??await read(clean,'clean');if(!b||adaptive&&!reviewedDamagedAdaptivePaintPlanCurrent(plan,groups,omission,source))return null;
    if(combinedVisibility){const h=await read(combinedVisibility,'combined-hidden');if(!h||h.pages!==b.pages||h.rotation!==b.rotation||!same(h.view,b.view)||h.renders.length!==1||b.renders.length!==1||!independentNativeParagraphFrames([h.renders[0],b.renders[0]])||h.renders[0].w!==b.renders[0].w||h.renders[0].h!==b.renders[0].h||!reviewedFixedBytes(h.renders[0].pixels,true)||!reviewedFixedBytes(b.renders[0].pixels,true)||Uint8ClampedArray.prototype.some.call(h.renders[0].pixels,(v,i)=>v!==b.renders[0].pixels[i]))return null;}
    const v=await read(visible.visiblePdf,'visible');if(!v)return null;const f=await read(previewOnly?visible.visiblePdf:final,previewOnly?'visible-independent-repeat':'carrier');if(!f)return null;
    const e=await read(authored.expected,'authored-color');if(!e)return null;const m=await read(authored.mask,'authored-mask');if(!m)return null;
    if(a.rotation!==0||[b,v,f,e,m].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||!same(b.rawItems,e.rawItems)||!same(b.rawItems,m.rawItems)||(previewOnly?!proveReviewedDamagedVisibleNativeSequence(b,v,f):!proveNativeLogicalRoleCarrierSequence(b,v,f,visible.rows,reason=>stage(prefix+'-'+reason))))return null;
    const frames=[a,b,e,f,v,m].flatMap(x=>x.renders);if(frames.length!==6||!independentNativeParagraphFrames(frames))return null;
    for(const frame of frames){if(seenFrames.has(frame)||seenBuffers.has(frame.pixels.buffer))return null;seenFrames.add(frame);seenBuffers.add(frame.pixels.buffer);}
    const proof=adaptive?proveReviewedDamagedAdaptiveCompositorScale({original:frames[0],clean:frames[1],expected:frames[2],candidate:frames[3],sourceScopes:plan.sourceScopes,targetScopes:plan.targetScopes,protectedSource},plan.sourceInks,{visible:frames[4],mask:frames[5]},(reason,detail)=>stage(prefix+'-pixel-'+reason,detail)):proveNativeReviewedDamagedCompositorScale({original:frames[0],clean:frames[1],expected:frames[2],candidate:frames[3],scopes:plan.slots.map(s=>s.scope),used:plan.slots.map(s=>s.used),protectedSource},plan.slots.map(s=>s.ink),{visible:frames[4],mask:frames[5]},(reason,detail)=>stage(prefix+'-pixel-'+reason,detail));if(!proof||!await live())return null;
    if(previewOnly){stage('preview-pixel-proof-current');if(!await live())return null;}
    if(!disableFontFace){const frame=frames[3];reopen.set(scale,{w:frame.w,h:frame.h,sourcePixelsSHA:await hash(frames[0].pixels),pixelsSHA:await hash(frame.pixels),textSHA:await hash(new TextEncoder().encode(JSON.stringify(f.rawItems)))});}
    pixels.push(Object.freeze({mode,scale,...proof}));if(!await live())return null;
   }
   if(previewOnly){
    const sealed=copyReviewedFixedBytes(visible.visiblePdf),physical=adaptive?reviewedAdaptiveCarrierRowsForPlan(groups,plan,omission,source):reviewedDamagedCarrierRowsForPlan(groups,plan);
    if(!physical||pixels.length!==1||reopen.size!==1||await hash(sealed)!==beforeVisible.candidateSHA||!authored.current()||!await live()||!equalReviewedFixedBytes(visible.visiblePdf,sealed))return null;
    let valid=true;const current=()=>{try{return valid=valid&&!signal?.aborted&&reviewedDamagedAuthoredInkRowsCurrent(authoredInk)&&authored.current()&&equalReviewedFixedBytes(visible.visiblePdf,sealed);}catch{return valid=false;}};
    const token=Object.freeze({binding:Object.freeze({sourceSha:omission.binding.sourceSha,pageNumber,ordinals:omission.binding.ordinals,visibleSHA:beforeVisible.candidateSHA,previewOnly:true,displayScale,saveAuthority:false})});
    if(!current())return null;damagedPreviews.set(token,{source,sealed,rows:physical.rows,groups:physical.groups,current,reopen,displayScale,live:async()=>current()&&await live()&&current()});return token;
   }
   const sealedFinal=copyReviewedFixedBytes(final);
   if(pixels.length!==10||reopen.size!==5||await hash(sealedFinal)!==beforeFinal.candidateSHA||await hash(authored.expected)!==authored.expectedSha||await hash(authored.mask)!==authored.maskSha||!reviewedDamagedAuthoredInkRowsCurrent(authoredInk)||!authored.current()||!await live()||!equalReviewedFixedBytes(final,sealedFinal))return null;
   const selectedOperators=omission.binding.selectedOperatorGroups?.flat(),selectedRawSHAs=omission.binding.selectedRawSHAs?.flat();
   if(!selectedOperators?.length||selectedOperators.length!==new Set(selectedOperators).size||selectedRawSHAs?.length!==selectedOperators.length||selectedRawSHAs.some(h=>!/^[a-f0-9]{64}$/u.test(h)))return null;
   const token=Object.freeze({binding:Object.freeze({sourceSha:omission.binding.sourceSha,pageNumber,ordinals:omission.binding.ordinals,sha:beforeFinal.candidateSHA,finalSha:beforeFinal.candidateSHA,cleanSha:omission.binding.sha,visibleSHA:beforeVisible.candidateSHA,scopes:Object.freeze(plan.slots.map(s=>Object.freeze(s.scope.slice()))),used:Object.freeze(plan.slots.map(s=>s.used)),scales:damagedScales,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-exact-host-reopen'})});
   const physical=reviewedDamagedCarrierRowsForPlan(groups,plan);if(!physical)return null;
   const sync=()=>!signal?.aborted&&reviewedDamagedAuthoredInkRowsCurrent(authoredInk);
   const sealedClean=copyReviewedFixedBytes(clean),sealedVisible=copyReviewedFixedBytes(visible.visiblePdf);
   if(await hash(sealedClean)!==token.binding.cleanSha||await hash(sealedVisible)!==token.binding.visibleSHA||!sync()||!equalReviewedFixedBytes(clean,sealedClean)||!equalReviewedFixedBytes(visible.visiblePdf,sealedVisible)||!equalReviewedFixedBytes(final,sealedFinal))return null;
   damagedCarriers.set(token,{source,sealed:sealedFinal,clean:sealedClean,visible:sealedVisible,live,reopen,sync,valid:true,rows:physical.rows,groups:physical.groups,selectedOperators:Object.freeze(selectedOperators),selectedRawSHAs:Object.freeze(selectedRawSHAs)});return token;
  }
  const result=[],seenFrames=new WeakSet(),seenBuffers=new WeakSet();
  for(const [mode,disableFontFace] of [['default',false],['outline',true]]){
   stage('independent-'+mode);
   const opener=b=>open(b,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})}),read=async(data,role)=>{
    const prep=disableFontFace?undefined:async page=>prepareDefaultFonts(page,reason=>stage('independent-'+mode+'-'+role+'-'+reason));
    const result=await readPage(opener,data,pageNumber,createCanvas,signal,false,true,s=>stage('independent-'+mode+'-'+role+'-'+s),prep);return result;
   };
   const a=await read(source,'original');if(!a)return null;
   const b=await read(clean,'clean');if(!b)return null;
   const v=await read(visible.visiblePdf,'visible');if(!v)return null;
   const f=await read(final,'carrier');if(!f)return null;
   if(!await live()){stage('independent-'+mode+'-source-current');return null;}
   if(a.rotation!==0||[b,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))){stage('independent-'+mode+'-page-geometry');return null;}
   if(!proveNativeLogicalRoleCarrierSequence(b,v,f,visible.rows,reason=>stage('independent-'+mode+'-'+reason)))return null;
   if(!independentNativeParagraphFrames([a,b,v,f].flatMap(x=>x.renders))){stage('independent-'+mode+'-frame-identity');return null;}
   for(const frame of [a,b,v,f].flatMap(x=>x.renders)){
    if(seenFrames.has(frame)||seenBuffers.has(frame.pixels.buffer)){stage('independent-'+mode+'-frame-alias');return null;}
    seenFrames.add(frame);seenBuffers.add(frame.pixels.buffer);
   }
   for(const [i,scale] of [1,1.5].entries()){
    const proof=proveNativeLogicalRoleSourceInkRenderScale({original:a.renders[i],clean:b.renders[i],expected:v.renders[i],candidate:f.renders[i],scopes:plan.slots.map(s=>s.scope),used:plan.slots.map(s=>s.used),protectedSource},plan.slots.map(s=>s.ink),(reason,detail)=>stage('independent-'+mode+'-pixel-'+scale+'-'+reason,detail));
    // Protected regions were independently disjoint in original geometry;
    // every pixel outside the selected exact scopes remains byte-identical.
    if(!proof)return null;result.push({mode,scale,...proof});
   }
  }
  if(!await live()||await hash(final)!==beforeFinal.candidateSHA)return null;
  return {bytes:final,binding:{sourceSha:omission.binding.sourceSha,pageNumber,ordinals:omission.binding.ordinals,sha:beforeFinal.candidateSHA,pixels:result,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-save'}};
 }catch{return null;}
}

// Only an existing private direct-layout token can request this isolated
// build. It is not a document-wide or user-facing export authority.
export async function proveReviewedDamagedDirectLayoutSave({token,source,open,createCanvas,signal,onStage}={}){
 const stage=s=>{try{onStage?.(s);}catch{}};try{
 const r=damagedPreviews.get(token),d=r?.direct;if(!d||r.source!==source||typeof open!=='function'||typeof createCanvas!=='function'||!await r.live())return null;
 const clean=d.omission.bytes,pageNumber=token.binding.pageNumber,current=()=>!signal?.aborted&&r.current(),live=async()=>current()&&await r.live()&&current();
 stage('direct-save-layout');const built=await buildReviewedDamagedDirectSave({result:d.first,token:d.authoredInk,clean,cleanSha:d.layout.cleanSHA,pageNumber,current});if(!built||!await live()){stage('direct-save-layout-held');return null;}
 stage('direct-save-graph');const graph=await proveBoundedNativeRoleCarrierPreservation({clean,cleanSha:d.layout.cleanSHA,candidate:built.output,selectedPage:pageNumber,current});if(!graph||!await live()){stage('direct-save-graph-held');return null;}
 stage('direct-save-authored');const tiles=readReviewedDamagedCanvasTiles(d.first,d.authoredInk),raw=tiles&&await verifyReviewedDirectSaveImages({clean,output:built.output,tiles,pageNumber,hiddenText:built.text,searchRows:built.rows,current});if(!raw||!await live()){stage('direct-save-authored-held');return null;}
 stage('direct-save-reopen');const frame=await readReviewedVisiblePreviewPageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),built.output,pageNumber,createCanvas,signal,r.displayScale);
 if(!frame||frame.renders.length!==1||!same(frame.rawItems.slice(0,d.cleanRaw.length),d.cleanRaw)||!await live())return null;
 stage('direct-save-native-readback');if(!proveReviewedDirectSaveNativeReadback(d.cleanRaw,frame.rawItems,built.rows))return null;
 stage('direct-save-pixel');const f=frame.renders[0];if(f.w!==d.w||f.h!==d.h||!same(f.viewportTransform,d.transform)||!reviewedFixedBytes(f.pixels,true)||!equalReviewedFixedBytes(copyReviewedFixedBytes(f.pixels,true),r.sealed)||!await live())return null;
 const exactFrame=()=>f.w===d.w&&f.h===d.h&&same(f.viewportTransform,d.transform)&&reviewedFixedBytes(f.pixels,true)&&equalReviewedFixedBytes(copyReviewedFixedBytes(f.pixels,true),r.sealed)&&proveReviewedDirectSaveNativeReadback(d.cleanRaw,frame.rawItems,built.rows);
 const outputSHA=await hash(built.output);if(outputSHA!==graph.candidateSHA||!await live()||!exactFrame())return null;stage('direct-save-current');return current()&&exactFrame()?Object.freeze({layoutSHA:token.binding.layoutSHA,outputSHA,pixelSHA:token.binding.visibleSHA,searchableOwners:r.groups.length,searchableRows:built.rows.length,rawImageCount:raw.length,saveVerified:true,wholeDocumentSemanticAcceptance:false}):null;
 }catch{return null;}
}

export function proveReviewedDirectSaveNativeReadback(cleanRaw,finalRaw,rows){
 try{
  if(!Array.isArray(cleanRaw)||!Array.isArray(finalRaw)||!Array.isArray(rows)||!rows.length||!same(finalRaw.slice(0,cleanRaw.length),cleanRaw))return false;
  const additions=finalRaw.slice(cleanRaw.length);let at=0;
  for(const row of rows){
   const p=row.placement,chars=Array.from(row.localized),widths=row.advances;if(!Array.isArray(widths)||widths.length!==chars.length||widths.some(v=>!Number.isFinite(v)||v<=0))return false;
   // PDF.js actual Type3 text extraction omits leading/trailing ASCII
   // layout spaces and collapses repeated interior spaces. The separate
   // raw font/codes proof retains every exact original occurrence/advance.
   // Map each reported normalized character back to its real source span.
   let offset=0;const logical=[];
   for(let i=0;i<chars.length;){const start=offset,ch=chars[i];offset+=widths[i++];
    if(ch===' '){while(i<chars.length&&chars[i]===' ')offset+=widths[i++];if(!logical.length||i===chars.length)continue;}
    logical.push({ch,start,end:offset});
   }
   if(!logical.length)return false;
   let pos=0;while(pos<logical.length){const item=additions[at++];if(!Array.isArray(item)||item.length!==4)return false;const [part,tr,w]=item,actual=Array.from(part??'');
    if(!actual.length||pos+actual.length>logical.length||actual.some((ch,j)=>ch!==logical[pos+j].ch)||!Array.isArray(tr)||tr.length!==6||!tr.every(Number.isFinite)||!Number.isFinite(w)||w<=0)return false;
    const from=logical[pos].start,to=logical[pos+actual.length-1].end;
    if([p.size,0,0,p.size,p.x+from*p.size/1000,p.y].some((v,i)=>Math.abs(v-tr[i])>.08)||Math.abs(w-(to-from)*p.size/1000)>.08)return false;
    pos+=actual.length;
   }
  }
  return at===additions.length;
 }catch{return false;}
}
