// Deliberately separate display-horizontal /Rotate=90 native Preview.
// No PDF mutation, searchable carrier, automatic association, or Save grant.
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForDocument,nativeItemOwnershipForPage,nativeOrientedSingleLineRawSourceMatches} from './native-item-ownership.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {captureRotatedPaperRow,rotatedNativeFrame,displayProtectedRect} from './rotated-native-frame.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {translationIssues} from './translation-quality.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {nativeRasterLabelProtectedPaintRecords} from './native-reviewed-raster-label-omission.mjs';
import {captureNativeVectorOpticalSelection,bindNativeVectorCounterfactual,proveNativeVectorOpticalSupport,nativeProtectedVectorTargetCurrent} from './native-vector-optical-protection.mjs';
import {copyReviewedFixedBytes,equalReviewedFixedBytes,reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),liveReceipts=new WeakMap(),observedFrames=new WeakMap();
const portableRows=p=>p?.rows?.map(r=>r&&[r.ordinal,r.sourceSHA,r.geometrySHA,r.indices,r.role]);
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const valid=(r,w,h)=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[0]<r[2]&&r[1]<r[3]&&r[2]<=w&&r[3]<=h;
const equal4=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const white=(a,k)=>a[k]===255&&a[k+1]===255&&a[k+2]===255&&a[k+3]===255;
// Independent combined source/clean/target displayed-frame comparator.
// All ownership rectangles are disjoint and all foreign pixels exact.
export function verifyRotatedDirectDelta({original,clean,target,width,height,regions,protectedBoxes=[]}={}){
 try{
  if(![original,clean,target].every(v=>reviewedFixedBytes(v))||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1500000||!Array.isArray(regions)||!regions.length||regions.length>24||!Array.isArray(protectedBoxes)||[original,clean,target].some(v=>v.length!==width*height*4))return false;
  if(regions.some((q,i)=>!valid(q,width,height)||regions.some((b,j)=>j!==i&&overlap(q,b))||protectedBoxes.some(b=>overlap(q,b))))return false;
  if(protectedBoxes.some(b=>!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[0]>=b[2]||b[1]>=b[3]))return false;
  const removed=regions.map(()=>0),strong=regions.map(()=>0),added=regions.map(()=>0),dark=regions.map(()=>0);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const k=(y*width+x)*4,i=regions.findIndex(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
   if(i<0){if(!equal4(original,clean,k)||!equal4(clean,target,k))return false;continue;}
   if(!white(clean,k)||original[k+3]!==255||target[k+3]!==255)return false;
   if(!equal4(original,clean,k)){if(Math.max(original[k],original[k+1],original[k+2])-Math.min(original[k],original[k+1],original[k+2])>2)return false;removed[i]++;if(Math.max(original[k],original[k+1],original[k+2])<=35)strong[i]++;}
   if(!equal4(clean,target,k)){if(target[k]!==target[k+1]||target[k]!==target[k+2])return false;added[i]++;if(target[k]<=63)dark[i]++;}
  }
  return removed.every((n,i)=>n>=12&&strong[i]>0&&added[i]>=20&&dark[i]>=8);
 }catch{return false;}
}
// Exact target at the selected authored face/size, not a fixed sample.
// Independently draw every printed code point and compare against missing
// glyph sentinels; every mark must exist inside its independent probe.
// A separate full target tile is later compared byte-for-byte with the
// actual target crop on the composed full visible page.
function verifyRequestedGlyphs(text,font,size,createCanvas,current){
 let probe;
 try{
  const chars=[...new Set([...text].filter(c=>!/^\s$/u.test(c)))];
  if(!chars.length||chars.length>96||/[\x00-\x1f\x7f\u2028\u2029]/u.test(text)||!Number.isFinite(size)||size<=0||size>100)return false;
  const n=Math.max(32,Math.ceil(size*4+12));probe=createCanvas(n,n);const g=probe.getContext('2d',{willReadFrequently:true});g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';
  const paint=c=>{g.clearRect(0,0,n,n);g.fillText(c,n/2,n/2);return copyReviewedFixedBytes(g.getImageData(0,0,n,n).data,true);};
  const missing=[paint('\u0378'),paint('\u{10ffff}')];
  for(const c of chars){const frame=paint(c);let ink=0;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=frame[(y*n+x)*4+3];if(!a)continue;if(x===0||y===0||x===n-1||y===n-1)return false;ink++;}
   if(!ink||missing.some(m=>equalReviewedFixedBytes(m,frame))||!current())return false;
  }
  return current()===true;
 }catch{return false;}finally{if(probe)probe.width=probe.height=0;}
}
export function rotatedDirectTargetFits(metrics,w,h){
 try{return Number.isFinite(w)&&Number.isFinite(h)&&w>=8&&h>=10&&['width','actualBoundingBoxLeft','actualBoundingBoxRight','actualBoundingBoxAscent','actualBoundingBoxDescent'].every(k=>Number.isFinite(metrics[k]))&&metrics.width<=w-6&&metrics.actualBoundingBoxLeft<=1&&metrics.actualBoundingBoxRight<=w-5&&metrics.actualBoundingBoxAscent<=h/2-2&&metrics.actualBoundingBoxDescent<=h/2-2&&metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight>0&&metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent>0;}catch{return false;}
}
function itemRect(item,viewport){
 const t=item?.transform;if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||!Number.isFinite(item.width)||item.width<=0)return null;
 const [a,b,c,d,x,y]=t,h=Math.hypot(c,d),g=Math.hypot(a,b);
 if(!h||!g)return null;
 const points=[[0,-.22],[0,1],[item.width,-.22],[item.width,1]].map(([u,v])=>viewport.convertToViewportPoint(x+a/g*u+c*v,y+b/g*u+d*v));
 if(points.some(p=>!p.every(Number.isFinite)))return null;
 return [Math.floor(Math.min(...points.map(p=>p[0])))-2,Math.floor(Math.min(...points.map(p=>p[1])))-2,Math.ceil(Math.max(...points.map(p=>p[0])))+2,Math.ceil(Math.max(...points.map(p=>p[1])))+2];
}
// Assemble the expected full target independently from the exact clean
// frame and each genuine independently drawn optical tile. Never recapture
// a possibly changed composed Canvas as the expected result.
export function bindRotatedTargetTile(expected,width,height,rect,tile){
 if(!reviewedFixedBytes(expected)||!reviewedFixedBytes(tile)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!valid(rect,width,height)||expected.length!==width*height*4)return false;
 const [l,t,r,b]=rect,w=r-l,h=b-t;if(tile.length!==w*h*4)return false;
 for(let y=0;y<h;y++)Uint8Array.prototype.set.call(expected,Uint8Array.prototype.subarray.call(tile,y*w*4,(y+1)*w*4),((t+y)*width+l)*4);
 return true;
}
// Exact current frame check used by the private successful Preview receipt.
// A logical generation callback may synchronously mutate either surface;
// read both actual pixel frames only AFTER the final such callback, then
// latch any observed drift. This helper grants no receipt or authority.
export function captureRotatedDirectFrameCurrent({current,readBefore,readAfter,original,expected,dimensions}={}){
 let valid=true;
 return ()=>{if(!valid)return false;try{return valid=typeof current==='function'&&current()===true&&typeof dimensions==='function'&&dimensions()===true&&equalReviewedFixedBytes(original,readBefore())&&equalReviewedFixedBytes(expected,readAfter())&&dimensions()===true;}catch{return valid=false;}};
}
// Exact full painted-vector inventory. The returned plan is a source-only
// optical-control requirement; a coarse intersection alone grants nothing.
export function readRotatedVectorProtection({list,OPS,view,viewport,regions,current}={}){
 try{
  if(!Array.isArray(regions)||!regions.length||regions.some(r=>!valid(r,Math.ceil(viewport.width),Math.ceil(viewport.height))))return null;
  const vectorRecords=atomicSourceProtectedGeometry({items:[]},new Set(),list,view,OPS,{fillGeometry:true,records:true});
  const realVectors=nativeRasterLabelProtectedPaintRecords(vectorRecords,list,OPS);
  const paintIds=new Set(['fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke'].map(k=>OPS[k]).filter(Number.isSafeInteger));
  const directIds=new Set([...paintIds,OPS.shadingFill,OPS.paintSolidColorImageMask].filter(Number.isSafeInteger));
  if(!realVectors||!realVectors.length||list.fnArray.some(op=>directIds.has(op))||vectorRecords.length!==list.fnArray.filter(op=>op===OPS.constructPath).length||realVectors.some(r=>r.kind!=='vector'||!paintIds.has(list.argsArray[r.index]?.[0])))return null;
  const allBoxes=[],disjointBoxes=[],indices=[];
  for(const r of realVectors){const rect=displayProtectedRect(r.scope,viewport);if(!rect)return null;const fixed=Object.freeze(rect);allBoxes.push(fixed);
   if(regions.some(s=>overlap(s,rect)))indices.push(r.index);else disjointBoxes.push(fixed);}
  const plan=indices.length?captureNativeVectorOpticalSelection({list,OPS,view,indices,current}):null;
  return indices.length&&!plan?null:Object.freeze({allBoxes:Object.freeze(allBoxes),disjointBoxes:Object.freeze(disjointBoxes),indices:Object.freeze(indices),plan});
 }catch{return null;}
}
export async function prepareRotatedNativeDirectPreview({doc,section,page,OPS,before,after,createCanvas,source,open,current,signal,onStage}={}){
 let phase='rotated-direct-admission-held',cleanCanvas,targetCanvas,metadataTask,live=()=>false,committed=false;
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||page?.pageNumber!==section.p||page.rotate!==90||section.view?.rotation!==90||typeof current!=='function'||typeof createCanvas!=='function'||!before||!after||before===after||!OPS)return null;
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof open!=='function')return null;
  const sealed=copyReviewedFixedBytes(source);phase='rotated-direct-source-owner-held';
  const units=section.units,proof=nativeItemOwnershipForDocument(doc,section.p),edition=doc.fileDigest;
  if(!proof||!units.length||section.units.some(u=>readPublicPrimaryBodyReading(u)))return null;
  const refs=units.slice(),all=units.map(u=>[u.orig,u.text,u.tr,readPublicPrimaryBodyReading(u)]),selected=[];
  for(let i=0;i<units.length;i++){
   const u=units[i];if(!u.tr||u.tr===u.orig)continue;
   const owner=proof.rows[i],row=captureRotatedPaperRow(section,u);
   if(!row||u.boxes[0]?.noOverlay!==true||u.boxes[0]?.recoveredBom||u.boxes[0]?.recoveredSupply||owner?.role!=='native-oriented-extraction-source-items-only'||owner.indices.length!==1||owner.lineItemSHAs.length!==1||!/\p{Script=Han}/u.test(u.tr)||/[\r\n]/u.test(u.tr)||translationIssues(u.orig,u.tr,true).length||!printedNumericInvariant(u.orig,u.tr).exact||!acceptsApprovedEtchText(u.orig,u.tr)||!acceptsApprovedBrandText(u.orig,u.tr))return null;
   selected.push({ordinal:i,row,owner,unit:u});
  }
  if(!selected.length||selected.length>24)return null;
  const ownerStamp=JSON.stringify(proof),shape=JSON.stringify(all);
  let active=true;const structural=()=>equalReviewedFixedBytes(source,sealed)&&doc.fileDigest===edition&&doc.sections[section.p-1]===section&&section.units===units&&refs.length===units.length&&refs.every((u,i)=>u===units[i])&&JSON.stringify(units.map(u=>[u.orig,u.text,u.tr,readPublicPrimaryBodyReading(u)]))===shape&&JSON.stringify(nativeItemOwnershipForDocument(doc,section.p))===ownerStamp&&selected.every(r=>r.row.current());
  live=()=>{try{return active=active&&!signal?.aborted&&structural()&&current()===true&&structural()&&!signal?.aborted;}catch{return active=false;}};
  if(!live()||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',sealed)),v=>v.toString(16).padStart(2,'0')).join('')!==edition||!live())return null;
  phase='rotated-direct-original-owner-held';const raw=await page.getTextContent(),list=await page.getOperatorList(),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(1.8,1200/Math.max(base.width,base.height))});
  const independent=await extractNativePdfPageText({pg:page,raw,view:base,p:section.p,OPS}),owners=nativeItemOwnershipForPage(independent?.section);
  if(!live()||!same(base.viewBox,section.view.viewBox)||!owners||!same(portableRows(owners),portableRows(proof))||selected.some(r=>!nativeOrientedSingleLineRawSourceMatches(doc,section.p,r.ordinal,raw.items))||!Array.isArray(list.fnArray)||list.fnArray.length>6000)return null;
  phase='rotated-direct-graphic-inventory-held';const annotations=await page.getAnnotations({intent:'any'}),paints=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,rasters,paints,annotations?.length);
  if(!live()||!Array.isArray(annotations)||annotations.length||inventory.annotation||inventory.annotationUnknown||inventory.unboundRaster||inventory.rasterCount!==rasters.length)return null;
  const width=Math.ceil(viewport.width),height=Math.ceil(viewport.height),used=new Set(selected.map(r=>r.owner.indices[0])),protectedBoxes=rasters.map(r=>displayProtectedRect(r,viewport));
  for(const [i,item] of raw.items.entries())if(typeof item.str==='string'&&item.str.trim()&&!used.has(i)){const r=itemRect(item,viewport);if(!r)return null;protectedBoxes.push(r);}
  if(protectedBoxes.some(r=>!r)||!scopedCjkGlyphCoverage(createCanvas)||!live())return null;
  phase='rotated-direct-display-frame-held';const showSet=new Set();
  for(const r of selected){
   const item=raw.items[r.owner.indices[0]],f=rotatedNativeFrame(r.row.source,raw.items,list,OPS,viewport,90);
   if(!item||item.str.trim()!==r.row.source||!f?.stateBound||!valid(f.rect,width,height)||protectedBoxes.some(b=>overlap(b,f.rect))||selected.some(q=>q.frame&&overlap(q.frame.rect,f.rect)))return null;
   const ops=f.group??[f.only];if(ops.some(i=>showSet.has(i)))return null;for(const i of ops)showSet.add(i);r.frame=f;
  }
  if(!live())return null;
  // All true vector painters remain in both real frames. Only exact
  // overlapping conservative footprints need independently measured optical
  // support. Unknown painter/geometry and incomplete inventories stay held.
  phase='rotated-direct-graphic-inventory-held';
  const vectorProtection=inventory.vector?readRotatedVectorProtection({list,OPS,view:base.viewBox,viewport,regions:selected.map(r=>r.frame.rect),current:live}):null;
  if(inventory.vector&&!vectorProtection||!live())return null;
  const allVectorBoxes=vectorProtection?.allBoxes??[],selectedVectorIndices=vectorProtection?.indices??[],vectorPlan=vectorProtection?.plan??null;
  protectedBoxes.push(...vectorProtection?.disjointBoxes??[]);
  // Independently reopen only original source font metadata. The actual
  // visible renderer is unchanged. Rebind the identical selected raw show
  // groups and complete extraction identity, not PDF.js generated aliases.
  phase='rotated-direct-source-font-held';const groups=selected.map(r=>r.frame.group??[r.frame.only]),showHashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!showHashes)return null;
  metadataTask=open(copyReviewedFixedBytes(sealed),{disableFontFace:true,fontExtraProperties:true});
  const metadataDoc=await metadataTask.promise,metadata=await metadataDoc.getPage(section.p),metaRaw=await metadata.getTextContent(),metaList=await metadata.getOperatorList(),metaView=metadata.getViewport({scale:1});
  const metaSection=await extractNativePdfPageText({pg:metadata,raw:metaRaw,view:metaView,p:section.p,OPS});
  if(!live()||metadataDoc.numPages!==doc.sections.length||metadata.rotate!==90||!same(metaView.viewBox,base.viewBox)||!same(portableRows(nativeItemOwnershipForPage(metaSection?.section)),portableRows(proof))||selected.some(r=>!nativeOrientedSingleLineRawSourceMatches(doc,section.p,r.ordinal,metaRaw.items))||!same(reviewedSingletonSelectedRawSHAs(metaList,OPS,groups),showHashes))return null;
  for(const r of selected){
   const item=metaRaw.items[r.owner.indices[0]],actual=raw.items[r.owner.indices[0]],f=rotatedNativeFrame(r.row.source,metaRaw.items,metaList,OPS,viewport,90);
   if(!item||!actual||!same([item.str,item.transform,item.width,item.height],[actual.str,actual.transform,actual.width,actual.height])||!same(f,r.frame)||!metadata.commonObjs.has(item.fontName))return null;
   const font=metadata.commonObjs.get(item.fontName),traits=pdfFontTraits(font);
   if(typeof font?.name!=='string'||!font.name||font.missingFile!==false||traits.bold||traits.italic)return null;
  }
  await metadataTask.destroy();metadataTask=null;if(!live())return null;
  phase='rotated-direct-source-render-held';before.width=width;before.height=height;after.width=width;after.height=height;
  cleanCanvas=createCanvas(width,height);targetCanvas=createCanvas(width,height);if([before,after,cleanCanvas,targetCanvas].some((v,i,a)=>a.indexOf(v)!==i))return null;
  await page.render({canvas:before,viewport,background:'white'}).promise;if(!live())return null;
  const snapshot=()=>copyReviewedFixedBytes(before.getContext('2d').getImageData(0,0,width,height).data,true),original=snapshot();
  phase='rotated-direct-source-omission-held';
  const nativeFilter=()=>{let rebound=null,valid=true;const omitted=new Set();return {filter(i,renderList){
    if(!showSet.has(i))return true;
    if(rebound===null)rebound=same(reviewedSingletonSelectedRawSHAs(renderList,OPS,groups),showHashes)&&selected.every(r=>same(rotatedNativeFrame(r.row.source,raw.items,renderList,OPS,viewport,90),r.frame));
    if(!rebound||omitted.has(i)){valid=false;return true;}omitted.add(i);return false;
   },current:()=>valid&&rebound===true&&omitted.size===showSet.size};};
  const nativeClean=nativeFilter();
  await page.render({canvas:cleanCanvas,viewport,background:'white',operationsFilter:nativeClean.filter}).promise;
  if(!live()||!nativeClean.current()||!equalReviewedFixedBytes(original,snapshot()))return null;
  const clean=copyReviewedFixedBytes(cleanCanvas.getContext('2d').getImageData(0,0,width,height).data,true),expected=copyReviewedFixedBytes(clean),ctx=targetCanvas.getContext('2d');
  // Original and clean lineage is the SAME exact authorized page and
  // viewport as the actual frames. Only the temporary clean mode has
  // independently rebound selected native show omission; neither mode
  // edits raw source/resources. Every counterfactual omits ONE vector only.
  let vectorSupport=null;
  if(vectorPlan){
   phase='rotated-direct-graphic-inventory-held';
   const originalProbes=[],cleanProbes=[],surfaces=[before,after,cleanCanvas,targetCanvas];
   for(const mode of ['original','clean'])for(let ordinal=0;ordinal<selectedVectorIndices.length;ordinal++){
    if(!live()||!nativeClean.current())return null;
    const native=mode==='clean'?nativeFilter():null,token=bindNativeVectorCounterfactual(vectorPlan,{list,view:base.viewBox,ordinal,mode,current:live});
    if(!token||showSet.has(selectedVectorIndices[ordinal]))return null;
    let probe;
    try{
     probe=createCanvas(width,height);if(!probe||surfaces.includes(probe))return null;surfaces.push(probe);
     await page.render({canvas:probe,viewport,background:'white',operationsFilter:(i,actual)=>{const vector=token.filter(i,actual),text=native?.filter(i,actual)??true;return vector&&text;}}).promise;
     if(!live()||!token.current()||native&&!native.current()||!equalReviewedFixedBytes(original,snapshot())||!equalReviewedFixedBytes(clean,copyReviewedFixedBytes(cleanCanvas.getContext('2d').getImageData(0,0,width,height).data,true)))return null;
     const pixels=copyReviewedFixedBytes(probe.getContext('2d').getImageData(0,0,width,height).data,true);
     (mode==='original'?originalProbes:cleanProbes).push(Object.freeze({token,pixels}));
    }finally{if(probe&&surfaces.includes(probe)&&![before,after,cleanCanvas,targetCanvas].includes(probe)){probe.width=probe.height=0;}}
   }
   vectorSupport=proveNativeVectorOpticalSupport({plan:vectorPlan,original,clean,originalProbes,cleanProbes,width,height,viewport,current:live});
   if(!vectorSupport||!live())return null;
  }
  const vectorCurrent=()=>!vectorPlan||!!vectorSupport&&nativeProtectedVectorTargetCurrent(vectorSupport,{target:expected,current:live});
  phase='rotated-direct-target-fit-held';ctx.drawImage(cleanCanvas,0,0);
  for(const r of selected){
   const [l,t,rr,b]=r.frame.rect,w=rr-l,h=b-t;
   ctx.fillStyle='#000';ctx.textBaseline='middle';ctx.textAlign='left';let size=Math.min(r.frame.displayHeight*.78,h-5);
   for(;size>=6*viewport.scale;size-=.25*viewport.scale){ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';if(rotatedDirectTargetFits(ctx.measureText(r.row.target),w,h))break;}
   if(size<6*viewport.scale||!verifyRequestedGlyphs(r.row.target,ctx.font,size,createCanvas,live)||!live())return null;
   let tile;
   try{
    tile=createCanvas(w,h);if([before,after,cleanCanvas,targetCanvas].includes(tile))return null;
    const witness=tile.getContext('2d',{willReadFrequently:true});witness.fillStyle='#fff';witness.fillRect(0,0,w,h);witness.textBaseline='middle';witness.textAlign='left';witness.font=ctx.font;witness.fillStyle='#000';
    if(!rotatedDirectTargetFits(witness.measureText(r.row.target),w,h))return null;
    witness.fillText(r.row.target,3,h/2);
    const independent=copyReviewedFixedBytes(witness.getImageData(0,0,w,h).data,true);
    ctx.fillText(r.row.target,l+3,t+h/2);
    const actual=copyReviewedFixedBytes(ctx.getImageData(l,t,w,h).data,true);
    if(!equalReviewedFixedBytes(independent,actual)||!bindRotatedTargetTile(expected,width,height,r.frame.rect,independent)||!live())return null;
   }finally{if(tile&&![before,after,cleanCanvas,targetCanvas].includes(tile))tile.width=tile.height=0;}
  }
  phase='rotated-direct-whole-delta-held';const actualTarget=()=>copyReviewedFixedBytes(ctx.getImageData(0,0,width,height).data,true);
  if(!live()||!equalReviewedFixedBytes(expected,actualTarget())||!verifyRotatedDirectDelta({original,clean,target:expected,width,height,regions:selected.map(r=>r.frame.rect),protectedBoxes})||!vectorCurrent()||!live()||!equalReviewedFixedBytes(original,snapshot()))return null;
  phase='rotated-direct-host-frame-held';const host=after.getContext('2d');host.drawImage(targetCanvas,0,0);
  const observed=()=>copyReviewedFixedBytes(host.getImageData(0,0,width,height).data,true);
  if(!live()||!equalReviewedFixedBytes(expected,observed())||!equalReviewedFixedBytes(original,snapshot()))return null;
  const frameCurrent=captureRotatedDirectFrameCurrent({current:()=>live()&&vectorCurrent(),readBefore:snapshot,readAfter:observed,original,expected,dimensions:()=>before.width===width&&before.height===height&&after.width===width&&after.height===height});if(!frameCurrent())return null;const rows=Object.freeze(selected.map(r=>Object.freeze({rowId:r.ordinal,source:r.row.source,boxes:Object.freeze([Object.freeze(r.frame.rect.slice())])}))),placements=Object.freeze(selected.map(r=>Object.freeze({rowId:r.ordinal,source:r.row.source,translation:r.row.target,previewOnly:true,boxes:Object.freeze([Object.freeze(r.frame.rect.slice())])})));
  const result=Object.freeze({direct:true,blob:null,overflow:Object.freeze([]),layout:Object.freeze([]),laidOutPages:1,nativeRegion:Object.freeze({page:section.p,width,height,rows,placements,protectedPaint:Object.freeze([...protectedBoxes,...allVectorBoxes].map(q=>Object.freeze(q.slice())))}),nativeRotatedDirectCurrent:frameCurrent});
  const observedRows=Object.freeze(selected.map(r=>{const rect=r.frame.rect,sourceSha=boundedSourceSHA256(r.row.source),targetSha=boundedSourceSHA256(r.row.target);let changedPixels=0;
   for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++)if(!equal4(original,expected,(y*width+x)*4))changedPixels++;
   return Object.freeze({ordinal:r.ordinal,sourceSha,targetSha,rect:Object.freeze(rect.slice()),changedPixels});}));
  if(observedRows.some(r=>!r.sourceSha||!r.targetSha||r.changedPixels<1))return null;
  try{onStage?.('rotated-direct-current-frame');}catch{}
  if(!frameCurrent())return null;
  const observation=Object.freeze({schema:'rotated-native-direct-preview-v1',edition,page:section.p,width,height,rotation:90,rows:observedRows,previewVerified:true,saveVerified:false});
  liveReceipts.set(result,{doc,page:section.p,before,after,current:result.nativeRotatedDirectCurrent});observedFrames.set(before,{result,doc,page:section.p,after,observation});committed=true;return result;
 }catch{return null;}finally{await metadataTask?.destroy().catch(()=>{});for(const c of [cleanCanvas,targetCanvas])if(c)c.width=c.height=0;if(!committed&&before&&after){before.width=before.height=after.width=after.height=1;try{onStage?.(phase);}catch{}}}
}
export function readRotatedNativeDirectCurrent(result,{doc,page,before,after}={}){
 const r=liveReceipts.get(result);return !!r&&r.doc===doc&&r.page===page&&r.before===before&&r.after===after&&r.current===result.nativeRotatedDirectCurrent&&r.current()===true;
}

// Passive exact current-frame observation for the real mounted Preview.
// No raw source/target, no authority to an unrelated DOM row or Save.
export function readRotatedNativeDirectObservation({before,after,edition,page}={}){
 const r=observedFrames.get(before);
 return r&&r.after===after&&r.page===page&&r.doc.fileDigest===edition&&readRotatedNativeDirectCurrent(r.result,{doc:r.doc,page,before,after})?r.observation:null;
}
