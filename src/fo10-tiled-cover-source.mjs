// Scope only the exact Fo10 edition and its verified 258 native glyph items.
// Raster fragments are verified as four original graphical regions, not as
// 2332 photos or independent text lines. No paint or Save authority.
import pin from './fo10-tiled-cover-logical-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureNativeRawGraphLease} from './native-item-ownership.mjs';
import {namedOrthogonalRasterPlacements} from './pdf-image-bounds.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const fo10TiledCoverEdition=pin.edition;
const pinSHA='70201869278357013fca3b7006fdaf1a64f58850a41a07c15bf99baed3a86151';
const regions=[
 ['before',4,[35.16,600.3,205.14,751.5]],
 ['logo',2319,[218.16,635.04,398.64,724.8]],
 ['after',4,[409.08,600.3,579.9603,751.5]],
 ['kit',5,[387.24,79.86,575.4604,223.86]]
];
const rawShape=raw=>raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]);
const oldShape=s=>H([s.p,s.view.rotation,s.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])]);
const units=()=>pin.groups.map(g=>({text:g.source,orig:g.source,boxes:[structuredClone(g.box)],tr:null}));
// The raw/source witness persists across putting an independently accepted
// target into a row. The mutable translation and put method are not source
// geometry; every source string and exact authored box remains sealed.
const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o??{},k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const sourceShape=rows=>H(rows.map(u=>Reflect.ownKeys(u).filter(k=>k!=='tr'&&k!=='put').map(k=>{const d=Object.getOwnPropertyDescriptor(u,k);if(typeof k!=='string'||!d||!Object.hasOwn(d,'value'))throw Error('non-data source');return [k,d.value];})));
const targetDataCurrent=u=>{const d=Object.getOwnPropertyDescriptor(u,'tr');return !!d&&Object.hasOwn(d,'value')&&(d.value===null||typeof d.value==='string');};
const viewShape=v=>H(['rotation','viewBox','transform','width','height','userUnit'].map(k=>own(v,k)));
const norm=s=>s.replace(/\s+/gu,'');
export function mayHaveFo10TiledCover(raw,page){try{return page===1&&raw?.items?.length===pin.rawCount&&H(rawShape(raw))===pin.rawSHA;}catch{return false;}}
function sourceFragments(raw){
 if(!mayHaveFo10TiledCover(raw,1)||H(pin)!==pinSHA)return false;
 const seen=new Set();for(const g of pin.groups){const text=norm(g.source),covered=new Set(),rows=[];
  for(const i of g.ids){const row=raw.items[i];if(!row||seen.has(i)||!row.str.trim())return false;seen.add(i);rows.push(row);const s=norm(row.str);let n=text.indexOf(s);if(n<0)return false;while(n>=0){for(let j=n;j<n+s.length;j++)covered.add(j);n=text.indexOf(s,n+1);}}
  if(covered.size!==text.length)return false;
  const x=Math.min(...rows.map(x=>x.transform[4])),y=Math.min(...rows.map(x=>x.transform[5])),end=Math.max(...rows.map(x=>x.transform[4]+x.width)),top=Math.max(...rows.map(x=>x.transform[5]+x.height));if(!same([x,y,end-x,top-y],[g.box.x,g.box.y,g.box.w,g.box.h]))return false;
 }
 return raw.items.every((x,i)=>!x.str.trim()||seen.has(i));
}
export function fo10TiledRasterPartition(placements){
 try{if(!Array.isArray(placements)||placements.length!==pin.placementCount||!pin.placementChunkSHAs.every((h,i)=>H(placements.slice(i*400,i*400+400))===h))return null;
 const groups=regions.map(([role,count,box])=>({role,count,box,indices:[]}));
 for(const [op,w,h,m] of placements){if(!Number.isSafeInteger(op)||!(w>0&&h>0)||m[1]!==0||m[2]!==0||!(m[0]>0&&m[3]>0))return null;
  const [x,y]=m.slice(4),fits=groups.filter(g=>x>=g.box[0]-1e-7&&y>=g.box[1]-1e-7&&x+m[0]<=g.box[2]+1e-7&&y+m[3]<=g.box[3]+1e-7);if(fits.length!==1)return null;fits[0].indices.push(op);}
 return groups.every(g=>g.indices.length===g.count)?groups.map(g=>({role:g.role,count:g.count,box:g.box,operatorSHA:H(g.indices)})):null;
 }catch{return null;}
}
const proofs=new WeakMap();
export function projectFo10TiledCover(raw,section,list,OPS){
 try{if(section.p!==1||section.view.rotation!==0||oldShape(section)!==pin.legacyNativeShapeSHA||!sourceFragments(raw)||list.fnArray.length!==pin.operatorCount)return false;
 const p=namedOrthogonalRasterPlacements(list,OPS).map(r=>[r.operatorIndex,r.width,r.height,r.matrix]);if(!fo10TiledRasterPartition(p))return false;const live=captureNativeRawGraphLease(raw);if(!live?.())return false;
 section.units=units();for(const u of section.units)u.put=function(v){this.tr=v;};const refs=section.units.slice();proofs.set(section,{raw,list,OPS,live,units:section.units,refs,boxes:refs.map(u=>own(u,"boxes")),boxRefs:refs.map(u=>own(u,"boxes").slice()),view:section.view,viewShape:viewShape(section.view),fn:list.fnArray,args:list.argsArray,fnCodes:list.fnArray.slice(),argRefs:list.argsArray.slice(),shape:sourceShape(units()),valid:true});return true;
 }catch{return false;}
}
export function verifyFo10TiledCover(raw,section){try{const e=proofs.get(section);if(!e||e.raw!==raw)return false;return e.valid=!!(e.valid&&e.live()&&section.p===1&&section.units===e.units&&section.view===e.view&&viewShape(section.view)===e.viewShape&&e.list.fnArray===e.fn&&e.list.argsArray===e.args&&e.fn.length===e.fnCodes.length&&e.args.length===e.argRefs.length&&e.fnCodes.every((op,i)=>own(e.fn,String(i))===op&&own(e.args,String(i))===e.argRefs[i])&&sourceFragments(raw)&&sourceShape(section.units)===e.shape&&same(section.units.map((u,i)=>u===e.refs[i]&&targetDataCurrent(u)&&own(u,"boxes")===e.boxes[i]&&same(own(u,"boxes").map((box,n)=>box===e.boxRefs[i][n]),e.boxRefs[i].map(()=>true))),e.refs.map(()=>true))&&fo10TiledRasterPartition(namedOrthogonalRasterPlacements(e.list,e.OPS).map(r=>[r.operatorIndex,r.width,r.height,r.matrix])));}catch{return false;}}
// Exact source-only tiled owner for independent accepted text lookup.
// This is not ordinary paintable native ownership; preserve noOverlay.
// No public/caller-shaped owner or a source-hash-only copy can enter.
export function captureFo10TiledCoverSourceOwners(doc,page,ordinals){
 try{
  if(page!==1||doc?.fileDigest!==pin.edition||!Array.isArray(ordinals)||new Set(ordinals).size!==ordinals.length||ordinals.some(i=>!Number.isSafeInteger(i)||i<0||i>=pin.groups.length))return null;
  const sections=doc.sections,section=sections?.[0],p=proofs.get(section);
  if(!p||!verifyFo10TiledCover(p.raw,section))return null;
  let valid=true;const current=()=>{try{return valid=valid&&doc.fileDigest===pin.edition&&doc.sections===sections&&sections[0]===section&&section.p===1&&proofs.get(section)===p&&verifyFo10TiledCover(p.raw,section);}catch{return valid=false;}};
  if(!current())return null;
  return new Map(ordinals.map(i=>{const g=pin.groups[i];return [i,Object.freeze({owner:Object.freeze({ordinal:i,sourceSHA:sha(g.source),geometrySHA:H(g.box),indices:Object.freeze(g.ids.slice()),role:'native-tiled-cover-source-items-only',sourceOnly:true,paintAuthority:false,saveAuthority:false}),current})];}));
 }catch{return null;}
}
export function readFo10TiledCoverVariant(pack,page){
 try{if(page!==1||H(pin)!==pinSHA||pack?.rawSHA!==pin.edition||pack.edition!==pin.packEdition||pack.rawBytes!==pin.rawBytes||pack.pages!==pin.pages||pack.nativeSkeletonSHA!==pin.oldSkeletonSHA||pack.automaticStore!==false||pack.paintAuthority!==false||H(pack.nativeSkeleton[0])!==pin.oldPageSHA||H(pack.body[0])!==pin.oldBodySHA)return null;
 const section=structuredClone(pack.nativeSkeleton[0]);section.units=units();const body={...structuredClone(pack.body[0]),lines:pin.groups.map(g=>g.source),result:pin.groups.map(g=>g.target),unresolved:pin.groups.map(()=>false),review:false,caution:false};delete body.retainedReadingAlignment;return Object.freeze({page,section,body,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function validateFo10TiledCoverReview({q,source,pack}){
 try{
 const p=q.tiledCoverReview,e=source.sourceReviewEvidence,v=readFo10TiledCoverVariant(pack,1),hex=x=>/^[a-f0-9]{64}$/u.test(x??''),within=(b,r)=>b?.length===4&&b.every(Number.isSafeInteger)&&b[0]>=r[0]&&b[1]>=r[1]&&b[2]<=r[2]&&b[3]<=r[3]&&b[0]<b[2]&&b[1]<b[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],frame=[0,0,q.width,q.height];
 if(!v||q.edition!==pin.edition||q.page!==1||q.photoOnly!==true||p.schema!=='exact-tiled-cover-pixel-local-repair-v1'||p.width!==q.width||p.height!==q.height||p.originalSHA!==q.beforeSHA||p.afterSHA!==q.afterSHA||p.actualCaptureSHA!==q.actualCaptureSHA||p.priorSHA===p.afterSHA||!hex(p.priorSHA)||e.tiledCoverReviewSHA!==H(p)||e.originalFullPageSHA!==q.beforeSHA||e.actualBeforeOutputSHA!==p.priorSHA||e.actualCaptureSHA!==q.actualCaptureSHA||e.priorImageReadingSHA!==H(pack.images[0])||!same(q.body,v.body)||!same(q.rows,p.rows)||p.exteriorChanged!==0||p.changedPixels<=0||source.inventory.rasterCount!==pin.placementCount||source.inventory.annotationUnknown!==false||source.inventory.unboundRaster!==false||source.objects.length!==4||!same(source.objects.map(g=>[g.role,g.count,g.box]),regions)||source.objects.some(g=>!hex(g.operatorSHA))||!same(p.partition,source.objects)||q.image.imageReview.images!==4||q.image.imageReview.labels!==3||q.image.imageReview.graphicSourceUnknown!==0)return false;
 if(p.protected.length!==6||!same(p.protected.map(x=>x.role),['before','logo','after','kit','rule1','rule2'])||p.protected.some(x=>!within(x.pixelBox,frame)||!hex(x.sourceRGBA)||x.sourceRGBA!==x.targetRGBA||x.changedPixels!==0))return false;
 const occupied=[],register=(c,boxes)=>{if(!within(c.region,frame)||!boxes?.length||boxes.some(b=>!within(b,c.region))||p.protected.some(x=>overlap(x.pixelBox,c.region))||occupied.some(x=>overlap(x,c.region))||!hex(c.sourceCropSHA)||!hex(c.targetCropSHA)||c.sourceCropSHA===c.targetCropSHA||!(c.changedPixels>0))return false;occupied.push(c.region);return true;};
 if(p.changes.length!==27||!same(p.changes.map(x=>x.rowId),Array.from({length:27},(_,i)=>i+1))||p.changes.some(c=>c.source!==q.body.lines[c.rowId]||c.target!==q.body.result[c.rowId]||!same(c.targetBoxes,q.rows[c.rowId].boxes)||!register(c,c.targetBoxes)))return false;
 const g=p.graphics;if(!same(g.map(x=>x.source),['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces'])||!same(g.map(x=>x.target),['豐美國際','Wilshire 污染管制部','清潔關鍵表面'])||!same(q.image.lines,g.map(x=>x.source))||!same(q.image.result,g.map(x=>x.target))||g.some(c=>c.ownerRole!=='logo'||!register(c,c.boxes)))return false;
 return true;
 }catch{return false;}
}
