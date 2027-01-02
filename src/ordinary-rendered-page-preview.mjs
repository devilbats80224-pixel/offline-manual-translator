import {hasFo13RightDiagramBacking,currentFo13DetachedNativeLabelAdmitted,currentFo13LocalOriginalRecordRequired,captureFo13RightDiagramSourceBand} from './current-fo13-diagram-label-integrity.mjs';
import {ordinaryLocalVacantArea,reflowOrdinaryLocalTarget} from './ordinary-local-target-reflow.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
// Ordinary Preview only. The exact original PDF remains immutable. Suppress
// selected SHOW paint (not text advance) in its actual completed renderer,
// then render each authenticated target in its own disjoint available area.
// A held cohort changes nothing; complex PDF/Save uses the established path.
import {readOrdinaryDraftNativeOwner} from './ordinary-native-draft-owner.mjs';
import {acquireAdaptivePreviewSourcePage,readAdaptivePreviewSessionSource,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureBoundedNativeLogicalOmissionTranscript,captureOrdinaryVisualLogicalSourceTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows,matchOwnedMixedBaselineLineShows,matchOwnedNativeFiLigatureLineShows} from './native-recovered-line-matching.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {bindOrdinaryPreviewDisplayShows,beginAdaptiveRecordedRender,finishAdaptiveRecordedRender,finishAdaptiveRecordedOriginalFrame,readAdaptiveRecordedOriginalFrame,readAdaptiveRecordedPageOperationProof,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter,prepareTrailingUrlRasterContext} from './pdf-native-display-replacement.mjs';
import {isPublisherResidueToolReflowSource} from './publisher-residue-tool-relations.mjs';
import {resolveAdaptiveParagraphStyles,resolveUniformAdaptiveParagraphStyles,resolveExactAuthoredLiteralStyles,readRecoveredAuthoredInkPolicy,recoveredAuthoredTargetRunsCurrent} from './pdf-adaptive-paragraph-style.mjs';
import {planAdaptivePdfParagraph,deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes} from './pdf-paragraph-reflow.mjs';
import {rasterizeAdaptiveStyledRows,matchesAdaptivePreviewLineContract} from './pdf-adaptive-paragraph-carrier.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Ordinary direct uploads already own the exact parsed scene; all owners
// reuse its one transcript, including independently leased large pages.
// Nonordinary/strict callers keep the original bounded native reader.
const ordinarySourceTranscript=(shared,pg,list,OPS)=>currentOrdinaryVisualOperatorScene(shared,{page:pg,list})?captureOrdinaryVisualLogicalSourceTranscript(pg,list,OPS,shared):captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);
const ordinaryGeometry=(shared,selected,view,OPS)=>{
 const cached=readOrdinarySourceSceneGeometry(shared,selected,view,OPS);if(cached)return cached;
 const {raw,list,annotations}=shared,native=atomicSourceProtectedGeometry(raw,selected,list,view,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length),links=capturePassivePreviewLinkScopes(annotations,view);return {native,raster,inventory,links};
};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
// Resolve the exact same independently owned physical line for the source-only
// cohort and its actual painter. A raised authored trademark belongs to its
// real raw item, whether the paragraph has one line or several. This grants
// no canvas, style, source omission, foreign owner or Save authority.
export function resolveOrdinaryWholeShowLine({rows,scope,line,raw,indices,view}={}){
 try{
  const identity=compileNativeMicroUnitIdentity(line?.text);if(!identity||identity.unitCount>0||!valid(scope)||!valid(view)||!inside(scope,view))return null;
  let refusal,detail,matched=matchBoundedNativeLineShows(rows,scope,line.text,{microIdentity:true,onRefusal:(a,b)=>{refusal=a;detail=b;}}),resolved=scope;
  if(matched?.length===0&&refusal==='m7'&&detail==='n10'){
   const moved=matchOwnedShiftedNativeLineShows(rows,scope,line,raw,indices)??matchOwnedMixedBaselineLineShows(rows,scope,line,raw,indices);
   if(moved&&inside(moved.scope,view)){resolved=moved.scope;matched=moved.matches;}
  }
  const fi=matched?.length===0?matchOwnedNativeFiLigatureLineShows(rows,resolved,line,raw,indices):null;if(fi)matched=fi.matches;
  if(matched?.length!==1)return null;
  const shows=matched[0].map(n=>rows[n]),spelling=shows.map(r=>r.text).join('');
  if(!shows.every(q=>q.eligible)||!identity.exact(fi?spelling.replace(/\uFB01/gu,'fi'):spelling))return null;
  return {scope:resolved,matches:matched,shows,fi:!!fi};
 }catch{return null;}
}
const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
const stableLine=(page,ordinal,tile,b,indices,raw)=>sha(JSON.stringify(['native-line-source-v1',page,ordinal,tile,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),indices,indices.map(i=>['str','dir','transform','width','height','hasEOL'].map(k=>own(raw.items[i],k)))]));
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
const wordData=p=>new Uint32Array(p.buffer,p.byteOffset,p.byteLength/4);
const opaqueWhite=(p,k)=>p[k]===255&&p[k+1]===255&&p[k+2]===255&&p[k+3]===255;
const dark=(p,k)=>Math.max(p[k],p[k+1],p[k+2])<128;
const neutral=(p,k)=>p[k+3]===255&&p[k]===p[k+1]&&p[k]===p[k+2];
const has=([l,t,r,b],x,y)=>x>=l&&x<r&&y>=t&&y<b;
const pixelEqual=(a,b)=>reviewedFixedBytes(a,true)&&reviewedFixedBytes(b,true)&&equalReviewedFixedBytes(a,b,true);
const canvasPixels=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;
const project=(q,vp)=>{const a=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>vp.convertToViewportPoint(...p));return [Math.floor(Math.min(...a.map(v=>v[0]))),Math.floor(Math.min(...a.map(v=>v[1]))),Math.ceil(Math.max(...a.map(v=>v[0]))),Math.ceil(Math.max(...a.map(v=>v[1])))];};
// Original and independently cleaned planes are fixed for this ordinary
// group. Build their common occupancy once instead of rescanning the same
// proposed extension area for every line/size/location trial. The exact
// original+clean white predicate and half-open pixel boundary are unchanged.
export function ordinaryPreviewVacancyIndex(original,clean,W,H,background=[255,255,255,255]){
 if(!Array.isArray(background)||background.length!==4||background[3]!==255||background.some(v=>!Number.isInteger(v)||v<0||v>255))return null;
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||!reviewedFixedBytes(original,true)||!reviewedFixedBytes(clean,true)||original.length!==W*H*4||clean.length!==original.length)return null;
 const stride=W+1,index=new Uint32Array(stride*(H+1)),[r,g,b,a]=background;
 for(let y=0;y<H;y++){let count=0;const offset=y*W;for(let x=0;x<W;x++){const k=(offset+x)*4;if(original[k]!==r||original[k+1]!==g||original[k+2]!==b||original[k+3]!==a||clean[k]!==r||clean[k+1]!==g||clean[k+2]!==b||clean[k+3]!==a)count++;const at=(y+1)*stride+x+1;index[at]=index[at-stride]+count;}}
 return q=>{if(!Array.isArray(q)||q.length!==4||q.some(v=>!Number.isSafeInteger(v))||!inside(q,[0,0,W,H])||q[0]>q[2]||q[1]>q[3])return false;const [l,t,r,b]=q;return index[b*stride+r]-index[t*stride+r]-index[b*stride+l]+index[t*stride+l]===0;};
}
const equivalent=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const stageName='ordinary-fast-',fastFrames=new WeakMap();
// A style refusal is not a paint result. It can only avoid a duplicate
// neutral fast-path role proof in the same private live source session.
// Re-select and rebind every exact SHOW/geometry in the next attempt first;
// never memoize an owner-current or resource failure, nor a colored or
// context-dependent style route. Other independent fallbacks stay enabled.
const ordinaryStyleRefusals=new WeakMap(),deterministicStyleRefusals=new Set(['p4','p6','p7']);
function ordinaryStyleIdentity(selection,lines,{diagnostic=false}={}){
 try{if(!selection?.owner||!diagnostic&&isPublisherResidueToolReflowSource(selection.owner.source)||!lines.length||lines.some(l=>!l.shows?.length))return null;
  return sha(JSON.stringify([selection.owner.sourceSHA,selection.owner.targetSHA,selection.owner.page,selection.owner.ordinal,lines.map(l=>[l.scope,l.ids,l.source,l.fi,l.shows.map(q=>[q.i,q.text,q.bounds,q.style])])]));
 }catch{return null;}
}
// Diagnostic identity lives only inside the source session. Its exact
// original/target/SHOW signature never appears in the emitted receipt.
const styleDiagnosticSessions=new WeakMap();let styleDiagnosticSessionOrdinal=0;
function styleScopeObservation(session,selection,lines,selected){
 try{const signature=ordinaryStyleIdentity(selection,lines,{diagnostic:true});if(!signature)return null;
  let r=styleDiagnosticSessions.get(session);if(!r){r={id:++styleDiagnosticSessionOrdinal,owners:new WeakMap(),next:0};styleDiagnosticSessions.set(session,r);}
  let scopes=r.owners.get(selection.owner);if(!scopes){scopes=new Map();r.owners.set(selection.owner,scopes);}
  let scope=scopes.get(signature);if(!scope){scope=++r.next;scopes.set(signature,scope);}
  return {ordinal:selection.owner.ordinal,session:r.id,scope,selected};
 }catch{return null;}
}
function retainedStyleRefusal(session,shared,selection,lines,live){
 const identity=ordinaryStyleIdentity(selection,lines),r=ordinaryStyleRefusals.get(session)?.get(selection.owner);
 return identity&&r?.identity===identity&&r.shared===shared&&r.context===selection.row.context&&shared.current()&&live()&&deterministicStyleRefusals.has(r.code)?r.code:null;
}
function retainStyleRefusal(session,shared,selection,lines,code,live){
 const identity=ordinaryStyleIdentity(selection,lines);
 if(!identity||!deterministicStyleRefusals.has(code)||!shared.current()||!live())return;
 let rows=ordinaryStyleRefusals.get(session);if(!rows){rows=new WeakMap();ordinaryStyleRefusals.set(session,rows);}
 rows.set(selection.owner,Object.freeze({identity,shared,context:selection.row.context,code}));
}

const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
async function regionSHA(pixels,regions,width){
 const hashes=[];for(const q of regions){const [l,t,r,b]=q,size=(r-l)*(b-t)*4,part=new Uint8Array(size);let at=0;
  for(let y=t;y<b;y++){const from=(y*width+l)*4,to=from+(r-l)*4;part.set(pixels.subarray(from,to),at);at+=to-from;}
  hashes.push([q,await digest(part)]);
 }
 return sha(JSON.stringify(hashes));
}
// Exact half-open union of local pixel rectangles. The full-page
// source/target/exterior comparisons above still run; this is solely the
// independent receipt's count of changed pixels within a selected owner.
// Overlapping source and target rectangles count a cell once.
export function countOrdinaryChangedRegionPixels({original,rendered,regions,width,height}={}){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
   !reviewedFixedBytes(original,true)||!reviewedFixedBytes(rendered,true)||original.length!==width*height*4||rendered.length!==original.length||
   !Array.isArray(regions)||!regions.length||regions.length>25||regions.some(q=>!valid(q)||!q.every(Number.isSafeInteger)||!inside(q,[0,0,width,height])))return null;
  const ow=wordData(original),rw=wordData(rendered),sorted=regions.slice().sort((a,b)=>a[0]-b[0]);
  const top=Math.min(...sorted.map(q=>q[1])),bottom=Math.max(...sorted.map(q=>q[3]));let changed=0;
  for(let y=top;y<bottom;y++){
   let left=-1,right=-1;const count=()=>{for(let cell=y*width+left;cell<y*width+right;cell++)if(ow[cell]!==rw[cell])changed++;};
   for(const q of sorted){if(y<q[1]||y>=q[3])continue;
    if(left<0){left=q[0];right=q[2];}
    else if(q[0]<=right)right=Math.max(right,q[2]);
    else{count();left=q[0];right=q[2];}
   }
   if(left>=0)count();
  }
  return changed;
 }catch{return null;}
}
// The actual host transaction is the only registry writer. No caller-shaped
// layout record or copied canvas can mint this current region observation.
export function readOrdinaryFastPagePlacementObservation({before,after,edition,page}={}){
 try{const r=after&&fastFrames.get(after);if(!r||r.before!==before||r.edition!==edition||r.page!==page||r.current()!==true||fastFrames.get(after)!==r)return null;
  return Object.freeze({schema:'adaptive-owner-preview-placement-v1',edition,page,rows:r.rows});
 }catch{return null;}
}
// An independently protected rectangle can cross only the conservative
// outer margin of a selected native single line. Trim that margin at the
// exact device-pixel fence, never cross its real native baseline. The caller
// must still re-run complete original/filtered changed-pixel ownership with
// every protected rectangle retained. No source pixels may be omitted outside
// the resulting authenticated owner.
export function trimOrdinarySingleLineProtectedFringe(q,baseline,protectedScopes,vp){
 try{
  if(!valid(q)||!Number.isFinite(baseline)||baseline<=q[1]||baseline>=q[3]||!Array.isArray(protectedScopes)||protectedScopes.some(r=>!valid(r)))return null;
  const out=q.slice(),base=vp.convertToViewportPoint(q[0],baseline)[1];
  for(const foreign of protectedScopes){
   const a=project(out,vp),b=project(foreign,vp);if(!overlap(a,b))continue;
   if(foreign[3]<baseline&&b[1]>base){const y=vp.convertToPdfPoint(0,b[1])[1];out[1]=Math.max(out[1],y+Number.EPSILON*Math.max(1,Math.abs(y))*4);}
   else if(foreign[1]>baseline&&b[3]<base){const y=vp.convertToPdfPoint(0,b[3])[1];out[3]=Math.min(out[3],y-Number.EPSILON*Math.max(1,Math.abs(y))*4);}
   else return null;
   if(!valid(out)||out[1]>=baseline||out[3]<=baseline)return null;
  }
  return protectedScopes.some(r=>overlap(project(out,vp),project(r,vp)))?null:out;
 }catch{return null;}
}
// Select compatible ordinary source owners before any source/target canvas
// work. A shifted/marked/ambiguous or genuinely intersecting owner keeps the
// existing independent fallback; it must not strand two disjoint owners or
// trigger a failed group raster followed by a second group. Every selected
// owner is fully re-bound by the actual group painter; this is source-only.
function ordinaryCompatibleCohort(selected,shared,OPS,viewport,protectedBoxes){
 try{
  const {page:pg,raw,list,view,independent,proofRows}=shared;
  if(!shared.current()||!same(pg.getViewport({scale:viewport.scale}).transform,viewport.transform))return [];
  const trace=ordinarySourceTranscript(shared,pg,list,OPS),sceneGeometry=ordinaryGeometry(shared,new Set(),view.viewBox,OPS),link=sceneGeometry.links,raster=sceneGeometry.raster;
  if(!ordinaryVisualTracePaintModesAllowed(trace,!!currentOrdinaryVisualOperatorScene(shared,{page:pg,list}))||!link?.current())return [];
  const chosen=[];
  for(const s of selected){
   const {owner}=s,genuine=independent.units[owner.ordinal],proof=proofRows[owner.ordinal];
   if(!genuine||proof?.sourceSHA!==owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(genuine.boxes.map(box),owner.unit.boxes.map(box))||genuine.boxes.length!==owner.membership.lines.length)continue;
   const lines=[],ids=[],indices=[];let validOwner=true;
   for(const [i,b] of genuine.boxes.entries()){
    const line=owner.membership.lines[i];
    if(stableLine(independent.p,owner.ordinal,i,b,line.indices,raw)!==line.stableLineSHA){validOwner=false;break;}
    const match=resolveOrdinaryWholeShowLine({rows:trace.out,scope:box(b),line:b,raw:raw.items,indices:line.indices,view:view.viewBox});
    if(!match||!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,match.shows.map(q=>q.i))){validOwner=false;break;}
    const {shows,scope}=match;lines.push(scope);ids.push(...shows.map(r=>r.i));indices.push(...line.indices);
   }
   if(!validOwner||!lines.length||ids.some((n,i)=>i&&n<=ids[i-1])||indices.some((n,i)=>i&&n<=indices[i-1])||!link.disjoint(lines))continue;
   const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:view.viewBox});if(!marks||marks.length)continue;
   const foreign=ordinaryGeometry(shared,new Set(indices),view.viewBox,OPS).native;
   if(!foreign)continue;const protectedScopes=[...foreign.map(r=>r.scope),...raster,...link.scopes],nominal=union(lines),q=owner.singleNativeLine===true&&lines.length===1?trimOrdinarySingleLineProtectedFringe(nominal,genuine.boxes[0].y,protectedScopes,viewport):nominal;
   if(!q||protectedScopes.some(r=>overlap(project(q,viewport),project(r,viewport)))||protectedBoxes.some(r=>overlap(project(q,viewport),r)))continue;
   if(chosen.some(c=>overlap(c.q,q)||c.ids.at(-1)>=ids[0]||c.indices.at(-1)>=indices[0]))continue;
   chosen.push({s,q,ids,indices});
  }
  return shared.current()&&link.current()?chosen.map(c=>c.s):[];
 }catch{return [];}
}
export async function readOrdinaryCompatibleSourceRows({doc,section,rows,terms,sourceSession,viewport,protectedBoxes=[],OPS,current}={}){
 try{if(!Array.isArray(rows)||rows.length<2||rows.length>12||typeof current!=='function'||!current())return [];
  const page=section.p,edition=doc.fileDigest,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page,edition}),shared=source&&await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc});
  if(!shared)return [];const selected=rows.map(row=>({row,owner:readOrdinaryDraftNativeOwner(row.ordinaryDraftOwner,{doc,section,ordinal:row.ordinal,target:row.target,terms,context:row.context})}));
  if(selected.some(s=>!s.owner)||new Set(selected.map(s=>s.owner.ordinal)).size!==rows.length)return [];
  const chosen=ordinaryCompatibleCohort(selected,shared,OPS,viewport,protectedBoxes);return current()?chosen.map(s=>s.row):[];
 }catch{return [];}
}
export async function renderOrdinaryDisjointOwnerPage({doc,section,rows,terms,sourceSession,before,after,viewport,protectedBoxes,createCanvas,OPS,current,postCommit,signal,onStage,allowExactAuthoredLiteral=false}={}){
 const made=[];let committed=false,base=null,afterCtx=null;
 const note=(phase,detail)=>{try{onStage?.(stageName+phase,detail);}catch{}};
 const hold=phase=>{note(phase+'-held');return null;};
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||!sourceSession||!Array.isArray(rows)||!rows.length||rows.length>12||typeof current!=='function'||typeof postCommit!=='function'||typeof createCanvas!=='function'||!Array.isArray(protectedBoxes)||!protectedBoxes.every(valid)||before===after||before.width!==after.width||before.height!==after.height||signal?.aborted)return hold('input');
  const page=section.p,edition=doc.fileDigest,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page,edition});
  const W=before.width,H=before.height,scale=viewport?.scale,transform=viewport?.transform?.slice(),fixedBoxes=protectedBoxes.map(q=>q.slice());
  if(!source||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||!Number.isFinite(scale)||scale<=0||transform?.length!==6)return hold('input');
  const create=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===after||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  let liveState=true;const readOwner=r=>readOrdinaryDraftNativeOwner(r.ordinaryDraftOwner,{doc,section,ordinal:r.ordinal,target:r.target,terms,context:r.context});
  const selected=rows.map(row=>({row,owner:readOwner(row)}));if(selected.some(o=>!o.owner)||new Set(selected.map(o=>o.owner.ordinal)).size!==rows.length)return hold('owner');
  const live=()=>{try{return liveState=liveState&&!signal?.aborted&&before.width===W&&before.height===H&&after.width===W&&after.height===H&&same(viewport.transform,transform)&&same(protectedBoxes,fixedBoxes)&&selected.every(({row,owner})=>readOwner(row)===owner)&&current()===true;}catch{return liveState=false;}};
  if(!live())return hold('owner-current');note('begin');
  const shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc});if(!shared?.current()||!live())return hold('source-page');
  const {page:pg,raw,list,view,independent,proofRows}=shared;
  if(allowExactAuthoredLiteral===true&&selected.length>1){
   const compatible=ordinaryCompatibleCohort(selected,shared,OPS,viewport,fixedBoxes);
   if(!compatible.length)return hold('source-compatible-cohort');
   if(compatible.length!==selected.length){selected.splice(0,selected.length,...compatible);note('source-compatible-cohort');}
  }
  const linkProof=capturePassivePreviewLinkScopes(shared.annotations,view.viewBox);if(!linkProof?.current())return hold('source-page');
  const trace=ordinarySourceTranscript(shared,pg,list,OPS);if(!ordinaryVisualTracePaintModesAllowed(trace,!!currentOrdinaryVisualOperatorScene(shared,{page:pg,list})))return hold('source-trace');
  const selections=[],flatLines=[],indices=[],showIndices=[],used=new Set();
  for(const {row,owner} of selected){
   const genuine=independent.units[owner.ordinal],proof=proofRows[owner.ordinal];
   if(!genuine||proof?.sourceSHA!==owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(genuine.boxes.map(box),owner.unit.boxes.map(box))||genuine.boxes.length!==owner.membership.lines.length)return hold('source-owner');
   const lineStart=flatLines.length;
   for(const [i,b] of genuine.boxes.entries()){
    const line=owner.membership.lines[i];
    if(stableLine(page,owner.ordinal,i,b,line.indices,raw)!==line.stableLineSHA)return hold('source-line');
    const match=resolveOrdinaryWholeShowLine({rows:trace.out,scope:box(b),line:b,raw:raw.items,indices:line.indices,view:view.viewBox});
    if(!match)return hold('source-show');
    const {scope,shows,fi}=match,ids=shows.map(q=>q.i);
    if(!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,ids)||ids.some(n=>used.has(n)))return hold('source-show');
    ids.forEach(n=>used.add(n));flatLines.push({scope,ids,shows,source:b.text,fi:!!fi,aliases:new Set(line.indices.map(n=>raw.items[n].fontName))});indices.push(...line.indices);showIndices.push(...ids);
   }
   selections.push({row,owner,first:lineStart,count:flatLines.length-lineStart});
  }
  if(!linkProof.disjoint(flatLines.map(l=>l.scope)))return hold('source-link-overlap');
  if(!flatLines.length||flatLines.length>24||showIndices.length>192||showIndices.some((n,i)=>i&&n<=showIndices[i-1])||indices.some((n,i)=>i&&n<=indices[i-1])||!live())return hold('source-order');
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:showIndices,view:view.viewBox});
  if(!marks||marks.length)return hold('source-marks');
  const {native,raster,inventory}=ordinaryGeometry(shared,new Set(indices),view.viewBox,OPS);
  if(!native||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length)return hold('source-graphics');
  const protectedScopes=[...native.map(r=>r.scope),...raster,...linkProof.scopes];
  if(protectedScopes.some(q=>!valid(q)))return hold('source-protection');
  for(const o of selections){const lines=flatLines.slice(o.first,o.first+o.count),prior=retainedStyleRefusal(sourceSession,shared,o,lines,live);if(prior){note('source-style-refusal-reused',styleScopeObservation(sourceSession,o,lines,selected.length));return hold('source-style');}}
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:showIndices,adaptiveDecorationResources:raster.length>0,sourceSession,current:live});
  if(!authored||authored.roles.length!==showIndices.length||!live()||!shared.current())return hold('source-roles');
  const roles=new Map(authored.roles.map(r=>[r.index,r]));
  for(const l of flatLines){l.runs=l.ids.map(n=>roles.get(n));if(l.runs.some(r=>!r||!l.aliases.has(r.renderedFont)||!/^#[0-9a-f]{6}$/u.test(r.ink))||!equivalent([...new Set(l.runs.map(r=>r.renderedFont))].sort(),[...l.aliases].sort()))return hold('source-ink');}
  const colored=allowExactAuthoredLiteral===true&&flatLines.some(l=>l.runs.some(r=>r.ink!=='#000000'));
  if(!colored&&flatLines.some(l=>l.runs.some(r=>r.ink!=='#000000')))return hold('source-ink');
  for(const o of selections){
   const lines=flatLines.slice(o.first,o.first+o.count),runs=lines.flatMap(l=>l.fi?l.runs.map(r=>({...r,text:r.text.replace(/\uFB01/gu,'fi')})):l.runs);
   let styleRefusal=null;
   o.styles=resolveAdaptiveParagraphStyles({source:o.owner.source,target:o.owner.target,runs,context:o.row.context,edition,page,ordinal:o.owner.ordinal,approvedTargetCurrent:live,committedTarget:o.owner.target,onRefusal:code=>{styleRefusal=code;}});

   if(!o.styles&&colored&&runs.some(r=>r.ink!=='#000000')){
    const ownAuthored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:lines.flatMap(l=>l.ids),adaptiveDecorationResources:false,retainOriginalMode:false,retainOriginalTargets:lines.map(l=>({scope:l.scope,original:l.source})),sourceSession,current:live});
    const reading=ownAuthored&&(resolveUniformAdaptiveParagraphStyles({source:o.owner.source,target:o.owner.target,authoredProof:ownAuthored,current:live})??resolveExactAuthoredLiteralStyles({source:o.owner.source,target:o.owner.target,authoredProof:ownAuthored,current:live}));
    if(reading){o.styles=reading.plan;o.inkPolicy=reading.token;}
   }
   if(!o.styles){if(!colored&&runs.every(r=>r.ink==='#000000'))retainStyleRefusal(sourceSession,shared,o,lines,styleRefusal,live);if(deterministicStyleRefusals.has(styleRefusal))note('source-style-'+styleRefusal,styleScopeObservation(sourceSession,o,lines,selected.length));return hold('source-style');}
  }
  const vp=pg.getViewport({scale});if(!same(vp.transform,transform)||Math.ceil(vp.width)!==W||Math.ceil(vp.height)!==H)return hold('viewport');
  const retained=readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport:vp});
  let recorded=retained?.proof,original=retained?.pixels;
  if(retained)note('original-frame-current');
  else{
   const originCanvas=create(W,H),originCtx=prepareTrailingUrlRasterContext(originCanvas),recordStart=originCtx&&beginAdaptiveRecordedRender({page:pg,canvas:originCanvas,viewport:vp});
   if(!recordStart)return hold('recorded-source');
   const originalTask=pg.render({canvas:originCanvas,viewport:vp,background:'white',recordOperations:true});await originalTask.promise;
   recorded=finishAdaptiveRecordedRender(recordStart,originalTask);original=canvasPixels(originCanvas);
  }
  if(!recorded?.current()||!shared.current()||!live())return hold('recorded-source');
  const groups=flatLines.map(l=>l.ids),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups),binding=hashes&&bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:recorded.display,ops:OPS,groups,hashes});
  if(!binding?.current()||!recorded.current())return hold('display-binding');
  if(!retained&&!pixelEqual(original,canvasPixels(before)))return hold('original-host');
  const sourcePaintSupport=binding.groups.map((g,line)=>g.map((i,j)=>{const rec=recorded.record;if(rec.isEmpty(i))throw Error('recorded-empty');const q=[rec.minX(i),rec.minY(i),rec.maxX(i),rec.maxY(i)];if(!valid(q)||q.some(x=>x<0||x>1))throw Error('recorded-bounds');
   const a=vp.convertToPdfPoint(Math.floor(q[0]*W),Math.floor(q[1]*H)),b=vp.convertToPdfPoint(Math.ceil(q[2]*W),Math.ceil(q[3]*H)),actual=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],logical=flatLines[line].shows[j]?.bounds;
   if(colored&&same(q,[0,0,1,1])){if(!valid(logical)||!inside(logical,view.viewBox)||!inside(logical,flatLines[line].scope))throw Error('recorded-conservative');return logical.slice();}
   if(same(q,[0,0,1,1]))throw Error('recorded-bounds');return actual;
  }));
  const cleanCanvas=create(W,H),cleanCtx=prepareTrailingUrlRasterContext(cleanCanvas),f=binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,cleanCtx):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,cleanCtx);
  if(!f||!live())return hold('source-filter');
  let filterCurrent=true;const filter=(i,l)=>{if(!binding.sameList(l)){filterCurrent=false;return false;}return f.filter(i,l);};
  let filtered;try{filtered=pg.render({canvas:cleanCanvas,viewport:vp,background:'white',operationsFilter:filter});await filtered.promise;}catch(e){f.restore();throw e;}
  if(!f.complete()||!filterCurrent||!binding.current()||!recorded.current()||!recoveredNativeDisplayTaskFinished(filtered,pg,cleanCanvas,vp,filter,recorded.display)||!live()||!shared.current())return hold('source-filter-current');
  const cleanImage=cleanCtx.getImageData(0,0,W,H),clean=cleanImage.data,point=(x,y)=>vp.convertToViewportPoint(x,y);
  const ownerNominal=selections.map(o=>{const q=union(flatLines.slice(o.first,o.first+o.count).map(l=>l.scope));return colored&&o.owner.singleNativeLine===true&&o.count===1?trimOrdinarySingleLineProtectedFringe(q,o.owner.unit.boxes[0].y,protectedScopes,vp):q;}),ownerSupport=selections.map(o=>sourcePaintSupport.slice(o.first,o.first+o.count).flat());
  if(ownerNominal.some(q=>!q))return hold('source-fringe');
  // The recorded original is already bound to the mounted before frame.
  // The independently filtered renderer is only a backing witness for
  // selected SHOWs, never a replacement for unrelated protected content.
  // Restore those genuinely foreign pixels outside every selected nominal
  // and recorded support; do not inspect them for cross-renderer likeness.
  // Unknown exterior or selected/foreign overlap retains the existing hold.
  const supports=[...ownerNominal,...ownerSupport.flat()].map(q=>project(q,vp)),foreign=protectedScopes.map(q=>project(q,vp)),sourceWords=wordData(original),cleanWords=wordData(clean);
  let restored=0;
  for(const [l,t,r,b] of foreign){
   for(let y=Math.max(0,t);y<Math.min(H,b);y++)for(let x=Math.max(0,l);x<Math.min(W,r);x++){
    const cell=y*W+x,k=cell*4;
    if(sourceWords[cell]===cleanWords[cell]||original[k+3]!==255||clean[k+3]!==255||supports.some(q=>has(q,x,y)))continue;
    cleanWords[cell]=sourceWords[cell];restored++;
   }
  }
  if(restored)note('source-foreign-backing-retained');
  const scopeInput={sourceScopes:ownerNominal,sourcePaintSupport:ownerSupport,protectedScopes,page:view.viewBox};
  let scopes=colored?null:deriveAdaptiveRecordedSourceScopes(scopeInput);
  if(!scopes||scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlap(q,r)))){
   const measured=deriveAdaptiveMeasuredSourceScopes({...scopeInput,original:{w:W,h:H,pixels:original,point},clean:{w:W,h:H,pixels:clean,point},current:live});
   if(!measured?.current()||measured.reason!=='current'||measured.exterior!==0||!measured.scopes)return hold('source-scope-'+(measured?.reason??'unknown'));
   scopes=measured.scopes;
  }
  if(colored)scopes=scopes.map((q,i)=>selections[i].owner.singleNativeLine===true&&selections[i].count===1?trimOrdinarySingleLineProtectedFringe(q,selections[i].owner.unit.boxes[0].y,protectedScopes,vp):q);
  if(scopes.some(q=>!q))return hold('source-measured-fringe');
  if(scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlap(q,r))))return hold('source-scope');
  const sourcePixelScopes=scopes.map(q=>project(q,vp)),foreignPixels=[...protectedScopes.map(q=>project(q,vp)),...fixedBoxes];
  if(sourcePixelScopes.some((q,i)=>!inside(q,[0,0,W,H])||foreignPixels.some(p=>overlap(q,p))||sourcePixelScopes.some((p,j)=>i!==j&&overlap(q,p))))return hold('source-pixel-scope');
  const ow=wordData(original),cw=wordData(clean),sourceCounts=sourcePixelScopes.map(()=>[0,0]),actualLines=flatLines.map((l,i)=>[project(l.scope,vp),...sourcePaintSupport[i].map(q=>project(q,vp))]),lineCounts=actualLines.map(()=>[0,0]);
  for(let cell=0;cell<ow.length;cell++)if(ow[cell]!==cw[cell]){
   const x=cell%W,y=Math.floor(cell/W),matches=sourcePixelScopes.flatMap((q,i)=>has(q,x,y)?[i]:[]),k=cell*4;
   if(matches.length!==1||foreignPixels.some(q=>has(q,x,y))||!opaqueWhite(clean,k)||(!colored?!neutral(original,k):original[k+3]!==255||opaqueWhite(original,k))){if(colored)note('source-exterior-reason-'+(matches.length!==1?'owner':foreignPixels.some(q=>has(q,x,y))?'foreign':!opaqueWhite(clean,k)?'clean':'original'));return hold('source-exterior');}
   const o=selections[matches[0]],lineHits=actualLines.flatMap((g,i)=>i>=o.first&&i<o.first+o.count&&g.some(q=>has(q,x,y))?[i]:[]);
   if(!lineHits.length)return hold('source-line-support');
   if(lineHits.length===1){const c=lineCounts[lineHits[0]];c[0]++;if(colored?Math.min(original[k],original[k+1],original[k+2])<128:dark(original,k))c[1]++;}
   const c=sourceCounts[matches[0]];c[0]++;if(colored?Math.min(original[k],original[k+1],original[k+2])<128:dark(original,k))c[1]++;
  }
  // Ownership and actual omitted native ink are mandatory, not a fixed pixel count or darkness ratio.
  if([...sourceCounts,...lineCounts].some(([a])=>a===0))return hold('source-ink-coverage');
  note('source-ready');
  const vacant=ordinaryPreviewVacancyIndex(original,clean,W,H);if(!vacant)return hold('target-vacancy');const vacancy=q=>vacant(project(q,vp));
  const measuring=create(8,8),ctx=measuring.getContext('2d'),measure=(text,size,style)=>{
   ctx.font=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;
   const m=ctx.measureText(text),carrier=Array.from(text).reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/(size*4)*1000),0)*size/1000;
   return {width:Math.max(m.width/4,carrier),left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};
  };
  const planned=[],allTargetScopes=[];
  for(const [oi,o] of selections.entries()){
   const ss=[scopes[oi]],other=scopes.filter((_,i)=>i!==oi),allProtected=[...protectedScopes,...other,...allTargetScopes];
   const plan=planAdaptivePdfParagraph({target:o.owner.target,sourceScopes:ss,page:view.viewBox,protectedScopes:allProtected,nominalSize:Math.min(...o.owner.unit.boxes.map(b=>b.h)),measure,baseStyle:o.styles.baseStyle,styles:o.styles.styles,isVacant:vacancy,...(o.inkPolicy?{authoredInkPolicy:o.inkPolicy,verifyVacancy:vacancy}:{}),current:()=>live(),memoizedMeasurement:true});
   if(!plan||!matchesAdaptivePreviewLineContract(plan.lines,o.owner.target,o.inkPolicy??null))return hold('target-fit');
   const p=plan.targetScopes.map(q=>project(q,vp));
   if(p.some((q,i)=>!inside(q,[0,0,W,H])||foreignPixels.some(r=>overlap(q,r))||p.some((r,j)=>i!==j&&overlap(q,r))||planned.flatMap(v=>v.targetPixels).some(r=>overlap(q,r))||other.map(r=>project(r,vp)).some(r=>overlap(q,r))))return hold('target-scope');
   planned.push({...o,oi,plan,targetPixels:p});allTargetScopes.push(...plan.targetScopes);
  }
  const targetRows=planned.flatMap(o=>o.plan.lines.map(l=>({box:l.scope,localized:l.text,placement:{x:l.x,y:l.y,size:l.size},runs:l.runs,createCanvas:create})));
  if(targetRows.length>24)return hold('target-count');
  const outputCanvas=create(W,H),output=outputCanvas.getContext('2d',{willReadFrequently:true});if(restored)output.putImageData(cleanImage,0,0);else output.drawImage(cleanCanvas,0,0);
  if(colored){
   // Ordinary draft only: draw actual current whole target on one separate
   // transparent plane. No pixel-identical second Chinese shape is required.
   // Every actual source omission and final changed target pixel is checked
   // against independent original/clean, unique owner and exterior masks.
   if(!scopedCjkGlyphCoverage(create))return hold('target-glyph');
   const layer=create(W,H),g=layer.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});if(!g)return hold('target-canvas');g.textAlign='left';g.textBaseline='alphabetic';const inkRuns=[];
   for(const o of planned){
    if(o.inkPolicy&&!recoveredAuthoredTargetRunsCurrent(o.inkPolicy,o.owner.target,o.plan.lines.flatMap(l=>l.runs)))return hold('target-style');
    for(const line of o.plan.lines){if(line.runs.map(r=>r.text).join('')!==line.text)return hold('target-text');
     for(const r of line.runs){if(r.underlineOffset!==undefined)return hold('target-mark');const [x,y]=vp.convertToViewportPoint(line.x+r.advance,line.y);g.font=(r.italic?'italic ':'')+(r.bold?'bold ':'')+(line.size*scale)+'px '+font;g.fillStyle=r.ink;if(g.fillStyle.toLowerCase()!==r.ink.toLowerCase())return hold('target-ink');const m=g.measureText(r.text);
      if(r.text.trim()){const q=[Math.floor(x-m.actualBoundingBoxLeft),Math.floor(y-m.actualBoundingBoxAscent),Math.ceil(x+m.actualBoundingBoxRight),Math.ceil(y+m.actualBoundingBoxDescent)];if(!valid(q)||!inside(q,project(line.scope,vp)))return hold('target-run-geometry');inkRuns.push(q);}
      g.fillText(r.text,x,y);
     }
    }
   }
   const alpha=canvasPixels(layer),boxes=planned.flatMap(o=>o.targetPixels);
   if(inkRuns.some(q=>{for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++)if(alpha[(y*W+x)*4+3])return false;return true;}))return hold('target-run-empty');
   for(let k=0;k<alpha.length;k+=4)if(alpha[k+3]){const cell=k/4,x=cell%W,y=Math.floor(cell/W);if(boxes.filter(q=>has(q,x,y)).length!==1||foreignPixels.some(q=>has(q,x,y))||!opaqueWhite(clean,k))return hold('target-alpha-exterior');}
   output.drawImage(layer,0,0);
  }else{
   // Ordinary visual draft: the first actual tile already checks glyph
   // coverage, style, authored text/advances, marks and tile ink bounds.
   // Compose that visible tile once. A second glyph rendering can change
   // antialiasing without changing the content or typography, and is not
   // a source/owner/protection witness. Final actual target coverage,
   // foreign/exterior protection and atomic host checks below remain.
   const first=await rasterizeAdaptiveStyledRows({rows:targetRows,createCanvas:create,current:live,encodePNG:false,captureAlpha:true});
   if(!first||!live()||first.actualTiles.length!==targetRows.length)return hold('target-raster');
   for(const t of first.actualTiles){
    if(t.ink!=='#000000')return hold('target-mask');
    const tile=create(t.width,t.height),g=tile.getContext('2d'),data=g.createImageData(t.width,t.height);for(let k=0;k<t.alpha.length;k++)data.data[k*4+3]=t.alpha[k];g.putImageData(data,0,0);
    const a=vp.convertToViewportPoint(t.x,t.y+t.drawHeight),b=vp.convertToViewportPoint(t.x+t.drawWidth,t.y);output.drawImage(tile,a[0],a[1],b[0]-a[0],b[1]-a[1]);
   }
  }
  const rendered=canvasPixels(outputCanvas),rw=wordData(rendered),targetPixels=planned.flatMap(o=>o.targetPixels),targetCounts=targetPixels.map(()=>[0,0]);
  for(let cell=0;cell<cw.length;cell++)if(cw[cell]!==rw[cell]){const x=cell%W,y=Math.floor(cell/W),matches=targetPixels.flatMap((q,i)=>has(q,x,y)?[i]:[]),k=cell*4;
   if(matches.length!==1||foreignPixels.some(q=>has(q,x,y))||!opaqueWhite(clean,k)||(!colored?!neutral(rendered,k):rendered[k+3]!==255||opaqueWhite(rendered,k)))return hold('target-exterior');
   const c=targetCounts[matches[0]];c[0]++;if(colored?Math.min(rendered[k],rendered[k+1],rendered[k+2])<128:dark(rendered,k))c[1]++;
  }
  if(targetCounts.some(([a,b])=>a<20||b<8)||!live()||!shared.current()||!binding.current()||!recorded.current())return hold('target-coverage');
  note('target-ready');
  // Host comparison: preserve every pre-existing translated owner and image.
  // Only the exact original pixels actually changed can be replaced.
  afterCtx=after.getContext('2d',{willReadFrequently:true});base=afterCtx.getImageData(0,0,W,H);const pending=afterCtx.createImageData(W,H);pending.data.set(base.data);const bw=wordData(base.data),pw=wordData(pending.data);
  for(let cell=0;cell<ow.length;cell++)if(ow[cell]!==rw[cell]){if(bw[cell]!==ow[cell])return hold('host-conflict');pw[cell]=rw[cell];}
  if(!pixelEqual(canvasPixels(before),original)||!pixelEqual(canvasPixels(after),base.data)||!live())return hold('host-current');
  afterCtx.putImageData(pending,0,0);committed=true;
  if(!pixelEqual(canvasPixels(after),pending.data)||!postCommit()||!live()){afterCtx.putImageData(base,0,0);committed=false;return hold('host-protection');}
  const placements=planned.map(o=>Object.freeze({rowId:o.owner.ordinal,source:o.owner.source,translation:o.owner.target,boxes:Object.freeze(o.targetPixels.map(q=>Object.freeze(q.slice()))),previewOnly:true,saveVerified:false}));
  const regions=planned.flatMap(o=>[sourcePixelScopes[o.oi],...o.targetPixels]),refs=selected.map(o=>o.owner),now=copyReviewedFixedBytes(pending.data,true);
  let mounted=true;const receiptCurrent=()=>{try{if(!mounted||!live()||!pixelEqual(canvasPixels(before),original))return mounted=false;const p=canvasPixels(after);for(const [l,t,r,b] of regions)for(let y=t;y<b;y++){const a=(y*W+l)*4,z=(y*W+r)*4;for(let k=a;k<z;k++)if(p[k]!==now[k])return mounted=false;}return mounted=selected.every((o,i)=>readOwner(o.row)===refs[i])&&live();}catch{return mounted=false;}};
  if(!receiptCurrent()){afterCtx.putImageData(base,0,0);committed=false;return hold('host-final');}
  // The current exact mounted frame was checked immediately above.
  // Seal every owner's immutable local geometry before any async hashing.
  // Digest only private copied pixel planes/rectangles, with no mutable
  // source or host reads between owners. Then revalidate the entire actual
  // frame and all live owner/revision guards once before publication.
  const observationPlans=planned.map(o=>{
   const region=Object.freeze([sourcePixelScopes[o.oi],...o.targetPixels].map(q=>Object.freeze(q.slice())));
   return Object.freeze({region,ordinal:o.owner.ordinal,sourceSha:o.owner.sourceSHA,targetSha:o.owner.targetSHA,anchorSha:o.owner.membership.anchorSHA,geometrySha:sha(JSON.stringify([scopes[o.oi],o.plan.targetScopes,region,transform,fixedBoxes])),changedPixels:countOrdinaryChangedRegionPixels({original,rendered,regions:region,width:W,height:H}),sourceLines:o.count,targetLines:o.plan.targetLineCount});
  }),observations=[];
  for(const {region,...facts} of observationPlans){
   const beforeRegionSha=await regionSHA(original,region,W),afterRegionSha=await regionSHA(now,region,W);
   if(!hex(facts.anchorSha)||!hex(facts.geometrySha)||!hex(beforeRegionSha)||!hex(afterRegionSha)||beforeRegionSha===afterRegionSha||!Number.isSafeInteger(facts.changedPixels)||facts.changedPixels<=0){afterCtx.putImageData(base,0,0);committed=false;return hold('host-receipt');}
   observations.push(Object.freeze({...facts,beforeRegionSha,afterRegionSha,kind:'adaptive-owner-region',draftOnly:true,semanticApproved:false,previewOnly:true,saveVerified:false}));
  }
  const prior=allowExactAuthoredLiteral===true?fastFrames.get(after):null;
  const priorCurrent=prior?.before===before&&prior.edition===edition&&prior.page===page&&prior.current()===true&&!prior.rows.some(q=>observations.some(o=>o.ordinal===q.ordinal))?prior:null;
  if(prior&&!priorCurrent){afterCtx.putImageData(base,0,0);committed=false;return hold('host-prior-receipt');}
  const combined=()=>receiptCurrent()&&(!priorCurrent||priorCurrent.current());
  const record=Object.freeze({before,edition,page,current:combined,rows:Object.freeze([...(priorCurrent?.rows??[]),...observations])});if(!combined()){afterCtx.putImageData(base,0,0);committed=false;return hold('host-receipt');}fastFrames.set(after,record);
  note('committed');return Object.freeze({placements:Object.freeze(placements),current:receiptCurrent,previewOnly:true,saveVerified:false,sourceCount:sourceCounts.length,targetCount:targetCounts.length});
 }catch{if(committed&&afterCtx&&base)try{afterCtx.putImageData(base,0,0);}catch{}return hold('exception');}
 finally{for(const c of made)try{c.width=c.height=1;}catch{}}
}

// Local rasterization can differ from the already mounted full-frame
// antialiasing even in the same renderer. Only the exact omitted red
// source SHOW's support (and a single neighboring raster kernel where
// both local source and clean are white) may reconcile mounted red ink.
// This pure pixel check confers no source or host authority.
export function reconcileOrdinaryWhiteLabelSourceInk({localOriginal,localClean,mounted,w,h,allowMismatch=false,sourceAllowed,extraAllowed}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![localOriginal,localClean,mounted].every(a=>reviewedFixedBytes(a,true)&&a.length===w*h*4)||typeof sourceAllowed!=='function'||typeof extraAllowed!=='function')return null;
  const red=(p,i)=>p[i]===255&&p[i+1]===p[i+2]&&p[i+1]<255&&p[i+3]===255,lo=wordData(localOriginal),lc=wordData(localClean),mo=wordData(mounted),mask=new Uint8Array(w*h),out=new Uint8ClampedArray(copyReviewedFixedBytes(mounted,true));let localCount=0,hostCount=0,extraCount=0,mismatchCount=0,bounds=[w,h,0,0];
  for(let k=0;k<lo.length;k++)if(lo[k]!==lc[k]){
   const x=k%w,y=Math.floor(k/w),i=k*4;if(!red(localOriginal,i)||!opaqueWhite(localClean,i)||!sourceAllowed(x,y))return null;mask[k]=1;localCount++;
  }
  if(!localCount)return null;
  for(let k=0;k<lo.length;k++){
   const x=k%w,y=Math.floor(k/w),i=k*4,changed=lo[k]!==mo[k];let selected=mask[k]===1;
   if(changed){mismatchCount++;if(!allowMismatch)return null;
    if(selected){if(!red(mounted,i)&&!opaqueWhite(mounted,i))return null;}
    else{
     // No color tolerance or rectangular clearing. One actual neighboring
     // selected source alpha pixel plus clean white, and no nearby retained
     // foreign dark/color paint. Outside source mismatches are refused.
     if(!red(mounted,i)||!opaqueWhite(localOriginal,i)||!opaqueWhite(localClean,i)||!extraAllowed(x,y)||!sourceAllowed(x,y))return null;
     let adjacent=false;for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++){
      if(xx<0||yy<0||xx>=w||yy>=h)return null;const n=yy*w+xx;
      if(mask[n])adjacent=true;if(!opaqueWhite(localClean,n*4))return null;
     }
     if(!adjacent)return null;selected=true;extraCount++;
    }
   }
   if(selected&&red(mounted,i)){out.set([255,255,255,255],i);hostCount++;bounds=[Math.min(bounds[0],x),Math.min(bounds[1],y),Math.max(bounds[2],x+1),Math.max(bounds[3],y+1)];}
  }
  if(!hostCount||!valid(bounds))return null;
  return Object.freeze({pixels:out,localCount,hostCount,extraCount,mismatchCount,bounds:Object.freeze(bounds),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

// A selected, authenticated SHOW can cross an image envelope. This optical
// witness keeps the exact local clean underlying pixels, including a small
// nonwhite edge, and admits only observed source palette compositing. It
// does not authorize a rectangle fill or advance native Save authority.
export function reconcileOrdinaryLocalOwnerInk({localOriginal,localClean,mounted,w,h,palette,allowMismatch=false,sourceAllowed,extraAllowed}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![localOriginal,localClean,mounted].every(a=>reviewedFixedBytes(a,true)&&a.length===w*h*4)||!Array.isArray(palette)||!palette.length||palette.some(s=>!/^#[0-9a-f]{6}$/u.test(s))||typeof sourceAllowed!=='function'||typeof extraAllowed!=='function')return null;
  const inks=palette.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))),lo=wordData(localOriginal),lc=wordData(localClean),mo=wordData(mounted),mask=new Uint8Array(w*h),out=new Uint8ClampedArray(copyReviewedFixedBytes(mounted,true));let localCount=0,hostCount=0,mismatchCount=0,bounds=[w,h,0,0];
  // Exact measured source foreground over its unchanged backing (at most
  // one integer rounding level per channel, no free color tolerance).
  const composited=(p,i)=>{if(p[i+3]!==255||localClean[i+3]!==255)return false;return inks.some(ink=>{let low=0,high=1;for(let c=0;c<3;c++){const b=localClean[i+c],d=ink[c]-b,x=p[i+c]-b;if(!d){if(x!==0)return false;continue;}const a=(x-.51)/d,z=(x+.51)/d;low=Math.max(low,Math.min(a,z));high=Math.min(high,Math.max(a,z));if(high<low)return false;}return high>=Math.max(low,0)&&high>0;});};
  for(let k=0;k<lo.length;k++)if(lo[k]!==lc[k]){const x=k%w,y=Math.floor(k/w),i=k*4;if(!sourceAllowed(x,y)||localOriginal[i+3]!==255||localClean[i+3]!==255)return null;mask[k]=1;localCount++;}
  if(!localCount)return null;
  for(let k=0;k<lo.length;k++){
   const x=k%w,y=Math.floor(k/w),i=k*4;let selected=mask[k]===1;
   if(lo[k]!==mo[k]){mismatchCount++;if(!allowMismatch)return null;
    if(selected){if(mo[k]!==lc[k]&&!composited(mounted,i))return null;}
    else{if(!opaqueWhite(localOriginal,i)||!opaqueWhite(localClean,i)||!composited(mounted,i)||!extraAllowed(x,y)||!sourceAllowed(x,y))return null;let adjacent=false;
     for(let yy=y-1;yy<=y+1;yy++)for(let xx=x-1;xx<=x+1;xx++){if(xx<0||yy<0||xx>=w||yy>=h)return null;const n=yy*w+xx;if(mask[n])adjacent=true;if(!opaqueWhite(localClean,n*4))return null;}if(!adjacent)return null;selected=true;}
   }
   if(selected&&mo[k]!==lc[k]){out.set(localClean.subarray(i,i+4),i);hostCount++;bounds=[Math.min(bounds[0],x),Math.min(bounds[1],y),Math.max(bounds[2],x+1),Math.max(bounds[3],y+1)];}
  }
  return hostCount>0&&valid(bounds)?Object.freeze({pixels:out,localCount,hostCount,mismatchCount,bounds:Object.freeze(bounds),sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
// Narrow local Preview-only native equipment label. An opaque raster/vector
// rectangle may cross the source *envelope*; its actual backing must prove
// white under every independently omitted red source pixel and every target
// glyph. Nothing in the source graph/ordinary or Save policies is relaxed.
// The real source/target owner and complete renderer SHOW inventory are
// re-bound; only the bounded local pixel transaction is mounted.
// Compose only the independently verified owner delta; prior neighboring
// normal-layout ink is retained byte-for-byte. Any intended changed pixel
// already changed by another owner is a conflict, not a blending permission.
export function mergeOrdinaryLocalOwnerHost({original,rendered,host}={}){
 if(![original,rendered,host].every(p=>p instanceof Uint8ClampedArray&&p.length===original.length)||original.length%4!==0)return null;
 const out=host.slice(),o=wordData(original),r=wordData(rendered),h=wordData(host),v=wordData(out);
 let changedPixels=0,priorPixels=0;
 for(let k=0;k<o.length;k++){
  if(o[k]===r[k]){if(h[k]!==o[k])priorPixels++;continue;}
  if(h[k]!==o[k])return null;
  v[k]=r[k];changedPixels++;
 }
 return changedPixels?{pixels:out,changedPixels,priorPixels}:null;
}
// Actual transparent renderer and independently measured white replay, not
// inverse-RGB opacity guessing. Only exact zero/opaque support from the
// genuine current authored source/target owner supplies positive coverage.
const authoredLocalTransparentColor=(p,i,ink)=>p[i+3]!==255||ink.every((v,k)=>p[i+k]===v);
function authoredLocalWhiteReplay(canvas,create,w,h){const replay=create(w,h),g=prepareTrailingUrlRasterContext(replay);if(!g)return null;g.drawImage(canvas,0,0);return g.getImageData(0,0,w,h).data;}
export async function renderOrdinaryOwnedWhiteLabelPreview({doc,section,rows,terms,sourceSession,before,after,viewport,protectedBoxes,createCanvas,OPS,current,postCommit,signal,onStage,allowExactAuthoredLiteral=false}={}){
 const made=[];let mounted=false,backup=null,host=null,rect=null;
 const note=phase=>{try{onStage?.('ordinary-white-label-'+phase);}catch{}};
 const hold=phase=>{note(phase+'-held');return null;};
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||!sourceSession||!Array.isArray(rows)||rows.length!==1||typeof current!=='function'||typeof postCommit!=='function'||typeof createCanvas!=='function'||!Array.isArray(protectedBoxes)||!protectedBoxes.every(valid)||before===after||before.width!==after.width||before.height!==after.height||signal?.aborted)return hold('input');
  const row=rows[0],page=section.p,edition=doc.fileDigest,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page,edition}),scale=viewport?.scale,transform=viewport?.transform?.slice(),fixedBoxes=protectedBoxes.map(q=>q.slice()),W=before.width,H=before.height;
  if(!source||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||!Number.isFinite(scale)||scale<=0||transform?.length!==6||viewport.rotation!==0)return hold('input');
  const readOwner=()=>readOrdinaryDraftNativeOwner(row.ordinaryDraftOwner,{doc,section,ordinal:row.ordinal,target:row.target,terms,context:row.context}),owner=readOwner();
  if(!owner||owner.membership.lines.length!==1||owner.unit.boxes.length!==1||owner.source.length>110||owner.target.length>160||/[\r\n]/u.test(owner.source+owner.target)||!/\p{Script=Han}/u.test(owner.target))return hold('owner');
  const shortLabel=/^\p{L}[A-Za-z ]{0,23}$/u.test(owner.source)&&/^\p{Script=Han}{1,6}$/u.test(owner.target);
  let liveState=true;const live=()=>{try{return liveState=liveState&&!signal?.aborted&&before.width===W&&before.height===H&&after.width===W&&after.height===H&&same(viewport.transform,transform)&&same(protectedBoxes,fixedBoxes)&&readOwner()===owner&&current()===true;}catch{return liveState=false;}};
  if(!live())return hold('owner-current');note('begin');
  const shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc});if(!shared?.current()||!live())return hold('source-page');
  const {page:pg,raw,list,view,independent,proofRows}=shared,genuine=independent.units[owner.ordinal],proof=proofRows[owner.ordinal],line=owner.membership.lines[0];
  if(!genuine||genuine.boxes.length!==1||proof?.sourceSHA!==owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(genuine.boxes.map(box),owner.unit.boxes.map(box)))return hold('source-owner');
  const b=genuine.boxes[0];let scope=box(b),shifted=false;
  if(!valid(scope)||b.w>(shortLabel?100:540)||b.h<5||b.h>16||stableLine(page,owner.ordinal,0,b,line.indices,raw)!==line.stableLineSHA)return hold('source-line');
  const trace=ordinarySourceTranscript(shared,pg,list,OPS),identity=compileNativeMicroUnitIdentity(b.text);let refusal=null,detail=null,matched=trace&&identity&&matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true,onRefusal:(r,d)=>{refusal=r;detail=d;}});
  if(allowExactAuthoredLiteral===true&&owner.singleNativeLine===true&&matched?.length===0&&refusal==='m7'&&detail==='n10'){const m=matchOwnedShiftedNativeLineShows(trace.out,scope,b,raw.items,line.indices);if(m&&inside(m.scope,view.viewBox)){scope=m.scope;matched=m.matches;shifted=true;}}
  if(!ordinaryVisualTracePaintModesAllowed(trace,!!currentOrdinaryVisualOperatorScene(shared,{page:pg,list}))||!matched||matched.length!==1||identity.unitCount>0)return hold('source-show');
  const shows=matched[0].map(n=>trace.out[n]),ids=shows.map(q=>q.i);
  if(!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,ids)||!shows.every(q=>q.eligible)||!identity.exact(shows.map(r=>r.text).join(''))||ids.some((n,i)=>i&&n<=ids[i-1]))return hold('source-show');
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:view.viewBox}),linkProof=capturePassivePreviewLinkScopes(shared.annotations,view.viewBox);
  if(!marks||marks.length||!linkProof?.current()||!linkProof.disjoint([scope]))return hold('source-protection');
  const {native,raster,inventory}=ordinaryGeometry(shared,new Set(line.indices),view.viewBox,OPS);
  if(!native||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||(shortLabel&&!raster.some(q=>overlap(q,scope))&&!native.some(q=>q.kind==='vector'&&overlap(q.scope,scope))&&!hasFo13RightDiagramBacking(owner,raster)))return hold('source-graphics');
  // Actual source font/ink, only regular uniform red labels; no mixed,
  // underline, symbolic, black paragraph or caller-chosen palette lane.
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:ids,adaptiveDecorationResources:!shifted,retainOriginalMode:false,retainOriginalTargets:[{scope,original:b.text}],sourceSession,current:live});
  const aliases=new Set(line.indices.map(n=>raw.items[n].fontName)),roles=authored?.roles;
  if(!roles||roles.length!==ids.length||roles.some((r,i)=>r.index!==ids[i]||!/^#[0-9a-f]{6}$/u.test(r.ink)||!aliases.has(r.renderedFont))||!equivalent([...new Set(roles.map(r=>r.renderedFont))].sort(),[...aliases].sort()))return hold('source-ink');
  const redLabel=shortLabel&&roles.every(r=>r.ink==='#ff0000'&&!r.bold&&!r.italic),palette=[...new Set(roles.map(r=>r.ink))];
  const literal=allowExactAuthoredLiteral===true&&owner.singleNativeLine===true&&roles.every((r,i)=>r.text===shows[i].text)&&!redLabel&&palette.length===1?resolveExactAuthoredLiteralStyles({source:owner.source,target:owner.target,authoredProof:authored,current:live}):null;
  if(shifted&&!literal)return hold('source-literal-style');
  // A coloured authored trait must not silently flatten into the old
  // neutral painter when the exact current target literal cannot bind.
  if(allowExactAuthoredLiteral===true&&owner.singleNativeLine===true&&!redLabel&&palette.some(x=>x!=='#000000')&&new Set(roles.map(r=>JSON.stringify([r.ink,r.bold,r.italic]))).size>1&&!literal)return hold('source-literal-style');
  let targetStyle;if(literal){targetStyle=literal.plan.baseStyle;}else if(redLabel){const style=resolveUniformAdaptiveParagraphStyles({source:owner.source,target:owner.target,authoredProof:authored,current:live});if(!style||style.plan.baseStyle.ink!=='#ff0000')return hold('source-style');targetStyle=style.plan.baseStyle;}
  else{const weights=new Map();for(const r of roles){const style={ink:r.ink,bold:r.bold,italic:r.italic},key=JSON.stringify(style),q=weights.get(key)??{style,n:0};q.n+=r.text.replace(/\s/gu,'').length;weights.set(key,q);}const rank=[...weights.values()].sort((a,b)=>b.n-a.n);if(!rank.length||rank[0].n===rank[1]?.n)return hold('source-style');targetStyle=rank[0].style;}
  if(!live()||!shared.current())return hold('source-style');
  const vp=pg.getViewport({scale});if(!same(vp.transform,transform)||Math.ceil(vp.width)!==W||Math.ceil(vp.height)!==H)return hold('viewport');
  // A small two-PDF-point fence, not a page rendering or a blank rectangle
  // assumption. The clean backing and target alpha must be measured inside.
  let cropScope=[scope[0]-(literal?Math.min(36,b.h*4):2),scope[1]-2,scope[2]+2,scope[3]+2];if(!inside(cropScope,view.viewBox)||shows.some(q=>!valid(q.bounds)||!inside(q.bounds,cropScope))||!linkProof.disjoint([cropScope]))return hold('crop');
  rect=project(cropScope,vp);
  const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,[ids]);let recorded=readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport:vp}),recordedBinding=null,recordedEnvelope=[],recordedConservative=false;
  // A previously recorded identical page viewport can still prove source
  // SHOW ownership even when this selected canvas was mounted separately.
  // It does not inherit original pixels. A current ordinary SHOW owner
  // independently reconciles every selected original source pixel and
  // refuses all unrelated or protected changes; renderer-wide pixel parity
  // is not a requirement for translating a native label.
  if(!recorded&&!literal&&live()&&shared.current()){
   const proof=readAdaptiveRecordedPageOperationProof({page:pg,viewport:vp});
   if(proof?.current()){recorded={proof};note('original-page-recorded-current');}
  }
  if(recorded){
   recordedBinding=hashes&&bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:recorded.proof.display,ops:OPS,groups:[ids],hashes});if(!recordedBinding?.current())return hold('source-recorded-binding');
   // PDF.js records byte-quantized bounds; its font-path recorder can
   // deliberately report the full page when character metrics cannot be
   // measured. This is a conservative dependency extent, not glyph ink.
   // Retain actual recorded SHOW identity, nonempty valid extent, and
   // its overlap with the independently selected source trace. Only use
   // a nearby recorded rectangle to expand the local crop. A broad one
   // never drives a render: retain the tight source/trace fence instead,
   // and every actual changed source pixel must still belong to its
   // authenticated recorded support and the local red-on-white evidence.
   const dx=2*Math.ceil(W/256)+Math.ceil(2*scale)+1,dy=2*Math.ceil(H/256)+Math.ceil(2*scale)+1,
     near=[rect[0]-dx,rect[1]-dy,rect[2]+dx,rect[3]+dy],bound=[];
   for(const i of recordedBinding.groups[0]){const rec=recorded.proof.record;if(rec.isEmpty(i))return hold('source-recorded-empty');
    const q=[Math.floor(rec.minX(i)*W),Math.floor(rec.minY(i)*H),Math.ceil(rec.maxX(i)*W),Math.ceil(rec.maxY(i)*H)];
    if(!valid(q)||!inside(q,[0,0,W,H])||!overlap(q,rect))return hold('source-recorded-disjoint');recordedEnvelope.push(q);
    if(!inside(q,near))recordedConservative=true;else bound.push([q[0]-1,q[1]-1,q[2]+1,q[3]+1]);}
   if(!recordedConservative)rect=union([rect,...bound]);else note('source-recorded-conservative');
   const a=vp.convertToPdfPoint(rect[0],rect[1]),z=vp.convertToPdfPoint(rect[2],rect[3]);cropScope=[Math.min(a[0],z[0]),Math.min(a[1],z[1]),Math.max(a[0],z[0]),Math.max(a[1],z[1])];
   if(!inside(cropScope,view.viewBox)||!linkProof.disjoint([cropScope])||!recorded.proof.current()||!recordedBinding.current())return hold('source-recorded-crop');
  }
  const [L,T,R,B]=rect,w=R-L,h=B-T;
  if(!inside(rect,[0,0,W,H])||w>(redLabel?190:1000)||h>(redLabel?40:55)||w<8||h<8)return hold('crop');
  const create=(x,y)=>{const c=createCanvas(x,y);if(!c||c===before||c===after||made.includes(c)||c.width!==x||c.height!==y)throw Error('canvas');made.push(c);return c;};
  const c=create(w,h),cleanCanvas=create(w,h),oc=prepareTrailingUrlRasterContext(c),cc=prepareTrailingUrlRasterContext(cleanCanvas),offset=[1,0,0,1,-L,-T];
  if(!oc||!cc)return hold('canvas');
  const complete=(task,canvas,filter,actual,background='white')=>{const r=task?._internalRenderTask;return r?.running===false&&r.cancelled===false&&r.graphicsReady===true&&r._pageIndex===page-1&&r.commonObjs===pg.commonObjs&&r.objs===pg.objs&&r.params?.canvas===canvas&&r.params.viewport===vp&&r.params.background===background&&same(r.params.transform,offset)&&r._operationsFilter===filter&&r.operatorList===actual&&actual?.lastChunk===true&&r.operatorListIdx===actual.fnArray.length&&actual.fnArray.length===actual.argsArray.length;};
  let originalTask,localRecorded=false;
  const recordLocalFo13=currentFo13LocalOriginalRecordRequired({section,edition,row,owner,rasters:raster,recorded,current:()=>live()&&shared.current()});
  if((literal||recordLocalFo13)&&!recorded){
   const localVp=pg.getViewport({scale,offsetX:-L,offsetY:-T}),expected=transform.slice();expected[4]-=L;expected[5]-=T;
   if(!same(localVp.transform,expected))return hold('source-literal-recorded-viewport');
   const start=beginAdaptiveRecordedRender({page:pg,canvas:c,viewport:localVp});if(!start)return hold('source-literal-recorded-start');
   originalTask=pg.render({canvas:c,viewport:localVp,background:'white',recordOperations:true});await originalTask.promise;
   if(!finishAdaptiveRecordedOriginalFrame(start,originalTask))return hold('source-literal-recorded-finish');
   recorded=readAdaptiveRecordedOriginalFrame({page:pg,canvas:c,viewport:localVp});if(!recorded)return hold('source-literal-recorded-readback');
   recordedBinding=hashes&&bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:recorded.proof.display,ops:OPS,groups:[ids],hashes});if(!recordedBinding?.current())return hold('source-recorded-binding');
   for(const i of recordedBinding.groups[0]){const rec=recorded.proof.record;if(rec.isEmpty(i))return hold('source-recorded-empty');const q=[L+Math.floor(rec.minX(i)*w),T+Math.floor(rec.minY(i)*h),L+Math.ceil(rec.maxX(i)*w),T+Math.ceil(rec.maxY(i)*h)];if(!valid(q)||!inside(q,rect))return hold('source-recorded-disjoint');recordedEnvelope.push(q);}
   localRecorded=true;if(recordLocalFo13)note('original-crop-local-recorded-current');
  }else{originalTask=pg.render({canvas:c,viewport:vp,transform:offset,background:'white'});await originalTask.promise;}
  const localOriginal=oc.getImageData(0,0,w,h).data,readCrop=canvas=>canvas.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data,original=readCrop(before);
  const originalRefusal=!localRecorded&&!complete(originalTask,c,null,originalTask._internalRenderTask?.operatorList)?'render-terminal':(!recorded||literal)&&!pixelEqual(localOriginal,original)?'renderer-parity':!live()||!shared.current()?'source-current':null;
  if(originalRefusal){note('original-crop-'+originalRefusal+'-held');return hold('original-crop');}
  let binding=null,alpha=null,filterCurrent=true;
  const filter=(i,actual)=>{if(!filterCurrent)return false;if(!binding){binding=hashes&&bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:[ids],hashes});alpha=binding&&bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,cc);}
   if(!binding?.sameList(actual)||!alpha){filterCurrent=false;return false;}return alpha.filter(i,actual);};
  let filtered;try{filtered=pg.render({canvas:cleanCanvas,viewport:vp,transform:offset,background:'white',operationsFilter:filter});await filtered.promise;}finally{alpha?.restore();}
  if(!filterCurrent||!alpha?.complete()||!binding?.current()||!binding.sameList(filtered?._internalRenderTask?.operatorList)||!complete(filtered,cleanCanvas,filter,filtered._internalRenderTask?.operatorList)||!live()||!shared.current())return hold('source-filter');
  if(recorded&&(!recorded.proof.current()||!recordedBinding?.current()))return hold('source-recorded-current');
  const literalScopes=literal?[...native.map(r=>r.scope),...raster,...linkProof.scopes]:[];if(literalScopes.some(q=>!valid(q)))return hold('source-literal-protected');
  const clean=cc.getImageData(0,0,w,h).data,ow=wordData(original),literalProtected=literalScopes.map(q=>project(q,vp)),blocked=(x,y)=>fixedBoxes.some(q=>has(q,x+L,y+T))||literalProtected.some(q=>has(q,x+L,y+T));
  const traceBox=project(union([scope,...shows.map(q=>q.bounds)]),vp),traceFence=[traceBox[0]-1,traceBox[1]-1,traceBox[2]+1,traceBox[3]+1];
  // The selected DISPLAY omission, exact mounted white/transparent replay,
  // and independent source trace below own every changed fringe pixel.
  // One pixel accounts for the half-open quantized recorder AA edge only;
  // it is never a general native/Save allowance or foreign paint mask.
  const sourceAllowed=(x,y)=>x>=1&&y>=1&&x<w-1&&y<h-1&&!blocked(x,y)&&(!recordedEnvelope.length||recordedEnvelope.some(q=>has(q,x+L,y+T)||literal&&has([q[0]-1,q[1]-1,q[2]+1,q[3]+1],x+L,y+T)));
  if(literal){
   const ink=[1,3,5].map(i=>parseInt(palette[0].slice(i,i+2),16)),lo=wordData(localOriginal),lc=wordData(clean),transparentBackground='rgba(0,0,0,0)';let strength=0,changed=0;
   const transparent=create(w,h),transparentClean=create(w,h),tg=prepareTrailingUrlRasterContext(transparent),cg=prepareTrailingUrlRasterContext(transparentClean);if(!tg||!cg)return hold('source-literal-alpha-canvas');tg.clearRect(0,0,w,h);cg.clearRect(0,0,w,h);
   const t=pg.render({canvas:transparent,viewport:vp,transform:offset,background:transparentBackground});await t.promise;
   if(!complete(t,transparent,null,t._internalRenderTask?.operatorList,transparentBackground)||!live()||!shared.current())return hold('source-literal-alpha-original');
   let tb=null,ta=null,tfCurrent=true;
   const tf=(i,actual)=>{if(!tfCurrent)return false;if(!tb){tb=hashes&&bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:[ids],hashes});ta=tb&&bindAdaptiveAlphaPaintFilter(tb.groups[0],tb.count,OPS.showText,cg);}if(!tb?.sameList(actual)||!ta){tfCurrent=false;return false;}return ta.filter(i,actual);};
   let tc;try{tc=pg.render({canvas:transparentClean,viewport:vp,transform:offset,background:transparentBackground,operationsFilter:tf});await tc.promise;}finally{ta?.restore();}
   if(!tfCurrent||!ta?.complete()||!tb?.current()||!tb.sameList(tc?._internalRenderTask?.operatorList)||!complete(tc,transparentClean,tf,tc._internalRenderTask?.operatorList,transparentBackground)||!live()||!shared.current())return hold('source-literal-alpha-clean');
   const tr=tg.getImageData(0,0,w,h).data,cr=cg.getImageData(0,0,w,h).data;
   if(!pixelEqual(authoredLocalWhiteReplay(transparent,create,w,h),localOriginal)||!pixelEqual(authoredLocalWhiteReplay(transparentClean,create,w,h),clean))return hold('source-literal-alpha-replay');
   for(let k=0;k<lo.length;k++){const i=k*4,x=k%w,y=Math.floor(k/w),delta=lo[k]!==lc[k],alpha=tr[i+3];
    if(!delta){if(tr.subarray(i,i+4).some((v,j)=>v!==cr[i+j]))return hold('source-literal-alpha-exterior');continue;}
    if(!alpha||cr[i+3]!==0||!authoredLocalTransparentColor(tr,i,ink)||!opaqueWhite(clean,i)||!sourceAllowed(x,y)||!has(traceFence,x+L,y+T)){return hold(!alpha?'source-literal-alpha-zero':cr[i+3]!==0?'source-literal-alpha-clean-nonzero':!authoredLocalTransparentColor(tr,i,ink)?'source-literal-alpha-color':!opaqueWhite(clean,i)?'source-literal-alpha-backing':!sourceAllowed(x,y)?(blocked(x,y)?'source-literal-alpha-protected':'source-literal-alpha-recorded-bounds'):'source-literal-alpha-trace');}changed++;if(alpha>=192)strength++;}
   if(changed<20||strength<8)return hold('source-literal-coverage');
  }
  const reconciled=(redLabel?reconcileOrdinaryWhiteLabelSourceInk:reconcileOrdinaryLocalOwnerInk)({localOriginal,localClean:clean,mounted:original,w,h,palette,allowMismatch:!literal&&!!recorded?.proof.current()&&!!recordedBinding?.current(),sourceAllowed,extraAllowed:(x,y)=>has(traceFence,x+L,y+T)});
  if(!reconciled||!scopedCjkGlyphCoverage(create)||!live()||!pixelEqual(readCrop(before),original))return hold('source-ink-backing');
  const oldBounds=reconciled.bounds,actualClean=reconciled.pixels;
  if(reconciled.mismatchCount)note('source-mounted-kernel-current');
  note('source-ready');
  let rendered,targetInk,targetBounds;
  const policy=literal&&readRecoveredAuthoredInkPolicy(literal.token,owner.target);
  if(literal){if(!policy)return hold('target-literal-current');const points=[...new Set([0,owner.target.length,...policy.styles.flatMap(r=>[r.start,r.end])])].sort((a,b)=>a-b);const runs=points.slice(0,-1).map((start,i)=>{const end=points[i+1],style=policy.styles.find(r=>r.start<=start&&start<r.end)??policy.baseStyle;return {text:owner.target.slice(start,end),start,end,ink:style.ink,bold:style.bold,italic:style.italic};});if(!recoveredAuthoredTargetRunsCurrent(literal.token,owner.target,runs))return hold('target-literal-current');}
  // The independently proved selected source omission stays at its exact
  // original local crop. Expand only the target backing from the already
  // mounted full original/host planes; never rerender the larger region.
  const owned=union([project(scope,vp),[L+oldBounds[0],T+oldBounds[1],L+oldBounds[2],T+oldBounds[3]]]),toPdf=q=>{const a=vp.convertToPdfPoint(q[0],q[3]),z=vp.convertToPdfPoint(q[2],q[1]);return [a[0],a[1],z[0],z[1]];};
  const foreign=[...native.filter(r=>r.kind!=='vector').map(r=>r.scope),...raster,...linkProof.scopes,...fixedBoxes.map(toPdf)];
  const vacancy=ordinaryLocalVacantArea({allowAdjacentVacancy:true,area:cropScope,sourceScopes:[toPdf(owned)],viewport:vp,before,host:after.getContext('2d'),foreign,nominalSize:b.h});
  let targetRect=rect;if(vacancy&&linkProof.disjoint([vacancy]))targetRect=union([rect,project(vacancy,vp)]);const [TL,TT,TR,TB]=targetRect,TW=TR-TL,TH=TB-TT;
  if(!inside(targetRect,[0,0,W,H])||!Number.isSafeInteger(TW*TH*4))return hold('target-crop');
  const readTarget=canvas=>canvas.getContext('2d',{willReadFrequently:true}).getImageData(TL,TT,TW,TH).data,wideOriginal=readTarget(before),wideClean=wideOriginal.slice(),wideHost=readTarget(after),originalWords=wordData(original),cleanWords=wordData(actualClean),wideOriginalWords=wordData(wideOriginal),wideCleanWords=wordData(wideClean),wideHostWords=wordData(wideHost);
  // Copy only independently selected source delta, keeping every original
  // unselected pixel in the expanded area intact.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const from=y*w+x,to=(T+y-TT)*TW+L+x-TL;if(originalWords[from]!==wideOriginalWords[to])return hold('target-source-current');if(originalWords[from]!==cleanWords[from])wideCleanWords[to]=cleanWords[from];}
  const support=[Math.max(1,owned[0]-TL),Math.max(1,owned[1]-TT),Math.min(TW-1,owned[2]-TL),Math.min(TH-1,owned[3]-TT)],foreignPixels=foreign.map(q=>project(q,vp));
  const targetBlocked=(x,y)=>{const X=x+TL,Y=y+TT,k=y*TW+x;return fixedBoxes.some(q=>has(q,X,Y))||literalProtected.some(q=>has(q,X,Y))||foreignPixels.some(q=>has(q,X,Y))&&!has(owned,X,Y)||wideOriginalWords[k]!==wideHostWords[k];};
  const natural=reflowOrdinaryLocalTarget({target:owner.target,supports:[support],width:TW,height:TH,sourceOriginal:wideOriginal,clean:wideClean,clearedHost:wideClean,baseStyle:policy?.baseStyle??targetStyle,styles:policy?.styles??[],nominalSize:b.h*scale,blocked:targetBlocked,current:()=>live()&&shared.current()&&(!literal||!!readRecoveredAuthoredInkPolicy(literal.token,owner.target)&&recorded.proof.current()&&recordedBinding.current()),createCanvas:create,fontFamily:font});
  if(!natural)return hold(literal?'target-literal-fit':'target-fit');({pixels:rendered,count:targetInk,box:targetBounds}=natural);
  if(pixelEqual(wideOriginal,rendered)||!live()||!binding.current()||!shared.current())return hold(literal?'target-literal-current':'target-coverage');
  note('target-ready');
  host=after.getContext('2d',{willReadFrequently:true});backup=host.getImageData(TL,TT,TW,TH);
  const merged=mergeOrdinaryLocalOwnerHost({original:wideOriginal,rendered,host:backup.data});if(!merged||!pixelEqual(readTarget(before),wideOriginal)||!pixelEqual(readTarget(after),backup.data)||!live())return hold('host-conflict');
  if(merged.priorPixels)note('host-neighbor-preserved');
  const pending=host.createImageData(TW,TH);pending.data.set(merged.pixels);host.putImageData(pending,TL,TT);mounted=true;rect=targetRect;
  if(!pixelEqual(readTarget(after),merged.pixels)||!postCommit()||!live()){host.putImageData(backup,TL,TT);mounted=false;return hold('host-protection');}
  const sourceBox=[oldBounds[0]+L,oldBounds[1]+T,oldBounds[2]+L,oldBounds[3]+T],targetBox=[targetBounds[0]+TL,targetBounds[1]+TT,targetBounds[2]+TL,targetBounds[3]+TT],regions=[sourceBox,targetBox],geometrySha=sha(JSON.stringify([scope,targetRect,regions,transform,fixedBoxes])),beforeRegionSha=await digest(copyReviewedFixedBytes(backup.data,true)),afterRegionSha=await digest(copyReviewedFixedBytes(merged.pixels,true));
  const owTarget=wordData(backup.data),rw=wordData(merged.pixels),changedCells=[];for(let k=0;k<owTarget.length;k++)if(owTarget[k]!==rw[k])changedCells.push([k,rw[k]]);
  // One completed source/target/host custody handoff. The scoped parser's
  // independent authored proof must still be live after both physical draws,
  // commit and asynchronous hashes. Once sealed, closing that owning parser
  // must not revoke the unchanged mounted draft. Later receipt checks bind
  // the same original bytes, live owner/target and actual pixel masks; no
  // reusable source/paint authority is exported from the closed lease.
  const literalSeal=literal?copyReviewedFixedBytes(source):null;
  const literalCommitCurrent=()=>!literal||!!readRecoveredAuthoredInkPolicy(literal.token,owner.target)&&recorded.proof.current()&&recordedBinding.current()&&binding.current()&&shared.current()&&equalReviewedFixedBytes(source,literalSeal);
  if(!literalCommitCurrent()){host.putImageData(backup,TL,TT);mounted=false;return hold('host-literal-completion');}
  let active=true;const receiptCurrent=()=>{try{const currentWords=wordData(readTarget(after));return active=active&&live()&&(!literal||equalReviewedFixedBytes(source,literalSeal))&&pixelEqual(readCrop(before),original)&&changedCells.every(([i,v])=>currentWords[i]===v);}catch{return active=false;}};
  const changedPixels=changedCells.length;
  if(!hex(owner.membership.anchorSHA)||!hex(geometrySha)||!hex(beforeRegionSha)||!hex(afterRegionSha)||beforeRegionSha===afterRegionSha||!changedPixels||!receiptCurrent()){host.putImageData(backup,TL,TT);mounted=false;return hold('host-receipt');}
  const observation=Object.freeze({ordinal:owner.ordinal,sourceSha:owner.sourceSHA,targetSha:owner.targetSHA,anchorSha:owner.membership.anchorSHA,geometrySha,beforeRegionSha,afterRegionSha,changedPixels,sourceLines:1,targetLines:natural.targetLineCount,kind:'adaptive-owner-region',draftOnly:true,semanticApproved:false,previewOnly:true,saveVerified:false});
  const prior=fastFrames.get(after);const priorCurrent=prior?.before===before&&prior.edition===edition&&prior.page===page&&prior.current()===true&&!prior.rows.some(q=>q.ordinal===owner.ordinal)?prior:null;
  const combined=()=>receiptCurrent()&&(!priorCurrent||priorCurrent.current());
  fastFrames.set(after,Object.freeze({before,edition,page,current:combined,rows:Object.freeze([...(priorCurrent?.rows??[]),observation])}));
  note('committed');return Object.freeze({placements:Object.freeze([Object.freeze({rowId:owner.ordinal,source:owner.source,translation:owner.target,boxes:Object.freeze([Object.freeze(targetBox)]),previewOnly:true,saveVerified:false})]),deltaBoxes:Object.freeze(regions.map(q=>Object.freeze(q.slice()))),current:receiptCurrent,previewOnly:true,saveVerified:false,sourceCount:1,targetCount:1});
 }catch{if(mounted&&host&&backup&&rect)try{host.putImageData(backup,rect[0],rect[1]);}catch{}return hold('exception');}
 finally{for(const c of made)try{c.width=c.height=1;}catch{}}
}


// Exact full-frame visual-only delta: a separately proved native glyph
// owner may change only its own actual source/target mask envelopes, never
// an earlier owner, protected link/stamp, or any other backing pixel.
export function verifyDetachedOrdinaryLabelDelta({previous,next,width,height,regions,protectedBoxes}={}){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!reviewedFixedBytes(previous,true)||!reviewedFixedBytes(next,true)||previous.length!==width*height*4||next.length!==previous.length||!Array.isArray(regions)||!regions.length||regions.length>24||!Array.isArray(protectedBoxes)||protectedBoxes.length>4096||[...regions,...protectedBoxes].some(q=>!valid(q)||!q.every(Number.isSafeInteger)||!inside(q,[0,0,width,height])))return false;
  const a=wordData(previous),b=wordData(next);let changed=0;
  for(let k=0;k<a.length;k++)if(a[k]!==b[k]){const x=k%width,y=Math.floor(k/width);if(!regions.some(q=>has(q,x,y))||protectedBoxes.some(q=>has(q,x,y)))return false;changed++;}
  return changed>0;
 }catch{return false;}
}
// A carrier with a strict protected image rectangle remains on its own
// unchanged canvas. This is a separate ordinary visual-draft layer using
// the existing independently measured short-native-glyph source route.
// It cannot mint any native/worker/Save receipt for the composed image.
export async function composeDetachedOrdinaryNativeLabels({doc,section,rows,terms,sourceSession,before,strictAfter,viewport,protectedBoxes,createCanvas,OPS,current,strictCurrent,signal,onStage}={}){
 let visual=null,accepted=false;
 const note=phase=>{try{onStage?.('ordinary-detached-label-'+phase);}catch{}};
 try{
  const W=before?.width,H=before?.height;
  if(!sourceSession||!doc||doc.sections?.[section?.p-1]!==section||!Array.isArray(rows)||!rows.length||rows.length>12||typeof current!=='function'||typeof strictCurrent!=='function'||current()!==true||strictCurrent()!==true||before===strictAfter||strictAfter?.width!==W||strictAfter?.height!==H||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!valid(q)||!q.every(Number.isSafeInteger)||!inside(q,[0,0,W,H])))return null;
  const source=copyReviewedFixedBytes(canvasPixels(before),true),strict=copyReviewedFixedBytes(canvasPixels(strictAfter),true),fixed=protectedBoxes.map(q=>q.slice());
  visual=createCanvas(W,H);if(!visual||visual===before||visual===strictAfter||visual.width!==W||visual.height!==H)return null;
  const ctx=visual.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'}),initial=ctx.createImageData(W,H);initial.data.set(strict);ctx.putImageData(initial,0,0);
  let validFrame=true,expected=new Uint8ClampedArray(strict),proofs=[],placements=[],changedAreas=[];
  const stable=()=>{try{return validFrame=validFrame&&!signal?.aborted&&current()===true&&strictCurrent()===true&&before.width===W&&before.height===H&&strictAfter.width===W&&strictAfter.height===H&&visual.width===W&&visual.height===H&&equalReviewedFixedBytes(canvasPixels(before),source,true,false)&&equalReviewedFixedBytes(canvasPixels(strictAfter),strict,true,false);}catch{return validFrame=false;}};
  const visualCurrent=()=>{try{return validFrame=validFrame&&stable()&&pixelEqual(canvasPixels(visual),expected)&&proofs.every(p=>p.current()===true);}catch{return validFrame=false;}};
  if(!visualCurrent())return null;
  for(const row of rows){
   if(!visualCurrent())return null;
   const owner=readOrdinaryDraftNativeOwner(row.ordinaryDraftOwner,{doc,section,ordinal:row.ordinal,target:row.target,terms,context:row.context});
   if(!owner||owner.unit.boxes.length!==1||!/^\p{L}[A-Za-z ]{0,23}$/u.test(owner.source)||!/^\p{Script=Han}{1,6}$/u.test(owner.target))continue;
   const exactDiagram=currentFo13DetachedNativeLabelAdmitted({section,edition:doc.fileDigest,row});
   const sourceBand=exactDiagram?captureFo13RightDiagramSourceBand({edition:doc.fileDigest,section,ordinal:row.ordinal,before,after:visual}):null;
   if(exactDiagram&&!sourceBand?.stillVisible()){onStage?.('fo13-detached-right-label-source-held');continue;}
   if(exactDiagram)onStage?.('fo13-detached-right-label-attempted');
   const hard=[...fixed,...changedAreas],previous=expected;
   const proof=await renderOrdinaryOwnedWhiteLabelPreview({doc,section,rows:[row],terms,sourceSession,before,after:visual,viewport,protectedBoxes:hard,createCanvas,OPS,current:stable,postCommit:()=>stable()&&(!exactDiagram||sourceBand.changed()),signal,onStage});
   const next=canvasPixels(visual);
   if(!proof){if(!visualCurrent())return null;if(exactDiagram)onStage?.('fo13-detached-right-label-paint-held');continue;}
   const regions=proof.deltaBoxes,receipt=readOrdinaryFastPagePlacementObservation({before,after:visual,edition:doc.fileDigest,page:section.p});
   if(!stable()||!proof.current()||!receipt?.rows.some(q=>q.ordinal===owner.ordinal&&q.sourceSha===owner.sourceSHA&&q.targetSha===owner.targetSHA)||!verifyDetachedOrdinaryLabelDelta({previous,next,width:W,height:H,regions,protectedBoxes:hard}))return null;
   expected=new Uint8ClampedArray(copyReviewedFixedBytes(next,true));proofs.push(exactDiagram?{current:()=>proof.current()&&sourceBand.changed()}:proof);placements.push(...proof.placements);changedAreas.push(...regions.map(q=>q.slice()));if(exactDiagram)onStage?.('fo13-detached-right-label-current');
   if(!visualCurrent())return null;
  }
  if(!placements.length||!visualCurrent()||!verifyDetachedOrdinaryLabelDelta({previous:new Uint8ClampedArray(strict),next:expected,width:W,height:H,regions:changedAreas,protectedBoxes:fixed}))return null;
  accepted=true;note('current');
  return Object.freeze({canvas:visual,placements:Object.freeze(placements),deltaBoxes:Object.freeze(changedAreas.map(q=>Object.freeze(q.slice()))),current:visualCurrent,previewOnly:true,saveVerified:false,sourceOnly:true,paintAuthority:false});
 }catch{return null;}finally{if(visual&&!accepted)try{visual.width=visual.height=1;}catch{}}
}
