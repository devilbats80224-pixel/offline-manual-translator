import {reviewedImageOwnerClaimLimit,reviewedImageOwnerClaims,compactControlAnnotationBoxes} from './public-technical-image-claim.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from './pdf-image-bounds.mjs';
import {createOptionalPdfArtworkWait} from './pdf-optional-artwork.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
export function exactReviewedImageOwnerClaim(a,b){return a?.page===b?.page&&a?.rotation===b?.rotation&&sameUprightRasterPlacement(a,b)&&a?.rgbaSHA===b?.rgbaSHA&&a?.regionRGBAsha===b?.regionRGBAsha&&JSON.stringify(a?.regionPixels)===JSON.stringify(b?.regionPixels)&&JSON.stringify(a?.compactPaint)===JSON.stringify(b?.compactPaint)&&a?.sourceGeometrySHA===b?.sourceGeometrySHA&&a?.sourceSHA===b?.sourceSHA&&a?.targetSHA===b?.targetSHA&&a?.group===b?.group&&a?.nativeRegionClear===b?.nativeRegionClear&&a?.sourceReadRotation===b?.sourceReadRotation&&JSON.stringify(a?.contextProof)===JSON.stringify(b?.contextProof)&&JSON.stringify(a?.sourceAliases)===JSON.stringify(b?.sourceAliases)&&(!a?.sourceGeometrySHA||JSON.stringify(a.sourceReadingBox)===JSON.stringify(b.sourceReadingBox));}
// Only newly scoped native-clear readings require this conservative check.
// It excludes overlapping physical native text, not matching strings, and
// is not permission to paint or to suppress a different OCR occurrence.
export function nativeImageReadingRegionClear(items,box){
 try{
  const own=(v,k)=>{const q=Object.getOwnPropertyDescriptor(v,k);if(!q||!Object.hasOwn(q,'value'))throw Error('native-source');return q.value;};
  const finiteSequence=(a,n)=>Array.isArray(a)&&a.length===n&&Reflect.ownKeys(a).length===n+1?Array.from({length:n},(_,i)=>own(a,String(i))):null;
  const z=finiteSequence(box,4);
  if(!z?.every(Number.isFinite)||z[2]<=z[0]||z[3]<=z[1]||!Array.isArray(items)||!items.length||items.length>20000||Reflect.ownKeys(items).length!==items.length+1)return false;
  for(let j=0;j<items.length;j++){
   const item=own(items,String(j)),text=own(item,'str');
   if(typeof text!=='string')return false;
   // Even a blank decoded native item may occupy source geometry.
   const tr=finiteSequence(own(item,'transform'),6),width=own(item,'width'),height=own(item,'height');
   if(!tr?.every(Number.isFinite)||!Number.isFinite(width)||width<0||!Number.isFinite(height)||height<0||height===0&&text.trim())return false;
   const [a,b,c,d,x,y]=tr,len=Math.hypot(a,b),pad=Math.max(Math.hypot(c,d),height);
   if(!len||!Number.isFinite(pad)||pad<=0)return false;
   const ex=x+a/len*width,ey=y+b/len*width;
   const bnd=[Math.min(x,ex)-pad,Math.min(y,ey)-pad,Math.max(x,ex)+pad,Math.max(y,ey)+pad];
   if(!bnd.every(Number.isFinite)||Math.min(bnd[2],z[2])>Math.max(bnd[0],z[0])&&Math.min(bnd[3],z[3])>Math.max(bnd[1],z[1]))return false;
  }
  return true;
 }catch{return false;}
}
export async function readCanonicalReviewedImageOwnerBatch({source,edition,open,OPS}={}){
 const claims=reviewedImageOwnerClaims(edition);
 if(!claims.length||claims.length>reviewedImageOwnerClaimLimit(edition)||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||typeof open!=='function'||!OPS||await hash(source)!==edition)return [];
 const task=open(source.slice(),{isOffscreenCanvasSupported:false,isImageDecoderSupported:false}),proved=[];
 try{
  const doc=await task.promise;
  for(const page of [...new Set(claims.map(x=>x.page))]){
   const pg=await doc.getPage(page),artwork=createOptionalPdfArtworkWait();
   try{
    const positions=namedUprightRasterPlacements(await pg.getOperatorList(),OPS);
    const local=claims.filter(x=>x.page===page),bulk=local.some(x=>x.sourceGeometrySHA);
    const geometry=bulk?await hash(new TextEncoder().encode(JSON.stringify([pg.view,pg.rotate]))):null;
    const annotations=bulk?await compactControlAnnotationBoxes(pg):null;
    const owners=new Map();let nativeItems;
    for(const expected of local){
     if(pg.rotate!==expected.rotation)continue;
     if(expected.sourceGeometrySHA){
      const b=expected.sourceReadingBox,[l,t,r,d]=expected.regionPixels,[x0,y0,x1,y1]=expected.anchor;
      const derived=[x0+l/expected.width*(x1-x0),y1-d/expected.height*(y1-y0),x0+r/expected.width*(x1-x0),y1-t/expected.height*(y1-y0)];
      if(geometry!==expected.sourceGeometrySHA||!annotations||!derived.every((v,i)=>Math.abs(v-b[i])<=1e-6)||
         annotations.some(a=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1])))continue;
     }
     if(expected.nativeRegionClear!==undefined){
      if(expected.nativeRegionClear!==true||![0,180].includes(expected.sourceReadRotation))continue;
      if(nativeItems===undefined)nativeItems=(await pg.getTextContent())?.items??null;
      if(!nativeImageReadingRegionClear(nativeItems,expected.sourceReadingBox))continue;
     }
     const hits=positions.filter(x=>sameUprightRasterPlacement(x,expected));
     if(hits.length!==1)continue;
     const x=hits[0];let owner=owners.get(x.operatorIndex);
     if(!owner){
      const image=await artwork.read(x.name.startsWith('g_')?pg.commonObjs:pg.objs,x.name),count=x.width*x.height;
      if(!image||image.bitmap||image.width!==x.width||image.height!==x.height||!Number.isSafeInteger(count)||count<=0||!Number.isSafeInteger(count*4))continue;
      let pixels;
      if(image.data?.length===count*4)pixels=new Uint8Array(image.data);
      else if(image.data?.length===count*3){pixels=new Uint8Array(count*4);for(let i=0;i<count;i++){pixels.set(image.data.subarray(i*3,i*3+3),i*4);pixels[i*4+3]=255;}}
      else continue;
      let opaque=true;for(let i=3;i<pixels.length;i+=4)if(pixels[i]!==255){opaque=false;break;}
      if(!opaque)continue;
      owner={pixels,rgbaSHA:await hash(pixels)};owners.set(x.operatorIndex,owner);
     }
     const {pixels,rgbaSHA}=owner;if(rgbaSHA!==expected.rgbaSHA)continue;
     if(expected.regionPixels){
      const [l,t,r,b]=expected.regionPixels;
      if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>x.width||b>x.height||r<=l||b<=t)continue;
      const w=r-l,region=new Uint8Array(w*(b-t)*4);
      for(let y=t;y<b;y++)region.set(pixels.subarray((y*x.width+l)*4,(y*x.width+r)*4),(y-t)*w*4);
      if(await hash(region)!==expected.regionRGBAsha)continue;
     }
     // New complete-context readings are still under the original opaque
     // owner path. Require the exact larger group region and every precise
     // old-fragment alias before a member can be issued. No paint authority.
     const contexts=expected.contextProof?[expected.contextProof,...(expected.sourceAliases??[])]:[];
     let contextOK=true;
     for(const c of contexts){
      const [l,t,r,b]=c.pixels??[],a=c.box,[x0,y0,x1,y1]=expected.anchor;
      if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>x.width||b>x.height||r<=l||b<=t||!Array.isArray(a)||a.length!==4){contextOK=false;break;}
      const derived=[x0+l/x.width*(x1-x0),y1-b/x.height*(y1-y0),x0+r/x.width*(x1-x0),y1-t/x.height*(y1-y0)];
      if(!derived.every((v,i)=>Math.abs(v-a[i])<=1e-6)||!annotations||annotations.some(z=>Math.min(z[2],a[2])>Math.max(z[0],a[0])&&Math.min(z[3],a[3])>Math.max(z[1],a[1]))){contextOK=false;break;}
      const w=r-l,region=new Uint8Array(w*(b-t)*4);
      for(let y=t;y<b;y++)region.set(pixels.subarray((y*x.width+l)*4,(y*x.width+r)*4),(y-t)*w*4);
      if(await hash(region)!==c.rgbaSHA||(c.source!==undefined&&await hash(new TextEncoder().encode(c.source))!==c.sourceSHA)){contextOK=false;break;}
     }
     if(!contextOK)continue;
     let compactBackdrop;
     if(expected.compactPaint){
      const c=expected.compactPaint,[l,t,r,b]=c.pixels;
      if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>x.width||b>x.height||r<=l||b<=t)continue;
      const w=r-l,region=new Uint8Array(w*(b-t)*4),edges=new Uint8Array((b-t)*6);
      for(let y=t;y<b;y++){
       region.set(pixels.subarray((y*x.width+l)*4,(y*x.width+r)*4),(y-t)*w*4);
       edges.set(pixels.subarray((y*x.width+l)*4,(y*x.width+l)*4+3),(y-t)*6);
       edges.set(pixels.subarray((y*x.width+r-1)*4,(y*x.width+r-1)*4+3),(y-t)*6+3);
      }
      if(await hash(region)!==c.pixelSHA||await hash(edges)!==c.edgeSHA)continue;
      compactBackdrop=Array.from(edges);
     }
     proved.push({...expected,anchor:expected.anchor.slice(),...(compactBackdrop?{compactBackdrop}:{})});
    }
   }finally{pg.cleanup();}
  }
  return proved;
 }finally{await task.destroy();}
}
