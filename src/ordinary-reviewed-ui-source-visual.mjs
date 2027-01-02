// Exact source-owned UI cell preview; never a previous translated bitmap,
// adjacent product caption, or native/Save authority.
import {readFreshReviewedUISourceCells} from './fresh-reviewed-graphic-source.mjs';
import reviewedLegends from './public-reviewed-ui-legend-layout.json' with {type:'json'};
import {layoutReviewedUILegend,layoutReviewedUITitle} from './ordinary-reviewed-ui-legend-layout.mjs';
import reviewedBacking from './public-reviewed-ui-text-backing.json' with {type:'json'};
import {reviewedUISourceCellBackdrop} from './ordinary-direct-flat-label-visual.mjs';
import {namedUprightRasterPlacements,rasterBounds} from './pdf-image-bounds.mjs';
import {geometryFitSizes} from './geometry-fit-sizes.mjs';
import {placeVerifiedAdjacentPhotoReadings,prepareVerifiedInternalUIPanelNotes} from './local-photo-label-placement.mjs';
import reviewedPanels from './public-reviewed-ui-blank-panels.json' with {type:'json'};
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
const eq=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],near=(a,b)=>rect(a)&&rect(b)&&a.every((v,i)=>Math.abs(v-b[i])<1e-6),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const inBox=(q,w,h)=>rect(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h;
const imageSize=(w,h)=>Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>0&&h>0&&Number.isSafeInteger(w*h*4);
function cropRGBA(data,w,q){const [l,t,r,b]=q,out=new Uint8Array((r-l)*(b-t)*4);for(let y=t;y<b;y++)out.set(data.subarray((y*w+l)*4,(y*w+r)*4),(y-t)*(r-l)*4);return out;}
// The retained census hashes decoded PDF.js source bytes, not the PNG
// encoding of the saved review asset and not any old displayed frame.
export async function verifyReviewedUISourceAsset(owner,image,createCanvas,onStage){
 let scratch;const fail=reason=>{try{onStage?.(reason);}catch{}return null;};
 try{
  const {width:w,height:h}=owner;
  if(!imageSize(w,h)||image?.width!==w||image?.height!==h)return fail('resource-dimensions-held');
  if(String(image.ref)!==owner.ref)return fail('resource-ref-held');
  const n=w*h,raw=image.data,rgba=new Uint8Array(n*4),rgb=new Uint8Array(n*3);
  if(raw?.length===n*4)rgba.set(raw);
  else if(raw?.length===n*3){for(let i=0;i<n;i++){rgba.set(raw.subarray(i*3,i*3+3),i*4);rgba[i*4+3]=255;}}
  else if(image.bitmap){
   // PDF.js may return an ImageBitmap or a JPEG VideoFrame. Display
   // dimensions are authoritative for VideoFrame, not coded dimensions.
   const bitmap=image.bitmap,bw=bitmap.displayWidth??bitmap.width,bh=bitmap.displayHeight??bitmap.height;
   if(bw!==w||bh!==h)return fail('resource-transfer-dimensions-held');
   scratch=createCanvas(w,h);const ctx=scratch.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
   const pixels=ctx.getImageData(0,0,w,h).data;if(pixels.length!==n*4)return fail('resource-transfer-data-held');rgba.set(pixels);
  }else return fail('resource-data-held');
  for(let i=0;i<n;i++)rgb.set(rgba.subarray(i*4,i*4+3),i*3);
  const [a,b]=await Promise.all([hash(rgba),hash(rgb)]);
  if(a!==owner.rgbaSHA&&b!==owner.originalRGBSHA)return fail('resource-rgba-rgb-held');
  if(a!==owner.rgbaSHA)return fail('resource-rgba-held');
  if(b!==owner.originalRGBSHA)return fail('resource-rgb-held');return rgba;
 }catch{return fail('resource-read-exception-held');}finally{if(scratch)scratch.width=scratch.height=0;}
}
export function reviewedUISourceCellRect(owner,cell){
 if(!inBox(cell.assetBox,owner.width,owner.height)||!rect(owner.anchor))return null;
 const [l,b,r,t]=owner.anchor,[x,y,rr,bb]=cell.assetBox,dx=(r-l)/owner.width,dy=(t-b)/owner.height;
 return Object.freeze([l+x*dx,t-bb*dy,l+rr*dx,t-y*dy]);
}
export function currentReviewedUICellBox(owner,cell,viewport){
 try{
  if(!inBox(cell.assetBox,owner.width,owner.height)||viewport?.rotation!==0||!rect(owner.anchor))return null;
  const [l,b,r,t]=owner.anchor,a=viewport.convertToViewportPoint(l,t),z=viewport.convertToViewportPoint(r,b),f=[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];
  if(!rect(f))return null;const dx=(f[2]-f[0])/owner.width,dy=(f[3]-f[1])/owner.height,[x,y,rr,bb]=cell.assetBox;
  const q=[Math.round(f[0]+x*dx),Math.round(f[1]+y*dy),Math.round(f[0]+rr*dx),Math.round(f[1]+bb*dy)];
  return rect(q)?Object.freeze(q):null;
 }catch{return null;}
}
// The source painter works on integer display pixels, not a continuous PDF
// rectangle. The floor/ceil owner projection can legitimately include an edge
// pixel whose inverse PDF rectangle lies just outside that continuous owner.
// Admit only a rectangle on the actual current display grid contained by the
// same source cell's projection; no coordinate tolerance in PDF points and
// no permission to paint new pixels. Unsupported geometry remains held.
export function currentReviewedUIRasterCellContains({owner,cell,box,frame,view}={}){
 try{
  if(!rect(box)||!rect(view?.viewBox)||view.rotation!==0||frame?.rotation!==0)return false;
  const [l,b,r,t]=view.viewBox,w=r-l,h=t-b,cw=frame.canvasWidth,ch=frame.canvasHeight;
  if(frame.width!==w||frame.height!==h||!imageSize(cw,ch))return false;
  // The integer canvas encloses the actual upright page. The limiting axis
  // fixes its scale; confirm the other axis is the same ceil-projected page.
  const scale=Math.min(cw/w,ch/h);
  if(!(scale>0)||Math.ceil(w*scale)!==cw||Math.ceil(h*scale)!==ch)return false;
  const viewport={rotation:0,convertToViewportPoint:(x,y)=>[(x-l)*scale,(t-y)*scale]};
  const q=currentReviewedUICellBox(owner,cell,viewport);
  if(!q||!inBox(q,cw,ch))return false;
  const a=viewport.convertToViewportPoint(box[0],box[3]),z=viewport.convertToViewportPoint(box[2],box[1]),p=[...a,...z];
  // Round-trip inverse PDF coordinates involve subtraction/multiplication.
  // Accept only actual integer raster edges up to their floating arithmetic
  // roundoff, not an empirical pixel margin or an arbitrary source-box gap.
  const pixels=p.map(Math.round),roundoff=Number.EPSILON*Math.max(1,Math.abs(l*scale),Math.abs(t*scale),cw,ch)*4;
  return p.every((v,i)=>Math.abs(v-pixels[i])<=roundoff)&&inBox(pixels,cw,ch)&&pixels[0]>=q[0]&&pixels[1]>=q[1]&&pixels[2]<=q[2]&&pixels[3]<=q[3];
 }catch{return false;}
}
// The exact independently reviewed source cell is the only replaceable
// region. Existing flat-backdrop validation remains conservative; target
// ink may never cross any source pixels it classifies as protected.
const pixel=(data,w,x,y)=>data.subarray((y*w+x)*4,(y*w+x)*4+4),rgba=(rgb)=>Array.isArray(rgb)&&rgb.length===3&&rgb.every(x=>Number.isInteger(x)&&x>=0&&x<=255)?Uint8Array.of(...rgb,255):null;
function currentBackingRole(edition,page,owner,cell){
 if(reviewedBacking.schema!=='reviewed-original-ui-text-backing-v1'||reviewedBacking.sourceOnly!==true||reviewedBacking.paintAuthority!==false||reviewedBacking.saveAuthority!==false)return null;
 const pins=reviewedBacking.cells.filter(r=>r.edition===edition&&r.page===page&&r.operatorIndex===owner.operatorIndex&&r.ordinal===cell.ordinal&&r.ownerRGBA===owner.rgbaSHA&&r.assetCropSHA===cell.assetCropSHA);
 return pins.length===1?pins[0]:null;
}
// This helper measures backing on a source-role-reviewed text-only cell.
// It supplies no independent paint authority. Caller must first bind exact
// decoded owner/crop hashes, actual original/host and foreign protection.
export function reviewedOriginalUITextBackdrop({role,raw,rawWidth:rw,rawHeight:rh,display,width:w,height:h,protectedTop=0}={}){
 try{
  if(!imageSize(rw,rh)||!imageSize(w,h)||w<=2||h<=2||rw<=1||rh<=1||!Number.isSafeInteger(protectedTop)||protectedTop<0||protectedTop>=h||raw?.length!==rw*rh*4||display?.length!==w*h*4||raw.some((x,i)=>i%4===3&&x!==255)||display.some((x,i)=>i%4===3&&x!==255))return null;
  const ink=rgba(role?.inkRGB);if(!ink)return null;
  const contains=(data,color)=>{for(let i=0;i<data.length;i+=4)if(eq(data.subarray(i,i+4),color))return true;return false;};
  if(!contains(raw,ink))return null;
  const mask=new Uint8Array(w*h),colors=new Uint8Array(w*h*4);let sourceInk=false,sourceInkLeft=w;
  if(role.role==='flat-red-source-text-only'||role.role==='flat-dark-source-text-only'){
   const red=role.role==='flat-red-source-text-only',bg=rgba(role.backgroundRGB);if(!bg||eq(bg,ink)||(red?ink[0]<=Math.max(ink[1],ink[2]):!ink.slice(0,3).every((v,i)=>v<bg[i])))return null;
   // A fully observed source interpolation patch is evidence of actual flat
   // backing, not an absolute ink-count or crop-size acceptance rule.
   let patch=false;for(let y=0;y<rh-1&&!patch;y++)for(let x=0;x<rw-1;x++)if([pixel(raw,rw,x,y),pixel(raw,rw,x+1,y),pixel(raw,rw,x,y+1),pixel(raw,rw,x+1,y+1)].every(v=>eq(v,bg))){patch=true;break;}
   if(!patch)return null;
   const boundary=(data,width,height)=>[Array.from({length:width},(_,x)=>pixel(data,width,x,0)),Array.from({length:width},(_,x)=>pixel(data,width,x,height-1)),Array.from({length:height},(_,y)=>pixel(data,width,0,y)),Array.from({length:height},(_,y)=>pixel(data,width,width-1,y))];
   const edges=boundary(display,w,h),rawEdges=boundary(raw,rw,rh);if(!edges.some(e=>e.some(v=>eq(v,bg))))return null;
   // An actual continuous independent divider cannot be cleared as text.
   if([...(protectedTop?edges.slice(1):edges),...(protectedTop?rawEdges.slice(1):rawEdges)].some(e=>!eq(e[0],bg)&&e.every(p=>eq(p,e[0]))))return null;
   for(let i=0;i<display.length;i+=4){const q=display.subarray(i,i+4),y=Math.floor(i/4/w);colors.set(bg,i);if(y<protectedTop)continue;if((red?q[0]>Math.max(q[1],q[2]):q.slice(0,3).every((v,j)=>v<bg[j]))&&!eq(q,bg)){sourceInk=true;sourceInkLeft=Math.min(sourceInkLeft,i/4%w);}mask[i/4]=1;}
  }else if(role.role==='row-backed-dark-source-text-only'){
   // Exact bilateral backing within each actual raw row AND each display
   // row; do not invent a gradient or infer a missing edge sample.
   for(let y=0;y<rh;y++)if(!eq(pixel(raw,rw,0,y),pixel(raw,rw,rw-1,y)))return null;
   for(let y=0;y<h;y++){
    const bg=pixel(display,w,0,y);if(!eq(bg,pixel(display,w,w-1,y))||ink.slice(0,3).every((v,i)=>v>=bg[i]))return null;
    for(let x=0;x<w;x++){const i=(y*w+x)*4,q=pixel(display,w,x,y);colors.set(bg,i);if(x>0&&x<w-1){mask[y*w+x]=1;if(q.slice(0,3).every((v,i)=>v<bg[i]))sourceInk=true;}}
   }
  }else return null;
  return sourceInk?Object.freeze({mask,pixelColors:colors,protectedTop,inkColor:Object.freeze(Array.from(ink.slice(0,3))),...(role.sourceWeight==='bold'?{sourceWeight:'bold'}:{}),...(role.sourceAlignment==='left'&&sourceInkLeft<w?{sourceAlignment:'left',sourceInkLeft}:{})}):null;
 }catch{return null;}
}
// Two independently reviewed blank strips in the same authored UI band
// must agree for every raw source row AND every actual mounted display row.
// This measures the current gradient without guessing a median or decoding
// the owner again, and is restricted to exact source text-only cell pins.
export function sampledReviewedUIRowBackdrop({role,raw,display,width:w,height:h,rawStrips,displayStrips}={}){
 try{
  if(role?.role!=='sampled-row-source-text-only'||!imageSize(w,h)||display?.length!==w*h*4||rawStrips?.length!==2||displayStrips?.length!==2)return null;
  const ink=rgba(role.inkRGB),light=role.polarity==='light';
  if(!ink||(!light&&role.polarity!=='dark')||!raw?.some((v,i)=>i%4===0&&eq(raw.subarray(i,i+4),ink)))return null;
  const profile=(strip)=>{const {data,width,height}=strip;if(!imageSize(width,height)||data.length!==width*height*4)return null;const rows=[];for(let y=0;y<height;y++){const bg=pixel(data,width,0,y);if(bg[3]!==255)return null;for(let x=1;x<width;x++)if(!eq(bg,pixel(data,width,x,y)))return null;rows.push(Array.from(bg));}return rows;};
  const a=profile(rawStrips[0]),b=profile(rawStrips[1]),c=profile(displayStrips[0]),d=profile(displayStrips[1]);
  if(!a||!b||!c||!d||a.length!==b.length||c.length!==h||d.length!==h||a.some((r,i)=>!eq(r,b[i]))||c.some((r,i)=>!eq(r,d[i])))return null;
  const mask=new Uint8Array(w*h),colors=new Uint8Array(w*h*4);let hasInk=false;
  for(let y=0;y<h;y++){const bg=c[y];for(let x=0;x<w;x++){const i=(y*w+x)*4,q=display.subarray(i,i+4);if(q[3]!==255)return null;colors.set(bg,i);mask[y*w+x]=1;if((light?q.slice(0,3).every((v,j)=>v>bg[j]):q.slice(0,3).every((v,j)=>v<bg[j]))&&!eq(q,bg))hasInk=true;}}
  return hasInk?Object.freeze({mask,pixelColors:colors,inkColor:Object.freeze(Array.from(ink.slice(0,3))),...(role.sourceWeight==='bold'||role.readableWeight==='bold'?{sourceWeight:'bold'}:{}),fineFit:true}):null;
 }catch{return null;}
}
export function composeReviewedUICell(prior,mask,backdrop){
 if(!backdrop||!prior?.length||prior.length!==mask?.length||backdrop.mask.length*4!==prior.length)return null;
 const out=new Uint8ClampedArray(prior);let changed=0,sourceInk=false,targetInk=false;
 for(let k=0;k<prior.length;k+=4){
  if(prior[k+3]!==255)return null;
  if(!backdrop.mask[k/4]){if(mask[k+3])return null;continue;}
  const alpha=mask[k+3];if(alpha)targetInk=true;
  const bg=backdrop.pixelColors?.subarray(k,k+4)??backdrop.color;if(!bg||bg.length!==4)return null;
  if(bg.slice(0,3).some((v,i)=>prior[k+i]!==v))sourceInk=true;
  for(let i=0;i<3;i++)out[k+i]=Math.round((1-alpha/255)*bg[i]+alpha/255*mask[k+i]);
  if(!eq(out.subarray(k,k+4),prior.subarray(k,k+4)))changed++;
 }
 return sourceInk&&targetInk&&changed?out:null;
}
// Effective vertical ink support on the independently authenticated original
// backing. This is not a font-size/pixel acceptance cap: if a direct rendering
// has less visible support than the source label, preserve the source control
// and attempt its exact bilingual reading in neighbouring available paper.
export function reviewedUIInkSupport(data,width,height,backdrop,top=0,bottom=height){
 if(data?.length!==width*height*4||!backdrop||top<0||bottom>height||top>=bottom)return 0;
 let support=0;
 for(let y=top;y<bottom;y++){
  let peak=0;
  for(let x=0;x<width;x++){
   const i=y*width+x,k=i*4;if(!backdrop.mask[i])continue;
   const bg=backdrop.pixelColors?.subarray(k,k+4)??backdrop.color;if(!bg)continue;
   peak=Math.max(peak,Math.abs(data[k]-bg[0]),Math.abs(data[k+1]-bg[1]),Math.abs(data[k+2]-bg[2]));
  }
  support+=peak;
 }
 return support;
}
// A previously held OCR fragment can be superseded only by the actual
// committed, exact complete source-cell occurrence containing that fragment.
// No text-only or cross-owner cancellation of unrelated graphic failures.
export function supersededReviewedUISourceFragment(fragment,cell,{lease,section}={}){
 const contains=(a,b)=>rect(a)&&rect(b)&&a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
 const direct=cell?.kind==='reviewed-ui-source-cell'&&cell.state==='ocr-image-text-replaced',adjacent=['reviewed-ui-adjacent-source-cell','reviewed-ui-inner-source-cell'].includes(cell?.kind)&&cell.state==='image-caption';
 const whole=fragment?.state==='image-caption-unplaced'&&fragment.sourceFragmentOnly===true&&
  (direct||adjacent)&&cell.previewOnly===true&&cell.saveVerified===false&&
  fragment.page===cell.page&&Number.isSafeInteger(fragment.sourceRowOrdinal)&&fragment.sourceRowOrdinal===cell.sourceRowOrdinal&&Number.isSafeInteger(cell.sourceOperatorIndex)&&
  near(fragment.anchor,cell.anchor)&&contains(cell.sourceBox,fragment.sourceBox);
 if(!whole)return false;
 if(direct&&fragment.blocker==='flat-draft-owner-held'&&fragment.source===cell.source&&fragment.translation===cell.translation)return true;
 // A nested legacy source fragment is not retired by substring equality.
 // It must still be uniquely present in the actual live source-fragment
 // lease for this exact complete approved owner and physical occurrence.
 if(!['flat-tight-target-held','flat-tight-host-held','flat-draft-owner-held','reviewed-ui-source-legibility-held'].includes(fragment.blocker)||!lease?.current?.()||!Number.isSafeInteger(fragment.fragmentIndex)||section?.lines?.[cell.sourceRowOrdinal]!==cell.source||section?.result?.[cell.sourceRowOrdinal]!==cell.translation)return false;
 const exact=lease.rows?.filter(r=>r.ordinal===cell.sourceRowOrdinal&&r.fragmentIndex===fragment.fragmentIndex&&r.source===fragment.source&&r.target===fragment.translation&&near(r.box,fragment.sourceBox)&&near(r.figure,fragment.anchor)&&r.preserveOriginal!==true);
 return exact?.length===1&&lease.current()===true;
}
// Resource names belong to the current display operator list, not the
// independently authenticated inventory list. The latter still controls the
// reviewed source token, while the displayed owner is independently matched.
export function currentReviewedUIDisplayOwners(list,OPS){
 try{return {placements:namedUprightRasterPlacements(list,OPS),rasters:rasterBounds(list,OPS)};}catch{return null;}
}
// A zero-alpha original paint occurrence has no visible owner. Its
// independently reviewed source role alone does not retire a foreign raster:
// the actual named display resource must carry exactly the same complete
// zero-alpha plane. Hidden RGB can legitimately be premultiplied by a
// transfer/bitmap decoder; transparent RGB is not visible paint.
export async function verifiedInvisibleUIDisplayRasters({owners,placements,rasters,readImage,createCanvas,current}={}){
 const result=new Set();
 if(!Array.isArray(owners)||!Array.isArray(placements)||!Array.isArray(rasters)||typeof readImage!=='function'||typeof current!=='function')return result;
 for(const o of owners){
  let scratch;
  try{
   if(!current()||!imageSize(o.width,o.height)||!/^[a-f0-9]{64}$/u.test(o.alphaPlaneSHA??''))continue;
   const candidates=placements.filter(p=>p.operatorIndex===o.operatorIndex&&p.width===o.width&&p.height===o.height&&near(p.anchor,o.anchor)),matching=rasters.filter(r=>near(r,o.anchor));
   if(candidates.length!==1||matching.length!==1||placements.filter(p=>near(p.anchor,o.anchor)).length!==1)continue;
   const image=await readImage(candidates[0]);if(!current()||image?.width!==o.width||image?.height!==o.height||String(image.ref)!==o.ref)continue;
   const n=o.width*o.height;let data=image.data;
   if(data?.length!==n*4&&image.bitmap){
    const bm=image.bitmap;if((bm.displayWidth??bm.width)!==o.width||(bm.displayHeight??bm.height)!==o.height)continue;
    scratch=createCanvas(o.width,o.height);const ctx=scratch.getContext('2d',{willReadFrequently:true});ctx.drawImage(bm,0,0);data=ctx.getImageData(0,0,o.width,o.height).data;
   }
   // No RGB-only decoding or uncertain alpha assumption.
   if(!(data instanceof Uint8Array||data instanceof Uint8ClampedArray)||data.length!==n*4)continue;
   const alpha=new Uint8Array(n);let invisible=true;
   for(let i=0;i<n;i++){alpha[i]=data[i*4+3];if(alpha[i]!==0){invisible=false;break;}}
   if(!invisible||await hash(alpha)!==o.alphaPlaneSHA||!current())continue;
   result.add(matching[0]);
  }catch{/* Keep an unproved occurrence foreign. */}finally{if(scratch)scratch.width=scratch.height=0;}
 }
 return result;
}
// Independently reviewed nonessential original UI pane, never generic
// photo backing. The exact bound owner and complete current source/target
// cell roster must agree before any geometry is considered.
function currentReviewedBlankPanels(proof,owner){
 if(reviewedPanels.schema!=='reviewed-unused-ui-dialog-panel-source-v1'||reviewedPanels.sourceOnly!==true||reviewedPanels.paintAuthority!==false||reviewedPanels.saveAuthority!==false||proof?.current?.()!==true||proof.cameraControlAdjacent===true||!proof.owners?.includes(owner))return [];
 return reviewedPanels.panels.filter(pin=>pin.edition===proof.edition&&pin.page===proof.page&&pin.operatorIndex===owner.operatorIndex&&pin.ownerRGBA===owner.rgbaSHA&&near(pin.ownerAnchor,owner.anchor)&&pin.ownerWidth===owner.width&&pin.ownerHeight===owner.height&&pin.role==='reviewed-unused-dialog-pane'&&inBox(pin.assetBox,owner.width,owner.height)&&!owner.cells.some(c=>overlap(c.assetBox,pin.assetBox))&&pin.readings.every(r=>owner.cells.filter(c=>c.ordinal===r.ordinal&&sourceHash(c.source)===r.sourceSHA&&sourceHash(c.target)===r.targetSHA).length===1));
}
// A source-reviewed adjacent reading group is layout preference only;
// it never changes an authored graphic, direct legend paint, or Save authority.
export function reviewedUIAdjacentLegendGroup({proof,owner,cell}={}){
 if(proof?.current?.()!==true||proof.cameraControlAdjacent===true||!proof.owners?.includes(owner)||!owner?.cells?.includes(cell)||reviewedPanels.sourceOnly!==true||reviewedPanels.paintAuthority!==false||reviewedPanels.saveAuthority!==false)return null;
 const hits=(reviewedPanels.adjacentGroups??[]).filter(pin=>pin.role==='reviewed-original-adjacent-legend'&&pin.edition===proof.edition&&pin.page===proof.page&&pin.operatorIndex===owner.operatorIndex&&pin.ownerRGBA===owner.rgbaSHA&&near(pin.ownerAnchor,owner.anchor)&&pin.readings.some(r=>r.ordinal===cell.ordinal)&&new Set(pin.readings.map(r=>r.ordinal)).size===pin.readings.length&&pin.readings.every(r=>owner.cells.filter(c=>c.ordinal===r.ordinal&&sourceHash(c.source)===r.sourceSHA&&sourceHash(c.target)===r.targetSHA).length===1));
 return hits.length===1?JSON.stringify(hits[0].readings.map(r=>r.ordinal)):null;
}
// Only a fully visible, independently reviewed source control may use a
// short target-only note. Keep its original source pixels and source-facing
// corridor unambiguous; no wider class of source text acquires authority.
export function reviewedUIAdjacentTargetOnly({proof,owner,cell,box}={}){
 if(proof?.current?.()!==true||proof.cameraControlAdjacent===true||!proof.owners?.includes(owner)||!owner?.cells?.includes(cell)||reviewedPanels.sourceOnly!==true||reviewedPanels.paintAuthority!==false||reviewedPanels.saveAuthority!==false)return false;
 const pins=(reviewedPanels.targetOnlyNotes??[]).filter(pin=>pin.role==='reviewed-original-visible-source-control-target-only-adjacent'&&pin.edition===proof.edition&&pin.page===proof.page&&pin.operatorIndex===owner.operatorIndex&&pin.ownerRGBA===owner.rgbaSHA&&near(pin.ownerAnchor,owner.anchor)&&pin.ordinal===cell.ordinal&&pin.assetCropSHA===cell.assetCropSHA&&pin.sourceSHA===sourceHash(cell.source)&&pin.targetSHA===sourceHash(cell.target));
 if(pins.length!==1||!inBox(cell.assetBox,owner.width,owner.height))return false;
 const [l,t,r,b]=cell.assetBox,dist=[t,owner.height-b,l,owner.width-r],nearSide=Math.min(...dist),corridors=[[l,0,r,t],[l,b,r,owner.height],[0,t,l,b],[r,t,owner.width,b]],safe=dist.map((d,i)=>d===nearSide&&!owner.cells.some(other=>other!==cell&&rect(corridors[i])&&overlap(corridors[i],other.assetBox)));
 if(!safe.some(Boolean))return false;
 if(box===undefined)return true;
 const source=reviewedUISourceCellRect(owner,cell),a=owner.anchor;
 if(!rect(box)||!source)return false;
 const x=Math.max(source[0],box[0])<Math.min(source[2],box[2]),y=Math.max(source[1],box[1])<Math.min(source[3],box[3]);
 return safe[0]&&x&&box[1]>=a[3]||safe[1]&&x&&box[3]<=a[1]||safe[2]&&y&&box[2]<=a[0]||safe[3]&&y&&box[0]>=a[2];
}
// Exact authored menu/parameter labels have a verified replaceable text
// cell. Natural target line wrapping is a layout choice only. The retained
// source owner/crop, actual host, background and protected ink are still
// authenticated by the ordinary source-cell compositor before this runs.
export function reviewedUINaturalTargetRole({proof,owner,cell}={}){
 if(proof?.current?.()!==true||proof.cameraControlAdjacent===true||!proof.owners?.includes(owner)||!owner?.cells?.includes(cell)||reviewedPanels.sourceOnly!==true||reviewedPanels.paintAuthority!==false||reviewedPanels.saveAuthority!==false)return null;
 const hits=(reviewedPanels.naturalTargetCells??[]).filter(pin=>['reviewed-authored-ui-menu-button-label','reviewed-authored-ui-parameter-label','reviewed-authored-ui-selected-control','reviewed-authored-ui-parameter-table-row','reviewed-authored-ui-expanded-parameter-table-row'].includes(pin.role)&&pin.edition===proof.edition&&pin.page===proof.page&&pin.operatorIndex===owner.operatorIndex&&pin.ownerRGBA===owner.rgbaSHA&&near(pin.ownerAnchor,owner.anchor)&&pin.ordinal===cell.ordinal&&pin.assetCropSHA===cell.assetCropSHA&&pin.sourceSHA===sourceHash(cell.source)&&pin.targetSHA===sourceHash(cell.target));
 return hits.length===1&&inBox(cell.assetBox,owner.width,owner.height)?hits[0].role:null;
}
// Expand only a reviewed text-only parameter row within its exact authored
// label track. Both neighboring original cells establish the available band;
// no fixed font/line threshold or guessed whitespace extends it.
export function prepareReviewedExpandedUITableRow({proof,owner,cell,viewport,before,host,protectedRects=[],sourceStamp,createCanvas,current,font}={}){
 try{
  const live=()=>current?.()===true&&proof?.current?.()===true;
  if(!live()||reviewedUINaturalTargetRole({proof,owner,cell})!=='reviewed-authored-ui-expanded-parameter-table-row'||!host?.canvas||!before||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||!protectedRects.every(rect))return null;
  const q=currentReviewedUICellBox(owner,cell,viewport),ownerBox=currentReviewedUICellBox(owner,{assetBox:[0,0,owner.width,owner.height]},viewport),[al,,ar]=cell.assetBox;
  if(!q||!ownerBox)return null;
  const track=owner.cells.filter(x=>x.assetBox[0]===al&&x.assetBox[2]===ar).map(x=>({cell:x,q:currentReviewedUICellBox(owner,x,viewport)}));
  if(track.some(x=>!rect(x.q)))return null;
  track.sort((a,b)=>(a.q[1]+a.q[3])-(b.q[1]+b.q[3]));const i=track.findIndex(x=>x.cell===cell);
  if(i<=0||i>=track.length-1)return null;
  const centers=track.map(x=>(x.q[1]+x.q[3])/2);if(centers.some((y,j)=>j&&y<=centers[j-1]))return null;
  const row=Object.freeze([q[0],Math.max(ownerBox[1],Math.round((centers[i-1]+centers[i])/2)),q[2],Math.min(ownerBox[3],Math.round((centers[i]+centers[i+1])/2))]);
  if(!inBox(row,before.width,before.height)||row[1]>q[1]||row[3]<q[3]||row[1]===q[1]&&row[3]===q[3]||protectedRects.some(x=>overlap(row,x))||owner.cells.some(x=>x!==cell&&overlap(row,currentReviewedUICellBox(owner,x,viewport)??ownerBox)))return null;
  const original=before.getContext('2d',{willReadFrequently:true}),[x,y,r,b]=row,w=r-x,h=b-y,source=original.getImageData(x,y,w,h),prior=host.getImageData(x,y,w,h);
  if(!eq(source.data,prior.data)||!eq(original.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data,sourceStamp))return null;
  const backing=reviewedUISourceCellBackdrop(source.data,w,h);if(!backing||!backing.color)return null;
  // The reviewed decoded source cell's actual fractional projection may
  // intersect its last display row even when the rounded nominal cell ends
  // earlier. Those cells are source-owned, not newly authorized backing.
  // Outside the exact outward source projection all added pixels must be
  // unchanged flat backing; no fixed extra margin or foreign ink waiver.
  const [ox,oy,or,ob]=ownerBox,[ax,ay,ar2,ab]=cell.assetBox,dx=(or-ox)/owner.width,dy=(ob-oy)/owner.height;
  const projected=[Math.floor(ox+ax*dx),Math.floor(oy+ay*dy),Math.ceil(ox+ar2*dx),Math.ceil(oy+ab*dy)];
  if(!inBox(projected,before.width,before.height)||owner.cells.some(c=>c!==cell&&overlap(projected,currentReviewedUICellBox(owner,c,viewport)??ownerBox)))return null;
  for(let yy=y;yy<b;yy++)for(let xx=x;xx<r;xx++)if(xx<projected[0]||xx>=projected[2]||yy<projected[1]||yy>=projected[3]){
   const k=((yy-y)*w+xx-x)*4;if(!eq(source.data.subarray(k,k+4),backing.color))return null;
  }
  const fitted=fitNaturalReviewedUITarget({target:cell.target,prior:prior.data,backdrop:backing,width:w,height:h,createCanvas,font});
  if(!fitted?.complete||!live())return null;
  const originalStamp=source.data.slice(),hostStamp=prior.data.slice(),targetStamp=fitted.pixels.slice(),out=host.createImageData(w,h);out.data.set(targetStamp);
  let committed=false,valid=true;
  const guard=()=>{try{return valid=valid&&live()&&eq(original.getImageData(x,y,w,h).data,originalStamp)&&eq(host.getImageData(x,y,w,h).data,committed?targetStamp:hostStamp);}catch{return valid=false;}};
  const commit=()=>{if(committed||!guard())return false;host.putImageData(out,x,y);committed=true;if(!guard()){host.putImageData(prior,x,y);return false;}return true;};
  return guard()?Object.freeze({box:row,current:guard,commit,lines:fitted.lines,size:fitted.size,previewOnly:true,saveAuthority:false}):null;
 }catch{return null;}
}
function naturalLabelTokens(text){
 // Keep exact ASCII model/unit/abbreviation runs intact. The natural CJK
 // word boundaries are preferred; if a whole CJK word cannot fit, its real
 // code points remain candidate wrap boundaries without altering text.
 try{
  if(typeof Intl?.Segmenter==='function')return [...new Intl.Segmenter('zh-Hant',{granularity:'word'}).segment(text)].map(x=>x.segment);
 }catch{}
 return text.match(/[\p{Script=Han}]|[^\p{Script=Han}\s]+|\s+/gu)??[];
}
export function fitNaturalReviewedUITarget({target,prior,backdrop,width:w,height:h,createCanvas,font='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif'}={}){
 if(typeof target!=='string'||!target.trim()||!imageSize(w,h)||prior?.length!==w*h*4||!backdrop||typeof createCanvas!=='function')return null;
 const top=backdrop.protectedTop??0;if(top<0||top>=h)return null;
 let canvas;
 try{
  canvas=createCanvas(w,h);const g=canvas.getContext('2d',{willReadFrequently:true}),paragraphs=target.split('\n'),maxHeight=h-top;
  const horizontal=line=>{const m=g.measureText(line.trim()),left=m.actualBoundingBoxLeft,right=m.actualBoundingBoxRight,ascent=m.actualBoundingBoxAscent,descent=m.actualBoundingBoxDescent,anchor=backdrop.sourceAlignment==='left'?Math.max(1,backdrop.sourceInkLeft)+left:w/2;
   return [left,right,ascent,descent,anchor].every(Number.isFinite)&&m.width>0&&ascent+descent>0&&anchor-left>0&&anchor+right<w?{m,anchor}:null;};
  const wrap=paragraph=>{
   const text=paragraph.trim();if(!text)return null;
   if(horizontal(paragraph))return [paragraph];
   const concepts=paragraph.match(/[^／/]+(?:[／/]|$)/gu);
   if(concepts?.length>1&&concepts.join('')===paragraph)return concepts.every(x=>horizontal(x))?concepts:null;
   const tokens=naturalLabelTokens(paragraph);
   // Parenthesized engineering literals remain intact. Join the Segmenter
   // output into ASCII runs around parentheses/units before measuring.
   const units=[];for(const v of tokens){if(units.length&&/^[\x20-\x7E]+$/u.test(v)&&/^[\x20-\x7E]+$/u.test(units.at(-1)))units[units.length-1]+=v;else units.push(v);}
   let line='',lines=[];
   for(const token of units){if(horizontal(line+token)||!(line+token).trim()){line+=token;continue;}
    if(line.trim()){lines.push(line);line='';}
    if(horizontal(token)||!token.trim()){line=token;continue;}
    if(!/^[\p{Script=Han}]+$/u.test(token))return null;
    for(const v of token){if(horizontal(line+v)){line+=v;continue;}if(line.trim())lines.push(line);if(!horizontal(v))return null;line=v;}
   }
   if(line.trim())lines.push(line);return lines.length&&lines.join('')===paragraph?lines:null;
  };
  // Measure the largest visible complete target candidate, with no source
  // line-count, fixed font, or summed source-ink per-target-line requirement.
  for(const size of geometryFitSizes(maxHeight,{preferred:Number.MIN_VALUE,coordinateExtent:Math.max(w,h)})){
   g.font=(backdrop.sourceWeight==='bold'?'bold ':'')+size+'px '+font;g.textAlign=backdrop.sourceAlignment==='left'?'left':'center';g.textBaseline='alphabetic';g.fillStyle=backdrop.inkColor?'rgb('+backdrop.inkColor.join(',')+')':'#141414';
   const parts=paragraphs.map(wrap);if(parts.some(a=>!a))continue;
   const lines=parts.flat(),band=maxHeight/lines.length,metrics=lines.map(horizontal);
   if(metrics.some(x=>!x||x.m.actualBoundingBoxAscent+x.m.actualBoundingBoxDescent>=band))continue;
   g.clearRect(0,0,w,h);for(const [i,line]of lines.entries()){const {m,anchor}=metrics[i];g.fillText(line.trim(),anchor,top+band*(i+.5)+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);}
   const mask=g.getImageData(0,0,w,h).data,visible=Array(lines.length).fill(false);let clipped=false;
   for(let k=3;k<mask.length;k+=4)if(mask[k]){const x=(k-3)/4%w,y=Math.floor((k-3)/4/w);visible[Math.min(lines.length-1,Math.max(0,Math.floor((y-top)/band)))]=true;if(x===0||x===w-1||y<top||y===0||y===h-1)clipped=true;}
   if(!visible.some(Boolean))break;
   if(clipped||!visible.every(Boolean))continue;
   const pixels=composeReviewedUICell(prior,mask,backdrop);if(!pixels)continue;
   // The exact full target spelling is retained; only whitespace at a
   // visual line boundary may move to the next row.
   if(lines.join('')!==paragraphs.join(''))continue;
   return Object.freeze({pixels,lines:Object.freeze(lines.slice()),size,complete:true});
  }
  return null;
 }catch{return null;}finally{if(canvas)canvas.width=canvas.height=0;}
}
// Current authored parameter rows require readable adjacent target labels
// rather than compressed re-rasterized CJK inside a tiny original row.
// Measure the actual source-facing paper beside this exact UI owner. The
// original row intervals define independent placement bands, so all values,
// source controls, and the row-to-meaning association remain visible.
export function prepareReviewedSourceFacingUITableRows({proof,owner,members,viewport,before,host,protectedRects=[],createCanvas,current}={}){
 const out=[];let scratch;
 try{
  const live=()=>current?.()===true&&proof?.current?.()===true;
  if(!live()||!Array.isArray(members)||!members.length||!proof.owners?.includes(owner)||!host?.canvas||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||!protectedRects.every(rect))return out;
  const original=before.getContext('2d',{willReadFrequently:true}),W=before.width,H=before.height,ownerPixels=currentReviewedUICellBox(owner,{assetBox:[0,0,owner.width,owner.height]},viewport);
  if(!ownerPixels||!inBox(ownerPixels,W,H))return out;
  const rows=members.slice().sort((a,b)=>a.sourcePixels[1]-b.sourcePixels[1]);
  if(rows.some(a=>a.owner!==owner||reviewedUINaturalTargetRole({proof,owner,cell:a.cell})!=='reviewed-authored-ui-parameter-table-row'||!reviewedUIAdjacentTargetOnly({proof,owner,cell:a.cell})||!eq(currentReviewedUICellBox(owner,a.cell,viewport),a.sourcePixels)))return out;
  const sideOf=({cell})=>{const [l,t,r,b]=cell.assetBox,d=[t,owner.height-b,l,owner.width-r],m=Math.min(...d);return d[3]===m?'right':d[2]===m?'left':null;};
  const side=sideOf(rows[0]);if(!side||rows.some(a=>sideOf(a)!==side))return out;
  const centers=rows.map(a=>(a.sourcePixels[1]+a.sourcePixels[3])/2);if(centers.some((y,i)=>i&&y<=centers[i-1]))return out;
  const gFont='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';scratch=createCanvas(1,1);const measure=scratch.getContext('2d');
  const occupied=protectedRects.slice(),paper=(a,b,color)=>a.length===b.length&&a.length>0&&eq(a,b)&&a.every((v,i)=>v===color[i%4]);
  for(const [i,a]of rows.entries()){
   if(!live())return [];
   const [sx,sy,sr,sb]=a.sourcePixels,source=original.getImageData(sx,sy,sr-sx,sb-sy),sourceCurrent=()=>live()&&eq(source.data,a.sourceStamp)&&eq(original.getImageData(sx,sy,sr-sx,sb-sy).data,a.sourceStamp)&&eq(host.getImageData(sx,sy,sr-sx,sb-sy).data,a.sourceStamp);
   if(!sourceCurrent())continue;
   // The row's actual authored table track, not the subset of currently
   // translated notes, determines its neighboring row intervals. Exact
   // same horizontal source cell edges exclude other menu/table columns.
   const [al,,ar]=a.cell.assetBox;
   const track=owner.cells.filter(c=>c.assetBox[0]===al&&c.assetBox[2]===ar&&sideOf({cell:c})===side).map(c=>currentReviewedUICellBox(owner,c,viewport)).filter(q=>q&&rect(q)).map(q=>(q[1]+q[3])/2).sort((x,y)=>x-y);
   const ownCenter=centers[i],exactTrack=track.length>1&&new Set(track).size===track.length&&track.includes(ownCenter),rowCenters=exactTrack?track:centers,rowIndex=exactTrack?track.indexOf(ownCenter):i;
   const previous=rowCenters[rowIndex-1],following=rowCenters[rowIndex+1];
   const y=Math.max(ownerPixels[1],previous!==undefined?Math.round((previous+ownCenter)/2):Math.floor(ownCenter-(following!==undefined?(following-ownCenter)/2:(sb-sy)/2)));
   const bottom=Math.min(ownerPixels[3],following!==undefined?Math.round((ownCenter+following)/2):Math.ceil(ownCenter+(previous!==undefined?(ownCenter-previous)/2:(sb-sy)/2)));
   const h=bottom-y;if(h<=0||y>=sb||bottom<=sy)continue;
   const edge=side==='right'?ownerPixels[2]:ownerPixels[0],edgePixel=side==='right'?edge:edge-1;
   if(edgePixel<0||edgePixel>=W)continue;
   const color=original.getImageData(edgePixel,y,1,1).data;if(color[3]!==255)continue;
   // Every candidate column belongs to the same actual blank paper in
   // both mounted planes and must stay outside all protected owners.
   let available=0;
   for(let xx=edgePixel;xx>=0&&xx<W;xx+=side==='right'?1:-1){
    const q=[xx,y,xx+1,bottom];if(occupied.some(z=>overlap(q,z))||!paper(original.getImageData(xx,y,1,h).data,host.getImageData(xx,y,1,h).data,color))break;available++;
   }
   if(!available)continue;
   for(const size of geometryFitSizes(h,{preferred:Number.MIN_VALUE,coordinateExtent:Math.max(W,H)})){
    measure.font=size+'px '+gFont;const m=measure.measureText(a.cell.target),ascent=m.actualBoundingBoxAscent,descent=m.actualBoundingBoxDescent,left=m.actualBoundingBoxLeft,right=m.actualBoundingBoxRight;
    if(![ascent,descent,left,right,m.width].every(Number.isFinite)||m.width<=0||ascent+descent<=0)break;
    const w=Math.ceil(left+right)+2;if(w<=0||w>available||ascent+descent>=h)continue;
    const x=side==='right'?edge:edge-w,q=[x,y,x+w,bottom];if(!inBox(q,W,H)||occupied.some(z=>overlap(q,z)))continue;
    const base=host.getImageData(x,y,w,h),originalStamp=original.getImageData(x,y,w,h).data.slice();
    if(!paper(originalStamp,base.data,color))continue;
    const tile=createCanvas(w,h);
    try{
     const g=tile.getContext('2d',{willReadFrequently:true});g.font=size+'px '+gFont;g.fillStyle='#1c3746';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(a.cell.target,1+left,h/2+(ascent-descent)/2);
     const mask=g.getImageData(0,0,w,h).data;let visible=false,clipped=false;for(let j=3;j<mask.length;j+=4)if(mask[j]){visible=true;const xx=(j-3)/4%w,yy=Math.floor((j-3)/4/w);if(xx===0||xx===w-1||yy===0||yy===h-1)clipped=true;}
     if(!visible)break;if(clipped)continue;
     g.clearRect(0,0,w,h);g.putImageData(base,0,0);g.font=size+'px '+gFont;g.fillStyle='#1c3746';g.textAlign='left';g.textBaseline='alphabetic';g.fillText(a.cell.target,1+left,h/2+(ascent-descent)/2);
     const target=g.getImageData(0,0,w,h),hostStamp=base.data.slice(),targetStamp=target.data.slice();let committed=false,valid=true;
     const guard=()=>{try{return valid=valid&&sourceCurrent()&&eq(original.getImageData(x,y,w,h).data,originalStamp)&&eq(host.getImageData(x,y,w,h).data,committed?targetStamp:hostStamp);}catch{return valid=false;}};
     const commit=()=>{if(!guard())return false;if(committed)return true;host.putImageData(target,x,y);committed=true;if(!guard()){host.putImageData(base,x,y);return false;}return true;};
     if(guard()&&!eq(hostStamp,targetStamp)){out.push(Object.freeze({member:a,box:Object.freeze(q),fontSize:size,current:guard,commit}));occupied.push(q);break;}
    }finally{tile.width=tile.height=0;}
   }
  }
  return live()?Object.freeze(out):[];
 }catch{return [];}finally{if(scratch)scratch.width=scratch.height=0;}
}
// Exact related source codes make a short target-only note self-identifying
// without repeating the English label. Require the same unique authored code
// in both approved source and target and a live, reviewed inner panel pin.
// Original source control pixels are still checked by the transaction.
export function reviewedUIInnerPanelSourceCodeText({proof,owner,cell,pin}={}){
 try{
  if(!currentReviewedBlankPanels(proof,owner).includes(pin)||!owner.cells.includes(cell))return null;
  const rows=pin.readings.filter(r=>r.ordinal===cell.ordinal&&r.noteRole==='reviewed-source-code-linked-target-only'&&r.sourceSHA===sourceHash(cell.source)&&r.targetSHA===sourceHash(cell.target));
  if(rows.length!==1)return null;const code=rows[0].sourceLiteral;
  if(typeof code!=='string'||!(/^[A-Za-z][A-Za-z0-9]*$/u.test(code)))return null;
  const token='('+code+')',matches=owner.cells.filter(c=>c.source.includes(token)&&c.target.includes(token));
  return matches.length===1&&matches[0]===cell&&cell.source.split(token).length===2&&cell.target.split(token).length===2?cell.target:null;
 }catch{return null;}
}
export function reviewedUIInnerPanelContains({proof,owner,cell,box}={}){
 if(!rect(box)||!owner?.cells?.includes(cell))return false;
 const hits=currentReviewedBlankPanels(proof,owner).filter(pin=>pin.readings.some(r=>r.ordinal===cell.ordinal)&&(()=>{const p=reviewedUISourceCellRect(owner,{assetBox:pin.assetBox});return p&&box[0]>=p[0]&&box[1]>=p[1]&&box[2]<=p[2]&&box[3]<=p[3];})());
 return hits.length===1;
}
// Exact decoded source panel and actual projected original/host pixels
// must all be opaque flat backing. A single different/occupied pixel or
// overlap with a required source footprint prevents local panel painting.
export function verifiedReviewedUIBlankPanelPixels({raw,rawWidth,assetBox,source,host,expectedRGBA}={}){
 if(!raw||!Number.isSafeInteger(rawWidth)||rawWidth<=0||raw.length%(rawWidth*4)||!inBox(assetBox,rawWidth,raw.length/(rawWidth*4))||!source?.length||source.length!==host?.length||!eq(source,host)||source.length%4)return false;
 const crop=cropRGBA(raw,rawWidth,assetBox),rgba=crop.subarray(0,4);
 return rgba[3]===255&&(!expectedRGBA||eq(rgba,expectedRGBA))&&crop.every((v,i)=>v===rgba[i%4])&&source.every((v,i)=>v===rgba[i%4]);
}
export function currentReviewedUITinyFragment({proof,fragment,lease}={}){
 if(proof?.current?.()!==true||lease?.current?.()!==true||!fragment||!lease.rows?.includes(fragment)||lease.rows.filter(r=>r.ordinal===fragment.ordinal).length!==1)return false;
 const pins=reviewedPanels.tinyFragments.filter(r=>r.edition===proof.edition&&r.page===proof.page&&r.ordinal===fragment.ordinal&&r.fragmentIndex===fragment.fragmentIndex&&sourceHash(fragment.source)===r.fragmentSourceSHA&&sourceHash(fragment.target)===r.fragmentTargetSHA&&near(fragment.box,r.fragmentSourceBox));
 if(pins.length!==1)return false;const pin=pins[0],hits=proof.owners.flatMap(owner=>owner.operatorIndex===pin.operatorIndex&&owner.rgbaSHA===pin.ownerRGBA&&near(fragment.figure,owner.anchor)?owner.cells.filter(cell=>cell.ordinal===fragment.ordinal&&sourceHash(cell.source)===pin.wholeSourceSHA&&sourceHash(cell.target)===pin.wholeTargetSHA).map(cell=>({owner,cell})):[]);
 if(hits.length!==1)return false;const {owner,cell}=hits[0],q=reviewedUISourceCellRect(owner,cell);return !!q&&fragment.box[0]>=q[0]&&fragment.box[1]>=q[1]&&fragment.box[2]<=q[2]&&fragment.box[3]<=q[3]&&currentReviewedBlankPanels(proof,owner).some(p=>p.readings.some(r=>r.ordinal===cell.ordinal));
}
export function reviewedUITinyFragmentInkCollapsed({origin,planned,host,width,height}={}){
 if(origin?.length!==width*height*4||origin.length!==planned?.length||host?.mask?.length!==width*height)return false;
 const cleaned=new Uint8ClampedArray(origin),bg=host.background;
 for(let i=0;i<host.mask.length;i++)if(host.mask[i]){const k=i*4,back=host.mode==='varied'?host.replacement?.subarray(k,k+4):bg;if(!back||back.length<3)return false;cleaned[k]=back[0];cleaned[k+1]=back[1];cleaned[k+2]=back[2];}
 const backdrop={mask:new Uint8Array(width*height).fill(1),pixelColors:cleaned};
 const source=reviewedUIInkSupport(origin,width,height,backdrop),target=reviewedUIInkSupport(planned,width,height,backdrop);
 return source>0&&target<source;
}
// Source role controls the preferred compact cluster; the page planner
// may also use the earlier exact authored row or individual source owner
// when the coherent tile cannot fit. These are competing placements of
// the SAME readings, not additional notes or different source authority.
export function reviewedUIAdjacentStrategies(adjacent,project,clamp){
 const bands=[],legacyBands=new Map(),preferred=adjacent.filter(a=>a.targetOnlyPreferred===true),ordinary=adjacent.filter(a=>a.targetOnlyPreferred!==true);
 for(const a of ordinary){
  const b=a.cell.assetBox,key=JSON.stringify([a.owner.operatorIndex,b[1],b[3]]),legacy=legacyBands.get(key)??[];legacy.push(a);legacyBands.set(key,legacy);
  const matches=bands.filter(g=>g[0].owner===a.owner&&(a.legendGroup?g[0].legendGroup===a.legendGroup:!g[0].legendGroup&&g.some(v=>{const q=v.cell.assetBox;return a.camera?q[1]===b[1]&&q[3]===b[3]:Math.max(q[1],b[1])<Math.min(q[3],b[3]);})));
  if(!matches.length)bands.push([a]);else{matches[0].push(a);for(const g of matches.slice(1)){matches[0].push(...g);bands.splice(bands.indexOf(g),1);}}
 }
 const make=(members,id,{compact=false,relaxedAttachment=false}={})=>{
  members=members.slice().sort((a,b)=>id.startsWith('compact')&&a.legendGroup?a.cell.assetBox[1]-b.cell.assetBox[1]:a.cell.assetBox[0]-b.cell.assetBox[0]);
  const figure=members.map(a=>a.sourcePixels).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);
  return {id,members,figure,ownerBounds:clamp(project(members[0].owner.anchor)),compact,relaxedAttachment,memberKeys:members.map(a=>a.owner.operatorIndex+':'+a.cell.ordinal),lines:members.map(({cell})=>cell.source+' ＝ '+cell.target)};
 };
 const compact=bands.map((members,i)=>make(members,'compact-'+i,{compact:!members[0].camera})).sort((a,b)=>Number(!!b.members[0].legendGroup)-Number(!!a.members[0].legendGroup)||b.members.length-a.members.length);
 const legacy=[...legacyBands.values()].map((members,i)=>make(members,'authored-band-'+i));
 const single=ordinary.map((a,i)=>make([a],'individual-'+i,{compact:!a.camera,relaxedAttachment:true}));
 const targetOnly=adjacent.flatMap((a,i)=>a.targetOnly?[{...make([a],'target-only-'+i,{compact:true}),lines:[a.cell.target],targetOnly:true,sourceFacingOnly:true}]:[]);
 // Existing camera source group/geometry remains unchanged.
 if(adjacent.every(a=>a.camera))return {groups:legacy,strategies:[legacy.map(g=>g.id)]};
 const preferredGroups=targetOnly.filter(g=>preferred.includes(g.members[0]));
 const ids=a=>[...preferredGroups,...a].map(g=>g.id);
 const focus=new Set(compact.filter(g=>g.members[0].legendGroup));
 for(const owner of new Set(adjacent.map(a=>a.owner))){
  const mine=compact.filter(g=>g.members[0].owner===owner),top=mine.filter(g=>g.members.length>1&&!g.members[0].legendGroup).sort((a,b)=>a.figure[1]-b.figure[1])[0],long=mine.filter(g=>g.members.length===1).sort((a,b)=>b.lines[0].length-a.lines[0].length)[0];
  const toolbar=top&&mine.filter(g=>!g.members[0].legendGroup&&g.figure[1]>top.figure[1]&&g.members.length>top.members.length).sort((a,b)=>a.figure[1]-b.figure[1])[0];
  if(long)focus.add(long);if(toolbar)focus.add(toolbar);else if(top)focus.add(top);
 }
 const essential=[...focus],rest=compact.filter(g=>!focus.has(g));
 return {groups:[...compact,...legacy,...single,...targetOnly],strategies:[ids([...essential,...legacy,...single]),ids([...essential,...rest,...legacy,...single]),ids([...legacy,...single]),ids(single)]};
}
export async function prepareOrdinaryReviewedUIVisual({doc,page,reading,placements,rasters,readImage,viewport,before,host,protectedPixels=[],createCanvas,current,onHold,onStage}={}){
 const result=[],adjacent=[],panels=[],observed=new Set(),stage=reason=>{if(!observed.has(reason)){observed.add(reason);try{onStage?.('reviewed-ui-'+reason);}catch{}}},held=(cell,reason)=>{stage(reason);try{onHold?.(cell.ordinal,reason);}catch{}};
 try{
  const proof=readFreshReviewedUISourceCells(reading,{doc,page}),live=()=>current?.()===true&&proof?.current()===true;
  if(!proof){stage('proof-held');return null;}
  if(!live()){stage('current-held');return null;}
  if(!Array.isArray(placements)||!Array.isArray(rasters)||!rasters.every(rect)||!Array.isArray(protectedPixels)||!protectedPixels.every(rect)||typeof readImage!=='function'||typeof createCanvas!=='function'||!host?.canvas||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||viewport?.rotation!==0){stage('input-held');return null;}
  if(!scopedCjkGlyphCoverage(createCanvas)){stage('font-held');return null;}
  stage('entered');
  const W=before.width,H=before.height,original=before.getContext('2d',{willReadFrequently:true}),occupied=protectedPixels.slice(),font='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const project=q=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
  const invisible=await verifiedInvisibleUIDisplayRasters({owners:proof.invisibleOwners,placements,rasters,readImage,createCanvas,current:live});
  if(!live())return null;
  for(const owner of proof.owners){
   if(!live())return null;
   const candidates=placements.filter(p=>p.operatorIndex===owner.operatorIndex&&p.width===owner.width&&p.height===owner.height&&near(p.anchor,owner.anchor)),matching=rasters.filter(r=>near(r,owner.anchor));
   if(candidates.length!==1||matching.length!==1){stage('owner-geometry-held');continue;}
   const image=await readImage(candidates[0]);
   if(!image){stage('resource-unavailable');continue;}
   if(String(image.ref)!==owner.ref){stage('resource-ref-held');continue;}
   const asset=await verifyReviewedUISourceAsset(owner,image,createCanvas,stage);if(!asset){stage('resource-decode-held');continue;}if(!live()){stage('current-held');continue;}
   stage('owner-current');
   const foreign=rasters.filter(r=>r!==matching[0]&&!invisible.has(r)).map(project);
   const blankPins=currentReviewedBlankPanels(proof,owner);if(!blankPins.length&&reviewedPanels.panels.some(p=>p.edition===proof.edition&&p.page===proof.page&&p.operatorIndex===owner.operatorIndex))stage('inner-panel-role-held');
   for(const pin of blankPins){
    const q=currentReviewedUICellBox(owner,{assetBox:pin.assetBox},viewport);
    if(!q||!inBox(q,W,H)||foreign.some(r=>overlap(q,r))||occupied.some(r=>overlap(q,r))){stage('inner-panel-protected-held');continue;}
    const [x,y,r,b]=q,source=original.getImageData(x,y,r-x,b-y).data,prior=host.getImageData(x,y,r-x,b-y).data;
    if(!eq(source,prior)){stage('inner-panel-current-held');continue;}
    if(verifiedReviewedUIBlankPanelPixels({raw:asset,rawWidth:owner.width,assetBox:pin.assetBox,source,host:prior,expectedRGBA:pin.observedSourceDisplayRGBA})&&live()){panels.push({pin,owner,q,stamp:source.slice()});stage('inner-panel-source-current');}else stage('inner-panel-source-held');
   }
   const grouped=new Set(),claimed=new Set(),claimedLegend=new Map();
   if(reviewedLegends.schema==='reviewed-source-ui-legend-reflow-v1'&&reviewedLegends.sourceOnly===true&&reviewedLegends.paintAuthority===false&&reviewedLegends.saveAuthority===false){
    for(const pin of reviewedLegends.groups.filter(v=>v.edition===proof.edition&&v.page===page&&v.operatorIndex===owner.operatorIndex&&v.ownerRGBA===owner.rgbaSHA)){
     const projectAsset=assetBox=>currentReviewedUICellBox(owner,{assetBox},viewport),inside=(a,b)=>a&&b&&a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
     const regions=pin.regions.map(r=>projectAsset(r.assetBox)),members=pin.members.map(r=>({pin:r,cell:owner.cells.find(c=>c.ordinal===r.ordinal&&c.assetCropSHA===r.assetCropSHA)}));
     // This exact reviewed group exists because the original individual
     // boxes cannot provide readable target text. A failed group must
     // preserve its original swatches and use a source-checked nearby
     // translation, rather than the known tiny direct replacement.
     if(members.every(m=>m.cell)&&new Set(members.map(m=>m.cell.ordinal)).size===members.length)for(const m of members){claimed.add(m.cell.ordinal);claimedLegend.set(m.cell.ordinal,JSON.stringify(pin.members.map(v=>v.ordinal)));}
     if(regions.some(q=>!q||!inBox(q,W,H)||occupied.some(r=>overlap(q,r))||foreign.some(r=>overlap(q,r)))||members.some(m=>!m.cell||grouped.has(m.cell.ordinal))||new Set(members.map(m=>m.cell.ordinal)).size!==members.length||owner.cells.some(c=>!members.some(m=>m.cell===c)&&regions.some(q=>overlap(q,projectAsset(c.assetBox)??q)))){stage('legend-geometry-held');continue;}
     const isTitle=pin.kind==='title'||pin.kind==='value';
     if(members.some(({pin:r,cell})=>isTitle?(!inside(r.sourceClearBox,cell.assetBox)||!pin.regions.some(q=>inside(r.sourceClearBox,q.assetBox))||(!inside(cell.assetBox,r.sourceClearBox)&&!(r.bottomBoundary??r.topBoundary??currentBackingRole(proof.edition,page,owner,cell)?.topBoundary))):(!pin.regions.some(q=>inside(cell.assetBox,q.assetBox))||!pin.regions.some(q=>inside(r.swatchBox,q.assetBox))))){stage('legend-member-held');continue;}
     const verified=await Promise.all([...pin.regions.map(async r=>inBox(r.assetBox,owner.width,owner.height)&&await hash(cropRGBA(asset,owner.width,r.assetBox))===r.sha),...members.map(async({pin:r,cell})=>(isTitle||inBox(r.swatchBox,owner.width,owner.height)&&await hash(cropRGBA(asset,owner.width,r.swatchBox))===r.swatchSHA)&&await hash(cropRGBA(asset,owner.width,cell.assetBox))===cell.assetCropSHA)]);
     if(!live()||verified.some(v=>!v)){stage('legend-source-held');continue;}
     if(isTitle){
      const {cell,pin:r}=members[0],cb=cell.assetBox,cl=r.sourceClearBox;
      if(!eq(cb,cl)){
       const bottom=!!r.bottomBoundary,edge=r.bottomBoundary??r.topBoundary??currentBackingRole(proof.edition,page,owner,cell)?.topBoundary,eb=edge?.assetBox,source=projectAsset(cb),clear=projectAsset(cl);
       if(!eb||!source||!clear||!inBox(eb,owner.width,owner.height)||eb[0]!==cb[0]||eb[2]!==cb[2]||cl[0]!==cb[0]||cl[2]!==cb[2]||await hash(cropRGBA(asset,owner.width,eb))!==edge.sha||!live()){stage('legend-source-edge-held');continue;}
       const n=Math.ceil((bottom?cb[3]-eb[1]:eb[3]-cb[1])*(source[3]-source[1])/(cb[3]-cb[1]));
       const edgeBox=bottom?[source[0],source[3]-n,source[2],source[3]]:[source[0],source[1],source[2],source[1]+n];
       if(n<=0||regions.some(q=>overlap(q,edgeBox))||(bottom?(eb[1]!==cl[3]||eb[3]<cb[3]||cl[1]!==cb[1]||source[3]-clear[3]<n):(eb[1]>cb[1]||eb[3]!==cl[1]||cl[3]!==cb[3]||clear[1]-source[1]<n))){stage('legend-source-edge-held');continue;}
      }
     }
     const stamps=regions.map(([x,y,r,b])=>({box:[x,y,r,b],source:original.getImageData(x,y,r-x,b-y),host:host.getImageData(x,y,r-x,b-y)}));
     const bg=rgba(pin.backgroundRGB);
     if(!bg||stamps.some(t=>!eq(t.source.data,t.host.data))||!stamps.some(t=>t.source.data.some((v,i)=>i%4===0&&eq(t.source.data.subarray(i,i+4),bg)))){stage('legend-host-held');continue;}
     const measured=members.map(({pin:r,cell})=>{if(isTitle)return {ordinal:cell.ordinal,target:cell.target,phrases:r.targetPhrases};const q=projectAsset(r.swatchBox);return q&&{ordinal:cell.ordinal,target:cell.target,swatch:original.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1])};});
     if(measured.some(v=>!v)){stage('legend-member-held');continue;}
     const authoredInk=pin.inkRGB?rgba(pin.inkRGB):null;
     if(pin.inkRGB&&(!authoredInk||!members.every(({cell})=>{const raw=cropRGBA(asset,owner.width,cell.assetBox);return raw.some((v,i)=>i%4===0&&eq(raw.subarray(i,i+4),authoredInk));}))){stage('legend-ink-held');continue;}
     const plan=(isTitle?layoutReviewedUITitle:layoutReviewedUILegend)({regions,members:measured,createCanvas,font,backgroundRGB:pin.backgroundRGB,value:pin.kind==='value',align:pin.align,inkRGB:pin.inkRGB});
     if(!plan||!live()){stage('legend-fit-held');continue;}
     const [gx,gy,gr]=plan.bounds,gw=gr-gx;
     for(const t of stamps){const [x,y,r,b]=t.box,tgt=host.createImageData(r-x,b-y);tgt.data.set(cropRGBA(plan.image.data,gw,[x-gx,y-gy,r-gx,b-gy]));t.target=tgt;}
     let committed=false,valid=true;
     const guard=()=>{try{return valid=valid&&live()&&stamps.every(t=>{const [x,y,r,b]=t.box;return eq(original.getImageData(x,y,r-x,b-y).data,t.source.data)&&eq(host.getImageData(x,y,r-x,b-y).data,(committed?t.target:t.host).data);});}catch{return valid=false;}};
     const commit=()=>{if(!guard())return false;if(committed)return true;for(const t of stamps)host.putImageData(t.target,t.box[0],t.box[1]);committed=true;if(!guard()){for(const t of stamps)host.putImageData(t.host,t.box[0],t.box[1]);return false;}return true;};
     if(!guard()){stage('legend-current-held');continue;}
     for(const row of plan.rows){const cell=members.find(m=>m.cell.ordinal===row.ordinal).cell;grouped.add(cell.ordinal);result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:Object.freeze(row.box),protectedBoxes:Object.freeze(regions.map(q=>Object.freeze(q.slice()))),current:guard,commit,previewOnly:true,saveAuthority:false}));}
     occupied.push(...regions);stage('legend-prepared');
    }
   }
   for(const cell of owner.cells){
    if(grouped.has(cell.ordinal))continue;
    if(!live())return null;
    const q=currentReviewedUICellBox(owner,cell,viewport);
    if(!q||!inBox(q,W,H)){held(cell,"cell-geometry");continue;}
    const sourceProtected=occupied.some(r=>overlap(q,r));
    if(foreign.some(r=>overlap(q,r))){held(cell,"foreign-overlap");continue;}
    const cropped=cropRGBA(asset,owner.width,cell.assetBox);
    if(await hash(cropped)!==cell.assetCropSHA||cropped.some((v,i)=>i%4===3&&v!==255)||!live()){held(cell,"asset-crop");continue;}
    const [x,y,r,b]=q,w=r-x,h=b-y,a=original.getImageData(x,y,w,h),prior=host.getImageData(x,y,w,h);
    if(!eq(a.data,prior.data)){held(cell,"host-changed");continue;}
    // Photo-captured original controls retain their actual interface
    // English, including actionable button labels, and the textured
    // screenshot backing. Only adjacent bilingual paper ink is attempted,
    // after the same source asset/crop and current host checks.
    const naturalRole=reviewedUINaturalTargetRole({proof,owner,cell});
    const preserveAndRead=(sourceSupport=0)=>{
     const targetOnly=reviewedUIAdjacentTargetOnly({proof,owner,cell});
     if((reviewedPanels.targetOnlyNotes??[]).some(pin=>pin.edition===proof.edition&&pin.page===page&&pin.operatorIndex===owner.operatorIndex&&pin.ordinal===cell.ordinal))stage(targetOnly?'target-only-role-current':'target-only-role-held');
     adjacent.push({owner,cell,sourcePixels:q,sourceStamp:a.data.slice(),sourceSupport,targetOnly,targetOnlyPreferred:targetOnly&&naturalRole==='reviewed-authored-ui-selected-control',sourceFacingTable:targetOnly&&naturalRole==='reviewed-authored-ui-parameter-table-row',legendGroup:reviewedUIAdjacentLegendGroup({proof,owner,cell})??claimedLegend.get(cell.ordinal),camera:proof.cameraControlAdjacent===true});
    };
    if(naturalRole==='reviewed-authored-ui-expanded-parameter-table-row'){
     const plan=!sourceProtected&&!claimed.has(cell.ordinal)&&prepareReviewedExpandedUITableRow({proof,owner,cell,viewport,before,host,protectedRects:[...occupied,...foreign],sourceStamp:a.data,createCanvas,current:live,font});
     if(plan){result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:plan.box,current:plan.current,commit:plan.commit,previewOnly:true,saveAuthority:false}));occupied.push(plan.box);stage('expanded-table-row-current');continue;}
     preserveAndRead();stage('expanded-table-row-held');continue;
    }
    if(['reviewed-authored-ui-selected-control','reviewed-authored-ui-parameter-table-row'].includes(naturalRole)){preserveAndRead();continue;}
    if(proof.cameraControlAdjacent||claimed.has(cell.ordinal)||sourceProtected){preserveAndRead();continue;}
    const role=currentBackingRole(proof.edition,page,owner,cell);
    let protectedTop=0;
    if(role?.topBoundary){
     const edge=role.topBoundary,eb=edge.assetBox,cb=cell.assetBox;
     if(!inBox(eb,owner.width,owner.height)||eb[0]!==cb[0]||eb[2]!==cb[2]||eb[1]>cb[1]||eb[3]<=cb[1]||eb[3]>=cb[3]||await hash(cropRGBA(asset,owner.width,eb))!==edge.sha||!live()){held(cell,'asset-crop');continue;}
     // The exact reviewed source divider/interpolation footprint projects
     // into the cell's actual display geometry. Preserve the whole covered
     // display band; never treat its original pixels as glyph ink.
     protectedTop=Math.ceil((eb[3]-cb[1])*h/(cb[3]-cb[1]));
    }
    let sampled=null;
    if(role?.role==='sampled-row-source-text-only'){
     const rawStrips=[],displayStrips=[];
     for(const strip of role.backingStrips??[]){const sb=strip.assetBox,pb=currentReviewedUICellBox(owner,{assetBox:sb},viewport);
      if(!inBox(sb,owner.width,owner.height)||!pb||!inBox(pb,W,H)||sb[1]!==cell.assetBox[1]||sb[3]!==cell.assetBox[3]||pb[1]!==y||pb[3]!==b||overlap(sb,cell.assetBox)||foreign.some(v=>overlap(pb,v))||await hash(cropRGBA(asset,owner.width,sb))!==strip.sha||!live()){rawStrips.length=0;break;}
      rawStrips.push({data:cropRGBA(asset,owner.width,sb),width:sb[2]-sb[0],height:sb[3]-sb[1]});displayStrips.push(original.getImageData(pb[0],pb[1],pb[2]-pb[0],pb[3]-pb[1]));
     }
     sampled=sampledReviewedUIRowBackdrop({role,raw:cropped,display:a.data,width:w,height:h,rawStrips,displayStrips});
    }
    const backdrop=role?.role==='sampled-row-source-text-only'?sampled:role?reviewedOriginalUITextBackdrop({role,raw:cropped,rawWidth:cell.assetBox[2]-cell.assetBox[0],rawHeight:cell.assetBox[3]-cell.assetBox[1],display:a.data,width:w,height:h,protectedTop}):reviewedUISourceCellBackdrop(a.data,w,h);
    if(!backdrop){preserveAndRead();continue;}if(role)stage('reviewed-backing-current');
    const sourceSupport=reviewedUIInkSupport(a.data,w,h,backdrop);
    const canvas=createCanvas(w,h);let composed=null;
    try{
     const g=canvas.getContext('2d',{willReadFrequently:true}),lines=cell.target.split('\n'),top=backdrop.protectedTop??0,band=(h-top)/lines.length;
     // Keep the authored source weight where it is independently
     // reviewed. Search the measured geometry more finely before falling
     // back to the existing continuously decreasing representable sizes;
     // there is no minimum or maximum font acceptance gate.
     const preferred=backdrop.sourceWeight==='bold'||backdrop.fineFit?Number.MIN_VALUE:band;
     for(const size of geometryFitSizes(band,{preferred,coordinateExtent:Math.max(w,h)})){
      g.clearRect(0,0,w,h);g.font=(backdrop.sourceWeight==='bold'?'bold ':'')+size+'px '+font;g.textAlign=backdrop.sourceAlignment==='left'?'left':'center';g.textBaseline='alphabetic';g.fillStyle=backdrop.inkColor?'rgb('+backdrop.inkColor.join(',')+')':'#141414';
      const metrics=lines.map(line=>g.measureText(line));if(metrics.some(m=>!Number.isFinite(m.width)||m.width<=0||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0))break;
      const anchor=m=>backdrop.sourceAlignment==='left'?Math.max(1,backdrop.sourceInkLeft)+m.actualBoundingBoxLeft:w/2;
      if(metrics.some(m=>![m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||anchor(m)-m.actualBoundingBoxLeft<=0||anchor(m)+m.actualBoundingBoxRight>=w||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>=band))continue;
      for(const [i,line]of lines.entries()){const m=metrics[i];g.fillText(line,anchor(m),top+band*(i+.5)+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);}
      const mask=g.getImageData(0,0,w,h).data,visible=Array(lines.length).fill(false);let clipped=false;
      for(let k=3;k<mask.length;k+=4)if(mask[k]){const xx=(k-3)/4%w,yy=Math.floor((k-3)/4/w);visible[Math.min(lines.length-1,Math.max(0,Math.floor((yy-top)/band)))]=true;if(xx===0||xx===w-1||yy<top||yy===0||yy===h-1)clipped=true;}
      if(!visible.some(Boolean))break;
      if(clipped||!visible.every(Boolean))continue;
      composed=composeReviewedUICell(prior.data,mask,backdrop);if(composed)break;
     }
    }finally{canvas.width=canvas.height=0;}
    if(!live()){held(cell,"current-held");continue;}
    const lineCount=cell.target.split('\n').length,inkTop=backdrop.protectedTop??0;
    const targetSupports=composed?Array.from({length:lineCount},(_,i)=>reviewedUIInkSupport(composed,w,h,backdrop,Math.floor(inkTop+(h-inkTop)*i/lineCount),Math.floor(inkTop+(h-inkTop)*(i+1)/lineCount))):[];
    const sourceRelativeHeld=sourceSupport>0&&targetSupports.some(v=>v<sourceSupport);
    if((!composed||sourceRelativeHeld)&&naturalRole){
     const natural=fitNaturalReviewedUITarget({target:cell.target,prior:prior.data,backdrop,width:w,height:h,createCanvas,font});
     if(natural?.complete&&live()){composed=natural.pixels;stage('natural-target-wrap-current');}
     else{preserveAndRead(sourceSupport);stage('natural-target-wrap-held');continue;}
    }else if(!composed||sourceRelativeHeld){preserveAndRead(sourceSupport);if(sourceRelativeHeld)stage('source-relative-adjacent');continue;}
    const out=host.createImageData(w,h);out.data.set(composed);
    const originalStamp=a.data.slice(),hostStamp=prior.data.slice(),targetStamp=composed.slice();let committed=false,valid=true;
    const currentCell=()=>{try{return valid=valid&&live()&&eq(original.getImageData(x,y,w,h).data,originalStamp)&&eq(host.getImageData(x,y,w,h).data,committed?targetStamp:hostStamp);}catch{return valid=false;}};
    const commit=()=>{if(committed||!currentCell())return false;host.putImageData(out,x,y);committed=true;if(!currentCell()){host.putImageData(prior,x,y);return false;}return true;};
    if(currentCell()){result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:q,current:currentCell,commit,previewOnly:true,saveAuthority:false}));occupied.push(q);}
   }
  }
  if(adjacent.length&&live()){
   const table=adjacent.filter(a=>a.sourceFacingTable),tablePlaced=new Set();
   for(const owner of new Set(table.map(a=>a.owner))){
    const members=table.filter(a=>a.owner===owner),plans=prepareReviewedSourceFacingUITableRows({proof,owner,members,viewport,before,host,protectedRects:[...occupied,...rasters.map(project)].filter(q=>inBox(q,W,H)),createCanvas,current:live});
    for(const plan of plans){const a=plan.member,{cell}=a;tablePlaced.add(a);occupied.push(plan.box);result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:plan.box,protectedBoxes:Object.freeze([plan.box]),adjacent:true,targetOnly:true,current:plan.current,commit:plan.commit,previewOnly:true,saveAuthority:false}));}
   }
   if(tablePlaced.size)stage('source-facing-table-prepared');
   for(const a of table)if(!tablePlaced.has(a))held(a.cell,'target-fit-held');
   const scratch=createCanvas(W,H);
   try{
    const g=scratch.getContext('2d',{willReadFrequently:true});g.drawImage(host.canvas,0,0);
    const clamp=q=>[Math.max(0,q[0]),Math.max(0,q[1]),Math.min(W,q[2]),Math.min(H,q[3])];
    const protectedRects=[...occupied,...rasters.map(project)].map(clamp).filter(q=>inBox(q,W,H));
    // Cells on the same authored menu band stay in source order. The
    // measured adjacent-paper planner chooses the actual available space;
    // no fixed number of labels/rows, and notes never scatter across the
    // page merely to satisfy independent per-cell placement.
    const placedInside=new Set();
    for(const panel of panels){
     const {pin,owner,q,stamp}=panel,members=pin.readings.flatMap(v=>adjacent.filter(a=>a.owner===owner&&a.cell.ordinal===v.ordinal&&!placedInside.has(a)));
     if(!members.length||occupied.some(r=>overlap(q,r))||!live())continue;
     const [px,py,pr,pb]=q,base=host.getImageData(px,py,pr-px,pb-py);
     if(!eq(base.data,stamp)||!eq(original.getImageData(px,py,pr-px,pb-py).data,stamp))continue;
     const sourceCodeTexts=members.map(a=>reviewedUIInnerPanelSourceCodeText({proof,owner,cell:a.cell,pin}));
     const inputs=members.map((a,i)=>({text:sourceCodeTexts[i]??a.cell.source+' ＝ '+a.cell.target,sourcePixels:a.sourcePixels}));
     const plan=prepareVerifiedInternalUIPanelNotes({panel:q,sourceMembers:inputs,base,createCanvas,current:live,pageWidth:W,preferWholeSourceGroup:pin.layoutRole==='reviewed-complete-related-source-note-group',acceptLine:(i,{prior,target,width,height})=>!!sourceCodeTexts[i]||!members[i].sourceSupport||reviewedUIInkSupport(target,width,height,{mask:new Uint8Array(width*height).fill(1),pixelColors:prior})>=members[i].sourceSupport});
     if(!plan||!live()){stage('inner-panel-fit-held');continue;}const selected=plan.memberIndices.map(i=>members[i]);if(selected.some(a=>!a))continue;const [x,y,r,b]=plan.box,w=r-x,h=b-y,originalStamp=original.getImageData(x,y,w,h).data.slice(),hostStamp=plan.prior.data.slice(),targetStamp=plan.out.data.slice();
     const sourceCurrent=()=>selected.every(({sourcePixels:[sx,sy,sr,sb],sourceStamp})=>eq(original.getImageData(sx,sy,sr-sx,sb-sy).data,sourceStamp)&&eq(host.getImageData(sx,sy,sr-sx,sb-sy).data,sourceStamp));
     let valid=true,committed=false;const guard=()=>{try{return valid=valid&&live()&&sourceCurrent()&&eq(original.getImageData(px,py,pr-px,pb-py).data,stamp)&&eq(original.getImageData(x,y,w,h).data,originalStamp)&&eq(host.getImageData(x,y,w,h).data,committed?targetStamp:hostStamp);}catch{return valid=false;}};
     const commit=()=>{if(!guard())return false;if(committed)return true;host.putImageData(plan.out,x,y);committed=true;if(!guard()){host.putImageData(plan.prior,x,y);return false;}return true;};
     if(!guard()||plan.lineBoxes.length!==selected.length)continue;
     for(const [i,a]of selected.entries()){const {owner,cell}=a;placedInside.add(a);result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:plan.lineBoxes[i],protectedBoxes:Object.freeze([plan.box]),adjacent:true,inner:true,current:guard,commit,previewOnly:true,saveAuthority:false}));}
     occupied.push(plan.box);stage('inner-panel-prepared');
    }
    const remaining=adjacent.filter(a=>!placedInside.has(a)&&!a.sourceFacingTable);
    const {groups,strategies}=reviewedUIAdjacentStrategies(remaining,project,clamp);
    const placed=placeVerifiedAdjacentPhotoReadings({before,host:g,groups,strategies,protectedRects,createCanvas,current:live,preferSourceAttachment:remaining.some(a=>!a.camera),onTargetOnlyStage:reason=>stage('target-only-'+reason),acceptLine:(group,i,{prior,target,width,height})=>{
     const sourceSupport=group.members[i].sourceSupport;
     // Original visible source and exact source-facing target already remain
     // intact; do not compare a short one-line translation to redundant
     // source lines as an acceptance cap. The actual local painter still
     // measures every glyph, forbids clipping and preserves the current note style.
     return group.targetOnly===true||!sourceSupport||reviewedUIInkSupport(target,width,height,{mask:new Uint8Array(width*height).fill(1),pixelColors:prior})>=sourceSupport;
    }});
    const used=new Set(placed.flatMap(r=>groups.find(g=>g.id===r.id)?.memberKeys??[]));
    for(const a of remaining)if(!used.has(a.owner.operatorIndex+':'+a.cell.ordinal))held(a.cell,'target-fit-held');
    for(const group of groups){
     const {members}=group,r=placed.find(v=>v.id===group.id);
     if(!r)continue;if(r.lineBoxes?.length!==members.length||!live()){for(const {cell} of members)held(cell,'backdrop');continue;}
     const q=r.box,[x,y,right,bottom]=q,w=right-x,h=bottom-y,originalStamp=original.getImageData(x,y,w,h).data.slice(),prior=host.getImageData(x,y,w,h),out=g.getImageData(x,y,w,h),targetStamp=out.data.slice(),hostStamp=prior.data.slice();

     if(eq(targetStamp,hostStamp)||protectedRects.some(b=>overlap(q,b))){for(const {cell} of members)held(cell,'protected-overlap');continue;}
     let valid=true,committed=false;
     const sourceCurrent=()=>members.every(({sourcePixels:[sx,sy,sr,sb],sourceStamp})=>eq(original.getImageData(sx,sy,sr-sx,sb-sy).data,sourceStamp)&&eq(host.getImageData(sx,sy,sr-sx,sb-sy).data,sourceStamp));
     const guard=()=>{try{return valid=valid&&live()&&sourceCurrent()&&eq(original.getImageData(x,y,w,h).data,originalStamp)&&eq(host.getImageData(x,y,w,h).data,committed?targetStamp:hostStamp);}catch{return valid=false;}};
     const commit=()=>{if(!guard()){if(group.targetOnly)stage('target-only-commit-held');return false;}if(committed)return true;host.putImageData(out,x,y);committed=true;if(!guard()){host.putImageData(prior,x,y);if(group.targetOnly)stage('target-only-commit-held');return false;}if(group.targetOnly)stage('target-only-commit-current');return true;};
     if(!guard()){for(const {cell} of members)held(cell,'host-changed');if(group.targetOnly)stage('target-only-commit-held');continue;}
     for(const [i,{owner,cell}]of members.entries())result.push(Object.freeze({ordinal:cell.ordinal,source:cell.source,translation:cell.target,operatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:r.lineBoxes[i],protectedBoxes:Object.freeze([q]),adjacent:true,targetOnly:group.targetOnly===true,current:guard,commit,previewOnly:true,saveAuthority:false}));
    }
   }finally{scratch.width=scratch.height=0;}
  }
  stage(result.length?'prepared':'no-cells');return live()?Object.freeze(result):null;
 }catch{stage('exception-held');return null;}
}
