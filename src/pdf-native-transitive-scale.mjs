import {isNativeSourceRasterCache} from './pdf-native-source-raster-cache.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';
import {allNativeWordsEqual,compareNativeWordRange,createNativeStripeArchive,createNativeStripeBudget,stripeReader} from './pdf-native-raster-stripes.mjs';

const range=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
const hasRoi=(g,w,h)=>Array.isArray(g)&&g.length===4&&range(g[0],0,w-1)&&range(g[1],0,h-1)&&range(g[2],g[0]+1,w)&&range(g[3],g[1]+1,h);
const bytes=(a,len)=>a instanceof Uint8ClampedArray&&a.length===len;
const view=a=>new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4);
const rows=32,proofs=new WeakMap(),layers=new WeakMap();
const alphaWord=view(Uint8Array.of(0,0,0,255))[0];
const opaque=word=>((word&alphaWord)>>>0)===alphaWord;
// Optional private cache encoding of an already decoded, independently
// captured source stripe. Every white word is actually examined; all
// other raw RGBA words and their exact run positions are retained. No
// renderer/geometry/source identity changes and no extra arena allocation.
function packDecodedRuns(raw,arena){
 const words=view(raw),packed=view(arena),limit=Math.min(packed.length,Math.floor(words.length/2));
 let i=0,at=0;
 while(i<words.length){
  while(i<words.length&&words[i]===0xffffffff)i++;
  if(i===words.length)break;
  const start=i;
  while(i<words.length&&words[i]!==0xffffffff){
   i++;if(at+2+i-start>limit)return 0;
  }
  packed[at++]=start;packed[at++]=i-start;
  packed.set(words.subarray(start,i),at);at+=i-start;
 }
 return at*4;
}
function unpackDecodedRuns(packed,raw){
 const words=view(raw),encoded=view(packed);let at=0,end=0;
 words.fill(0xffffffff);
 while(at<encoded.length){
  if(at+2>encoded.length)return false;
  const start=encoded[at++],length=encoded[at++];
  if(start<end||length===0||start+length>words.length||at+length>encoded.length)return false;
  words.set(encoded.subarray(at,at+length),start);at+=length;end=start+length;
 }
 return at===encoded.length;
}

// Exact transitive notation: where the retained/visual image has been
// independently compared to the original, storing its exterior again is
// unnecessary. Every participating PDF still paints its own entire viewport.
export async function captureNativeTransitiveScale({planes,width,height,group,mode,scale,binding,open,createCanvas,signal,sourceCache,deferPageCleanup=false,timing=false}={}){
 const ownership=mode==='ownership',number=ownership?4:mode==='final'?3:0;
 if(!binding||!Object.isFrozen(binding)||![1,1.8,2.7,4,5].includes(scale)||!Array.isArray(planes)||planes.length!==number||!Number.isSafeInteger(width)||width<=0||!Number.isSafeInteger(height)||height<=0||
    !Number.isSafeInteger(width*height*4)||!hasRoi(group,width,height)||typeof createCanvas!=='function'||signal?.aborted||
    planes.some(p=>typeof p?.page?.render!=='function'||Math.ceil(p.viewport?.width)!==width||Math.ceil(p.viewport?.height)!==height))return null;
 const [left,top,right,bottom]=group,cropWidth=right-left,cropHeight=bottom-top;
 const cache=isNativeSourceRasterCache(sourceCache)&&sourceCache.compatible({open,createCanvas})?sourceCache:null;
 const meta={sourceSha:binding.sourceSha,pageNumber:binding.pageNumber,width,height,mode,scale,group,transform:planes[0].viewport.transform};
 // Account for the entire exact original, independently stored ROI planes,
 // and the largest single comparison stripe. Retained optional cache leases
 // still evict if needed; no new source render or lowered resolution.
 const rawBytes=width*height*4,cropBytes=cropWidth*cropHeight*4;
 const capacity=rawBytes+cropBytes*(number-1)+width*Math.min(rows,height)*4*3;
 if(!Number.isSafeInteger(capacity))return null;
 const budget=cache?.budget??createNativeStripeBudget(undefined,{adaptive:true});
 if(!budget.ensureCapacity(capacity)&&!cache)return null;
 const borrowed=cache?.take(meta);
 const archive=borrowed??createNativeStripeArchive({width,height,stripeRows:rows,budget});
 if(!archive)return null;
 const readRoot=stripeReader({archive,width,height,stripeRows:rows}),regions=[];
 const root=(...args)=>{if(closed)return null;if(timing!==true)return readRoot(...args);const started=clock();try{return readRoot(...args);}finally{baselineReadMs+=clock()-started;}};
 let active,closed=false,done=false,live=0,peak=0,baselineScratch=null,releaseBaselineScratch;
 let reusedBaselineStripeReads=0,baselineStripeScratchAllocations=0,pairedBaselineHits=0,pairedBaselineBytes=0,pairedPackedHits=0,pairedPackedBytes=0;
 let pairedArena=null,releasePairedArena,pairedAt=0,firstComparison=true;
 const pairedStripes=new Map();
 const dropBaselineScratch=()=>{
  pairedStripes.clear();pairedArena=null;releasePairedArena?.();releasePairedArena=undefined;
  baselineScratch=null;releaseBaselineScratch?.();releaseBaselineScratch=undefined;
 };
 // One exact private stripe scratch, reserved against the same shared
 // archive budget. If not enough idle capacity, retain the old reader.
 const prepareBaselineScratch=()=>{
  const n=width*Math.min(rows,height)*4,release=budget.reserve(n);if(!release)return;
  try{baselineScratch=new Uint8Array(n);releaseBaselineScratch=release;baselineStripeScratchAllocations++;}catch{release();}
 };
 // The two independently rendered comparison planes read the same
 // immutable original archive. Keep a small exact decoded prefix of its
 // nonuniform stripes only in otherwise-idle budget. Reserve the entire
 // existing maximum 6 MiB comparison readback headroom first, so this
 // cannot reduce its batch size or evict any source-cache lease.
 const preparePairedArena=()=>{
  if(!baselineScratch)return;
  const {bytes:held,limit}=budget.stats(),n=Math.floor(Math.min(width*height*4,2*1024*1024,Math.max(0,limit-held-6*1024*1024))/4)*4;
  if(n<width*Math.min(rows,height)*4)return;
  const release=budget.reserve(n);if(!release)return;
  try{pairedArena=new Uint8Array(n);releasePairedArena=release;pairedBaselineBytes=n;}catch{release();}
 };
 const baselineStripe=(y,h)=>{
  const key=y/rows,n=width*h*4,cached=pairedStripes.get(key);
  if(cached){
   if(cached.run){
    if(cached.length!==n||!baselineScratch)return null;
    const started=clock(),out=baselineScratch.subarray(0,n);
    try{
     if(!unpackDecodedRuns(cached.run,out))return null;
     pairedBaselineHits++;pairedPackedHits++;return out;
    }finally{if(timing===true)baselineReadMs+=clock()-started;}
   }
   if(cached.byteLength!==n)return null;pairedBaselineHits++;return cached;
  }
  if(!baselineScratch)return root(0,y,width,h);
  const pack=firstComparison&&pairedArena&&n>=128*1024&&pairedArena.length-pairedAt>=12;
  const retain=!pack&&firstComparison&&pairedArena&&pairedAt+n<=pairedArena.length;
  const started=clock(),out=retain?pairedArena.subarray(pairedAt,pairedAt+n):baselineScratch.subarray(0,n);
  try{
   if(!archive.readInto(key,out))return null;
   reusedBaselineStripeReads++;
   if(pack){
    const free=pairedArena.subarray(pairedAt),packed=packDecodedRuns(out,free);
    if(packed){
     pairedStripes.set(key,{run:free.subarray(0,packed),length:n});pairedAt+=packed;pairedPackedBytes+=packed;
    }else if(free.length>=n){
     const exact=free.subarray(0,n);exact.set(out);pairedStripes.set(key,exact);pairedAt+=n;
    }
   }else if(retain){pairedStripes.set(key,out);pairedAt+=n;}
   return out;
  }
  finally{if(timing===true)baselineReadMs+=clock()-started;}
 };
 const close=(keep=false)=>{
  if(closed)return;
  closed=true;dropBaselineScratch();for(const r of regions){r.release();r.pixels=null;}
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
 let retainedInk=0,changed=0,uniformExteriorComparisons=0,elidedBaselineBytes=0,elidedInteriorBaselineReads=0,pairedExteriorBatchCalls=0;
 let renderMs=0,readbackMs=0,compareMs=0,renderedPlanes=0;
 let archiveAddMs=0,baselineReadMs=0,exteriorCompareMs=0,interiorCompareMs=0,roiMaterializeMs=0;
 const clock=()=>timing===true?performance.now():0;
 const getRoi=({pixels},y)=>view(pixels.subarray((y-top)*cropWidth*4,(y-top+1)*cropWidth*4));
 async function render(i,visit){
  const {page,viewport}=planes[i];
  if(signal?.aborted||closed)return false;
  let canvas;
  try{
   canvas=createCanvas(width,height);live++;peak=Math.max(live,peak);
   if(canvas.width!==width||canvas.height!==height)return false;
   // Canvas context creation options are immutable after first getContext.
   // PDF.js obtains the 2D context during render; opt in before it does so.
   // The same full-size destination and independently rendered RGBA words
   // are still used, with no changed geometry, scales or stripe budget.
   const context=canvas.getContext('2d',{willReadFrequently:true});
   if(!context)return false;
   const started=clock();active=page.render({canvas,viewport,background:'white'});
   await active.promise;if(timing===true){renderMs+=clock()-started;renderedPlanes++;}
   if(signal?.aborted||closed)return false;
   // The source archive stores fixed 32-row stripes regardless of how many
   // fresh rows were read in one call. Reserve only otherwise idle budget
   // for larger readback. While archiving an original plane, keep a second
   // full raw-batch allowance for the worst-case uncompressed archive rows.
   // Thus the scratch itself cannot force source-cache eviction or displace
   // any previously accepted source baseline.
   const readRows=Math.min(128,Math.max(rows,Math.floor(4096*rows/width/rows)*rows));
   for(let y=0;y<height;){
    if(signal?.aborted||closed)return false;
    let h=Math.min(readRows,height-y),release;
    const {bytes:held,limit}=budget.stats();
    // At high scales each platform readback incurs a synchronous canvas
    // transfer. Retain the original double-headroom rule for source
    // archive writes in the unchanged 8 MiB budget. No extra canvas,
    // eviction, or skipped pixels.
    // None of the comparison planes add archive rows. Use
    // up to 6 MiB of the same idle 8 MiB budget, reserving room for one
    // decoded aligned stripe used by the exact comparator. The original
    // plane retains the 4 MiB/double-headroom rule; no idle lease is evicted.
    const comparison=i!==0;
    const available=comparison
     ?Math.min(6*1024*1024,Math.max(0,limit-held-(baselineScratch?0:width*rows*4)))
     :Math.min(4*1024*1024,Math.floor((limit-held)/(i===0?2:1)));
    const candidate=Math.min(1024,Math.floor(available/(width*4*rows))*rows,height-y);
    // No await/callback between the headroom observation and reserve.
    // Original archive.add can reserve at most one raw stripe per stripe,
    // totaling no more than the already reserved equal-sized allowance.
    if(candidate>h){
     release=budget.reserve(width*candidate*4);
     if(release)h=candidate;
    }
    try{
     const readStart=clock(),rgba=context.getImageData(0,y,width,h).data;
     if(timing===true)readbackMs+=clock()-readStart;
     const compareStart=clock();
     if(!bytes(rgba,width*h*4))return false;
     for(let j=0;j<h;j+=rows){
      if(signal?.aborted||closed)return false;
      const n=Math.min(rows,h-j),roi=rgba.subarray(j*width*4,(j+n)*width*4);
      if(!visit(roi,y+j,n))return false;
     }
     if(timing===true)compareMs+=clock()-compareStart;
    }finally{release?.();}
    y+=h;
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
  const materialize=(x,y,w,h)=>{
   if(closed||!r.pixels||!range(x,0,width-1)||!range(y,0,height-1)||!range(w,1,width-x)||!range(h,1,Math.min(rows,height-y)))return null;
   // An entirely contained region was independently captured already;
   // every returned byte would otherwise overwrite its decoded baseline
   // (or synthetic white backing). Copy the exact region directly. Never
   // use this branch for partial/outside requests.
   if(x>=left&&x+w<=right&&y>=top&&y+h<=bottom){
    const out=new Uint8Array(w*h*4);
    for(let row=0;row<h;row++){
     const start=((y+row-top)*cropWidth+x-left)*4;
     out.set(r.pixels.subarray(start,start+w*4),row*w*4);
    }
    if(!r.blank)elidedInteriorBaselineReads++;
    return out;
   }
   const plate=r.blank?new Uint8Array(w*h*4).fill(255):root(x,y,w,h);
   if(!plate)return null;
   const l=Math.max(x,left),end=Math.min(x+w,right);
   if(end>l)for(let Y=Math.max(y,top);Y<Math.min(y+h,bottom);Y++){
    const start=((Y-top)*cropWidth+l-left)*4;
    plate.set(r.pixels.subarray(start,start+(end-l)*4),((Y-y)*w+l-x)*4);
   }
   return plate;
  };
  return timing!==true?materialize:(...args)=>{const started=clock(),prior=baselineReadMs;try{return materialize(...args);}finally{roiMaterializeMs+=Math.max(0,clock()-started-(baselineReadMs-prior));}};
 }
 function compareStripe(r,blank,verifyInterior,measure){
  return (rgba,y,h)=>{
   const a=view(rgba);
   // Root uniformity was witnessed by a complete scan of its independent
   // frame. Outside the target, checking every new word for exactly that
   // constant is equivalent to allocating a fresh, uniform RGBA stripe.
   const exterior=y+h<=top||y>=bottom;
   const uniform=blank?0xffffffff:archive.uniformWord(y/rows);
   if(exterior&&uniform!==undefined){
    if(measure&&!opaque(uniform))return false;
    const started=clock(),equal=allNativeWordsEqual(a,uniform);if(timing===true)exteriorCompareMs+=clock()-started;
    if(!equal)return false;
    if(measure==='owned-retained'&&uniform!==0xffffffff)retainedInk+=a.length;
    uniformExteriorComparisons++;
    if(!blank)elidedBaselineBytes+=rgba.byteLength;
    return true;
   }
   // A uniform archive stripe intersecting the target has the same
   // exact constant evidence as an exterior-only stripe. No full source
   // RGBA allocation is needed merely to obtain that expected word.
   const before=uniform===undefined?baselineStripe(y,h):null;
   if(uniform===undefined&&!before)return false;
   const expected=before&&view(before);
   if(!blank&&uniform!==undefined)elidedBaselineBytes+=rgba.byteLength;
   if(exterior&&expected){
    // Entire stripe lies outside replacement. Compare contiguous ranges
    // once instead of one callback/timer per row, with the identical
    // opacity and exact retained-ink requirements for this plane.
    const started=clock(),ink=compareNativeWordRange(a,expected,0,a.length,measure?alphaWord:0,measure==='owned-retained');
    if(timing===true)exteriorCompareMs+=clock()-started;
    if(ink===null)return false;
    retainedInk+=ink;pairedExteriorBatchCalls++;return true;
   }
   // Fuse the measured-plane opacity/ink scan with the already required
   // exact exterior comparisons. Each fresh pixel is checked once per
   // required relation; retained counts still include the entire viewport.
   function checkExteriorWords(start,end){
    if(uniform!==undefined){
     if(measure&&!opaque(uniform)||!allNativeWordsEqual(a.subarray(start,end),uniform))return false;
     if(measure==='owned-retained'&&uniform!==0xffffffff)retainedInk+=end-start;
     return true;
    }
    const ink=compareNativeWordRange(a,expected,start,end,measure?alphaWord:0,measure==='owned-retained');
    if(ink===null)return false;
    retainedInk+=ink;
    return true;
   }
   const exteriorWords=timing!==true?checkExteriorWords:(start,end)=>{const started=clock();try{return checkExteriorWords(start,end);}finally{exteriorCompareMs+=clock()-started;}};
   for(let row=0;row<h;row++){
    const Y=y+row,inside=Y>=top&&Y<bottom,a0=row*width;
    if(!inside){if(!exteriorWords(a0,a0+width))return false;continue;}
    if(!exteriorWords(a0,a0+left)||!exteriorWords(a0+right,a0+width))return false;
    const started=clock(),piece=getRoi(r,Y);
    let materialized=0;
    if(verifyInterior){
     for(let k=0;k<cropWidth;k++)if(a[a0+left+k]!==piece[k])return false;
    }else{
     const began=clock();piece.set(a.subarray(a0+left,a0+right));if(timing===true){materialized=clock()-began;roiMaterializeMs+=materialized;}
     if(measure==='owned-retained'){
      for(let k=left;k<right;k++){const word=a[a0+k];if(!opaque(word))return false;if(word!==0xffffffff)retainedInk++;}
     }else if(measure==='visible'){
      for(let k=left;k<right;k++){const word=a[a0+k],beforeWord=uniform===undefined?expected[a0+k]:uniform;if(!opaque(word)||!opaque(beforeWord))return false;if(word!==beforeWord)changed++;}
     }
    }
    if(timing===true)interiorCompareMs+=Math.max(0,clock()-started-materialized);
   }
   return true;
  };
 }
 try{
  if(!borrowed&&!await render(0,(a,y)=>{if(timing!==true)return archive.add(y/rows,a);const started=clock();try{return archive.add(y/rows,a);}finally{archiveAddMs+=clock()-started;}}))return null;
  const retained=createRegion(false);if(!retained)return null;
  prepareBaselineScratch();preparePairedArena();
  let readers,proof;
  if(ownership){
   // R=O outside, D=O outside, D=R inside; exact equality D=R
   // everywhere may then be represented by one scoped retained reader.
   if(!await render(3,compareStripe(retained,false,false,'owned-retained')))return null;
   firstComparison=false;
   if(!await render(2,compareStripe(retained,false,true)))return null;
   dropBaselineScratch(); // Owned exterior is independently white; no source decode required.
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
   if(!await render(1,compareStripe(retained,false,false,'visible')))return null;
   firstComparison=false;
   if(!await render(2,compareStripe(retained,false,true)))return null;
   dropBaselineScratch();
   const change=readRegion(retained);readers=[root,change,change];
   if(!changed)return null;
   proof=Object.freeze({changed});
  }
  if(signal?.aborted||closed)return null;
  done=true;
  const capture=Object.freeze({readers:Object.freeze(readers),stats:()=>({...budget.stats(),peakAppCanvases:peak,liveAppCanvases:live,uniformExteriorComparisons,elidedBaselineBytes,elidedInteriorBaselineReads,pairedExteriorBatchCalls,reusedBaselineStripeReads,baselineStripeScratchAllocations,pairedBaselineHits,pairedBaselineBytes,pairedPackedHits,pairedPackedBytes,borrowedSourceBaseline:Boolean(borrowed),...(timing===true?{timing:{renderedPlanes,renderMs:Math.round(renderMs),readbackMs:Math.round(readbackMs),compareMs:Math.round(compareMs),archiveAddMs:Math.round(archiveAddMs),baselineReadMs:Math.round(baselineReadMs),exteriorCompareMs:Math.round(exteriorCompareMs),interiorCompareMs:Math.round(interiorCompareMs),roiMaterializeMs:Math.round(roiMaterializeMs)}}:{})}),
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
