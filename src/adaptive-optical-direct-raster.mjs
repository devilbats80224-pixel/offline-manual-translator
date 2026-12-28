// Independently copied target raster experiment. No paint authority.
import {PDFRawStream,PDFRef,PDFName,PDFNumber,PDFArray} from 'pdf-lib';
import {equalReviewedFixedBytes,reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {Unzlib} from 'fflate';
const N=PDFName.of;
function boundedInflate(raw,n){const out=new Uint8Array(n);let pos=0,done=false;const inflate=new Unzlib((chunk,final)=>{if(done||pos+chunk.length>n)throw Error('image-decode-bound');out.set(chunk,pos);pos+=chunk.length;done=final;});for(let i=0;i<raw.length;i+=1024)inflate.push(raw.subarray(i,Math.min(i+1024,raw.length)),i+1024>=raw.length);return done&&pos===n?out:null;}
function simple(doc,ref,mask=false){
 const r=ref instanceof PDFRef?doc.context.lookup(ref):null;if(!(r instanceof PDFRawStream))return null;
 const d=r.dict,get=k=>d.get(N(k)),keys=d.keys().map(String),expected=['/Type','/Subtype','/Width','/Height','/Length','/Filter','/ColorSpace','/BitsPerComponent'];
 if(!mask&&get('SMask')!==undefined)expected.push('/SMask');
 // PDF-lib's PNG SMask explicitly encodes the default grayscale mapping.
 // Only exact [0 1] on the mask is equivalent to omission; never accept
 // an inverted/custom mapping or Decode on the RGB carrier.
 if(mask&&get('Decode')!==undefined){const v=get('Decode');if(!(v instanceof PDFArray)||v.size()!==2||!(v.get(0) instanceof PDFNumber)||!(v.get(1) instanceof PDFNumber)||v.get(0).asNumber()!==0||v.get(1).asNumber()!==1)return null;expected.push('/Decode');}
 if(keys.length!==expected.length||keys.some(k=>!expected.includes(k))||String(get('Type'))!=='/XObject'||String(get('Subtype'))!=='/Image'||String(get('Filter'))!=='/FlateDecode'||String(get('ColorSpace'))!==(mask?'/DeviceGray':'/DeviceRGB')||!(get('BitsPerComponent') instanceof PDFNumber)||get('BitsPerComponent').asNumber()!==8)return null;
 const w=get('Width'),h=get('Height'),l=get('Length'),raw=r.getContents();if(!(w instanceof PDFNumber)||!(h instanceof PDFNumber)||!(l instanceof PDFNumber)||l.asNumber()!==raw.length||!reviewedFixedBytes(raw)||!raw.length||raw.length>4*1024*1024)return null;
 const width=w.asNumber(),height=h.asNumber(),n=width*height;if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||n>300000)return null;
 return {r,raw,width,height,n,mask:get('SMask')};
}
export function readExactAdaptiveOpticalRaster(source,sourceRef,copy,copyRef){
 try{
  const a=simple(source,sourceRef),b=simple(copy,copyRef);
  if(!a||!b||a.width!==b.width||a.height!==b.height||!equalReviewedFixedBytes(a.raw,b.raw)||(a.mask===undefined)!==(b.mask===undefined))return null;
  let alpha=null;if(a.mask!==undefined){const am=simple(source,a.mask,true),bm=simple(copy,b.mask,true);if(!am||!bm||am.width!==a.width||am.height!==a.height||bm.width!==b.width||bm.height!==b.height||!equalReviewedFixedBytes(am.raw,bm.raw))return null;alpha=boundedInflate(bm.raw,b.n);if(!alpha)return null;}
  const rgb=boundedInflate(b.raw,b.n*3);if(!rgb)return null;
  const rgba=new Uint8ClampedArray(b.n*4);for(let i=0;i<b.n;i++){rgba[i*4]=rgb[i*3];rgba[i*4+1]=rgb[i*3+1];rgba[i*4+2]=rgb[i*3+2];rgba[i*4+3]=alpha?alpha[i]:255;}return {width:b.width,height:b.height,rgba};
 }catch{return null;}
}
// Pinned PDF.js6.5.438 axis-aligned integer destination and image half
// reduction. Actual combined-page pixel parity remains mandatory.
export function drawExactAdaptiveOpticalRaster({raster,tile,viewport,canvas,createCanvas,background,pixelRatio}={}){
 const owned=[];try{
  const {width,height,rgba}=raster??{},t=viewport?.transform,w=canvas?.width,h=canvas?.height;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>300000||!reviewedFixedBytes(rgba,true)||rgba.length!==width*height*4||tile?.width!==width||tile?.height!==height||!Array.isArray(tile.box)||tile.box.length!==4||!tile.box.every(Number.isFinite)||!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[3]!==-t[0]||t[1]!==0||t[2]!==0||!Number.isFinite(pixelRatio)||pixelRatio<=0||!Array.isArray(background)||background.length!==4||background[3]!==255||background.some(v=>!Number.isInteger(v)||v<0||v>255)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000)return null;
  const [x,y,r,u]=tile.box;if(Math.abs(r-x-width/4)>1e-6||Math.abs(u-y-height/4)>1e-6)return null;
  const ctx=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();if(!ctx||attrs?.alpha!==true||attrs.colorSpace!=='srgb'||ctx!==canvas.getContext('2d'))return null;
  const make=(cw,ch)=>{const c=createCanvas(cw,ch);if(!c||c===canvas||owned.includes(c)||c.width!==cw||c.height!==ch)throw Error('canvas');owned.push(c);const g=c.getContext('2d',{willReadFrequently:true});if(!g||g.getContextAttributes?.().alpha!==true||g.getContextAttributes?.().colorSpace!=='srgb')throw Error('context');return {c,g};};
  let {c,g}=make(width,height);const data=g.createImageData(width,height);data.data.set(rgba);g.putImageData(data,0,0);
  const s=t[0],dx=s/4,dy=s/4;let pw=width,ph=height,ws=Math.max(1/dx,1),hs=Math.max(1/dy,1);
  while(ws>2&&pw>1||hs>2&&ph>1){let nw=pw,nh=ph;if(ws>2&&pw>1){nw=Math.ceil(pw/2);ws/=pw/nw;}if(hs>2&&ph>1){nh=Math.ceil(ph/2);hs/=ph/nh;}const next=make(nw,nh);next.g.drawImage(c,0,0,pw,ph,0,0,nw,nh);c=next.c;pw=nw;ph=nh;}
  const left=Math.round(x*s+t[4]),top=Math.round(-u*s+t[5]),right=Math.round(r*s+t[4]),bottom=Math.round(-y*s+t[5]),dw=Math.abs(right-left)||1,dh=Math.abs(bottom-top)||1;
  if(left<0||top<0||left+dw>w||top+dh>h)return null;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgb('+background.slice(0,3).join(',')+')';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=dx<=Math.fround(pixelRatio*4/3)&&dy<=Math.fround(pixelRatio*4/3);ctx.drawImage(c,0,0,pw,ph,left,top,dw,dh);return ctx.getImageData(0,0,w,h).data;
 }catch{return null;}finally{for(const c of owned)c.width=c.height=1;}
}
