// Ordinary adjacent translation of reviewed, actually visible printed photo
// annotations. Exact source edition, native owner geometry and independent
// original pixel evidence; original label/photo remains intact. No Save.
import {nativeItemOwnershipForPage,captureOrdinaryCurrentNativeOwnerRaw,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {rasterBounds,captureSourceTextGeometry,previewTextBox} from './pdf-image-bounds.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const after='4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939';
const records=[
 {page:4,members:[],source:'CAUTION / NOT A ST… (remainder occluded)',target:'注意（其餘警示文字被遮住）',anchor:[195,966,237,999],anchorSHA:'7b201b3f93baf31a169c499e57fcc3e95993ff5fc50772bc938ba8d514ff45c0',raster:[108.7200012,117.8400078,246.7199981,195.6000061],ink:'#141414',size:8,candidates:[[164,878,374,902],[164,1022,374,1047]]},
 {page:5,members:[[13,'vacuum','657fdc2b228b14a6aba717e5083daf48204274ab62d73ec8968bcd0c7568b157','e27d3e5c77382e5c9abf7ea078bfc91601cf4be31bb762f61c817e5623724868'],[14,'sealing','257d8188d398175b202b5e4cc3e29957a66dbb358c97d958de0fb5e598b6f675','8a47b7fccceed6188b3f26dee44e43a651a25029e76a9c5d92e3a3c151060be6'],[15,'surface','763cdc62a869262b6ff432a40eae29a00bb96f96f7a3320845abc8cd144d12e2','13b313e64741a0da34522f0c055c7b25eb0f2b2a088b4550cbed2b1e074d955a']],source:'vacuum sealing surface',target:'真空密封表面',anchor:[496,806,551,852],anchorSHA:'31e742220959ab0226bc3da2333dafd88ef21f7bb0322875fbfd251ec1a2476e',ink:'#b30000',candidates:[[660,817,810,846],[660,786,810,815],[660,848,810,877]]},
 {page:6,members:[[10,'A�er',after,'37340de4baeb1d6cdaf859e0f57abec783a149fbf6ca5f77cf78ef0a26e6d7a3']],source:'After',target:'清潔後',anchor:[448,344,485,362],anchorSHA:'37a15819e400a15e78433e656083b00726d34f46bf7afeca44ffa04bdbb9e4dd',ink:'#141414',candidates:[[567,340,655,365],[422,307,510,329],[422,304,510,326]]},
 {page:7,members:[[10,'A�er',after,'1a50517b4934581ccbb72882a25a28c098ada38117d23bb3238d1e5a45b33595']],source:'After',target:'清潔後',anchor:[465,344,504,364],anchorSHA:'839d6269b3a537621299a971a420916ad3c5ab6728a48c279ef5bfb208e52754',ink:'#141414',candidates:[[591,340,679,365],[440,307,528,329],[440,304,528,326]]}
];
const H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join(''),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const pixels=(g,q)=>g.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]);
const project=(q,v)=>{const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
export const hasReviewedVisiblePhotoCaption=(sourceEdition,page)=>sourceEdition===edition&&records.some(r=>r.page===page);
// Exact independent photographed label, not the native overlaid body captions.
// Source reading only; the existing renderer independently proves anchor pixels.
export function readReviewedVisiblePhotoGraphicSource(sourceEdition,page){
 const r=sourceEdition===edition?records.find(x=>x.page===page&&x.members.length===0&&Array.isArray(x.raster)):null;
 return r?Object.freeze({source:r.source,target:r.target,raster:Object.freeze(r.raster.slice()),anchorSHA:r.anchorSHA,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
}
// Metadata projection only. Caller still requires the private live caption
// receipt and actual committed pixels. A current target/ordinal mismatch or
// existing placement cannot use this body role.
export function currentReviewedVisibleCaptionBodyOwner(owner,{body,rows,placements}={}){
 try{return !!owner&&Number.isSafeInteger(owner.rowId)&&owner.rowId>=0&&typeof owner.source==='string'&&typeof owner.translation==='string'&&body?.lines?.[owner.rowId]===owner.source&&body?.result?.[owner.rowId]===owner.translation&&body?.unresolved?.[owner.rowId]!==true&&rows?.[owner.rowId]?.source===owner.source&&Array.isArray(placements)&&!placements.some(p=>p.rowId===owner.rowId||p.memberOrdinals?.includes(owner.rowId));}catch{return false;}
}
export async function prepareReviewedVisiblePhotoCaption({source,doc,section,page,list,raw,OPS,viewport,before,host,createCanvas,annotations=[],current,blocked=()=>false}={}){
 try{
  const r=records.find(x=>x.page===page.pageNumber);if(!r||doc.fileDigest!==edition||doc.sections[section.p-1]!==section||section.p!==r.page||!(source instanceof Uint8Array)||await H(source)!==edition||!current()||page.rotate!==0||before.width!==928||before.height!==1200||host.canvas.width!==928||host.canvas.height!==1200||before===host.canvas||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform))return null;
  const owners=nativeItemOwnershipForPage(section),refs=r.members.map(x=>section.units[x[0]]),rawStamp=JSON.stringify(raw.items),stamp=adjacentOperatorSnapshot(list,{retainCurrent:true}),opCurrent=stamp&&captureAdjacentOperatorCurrent(list,stamp);
  const sourceCurrent=()=>current()&&doc.sections[section.p-1]===section&&opCurrent?.()&&JSON.stringify(raw.items)===rawStamp&&r.members.every(([i,s,ss,gs],k)=>section.units[i]===refs[k]&&refs[k].orig===s&&!blocked(refs[k],s)&&owners.rows[i]?.sourceSHA===ss&&owners.rows[i]?.geometrySHA===gs&&owners.rows[i]?.role==='native-extraction-source-items-only');
  if(!sourceCurrent()||!scopedCjkGlyphCoverage(createCanvas))return null;const old=before.getContext('2d');
  // The two independently reviewed native After labels have the same exact
  // damaged searchable source and their own source-owned raw geometry. The
  // original glyphs remain visible: attest this live source plane and its
  // unchanged host crop instead of requiring an old renderer's RGBA bytes.
  // The photographed/compound captions still use their independent old
  // raster anchor proof; they cannot borrow this native owner route.
  let anchorBox=r.anchor,anchorOwnerCurrent=()=>true;
  if(r.page===6||r.page===7){
   const rawLease=captureOrdinaryCurrentNativeOwnerRaw({section,raw,current:sourceCurrent});
   const ordinal=r.members[0][0],lines=rawLease&&nativeOwnedLineIndicesForPage(section,ordinal,rawLease.raw);
   if(!rawLease?.current()||lines?.length!==1||!lines[0].length)return null;
   const ownerRaw=lines[0].map(i=>rawLease.raw.items[i]),ownerGeometry=captureSourceTextGeometry(ownerRaw).map(previewTextBox);
   if(ownerGeometry.length!==ownerRaw.length||!ownerGeometry.every(rect))return null;
   const bounds=[Math.min(...ownerGeometry.map(q=>q[0])),Math.min(...ownerGeometry.map(q=>q[1])),Math.max(...ownerGeometry.map(q=>q[2])),Math.max(...ownerGeometry.map(q=>q[3]))];
   anchorBox=project(bounds,viewport);if(!rect(anchorBox)||anchorBox[0]<0||anchorBox[1]<0||anchorBox[2]>before.width||anchorBox[3]>before.height||!overlap(anchorBox,r.anchor))return null;
   anchorOwnerCurrent=()=>rawLease.current()&&!!nativeOwnedLineIndicesForPage(section,ordinal,rawLease.raw);
  }
  const anchor=pixels(old,anchorBox),actualAnchor=pixels(host,anchorBox),rawOwnedAnchor=r.page===6||r.page===7;
  if(rawOwnedAnchor){
   // A genuinely visible original is required; a blank or transparent tile
   // is not a source caption. Its exact live original is the current witness.
   if(!anchor.data.every((v,i)=>i%4!==3||v===255)||!anchor.data.some((v,i)=>i%4!==3&&v!==anchor.data[i%4]))return null;
  }else if(await H(anchor.data)!==r.anchorSHA)return null;
  if(!eq(anchor.data,actualAnchor.data)||!sourceCurrent()||!anchorOwnerCurrent())return null;
  const native=captureSourceTextGeometry(raw.items).map(previewTextBox),raster=rasterBounds(list,OPS);if(!Array.isArray(raster)||!raster.every(rect)||!native.every(rect)||annotations.some(a=>!rect(a.rect))||r.raster&&!raster.some(q=>same(q,r.raster)))return null;
  const hard=[...native,...raster,...annotations.map(a=>a.rect)].map(q=>project(q,viewport));
  for(const q of r.candidates){if(hard.some(b=>overlap(q,b)))continue;const a=pixels(old,q),b=pixels(host,q);if(!a.data.every(x=>x===255)||!b.data.every(x=>x===255))continue;const w=q[2]-q[0],h=q[3]-q[1],c=createCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});g.font='bold '+(r.size??10)*viewport.scale+'px "Noto Sans CJK TC",sans-serif';g.fillStyle=r.ink;g.textBaseline='middle';g.textAlign='center';const m=g.measureText(r.target);if(m.width>w-4||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>h-3)continue;g.fillText(r.target,w/2,h/2);const alpha=g.getImageData(0,0,w,h).data,output=host.createImageData(w,h);output.data.fill(255);let count=0;for(let k=0;k<alpha.length;k+=4){if(alpha[k+3])count++;for(let j=0;j<3;j++)output.data[k+j]=Math.round((alpha[k+j]*alpha[k+3]+255*(255-alpha[k+3]))/255);}if(count<50)continue;let live=true,done=false;const final=output.data.slice(),check=()=>{try{return live=live&&sourceCurrent()&&anchorOwnerCurrent()&&eq(pixels(old,anchorBox).data,anchor.data)&&eq(pixels(host,anchorBox).data,actualAnchor.data)&&eq(pixels(old,q).data,a.data)&&eq(pixels(host,q).data,done?final:b.data);}catch{return live=false;}};
   const commit=()=>{if(done||!check()||!eq(output.data,final))return false;host.putImageData(output,q[0],q[1]);done=true;if(!check()){host.putImageData(b,q[0],q[1]);return false;}return true;};return {ordinals:r.members.map(x=>x[0]),source:r.source,target:r.target,sourceAnchor:anchorBox,captionBox:q,inkPixels:count,...(rawOwnedAnchor?{nativeBodyOwner:Object.freeze({rowId:r.members[0][0],source:r.members[0][1],translation:r.target})}:{}),current:check,commit,originalRetained:true,visualDraftOnly:true,saveAuthority:false};
  }
 }catch{}return null;
}
