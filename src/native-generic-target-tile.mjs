import {reviewedPureNativeOwnerVisibilityMatches} from './pdf-native-scoped-omission.mjs';
import {fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
// Exact current single-line generic tile evidence, only for the composed
// reviewed-worker Save path. Existing ordinary painting remains independent.
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from './native-rect-vector-source.mjs';
import {nativeItemOwnershipForDocument,nativeStableLineSourceSHAForDocument} from './native-item-ownership.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {indexPdfPageFonts} from './pdf-preview-fonts.mjs';
import {pdfInk,pdfFontTraits} from './pdf-style.mjs';
import {prepareRetainedSourceRasterContext} from './native-retained-preview.mjs';
import {PDFImage,PngEmbedder} from 'pdf-lib';
import {pdfWrapAtoms,pdfHardLineAtomGroups} from './layout-report.mjs';
const originals=new WeakMap(),filters=new WeakMap(),rasters=new WeakMap(),tiles=new WeakMap(),groups=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const bytes=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k));
const equal=(a,b)=>bytes(a)&&bytes(b)&&a.length===b.length&&(fastExactPhysicalSourceBytesEqual(a,b)??Uint8Array.prototype.every.call(a,(v,i)=>v===b[i]));
const rgba=b=>b instanceof Uint8ClampedArray&&Object.getPrototypeOf(b)===Uint8ClampedArray.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true;
const sameRGBA=(a,b)=>rgba(a)&&rgba(b)&&a.length===b.length&&Uint8ClampedArray.prototype.every.call(a,(v,i)=>v===b[i]);
const pure=i=>i?.vector===false&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===false;
const rectVectorInventory=i=>i?.vector===true&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===true;
const white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
const targetFamily='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
// Actual generic exporter uses this exact bounded scale and tile formula.
export const reviewedGenericNativeTileScale=2.5;
export function reviewedGenericNativeTileBounds(box){
 try{const {x,y,w,h}=box,scale=reviewedGenericNativeTileScale;if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||box.noOverlay===true)return null;const width=Math.ceil((w+.4)*scale),height=Math.ceil(h*1.12*scale),bottom=y-h*.22;if(width<1||height<1||!Number.isSafeInteger(width*height*4))return null;return Object.freeze({width,height,bounds:Object.freeze([x,bottom,x+width/scale,bottom+height/scale]),allowed:Object.freeze([x,bottom,x+w,y+h])});}catch{return null;}
}
// A multi-line target is one current approved translation, not a series of
// independently translated fragments. The exact existing fit draws every
// original box once; every displayed fragment consumes whole canonical
// atoms in order, with only existing line-edge whitespace trimming.
export const reviewedGenericGroupBindingRefusalReasons=Object.freeze(['binding-address','binding-current','binding-box-count','binding-target','binding-source','binding-ownership','binding-geometry','binding-draw','binding-atoms','binding-wrap-empty','binding-wrap-content','binding-wrap-tail','binding-final-current','binding-exception']);
export function bindReviewedGenericNativeTargetGroup({doc,page,ordinal,draw,current=()=>false,onRefusal}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const section=doc?.sections?.[page-1],unit=section?.units?.[ordinal],target=unit?.tr,source=unit?.orig,boxes=unit?.boxes,owned=nativeItemOwnershipForDocument(doc,page)?.rows?.[ordinal];
  if(!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(ordinal)||ordinal<0)return hold('binding-address');
  if(typeof current!=='function'||current()!==true)return hold('binding-current');
  if(!Array.isArray(boxes)||boxes.length<2||!Array.isArray(draw)||draw.length!==boxes.length)return hold('binding-box-count');
  if(typeof target!=='string'||!target.trim()||target.trim()!==target||target===source)return hold('binding-target');
  if(source!==unit.text||boxes.map(b=>b.text).join(' ')!==source)return hold('binding-source');
  if(owned?.role!=='native-extraction-source-items-only'||owned.lineItemSHAs?.length!==boxes.length)return hold('binding-ownership');
  const geometries=boxes.map(reviewedGenericNativeTileBounds);
  if(draw.some((d,i)=>d?.box!==boxes[i]||!Number.isFinite(d.size)||d.size<=0))return hold('binding-draw');if(geometries.some(g=>!g))return hold('binding-geometry');if(draw.some(d=>typeof d.s!=='string'||d.s.trim()!==d.s))return hold('binding-draw');
  const atoms=pdfWrapAtoms(target),hardLines=pdfHardLineAtomGroups(atoms);if(!atoms.length||atoms.join('')!==target||!hardLines)return hold('binding-atoms');
  let at=0,group=0,empty=false;
  for(const d of draw){if(!d.s){empty=true;continue;}if(empty)return hold('binding-wrap-empty');
   const lineAtoms=hardLines[group];if(!lineAtoms)return hold('binding-wrap-content');
   let line='';while(at<lineAtoms.length&&line.trim()!==d.s){line+=lineAtoms[at++];if(!d.s.startsWith(line.trim()))return hold('binding-wrap-content');}
   if(line.trim()!==d.s)return hold('binding-wrap-content');
   if(at===lineAtoms.length){group++;at=0;}
  }
  if(group!==hardLines.length)return hold('binding-wrap-tail');
  const refs=draw.slice(),boxRefs=boxes.slice(),lines=draw.map(d=>d.s),sizes=draw.map(d=>d.size),edition=doc.fileDigest,revision=renderUnitRevision(unit),graph=JSON.stringify(nativeSourceGraph(section));let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&renderUnitRevision(unit)===revision&&unit.boxes===boxes&&boxes.length===boxRefs.length&&boxRefs.every((b,i)=>boxes[i]===b&&same(reviewedGenericNativeTileBounds(b),geometries[i]))&&draw.length===refs.length&&refs.every((d,i)=>draw[i]===d&&d.box===boxRefs[i]&&d.s===lines[i]&&d.size===sizes[i])&&JSON.stringify(nativeSourceGraph(section))===graph;}catch{return valid=false;}};
  if(!live())return hold('binding-final-current');const token=Object.freeze({});groups.set(token,{doc,unit,page,ordinal,refs,lines,sizes,live});return token;
 }catch{return hold('binding-exception');}
}
export function reviewedGenericNativeTargetGroupCurrent(token){return groups.get(token)?.live()===true;}
// Bind source PDF.js document to exact original bytes once for this composed
// attempt. getData is in-memory on the already-open actual reader, no new PDF.
export async function bindReviewedGenericOriginalDocument({doc,source,originalDocument,current=()=>false}={}){
 try{
  if(!bytes(source)||source.length<1||typeof doc?.fileDigest!=='string'||!/^[a-f0-9]{64}$/u.test(doc.fileDigest)||typeof originalDocument?.getData!=='function'||typeof current!=='function'||current()!==true)return null;
  const edition=doc.fileDigest,copy=source.slice(),sectionRefs=doc.sections,actual=await originalDocument.getData();if(!equal(actual,copy)||await sha(copy)!==edition||!equal(source,copy)||current()!==true||doc.fileDigest!==edition||doc.sections!==sectionRefs||originalDocument.numPages!==sectionRefs.length)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections===sectionRefs&&equal(source,copy)&&originalDocument.numPages===sectionRefs.length;}catch{return valid=false;}};
  const token=Object.freeze({});originals.set(token,{doc,edition,originalDocument,live});return token;
 }catch{return null;}
}
// Exact same existing omission filter, with private identity for the actual
// completed RenderTask. No arbitrary caller-supplied filtering authority.
export function reviewedGenericTextFreeFilter(OPS){
 const names=['showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText'],codes=names.map(k=>OPS?.[k]);if(codes.some(n=>!Number.isInteger(n))||new Set(codes).size!==codes.length)return null;
 const set=new Set(codes),filter=Object.freeze((i,op)=>!set.has(op.fnArray[i]));filters.set(filter,{OPS,codes,names});return filter;
}
// Observe the already completed actual original+text-free PDF.js render
// tasks. Exact page/object/operator list and viewport; no extra render pass.
export function captureReviewedGenericNativeSourceRaster({originalToken,page,originalPage,originalTask,cleanTask,OPS,current=()=>false}={}){
 try{
  const o=originals.get(originalToken),a=originalTask?._internalRenderTask,b=cleanTask?._internalRenderTask,viewport=a?.params?.viewport,filter=filters.get(b?._operationsFilter),section=o?.doc.sections?.[page-1],inventory=o?.doc.graphicInventoryAt?.(page);
  if(!o?.live()||current()!==true||!Number.isSafeInteger(page)||page<1||originalPage?.pageNumber!==page||originalPage.rotate!==0||originalPage._transport!==o.originalDocument._transport||section?.p!==page||(!pure(inventory)&&!rectVectorInventory(inventory))||!a||!b||a===b||a.commonObjs!==originalPage.commonObjs||b.commonObjs!==a.commonObjs||a.objs!==originalPage.objs||b.objs!==a.objs||a._pageIndex!==page-1||b._pageIndex!==page-1||a._operationsFilter!==null||filter?.OPS!==OPS||!filter.names.every((k,i)=>OPS[k]===filter.codes[i])||!viewport||b.params.viewport!==viewport||viewport.scale!==2.7||!same(viewport.transform,originalPage.getViewport({scale:2.7}).transform)||!same(originalPage.view,section.view.viewBox)||a.params.background!=='white'||b.params.background!=='white'||a.params.transform!==null||b.params.transform!==null||a.operatorList!==b.operatorList||!a.operatorList?.lastChunk)return null;
  const vector=rectVectorInventory(inventory)&&exactRectVectorSourceWitness({list:a.operatorList,OPS,view:originalPage.view,annotationCount:inventory.annotationCount});if(rectVectorInventory(inventory)&&!vector)return null;
  const before=a.params.canvas,clean=b.params.canvas,w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);if(!before||!clean||before===clean||before.width!==w||before.height!==h||clean.width!==w||clean.height!==h||!Number.isSafeInteger(w*h*4))return null;
  const beforeCtx=before.getContext('2d'),cleanCtx=clean.getContext('2d'),beforeAttrs=beforeCtx?.getContextAttributes?.(),cleanAttrs=cleanCtx?.getContextAttributes?.();if(beforeCtx?.canvas!==before||cleanCtx?.canvas!==clean||beforeCtx===cleanCtx||beforeAttrs?.alpha!==false||beforeAttrs.colorSpace!=='srgb'||!same(beforeAttrs,cleanAttrs))return null;
  const taskDone=r=>r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r.operatorList?.lastChunk===true&&r.operatorListIdx===r.operatorList.fnArray.length&&r.operatorList.fnArray.length===r.operatorList.argsArray.length;
  let valid=true;const live=()=>{try{return valid=valid&&o.live()&&current()===true&&o.doc.graphicInventoryAt?.(page)===inventory&&a===originalTask._internalRenderTask&&b===cleanTask._internalRenderTask&&a.params.canvas===before&&b.params.canvas===clean&&a.params.viewport===viewport&&b.params.viewport===viewport&&a._operationsFilter===null&&filters.get(b._operationsFilter)===filter&&a.operatorList===b.operatorList&&taskDone(a)&&taskDone(b)&&before.width===w&&before.height===h&&clean.width===w&&clean.height===h&&before.getContext('2d')===beforeCtx&&clean.getContext('2d')===cleanCtx&&same(beforeCtx.getContextAttributes(),beforeAttrs)&&same(cleanCtx.getContextAttributes(),cleanAttrs);}catch{return valid=false;}};
  if(!live())return null;
  // Seal only bounded candidate crop planes at the completed render boundary.
  // Include a 2px interpolation halo; never trust mutable shared canvases as
  // the later source of independently replayed pixels.
  const crops=new Map();let total=0;
  for(const [ordinal,u] of section.units.entries()){
   if(!u.boxes?.length)continue;for(const [tile,box] of u.boxes.entries()){const g=reviewedGenericNativeTileBounds(box);if(!g)continue;
   const [l,t]=viewport.convertToViewportPoint(g.bounds[0],g.bounds[3]),[r,b]=viewport.convertToViewportPoint(g.bounds[2],g.bounds[1]),x=Math.max(0,Math.floor(l)-2),y=Math.max(0,Math.floor(t)-2),rw=Math.min(w,Math.ceil(r)+2)-x,rh=Math.min(h,Math.ceil(b)+2)-y;
   if(rw<1||rh<1||!Number.isSafeInteger((total+rw*rh)*4))continue;total+=rw*rh;
   const first=beforeCtx.getImageData(x,y,rw,rh).data,second=cleanCtx.getImageData(x,y,rw,rh).data;if(!rgba(first)||!rgba(second)||first.length!==rw*rh*4||second.length!==first.length||first.buffer===second.buffer)return null;
   crops.set(ordinal+':'+tile,{x,y,rw,rh,first:first.slice(),second:second.slice(),unit:u,box,geometry:g});
  }}
  if(!live()||!crops.size)return null;
  const cropCurrent=(ordinal,tile=0)=>{try{const c=crops.get(ordinal+':'+tile);return valid=valid&&!!c&&section.units[ordinal]===c.unit&&c.unit.boxes[tile]===c.box&&same(reviewedGenericNativeTileBounds(c.box),c.geometry)&&sameRGBA(beforeCtx.getImageData(c.x,c.y,c.rw,c.rh).data,c.first)&&sameRGBA(cleanCtx.getImageData(c.x,c.y,c.rw,c.rh).data,c.second);}catch{return valid=false;}};
  const vectorCurrent=()=>{try{return valid=valid&&(!vector||exactRectVectorSourcesEqual(vector,exactRectVectorSourceWitness({list:a.operatorList,OPS,view:originalPage.view,annotationCount:inventory.annotationCount})));}catch{return valid=false;}};
  const token=Object.freeze({});rasters.set(token,{o,page,originalPage,viewport,before,clean,beforeCtx,cleanCtx,w,h,live,crops,cropCurrent,vector,vectorCurrent});return token;
 }catch{return null;}
}
const genericTileRefusalReasons=new Set(['source-binding','owner-group','owner-geometry','target-source','draw-fit','canvas-style','run-baseline','raster-geometry','crop-bounds','crop-current','ink-style','font-source-current','font-role','font-target','render-replay','target-metrics','render-current','pixel-shape','target-pixels','source-alpha','clean-ink','target-alpha','source-exterior','target-exterior','source-ink','target-ink','unused-target-ink','png-blob','png-bytes','group-line-current','exception']);
export const reviewedGenericTileRefusalReason=value=>genericTileRefusalReasons.has(value)?value:null;
// Capture observed pre-fill state once at each of the two actual draws.
// Tokens are private and passive: this does not choose a font, remeasure a
// target, change raster state, or authorize any pixel mismatch.
const drawStates=new WeakMap(),drawCategories=new Set(['unobserved','draw-origin','font-selection','font-loading','text-layout','metrics','ink-style','compositing','transform','captured-state-equal']);
export const reviewedGenericTileDrawStateCategory=value=>drawCategories.has(value)?value:null;
export function captureReviewedGenericDrawState(context,metrics,x,y){
 try{
  if(!context||!metrics||!Number.isFinite(x)||!Number.isFinite(y))return null;
  const scalar=v=>v===undefined||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v);
  const values=(obj,fields)=>{const list=fields.map(k=>obj[k]);if(!list.every(scalar))throw Error('unobserved draw state');return Object.freeze(list);};
  const font=values(context,['font']),fontLoading=context.canvas?.ownerDocument?.fonts?.status,textLayout=values(context,['textAlign','textBaseline','direction','fontKerning','fontStretch','fontVariantCaps','textRendering','letterSpacing','wordSpacing']);
  const measured=values(metrics,['width','actualBoundingBoxLeft','actualBoundingBoxRight','actualBoundingBoxAscent','actualBoundingBoxDescent','fontBoundingBoxAscent','fontBoundingBoxDescent','emHeightAscent','emHeightDescent','hangingBaseline','alphabeticBaseline','ideographicBaseline']);
  const inkStyle=values(context,['fillStyle']),compositing=values(context,['globalAlpha','globalCompositeOperation','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter']);
  const transform=values(context.getTransform(),['a','b','c','d','e','f']);
  if(typeof font[0]!=='string'||typeof inkStyle[0]!=='string'||!Number.isFinite(measured[0])||!transform.every(Number.isFinite)||fontLoading!==undefined&&fontLoading!=='loading'&&fontLoading!=='loaded')return null;
  const token=Object.freeze({});drawStates.set(token,Object.freeze([['draw-origin',[x,y]],['font-selection',font],['font-loading',[fontLoading]],['text-layout',textLayout],['metrics',measured],['ink-style',inkStyle],['compositing',compositing],['transform',transform]]));return token;
 }catch{return null;}
}
export function reviewedGenericTileDrawStateDiagnostic(actual,replayed){
 const a=drawStates.get(actual),b=drawStates.get(replayed);if(!a||!b)return 'unobserved';
 for(let i=0;i<a.length;i++)if(!a[i][1].every((v,j)=>Object.is(v,b[i][1][j])))return a[i][0];
 return 'captured-state-equal';
}
// One deterministic target glyph raster recipe, executed on two separate
// fresh readback surfaces. The original painter supplies its independently
// measured source backdrop; proof replay obtains a second backdrop from the
// sealed source crop. No target pixels from either draw are copied to the
// other or promoted by equality of context state alone.
const canonicalTargets=new WeakMap();
export function paintCanonicalReviewedGenericTarget({canvas,backing,run=null,baseline,maxWidth,onRefusal}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  const w=canvas?.width,h=canvas?.height;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||canonicalTargets.has(canvas)||!rgba(backing)||backing.length!==w*h*4||baseline!==h*.79||!Number.isFinite(maxWidth)||maxWidth<=0)return hold('canvas-style');
  // These original and target tiles are opaque. Never premultiply/flatten
  // an unexpected source alpha or silently accept a different pixel frame.
  for(let i=3;i<backing.length;i+=4)if(backing[i]!==255)return hold('source-alpha');
  const sealed=backing.slice(),g=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),attrs=g?.getContextAttributes?.();
  if(!g||g.canvas!==canvas||attrs?.alpha!==true||attrs.colorSpace!=='srgb'||attrs.willReadFrequently!==true)return hold('canvas-style');
  // Mark even a refused surface as consumed; do not retry using a context
  // with a different readback/acceleration history.
  canonicalTargets.set(canvas,null);
  const image=g.createImageData(w,h);image.data.set(sealed);g.putImageData(image,0,0);
  if(!sameRGBA(g.getImageData(0,0,w,h).data,sealed))return hold('canvas-style');
  let drawState;
  if(run!==null){
   if(typeof run.v!=='string'||!run.v||typeof run.type!=='string'||!run.type||typeof run.ink!=='string'||!run.ink||run.at!==.2||!Number.isFinite(run.width))return hold('target-metrics');
   g.font=run.type;const metrics=g.measureText(run.v);
   if(metrics.width!==run.width||metrics.width>maxWidth-.6||.2-metrics.actualBoundingBoxLeft<0||.2+metrics.actualBoundingBoxRight>maxWidth||baseline-metrics.actualBoundingBoxAscent<0||baseline+metrics.actualBoundingBoxDescent>h)return hold('target-metrics');
   g.fillStyle=run.ink;g.textBaseline='alphabetic';
   drawState=captureReviewedGenericDrawState(g,metrics,.2,baseline);g.fillText(run.v,.2,baseline);
  }
  const record=Object.freeze({canvas,backing:sealed,width:w,height:h,baseline,maxWidth,run:run&&Object.freeze({...run}),drawState});canonicalTargets.set(canvas,record);
  return Object.freeze({drawState});
 }catch{return hold('render-replay');}
}
// Bounded aggregate counters only; never publish raw pixels or text.
export function reviewedGenericTilePixelDiagnostic({backing,clean,target,actual,width,height,actualDrawState,replayedDrawState}={}){
 const length=width*height*4;
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||![clean,target,actual].every(p=>rgba(p)&&p.length===length))return null;
 const observed=rgba(backing)&&backing.length===length;
 let backingPixels=0,targetPixels=0,alphaPixels=0,outsideExpectedInk=0,maxChannelDelta=0;
 for(let i=0;i<length;i+=4){
  let changed=false,backgroundChanged=false,expectedInk=false;
  for(let j=0;j<4;j++){const k=i+j,delta=Math.abs(target[k]-actual[k]);changed||=delta!==0;maxChannelDelta=Math.max(maxChannelDelta,delta);expectedInk||=target[k]!==clean[k];backgroundChanged||=observed&&backing[k]!==clean[k];}
  if(backgroundChanged)backingPixels++;
  if(changed){targetPixels++;if(target[i+3]!==actual[i+3])alphaPixels++;if(!expectedInk)outsideExpectedInk++;}
 }
 return {backingPixels:observed?backingPixels:null,targetPixels,alphaPixels,outsideExpectedInk,maxChannelDelta,first:!observed?'backing-unobserved':backingPixels?'backing':targetPixels?'target-glyph-or-state':'none',...(observed&&!backingPixels&&targetPixels&&actualDrawState!==undefined?{drawState:reviewedGenericTileDrawStateDiagnostic(actualDrawState,replayedDrawState)}:{})};
}
export function verifyGenericNativeTilePixelOwnership(source,clean,target,actual,w,h,box,geometry,used=true,hold=()=>false,fringe=null){
 if(![source,clean,target,actual].every(p=>rgba(p)&&p.length===w*h*4)||new Set([source,clean,target,actual].map(p=>p.buffer)).size!==4)return hold('pixel-shape');
 if(!sameRGBA(target,actual))return hold('target-pixels');
 const right=Math.ceil(box.w*reviewedGenericNativeTileScale),top=Math.max(0,Math.floor((geometry.bounds[3]-geometry.allowed[3])*reviewedGenericNativeTileScale));let removed=0,sourceInk=0,added=0,targetInk=0;
 for(let i=0;i<source.length;i+=4){if(source[i+3]!==255)return hold('source-alpha');if(!white(clean,i))return hold('clean-ink');if(target[i+3]!==255)return hold('target-alpha');const x=i/4%w,y=Math.floor(i/4/w);if(x>=right||y<top){if(!white(source,i)){if(!fringe||x!==right||w!==right+1||y<top)return hold('source-exterior');fringe.count++;}if(!white(target,i))return hold('target-exterior');continue;}
  if(!white(source,i)){removed++;if(Math.max(source[i],source[i+1],source[i+2])<128)sourceInk++;}if(!white(target,i)){added++;if(Math.max(target[i],target[i+1],target[i+2])<128)targetInk++;}
 }if(removed===0||sourceInk===0)return hold('source-ink');
 if(used?(added===0||targetInk===0):added!==0)return hold(used?'target-ink':'unused-target-ink');return true;
}
// Exact full single-line target only. Source ink/style and background are
// derived from the actual completed source render. Replay a fresh independent
// tile, not the caller's mutable bitmap, and retain one PNG after proof.
export async function prepareReviewedGenericNativeTargetTile({doc,page,ordinal,tile=0,groupToken=null,originalPage,sourceRaster,draw,style,run,baseline,scale,canvas,createCanvas,current=()=>false,onRefusal,fullOwnerFringe=false}={}){
 let refused=false,phase='exception';const hold=(reason,detail)=>{if(!refused){refused=true;try{onRefusal?.(reviewedGenericTileRefusalReason(reason),detail);}catch{}}return null;};
 const scratch=[];try{
  const r=rasters.get(sourceRaster),section=doc?.sections?.[page-1],unit=section?.units?.[ordinal],box=unit?.boxes?.[tile],group=groups.get(groupToken),wholeTarget=unit?.tr,target=group?group.lines[tile]:wholeTarget,used=typeof target==='string'&&target.length>0,source=unit?.orig,geometry=reviewedGenericNativeTileBounds(box),owners=nativeItemOwnershipForDocument(doc,page);
  if(!r?.live()||!r.vectorCurrent()||r.o.doc!==doc||r.page!==page||r.originalPage!==originalPage||current()!==true)return hold('source-binding');
  if(!Number.isSafeInteger(ordinal)||ordinal<0||!Number.isSafeInteger(tile)||tile<0||(!group&&(unit?.boxes?.length!==1||tile!==0||groupToken!==null))||(group&&(!group.live()||group.doc!==doc||group.unit!==unit||group.page!==page||group.ordinal!==ordinal||group.refs[tile]!==draw)))return hold('owner-group');
  if(!geometry||r.vector&&!rectVectorDisjointFromScopes(r.vector,[geometry.bounds])||owners?.unboundNonblankItemCount!==0||owners.rows[ordinal]?.role!=='native-extraction-source-items-only')return hold('owner-geometry');
  if((!group&&!target)||typeof target!=='string'||target.trim()!==target||/[\r\n]/u.test(target)||wholeTarget===source||source!==unit.text)return hold('target-source');
  if(draw?.box!==box||draw.s!==target||!Number.isFinite(draw.size)||draw.size<=0||scale!==reviewedGenericNativeTileScale)return hold('draw-fit');
  if(canvas?.width!==geometry.width||canvas.height!==geometry.height||typeof createCanvas!=='function'||style?.background!==r.clean||typeof style.bold!=='boolean'||typeof style.italic!=='boolean')return hold('canvas-style');
  if((used?(run?.v!==target||run.at!==.2):run!==null)||baseline!==geometry.height*.79)return hold('run-baseline');
  const [left,top]=r.viewport.convertToViewportPoint(geometry.bounds[0],geometry.bounds[3]),[right,bottom]=r.viewport.convertToViewportPoint(geometry.bounds[2],geometry.bounds[1]);if(style.left!==left||style.top!==top||style.width!==right-left||style.height!==bottom-top||left<0||top<0||right>r.w||bottom>r.h)return hold('raster-geometry');
  const x=Math.floor(left),y=Math.floor(top),rw=Math.ceil(right)-x,rh=Math.ceil(bottom)-y;if(rw<1||rh<1||!Number.isSafeInteger(rw*rh*4)||x+rw>r.w||y+rh>r.h)return hold('crop-bounds');
  const sealedCrop=r.crops.get(ordinal+':'+tile);if(!sealedCrop||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent())return hold('crop-current');
  const readCrop=plane=>{const out=new Uint8ClampedArray(rw*rh*4);for(let i=0;i<rh;i++){const start=((y-sealedCrop.y+i)*sealedCrop.rw+x-sealedCrop.x)*4;out.set(plane.subarray(start,start+rw*4),i*rw*4);}return out;};
  const normalCrop=readCrop(sealedCrop.first),cleanCrop=readCrop(sealedCrop.second);if(!rgba(normalCrop)||!rgba(cleanCrop)||pdfInk(normalCrop,cleanCrop)!==style.ink||used&&run.ink!==style.ink)return hold('ink-style');
  const actualItems=(await originalPage.getTextContent()).items,renderedFontName=indexPdfPageFonts(actualItems);if(!r.live()||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent()||current()!==true)return hold('font-source-current');
  if(!Array.isArray(box.styleRuns)||!box.styleRuns.length||box.styleRuns.some(v=>{const f=originalPage.commonObjs.get(renderedFontName(v)),t=pdfFontTraits(f);return !f||t.bold!==style.bold||t.italic!==style.italic;}))return hold('font-role');
  const type=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(draw.size*scale)+'px '+targetFamily;if(used&&run.type!==type)return hold('font-target');
  const originalGraph=JSON.stringify(nativeSourceGraph(section)),revision=renderUnitRevision(unit),edition=doc.fileDigest;let valid=true;
  // After tile proof completes, page-local scratch renders may be retired;
  // the exact source/target/owner/current graph must still be current.
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===wholeTarget&&(!group||group.live())&&renderUnitRevision(unit)===revision&&JSON.stringify(nativeSourceGraph(section))===originalGraph;}catch{return valid=false;}};
  const make=background=>{const c=createCanvas(geometry.width,geometry.height);if(!c||c===canvas||c===r.before||c===r.clean||scratch.includes(c))throw Error('tile-context');scratch.push(c);const context=prepareRetainedSourceRasterContext(canvas,c);if(!context)throw Error('tile-context');const g=context.context;g.drawImage(background,left-sealedCrop.x,top-sealedCrop.y,right-left,bottom-top,0,0,c.width,c.height);if(!context.current())throw Error('tile-context');return {c,g,current:context.current};};
  const replayPlane=plane=>{const c=createCanvas(sealedCrop.rw,sealedCrop.rh);if(!c||c===canvas||c===r.before||c===r.clean||scratch.includes(c)||c.width!==sealedCrop.rw||c.height!==sealedCrop.rh)throw Error('sealed-source-context');scratch.push(c);const g=c.getContext('2d',{alpha:false}),data=g.createImageData(c.width,c.height);data.data.set(plane);g.putImageData(data,0,0);if(!sameRGBA(g.getImageData(0,0,c.width,c.height).data,plane))throw Error('sealed-source-pixels');return c;};
  phase='render-replay';const sourcePlane=replayPlane(sealedCrop.first),cleanPlane=replayPlane(sealedCrop.second);
  const original=make(sourcePlane),expectedBacking=make(cleanPlane),cleanPixels=expectedBacking.g.getImageData(0,0,geometry.width,geometry.height).data;
  const actualFrame=canonicalTargets.get(canvas);if(!actualFrame||actualFrame.baseline!==baseline||actualFrame.maxWidth!==box.w*scale||!same(actualFrame.run,run))return hold('target-pixels');
  const expectedCanvas=createCanvas(geometry.width,geometry.height);if(!expectedCanvas||expectedCanvas===canvas||expectedCanvas===r.before||expectedCanvas===r.clean||scratch.includes(expectedCanvas))return hold('render-replay');scratch.push(expectedCanvas);
  let replayRefusal;const expected=paintCanonicalReviewedGenericTarget({canvas:expectedCanvas,backing:cleanPixels,run,baseline,maxWidth:box.w*scale,onRefusal:reason=>{replayRefusal=reason;}});if(!expected)return hold(replayRefusal??'render-replay');
  const replayedDrawState=expected.drawState;
  phase='exception';const originalPixels=original.g.getImageData(0,0,geometry.width,geometry.height).data,expectedPixels=expectedCanvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,actual=canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data;
  if(!live()||!r.live()||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent()||!original.current()||!expectedBacking.current()||canonicalTargets.get(canvas)!==actualFrame)return hold('render-current');
  const fringe=fullOwnerFringe===true&&!r.vector&&!group&&unit.boxes.length===1&&tile===0?{count:0}:null;
  const pixelDiagnostic=()=>reviewedGenericTilePixelDiagnostic({backing:actualFrame.backing,clean:cleanPixels,target:expectedPixels,actual,width:geometry.width,height:geometry.height,actualDrawState:actualFrame.drawState,replayedDrawState});
  if(!sameRGBA(actualFrame.backing,cleanPixels))return hold('clean-ink');
  if(!verifyGenericNativeTilePixelOwnership(originalPixels,cleanPixels,expectedPixels,actual,geometry.width,geometry.height,box,geometry,used,reason=>hold(reason,reason==='target-pixels'?pixelDiagnostic():undefined),fringe))return null;
  let sourceFringe=null;
  if(fringe?.count){
   const owner=owners.rows[ordinal],indices=owner.indices;
   // Only actual default native source glyphs; unsupported/outline/unknown
   // retain the original strict source-exterior refusal.
   if(!/^[a-f0-9]{64}$/u.test(owner.sourceSHA)||!/^[a-f0-9]{64}$/u.test(owner.geometrySHA)||!Array.isArray(indices)||!indices.length||indices.some(i=>!Number.isSafeInteger(i)||!actualItems[i]?.fontName||originalPage.commonObjs.get(actualItems[i].fontName)?.disableFontFace!==false)||!live()||!r.live()||!r.cropCurrent(ordinal,tile))return hold('source-exterior');
   sourceFringe=Object.freeze({edition,page,ordinal,tile,sourceSHA:owner.sourceSHA,geometrySHA:owner.geometrySHA,scope:Object.freeze(geometry.allowed.slice())});
  }
  const sealed=actual.slice(),blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob||blob.type!=='image/png'||!live()||!r.live()||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent()||!sameRGBA(canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,sealed))return hold('png-blob');
  const png=new Uint8Array(await blob.arrayBuffer());if(!png.length||!live()||!r.live()||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent()||!sameRGBA(canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,sealed))return hold('png-bytes');
  // Hash the exact privately bound drawn fragment, including a deliberately
  // empty trailing line, and its independently owned original line-item run.
  // This is only a closed diagnostic projection, not new paint authority.
  const fragmentSHA=group?await sha(new TextEncoder().encode(target)):null,lineItemSHA=group?owners.rows[ordinal].lineItemSHAs[tile]:null,stableLineSHA=group?nativeStableLineSourceSHAForDocument(doc,page,ordinal,tile):null;
  if(group&&(!/^[a-f0-9]{64}$/u.test(lineItemSHA)||!/^[a-f0-9]{64}$/u.test(stableLineSHA)||!live()||!r.live()||!r.cropCurrent(ordinal,tile)||!r.vectorCurrent()||!sameRGBA(canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,sealed)))return hold('group-line-current');
  const token=Object.freeze({});tiles.set(token,{edition,page,ordinal,tile,groupToken,used,fragmentSHA,lineItemSHA,stableLineSHA,doc,unit,geometry,png,sealed,live,image:null,sourceFringe});return token;
 }catch{return hold(phase);}finally{for(const c of scratch)c.width=c.height=0;}
}
export function readReviewedGenericNativeTargetTile(token){
 const r=tiles.get(token);return r?.live()?Object.freeze({edition:r.edition,page:r.page,ordinal:r.ordinal,tile:r.tile,groupToken:r.groupToken,used:r.used,fragmentSHA:r.fragmentSHA,lineItemSHA:r.lineItemSHA,stableLineSHA:r.stableLineSHA,bounds:r.geometry.bounds,scope:r.geometry.bounds,clip:null,width:r.geometry.width,height:r.geometry.height,...(r.sourceFringe?{sourceFringePending:true}:{}),readPng:proof=>r.live()&&(!r.sourceFringe||reviewedPureNativeOwnerVisibilityMatches(proof,r.sourceFringe))?r.png.slice():null,current:r.live}):null;
}
// Private tile owner identity, not a placement grant. A retained tile cannot
// be rebound to a different live source document or row with equal geometry.
export function reviewedGenericNativeTargetTileOwnerVisibilityCurrent(token,proof){
 const r=tiles.get(token);return !!r&&r.live()&&(!r.sourceFringe||reviewedPureNativeOwnerVisibilityMatches(proof,r.sourceFringe));
}
export function reviewedGenericNativeTargetTileMatchesOwner(token,doc,unit){
 const r=tiles.get(token);return !!r&&r.doc===doc&&r.unit===unit&&r.live();
}
// Actual newly embedded PNG must decode to the exact independently replayed
// RGBA. The structural assembly pins that same image, decoded RGB/alpha and
// actual fresh serialized stream bytes through its own private seal.
export function bindReviewedGenericTargetImage(token,image,visibilityProof=null){
 try{
  const r=tiles.get(token);if(!r?.live()||r.sourceFringe&&!reviewedPureNativeOwnerVisibilityMatches(visibilityProof,r.sourceFringe)||r.image||!(image instanceof PDFImage)||Object.getPrototypeOf(image)!==PDFImage.prototype||own(image,'width')!==r.geometry.width||own(image,'height')!==r.geometry.height)return null;
  const e=own(image,'embedder'),p=own(e,'image'),rgb=own(p,'rgbChannel'),alpha=own(p,'alphaChannel');if(Object.getPrototypeOf(e)!==PngEmbedder.prototype||!bytes(rgb)||rgb.length!==r.geometry.width*r.geometry.height*3||alpha!==undefined&&(!bytes(alpha)||alpha.length!==r.geometry.width*r.geometry.height))return null;
  for(let i=0,j=0;i<r.sealed.length;i+=4,j++){if(r.sealed[i]!==rgb[j*3]||r.sealed[i+1]!==rgb[j*3+1]||r.sealed[i+2]!==rgb[j*3+2]||r.sealed[i+3]!==(alpha?.[j]??255))return null;}
  const rgbSeal=rgb.slice(),alphaSeal=alpha?.slice(),ref=image.ref;let valid=true;
  const live=()=>{try{return valid=valid&&r.live()&&(!r.sourceFringe||reviewedPureNativeOwnerVisibilityMatches(visibilityProof,r.sourceFringe))&&image.ref===ref&&(own(image,'embedder')===e||own(image,'embedder')===undefined)&&own(e,'image')===p&&own(p,'rgbChannel')===rgb&&equal(rgb,rgbSeal)&&own(p,'alphaChannel')===alpha&&(alpha===undefined||equal(alpha,alphaSeal));}catch{return valid=false;}};
  if(!live())return null;r.image=image;r.sealed=null;return Object.freeze({current:live,doc:r.doc,unit:r.unit,allowed:r.geometry.allowed,used:r.used,groupToken:r.groupToken});
 }catch{return null;}
}
