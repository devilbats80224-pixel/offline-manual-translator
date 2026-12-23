import {isNativeSourceRasterCache} from './pdf-native-source-raster-cache.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';
import {createNativeStripeArchive,createNativeStripeBudget,stripeReader} from './pdf-native-raster-stripes.mjs';

const range=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
const hasRoi=(g,w,h)=>Array.isArray(g)&&g.length===4&&range(g[0],0,w-1)&&range(g[1],0,h-1)&&range(g[2],g[0]+1,w)&&range(g[3],g[1]+1,h);
const bytes=(a,len)=>a instanceof Uint8ClampedArray&&a.length===len;
const view=a=>new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
const rows=32,proofs=new WeakMap(),layers=new WeakMap();
const alphaWord=view(Uint8Array.of(0,0,0,255))[0];
const opaque=word=>((word&alphaWord)>>>0)===alphaWord;

// Exact transitive notation: where the retained/visual image has been
// independently compared to the original, storing its exterior again is
// unnecessary. Every participating PDF still paints its own entire viewport.
export async function captureNativeTransitiveScale({planes,width,height,group,mode,scale,binding,open,createCanvas,signal,sourceCache,deferPageCleanup=false}={}){
 const ownership=mode==='ownership',number=ownership?4:mode==='final'?3:0;
 if(!binding||!Object.isFrozen(binding)||![1,1.8,2.7,4,5].includes(scale)||!Array.isArray(planes)||planes.length!==number||!range(width,1,4096)||!range(height,1,4096)||
    width*height>13_000_000||!hasRoi(group,width,height)||typeof createCanvas!=='function'||signal?.aborted||
    planes.some(p=>typeof p?.page?.render!=='function'||Math.ceil(p.viewport?.width)!==width||Math.ceil(p.viewport?.height)!==height))return null;
 const [left,top,right,bottom]=group,cropWidth=right-left,cropHeight=bottom-top;
 const cache=isNativeSourceRasterCache(sourceCache)&&sourceCache.compatible({open,createCanvas})?sourceCache:null;
 const meta={sourceSha:binding.sourceSha,pageNumber:binding.pageNumber,width,height,mode,scale,group,transform:planes[0].viewport.transform};
 const budget=cache?.budget??createNativeStripeBudget(),borrowed=cache?.take(meta);
 const archive=borrowed??createNativeStripeArchive({width,height,stripeRows:rows,budget});
 if(!archive)return null;
 const readRoot=stripeReader({archive,width,height,stripeRows:rows}),regions=[];
 const root=(...args)=>closed?null:readRoot(...args);
 let active,closed=false,done=false,live=0,peak=0;
 const close=(keep=false)=>{
  if(closed)return;
  closed=true;for(const r of regions){r.release();r.pixels=null;}
  if(!keep||!cache?.keep(meta,archive))archive.close();
 };
 const cancel=()=>{try{active?.cancel();}catch{}close();};
 signal?.addEventListener('abort',cancel,{once:true});
 function createRegion(blank){
  const release=budget.reserve(cropWidth*cropHeight*4);
  if(!release)return null;
  const d={release,pixels:null,blank};regions.push(d);
  d.pixels=new Uint8Array(cropWidth*cropHeight*4);
  return d;
 }
 let retainedInk=0,changed=0,uniformExteriorComparisons=0,elidedBaselineBytes=0;
 const getRoi=({pixels},y)=>view(pixels.subarray((y-top)*cropWidth*4,(y-top+1)*cropWidth*4));
 async function render(i,visit){
  const {page,viewport}=planes[i];
  if(signal?.aborted||closed)return false;
  let canvas;
  try{
   canvas=createCanvas(width,height);live++;peak=Math.max(live,peak);
   if(canvas.width!==width||canvas.height!==height)return false;
   active=page.render({canvas,viewport,background:'white'});
   await active.promise;
   if(signal?.aborted||closed)return false;
   const context=canvas.getContext('2d',{willReadFrequently:true});
   if(!context)return false;
   // Retain the exact 32-row archive/compare geometry. Group readback
   // calls only within the existing worst-case 4096×32×4 transient cap.
   const readRows=Math.min(128,Math.max(rows,Math.floor(4096*rows/width/rows)*rows));
   for(let y=0;y<height;y+=readRows){
    if(signal?.aborted||closed)return false;
    const h=Math.min(readRows,height-y),rgba=context.getImageData(0,y,width,h).data;
    if(!bytes(rgba,width*h*4))return false;
    for(let j=0;j<h;j+=rows){
     if(signal?.aborted||closed)return false;
     const n=Math.min(rows,h-j),roi=rgba.subarray(j*width*4,(j+n)*width*4);
     if(!visit(roi,y+j,n))return false;
    }
   }
   return true;
  }finally{
   active=undefined;
   if(canvas){canvas.width=canvas.height=1;live--;}
   if(!deferPageCleanup)page.cleanup?.();
  }
 }
 // Keep for narrow proof consumers as well as full-width comparison. The
 // reference readers restore only byte relationships already proven above.
 function readRegion(r){
  return (x,y,w,h)=>{
   if(closed||!r.pixels||!range(x,0,width-1)||!range(y,0,height-1)||!range(w,1,width-x)||!range(h,1,Math.min(rows,height-y)))return null;
   const plate=r.blank?new Uint8Array(w*h*4).fill(255):root(x,y,w,h);
   if(!plate)return null;
   const l=Math.max(x,left),end=Math.min(x+w,right);
   if(end>l)for(let Y=Math.max(y,top);Y<Math.min(y+h,bottom);Y++){
    const start=((Y-top)*cropWidth+l-left)*4;
    plate.set(r.pixels.subarray(start,start+(end-l)*4),((Y-y)*w+l-x)*4);
   }
   return plate;
  };
 }
 function compareStripe(r,blank,verifyInterior,measure){
  return (rgba,y,h)=>{
   const a=view(rgba);
   // Root uniformity was witnessed by a complete scan of its independent
   // frame. Outside the target, checking every new word for exactly that
   // constant is equivalent to allocating a fresh, uniform RGBA stripe.
   const exterior=y+h<=top||y>=bottom;
   const uniform=exterior?(blank?0xffffffff:archive.uniformWord(y/rows)):undefined;
   if(uniform!==undefined){
    if(measure&&!opaque(uniform))return false;
    for(let i=0;i<a.length;i++)if(a[i]!==uniform)return false;
    if(measure==='owned-retained'&&uniform!==0xffffffff)retainedInk+=a.length;
    uniformExteriorComparisons++;
    if(!blank)elidedBaselineBytes+=rgba.byteLength;
    return true;
   }
   const before=blank?null:root(0,y,width,h);
   if(!blank&&!before)return false;
   const expected=before&&view(before);
   if(measure){
    // The original exterior must equal this independently rendered opaque
    // plane. Inside, direct comparison to the original still applies.
    let count=0;
    for(let i=0;i<a.length;i++){
     if(!opaque(a[i]))return false;
     if(measure==='owned-retained'&&a[i]!==0xffffffff)count++;
    }
    retainedInk+=count;
   }
   for(let row=0;row<h;row++){
    const Y=y+row,inside=Y>=top&&Y<bottom,a0=row*width;
    const piece=inside&&getRoi(r,Y);
    if(!inside){
     for(let k=0;k<width;k++)if(a[a0+k]!==(blank?0xffffffff:expected[a0+k]))return false;
     continue;
    }
    for(let k=0;k<left;k++)if(a[a0+k]!==(blank?0xffffffff:expected[a0+k]))return false;
    for(let k=right;k<width;k++)if(a[a0+k]!==(blank?0xffffffff:expected[a0+k]))return false;
    if(verifyInterior){
     for(let k=0;k<cropWidth;k++)if(a[a0+left+k]!==piece[k])return false;
    }else{
     piece.set(a.subarray(a0+left,a0+right));
     if(measure==='visible')
      for(let k=left;k<right;k++){
       if(!opaque(expected[a0+k]))return false;
       if(a[a0+k]!==expected[a0+k])changed++;
      }
    }
   }
   return true;
  };
 }
 try{
  if(!borrowed&&!await render(0,(a,y)=>archive.add(y/rows,a)))return null;
  const retained=createRegion(false);if(!retained)return null;
  let readers,proof;
  if(ownership){
   // R=O outside, D=O outside, D=R inside; exact equality D=R
   // everywhere may then be represented by one scoped retained reader.
   if(!await render(3,compareStripe(retained,false,false,'owned-retained'))||!await render(2,compareStripe(retained,false,true)))return null;
   const owned=createRegion(true);
   if(!owned||!await render(1,compareStripe(owned,true,false)))return null;
   const keep=readRegion(retained),own=readRegion(owned);readers=[root,own,keep,keep];
   const roi=read=>(x,y,w,h)=>read(x+left,y+top,w,h);
   const within=proveIndependentNativeInkGroup({width:cropWidth,height:cropHeight,group:[0,0,cropWidth,cropHeight],
    original:roi(root),owned:roi(own),omitted:roi(keep),retained:roi(keep)});
   if(!within)return null;
   proof=Object.freeze({changed:within.changed,retained:retainedInk});
  }else{
   // V=O outside, F=O outside, F=V inside: still a full comparison of
   // independently rendered visual and final—not a cropped assumption.
   if(!await render(1,compareStripe(retained,false,false,'visible'))||!await render(2,compareStripe(retained,false,true)))return null;
   const change=readRegion(retained);readers=[root,change,change];
   if(!changed)return null;
   proof=Object.freeze({changed});
  }
  if(signal?.aborted||closed)return null;
  done=true;
  const capture=Object.freeze({readers:Object.freeze(readers),stats:()=>({...budget.stats(),peakAppCanvases:peak,liveAppCanvases:live,uniformExteriorComparisons,elidedBaselineBytes,borrowedSourceBaseline:Boolean(borrowed)}),
   close(keepSource=false){close(keepSource===true&&ownership&&!signal?.aborted);signal?.removeEventListener('abort',cancel);}});
  proofs.set(capture,{mode,width,height,scale,binding,group:group.slice(),proof,active:()=>!closed&&!signal?.aborted});
  return capture;
 }catch{return null;}
 finally{if(!done){close();signal?.removeEventListener('abort',cancel);}}
}

// A claim only comes from the completed exact renderer/comparator on this
// particular immutable layer. A caller cannot replace readers, dimensions or
// target geometry and skip the general proof.
export function bindExactTransitiveLayer(capture,layer){
 const p=proofs.get(capture);
 if(!p?.active()||p.width!==layer?.width||p.height!==layer.height||p.scale!==layer.scale||p.binding!==layer.binding||
    !Array.isArray(layer.group)||!p.group.every((v,i)=>v===layer.group[i])||
    layer.original!==capture.readers[0])return null;
 const valid=p.mode==='ownership'?layer.owned===capture.readers[1]&&layer.omitted===capture.readers[2]&&layer.retained===capture.readers[3]:
  layer.visual===capture.readers[1]&&layer.final===capture.readers[2];
 if(!valid)return null;
 const exact=Object.freeze({...layer,group:Object.freeze(p.group.slice())});
 layers.set(exact,p);return exact;
}
export function exactTransitiveProof(layer,{mode,scale,binding}={}){
 const p=layers.get(layer);
 return p?.mode===mode&&p.scale===scale&&p.binding===binding&&p.active()?p.proof:null;
}
