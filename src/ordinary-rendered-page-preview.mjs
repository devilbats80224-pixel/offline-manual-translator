import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
// Ordinary Preview only. The exact original PDF remains immutable. Suppress
// selected SHOW paint (not text advance) in its actual completed renderer,
// then render each authenticated target in its own disjoint available area.
// A held cohort changes nothing; complex PDF/Save uses the established path.
import {readOrdinaryDraftNativeOwner} from './ordinary-native-draft-owner.mjs';
import {acquireAdaptivePreviewSourcePage,readAdaptivePreviewSessionSource} from './adaptive-preview-source-session.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {bindRecoveredNativeDisplayShows,beginAdaptiveRecordedRender,finishAdaptiveRecordedRender,readAdaptiveRecordedOriginalFrame,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter,prepareTrailingUrlRasterContext} from './pdf-native-display-replacement.mjs';
import {resolveAdaptiveParagraphStyles,resolveUniformAdaptiveParagraphStyles} from './pdf-adaptive-paragraph-style.mjs';
import {planAdaptivePdfParagraph,deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes} from './pdf-paragraph-reflow.mjs';
import {rasterizeAdaptiveStyledRows,redrawAdaptiveStyledAlphaTiles,matchesAdaptivePreviewLineContract} from './pdf-adaptive-paragraph-carrier.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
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
const equivalent=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const stageName='ordinary-fast-',fastFrames=new WeakMap();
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
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000||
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
export async function renderOrdinaryDisjointOwnerPage({doc,section,rows,terms,sourceSession,before,after,viewport,protectedBoxes,createCanvas,OPS,current,postCommit,signal,onStage}={}){
 const made=[];let committed=false,base=null,afterCtx=null;
 const note=(phase)=>{try{onStage?.(stageName+phase);}catch{}};
 const hold=phase=>{note(phase+'-held');return null;};
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||!sourceSession||!Array.isArray(rows)||!rows.length||rows.length>12||typeof current!=='function'||typeof postCommit!=='function'||typeof createCanvas!=='function'||!Array.isArray(protectedBoxes)||!protectedBoxes.every(valid)||before===after||before.width!==after.width||before.height!==after.height||signal?.aborted)return hold('input');
  const page=section.p,edition=doc.fileDigest,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page,edition});
  const W=before.width,H=before.height,scale=viewport?.scale,transform=viewport?.transform?.slice(),fixedBoxes=protectedBoxes.map(q=>q.slice());
  if(!source||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||W*H>1440000||!Number.isFinite(scale)||scale<=0||scale>1.8||transform?.length!==6)return hold('input');
  const create=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===after||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  let liveState=true;const readOwner=r=>readOrdinaryDraftNativeOwner(r.ordinaryDraftOwner,{doc,section,ordinal:r.ordinal,target:r.target,terms,context:r.context});
  const selected=rows.map(row=>({row,owner:readOwner(row)}));if(selected.some(o=>!o.owner)||new Set(selected.map(o=>o.owner.ordinal)).size!==rows.length)return hold('owner');
  const live=()=>{try{return liveState=liveState&&!signal?.aborted&&before.width===W&&before.height===H&&after.width===W&&after.height===H&&same(viewport.transform,transform)&&same(protectedBoxes,fixedBoxes)&&selected.every(({row,owner})=>readOwner(row)===owner)&&current()===true;}catch{return liveState=false;}};
  if(!live())return hold('owner-current');note('begin');
  const shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc});if(!shared?.current()||!live())return hold('source-page');
  const {page:pg,raw,list,view,independent,proofRows}=shared;
  const linkProof=capturePassivePreviewLinkScopes(shared.annotations,view.viewBox);if(!linkProof?.current())return hold('source-page');
  const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);if(!trace||trace.modes.length)return hold('source-trace');
  const selections=[],flatLines=[],indices=[],showIndices=[],used=new Set();
  for(const {row,owner} of selected){
   const genuine=independent.units[owner.ordinal],proof=proofRows[owner.ordinal];
   if(!genuine||proof?.sourceSHA!==owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(genuine.boxes.map(box),owner.unit.boxes.map(box))||genuine.boxes.length!==owner.membership.lines.length)return hold('source-owner');
   const lineStart=flatLines.length;
   for(const [i,b] of genuine.boxes.entries()){
    const line=owner.membership.lines[i],scope=box(b);
    if(stableLine(page,owner.ordinal,i,b,line.indices,raw)!==line.stableLineSHA)return hold('source-line');
    const identity=compileNativeMicroUnitIdentity(b.text),matched=identity&&matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true});
    if(!matched||matched.length!==1||identity.unitCount>0)return hold('source-show');
    const shows=matched[0].map(n=>trace.out[n]),ids=shows.map(q=>q.i);
    if(shows.some(q=>!q.eligible)||ids.some(n=>used.has(n))||!identity.exact(shows.map(r=>r.text).join('')))return hold('source-show');
    ids.forEach(n=>used.add(n));flatLines.push({scope,ids,source:b.text,aliases:new Set(line.indices.map(n=>raw.items[n].fontName))});indices.push(...line.indices);showIndices.push(...ids);
   }
   selections.push({row,owner,first:lineStart,count:flatLines.length-lineStart});
  }
  if(!linkProof.disjoint(flatLines.map(l=>l.scope)))return hold('source-link-overlap');
  if(!flatLines.length||flatLines.length>24||showIndices.length>192||showIndices.some((n,i)=>i&&n<=showIndices[i-1])||indices.some((n,i)=>i&&n<=indices[i-1])||!live())return hold('source-order');
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:showIndices,view:view.viewBox});
  if(!marks||marks.length)return hold('source-marks');
  const native=atomicSourceProtectedGeometry(raw,new Set(indices),list,view.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,shared.annotations.length);
  if(!native||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length)return hold('source-graphics');
  const protectedScopes=[...native.map(r=>r.scope),...raster,...linkProof.scopes];
  if(protectedScopes.some(q=>!valid(q)))return hold('source-protection');
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:showIndices,adaptiveDecorationResources:raster.length>0,sourceSession,current:live});
  if(!authored||authored.roles.length!==showIndices.length||!live()||!shared.current())return hold('source-roles');
  const roles=new Map(authored.roles.map(r=>[r.index,r]));
  for(const l of flatLines){l.runs=l.ids.map(n=>roles.get(n));if(l.runs.some(r=>!r||!l.aliases.has(r.renderedFont))||!equivalent([...new Set(l.runs.map(r=>r.renderedFont))].sort(),[...l.aliases].sort())||l.runs.some(r=>r.ink!=='#000000'))return hold('source-ink');}
  for(const o of selections){const runs=flatLines.slice(o.first,o.first+o.count).flatMap(l=>l.runs);o.styles=resolveAdaptiveParagraphStyles({source:o.owner.source,target:o.owner.target,runs,context:o.row.context,edition,page,ordinal:o.owner.ordinal,approvedTargetCurrent:live,committedTarget:o.owner.target});if(!o.styles)return hold('source-style');}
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
  const groups=flatLines.map(l=>l.ids),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups),binding=hashes&&bindRecoveredNativeDisplayShows({sourceList:list,displayList:recorded.display,ops:OPS,groups,hashes});
  if(!binding?.current()||!recorded.current())return hold('display-binding');
  if(!retained&&!pixelEqual(original,canvasPixels(before)))return hold('original-host');
  const sourcePaintSupport=binding.groups.map(g=>g.map(i=>{const rec=recorded.record;if(rec.isEmpty(i))throw Error('recorded-empty');const q=[rec.minX(i),rec.minY(i),rec.maxX(i),rec.maxY(i)];if(!valid(q)||q.some(x=>x<0||x>1)||same(q,[0,0,1,1]))throw Error('recorded-bounds');const a=vp.convertToPdfPoint(Math.floor(q[0]*W),Math.floor(q[1]*H)),b=vp.convertToPdfPoint(Math.ceil(q[2]*W),Math.ceil(q[3]*H));return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];}));
  const cleanCanvas=create(W,H),cleanCtx=prepareTrailingUrlRasterContext(cleanCanvas),f=binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,cleanCtx):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,cleanCtx);
  if(!f||!live())return hold('source-filter');
  let filterCurrent=true;const filter=(i,l)=>{if(!binding.sameList(l)){filterCurrent=false;return false;}return f.filter(i,l);};
  let filtered;try{filtered=pg.render({canvas:cleanCanvas,viewport:vp,background:'white',operationsFilter:filter});await filtered.promise;}catch(e){f.restore();throw e;}
  if(!f.complete()||!filterCurrent||!binding.current()||!recorded.current()||!recoveredNativeDisplayTaskFinished(filtered,pg,cleanCanvas,vp,filter,recorded.display)||!live()||!shared.current())return hold('source-filter-current');
  const clean=canvasPixels(cleanCanvas),point=(x,y)=>vp.convertToViewportPoint(x,y);
  const ownerNominal=selections.map(o=>union(flatLines.slice(o.first,o.first+o.count).map(l=>l.scope))),ownerSupport=selections.map(o=>sourcePaintSupport.slice(o.first,o.first+o.count).flat());
  const scopeInput={sourceScopes:ownerNominal,sourcePaintSupport:ownerSupport,protectedScopes,page:view.viewBox};
  let scopes=deriveAdaptiveRecordedSourceScopes(scopeInput);
  if(!scopes||scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlap(q,r)))){
   const measured=deriveAdaptiveMeasuredSourceScopes({...scopeInput,original:{w:W,h:H,pixels:original,point},clean:{w:W,h:H,pixels:clean,point},current:live});
   if(!measured?.current()||measured.reason!=='current'||measured.exterior!==0||!measured.scopes)return hold('source-scope-'+(measured?.reason??'unknown'));
   scopes=measured.scopes;
  }
  if(scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlap(q,r))))return hold('source-scope');
  const sourcePixelScopes=scopes.map(q=>project(q,vp)),foreignPixels=[...protectedScopes.map(q=>project(q,vp)),...fixedBoxes];
  if(sourcePixelScopes.some((q,i)=>!inside(q,[0,0,W,H])||foreignPixels.some(p=>overlap(q,p))||sourcePixelScopes.some((p,j)=>i!==j&&overlap(q,p))))return hold('source-pixel-scope');
  const ow=wordData(original),cw=wordData(clean),sourceCounts=sourcePixelScopes.map(()=>[0,0]),actualLines=flatLines.map((l,i)=>[project(l.scope,vp),...sourcePaintSupport[i].map(q=>project(q,vp))]),lineCounts=actualLines.map(()=>[0,0]);
  for(let cell=0;cell<ow.length;cell++)if(ow[cell]!==cw[cell]){
   const x=cell%W,y=Math.floor(cell/W),matches=sourcePixelScopes.flatMap((q,i)=>has(q,x,y)?[i]:[]),k=cell*4;
   if(matches.length!==1||foreignPixels.some(q=>has(q,x,y))||!opaqueWhite(clean,k)||!neutral(original,k))return hold('source-exterior');
   const o=selections[matches[0]],lineHits=actualLines.flatMap((g,i)=>i>=o.first&&i<o.first+o.count&&g.some(q=>has(q,x,y))?[i]:[]);
   if(!lineHits.length)return hold('source-line-support');
   if(lineHits.length===1){const c=lineCounts[lineHits[0]];c[0]++;if(dark(original,k))c[1]++;}
   const c=sourceCounts[matches[0]];c[0]++;if(dark(original,k))c[1]++;
  }
  if([...sourceCounts,...lineCounts].some(([a,b])=>a<20||b<8))return hold('source-ink-coverage');
  note('source-ready');
  const vacancy=q=>{const r=project(q,vp);if(!inside(r,[0,0,W,H]))return false;for(let y=r[1];y<r[3];y++)for(let x=r[0];x<r[2];x++){const k=(y*W+x)*4;if(!opaqueWhite(original,k)||!opaqueWhite(clean,k))return false;}return true;};
  const measuring=create(8,8),ctx=measuring.getContext('2d'),measure=(text,size,style)=>{
   ctx.font=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;
   const m=ctx.measureText(text),carrier=Array.from(text).reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/(size*4)*1000),0)*size/1000;
   return {width:Math.max(m.width/4,carrier),left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};
  };
  const planned=[],allTargetScopes=[];
  for(const [oi,o] of selections.entries()){
   const ss=[scopes[oi]],other=scopes.filter((_,i)=>i!==oi),allProtected=[...protectedScopes,...other,...allTargetScopes];
   const plan=planAdaptivePdfParagraph({target:o.owner.target,sourceScopes:ss,page:view.viewBox,protectedScopes:allProtected,nominalSize:Math.min(...o.owner.unit.boxes.map(b=>b.h)),measure,baseStyle:o.styles.baseStyle,styles:o.styles.styles,isVacant:vacancy,current:()=>live(),memoizedMeasurement:true});
   if(!plan||!matchesAdaptivePreviewLineContract(plan.lines,o.owner.target))return hold('target-fit');
   const p=plan.targetScopes.map(q=>project(q,vp));
   if(p.some((q,i)=>!inside(q,[0,0,W,H])||foreignPixels.some(r=>overlap(q,r))||p.some((r,j)=>i!==j&&overlap(q,r))||planned.flatMap(v=>v.targetPixels).some(r=>overlap(q,r))||other.map(r=>project(r,vp)).some(r=>overlap(q,r))))return hold('target-scope');
   planned.push({...o,oi,plan,targetPixels:p});allTargetScopes.push(...plan.targetScopes);
  }
  const targetRows=planned.flatMap(o=>o.plan.lines.map(l=>({box:l.scope,localized:l.text,placement:{x:l.x,y:l.y,size:l.size},runs:l.runs,createCanvas:create})));
  if(targetRows.length>24)return hold('target-count');
  const first=await rasterizeAdaptiveStyledRows({rows:targetRows,createCanvas:create,current:live,encodePNG:false,captureAlpha:true});
  const second=first&&redrawAdaptiveStyledAlphaTiles({rows:targetRows,first,createCanvas:create,current:live});
  if(!first||!second||!live()||!same(first.opticalTiles,second.opticalTiles))return hold('target-raster');
  const outputCanvas=create(W,H),output=outputCanvas.getContext('2d',{willReadFrequently:true});output.drawImage(cleanCanvas,0,0);
  for(const [i,t] of first.actualTiles.entries()){
   if(!equalReviewedFixedBytes(t.alpha,second.actualTiles[i].alpha)||t.ink!=='#000000')return hold('target-mask');
   const tile=create(t.width,t.height),g=tile.getContext('2d'),data=g.createImageData(t.width,t.height);for(let k=0;k<t.alpha.length;k++)data.data[k*4+3]=t.alpha[k];g.putImageData(data,0,0);
   const a=vp.convertToViewportPoint(t.x,t.y+t.drawHeight),b=vp.convertToViewportPoint(t.x+t.drawWidth,t.y);output.drawImage(tile,a[0],a[1],b[0]-a[0],b[1]-a[1]);
  }
  const rendered=canvasPixels(outputCanvas),rw=wordData(rendered),targetPixels=planned.flatMap(o=>o.targetPixels),targetCounts=targetPixels.map(()=>[0,0]);
  for(let cell=0;cell<cw.length;cell++)if(cw[cell]!==rw[cell]){const x=cell%W,y=Math.floor(cell/W),matches=targetPixels.flatMap((q,i)=>has(q,x,y)?[i]:[]),k=cell*4;
   if(matches.length!==1||foreignPixels.some(q=>has(q,x,y))||!opaqueWhite(clean,k)||!neutral(rendered,k))return hold('target-exterior');
   const c=targetCounts[matches[0]];c[0]++;if(dark(rendered,k))c[1]++;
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
  const record=Object.freeze({before,edition,page,current:receiptCurrent,rows:Object.freeze(observations)});if(!receiptCurrent()){afterCtx.putImageData(base,0,0);committed=false;return hold('host-receipt');}fastFrames.set(after,record);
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
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w>190||h>40||![localOriginal,localClean,mounted].every(a=>reviewedFixedBytes(a,true)&&a.length===w*h*4)||typeof sourceAllowed!=='function'||typeof extraAllowed!=='function')return null;
  const red=(p,i)=>p[i]===255&&p[i+1]===p[i+2]&&p[i+1]<255&&p[i+3]===255,lo=wordData(localOriginal),lc=wordData(localClean),mo=wordData(mounted),mask=new Uint8Array(w*h),out=new Uint8ClampedArray(copyReviewedFixedBytes(mounted,true));let localCount=0,hostCount=0,extraCount=0,mismatchCount=0,bounds=[w,h,0,0];
  for(let k=0;k<lo.length;k++)if(lo[k]!==lc[k]){
   const x=k%w,y=Math.floor(k/w),i=k*4;if(!red(localOriginal,i)||!opaqueWhite(localClean,i)||!sourceAllowed(x,y))return null;mask[k]=1;localCount++;
  }
  if(localCount<8||localCount>w*h*.65)return null;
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
  if(hostCount<8||hostCount>w*h*.65||!valid(bounds))return null;
  return Object.freeze({pixels:out,localCount,hostCount,extraCount,mismatchCount,bounds:Object.freeze(bounds),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

// Narrow local Preview-only native equipment label. An opaque raster/vector
// rectangle may cross the source *envelope*; its actual backing must prove
// white under every independently omitted red source pixel and every target
// glyph. Nothing in the source graph/ordinary or Save policies is relaxed.
// The real source/target owner and complete renderer SHOW inventory are
// re-bound; only the bounded local pixel transaction is mounted.
export async function renderOrdinaryOwnedWhiteLabelPreview({doc,section,rows,terms,sourceSession,before,after,viewport,protectedBoxes,createCanvas,OPS,current,postCommit,signal,onStage}={}){
 const made=[];let mounted=false,backup=null,host=null,rect=null;
 const note=phase=>{try{onStage?.('ordinary-white-label-'+phase);}catch{}};
 const hold=phase=>{note(phase+'-held');return null;};
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||!sourceSession||!Array.isArray(rows)||rows.length!==1||typeof current!=='function'||typeof postCommit!=='function'||typeof createCanvas!=='function'||!Array.isArray(protectedBoxes)||!protectedBoxes.every(valid)||before===after||before.width!==after.width||before.height!==after.height||signal?.aborted)return hold('input');
  const row=rows[0],page=section.p,edition=doc.fileDigest,source=readAdaptivePreviewSessionSource(sourceSession,{doc,page,edition}),scale=viewport?.scale,transform=viewport?.transform?.slice(),fixedBoxes=protectedBoxes.map(q=>q.slice()),W=before.width,H=before.height;
  if(!source||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||W*H>1440000||!Number.isFinite(scale)||scale<1||scale>1.8||transform?.length!==6||viewport.rotation!==0)return hold('input');
  const readOwner=()=>readOrdinaryDraftNativeOwner(row.ordinaryDraftOwner,{doc,section,ordinal:row.ordinal,target:row.target,terms,context:row.context}),owner=readOwner();
  if(!owner||owner.membership.lines.length!==1||owner.unit.boxes.length!==1||!/^\p{L}[A-Za-z ]{0,23}$/u.test(owner.source)||!/^\p{Script=Han}{1,6}$/u.test(owner.target))return hold('owner');
  let liveState=true;const live=()=>{try{return liveState=liveState&&!signal?.aborted&&before.width===W&&before.height===H&&after.width===W&&after.height===H&&same(viewport.transform,transform)&&same(protectedBoxes,fixedBoxes)&&readOwner()===owner&&current()===true;}catch{return liveState=false;}};
  if(!live())return hold('owner-current');note('begin');
  const shared=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page,edition,doc});if(!shared?.current()||!live())return hold('source-page');
  const {page:pg,raw,list,view,independent,proofRows}=shared,genuine=independent.units[owner.ordinal],proof=proofRows[owner.ordinal],line=owner.membership.lines[0];
  if(!genuine||genuine.boxes.length!==1||proof?.sourceSHA!==owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(genuine.boxes.map(box),owner.unit.boxes.map(box)))return hold('source-owner');
  const b=genuine.boxes[0],scope=box(b);
  if(!valid(scope)||b.w>100||b.h<5||b.h>16||stableLine(page,owner.ordinal,0,b,line.indices,raw)!==line.stableLineSHA)return hold('source-line');
  const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS),identity=compileNativeMicroUnitIdentity(b.text),matched=trace&&identity&&matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true});
  if(!trace||trace.modes.length||!matched||matched.length!==1||identity.unitCount>0)return hold('source-show');
  const shows=matched[0].map(n=>trace.out[n]),ids=shows.map(q=>q.i);
  if(!shows.every(q=>q.eligible)||!identity.exact(shows.map(r=>r.text).join(''))||ids.some((n,i)=>i&&n<=ids[i-1]))return hold('source-show');
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:view.viewBox}),linkProof=capturePassivePreviewLinkScopes(shared.annotations,view.viewBox);
  if(!marks||marks.length||!linkProof?.current()||!linkProof.disjoint([scope]))return hold('source-protection');
  const native=atomicSourceProtectedGeometry(raw,new Set(line.indices),list,view.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,shared.annotations.length);
  if(!native||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!raster.some(q=>overlap(q,scope))&&!native.some(q=>q.kind==='vector'&&overlap(q.scope,scope)))return hold('source-graphics');
  // Actual source font/ink, only regular uniform red labels; no mixed,
  // underline, symbolic, black paragraph or caller-chosen palette lane.
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:ids,adaptiveDecorationResources:true,retainOriginalMode:false,retainOriginalTargets:[{scope,original:b.text}],sourceSession,current:live});
  const aliases=new Set(line.indices.map(n=>raw.items[n].fontName)),roles=authored?.roles;
  if(!roles||roles.length!==ids.length||roles.some((r,i)=>r.index!==ids[i]||r.ink!=='#ff0000'||r.bold||r.italic||!aliases.has(r.renderedFont))||!equivalent([...new Set(roles.map(r=>r.renderedFont))].sort(),[...aliases].sort()))return hold('source-ink');
  const style=resolveUniformAdaptiveParagraphStyles({source:owner.source,target:owner.target,authoredProof:authored,current:live});if(!style||style.plan.baseStyle.ink!=='#ff0000'||!live()||!shared.current())return hold('source-style');
  const vp=pg.getViewport({scale});if(!same(vp.transform,transform)||Math.ceil(vp.width)!==W||Math.ceil(vp.height)!==H)return hold('viewport');
  // A small two-PDF-point fence, not a page rendering or a blank rectangle
  // assumption. The clean backing and target alpha must be measured inside.
  let cropScope=[scope[0]-2,scope[1]-2,scope[2]+2,scope[3]+2];if(!inside(cropScope,view.viewBox)||shows.some(q=>!valid(q.bounds)||!inside(q.bounds,cropScope))||!linkProof.disjoint([cropScope]))return hold('crop');
  rect=project(cropScope,vp);
  const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,[ids]),recorded=readAdaptiveRecordedOriginalFrame({page:pg,canvas:before,viewport:vp});let recordedBinding=null,recordedEnvelope=[],recordedConservative=false;
  if(recorded){
   recordedBinding=hashes&&bindRecoveredNativeDisplayShows({sourceList:list,displayList:recorded.proof.display,ops:OPS,groups:[ids],hashes});if(!recordedBinding?.current())return hold('source-recorded-binding');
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
  if(!inside(rect,[0,0,W,H])||w>190||h>40||w<8||h<8)return hold('crop');
  const create=(x,y)=>{const c=createCanvas(x,y);if(!c||c===before||c===after||made.includes(c)||c.width!==x||c.height!==y)throw Error('canvas');made.push(c);return c;};
  const c=create(w,h),cleanCanvas=create(w,h),oc=prepareTrailingUrlRasterContext(c),cc=prepareTrailingUrlRasterContext(cleanCanvas),offset=[1,0,0,1,-L,-T];
  if(!oc||!cc)return hold('canvas');
  const complete=(task,canvas,filter,actual)=>{const r=task?._internalRenderTask;return r?.running===false&&r.cancelled===false&&r.graphicsReady===true&&r._pageIndex===page-1&&r.commonObjs===pg.commonObjs&&r.objs===pg.objs&&r.params?.canvas===canvas&&r.params.viewport===vp&&r.params.background==='white'&&same(r.params.transform,offset)&&r._operationsFilter===filter&&r.operatorList===actual&&actual?.lastChunk===true&&r.operatorListIdx===actual.fnArray.length&&actual.fnArray.length===actual.argsArray.length;};
  const originalTask=pg.render({canvas:c,viewport:vp,transform:offset,background:'white'});await originalTask.promise;
  const localOriginal=oc.getImageData(0,0,w,h).data,readCrop=canvas=>canvas.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data,original=readCrop(before);
  if(!complete(originalTask,c,null,originalTask._internalRenderTask?.operatorList)||!recorded&&!pixelEqual(localOriginal,original)||!live()||!shared.current())return hold('original-crop');
  let binding=null,alpha=null,filterCurrent=true;
  const filter=(i,actual)=>{if(!binding){binding=hashes&&bindRecoveredNativeDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:[ids],hashes});alpha=binding&&bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,cc);}
   if(!binding?.sameList(actual)||!alpha){filterCurrent=false;return false;}return alpha.filter(i,actual);};
  let filtered;try{filtered=pg.render({canvas:cleanCanvas,viewport:vp,transform:offset,background:'white',operationsFilter:filter});await filtered.promise;}finally{alpha?.restore();}
  if(!filterCurrent||!alpha?.complete()||!binding?.current()||!binding.sameList(filtered?._internalRenderTask?.operatorList)||!complete(filtered,cleanCanvas,filter,filtered._internalRenderTask?.operatorList)||!live()||!shared.current())return hold('source-filter');
  if(recorded&&(!recorded.proof.current()||!recordedBinding?.current()))return hold('source-recorded-current');
  const clean=cc.getImageData(0,0,w,h).data,ow=wordData(original),blocked=(x,y)=>fixedBoxes.some(q=>has(q,x+L,y+T));
  const traceBox=project(union([scope,...shows.map(q=>q.bounds)]),vp),traceFence=[traceBox[0]-1,traceBox[1]-1,traceBox[2]+1,traceBox[3]+1];
  const sourceAllowed=(x,y)=>x>=1&&y>=1&&x<w-1&&y<h-1&&!blocked(x,y)&&(!recordedEnvelope.length||recordedEnvelope.some(q=>has(q,x+L,y+T)));
  const reconciled=reconcileOrdinaryWhiteLabelSourceInk({localOriginal,localClean:clean,mounted:original,w,h,allowMismatch:!!recorded?.proof.current()&&!!recordedBinding?.current(),sourceAllowed,extraAllowed:(x,y)=>has(traceFence,x+L,y+T)});
  if(!reconciled||!scopedCjkGlyphCoverage(create)||!live()||!pixelEqual(readCrop(before),original))return hold('source-ink-backing');
  const oldBounds=reconciled.bounds,actualClean=reconciled.pixels;
  if(reconciled.mismatchCount)note('source-mounted-kernel-current');
  note('source-ready');
  const baseline=vp.convertToViewportPoint(b.x,b.y),x=baseline[0]-L,y=baseline[1]-T,first=create(w,h),second=create(w,h),g=first.getContext('2d',{willReadFrequently:true});
  if(!g)return hold('target-canvas');
  let size=b.h*scale,found=false;
  for(let n=0;n<4;n++,size*=.94){g.font=size+'px '+font;const m=g.measureText(owner.target);
   if([m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)&&m.width>0&&m.width<=b.w*scale+1&&x-m.actualBoundingBoxLeft>=1&&x+m.actualBoundingBoxRight<=w-1&&y-m.actualBoundingBoxAscent>=1&&y+m.actualBoundingBoxDescent<=h-1){found=true;break;}}
  if(!found)return hold('target-fit');
  const draw=canvas=>{const g=canvas.getContext('2d',{willReadFrequently:true});g.textAlign='left';g.textBaseline='alphabetic';g.font=size+'px '+font;g.fillStyle='#ff0000';g.fillText(owner.target,x,y);return g.getImageData(0,0,w,h).data;};
  const a=draw(first),a2=draw(second);if(!pixelEqual(a,a2)||!live())return hold('target-repeat');
  const rendered=new Uint8ClampedArray(copyReviewedFixedBytes(actualClean,true)),rw=wordData(rendered);let targetInk=0,targetBounds=[w,h,0,0];
  for(let k=0;k<rw.length;k++){const i=k*4,alpha=a[i+3];if(!alpha)continue;const xx=k%w,yy=Math.floor(k/w);
   if(blocked(xx,yy)||!opaqueWhite(clean,i)||!opaqueWhite(actualClean,i)||a[i]!==255||a[i+1]!==0||a[i+2]!==0||xx<1||yy<1||xx>=w-1||yy>=h-1)return hold('target-ink-backing');
   const v=255-alpha;rendered[i]=255;rendered[i+1]=v;rendered[i+2]=v;rendered[i+3]=255;
   targetInk++;targetBounds=[Math.min(targetBounds[0],xx),Math.min(targetBounds[1],yy),Math.max(targetBounds[2],xx+1),Math.max(targetBounds[3],yy+1)];
  }
  if(targetInk<8||targetInk>w*h*.65||!valid(targetBounds)||pixelEqual(original,rendered)||!live()||!binding.current()||!shared.current())return hold('target-coverage');
  note('target-ready');
  host=after.getContext('2d',{willReadFrequently:true});backup=host.getImageData(L,T,w,h);if(!pixelEqual(backup.data,original)||!pixelEqual(readCrop(before),original)||!live())return hold('host-conflict');
  const pending=host.createImageData(w,h);pending.data.set(rendered);host.putImageData(pending,L,T);mounted=true;
  if(!pixelEqual(readCrop(after),rendered)||!postCommit()||!live()){host.putImageData(backup,L,T);mounted=false;return hold('host-protection');}
  const toHost=r=>[r[0]+L,r[1]+T,r[2]+L,r[3]+T],sourceBox=toHost(oldBounds),targetBox=toHost(targetBounds),regions=[sourceBox,targetBox],geometrySha=sha(JSON.stringify([scope,cropScope,regions,transform,fixedBoxes])),beforeRegionSha=await digest(copyReviewedFixedBytes(original,true)),afterRegionSha=await digest(copyReviewedFixedBytes(rendered,true));
  let active=true;const receiptCurrent=()=>{try{return active=active&&live()&&pixelEqual(readCrop(before),original)&&pixelEqual(readCrop(after),rendered);}catch{return active=false;}};
  let changedPixels=0;for(let k=0;k<ow.length;k++)if(ow[k]!==rw[k])changedPixels++;
  if(!hex(owner.membership.anchorSHA)||!hex(geometrySha)||!hex(beforeRegionSha)||!hex(afterRegionSha)||beforeRegionSha===afterRegionSha||!changedPixels||!receiptCurrent()){host.putImageData(backup,L,T);mounted=false;return hold('host-receipt');}
  const observation=Object.freeze({ordinal:owner.ordinal,sourceSha:owner.sourceSHA,targetSha:owner.targetSHA,anchorSha:owner.membership.anchorSHA,geometrySha,beforeRegionSha,afterRegionSha,changedPixels,sourceLines:1,targetLines:1,kind:'adaptive-owner-region',draftOnly:true,semanticApproved:false,previewOnly:true,saveVerified:false});
  const prior=fastFrames.get(after);const priorCurrent=prior?.before===before&&prior.edition===edition&&prior.page===page&&prior.current()===true&&!prior.rows.some(q=>q.ordinal===owner.ordinal)?prior:null;
  const combined=()=>receiptCurrent()&&(!priorCurrent||priorCurrent.current());
  fastFrames.set(after,Object.freeze({before,edition,page,current:combined,rows:Object.freeze([...(priorCurrent?.rows??[]),observation])}));
  note('committed');return Object.freeze({placements:Object.freeze([Object.freeze({rowId:owner.ordinal,source:owner.source,translation:owner.target,boxes:Object.freeze([Object.freeze(targetBox)]),previewOnly:true,saveVerified:false})]),current:receiptCurrent,previewOnly:true,saveVerified:false,sourceCount:1,targetCount:1});
 }catch{if(mounted&&host&&backup&&rect)try{host.putImageData(backup,rect[0],rect[1]);}catch{}return hold('exception');}
 finally{for(const c of made)try{c.width=c.height=1;}catch{}}
}
