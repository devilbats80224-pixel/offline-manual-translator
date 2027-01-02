import {readNativeRunInCelsiusPhysicalRows} from './native-run-in-celsius-source.mjs';
import {resolveOrdinaryWholeShowLine} from './ordinary-rendered-page-preview.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import approvedGeometry from './approved-native-target-geometry.json' with {type:'json'};
import {readAcceptedNativeBodyOccurrence,readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {prepareOrdinaryNativeSourceFacingFallback,retainedSourceFacingReasonAllowed,uniqueNativeSourceCue,groupRetainedNativeCalloutCandidates} from './ordinary-native-source-facing-fallback.mjs';
import {ordinarySourceStage,isRetainedPhysicalStage,ordinaryPhysicalFirstRefusalStage} from './ordinary-source-stage-diagnostic.mjs';
import {selectCurrentIntactOrdinaryReading} from './ordinary-current-intact-reading.mjs';
// Ordinary draft-only placement for exact authenticated recovered readings.
// One selected-only source render, retained actual source/host pixels. No
// mutation of raw native rows, learning, native worker/save authority.
import phrasePack from './public-technical-phrase-pack.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {prepareExactRecoveredRetainedBodyReading,prepareExactRecoveredRetainedGroups,prepareExactRetainedIntactReading} from './exact-recovered-retained-body-reading.mjs';
import {readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {captureCurrentLocalMultilineReadings} from './pdf-local-multiline-preview.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {readSplitClipNativeInput} from './native-split-clip-runtime.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage,nativeOwnedPrimaryLineIndicesForDocument,captureOrdinaryCurrentNativeOwnerRaw,captureNativeOwnedOrdinaryLineMemberships,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureBoundedNativeLogicalStyleTranscript,captureOrdinaryVisualLogicalSourceTranscript,ordinarySelectedShowHashes,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchRecoveredPhysicalLineShows,matchOwnedShiftedNativeLineShows} from './native-recovered-line-matching.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished,waitForCurrentNativeDisplayOperators} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter,bindAdaptiveRecoveredAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),compact=s=>s.normalize('NFC').replace(/\s/gu,''),contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],overlap=(a,b)=>a[0]<b[2]&&a[1]<b[3]&&b[0]<a[2]&&b[1]<a[3],union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const project=(q,v)=>{const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
// The source rectangle is an anchor, not a fixed target box. Expand only
// into actually vacant adjacent strips, to the measured target extent.
export function expandOrdinaryReadingSpace({initial,width,height,wantedWidth,wantedHeight,writable}={}){
 if(!rect(initial)||!initial.every(Number.isSafeInteger)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||initial[0]<0||initial[1]<0||initial[2]>width||initial[3]>height||typeof writable!=='function')return initial;
 const q=initial.slice(),column=x=>{for(let y=q[1];y<q[3];y++)if(!writable(x,y))return false;return true;},row=y=>{for(let x=q[0];x<q[2];x++)if(!writable(x,y))return false;return true;};
 // Prefer the native reading direction, then actual whitespace on the opposite side.
 const wantW=Math.max(q[2]-q[0],Math.ceil(wantedWidth)||0),wantH=typeof wantedHeight==='function'?wantedHeight:()=>wantedHeight;
 while(q[2]-q[0]<wantW){if(q[2]<width&&column(q[2]))q[2]++;else if(q[0]>0&&column(q[0]-1))q[0]--;else break;}
 const needH=Math.max(q[3]-q[1],Math.ceil(wantH(q[2]-q[0]))||0);
 while(q[3]-q[1]<needH){if(q[3]<height&&row(q[3]))q[3]++;else if(q[1]>0&&row(q[1]-1))q[1]--;else break;}
 return q;
}
// Adjacent source-photo caption uses measured ink dimensions and nearest
// actual free rectangle. No fixed gap list, fixed caption width or font.
export function nearestOrdinaryVacantBox({source,width,height,boxWidth,boxHeight,writable}={}){
 if(!rect(source)||![width,height,boxWidth,boxHeight].every(Number.isSafeInteger)||boxWidth<1||boxHeight<1||boxWidth>width||boxHeight>height||typeof writable!=='function')return null;
 const stride=width+1,free=new Uint32Array(stride*(height+1));for(let y=0;y<height;y++){let row=0;for(let x=0;x<width;x++){row+=Number(!writable(x,y));const k=(y+1)*stride+x+1;free[k]=free[k-stride]+row;}}
 const originX=(source[0]+source[2]-boxWidth)/2,originY=(source[1]+source[3]-boxHeight)/2;let best=Infinity,answer=null;
 for(let t=0;t+boxHeight<=height;t++){const y=Math.abs(t-originY);if(y>best)continue;const b=t+boxHeight;
  for(let l=0;l+boxWidth<=width;l++){const cost=y+Math.abs(l-originX);if(cost>=best)continue;const r=l+boxWidth;if(free[b*stride+r]-free[b*stride+l]-free[t*stride+r]+free[t*stride+l]===0){answer=[l,t,r,b];best=cost;}}
 }return answer;
}

// Natural CJK line wrapping keeps each printed ASCII identifier/brand
// intact. Never split a SKU to satisfy a source-derived display width.
export function exactOrdinaryReadingLineTokens(text){
 if(typeof text!=='string')return [];
 return text.match(/[\p{Script=Latin}\d][\p{Script=Latin}\d®™._+\/-]*|[^]/gu)??[];
}
// Mixed source inks are meaningful for unchanged printed identifiers. Only
// exact consecutive authored SHOW text may carry a non-prose ink to a unique
// occurrence of that literal in the approved target. No color inference from
// translated words, ambiguous duplicate literals, or neighboring source.
export function exactApprovedTargetInkPlan(lines,target){
 if(!Array.isArray(lines)||!lines.length||typeof target!=='string'||!target)return null;
 const rows=lines.flat(),valid=r=>typeof r?.text==='string'&&/^#[0-9a-f]{6}$/iu.test(r.ink??'');
 if(!rows.length||!rows.every(valid))return null;
 const inks=new Set(rows.map(r=>r.ink));if(inks.size===1)return {base:rows[0].ink,spans:[]};
 const runs=lines.flatMap(line=>{const out=[];for(const r of line){const last=out.at(-1);if(last?.ink===r.ink)last.text+=r.text;else out.push({...r});}return out;});
 const literal=s=>/^[A-Z][A-Z0-9._+/-]*[0-9][A-Z0-9._+/-]*$/u.test(s);
 const prose=new Set(runs.filter(r=>!literal(r.text)).map(r=>r.ink));if(prose.size!==1)return null;
 const base=[...prose][0],spans=[];
 for(const r of runs){if(r.ink===base)continue;if(!literal(r.text))return null;const start=target.indexOf(r.text);
  if(start<0||target.indexOf(r.text,start+1)>=0||spans.some(s=>s.start<start+r.text.length&&start<s.end))return null;
  spans.push({start,end:start+r.text.length,ink:r.ink});}
 return {base,spans:spans.sort((a,b)=>a.start-b.start)};
}
// Native text extraction can expand Latin presentation ligatures while
// the actual SHOW transcript preserves their Unicode glyph names. This
// narrowly expands only those seven Latin forms for a second exact
// *ordinary* source comparison; damaged glyphs and all other characters
// remain as printed. Actual operator IDs and bounds are unchanged.
export function matchOrdinaryRecoveredLatinLine(rows,scope,original){
 const direct=matchBoundedNativeLineShows(rows,scope,original);if(direct?.length)return direct;
 if(!Array.isArray(rows)||typeof original!=='string'||!rows.some(r=>/[\uFB00-\uFB06]/u.test(r?.text??'')))return direct;
 return matchBoundedNativeLineShows(rows.map(r=>({...r,text:typeof r.text==='string'?r.text.replace(/[\uFB00-\uFB06]/gu,ch=>ch.normalize('NFKC')):r.text})),scope,original);
}
// Ordinary source-only omission may encounter an overlapping foreign
// text *envelope* (e.g. a native superscript below a previous line).
// Never relax target placement, raster, annotation, vector/current marks,
// or strict authority. Prove the actual connected source ink is entirely
// within the selected owner's own SHOW supports, reaches a nonforeign
// part of that owner, and disappears against the same clean white backing.
// An actual touching foreign glyph, unknown backing or changed host fails.
export function retainedNativeFringeComponent({x,y,width,height,old,clean,host,supports,foreign,blocked,ink,cache=new Map()}={}){
 try{
  if(![x,y,width,height].every(Number.isSafeInteger)||x<0||y<0||x>=width||y>=height||![old,clean,host].every(v=>v?.length===width*height*4)||!supports?.length||typeof foreign!=='function'||typeof blocked!=='function')return false;
  const key=y*width+x;if(cache.has(key))return cache.get(key);
  const white=[255,255,255,255],seen=new Set(),todo=[key],own=(a,b)=>supports.some(q=>contains(q,a,b));let exclusive=false,valid=true;
  while(todo.length){const n=todo.pop();if(seen.has(n))continue;const a=n%width,b=Math.floor(n/width),k=n*4,p=old.subarray(k,k+4);if(eq(p,white))continue;
   seen.add(n);
   if(!own(a,b)||blocked(a,b)||!eq(clean.subarray(k,k+4),white)||!retainedSourceInkBlend(p,white,ink)||!(eq(host.subarray(k,k+4),p)||eq(host.subarray(k,k+4),white))){valid=false;break;}
   if(!foreign(a,b))exclusive=true;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=a+dx,yy=b+dy;if((dx||dy)&&xx>=0&&xx<width&&yy>=0&&yy<height)todo.push(yy*width+xx);}
  }
  valid=valid&&exclusive&&seen.has(key);if(valid)for(const n of seen)cache.set(n,true);else cache.set(key,false);
  return valid;
 }catch{return false;}
}
// Ordinary retained native line: a real raised/lowered printed literal can
// extend the precise source owner only after independent raw/SHOW proof.
// This adds no style, paint or Save authority.
export function resolveOrdinaryRetainedShiftedLine({rows,scope,line,raw,indices,view,current}={}){
 try{
  if(current?.()!==true||!rect(scope)||!rect(view))return null;
  let refusal,detail;const old=matchBoundedNativeLineShows(rows,scope,line.text,{microIdentity:true,onRefusal:(a,b)=>{refusal=a;detail=b;}});
  if(old?.length!==0||refusal!=='m7'||detail!=='n10')return null;
  const proof=matchOwnedShiftedNativeLineShows(rows,scope,line,raw,indices),q=proof?.scope;
  return q&&rect(q)&&q[0]>=view[0]&&q[1]>=view[1]&&q[2]<=view[2]&&q[3]<=view[3]&&current()===true?proof:null;
 }catch{return null;}
}
// Consume only the actually returned source-authored role sequence. A
// stale, missing or foreign role cannot be replaced with a guessed style.
export function readOrdinaryRetainedShiftedStyle(proof,lines){
 try{
  if(proof?.current()!==true||!Array.isArray(proof.roles)||!Array.isArray(lines)||!lines.length)return null;
  const ids=lines.flatMap(l=>l.ids).sort((a,b)=>a-b);
  if(!ids.length||new Set(ids).size!==ids.length||!same(ids,proof.roles.map(r=>r.index)))return null;
  const table=new Map(proof.roles.map(r=>[r.index,r])),styles=lines.map(l=>l.ids.map(i=>table.get(i)));
  return styles.every(line=>line.length&&line.every(v=>v&&/^#[0-9a-f]{6}$/iu.test(v.ink)&&typeof v.bold==='boolean'&&typeof v.italic==='boolean')&&new Set(line.map(v=>v.ink)).size===1)&&proof.current()===true?styles:null;
 }catch{return null;}
}
export function retainedSourceInkBlend(p,b,ink){if(!p||!b||!ink||p.length!==4||b.length!==4||ink.length!==3||[...p,...b,...ink].some(x=>!Number.isInteger(x)||x<0||x>255)||p[3]!==255||b[3]!==255)return false;const channel=[0,1,2].sort((x,y)=>Math.abs(ink[y]-b[y])-Math.abs(ink[x]-b[x]))[0],den=ink[channel]-b[channel];if(Math.abs(den)<20)return false;const a=(p[channel]-b[channel])/den;if(a<0||a>1)return false;return [0,1,2].every(c=>Math.abs(p[c]-Math.round(b[c]+a*(ink[c]-b[c])))<=1);}
// Source SHOW bounds describe advance/baseline, not all visible glyph ink.
// A measured selected-clean fringe can extend that support only along the
// actual connected source component, within its current authored scope.
// No size/pixel threshold, foreign owner erasure, or guessed clean color.
export function collectRetainedSelectedSourceFringe({width:W,height:H,scope:s,supports,other,old,clean,host,backing,localBacking=false,ink,selected,protectedAt}={}){
 try{
  if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||![old,clean,host].every(a=>a instanceof Uint8ClampedArray&&a.length===W*H*4)||!rect(s)||!s.every(Number.isSafeInteger)||!Array.isArray(supports)||!supports.length||!supports.every(rect)||!Array.isArray(other)||!other.every(rect)||(!localBacking&&(backing?.length!==4||backing[3]!==255))||!Array.isArray(selected)||!selected.length||typeof protectedAt!=='function')return null;
  const seed=new Set(),atBacking=k=>localBacking?clean.subarray(k,k+4):backing,isSource=(k,x,y)=>{const b=atBacking(k),p=old.subarray(k,k+4),h=host.subarray(k,k+4);return !protectedAt(x,y)&&!other.some(q=>contains(q,x,y))&&eq(clean.subarray(k,k+4),b)&&retainedSourceInkBlend(p,b,ink)&&!eq(p,b)&&(eq(h,p)||eq(h,b));};
  for(const pair of selected){const k=pair?.[0],x=k/4%W,y=Math.floor(k/4/W);if(k!==pair?.[1]||!Number.isSafeInteger(k)||k%4||k<0||k>=old.length||!supports.some(q=>contains(q,x,y))||!isSource(k,x,y))return null;seed.add(k/4);}
  const fringe=new Set();
  for(let y=Math.max(0,s[1]);y<Math.min(H,s[3]);y++)for(let x=Math.max(0,s[0]);x<Math.min(W,s[2]);x++){
   if(supports.some(q=>contains(q,x,y))||other.some(q=>contains(q,x,y))||protectedAt(x,y))continue;
   const k=(y*W+x)*4;if(eq(old.subarray(k,k+4),atBacking(k)))continue;
   if(!isSource(k,x,y))return null;fringe.add(k/4);
  }
  // Visit fringe components that touch an independently selected genuine
  // source glyph. Disconnected leftover ink remains held.
  const todo=[],visited=new Set(),neighbors=n=>{const x=n%W,y=Math.floor(n/W),out=[];for(let j=Math.max(0,y-1);j<=Math.min(H-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(W-1,x+1);i++)if(i!==x||j!==y)out.push(j*W+i);return out;};
  for(const n of fringe)if(neighbors(n).some(k=>seed.has(k))){visited.add(n);todo.push(n);}
  for(let i=0;i<todo.length;i++)for(const n of neighbors(todo[i]))if(fringe.has(n)&&!visited.has(n)){visited.add(n);todo.push(n);}
  if(visited.size!==fringe.size)return null;
  const ordered=[...fringe].sort((a,b)=>a-b),extra=[];for(const n of ordered){const x=n%W,y=Math.floor(n/W),last=extra.at(-1);if(last&&last[1]===y&&last[2]===x)last[2]++;else extra.push([x,y,x+1,y+1]);}
  return {deltas:ordered.map(n=>[n*4,n*4]),supports:extra};
 }catch{return null;}
}
// The selected native SHOW and its clean counterfactual jointly own the
// actual changed pixels, not a rectangular flat background. Unchanged
// source pixels are never transferred; mixed/foreign/host differences and
// unconnected fringe stay refused. Caller retains the current scene lease.
export function collectRetainedSelectedSourceDelta({width:W,height:H,scope,supports,other,old,clean,host,ink,protectedAt,sourceProtectedAt,sourceProtectionReason=()=> 'protected-source-foreign'}={}){
 const refuse=reason=>({reason,deltas:[],fringeSupports:[]});
 try{
  if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||![old,clean,host].every(a=>a instanceof Uint8ClampedArray&&a.length===W*H*4)||!rect(scope)||!scope.every(Number.isSafeInteger)||!Array.isArray(supports)||!supports.length||!supports.every(rect)||!Array.isArray(other)||!other.every(rect)||typeof protectedAt!=='function'||typeof sourceProtectedAt!=='function')return refuse('protected-source-geometry');
  if(other.some(s=>supports.some(q=>overlap(s,q))))return refuse('protected-source-shared-owner');
  const q=union(supports),selected=[];
  for(let y=Math.max(0,q[1]);y<Math.min(H,q[3]);y++)for(let x=Math.max(0,q[0]);x<Math.min(W,q[2]);x++){
   if(!supports.some(s=>contains(s,x,y)))continue;
   const k=(y*W+x)*4,p=old.subarray(k,k+4),b=clean.subarray(k,k+4),h=host.subarray(k,k+4);
   if(eq(p,b))continue;
   if(b[3]!==255)return refuse('protected-source-opacity');
   if(sourceProtectedAt(x,y))return refuse(sourceProtectionReason(x,y));
   if(!retainedSourceInkBlend(p,b,ink))return refuse('protected-source-ink');
   if(!eq(h,p)&&!eq(h,b))return refuse('protected-source-host');
   selected.push([k,k]);
  }
  if(!selected.length)return refuse('protected-source-no-delta');
  const fringe=collectRetainedSelectedSourceFringe({width:W,height:H,scope,supports,other,old,clean,host,localBacking:true,ink,selected,protectedAt:(x,y)=>supports.some(s=>contains(s,x,y))?sourceProtectedAt(x,y):protectedAt(x,y)});
  if(!fringe)return refuse('protected-source-fringe');
  return {reason:null,deltas:[...selected,...fringe.deltas],fringeSupports:fringe.supports};
 }catch{return refuse('protected-source-geometry');}
}
const white=(d,k)=>d[k]===255&&d[k+1]===255&&d[k+2]===255&&d[k+3]===255;
// Capture only the actual union of source glyph supports and authored target
// bounds. The private final buffer is copied, so later callers cannot change
// a receipt. This is ordinary mounted preview only, not a Save/native token.
export function captureOrdinaryMountedOwnerScopes({host,final,before=null,original=null,placements,current}={}){
 try{
  const W=host?.canvas?.width,H=host?.canvas?.height;if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||final?.length!==W*H*4||!Array.isArray(placements)||!placements.length||typeof current!=='function'||!current())return null;
  const receipts=new Map();
  for(const p of placements){
   if(!Number.isSafeInteger(p.ordinal)||receipts.has(p.ordinal)||!p.sourceSupports?.length||!p.boxes?.length)return null;
   const scopes=[...p.sourceSupports,...p.boxes];if(scopes.some(q=>!rect(q)||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>W||q[3]>H))return null;
   const [l,t,r,b]=union(scopes),w=r-l,h=b-t,mask=new Uint8Array(w*h);
   // One local readback per owner rather than one canvas call per original
   // SHOW. Check only the exact union; unrelated pixels in its rectangular
   // readback envelope are deliberately ignored.
   for(const q of scopes)for(let y=q[1];y<q[3];y++)mask.fill(1,(y-t)*w+q[0]-l,(y-t)*w+q[2]-l);
   const capture=plane=>{const bytes=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++){const at=((t+y)*W+l)*4;bytes.set(plane.subarray(at,at+w*4),y*w*4);}return bytes;};
   const expected=capture(final),originalExpected=before&&original?.length===W*H*4?capture(original):null;
   if(before&&!originalExpected)return null;
   const matches=(data,bytes)=>{for(let k=0;k<mask.length;k++)if(mask[k])for(let c=0;c<4;c++)if(data[4*k+c]!==bytes[4*k+c])return false;return true;};let active=true;
   receipts.set(p.ordinal,()=>{try{return active=active&&host.canvas.width===W&&host.canvas.height===H&&matches(host.getImageData(l,t,w,h).data,expected)&&(!originalExpected||before.width===W&&before.height===H&&matches(before.getContext('2d').getImageData(l,t,w,h).data,originalExpected));}catch{return active=false;}});
  }
  let sourceLive=true;const validSource=()=>{try{return sourceLive=sourceLive&&current();}catch{return sourceLive=false;}};const ownerCurrent=ordinal=>validSource()&&receipts.get(ordinal)?.()===true;
  return Object.freeze({ownerCurrent,current:()=>validSource()&&[...receipts.values()].map(check=>check()).every(Boolean),visualDraftOnly:true,saveAuthority:false});
 }catch{return null;}
}
// Route admission only for a current already proved atomic-primary host.
// The caller's independent actual viewport witness stays the authority.
// No generic display-page or unrelated carrier may borrow this route.
function atomicOrdinaryRemainder({displayPage,displayRows,atomicStart,scopedDirect,ownerFootprints,verifyProtectedOwners,width,height}={}){
 try{
  if(displayPage?.atomicPrimary!==true||displayPage.page!==atomicStart?.section?.p||!atomicStart?.current?.()||!Array.isArray(atomicStart.units)||!atomicStart.units.length||!Array.isArray(displayRows)||!displayRows.length||!Array.isArray(displayPage.rows)||displayPage.rows.length!==displayRows.length||displayPage.rows.some((r,i)=>r!==displayRows[i])||!Array.isArray(scopedDirect?.ranges)||scopedDirect.ranges.length!==displayRows.length||!Array.isArray(ownerFootprints)||!ownerFootprints.length||typeof verifyProtectedOwners!=='function')return null;
  const owned=new Set(atomicStart.units);if(displayRows.some(r=>r.kind!=='atomic-primary'||!owned.has(r.unit)||r.current?.()!==true)||atomicStart.units.some(u=>!displayRows.some(r=>r.unit===u)))return null;
  const boxes=[...scopedDirect.ranges,...ownerFootprints].map(q=>Object.freeze(q.slice()));if(boxes.some(q=>!rect(q)||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>width||q[3]>height))return null;
  let active=true;const current=()=>{try{return active=active&&atomicStart.current()===true&&displayRows.every(r=>r.current()===true);}catch{return active=false;}};
  const postCommit=()=>{try{return active=active&&verifyProtectedOwners()===true;}catch{return active=false;}};
  return Object.freeze({protectedBoxes:Object.freeze(boxes),owns:u=>owned.has(u),current,postCommit});
 }catch{return null;}
}
// Existing standalone admission keeps its independent actual pixel witness.
export function currentAtomicOrdinaryRemainder(args){
 try{const route=atomicOrdinaryRemainder(args);return route&&args.verifyProtectedOwners()===true?route:null;}catch{return null;}
}
// The ordinary composer previously checked the same atomic pre-body witness
// twice with an observer between. Perform exactly one current pixel check
// AFTER the boundary observer, then construct the route synchronously.
// No caller-supplied boolean or stale witness can bypass the actual callback.
export function inspectAtomicOrdinaryProtectedBoundary(args){
 try{
  const protectedCurrent=typeof args?.verifyProtectedOwners==='function'&&args.verifyProtectedOwners()===true;
  return Object.freeze({protectedCurrent,remainder:protectedCurrent?atomicOrdinaryRemainder(args):null});
 }catch{return Object.freeze({protectedCurrent:false,remainder:null});}
}
// A non-atomic native display can coexist with exact disjoint ordinary
// source owners. Same independently verified actual protected pixels,
// selected source session, and current display rows; no native-owner waiver.
export function currentProtectedOrdinaryRemainder({section,displayRows,protectedBoxes,verifyProtectedOwners,current,width,height}={}){
 try{
  if(!Array.isArray(section?.units)||!Array.isArray(displayRows)||!displayRows.length||typeof current!=='function'||typeof verifyProtectedOwners!=='function'||!current()||!verifyProtectedOwners()||!Array.isArray(protectedBoxes)||!protectedBoxes.length||protectedBoxes.some(q=>!rect(q)||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>width||q[3]>height))return null;
  const rows=displayRows.slice(),units=section.units,owned=new Set(rows.map(r=>r.unit));if(owned.has(undefined)||[...owned].some(u=>!units.includes(u))||rows.some(r=>r.current?.()!==true))return null;
  const boxes=Object.freeze(protectedBoxes.map(q=>Object.freeze(q.slice())));let active=true;const live=()=>{try{return active=active&&current()===true&&section.units===units&&rows.length===displayRows.length&&rows.every((r,i)=>displayRows[i]===r&&units.includes(r.unit)&&r.current()===true);}catch{return active=false;}};
  const postCommit=(candidate)=>{try{return active=active&&live()&&verifyProtectedOwners(candidate)===true;}catch{return active=false;}};
  return live()?Object.freeze({protectedBoxes:boxes,owns:u=>owned.has(u),current:live,postCommit}):null;
 }catch{return null;}
}
// Only live complete source groups disjoint from the actual protected atomic
// owner can be offered. Existing placement of ANY member refuses the group.
// Same exact local whole-source route for ordinary foreground and background
// preview. Closed stage names are useful when a prepared semantic group was
// not offered to the physical source renderer. Never expose source content.
export function ordinarySupplementRoute({ordinary,atomic,displayRows,protectedDisplayCurrent,direct,save,base,exactOwner,generic,scoped,sourceLease,section,region,rotation,edition,cover}={}){
 try{
  if(!Array.isArray(cover?.supplementalGroups)||!cover.supplementalGroups.length)return 'absent';
  if(!cover.current())return 'cover-held';
  if(!direct||save||base||exactOwner||generic)return 'surface-held';
  if(!(ordinary&&(displayRows===0||typeof protectedDisplayCurrent==='function'&&protectedDisplayCurrent()===true)||atomic)||scoped!==0)return 'competing-held';
  if(!sourceLease||!region||rotation!==0||!edition||typeof section!=='object')return 'source-session-held';
  return 'current';
 }catch{return 'cover-held';}
}
export function ordinarySupplementOffer(reading,{section,placements,atomicRemainder=null}={}){
 try{return reading?.current()===true&&Array.isArray(reading.ordinals)&&reading.ordinals.length>0&&reading.ordinals.every(i=>Number.isSafeInteger(i)&&section.units[i]&&!placements.some(p=>p.rowId===i||p.memberOrdinals?.includes(i)))&&(!atomicRemainder||atomicRemainder.current()===true&&reading.requiredWholeReading===true&&reading.ordinals.every(i=>!atomicRemainder.owns(section.units[i])));}catch{return false;}
}
// Derived geometry is a preferred target envelope only. Bind the exact
// current approved source+target+edition+physical owner and viewport. It
// grants neither original pixel replay nor permission to paint a neighbor.
// Independently authenticated native source occurrence. PDF.js font
// aliases are task-local, not printed source identity; actual source SHOW
// style must still be read in the current renderer before any paint.
export function matchesProtectedApprovedSceneOccurrence(expected,independent,physical=null){
 try{return !!expected&&!!independent&&expected.sourceSHA===independent.sourceSHA&&same(expected.indices,independent.indices)&&(physical?independent.current()===true&&physical.current()===true&&expected.geometrySHA===independent.anchorSHA&&same(physical.rows,independent.rows):expected.geometrySHA===independent.geometrySHA&&expected.role===independent.role);}catch{return false;}
}
// Reopened parser raw object identity/font handles are not the original
// extraction identity. Both privately issued native owners must agree on
// exact source/geometry/order, including every independent raw line in the
// selected live ordinary source scene. No legacy raw identity is weakened.
export function readRetainedOrdinarySceneLineMembership({doc,section,scene,ordinal}={}){
 try{
  if(!scene||doc?.sections?.[section?.p-1]!==section||!currentOrdinaryVisualOperatorScene(scene,{page:scene.page,list:scene.list})||!scene.current())return null;
  const prior=captureNativeOwnedOrdinaryLineMemberships(doc,section.p,[ordinal])?.get(ordinal),p=prior&&readNativeOwnedMultilineLineIndicesAndOwner(prior,{doc,page:section.p,ordinal}),independent=scene.proofRows[ordinal],unit=section.units[ordinal],other=scene.independent.units[ordinal];
  if(!p||!matchesProtectedApprovedSceneOccurrence(p.owner,independent)||unit?.orig!==other?.orig||unit?.text!==other?.text||!Array.isArray(other?.boxes)||!same(unit.boxes.map(box=>[box.text,box.orig,box.x,box.y,box.w,box.h,box.noOverlay]),other.boxes.map(box=>[box.text,box.orig,box.x,box.y,box.w,box.h,box.noOverlay])))return null;
  const originalLines=p.receipt.lines.map(q=>q.indices),actual=nativeOwnedLineIndicesForPage(scene.independent,ordinal,scene.raw);
  if(!actual||!same(originalLines,actual)||!same(actual.flat(),independent.indices)||!prior.current()||!scene.current()){scene.terminal();return null;}
  return actual;
 }catch{return null;}
}
export function currentApprovedNativeTargetPdfGeometry(entry,{doc,section,viewport}={}){
 try{const a=readAcceptedNativeBodyOccurrence(entry,{doc,section});if(!a||!viewport||viewport.rotation!==0)return null;
  const hits=approvedGeometry.rows.filter(r=>r.edition===doc.fileDigest&&r.page===section.p&&r.ordinal===a.ordinal&&r.sourceSHA===a.sourceSHA&&r.targetSHA===a.targetSHA&&r.evidenceSHA===a.evidenceSHA&&same(r.geometry.viewBox,viewport.viewBox)&&r.geometry.rotation===viewport.rotation&&r.geometry.userUnit===(viewport.userUnit??1));
  return hits.length===1&&hits[0].boxes.every(rect)?Object.freeze(hits[0].boxes.map(q=>Object.freeze(q.slice()))):null;
 }catch{return null;}
}
export function currentApprovedNativeGroupTargetPdfGeometry(owner,{doc,section,viewport}={}){
 try{if(!owner?.current()||!viewport||viewport.rotation!==0||!Array.isArray(owner.ordinals)||owner.ordinals.length<2)return null;
 const hits=(approvedGeometry.groups??[]).filter(r=>r.edition===doc.fileDigest&&r.page===section.p&&same(r.ordinals,owner.ordinals)&&r.sourceSHA===sha(owner.source)&&r.targetSHA===sha(owner.target)&&same(r.geometry.viewBox,viewport.viewBox)&&r.geometry.rotation===viewport.rotation&&r.geometry.userUnit===(viewport.userUnit??1));
 return hits.length===1&&hits[0].boxes.every(rect)?Object.freeze(hits[0].boxes.map(q=>Object.freeze(q.slice()))):null;}catch{return null;}
}
export function currentApprovedNativeTargetGeometry(entry,args={}){
 const boxes=currentApprovedNativeTargetPdfGeometry(entry,args);return boxes&&Object.freeze(boxes.map(q=>Object.freeze(project(q,args.viewport))));
}
const protectedOrdinaryDeltas=new WeakMap();
export function readProtectedOrdinaryBatchPixelDelta(token){try{const r=protectedOrdinaryDeltas.get(token);return r?.current()===true?r:null;}catch{return null;}}
function issueProtectedOrdinaryBatchPixelDelta({before,after,width,height,placements,current}={}){
 try{if(!current()||before.length!==after.length||before.length!==width*height*4||!placements.length)return null;const cells=new Map();
  for(let k=0;k<after.length;k+=4){if(eq(before.subarray(k,k+4),after.subarray(k,k+4)))continue;const x=k/4%width,y=Math.floor(k/4/width),owners=placements.filter(p=>[...p.sourceSupports,...p.boxes].some(q=>contains(q,x,y)));if(owners.length!==1||!owners[0].protectedApprovedAuthority)return null;cells.set(k/4,{before:Array.from(before.subarray(k,k+4)),after:Array.from(after.subarray(k,k+4))});}
  if(!cells.size)return null;const token=Object.freeze({}),allows=(x,y,from,to)=>{const p=cells.get(y*width+x);return !!p&&eq(p.before,from)&&eq(p.after,to);};protectedOrdinaryDeltas.set(token,Object.freeze({current,allows}));return token;
 }catch{return null;}
}
// A committed ordinary owner may outlive its intentionally closed parser
// lease. Source/clean/host pixel proof must be live at seal; after seal the
// caller's exact logical source and actual mounted owner pixels remain the
// authority, not a revoked renderer token. No other source is admitted.
export function sealRetainedOrdinaryMountedLogical({sourceCurrent,current,doc,section,readings}={}){
 try{
  if(typeof sourceCurrent!=='function'||sourceCurrent()!==true||typeof current!=='function'||current()!==true||!doc||doc.sections?.[section?.p-1]!==section||!Array.isArray(readings)||!readings.length||readings.some(r=>r?.current()!==true))return null;
  const edition=doc.fileDigest,units=section.units;let valid=true;
  return ()=>{try{return valid=Boolean(valid&&current()===true&&doc.fileDigest===edition&&doc.sections[section.p-1]===section&&section.units===units&&readings.every(r=>r.current()===true));}catch{return valid=false;}};
 }catch{return null;}
}
// The genuine ordinary scene already owns the exact foreign geometry and
// independent raster/link inventory. Reuse its conservative affine source
// protection; selected shear is still refused unless an existing selected
// author proof is supplied by a different renderer. Legacy strict admission
// deliberately remains unchanged.
export function readRetainedOrdinaryProtectedGeometry({scene,raw,selected,list,view,OPS,annotations}={}){
 try{
  if(!(selected instanceof Set)||!Array.isArray(annotations)||annotations.some(a=>!rect(a.rect)))return null;
  if(scene){
   if(scene.raw!==raw||scene.list!==list||!Array.isArray(scene.annotations)||!same(annotations.map(a=>a.rect),scene.annotations.map(a=>a.rect)))return null;
   const proof=readOrdinarySourceSceneGeometry(scene,selected,view,OPS);
   if(!proof?.current()||!Array.isArray(proof.raster)||proof.raster.some(r=>!rect(r)))return null;
   return Object.freeze({geometry:proof.native,raster:proof.raster,current:proof.current});
  }
  const geometry=atomicSourceProtectedGeometry(raw,selected,list,view,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),raster=rasterBounds(list,OPS);
  return geometry&&Array.isArray(raster)&&raster.every(rect)?Object.freeze({geometry,raster,current:()=>true}):null;
 }catch{return null;}
}
// Keep the exact first failed predicate for each selected source owner. A
// genuine cross-renderer fallback independently replaces those decisions;
// never report an earlier candidate's refusal as a final owner failure.
export function createRetainedOwnerDeltaRefusals(){
 const invalid=new Set(),reasons=new Map();return Object.freeze({invalid,refuse(i,reason){invalid.add(i);if(!reasons.has(i))reasons.set(i,reason);},reason:i=>reasons.get(i)??'protected-source-no-delta',reset(){invalid.clear();reasons.clear();}});
}
export async function prepareOrdinaryExactRecoveredVisual({doc,section,page,raw,list,OPS,byUnit,terms,body=null,selectedOrdinals=null,readPlacedTail=null,readPrimary=()=>null,approvedReadings=[],protectedApprovedOccurrences=null,mountedCurrent=null,sourceSession=null,retainedScene=null,source:sourceBytes=null,viewport,before,host,createCanvas,annotations=[],protectedBoxes=[],postCommit=()=>true,font='Noto Sans CJK TC',blocked,current,onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}},hold=x=>{const stage='retained-physical-'+(x.startsWith('source-exterior-pixel-')?'source-exterior':x)+'-held';if(isRetainedPhysicalStage(stage))note(stage);note(x);return null;},held=[],made=[],ownerHeld=(ordinal,stage,ordinals)=>{held.push({ordinal,stage,...(ordinals?{ordinals}:{})});note('retained-physical-owner-'+ordinal+'-'+stage+'-held');};
 try{
  if(!current?.()||typeof blocked!=='function'||typeof postCommit!=='function'||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!rect(q)||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>before.width||q[3]>before.height)||!(byUnit instanceof Map)||doc.sections[section.p-1]!==section||page.pageNumber!==section.p||page.rotate!==0||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return hold('scene');
  ordinarySourceStage('shared-source-enter');
  const scene=sourceSession?await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source:sourceBytes,page:section.p,edition:doc.fileDigest}):retainedScene&&retainedScene.independent===section&&retainedScene.raw===raw&&currentOrdinaryVisualOperatorScene(retainedScene,{page,list})?retainedScene:null;
  if(protectedApprovedOccurrences||sourceSession||retainedScene){
   const refusal=!scene?sourceSession?'acquire-absent':retainedScene?'retained-input':'session-absent':!scene.current()?'current':scene.page!==page?'page':!currentOrdinaryVisualOperatorScene(scene,{page,list:scene.list})?'operator':!same(scene.page.getViewport({scale:viewport.scale}).transform,viewport.transform)?'viewport':null;
   if(refusal){note('retained-physical-source-scene-'+refusal+'-held');return hold('source-scene');}list=scene.list;raw=scene.raw;
  }
  const owners=nativeItemOwnershipForPage(section),seal=scene?null:adjacentOperatorSnapshot(list,{retainCurrent:true}),opCurrent=scene?scene.current:seal&&captureAdjacentOperatorCurrent(list,seal),stamp=scene?null:JSON.stringify(raw.items),trace=scene?captureOrdinaryVisualLogicalSourceTranscript(page,list,OPS,scene):captureBoundedNativeLogicalStyleTranscript(page,list,OPS);
  const transcriptRefusal=!owners?'native-owners':!opCurrent?'operator-current':!trace?'logical-source':!ordinaryVisualTracePaintModesAllowed(trace,opCurrent()===true)?'paint-mode':null;
  if(transcriptRefusal){if(transcriptRefusal==='operator-current'&&!scene)note('retained-physical-source-transcript-'+(seal?'legacy-current':'legacy-seal')+'-held');note('retained-physical-source-transcript-'+transcriptRefusal+'-held');return hold('source-transcript');}
  const ownerRaw=scene?Object.freeze({raw:scene.raw,current:scene.current}):captureOrdinaryCurrentNativeOwnerRaw({section,raw,current,onStage:note});
  if(!ownerRaw){note('retained-physical-source-raw-graph-held');return hold('raw-owner');}
  const rows=[],used=new Set(),allRaw=new Set();
  const retained=body?readCurrentRetainedOrdinaryGroups({doc,page:section.p,body,current,blocked:(p,i)=>blocked(section.units[i],section.units[i].orig)}):[];
  const ordinary=body?captureCurrentLocalMultilineReadings({section,body:body[section.p-1],current,blocked:u=>blocked(u,u.orig),readPrimary,approvedReadings}):[];
  const gather=(i,u,requireDamaged)=>{
   if(protectedApprovedOccurrences){
    const a=readAcceptedNativeBodyOccurrence(protectedApprovedOccurrences.get(u),{doc,section});if(!a||a.ordinal!==i)return {hold:'raw-owner'};
    const physical=a.nativePhysical,m=physical??nativeOwnedPrimaryLineIndicesForDocument(doc,section.p,i),sourceLines=physical?physical.rows:u.boxes;
    // The actual retained original scene may use another task-local font
    // handle. Its current native owner proof and same-scene authored font
    // roles are direct evidence; a string equality of parser font aliases
    // is not source identity. Exact logical/raw geometry and order still bind.
    const independently=physical?readNativeRunInCelsiusPhysicalRows(scene.independent,i):scene.proofRows[i];
    if(!m?.current()||!sourceLines?.length||scene.independent.units[i]?.orig!==a.source||!matchesProtectedApprovedSceneOccurrence(a.nativeOwner,independently,physical))return {hold:'raw-owner'};
    const lines=[];for(const [k,b]of sourceLines.entries()){
     let q,actual;if(physical){q=b.scope;const matches=matchRecoveredPhysicalLineShows(trace.out,q,b.text,{microIdentity:true});actual=matches?.length===1?matches[0].map(n=>trace.out[n]):null;}
     else{const originalScope=scope(b),match=resolveOrdinaryWholeShowLine({rows:trace.out,scope:originalScope,line:b,raw:raw.items,indices:m.lines[k].indices,view:viewport.viewBox});q=match?.scope;actual=match?.shows;}
     if(!actual?.length||!rect(q)||actual.some(r=>!r?.eligible||!rect(r.bounds)||used.has(r.i)))return {hold:'show-owner'};
     lines.push({ids:actual.map(r=>r.i),supports:actual.map(r=>project(r.bounds,viewport)),pdfScope:q,ordinal:i,q:project(q,viewport),text:b.text});
    }
    return {lines,raw:a.nativeOwner.indices};
   }
   const token=byUnit.get(u),proof=readSplitClipNativeInput(token,doc,section.p,u),owner=owners.rows[i],membership=scene?readRetainedOrdinarySceneLineMembership({doc,section,scene,ordinal:i}):nativeOwnedLineIndicesForPage(section,i,ownerRaw.raw);
   if(requireDamaged&&!proof){note('retained-physical-source-token-held');return {hold:'raw-owner'};}
   if(owner?.role!=='native-extraction-source-items-only'){note('retained-physical-source-role-held');return {hold:'raw-owner'};}
   if(!membership||membership.length!==u.boxes.length||!same(membership.flat(),owner.indices)){note('retained-physical-source-membership-held');return {hold:'raw-owner'};}
   const lines=[];for(const [j,b]of u.boxes.entries()){
    let q=scope(b),matches=matchOrdinaryRecoveredLatinLine(trace.out,q,b.text);
    const shifted=scene&&matches?.length===0&&resolveOrdinaryRetainedShiftedLine({rows:trace.out,scope:q,line:b,raw:raw.items,indices:membership[j],view:viewport.viewBox,current:()=>current()&&scene.current()&&ownerRaw.current()});
    if(shifted){q=shifted.scope;matches=shifted.matches;}
    const actual=matches?.length===1?matches[0].map(k=>trace.out[k]):null;
    const actualModeCurrent=!!actual?.length&&ordinaryVisualSelectedModeZeroShowsDisjoint(trace,actual.map(r=>r.i)),actualRawMatches=actualModeCurrent&&compact(membership[j].map(k=>raw.items[k].str).join(''))===compact(b.text);
    if(!actual?.length||!actualModeCurrent||!actualRawMatches||actual.some(r=>!rect(r.bounds)||!r.eligible||used.has(r.i))){
     const first=reason=>{const stage=ordinaryPhysicalFirstRefusalStage(i,reason);if(stage)note(stage);};
     if(!actual?.length){const nearby=trace.out.filter(r=>rect(r.bounds)&&overlap(q,r.bounds));first(matches?.length>1?'show-multiple':nearby.some(r=>!r.eligible&&typeof r.text==='string'&&compact(r.text)===compact(b.text))?'show-ineligible-exact':nearby.some(r=>!r.eligible)?'show-ineligible-overlap':nearby.length?'show-eligible-scope-overlap':'show-no-overlap');}
     else if(!actualModeCurrent)first('show-mode');
     else if(!actualRawMatches)first('show-raw-mismatch');else first('show-prior-owner');
     break;
    }
    // A strict embedded-font transcript can lack the role of an actual
    // ordinary renderer font. Every already authenticated current raw/SHOW
    // owner (not just an unrelated raised baseline) can use the exact
    // same-scene authored role reader below. It still requires real roles
    // for each SHOW and refuses mixed/unproved ink; never infer a style.
    const needsSourceRole=scene?.current()===true&&actual.some(r=>!r.style);
    if(!needsSourceRole){if(actual.some(r=>!r.style))return {hold:'show-style'};const inks=new Set(actual.map(r=>r.style.ink));if(inks.size!==1||!/^#[0-9a-f]{6}$/iu.test(actual[0].style.ink))return {hold:'show-style'};}
    const ids=actual.map(r=>r.i),supports=actual.map(r=>project(r.bounds,viewport));lines.push({ids,supports,pdfScope:q,ordinal:i,q:project(q,viewport),style:actual[0].style,styles:actual.map(r=>r.style),text:b.text,needsSourceRole});
   }
   if(lines.length!==u.boxes.length||requireDamaged&&(!proof.operators.every(n=>lines.some(r=>r.ids.includes(n)))||proof.rawIndices.some(n=>!owner.indices.includes(n))))return {hold:'show-owner'};
   return {lines,raw:owner.indices};
  };
  const add=(ordinals,reading,parts)=>{
   const ordinal=ordinals[0],bad=parts.find(q=>q.hold);if(bad){ownerHeld(ordinal,bad.hold,ordinals);return false;}
   const lines=parts.flatMap(q=>q.lines),raw=parts.flatMap(q=>q.raw),supports=lines.flatMap(r=>r.supports),ids=lines.flatMap(r=>r.ids);
   if(ids.some((n,j)=>j&&n<=ids[j-1]||used.has(n))||raw.some(n=>allRaw.has(n))||new Set(raw).size!==raw.length){ownerHeld(ordinal,'shared-owner',ordinals);return false;}
   ids.forEach(n=>used.add(n));raw.forEach(n=>allRaw.add(n));rows.push({ordinal,ordinals,reading,lines,supports,ids,raw,scope:union(lines.map(r=>r.q))});return true;
  };
  const grouped=new Set();
  for(const r of protectedApprovedOccurrences?[]:prepareExactRecoveredRetainedGroups({doc,section,byUnit,terms,current,blocked})){
   // A whole paragraph cannot remove just its remaining fragment or claim
   // an already placed neighbour. Existing owner pixels remain unchanged.
   if(selectedOrdinals&&!r.ordinals.every(i=>selectedOrdinals.includes(i))){
    // A complete reviewed adjacent paragraph may already have its final
    // member physically placed. Only a verified current visible tail with
    // the exact existing phrase, and a complete independently admitted
    // joint reading, permit omission of the missing prefix alone.
    const tail=r.ordinals.at(-1),prefix=r.ordinals.slice(0,-1),p=readPlacedTail?.(tail),matches=phrasePack.filter(g=>g.edition===doc.fileDigest&&g.page===section.p&&same(g.rows.map(x=>x.index),r.ordinals));
    if(!prefix.every(i=>selectedOrdinals.includes(i))||selectedOrdinals.includes(tail)||matches.length!==1||p?.ordinal!==tail||typeof p.current!=='function'||!p.current())continue;
    const g=matches[0],last=g.rows.at(-1),text=g.rows.slice(0,-1).map(x=>x.target).join(''),full=text+last.target;
    if(p.source!==section.units[tail].orig||sha(p.source)!==last.sourceSHA||p.target!==last.target||sha(p.target)!==last.targetSHA||!printedNumericInvariant(r.source,full).exact||!admitsDomainSentence(r.source,full)||!conditionScreen(r.source,full)||!exactBrandOrder(r.source,full))continue;
    const logical=prefix.map(i=>readSplitClipNativeInput(byUnit.get(section.units[i]),doc,section.p,section.units[i])?.source??section.units[i].orig).join(' ');
    if(!g.rows.every(x=>sha(section.units[x.index].orig)===x.sourceSHA&&sha(x.target)===x.targetSHA)||logical+' '+p.source!==r.source)continue;
    let valid=true;const live=()=>valid=valid&&r.current()&&p.current()&&p.source===section.units[tail].orig&&p.target===last.target;
    if(!live())continue;prefix.forEach(i=>grouped.add(i));add(prefix,{...r,ordinals:prefix,source:logical,text,current:live},prefix.map(i=>gather(i,section.units[i],section.units[i].orig.includes('\ufffd'))));continue;
   }
   r.ordinals.forEach(i=>grouped.add(i));
   add(r.ordinals,r,r.ordinals.map(i=>gather(i,section.units[i],section.units[i].orig.includes('\ufffd'))));
  }
  for(const [i,u]of section.units.entries()){
   if(grouped.has(i)||selectedOrdinals&&!selectedOrdinals.includes(i))continue;
   if(protectedApprovedOccurrences){
    const accepted=readAcceptedNativeBodyOccurrence(protectedApprovedOccurrences.get(u),{doc,section}),b=body?.[section.p-1],sameCurrent=(check=current)=>!!accepted&&accepted.current()&&check()===true&&section.units[i]===u&&u.orig===accepted.source&&u.text===accepted.source&&b?.lines[i]===accepted.source&&b.result[i]===accepted.target&&b.unresolved?.[i]!==true&&(u.tr==null||u.tr===accepted.target)&&!blocked(u,u.orig);
    if(!sameCurrent()){ownerHeld(i,'current-reading-held');continue;}
    add([i],{source:accepted.source,text:accepted.target,current:sameCurrent,mountedCurrent:()=>sameCurrent(mountedCurrent??current),authority:accepted},[gather(i,u,false)]);continue;
   }
   const token=byUnit.get(u),recovered=prepareExactRecoveredRetainedBodyReading({token,doc,page:section.p,unit:u,terms,current,blocked});
   const old=retained.find(r=>r.indices.length===1&&r.indices[0]===i&&r.disposition==='reading-complete'),direct=ordinary.find(r=>r.ordinal===i),candidate=old?{source:old.source,text:old.target,current:old.current}:direct?{source:direct.source,text:direct.target,current:direct.current}:null;
   const selected=!token?selectCurrentIntactOrdinaryReading({doc,section,ordinal:i,unit:u,body:body?.[section.p-1],direct,terms,current,blocked}):null;
   // A deliberate current intact source target never has to equal the
   // historical known phrase. If the current target is invalid/unadmitted,
   // do not silently paint the older target underneath its reading.
   const known=selected?.reading||recovered?null:prepareExactRetainedIntactReading({doc,section,ordinal:i,unit:u,terms,current,blocked});
   if(selected?.present&&!selected.reading){const wanted=body?.[section.p-1]?.result[i],historical=known??(old?candidate:null);if(!historical||historical.text!==wanted||u.tr!==null&&u.tr!==wanted){ownerHeld(i,'current-reading-held');continue;}}
   const reading=selected?.reading??recovered??known??(!token&&!u.orig.includes('\ufffd')&&candidate&&printedNumericInvariant(candidate.source,candidate.text).exact&&admitsDomainSentence(candidate.source,candidate.text)&&conditionScreen(candidate.source,candidate.text)&&exactBrandOrder(candidate.source,candidate.text)?candidate:null);
   if(!reading){if(selectedOrdinals?.includes(i)&&u.orig.includes('\ufffd'))ownerHeld(i,'no-reading');continue;}add([i],reading,[gather(i,u,!!recovered)]);
  }
  if(!rows.length){const first=held[0]?.stage,stage='retained-physical-'+first+'-held';if(isRetainedPhysicalStage(stage))note(stage);return hold('no-source-owners');}
  let actualRoles=null;
  if(protectedApprovedOccurrences){const ids=rows.flatMap(r=>r.ids).sort((a,b)=>a-b);actualRoles=await readOrdinaryWhiteRenderedShowRoles({source:sourceBytes,pageNumber:section.p,page,list,OPS,indices:ids,edition:doc.fileDigest,sourceSession,current,ordinaryAuthoredInk:true});if(!actualRoles?.current())return hold('selected-source-roles');const table=new Map(actualRoles.roles.map(r=>[r.index,r]));for(const r of rows)for(const l of r.lines){l.styles=l.ids.map(i=>table.get(i));if(l.styles.some(v=>!v))return hold('selected-source-style');l.style=l.styles[0];}for(const r of rows){r.targetInk=exactApprovedTargetInkPlan(r.lines.map(l=>l.ids.map((id,k)=>({text:trace.out.find(q=>q.i===id)?.text,ink:l.styles[k].ink}))),r.reading.text);if(!r.targetInk)return hold('selected-source-style');}}
  const retainedRoleProofs=[];
  for(let index=rows.length-1;index>=0;index--){
   const r=rows[index];if(!r.lines.some(l=>l.needsSourceRole))continue;
   const ids=r.ids.slice().sort((a,b)=>a-b),proof=await readOrdinaryWhiteRenderedShowRoles({source:sourceBytes,pageNumber:section.p,page,list,OPS,indices:ids,edition:doc.fileDigest,sourceSession,current:()=>current()&&scene?.current()&&ownerRaw.current()&&r.reading.current(),ordinaryAuthoredInk:true});
   const styles=readOrdinaryRetainedShiftedStyle(proof,r.lines);
   if(!styles){
    ownerHeld(r.ordinal,'show-style',r.ordinals);rows.splice(index,1);r.ids.forEach(id=>used.delete(id));r.raw.forEach(id=>allRaw.delete(id));continue;
   }
   for(const [i,l]of r.lines.entries()){l.styles=styles[i];l.style=styles[i][0];}
   retainedRoleProofs.push(proof);
  }
  if(!rows.length)return hold('no-source-owners');
  const ownerGroups=rows.flatMap(r=>r.lines.map(l=>l.ids)).sort((a,b)=>a[0]-b[0]),groups=protectedApprovedOccurrences?[ownerGroups.flat().sort((a,b)=>a-b)]:ownerGroups,hashes=scene?ordinarySelectedShowHashes(scene,{page,list,OPS,groups}):reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!hashes)return hold('show-hash');
  const protectedGeometry=readRetainedOrdinaryProtectedGeometry({scene,raw,selected:allRaw,list,view:viewport.viewBox,OPS,annotations});
  if(!protectedGeometry?.current())return hold('protected-inventory');
  const {geometry,raster}=protectedGeometry;
  // All actual non-text/raster/link pixels are preserved by the selected
  // alpha-only transaction; foreign text/raster/annotations are protected
  // geometrically as well. Vector envelopes do not substitute for actual
  // painted ink on independently white target pixels.
  const foreignNative=geometry.filter(r=>r.kind==='native').map(r=>project(r.scope,viewport)),otherHard=geometry.filter(r=>r.kind!=='native'&&r.kind!=='vector').map(r=>project(r.scope,viewport)),rasterHard=raster.map(q=>project(q,viewport)),linkHard=annotations.map(a=>project(a.rect,viewport)),nonNativeHard=[...otherHard,...rasterHard,...linkHard,...protectedBoxes],hard=[...foreignNative,...nonNativeHard],protectedAt=(x,y)=>hard.some(q=>contains(q,x,y));
  const protectionReason=(x,y)=>[[foreignNative,'protected-native'],[rasterHard,'protected-raster'],[linkHard,'protected-link'],[protectedBoxes,'protected-caller']].find(([boxes])=>boxes.some(q=>contains(q,x,y)))?.[1]??'protected-unclassified';
  // Vector envelopes are protected for the exceptional source fringe only:
  // unlike the normal selected-only delta, no source envelope ambiguity
  // may be resolved in an overlapping nontext authored mark.
  const fringeHard=nonNativeHard.concat(geometry.filter(r=>r.kind==='vector').map(r=>project(r.scope,viewport)));
  const W=before.width,H=before.height,old=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H),make=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};let active=true;
  const live=()=>{try{return active=active&&current()&&ownerRaw.current()&&opCurrent()&&protectedGeometry.current()&&(scene?scene.current()&&(!protectedApprovedOccurrences||actualRoles?.current())&&retainedRoleProofs.every(p=>p.current()):JSON.stringify(raw.items)===stamp)&&rows.every(r=>r.reading.current());}catch{return active=false;}};
  // One shared selected-only clean plane at the exact retained display
  // viewport (zero original redraws). Offset crops can change raster
  // sampling and therefore cannot certify unchanged foreign pixels.
  const crop=[0,0,W,H],[L,T,R,B]=crop,w=R-L,h=B-T;if(L<0||T<0||R>W||B>H)return hold('crop');
  ordinarySourceStage('shared-source-end');
  const clean=make(w,h),g=clean.getContext('2d',{willReadFrequently:true}),lv=viewport;let binding,alpha,display,failed=false,task;
  const filter=(i,actual)=>{if(failed)return false;if(!binding){display=actual;binding=bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups,hashes});alpha=binding&&(protectedApprovedOccurrences?bindAdaptiveRecoveredAlphaPaintFilter(binding.groups.flat(),binding.count,OPS.showText,g):binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(actual)||!alpha){failed=true;return false;}return alpha.filter(i,actual);};
  ordinarySourceStage('shared-selected-render-enter');
  try{task=page.render({canvas:clean,viewport:lv,background:'white',operationsFilter:filter});const closeWait=waitForCurrentNativeDisplayOperators(task,current,()=>{failed=true;});try{await task.promise;}finally{closeWait?.();}}finally{alpha?.restore();}
  ordinarySourceStage('shared-selected-render-end');
  if(failed||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,page,clean,lv,filter,display)||!live())return hold('selected-render');
  ordinarySourceStage('shared-source-delta-enter');
  const cleaned=g.getImageData(0,0,w,h).data,deltas=rows.map(()=>[]),refusals=createRetainedOwnerDeltaRefusals(),invalid=refusals.invalid,ownerDeltaHeld=(i)=>{const stage=ordinaryPhysicalFirstRefusalStage(rows[i].ordinal,refusals.reason(i));if(stage)note(stage);},fringeCaches=rows.map(()=>new Map());let outside=0,samples=[];
  const sourceProtectedAt=(i,x,y)=>{
   if(!protectedAt(x,y))return false;if(!scene||protectedApprovedOccurrences||!scene.current()||!ownerRaw.current()||!protectedGeometry.current())return true;
   const r=rows[i],inkHex=r.lines[0].style.ink;if(r.targetInk?.spans.length||r.lines.some(l=>l.style.ink!==inkHex))return true;
   const ink=inkHex.slice(1).match(/../g).map(z=>parseInt(z,16)),other=rows.filter((_,n)=>n!==i).flatMap(v=>v.supports);
   return !retainedNativeFringeComponent({x,y,width:W,height:H,old:old.data,clean:cleaned,host:prior.data,supports:r.supports,foreign:(a,b)=>foreignNative.some(q=>contains(q,a,b)),blocked:(a,b)=>fringeHard.some(q=>contains(q,a,b))||other.some(q=>contains(q,a,b)),ink,cache:fringeCaches[i]});
  };
  for(let k=0;k<cleaned.length;k+=4){const x=L+k/4%w,y=T+Math.floor(k/4/w),j=(y*W+x)*4;if(eq(cleaned.subarray(k,k+4),old.data.subarray(j,j+4)))continue;
   const own=rows.flatMap((r,i)=>r.supports.some(q=>contains(q,x,y))?[i]:[]);if(own.length!==1){outside++;if(samples.length<8)samples.push([x,y,[...old.data.subarray(j,j+4)],[...cleaned.subarray(k,k+4)]]);continue;}if(sourceProtectedAt(own[0],x,y)){refusals.refuse(own[0],protectionReason(x,y));continue;}if(cleaned[k+3]!==255){refusals.refuse(own[0],'protected-source-opacity');continue;}if(!eq(prior.data.subarray(j,j+4),old.data.subarray(j,j+4))&&!eq(prior.data.subarray(j,j+4),cleaned.subarray(k,k+4))){refusals.refuse(own[0],'protected-source-host');continue;}deltas[own[0]].push([j,k]);}
  if(outside){
   // An independently retained original may have been rasterized by a
   // different browser/OS. Never consume its unrelated differences.
   // For ordinary current owners only, rebuild the source delta directly
   // from the exact retained pixels inside individually authenticated
   // SHOW supports, against each independently selected clean backing pixel.
   // Foreign geometry remains hard, and every actual changed source pixel
   // must be an opaque grayscale-antialiased blend of source ink/backing.
   refusals.reset();for(const [i,r]of rows.entries()){
    deltas[i].length=0;const others=rows.filter(x=>x!==r).flatMap(x=>x.supports),inkHex=r.lines[0].style.ink;
    if(r.targetInk?.spans.length||r.lines.some(l=>l.style.ink!==inkHex)){refusals.refuse(i,'protected-source-mixed-ink');continue;}
    const ink=inkHex.slice(1).match(/../g).map(x=>parseInt(x,16)),selected=collectRetainedSelectedSourceDelta({width:W,height:H,scope:r.scope,supports:r.supports,other:others,old:old.data,clean:cleaned,host:prior.data,ink,protectedAt,sourceProtectedAt:(x,y)=>sourceProtectedAt(i,x,y),sourceProtectionReason:protectionReason});
    if(selected.reason){refusals.refuse(i,selected.reason);continue;}
    for(const delta of selected.deltas)deltas[i].push(delta);if(selected.fringeSupports.length){for(const support of selected.fringeSupports)r.supports.push(support);note('retained-physical-owner-'+r.ordinal+'-source-fringe-current');}
   }
   if(invalid.size===rows.length){for(const i of invalid)ownerDeltaHeld(i);note('source-exterior-samples-'+JSON.stringify(samples));return hold('source-exterior-pixel-'+outside);}note('retained-cross-renderer-owned-source-current');
  }else note('selected-clean-current');
  ordinarySourceStage('shared-source-delta-end');
  ordinarySourceStage('shared-target-enter');
  const output=host.createImageData(W,H);output.data.set(prior.data);const placements=[],committed=[],sourceFacing=[],otherCommittedAt=(x,y)=>committed.some(q=>contains(q,x,y));
  const offerSourceFacing=(i,r,retained)=>{
   if(!scene?.current()||protectedApprovedOccurrences||!r.reading.current()||r.reading.source!==r.ordinals.map(n=>section.units[n].orig).join(' '))return false;
   const kind=r.ordinals.length===1?'body':'body-group',origin={edition:doc.fileDigest,page:section.p,kind},a=readAcceptedPageAssociation({...origin,source:r.reading.source}),p=readPositiveApprovedSense(r.reading.source,origin);
   if(a?.translation!==r.reading.text||p?.scope!=='exact-source-origin'||p.targetSHA!==a.targetSHA)return false;
   const styles=r.lines.flatMap(l=>l.styles??[]),style=styles[0];if(!style||r.targetInk?.spans.length||styles.some(s=>s.ink!==style.ink||s.bold!==style.bold||s.italic!==style.italic))return false;
   if(retained){
    // Only a real selected source which cannot safely be cleared may keep
    // its printed source. A detached unknown/changed host is not a note.
    if(!retainedSourceFacingReasonAllowed(refusals.reason(i)))return false;
    let visible=false;for(const q of r.supports){for(let y=Math.max(0,q[1]);y<Math.min(H,q[3])&&!visible;y++)for(let x=Math.max(0,q[0]);x<Math.min(W,q[2]);x++){const k=(y*W+x)*4;if(!eq(old.data.subarray(k,k+4),cleaned.subarray(k,k+4))){visible=true;break;}}if(visible)break;}if(!visible)return false;
   }else if(!deltas[i].length)return false;
   sourceFacing.push({id:r.ordinal,ordinals:r.ordinals.slice(),source:r.reading.source,target:r.reading.text,anchor:union([r.scope,...r.supports]),style:{ink:style.ink,bold:style.bold,italic:style.italic},nominal:Math.min(...r.lines.map(l=>l.q[3]-l.q[1]))*.9,retained,explicitSourceCue:retained?uniqueNativeSourceCue(section.units,r.ordinals,r.reading.source):null,deltas:retained?[]:deltas[i],current:()=>live()&&r.reading.current()});return true;
  };
  for(const [i,r]of rows.entries()){
   if(invalid.has(i)||!deltas[i].length){
    // A verified native caption within a protected photograph/header can
    // remain physically printed, with its complete translation in genuine
    // adjacent white space. This branch never erases source or raster.
    if(r.lines.length===1&&r.ordinals.length===1&&/^(?:Before|After)$/u.test(r.reading.source)&&/^(?:清潔前|清潔後|之前|之後)$/u.test(r.reading.text)){
     const size=Math.min(...r.lines.map(l=>l.q[3]-l.q[1]))*.9,measure=make(1,1).getContext('2d');measure.font=size+'px "'+font+'"';
     const m=measure.measureText(r.reading.text),ww=Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)+2,hh=Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)+2;
     const q=nearestOrdinaryVacantBox({source:r.scope,width:W,height:H,boxWidth:ww,boxHeight:hh,writable:(x,y)=>{const k=(y*W+x)*4;return !protectedAt(x,y)&&!otherCommittedAt(x,y)&&white(old.data,k)&&white(output.data,k);}});
     if(q){const [left,top]=q,c=make(ww,hh),ctx=c.getContext('2d',{willReadFrequently:true});ctx.font=size+'px "'+font+'"';ctx.fillStyle='#141414';ctx.textBaseline='alphabetic';ctx.fillText(r.reading.text,1+m.actualBoundingBoxLeft,1+m.actualBoundingBoxAscent);
      const mask=ctx.getImageData(0,0,ww,hh).data;let n=0,box=[W,H,0,0];for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=left+k/4%ww,y=top+Math.floor(k/4/ww);n++;box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x+1),Math.max(box[3],y+1)];}
      if(n&&rect(box)){for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=left+k/4%ww,y=top+Math.floor(k/4/ww),j=(y*W+x)*4;for(let c=0;c<3;c++)output.data[j+c]=Math.round((mask[k+c]*mask[k+3]+255*(255-mask[k+3]))/255);}
       committed.push(box);placements.push({ordinal:r.ordinal,ordinals:r.ordinals.slice(),source:r.reading.source,target:r.reading.text,boxes:[box],size:size/viewport.scale,sourcePixels:0,targetPixels:n,sourceSupports:r.supports.map(q=>q.slice()),adjacentGraphicCaption:true,originalRetained:true});}
     }
     if(placements.some(p=>p.ordinal===r.ordinal))continue;
    }
    offerSourceFacing(i,r,true);ownerDeltaHeld(i);ownerHeld(r.ordinal,'protected-source');continue;
   }
   const base=output.data.slice();for(const [j,k]of deltas[i])base.set(cleaned.subarray(k,k+4),j);
   const derived=protectedApprovedOccurrences?currentApprovedNativeTargetGeometry(r.reading.authority,{doc,section,viewport}):null,initial=derived?union([r.scope,...derived]):r.scope,sample=[...cleaned.subarray(deltas[i][0][1],deltas[i][0][1]+4)],flat=sample[3]===255&&deltas[i].every(([,k])=>eq(cleaned.subarray(k,k+4),sample)),centeredLabel=r.lines.length===1&&r.ordinals.length===1&&flat;
   const color=r.targetInk?.base??r.lines[0].style.ink;if(!r.targetInk&&r.lines.some(l=>l.style.ink!==color)){ownerHeld(r.ordinal,'mixed-color');continue;}const rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16));
   const nominal=Math.min(...r.lines.map(l=>l.q[3]-l.q[1]))*.9,other=rows.filter(x=>x!==r).flatMap(x=>x.supports);let target;
   const sameBacking=(x,y)=>{const j=(y*W+x)*4;return !protectedAt(x,y)&&!other.some(q=>contains(q,x,y))&&!committed.some(q=>contains(q,x,y))&&(flat?eq(base.subarray(j,j+4),sample):white(base,j));};
   const measure=make(1,1).getContext('2d');measure.font=(r.lines.every(l=>l.styles.every(s=>s.bold))?'bold ':'')+nominal+'px "'+font+'"';
   const fullWidth=measure.measureText(r.reading.text).width+2,lineHeight=Math.ceil(nominal*1.2),q=expandOrdinaryReadingSpace({initial,width:W,height:H,wantedWidth:fullWidth,wantedHeight:width=>Math.ceil(fullWidth/Math.max(1,width-2))*lineHeight+2,writable:sameBacking}),[l,t,rr,b]=q,ww=rr-l,hh=b-t,layer=make(ww,hh),ctx=layer.getContext('2d',{willReadFrequently:true});
   if(!same(q,initial))note('measured-adjacent-vacancy-current');
   if(centeredLabel)note('single-owner-caption-current');
   ctx.fillStyle=color;ctx.textBaseline='alphabetic';
   for(let size=nominal;size>0;size-=viewport.scale*.5){ctx.font=(r.lines.every(l=>l.styles.every(s=>s.bold))?'bold ':'')+size+'px "'+font+'"';const lines=[];let line='';for(const ch of exactOrdinaryReadingLineTokens(r.reading.text)){if(line&&ctx.measureText(line+ch).width>ww-2){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);const lh=Math.ceil(size*1.2),height=lh*lines.length;if(!lines.length||height>hh||lines.join('')!==r.reading.text||lines.some(s=>ctx.measureText(s).width>ww-2||/^[\p{P}\s]+$/u.test(s)))continue;
    ctx.clearRect(0,0,ww,hh);const boxes=[];let offset=0;for(const [n,s]of lines.entries()){const m=ctx.measureText(s),x=centeredLabel?Math.max(1,Math.min(ww-m.width-1,Math.floor((initial[0]+initial[2])/2-l-m.width/2))):Math.max(1,Math.min(ww-m.width-1,initial[0]-l+1)),y=Math.floor(Math.max(size,Math.min(hh-height+size,initial[1]-t+size))+lh*n);if(r.targetInk?.spans.length){const cuts=[0,s.length,...r.targetInk.spans.flatMap(v=>[v.start-offset,v.end-offset]).filter(v=>v>0&&v<s.length)].sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++){const k=cuts[i-1],end=cuts[i];ctx.fillStyle=r.targetInk.spans.find(v=>v.start<=offset+k&&offset+k<v.end)?.ink??color;ctx.fillText(s.slice(k,end),x+ctx.measureText(s.slice(0,k)).width,y);}}else{ctx.fillStyle=color;ctx.fillText(s,x,y);}offset+=s.length;boxes.push([l+Math.floor(x-m.actualBoundingBoxLeft),t+Math.floor(y-m.actualBoundingBoxAscent),l+Math.ceil(x+m.actualBoundingBoxRight),t+Math.ceil(y+m.actualBoundingBoxDescent)]);}
    const mask=ctx.getImageData(0,0,ww,hh).data,ink=[];let bad=false;for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=l+k/4%ww,y=t+Math.floor(k/4/ww),j=(y*W+x)*4;if(protectedAt(x,y)||other.some(q=>contains(q,x,y))||committed.some(q=>contains(q,x,y))||!(flat?eq(base.subarray(j,j+4),sample):white(base,j))||!boxes.some(q=>contains(q,x,y))){bad=true;break;}ink.push([j,mask[k+3],...(r.targetInk?.spans.length?[mask[k],mask[k+1],mask[k+2]]:rgb)]);}
    if(!bad&&ink.length>0&&boxes.every(q=>rect(q)&&q[0]>=l&&q[1]>=t&&q[2]<=rr&&q[3]<=b)){target={ink,boxes,size,lines:lines.map((text,i)=>({text,box:boxes[i]}))};break;}
   }
   if(!target){offerSourceFacing(i,r,false);ownerHeld(r.ordinal,'target-fit');continue;}
   for(const [k,a,...rgb]of target.ink){for(let c=0;c<3;c++)base[k+c]=Math.round((rgb[c]*a+(flat?sample[c]:255)*(255-a))/255);}
   output.data.set(base);committed.push(...target.boxes);placements.push({ordinal:r.ordinal,ordinals:r.ordinals.slice(),source:r.reading.source,target:r.reading.text,boxes:target.boxes,size:target.size/viewport.scale,sourcePixels:deltas[i].length,targetPixels:target.ink.length,sourceSupports:r.supports.map(q=>q.slice()),...(protectedApprovedOccurrences?{protectedApprovedAuthority:r.reading.authority,protectedSourceRows:r.lines.map(l=>({ordinal:l.ordinal,scope:l.pdfScope,original:l.text,shows:l.ids})),protectedTargetLines:target.lines.map(l=>({text:l.text,box:l.box}))}:{})});
  }
  if(sourceFacing.length&&live()){
   const clip=q=>[Math.max(0,q[0]),Math.max(0,q[1]),Math.min(W,q[2]),Math.min(H,q[3])],fixed=[...hard,...rows.flatMap(r=>r.supports),...committed].map(clip).filter(rect);
   // Only the existing ordinary source scene, never a strict protected
   // native artifact grant, may display a combined retained callout note.
   // Distinct current reading owners remain separately live in the group.
   const callouts=scene&&!protectedApprovedOccurrences?groupRetainedNativeCalloutCandidates({original:old.data,host:output.data,width:W,height:H,candidates:sourceFacing,allOwners:rows.map(r=>({id:r.ordinal,anchor:clip(union([r.scope,...r.supports]))})),foreignRects:foreignNative.map(clip).filter(rect),units:section.units,current:live}):[];
   const sourceCandidates=[...callouts,...sourceFacing];
   const fallback=prepareOrdinaryNativeSourceFacingFallback({original:old.data,host:output.data,clean:cleaned,width:W,height:H,protectedRects:[...fixed,...callouts.map(c=>c.anchor)],candidates:sourceCandidates,createCanvas:make,current:live});
   if(fallback&&live()){
    output.data.set(fallback.pixels);
    for(const p of fallback.placements){
     const c=sourceCandidates.find(c=>c.id===p.id),members=p.memberIds??[p.id],rs=members.map(i=>rows.find(r=>r.ordinal===i));if(!c||rs.some(r=>!r)||!members.length)continue;
     const r=rs[0],ordinals=rs.flatMap(v=>v.ordinals),sourceSupports=rs.flatMap(v=>v.supports.map(q=>q.slice()));
     if(p.memberIds)sourceSupports.push(c.anchor.slice());
     committed.push(p.box);placements.push({ordinal:r.ordinal,ordinals,source:p.source,target:p.target,boxes:[p.box],size:p.size/viewport.scale,sourcePixels:c.deltas.length,targetPixels:p.targetPixels,sourceSupports,adjacentSourceFacing:true,...(p.memberIds?{retainedCalloutGroup:true}:{}),...(p.retained?{originalRetained:true,...(p.explicitSourceLinked?{explicitSourceLinked:true}:{})}: {})});
     note(p.retained?'retained-approved-source-facing-note-current':'retained-approved-source-facing-reflow-current');if(p.memberIds)note('retained-approved-source-facing-callout-group-current');
    }
   }
  }
  ordinarySourceStage('shared-target-end');
  ordinarySourceStage('shared-output-proof-enter');
  if(!placements.length)note('no-placements-'+JSON.stringify(held));
  if(!placements.length||!live()||!eq(host.getImageData(0,0,W,H).data,prior.data)||!eq(before.getContext('2d').getImageData(0,0,W,H).data,old.data))return hold('target-current');
  const final=output.data.slice(),source=old.data.slice();let committedOnce=false,mounted=null;
  const logical=()=>typeof mountedCurrent==='function'&&mountedCurrent()===true&&rows.filter(r=>placements.some(p=>p.ordinals.includes(r.ordinal))).every(r=>r.reading.mountedCurrent?.()===true),protectedDelta=protectedApprovedOccurrences?issueProtectedOrdinaryBatchPixelDelta({before:prior.data,after:final,width:W,height:H,placements,current:logical}):null;
  if(protectedApprovedOccurrences&&!protectedDelta)return hold('protected-batch-owner-delta');const sourceCurrent=()=>live()&&eq(before.getContext('2d').getImageData(0,0,W,H).data,source);const stillCurrent=()=>committedOnce?mounted?.current()===true:sourceCurrent()&&eq(host.getImageData(0,0,W,H).data,prior.data);
  const commit=()=>{if(committedOnce||!stillCurrent()||!eq(output.data,final))return false;host.putImageData(output,0,0);committedOnce=true;
   // Whole-host equality remains mandatory at the atomic commit boundary.
   // Subsequent independent ordinary paints are checked only against each
   // actual mounted owner's exact source/target union, not the whole host.
   let protectedCurrent=false;try{protectedCurrent=postCommit(protectedDelta??undefined)===true;}catch{}
   if(!sourceCurrent()||!eq(host.getImageData(0,0,W,H).data,final)||!protectedCurrent){host.putImageData(prior,0,0);return false;}
   const retainedMounted=scene&&!protectedApprovedOccurrences?sealRetainedOrdinaryMountedLogical({sourceCurrent,current,doc,section,readings:rows.filter(r=>placements.some(p=>p.ordinals.includes(r.ordinal))).map(r=>r.reading)}):null;
   if(scene&&!protectedApprovedOccurrences&&!retainedMounted){host.putImageData(prior,0,0);return false;}
   mounted=captureOrdinaryMountedOwnerScopes({host,final,before,original:source,placements,current:protectedApprovedOccurrences&&typeof mountedCurrent==='function'?()=>logical()&&postCommit(protectedDelta)===true:retainedMounted??live});if(!mounted?.current()){host.putImageData(prior,0,0);return false;}return true;};
  ordinarySourceStage('shared-output-proof-end');
  return {placements,held,...(protectedApprovedOccurrences?{protectedBatchImageData:output,protectedBatchPrior:prior,protectedDelta}:{}),current:stillCurrent,mountedOwnerCurrent:ordinal=>committedOnce&&mounted?.ownerCurrent(ordinal)===true,commit,visualDraftOnly:true,saveAuthority:false,sourceRenders:0,cleanRenders:1,protectedExteriorDelta:0};
 }catch{return hold('exception');}finally{for(const c of made){c.width=0;c.height=0;}}
}
