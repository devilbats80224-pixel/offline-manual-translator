import {prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {prepareRetainedNativeLiteralOmission,retainedBlackSourceInitialRaster} from './native-logical-role-page-omission.mjs';
import {readRetainedNativeUltraSolvBom} from './supply-labels.mjs';
import {alignAuthenticatedRetainedPreviewRow,planAuthenticatedNativeRetainedTextOutline} from './pdf-native-chinese-carrier.mjs';
import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale} from './native-paragraph-physical-runtime.mjs';
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
// Closed passive diagnostic only. No raw source/target, geometry or pixels.
const retainedStages=new Set(['not-candidate','ledger-held','multiple-candidates','target-not-current','owner-held','admission','source-omission','source-bytes','source-content','source-owner','source-show-match','source-plan','source-transcript','source-probe','source-clean','source-proved','alignment','existing-owner','protected-owner-overlap','independent-render','source-raster-context-held','source-raster-context-geometry-held','source-raster-context-attributes-held','source-raster-context-unknown-held','source-raster-context-tone-held','source-raster-context-identity-held','source-raster-context-mismatch-held','source-raster-context-exception-held','pixel-proof','pixel-alpha','pixel-visible-carrier-delta','pixel-exterior-source','pixel-exterior-target','pixel-exterior-carrier','pixel-exterior-multiple','pixel-exterior-delta','pixel-protected-delta','pixel-source-ink-mixture','pixel-source-clean-nonwhite','pixel-source-dark-count','pixel-source-changed-count','pixel-target-dark-count','pixel-target-changed-count','pixel-target-ink-mixture','pixel-target-clean-nonwhite','pixel-unused-target-slot','pixel-unused-target-delta','pixel-scope-scope','pixel-scope-geometry','pixel-pixel-exception','merge','prior-owner-pixel-overlap','historical-blank-held','transaction-rolled-back','proved']);
export function retainedNativePreviewStage(value){return retainedStages.has(value)?value:'unknown';}
export function collectRetainedNativePreviewCandidates(units){
 const recognized=[],candidates=[];
 for(const [ordinal,u] of units.entries()){
  const expected=readRetainedNativeUltraSolvBom(u.orig);
  if(typeof expected!=='string'||!expected)continue;
  const r={u,ordinal};recognized.push(r);
  if(expected===u.tr&&u.tr!==u.orig)candidates.push(r);
 }
 return {recognized,candidates};
}
// Exact pre-first-render source admission reserves the selected owner for
// the retained-native transaction. A generic counted stamp must never paint
// the same owner before its independently proven source omission.
export function reserveRetainedPreviewOwner({prepared,units,ordinal,unit,current}={}){
 if(prepared!==true||!Array.isArray(units)||!Number.isSafeInteger(ordinal)||ordinal<0||units[ordinal]!==unit||typeof current!=='function')return null;
 const source=unit?.orig,target=unit?.tr;
 if(typeof target!=='string'||readRetainedNativeUltraSolvBom(source)!==target||source===target||unit.text!==source)return null;
 let valid=true;
 const live=()=>valid&&(valid=units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&current()===true);
 return live()?Object.freeze({ordinal,unit,current:live}):null;
}
export function retainedPreviewOwnerRoute(receipt,unit,ordinal){
 if(!receipt||receipt.ordinal!==ordinal)return 'ordinary';
 return receipt.unit===unit&&receipt.current()?'reserved':'stale';
}
const validPixelBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[0]<q[2]&&q[1]<q[3];
const sameBox=(a,b)=>validPixelBox(a)&&validPixelBox(b)&&a.every((v,i)=>v===b[i]);
const protectedKinds=new Set(['fixed','composite','raster','mixed','scoped','halo','stamp-unknown','protected-paint','multiple','unknown']);
export function retainedProtectedKind(value){return protectedKinds.has(value)?value:'unknown';}
export function retainedPreviewHardConflict(boxes,protectedPixelBoxes,protectedPixelGroups){
 const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
 if(!Array.isArray(protectedPixelGroups))return 'unknown';
 const groups=[{kind:'fixed',boxes:protectedPixelBoxes},...protectedPixelGroups],conflicts=groups.filter(g=>!Array.isArray(g?.boxes)||g.boxes.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3]||boxes.some(b=>overlap(b,q))));
 return !conflicts.length?null:conflicts.length===1?retainedProtectedKind(conflicts[0]?.kind):'multiple';
}
export function retainedPriorOwnerPixelOverlap(prior,x,y){return prior.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);}
// Bind an actual direct stamp's tile object and array to its unique current
// native placement. Mere coordinates cannot identify an image or unknown stamp.
export function partitionRetainedPreviewStampOwners({stamps,receipts,project,placements,units,selectedOrdinal,protectedPaint=[]}){
 const hard=[],prior=[],projections=stamps.map(project);
 for(const [i,stamp] of stamps.entries()){
  const box=projections[i],receipt=receipts.get(stamp),owners=placements.filter(p=>receipt&&p?.boxes===receipt.painted&&Array.isArray(p.boxes)&&p.boxes.filter(q=>q===receipt.box).length===1);
  const owner=owners.length===1?owners[0]:null,unit=owner&&units[owner.rowId];
  const proved=receipt&&sameBox(box,receipt.box)&&projections.filter(q=>sameBox(q,box)).length===1&&owner&&
   Number.isSafeInteger(owner.rowId)&&owner.rowId>=0&&owner.rowId!==selectedOrdinal&&!owner.previewOnly&&
   typeof unit?.orig==='string'&&typeof unit?.tr==='string'&&unit.tr!==unit.orig&&unit.orig===owner.source&&unit.tr===owner.translation&&
   !protectedPaint.some(q=>sameBox(q,box));
  (proved?prior:hard).push(box);
 }
 return {hard,prior};
}
export function retainedNativePreviewDiagnostic(value){
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000?n:0;
 return {stage:retainedNativePreviewStage(value?.stage),recognized:count(value?.recognized),candidates:count(value?.candidates),targetCurrent:value?.targetCurrent===true,ownerGeometry:value?.ownerGeometry===true,exactOwnerLedger:value?.exactOwnerLedger===true,procedureCurrent:value?.procedureCurrent===true,priorStamps:count(value?.priorStamps),hardStamps:count(value?.hardStamps),protectedKind:retainedProtectedKind(value?.protectedKind)};
}
// A preview-only plate is not a downloadable PDF placement.
export function noteRetainedNativePreview({layout,overflow,nativeRegion,page,ordinal,source,translation,boxes}){
 const record={page,state:'unsupported-layout',kind:'native-retained-literal-save-pending',source,translation,previewOnly:true,reason:'預覽已在原位顯示中文；PDF 原位匯出尚未驗證。'};
 const matches=x=>x.page===page&&x.source===source&&x.translation===translation;
 if(!overflow.some(matches))overflow.push(record);
 else for(let i=0;i<overflow.length;i++)if(matches(overflow[i]))overflow[i]={...overflow[i],previewOnly:true,reason:record.reason};
 nativeRegion.placements.push({rowId:ordinal,source,translation,boxes,previewOnly:true});
 layout.push({...record,state:'preview-only',kind:'native-retained-literal-preview-only'});
}
export function historicalBandSourceRemoval(original,clean,candidate,i){
 return !eq(original,clean,i)&&eq(candidate,clean,i)&&[0,1,2,3].every(k=>clean[i+k]===255);
}
// When a historical band overlaps the planned target hull, derive clearance
// from the actual protected band edges and independently authenticated outline
// geometry. Keep nominal typography first; if it cannot legally fit, measure
// smaller complete outlines rather than forcing a fixed scale or dropping text.
// The original scope, genuine glyph metrics and downstream physical source,
// protected exterior and complete target ink checks remain mandatory.
export function alignRetainedPreviewAwayFromBand(row,transform,bands){
 if(row?.retainedNativeLiteral!==true||!row?.placement||![row.placement.x,row.placement.y].every(Number.isFinite)||!Number.isFinite(row.placement.size)||row.placement.size<=0||!Array.isArray(row.box)||row.box.length!==4||!row.box.every(Number.isFinite)||row.box[0]>=row.box[2]||row.box[1]>=row.box[3]||!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite)||transform[0]<=0||transform[3]!==-transform[0]||transform[1]!==0||transform[2]!==0||!Array.isArray(bands)||bands.some(b=>!validPixelBox(b)))return null;
 const hull=r=>{const p=planAuthenticatedNativeRetainedTextOutline(r);if(!p)return null;const xs=[],ys=[];for(const v of p.outlines){const a=v.path.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)/gu)?.map(Number)??[];for(let i=0;i<a.length;i+=2){xs.push(transform[0]*(v.x+a[i]*v.scale)+transform[4]);ys.push(transform[3]*(v.y-a[i+1]*v.scale)+transform[5]);}}return [Math.floor(Math.min(...xs)),Math.floor(Math.min(...ys)),Math.ceil(Math.max(...xs)),Math.ceil(Math.max(...ys))];};
 const overlap=(a,b)=>a&&Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
 // A nearest legal vertical translation lies at a protected edge. Try
 // each edge, not an arbitrary retry count or guessed displacement.
 const clear=base=>{
  const q=hull(base);if(!q)return null;
  if(!bands.some(b=>overlap(q,b)))return base;
  const moves=[...new Set(bands.filter(b=>Math.min(b[2],q[2])>Math.max(b[0],q[0])).flatMap(b=>[b[3]-q[1],b[1]-q[3]]))].filter(n=>Number.isSafeInteger(n)&&n!==0).sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);
  for(const move of moves){const candidate={...base,placement:{...base.placement,y:base.placement.y+move/transform[3]}},h=hull(candidate);if(h&&!bands.some(b=>overlap(h,b)))return candidate;}
  return null;
 };
 const scale=transform[0],nominal=row.placement.size,[l,b,r,t]=row.box;
 const extent=[Math.floor(scale*l+transform[4]),Math.floor(transform[3]*t+transform[5]),Math.ceil(scale*r+transform[4]),Math.ceil(transform[3]*b+transform[5])];
 if(bands.some(q=>extent.every((v,i)=>i<2?v>=q[i]:v<=q[i])))return null;
 // At sub-device-cell sizes actual target ink proof still decides; no
 // fixed typography ratio or point minimum is added by this planner.
 for(const size of geometryFitSizes(nominal,{preferred:Math.min(nominal,1/scale),step:Math.min(.25,.5/scale),absoluteGrid:false,coordinateExtent:Math.max(...row.box.map(Math.abs))})){
  const candidate={...row,placement:{...row.placement,size}},aligned=alignAuthenticatedRetainedPreviewRow(candidate,transform);
  const placed=aligned&&clear(aligned);if(placed)return placed;
  const unsnapped=clear(candidate);if(unsnapped)return unsnapped;
 }
 return null;
}
// Source omission must be rendered using the actual existing host source's
// context attributes. The default PDF.js canvas-only path is opaque; a
// separately initialized alpha surface can rasterize unchanged glyphs
// differently. Never rerender, replace or modify the displayed source.
export function prepareRetainedSourceRasterContext(before,clean,onRefusal){
 let valid=true;const hold=reason=>{if(valid){valid=false;try{onRefusal?.(reason);}catch{}}return null;};
 try{
  if(!before||!clean||before===clean||before.width!==clean.width||before.height!==clean.height)return hold('source-raster-context-geometry-held');
  const w=before.width,h=before.height,supported=new Set(['alpha','colorSpace','colorType','desynchronized','willReadFrequently','toneMapping']);
  const ownData=o=>{
   if(!o||Object.getPrototypeOf(o)!==Object.prototype)return null;
   const out=Object.create(null);for(const k of Reflect.ownKeys(o)){const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!Object.hasOwn(d,'value')||typeof k!=='string')return null;out[k]=d.value;}return out;
  };
  const read=ctx=>{
   const a=ownData(ctx?.getContextAttributes?.());
   if(!a)return hold('source-raster-context-attributes-held');
   if(Reflect.ownKeys(a).some(k=>!supported.has(k)))return hold('source-raster-context-unknown-held');
   if(a.colorSpace!=='srgb'||typeof a.alpha!=='boolean'||typeof a.desynchronized!=='boolean'||typeof a.willReadFrequently!=='boolean'||Object.hasOwn(a,'colorType')&&a.colorType!=='unorm8')return hold('source-raster-context-attributes-held');
   // Chromium 145 returns defaulted CanvasToneMapping in its dictionary.
   // Only the standardized SDR default (including its empty spelling) is
   // supported. Treat the nested own-data value semantically, not by identity.
   let tone;
   if(Object.hasOwn(a,'toneMapping')){
    const t=ownData(a.toneMapping),keys=t&&Reflect.ownKeys(t);
    if(!t||keys.length>1||keys.length===1&&(keys[0]!=='mode'||t.mode!=='standard'))return hold('source-raster-context-tone-held');tone='standard';
   }
   return {alpha:a.alpha,colorSpace:a.colorSpace,desynchronized:a.desynchronized,willReadFrequently:a.willReadFrequently,...(Object.hasOwn(a,'colorType')?{colorType:a.colorType}:{}),...(tone?{toneMapping:tone}:{})};
  };
  const original=before.getContext('2d'),attrs=read(original);if(!attrs)return null;if(original.canvas!==before)return hold('source-raster-context-identity-held');
  const options={...attrs,...(attrs.toneMapping?{toneMapping:{mode:attrs.toneMapping}}:{})};
  const context=clean.getContext('2d',options);if(!context||context===original||context.canvas!==clean)return hold('source-raster-context-identity-held');
  const same=x=>x!==null&&Object.keys(x).length===Object.keys(attrs).length&&Object.keys(attrs).every(k=>Object.hasOwn(x,k)&&x[k]===attrs[k]);
  const current=()=>{
   if(!valid)return false;
   try{
    if(before.width!==w||before.height!==h||clean.width!==w||clean.height!==h){hold('source-raster-context-geometry-held');return false;}
    if(before.getContext('2d')!==original||clean.getContext('2d')!==context||original.canvas!==before||context.canvas!==clean){hold('source-raster-context-identity-held');return false;}
    if(!same(read(original))||!same(read(context))){hold('source-raster-context-mismatch-held');return false;}return valid;
   }catch{hold('source-raster-context-exception-held');return false;}
  };
  return current()?Object.freeze({context,current}):null;
 }catch{return hold('source-raster-context-exception-held');}
}
// Called only on fresh comparison canvases before the first PDF.js source
// or reviewed-carrier render. Same established white-alpha sRGB primitive;
// exact attribute custody of both surfaces is demanded before rendering.
export async function prepareRetainedInitialPreviewPair({page,ordinal,expectedSource,target,ownerGeometrySHA,OPS,current,before,after}={}){
 if(!await retainedBlackSourceInitialRaster({page,ordinal,expectedSource,target,ownerGeometrySHA,OPS,current}))return false;
 if(!current()||!before||!after||before===after||!prepareReviewedSingletonHostRasterContext(before)||!prepareReviewedSingletonHostRasterContext(after))return null;
 const matched=prepareRetainedSourceRasterContext(before,after);
 return matched?.current()&&current()?true:null;
}
export async function prepareRetainedNativePreview({source,sourceSha,pageNumber,ordinal,unit,ownerGeometrySHA,open,OPS,viewport,before,after,createCanvas,current=()=>false,onStage,onRenderedSourceDiagnostic,protectedPixelBoxes=[],protectedPixelGroups=[],priorOwnerPixelBoxes=[],historicalSourceBands=[],postCommit=()=>true}={}){
 let rollbackHard=false;const canvases=[],stage=(x,detail)=>{try{onStage?.(x,detail);}catch{}};
 try{
  stage("admission");const expectedSource=unit?.orig,target=unit?.tr;
  if(!target||readRetainedNativeUltraSolvBom(expectedSource)!==target||!current()||before===after||before.width!==after.width||before.height!==after.height)return null;
  const live=()=>current()===true&&unit.orig===expectedSource&&unit.text===expectedSource&&unit.tr===target;
  const m=createCanvas(8,8);canvases.push(m);const g=m.getContext('2d');
  const measure=(text,size,traits)=>{g.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';const v=g.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(g.measureText(ch).width/size*1000),0)*size/1000;return {width:v.width,left:v.actualBoundingBoxLeft,right:v.actualBoundingBoxRight,ascent:v.actualBoundingBoxAscent,descent:v.actualBoundingBoxDescent,carrier};};
  stage("source-omission");const proof=await prepareRetainedNativeLiteralOmission({source,sourceSha,pageNumber,ordinal,expectedSource,target,open,OPS,current:live,measure,ownerGeometrySHA,onStage:stage});if(!proof||!live())return null;
  stage("alignment");const rows=proof.plan.flow.rows.map(r=>alignRetainedPreviewAwayFromBand(r,viewport.transform,historicalSourceBands));if(rows.some(r=>!r))return null;
  const w=before.width,h=before.height,point=(x,y)=>viewport.convertToViewportPoint(x,y),frame=c=>({w,h,pixels:c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,point});
  const ctx=after.getContext('2d',{willReadFrequently:true}),original=frame(before),base=frame(after),scopes=proof.plan.groups.map(g=>g.scope);
  const boxes=scopes.map(q=>{const a=point(q[0],q[3]),b=point(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];}),inside=(x,y)=>boxes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  stage("existing-owner");const conflict=retainedPreviewHardConflict(boxes,protectedPixelBoxes,protectedPixelGroups);
  if(conflict){stage("protected-owner-overlap",{protectedKind:conflict});return null;}if(!Array.isArray(priorOwnerPixelBoxes)||priorOwnerPixelBoxes.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3]))return null;
  const render=async()=>{const task=open(proof.bytes.slice());try{const p=await(await task.promise).getPage(pageNumber);await p.getTextContent();const c=createCanvas(w,h);if(c===before||c===after){stage('source-raster-context-identity-held');return null;}canvases.push(c);const raster=prepareRetainedSourceRasterContext(before,c,stage);if(!raster)return null;const g=raster.context;g.fillStyle='white';g.fillRect(0,0,w,h);const rendered=p.render({canvas:c,viewport,background:'white'});await rendered.promise;if(!raster.current())return null;const captured=frame(c);if(!raster.current())return null;
    // Opt-in source-only observer sees the already completed render task;
    // no additional extraction, drawing or admission path.
    if(typeof onRenderedSourceDiagnostic==='function')try{onRenderedSourceDiagnostic({page:p,renderTask:rendered,canvas:m});}catch{}
    return captured;}finally{await task.destroy();}};
  stage("independent-render");const clean=await render();if(!clean)return null;
  // Freeze the independently rendered clean plate before foreground
  // composition. A fresh raster surface prevents deferred Canvas text/image
  // replay from modifying unrelated original pixels when a path is appended.
  const overlay=()=>{const c=createCanvas(w,h);canvases.push(c);const g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.putImageData(new ImageData(new Uint8ClampedArray(clean.pixels),w,h),0,0);
    for(const row of rows){const plan=planAuthenticatedNativeRetainedTextOutline(row);if(!plan)return null;for(const q of plan.outlines){g.save();g.setTransform(...viewport.transform);g.translate(q.x,q.y);g.scale(q.scale,-q.scale);g.fillStyle='#000';g.fill(new Path2D(q.path));g.restore();}}
    return frame(c);};
  const expect=overlay(),candidate=overlay();if(!clean||!expect||!candidate||!live()||!proof.current())return null;
  stage("pixel-proof");const pixels=proveNativeLogicalRoleSourceInkRenderScale({original,clean,expected:expect,candidate,scopes,used:scopes.map(()=>true),protectedSource:proof.protectedSource},scopes.map(()=>'#000000'),(reason,detail)=>stage("pixel-"+reason,detail));if(!pixels)return null;
  stage("merge");const now=frame(after);if(!now.pixels.every((n,i)=>n===base.pixels[i])||!live())return null;
  // A historical broad veto band is distinct from a protected owner/halo.
  // Admit ONLY independently removed, nonwhite source pixels of this exact
  // new owner within it. Target-only paint on protected blank paper refuses.
  if(!Array.isArray(historicalSourceBands)||historicalSourceBands.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3]))return null;
  const inBand=(x,y)=>historicalSourceBands.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]),merged=new Uint8ClampedArray(base.pixels),changes=[];let historicalOwned=0;
  for(let i=0;i<merged.length;i+=4){const x=i/4%w,y=Math.floor(i/4/w);if(!inside(x,y)||eq(original.pixels,candidate.pixels,i))continue;
   if(retainedPriorOwnerPixelOverlap(priorOwnerPixelBoxes,x,y)){stage("prior-owner-pixel-overlap");return null;}
   if(inBand(x,y)){if(!historicalBandSourceRemoval(original.pixels,clean.pixels,candidate.pixels,i)){stage("historical-blank-held");return null;}historicalOwned++;}
   if(!eq(base.pixels,original.pixels,i))return null;merged.set(candidate.pixels.subarray(i,i+4),i);changes.push(i);
  }
  if(!changes.length||!live())return null;
  const readEquals=expected=>frame(after).pixels.every((n,i)=>n===expected[i]);
  const restore=()=>{try{ctx.putImageData(new ImageData(base.pixels,w,h),0,0);if(!readEquals(base.pixels))throw Error("retained-preview-rollback-readback");}catch{rollbackHard=true;throw Error("retained-preview-rollback-failed");}};
  try{
   ctx.putImageData(new ImageData(merged,w,h),0,0);if(!readEquals(merged)||!live())throw Error("retained-preview-stale");
   if(historicalOwned){
    // Re-run the old oracle on the exactly reconstructed earlier plate,
    // restoring ONLY the verified changed pixels, never a rectangle.
    const previous=new Uint8ClampedArray(frame(after).pixels);for(const i of changes)previous.set(base.pixels.subarray(i,i+4),i);
    if(!previous.every((n,i)=>n===base.pixels[i]))throw Error("retained-preview-prior-owner");
    ctx.putImageData(new ImageData(previous,w,h),0,0);if(!readEquals(base.pixels)||postCommit()!==true||!live())throw Error("retained-preview-prior-check");
    ctx.putImageData(new ImageData(merged,w,h),0,0);if(!readEquals(merged)||!live())throw Error("retained-preview-stale");
   }else if(postCommit()!==true||!live())throw Error("retained-preview-prior-check");
  }catch{restore();stage("transaction-rolled-back");return null;}
  stage("proved");return {boxes,pixels,historicalOwned,alignmentMoves:rows.map((r,i)=>r.placement.y-(alignAuthenticatedRetainedPreviewRow(proof.plan.flow.rows[i],viewport.transform)?.placement.y??proof.plan.flow.rows[i].placement.y)),source:expectedSource,target,previewOnly:true,current:live};
 }catch(e){if(rollbackHard)throw e;return null;}finally{for(const c of canvases)c.width=c.height=1;}
}
