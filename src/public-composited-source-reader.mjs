// A second, reading-only source proof path. Nonopaque owners and ordered
// strips are never accepted by the opaque/compact paint verifier. The live
// original PDF rendering must exactly equal a separately drawn composition
// of the verified original RGBA regions at their native pixel grid.
import {publicCompositedSourceGroups,publicCompositedSourceClaims} from './public-composited-source-claims.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from './pdf-image-bounds.mjs';
import {createOptionalPdfArtworkWait} from './pdf-optional-artwork.mjs';
import {compactControlAnnotationBoxes} from './public-technical-image-claim.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<=1e-6);
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const dims=([l,t,r,b])=>[r-l,b-t];
const nativeBox=(o,[l,t,r,b])=>{const [x0,y0,x1,y1]=o.anchor,[w,h]=o.dimensions;return[x0+l/w*(x1-x0),y1-b/h*(y1-y0),x0+r/w*(x1-x0),y1-t/h*(y1-y0)];};
const opaque=p=>{for(let i=3;i<p.length;i+=4)if(p[i]!==255)return false;return true;};
function cut(p,width,height,box){const [l,t,r,b]=box;if(!box.every(Number.isSafeInteger)||l<0||t<0||r>width||b>height||l>=r||t>=b)return null;const w=r-l,out=new Uint8Array(w*(b-t)*4);for(let y=t;y<b;y++)out.set(p.subarray((y*width+l)*4,(y*width+r)*4),(y-t)*w*4);return out;}
export const reviewedCompositedSourceClaims=edition=>publicCompositedSourceClaims.filter(c=>c.edition===edition);
// The main thread accepts only exact frozen catalog members plus a typed
// two-witness result from the one-shot source worker; no compact backdrop.
export function exactReviewedCompositedClaim(proved,claim){
 const ownShape=x=>{if(!x||typeof x!=='object')return null;const result=Object.create(null);for(const k of Reflect.ownKeys(x)){if(typeof k!=='string')return null;const d=Object.getOwnPropertyDescriptor(x,k);if(!d||!Object.hasOwn(d,'value'))return null;if(k!=='compositeWitness')result[k]=d.value;}return result;};
 const p=ownShape(proved),c=ownShape(claim);return !!p?.proofKind&&!!c?.proofKind&&eq(p,c);
}
export function verifiedCompositedWitness(proved,claim){
 if(!exactReviewedCompositedClaim(proved,claim)||proved.compactPaint||claim.compactPaint)return false;
 const descriptor=Object.getOwnPropertyDescriptor(proved,'compositeWitness'),w=descriptor&&Object.hasOwn(descriptor,'value')?descriptor.value:null,[width,height]=dims(claim.regionPixels);
 if(!w||typeof w!=='object'||Reflect.ownKeys(w).length!==4)return false;
 const fields={};for(const k of ['renderedSHA','composedSHA','pixelCount','exact']){const d=Object.getOwnPropertyDescriptor(w,k);if(!d||!Object.hasOwn(d,'value'))return false;fields[k]=d.value;}
 return hex(fields.renderedSHA)&&fields.renderedSHA===fields.composedSHA&&fields.pixelCount===width*height&&fields.exact===true;
}
// A verified native owner/region is not automatically the claim. Bind each
// alpha member's complete physical metadata to the same actual region.
export function exactAlphaCompositedRegion(claim,group,index,box){
 const owner=group?.owners?.[0],r=owner?.regions?.[index];
 return !!claim&&!!r&&group.kind==='alpha-inclusive'&&group.owners.length===1&&owner.opaque===false&&claim.proofKind==='alpha-composited-reading-only'&&claim.compositeRegion===index&&claim.group===group.id&&claim.document===group.document&&claim.edition===group.edition&&claim.page===group.page&&claim.rotation===group.rotation&&claim.sourceGeometrySHA===group.sourceGeometrySHA&&claim.operatorIndex===owner.operatorIndex&&eq(claim.anchor,owner.anchor)&&eq([claim.width,claim.height],owner.dimensions)&&claim.rgbaSHA===owner.rgbaSHA&&eq(claim.regionPixels,r.rawPixelBox)&&claim.regionRGBAsha===r.rawRegionRGBAsha&&same(claim.sourceReadingBox,box)&&same(nativeBox(owner,r.rawPixelBox),box);
}
async function compareActualComposite(pg,part,createCanvas){
 const {box,w,h,data}=part;if(!rect(box)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||!Number.isSafeInteger(w*h*4)||data.length!==w*h*4)return null;
 const v=pg.getViewport({scale:1}),a=v.convertToViewportPoint(box[0],box[3]),b=v.convertToViewportPoint(box[2],box[1]),sx=w/(b[0]-a[0]),sy=h/(b[1]-a[1]);
 if(![...a,...b,sx,sy].every(Number.isFinite)||sx<=0||sy<=0)return null;
 let original,composed,asset;
 try{
  original=createCanvas(w,h);composed=createCanvas(w,h);asset=createCanvas(w,h);
  if([original,composed,asset].some(c=>c?.width!==w||c?.height!==h))return null;
  const originalCtx=original.getContext('2d'),composedCtx=composed.getContext('2d'),assetCtx=asset.getContext('2d');
  if(!originalCtx||!composedCtx||!assetCtx)return null;
  // Independently rasterize the original page's exact crop at native grid.
  await pg.render({canvasContext:originalCtx,canvas:original,viewport:v,transform:[sx,0,0,sy,-a[0]*sx,-a[1]*sy],background:'rgb(255,255,255)',annotationMode:0}).promise;
  const sourcePixels=originalCtx.getImageData(0,0,w,h).data;
  // Separately composite only the proven RGBA owner or exact strip rows on
  // white. Any other content or changed alpha in the original fails closed.
  composedCtx.fillStyle='rgb(255,255,255)';composedCtx.fillRect(0,0,w,h);
  const image=assetCtx.createImageData(w,h);image.data.set(data);assetCtx.putImageData(image,0,0);composedCtx.drawImage(asset,0,0);
  const expectedPixels=composedCtx.getImageData(0,0,w,h).data;
  if(sourcePixels.length!==expectedPixels.length||sourcePixels.some((v,i)=>v!==expectedPixels[i]))return null;
  return {renderedSHA:await hash(sourcePixels),composedSHA:await hash(expectedPixels),pixelCount:w*h,exact:true};
 }finally{for(const c of [original,composed,asset])if(c){c.width=0;c.height=0;}}
}
async function groupProof(pg,g,positions,wait,createCanvas){
 if(pg.rotate!==g.rotation||await hash(new TextEncoder().encode(JSON.stringify([pg.view,pg.rotate])))!==g.sourceGeometrySHA)return [];
 const annotations=await compactControlAnnotationBoxes(pg);if(!annotations)return [];
 const parts=[];let previous=-1;
 for(const o of g.owners){
  if(o.operatorIndex<=previous)return [];previous=o.operatorIndex;
  const [width,height]=o.dimensions,expected={operatorIndex:o.operatorIndex,anchor:o.anchor,width,height};
  const hits=positions.filter(x=>sameUprightRasterPlacement(x,expected));if(hits.length!==1)return [];
  const x=hits[0],image=await wait.read(x.name.startsWith('g_')?pg.commonObjs:pg.objs,x.name),n=width*height;
  if(!image||image.bitmap||image.width!==width||image.height!==height||!Number.isSafeInteger(n)||n<=0||!Number.isSafeInteger(n*4))return [];
  let rgba;if(image.data?.length===n*4)rgba=new Uint8Array(image.data);else if(image.data?.length===n*3){rgba=new Uint8Array(n*4);for(let i=0;i<n;i++){rgba.set(image.data.subarray(i*3,i*3+3),i*4);rgba[i*4+3]=255;}}else return [];
  if(await hash(rgba)!==o.rgbaSHA||opaque(rgba)!==o.opaque)return [];
  for(const r of o.regions){const data=cut(rgba,width,height,r.rawPixelBox);if(!data||await hash(data)!==r.rawRegionRGBAsha||opaque(data)!==r.subRegionOpaque)return [];
   const [w,h]=dims(r.rawPixelBox),box=nativeBox(o,r.rawPixelBox);if(!rect(box)||annotations.some(a=>overlap(a,box)))return [];
   parts.push({data,w,h,box,opaque:r.subRegionOpaque});}
 }
 const witnesses=[];
 if(g.kind==='strip-all'){
  if(g.owners.length!==57||parts.length!==57||g.claims.length!==1||parts.some((p,i)=>!p.opaque||p.h!==1||p.w!==parts[0].w||!same([p.box[0],p.box[2]],[parts[0].box[0],parts[0].box[2]])||i>0&&!same([p.box[3]],[parts[i-1].box[1]])))return [];
  const w=parts[0].w,h=parts.length,box=[parts[0].box[0],parts.at(-1).box[1],parts[0].box[2],parts[0].box[3]],data=new Uint8Array(w*h*4);
  for(let i=0;i<h;i++)data.set(parts[i].data,i*w*4);
  const c=g.claims[0],rawSHA=await hash(data);if(c.proofKind!=='ordered-strip-composited-reading-only'||c.group!==g.id||c.compositeRegion!==0||c.document!==g.document||c.edition!==g.edition||c.page!==g.page||c.rotation!==g.rotation||c.sourceGeometrySHA!==g.sourceGeometrySHA||c.operatorIndex!==g.owners[0].operatorIndex||!same(box,c.sourceReadingBox)||!same(box,c.anchor)||c.width!==w||c.height!==h||!eq(c.regionPixels,[0,0,w,h])||rawSHA!==c.regionRGBAsha||rawSHA!==c.rgbaSHA||annotations.some(a=>overlap(a,box)))return [];
  witnesses.push(await compareActualComposite(pg,{box,w,h,data},createCanvas));
 }else if(g.kind==='alpha-inclusive'){
  if(g.owners.length!==1||g.owners[0].opaque!==false||parts.length!==g.claims.length)return [];
  for(let i=0;i<parts.length;i++){if(!exactAlphaCompositedRegion(g.claims[i],g,i,parts[i].box))return [];witnesses.push(await compareActualComposite(pg,parts[i],createCanvas));}
 }else return [];
 if(witnesses.length!==g.claims.length||witnesses.some(x=>!x))return [];
 return g.claims.map((c,i)=>({...c,compositeWitness:witnesses[i]}));
}
export async function readCanonicalReviewedCompositedBatch({source,edition,open,OPS,createCanvas}={}){
 const groups=publicCompositedSourceGroups.filter(g=>g.edition===edition);
 if(!groups.length||groups.flatMap(g=>g.claims).length>3||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||typeof open!=='function'||typeof createCanvas!=='function'||!OPS||await hash(source)!==edition)return [];
 const task=open(source.slice(),{isOffscreenCanvasSupported:false,isImageDecoderSupported:false}),proved=[];
 try{const doc=await task.promise;
  for(const page of [...new Set(groups.map(g=>g.page))]){const pg=await doc.getPage(page),wait=createOptionalPdfArtworkWait();try{const positions=namedUprightRasterPlacements(await pg.getOperatorList(),OPS);for(const g of groups.filter(x=>x.page===page)){try{proved.push(...await groupProof(pg,g,positions,wait,createCanvas));}catch{/* no reading proof on any failure */}}}finally{pg.cleanup();}}
  return proved;
 }finally{await task.destroy();}
}
