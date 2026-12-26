// Exact current single-line generic tile evidence, only for the composed
// reviewed-worker Save path. Existing ordinary painting remains independent.
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from './native-rect-vector-source.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {indexPdfPageFonts} from './pdf-preview-fonts.mjs';
import {pdfInk,pdfFontTraits} from './pdf-style.mjs';
import {prepareRetainedSourceRasterContext} from './native-retained-preview.mjs';
import {PDFImage,PngEmbedder} from 'pdf-lib';
const originals=new WeakMap(),filters=new WeakMap(),rasters=new WeakMap(),tiles=new WeakMap();
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const bytes=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k));
const equal=(a,b)=>bytes(a)&&bytes(b)&&a.length===b.length&&Uint8Array.prototype.every.call(a,(v,i)=>v===b[i]);
const rgba=b=>b instanceof Uint8ClampedArray&&Object.getPrototypeOf(b)===Uint8ClampedArray.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true;
const sameRGBA=(a,b)=>rgba(a)&&rgba(b)&&a.length===b.length&&Uint8ClampedArray.prototype.every.call(a,(v,i)=>v===b[i]);
const pure=i=>i?.vector===false&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===false;
const rectVectorInventory=i=>i?.vector===true&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===true;
const white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
const targetFamily='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
// Actual generic exporter uses this exact bounded scale and tile formula.
export const reviewedGenericNativeTileScale=2.5;
export function reviewedGenericNativeTileBounds(box){
 try{const {x,y,w,h}=box,scale=reviewedGenericNativeTileScale;if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||box.noOverlay===true)return null;const width=Math.ceil((w+.4)*scale),height=Math.ceil(h*1.12*scale),bottom=y-h*.22;if(width<1||height<1||width*height>65_536)return null;return Object.freeze({width,height,bounds:Object.freeze([x,bottom,x+width/scale,bottom+height/scale]),allowed:Object.freeze([x,bottom,x+w,y+h])});}catch{return null;}
}
// Bind source PDF.js document to exact original bytes once for this composed
// attempt. getData is in-memory on the already-open actual reader, no new PDF.
export async function bindReviewedGenericOriginalDocument({doc,source,originalDocument,current=()=>false}={}){
 try{
  if(!bytes(source)||source.length<1||source.length>8*1024*1024||typeof doc?.fileDigest!=='string'||!/^[a-f0-9]{64}$/u.test(doc.fileDigest)||typeof originalDocument?.getData!=='function'||typeof current!=='function'||current()!==true)return null;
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
  const before=a.params.canvas,clean=b.params.canvas,w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);if(!before||!clean||before===clean||before.width!==w||before.height!==h||clean.width!==w||clean.height!==h||w*h>12_000_000)return null;
  const beforeCtx=before.getContext('2d'),cleanCtx=clean.getContext('2d'),beforeAttrs=beforeCtx?.getContextAttributes?.(),cleanAttrs=cleanCtx?.getContextAttributes?.();if(beforeCtx?.canvas!==before||cleanCtx?.canvas!==clean||beforeCtx===cleanCtx||beforeAttrs?.alpha!==false||beforeAttrs.colorSpace!=='srgb'||!same(beforeAttrs,cleanAttrs))return null;
  const taskDone=r=>r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r.operatorList?.lastChunk===true&&r.operatorListIdx===r.operatorList.fnArray.length&&r.operatorList.fnArray.length===r.operatorList.argsArray.length;
  let valid=true;const live=()=>{try{return valid=valid&&o.live()&&current()===true&&o.doc.graphicInventoryAt?.(page)===inventory&&a===originalTask._internalRenderTask&&b===cleanTask._internalRenderTask&&a.params.canvas===before&&b.params.canvas===clean&&a.params.viewport===viewport&&b.params.viewport===viewport&&a._operationsFilter===null&&filters.get(b._operationsFilter)===filter&&a.operatorList===b.operatorList&&taskDone(a)&&taskDone(b)&&before.width===w&&before.height===h&&clean.width===w&&clean.height===h&&before.getContext('2d')===beforeCtx&&clean.getContext('2d')===cleanCtx&&same(beforeCtx.getContextAttributes(),beforeAttrs)&&same(cleanCtx.getContextAttributes(),cleanAttrs);}catch{return valid=false;}};
  if(!live())return null;
  // Seal only bounded candidate crop planes at the completed render boundary.
  // Include a 2px interpolation halo; never trust mutable shared canvases as
  // the later source of independently replayed pixels.
  const crops=new Map();let total=0;
  for(const [ordinal,u] of section.units.entries()){
   if(u.boxes?.length!==1)continue;const g=reviewedGenericNativeTileBounds(u.boxes[0]);if(!g)continue;
   const [l,t]=viewport.convertToViewportPoint(g.bounds[0],g.bounds[3]),[r,b]=viewport.convertToViewportPoint(g.bounds[2],g.bounds[1]),x=Math.max(0,Math.floor(l)-2),y=Math.max(0,Math.floor(t)-2),rw=Math.min(w,Math.ceil(r)+2)-x,rh=Math.min(h,Math.ceil(b)+2)-y;
   if(rw<1||rh<1||rw*rh>70_000||total+rw*rh>2_000_000)continue;total+=rw*rh;
   const first=beforeCtx.getImageData(x,y,rw,rh).data,second=cleanCtx.getImageData(x,y,rw,rh).data;if(!rgba(first)||!rgba(second)||first.length!==rw*rh*4||second.length!==first.length||first.buffer===second.buffer)return null;
   crops.set(ordinal,{x,y,rw,rh,first:first.slice(),second:second.slice(),unit:u,box:u.boxes[0],geometry:g});
  }
  if(!live()||!crops.size)return null;
  const cropCurrent=(ordinal)=>{try{const c=crops.get(ordinal);return valid=valid&&!!c&&section.units[ordinal]===c.unit&&c.unit.boxes[0]===c.box&&same(reviewedGenericNativeTileBounds(c.box),c.geometry)&&sameRGBA(beforeCtx.getImageData(c.x,c.y,c.rw,c.rh).data,c.first)&&sameRGBA(cleanCtx.getImageData(c.x,c.y,c.rw,c.rh).data,c.second);}catch{return valid=false;}};
  const vectorCurrent=()=>{try{return valid=valid&&(!vector||exactRectVectorSourcesEqual(vector,exactRectVectorSourceWitness({list:a.operatorList,OPS,view:originalPage.view,annotationCount:inventory.annotationCount})));}catch{return valid=false;}};
  const token=Object.freeze({});rasters.set(token,{o,page,originalPage,viewport,before,clean,beforeCtx,cleanCtx,w,h,live,crops,cropCurrent,vector,vectorCurrent});return token;
 }catch{return null;}
}
function localPixels(source,clean,target,actual,w,h,box,geometry){
 if(![source,clean,target,actual].every(p=>rgba(p)&&p.length===w*h*4)||new Set([source,clean,target,actual].map(p=>p.buffer)).size!==4||!sameRGBA(target,actual))return false;
 const right=Math.ceil(box.w*reviewedGenericNativeTileScale),top=Math.max(0,Math.floor((geometry.bounds[3]-geometry.allowed[3])*reviewedGenericNativeTileScale));let removed=0,sourceInk=0,added=0,targetInk=0;
 for(let i=0;i<source.length;i+=4){if(source[i+3]!==255||!white(clean,i)||target[i+3]!==255)return false;const x=i/4%w,y=Math.floor(i/4/w);if(x>=right||y<top){if(!white(source,i)||!white(target,i))return false;continue;}
  if(!white(source,i)){removed++;if(Math.max(source[i],source[i+1],source[i+2])<128)sourceInk++;}if(!white(target,i)){added++;if(Math.max(target[i],target[i+1],target[i+2])<128)targetInk++;}
 }return removed>=20&&sourceInk>=8&&added>=20&&targetInk>=8;
}
// Exact full single-line target only. Source ink/style and background are
// derived from the actual completed source render. Replay a fresh independent
// tile, not the caller's mutable bitmap, and retain one PNG after proof.
export async function prepareReviewedGenericNativeTargetTile({doc,page,ordinal,originalPage,sourceRaster,draw,style,run,baseline,scale,canvas,createCanvas,current=()=>false}={}){
 const scratch=[];try{
  const r=rasters.get(sourceRaster),section=doc?.sections?.[page-1],unit=section?.units?.[ordinal],box=unit?.boxes?.[0],target=unit?.tr,source=unit?.orig,geometry=reviewedGenericNativeTileBounds(box),owners=nativeItemOwnershipForDocument(doc,page);
  if(!r?.live()||!r.vectorCurrent()||r.o.doc!==doc||r.page!==page||r.originalPage!==originalPage||current()!==true||!Number.isSafeInteger(ordinal)||ordinal<0||unit?.boxes?.length!==1||!geometry||r.vector&&!rectVectorDisjointFromScopes(r.vector,[geometry.bounds])||owners?.unboundNonblankItemCount!==0||owners.rows[ordinal]?.role!=='native-extraction-source-items-only'||!target||typeof target!=='string'||target.trim()!==target||/[\r\n]/u.test(target)||target===source||source!==unit.text||draw?.box!==box||draw.s!==target||!Number.isFinite(draw.size)||draw.size<4.8||![1,.93,.86,.79,.72,.65].some(v=>draw.size===box.h*v)||scale!==reviewedGenericNativeTileScale||canvas?.width!==geometry.width||canvas.height!==geometry.height||typeof createCanvas!=='function'||style?.background!==r.clean||typeof style.bold!=='boolean'||typeof style.italic!=='boolean'||run?.v!==target||run.at!==.2||baseline!==geometry.height*.79)return null;
  const [left,top]=r.viewport.convertToViewportPoint(geometry.bounds[0],geometry.bounds[3]),[right,bottom]=r.viewport.convertToViewportPoint(geometry.bounds[2],geometry.bounds[1]);if(style.left!==left||style.top!==top||style.width!==right-left||style.height!==bottom-top||left<0||top<0||right>r.w||bottom>r.h)return null;
  const x=Math.floor(left),y=Math.floor(top),rw=Math.ceil(right)-x,rh=Math.ceil(bottom)-y;if(rw<1||rh<1||rw*rh>65_536||x+rw>r.w||y+rh>r.h)return null;
  const sealedCrop=r.crops.get(ordinal);if(!sealedCrop||!r.cropCurrent(ordinal)||!r.vectorCurrent())return null;
  const readCrop=plane=>{const out=new Uint8ClampedArray(rw*rh*4);for(let i=0;i<rh;i++){const start=((y-sealedCrop.y+i)*sealedCrop.rw+x-sealedCrop.x)*4;out.set(plane.subarray(start,start+rw*4),i*rw*4);}return out;};
  const normalCrop=readCrop(sealedCrop.first),cleanCrop=readCrop(sealedCrop.second);if(!rgba(normalCrop)||!rgba(cleanCrop)||pdfInk(normalCrop,cleanCrop)!==style.ink||run.ink!==style.ink)return null;
  const actualItems=(await originalPage.getTextContent()).items,renderedFontName=indexPdfPageFonts(actualItems);if(!r.live()||!r.cropCurrent(ordinal)||!r.vectorCurrent()||current()!==true)return null;
  if(!Array.isArray(box.styleRuns)||!box.styleRuns.length||box.styleRuns.some(v=>{const f=originalPage.commonObjs.get(renderedFontName(v)),t=pdfFontTraits(f);return !f||t.bold!==style.bold||t.italic!==style.italic;}))return null;
  const type=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(draw.size*scale)+'px '+targetFamily;if(run.type!==type)return null;
  const originalGraph=JSON.stringify(nativeSourceGraph(section)),revision=renderUnitRevision(unit),edition=doc.fileDigest;let valid=true;
  // After tile proof completes, page-local scratch renders may be retired;
  // the exact source/target/owner/current graph must still be current.
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&renderUnitRevision(unit)===revision&&JSON.stringify(nativeSourceGraph(section))===originalGraph;}catch{return valid=false;}};
  const make=background=>{const c=createCanvas(geometry.width,geometry.height);if(!c||c===canvas||c===r.before||c===r.clean||scratch.includes(c))throw Error('tile-context');scratch.push(c);const context=prepareRetainedSourceRasterContext(canvas,c);if(!context)throw Error('tile-context');const g=context.context;g.drawImage(background,left-sealedCrop.x,top-sealedCrop.y,right-left,bottom-top,0,0,c.width,c.height);if(!context.current())throw Error('tile-context');return {c,g,current:context.current};};
  const replayPlane=plane=>{const c=createCanvas(sealedCrop.rw,sealedCrop.rh);if(!c||c===canvas||c===r.before||c===r.clean||scratch.includes(c)||c.width!==sealedCrop.rw||c.height!==sealedCrop.rh)throw Error('sealed-source-context');scratch.push(c);const g=c.getContext('2d',{alpha:false}),data=g.createImageData(c.width,c.height);data.data.set(plane);g.putImageData(data,0,0);if(!sameRGBA(g.getImageData(0,0,c.width,c.height).data,plane))throw Error('sealed-source-pixels');return c;};
  const sourcePlane=replayPlane(sealedCrop.first),cleanPlane=replayPlane(sealedCrop.second);
  const original=make(sourcePlane),expected=make(cleanPlane),cleanPixels=expected.g.getImageData(0,0,geometry.width,geometry.height).data;
  expected.g.font=type;const metrics=expected.g.measureText(target);if(metrics.width!==run.width||metrics.width>box.w*scale-.6||.2-metrics.actualBoundingBoxLeft<0||.2+metrics.actualBoundingBoxRight>box.w*scale||baseline-metrics.actualBoundingBoxAscent<0||baseline+metrics.actualBoundingBoxDescent>geometry.height)return null;
  expected.g.fillStyle=style.ink;expected.g.textBaseline='alphabetic';expected.g.fillText(target,.2,baseline);
  const originalPixels=original.g.getImageData(0,0,geometry.width,geometry.height).data,expectedPixels=expected.g.getImageData(0,0,geometry.width,geometry.height).data,actual=canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data;
  if(!live()||!r.live()||!r.cropCurrent(ordinal)||!r.vectorCurrent()||!original.current()||!expected.current()||!localPixels(originalPixels,cleanPixels,expectedPixels,actual,geometry.width,geometry.height,box,geometry))return null;
  const sealed=actual.slice(),blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob||blob.type!=='image/png'||!live()||!r.live()||!r.cropCurrent(ordinal)||!r.vectorCurrent()||!sameRGBA(canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,sealed))return null;
  const png=new Uint8Array(await blob.arrayBuffer());if(!png.length||png.length>1_048_576||!live()||!r.live()||!r.cropCurrent(ordinal)||!r.vectorCurrent()||!sameRGBA(canvas.getContext('2d').getImageData(0,0,geometry.width,geometry.height).data,sealed))return null;
  const token=Object.freeze({});tiles.set(token,{edition,page,ordinal,tile:0,doc,unit,geometry,png,sealed,live,image:null});return token;
 }catch{return null;}finally{for(const c of scratch)c.width=c.height=0;}
}
export function readReviewedGenericNativeTargetTile(token){
 const r=tiles.get(token);return r?.live()?Object.freeze({edition:r.edition,page:r.page,ordinal:r.ordinal,tile:0,bounds:r.geometry.bounds,scope:r.geometry.bounds,clip:null,width:r.geometry.width,height:r.geometry.height,readPng:()=>r.live()?r.png.slice():null,current:r.live}):null;
}
// Private tile owner identity, not a placement grant. A retained tile cannot
// be rebound to a different live source document or row with equal geometry.
export function reviewedGenericNativeTargetTileMatchesOwner(token,doc,unit){
 const r=tiles.get(token);return !!r&&r.doc===doc&&r.unit===unit&&r.live();
}
// Actual newly embedded PNG must decode to the exact independently replayed
// RGBA. The structural assembly pins that same image, decoded RGB/alpha and
// actual fresh serialized stream bytes through its own private seal.
export function bindReviewedGenericTargetImage(token,image){
 try{
  const r=tiles.get(token);if(!r?.live()||r.image||!(image instanceof PDFImage)||Object.getPrototypeOf(image)!==PDFImage.prototype||own(image,'width')!==r.geometry.width||own(image,'height')!==r.geometry.height)return null;
  const e=own(image,'embedder'),p=own(e,'image'),rgb=own(p,'rgbChannel'),alpha=own(p,'alphaChannel');if(Object.getPrototypeOf(e)!==PngEmbedder.prototype||!bytes(rgb)||rgb.length!==r.geometry.width*r.geometry.height*3||alpha!==undefined&&(!bytes(alpha)||alpha.length!==r.geometry.width*r.geometry.height))return null;
  for(let i=0,j=0;i<r.sealed.length;i+=4,j++){if(r.sealed[i]!==rgb[j*3]||r.sealed[i+1]!==rgb[j*3+1]||r.sealed[i+2]!==rgb[j*3+2]||r.sealed[i+3]!==(alpha?.[j]??255))return null;}
  const rgbSeal=rgb.slice(),alphaSeal=alpha?.slice(),ref=image.ref;let valid=true;
  const live=()=>{try{return valid=valid&&r.live()&&image.ref===ref&&(own(image,'embedder')===e||own(image,'embedder')===undefined)&&own(e,'image')===p&&own(p,'rgbChannel')===rgb&&equal(rgb,rgbSeal)&&own(p,'alphaChannel')===alpha&&(alpha===undefined||equal(alpha,alphaSeal));}catch{return valid=false;}};
  if(!live())return null;r.image=image;r.sealed=null;return Object.freeze({current:live,doc:r.doc,unit:r.unit,allowed:r.geometry.allowed});
 }catch{return null;}
}
