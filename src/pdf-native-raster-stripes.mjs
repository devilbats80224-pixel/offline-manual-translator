// Lossless in-process stripe backing for sequential renderer comparisons.
// Never treat source PDFs, external encodings, or digest equality as pixel
// evidence. Inflate only bytes produced here with known exact output lengths.
import {zlibSync,unzlibSync} from 'fflate';
import {reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';

const size=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const preferredArchiveBytes=8*1024*1024;
// Exact comparison over every RGBA word. Eight-word batches reduce
// per-pixel branch overhead; OR of XORs is zero exactly when ALL eight
// words match. Tail words are checked individually. No hash/tolerance.
export function allNativeWordsEqual(words,word){
 if(!(words instanceof Uint32Array)||!Number.isInteger(word)||word<0||word>0xffffffff)return false;
 let i=0;const end=words.length;
 for(;i+8<=end;i+=8){
  if(((words[i]^word)|(words[i+1]^word)|(words[i+2]^word)|(words[i+3]^word)|
      (words[i+4]^word)|(words[i+5]^word)|(words[i+6]^word)|(words[i+7]^word))!==0)return false;
 }
 for(;i<end;i++)if(words[i]!==word)return false;
 return true;
}
// Exact whole-range comparison. Each block covers eight actual RGBA
// words; opacity uses the common channel mask and retained ink is counted
// from those same independently rendered words, never an approximate hash.
export function compareNativeWordRange(a,b,start,end,alphaMask,countInk){
 if(!(a instanceof Uint32Array)||!(b instanceof Uint32Array)||a.length!==b.length||
    !size(start,0,a.length)||!size(end,start,a.length)||!size(alphaMask,0,0xffffffff)||typeof countInk!=='boolean')return null;
 let ink=0,i=start;
 for(;i+8<=end;i+=8){
  const a0=a[i],a1=a[i+1],a2=a[i+2],a3=a[i+3],a4=a[i+4],a5=a[i+5],a6=a[i+6],a7=a[i+7];
  if(((a0^b[i])|(a1^b[i+1])|(a2^b[i+2])|(a3^b[i+3])|(a4^b[i+4])|(a5^b[i+5])|(a6^b[i+6])|(a7^b[i+7]))!==0||
     ((a0&a1&a2&a3&a4&a5&a6&a7&alphaMask)>>>0)!==alphaMask)return null;
  if(countInk)ink+=(a0!==0xffffffff)+(a1!==0xffffffff)+(a2!==0xffffffff)+(a3!==0xffffffff)+(a4!==0xffffffff)+(a5!==0xffffffff)+(a6!==0xffffffff)+(a7!==0xffffffff);
 }
 for(;i<end;i++){const word=a[i];if(word!==b[i]||((word&alphaMask)>>>0)!==alphaMask)return null;if(countInk&&word!==0xffffffff)ink++;}
 return ink;
}
const nativeStripeBudgets=new WeakSet();
export function createNativeStripeBudget(limit=preferredArchiveBytes,{adaptive=false}={}){
 if(!size(limit,1,Number.MAX_SAFE_INTEGER))return null;
 let bytes=0,peak=0;
 const budget=Object.freeze({
  ensureCapacity(n){if(!size(n,1,Number.MAX_SAFE_INTEGER))return false;if(adaptive)limit=Math.max(limit,n);return n<=limit;},
  reserve(n){
   if(!size(n,1,limit)||bytes+n>limit)return null;
   bytes+=n;peak=Math.max(peak,bytes);
   let held=true;
   return ()=>{if(held){held=false;bytes-=n;}};
  },
  stats(){return {bytes,peak,limit};}
 });
 nativeStripeBudgets.add(budget);return budget;
}
export function createNativeStripeArchive({width,height,stripeRows=32,budget}={}){
 if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(width*height*4)||
    !size(stripeRows,1,32)||typeof budget?.reserve!=='function')return null;
 const total=Math.ceil(height/stripeRows),rows=new Map();
 let closed=false;
 function geometry(index){
  if(!size(index,0,total-1))return null;
  const row=index*stripeRows,h=Math.min(stripeRows,height-row);
  return {row,height:h,bytes:width*h*4};
 }
 // Lossless compact backing for a stripe whose first RGBA word is
 // representative of almost all pixels. Admission is a storage/time
 // optimization only: every word is checked, and every differing word
 // is kept with its exact index and value. Dense/unaligned stripes retain
 // the same previous lossless codec. Never evict prior evidence for the
 // sake of this optional representation.
 function compact(index,rgba,g){
  if(!reviewedFixedBytes(rgba,rgba instanceof Uint8ClampedArray)||rgba.byteOffset%4!==0)return null;
  const words=new Uint32Array(rgba.buffer,rgba.byteOffset,g.bytes/4),word=words[0];
  if(allNativeWordsEqual(words,word)){
   const release=budget.reserve(4);
   if(typeof release!=='function')return false;
   rows.set(index,{uniform:word,release,length:g.bytes});return true;
  }
  // Only a genuine local budget can supply the pure occupancy read.
  // A foreign reserve/stats adapter takes the prior codec; no callback
  // may mutate the source before the optional sparse snapshot.
  if(!nativeStripeBudgets.has(budget))return null;
  const stats=budget.stats();
  if(!stats||!size(stats.bytes,0,stats.limit)||!size(stats.limit,1,Number.MAX_SAFE_INTEGER))return null;
  const maximum=Math.min(1024,Math.floor(words.length/64),Math.floor((stats.limit-stats.bytes-4)/8));let count=0;
  if(maximum<1||!reviewedFixedBytes(rgba,rgba instanceof Uint8ClampedArray)||words[0]!==word)return null;
  // No callbacks or await between the complete count and snapshot. Exact
  // fixed storage cannot be shared/resized, and the snapshot fits the
  // already observed free backing budget. Reserve before publication.
  for(let i=0;i<words.length;i++)if(words[i]!==word&&++count>maximum)return null;
  if(!count)return null;
  const needed=4+count*8;
  let exceptions;
  try{
   exceptions=new Uint32Array(count*2);let at=0;
   for(let i=0;i<words.length;i++)if(words[i]!==word){exceptions[at++]=i;exceptions[at++]=words[i];}
   if(at!==exceptions.length)return null;
  }catch{return null;}
  const release=budget.reserve(needed);if(typeof release!=='function')return null;
  rows.set(index,{baseWord:word,exceptions,release,length:g.bytes});return true;
 }
 function restoreSparse(stripe,out){
  const words=new Uint32Array(out.buffer,out.byteOffset,out.byteLength/4).fill(stripe.baseWord);
  for(let i=0;i<stripe.exceptions.length;i+=2)words[stripe.exceptions[i]]=stripe.exceptions[i+1];
  return out;
 }
 function add(index,rgba){return store(index,rgba);}
 function store(index,rgba,packed,compactChecked=false){
  if(closed||rows.has(index)||!(rgba instanceof Uint8Array||rgba instanceof Uint8ClampedArray))return false;
  const g=geometry(index);
  if(!g||rgba.byteLength!==g.bytes)return false;
  if(!compactChecked){const candidate=compact(index,rgba,g);if(candidate!==null)return candidate;}
  const raw=new Uint8Array(rgba);
  // undefined requests the previous synchronous codec; null is exact raw fallback.
  if(packed===undefined)packed=zlibSync(raw,{level:1});
  const compressed=packed!==null&&packed.byteLength<raw.byteLength;
  const bytes=compressed?packed:raw,release=budget.reserve(bytes.byteLength);
  if(typeof release!=='function')return false;
  rows.set(index,{bytes,release,compressed,length:g.bytes});return true;
 }
 function read(index,{consume=false}={}){
  const stripe=closed?null:rows.get(index);
  if(!stripe)return null;
  try{
   if(stripe.uniform!==undefined){
    const words=new Uint32Array(stripe.length/4).fill(stripe.uniform);
    return new Uint8Array(words.buffer);
   }
   if(stripe.exceptions)return restoreSparse(stripe,new Uint8Array(stripe.length));
   if(!stripe.compressed)return stripe.bytes.slice();
   const out=unzlibSync(stripe.bytes,{out:new Uint8Array(stripe.length)});
   return out.byteLength===stripe.length?out:null;
  }catch{return null;}
  finally{if(consume){rows.delete(index);stripe.release();}}
 }
 // The caller owns a private, budget-accounted fixed scratch buffer.
 // Never return archive storage, and never retain the caller's output.
 function readInto(index,out){
  const stripe=closed?null:rows.get(index);
  if(!stripe||!(out instanceof Uint8Array)||out.byteLength!==stripe.length||out.byteOffset%4)return false;
  try{
   if(stripe.uniform!==undefined){new Uint32Array(out.buffer,out.byteOffset,out.byteLength/4).fill(stripe.uniform);return true;}
   if(stripe.exceptions){restoreSparse(stripe,out);return true;}
   if(!stripe.compressed){out.set(stripe.bytes);return true;}
   const result=unzlibSync(stripe.bytes,{out});
   return result.byteLength===stripe.length&&result.buffer===out.buffer&&result.byteOffset===out.byteOffset;
  }catch{return false;}
 }
 function close(){closed=true;for(const s of rows.values())s.release();rows.clear();}
 async function addPlatform(index,rgba,signal){
  if(closed||rows.has(index)||signal?.aborted)return false;
  const g=geometry(index);
  if(!g||rgba?.byteLength!==g.bytes)return false;
  const candidate=compact(index,rgba,g);if(candidate!==null)return candidate;
  const bytes=await compressNativeStripe(rgba,budget,signal);
  return !signal?.aborted&&store(index,rgba,bytes===undefined?null:bytes??undefined,true);
 }
 function uniformWord(index){
  const stripe=closed?null:rows.get(index);
  return stripe?.uniform;
 }
 return Object.freeze({total,geometry,add,addPlatform,read,readInto,uniformWord,close});
}

// The stream consumes app-produced RGBA only. No source PDF or external
// compression goes through this codec. Reserve bounded codec scratch against
// the same shared cap; native stream internals remain a platform allocation.
export async function compressNativeStripe(raw,budget,signal){
 if(!(raw instanceof Uint8Array||raw instanceof Uint8ClampedArray)||!size(raw.byteLength,4,4096*32*4)||
    typeof CompressionStream!=='function'||signal?.aborted)return null;
 const release=budget?.reserve(raw.byteLength*3);
 if(!release)return null;
 let reader,writer,writing;
 const abort=()=>{
  if(reader)void reader.cancel().catch(()=>{});
  if(writer)void writer.abort().catch(()=>{});
 };
 signal?.addEventListener('abort',abort,{once:true});
 try{
  const codec=new CompressionStream('deflate');
  reader=codec.readable.getReader();writer=codec.writable.getWriter();
  writing=(async()=>{await writer.write(new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength));await writer.close();})();
  void writing.catch(()=>{});
  const bounded=new Uint8Array(raw.byteLength);let length=0;
  for(;;){
   if(signal?.aborted)return null;
   const {value,done}=await reader.read();
   if(done)break;
   if(!(value instanceof Uint8Array)||length+value.byteLength>=raw.byteLength)return undefined;
   bounded.set(value,length);length+=value.byteLength;
  }
  await writing;
  if(signal?.aborted||length<6)return null;
  // Shrink returned storage; no oversized backing survives into the archive.
  return bounded.slice(0,length);
 }catch{return null;}
 finally{abort();signal?.removeEventListener('abort',abort);release();}
}

const safeViewport=(width,height,view)=>Number.isFinite(view?.width)&&Number.isFinite(view?.height)&&
 Math.ceil(view.width)===width&&Math.ceil(view.height)===height;
export function stripeReader({archive,width,height,stripeRows}){
 return (x,y,w,h)=>{
  if(!size(x,0,width)||!size(y,0,height)||!size(w,1,width-x)||!size(h,1,Math.min(stripeRows,height-y)))return null;
  const first=Math.floor(y/stripeRows),last=Math.floor((y+h-1)/stripeRows);
  // Full-width proof callers read exactly one aligned stripe; no second copy.
  if(x===0&&w===width&&first===last){
   const g=archive.geometry(first);
   if(g.row===y&&g.height===h)return archive.read(first);
  }
  const out=new Uint8Array(w*h*4);
  for(let i=first;i<=last;i++){
   const g=archive.geometry(i),bytes=archive.read(i);if(!bytes)return null;
   for(let row=Math.max(y,g.row);row<Math.min(y+h,g.row+g.height);row++){
    const before=((row-g.row)*width+x)*4;
    out.set(bytes.subarray(before,before+w*4),(row-y)*w*4);
   }
  }
  return out;
 };
}

// Each proof plane is captured on the normal viewport, never tiled/scaled
// differently. Only one app-owned destination canvas is alive at any time.
// The proof readers decompress private lossless backing at their original
// geometry; no digest or tolerance substitutes for comparing RGBA pixels.
export async function captureNativeRasterScale({planes,width,height,createCanvas,signal,archiveLimit,usePlatformCodec=false,keepLastCanvas=false}={}){
 if(!Array.isArray(planes)||planes.length<2||planes.length>4||typeof createCanvas!=='function'||
    ![width,height].every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(width*height*4)||
    !planes.every(p=>typeof p?.page?.render==='function'&&safeViewport(width,height,p.viewport))||signal?.aborted)return null;
 const stripeRows=32,raw=width*height*4,stripe=width*Math.min(stripeRows,height)*4;
 // Every retained archive needs at most its exact uncompressed pixel bytes;
 // allocate only actual stripes, keeping the one live renderer invariant.
 // Codec scratch is a temporary reservation, never an admission count.
 const backing=raw*(planes.length-(keepLastCanvas?1:0))+stripe*3;
 if(!Number.isSafeInteger(backing))return null;
 const budget=createNativeStripeBudget(archiveLimit??Math.max(preferredArchiveBytes,backing));
 if(!budget)return null;
 const archives=[];
 let live=0,peakCanvases=0,survived=false,closed=false,activeTask,lastCanvas,lastCtx;
 const releaseCanvas=canvas=>{try{canvas.width=1;canvas.height=1;}finally{live--;}};
 const close=()=>{
  if(closed)return;
  closed=true;
  for(const a of archives)a.close();
  if(lastCanvas){
   const c=lastCanvas;lastCanvas=lastCtx=null;releaseCanvas(c);
  }
 };
 const direct=(x,y,w,h)=>{
  if(closed||signal?.aborted||!lastCtx||
     !size(x,0,width)||!size(y,0,height)||!size(w,1,width-x)||!size(h,1,Math.min(stripeRows,height-y)))return null;
  try{
   const bytes=lastCtx.getImageData(x,y,w,h).data;
   return bytes instanceof Uint8ClampedArray&&bytes.byteLength===w*h*4?bytes:null;
  }catch{return null;}
 };
 const abort=()=>{try{activeTask?.cancel();}catch{}close();};
 signal?.addEventListener('abort',abort,{once:true});
 try{
  for(const [i,{page,viewport}] of planes.entries()){
   if(signal?.aborted||closed)return null;
   const liveTail=keepLastCanvas===true&&i===planes.length-1;
   const archive=liveTail?null:createNativeStripeArchive({width,height,stripeRows,budget});
   if(archive)archives.push(archive);
   let canvas;
   try{
    canvas=createCanvas(width,height);
    live++;peakCanvases=Math.max(live,peakCanvases);
    if(canvas.width!==width||canvas.height!==height)return null;
    activeTask=page.render({canvas,viewport,background:'white'});
    await activeTask.promise;
    if(signal?.aborted||closed)return null;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)return null;
    if(liveTail){
     // All earlier canvases are already released. The caller compares this
     // immutable last raster synchronously using the same bounded pixel API.
     lastCanvas=canvas;lastCtx=ctx;canvas=null;
     continue;
    }
    for(let stripe=0;stripe<archive.total;stripe++){
     if(signal?.aborted||closed)return null;
     const g=archive.geometry(stripe);
     const pixels=ctx.getImageData(0,g.row,width,g.height).data;
     if(!(usePlatformCodec?await archive.addPlatform(stripe,pixels,signal):archive.add(stripe,pixels)))return null;
    }
   }finally{
    activeTask=undefined;
    if(canvas)releaseCanvas(canvas);
    page.cleanup?.();
   }
  }
  if(signal?.aborted||closed)return null;
  survived=true;
  const readers=archives.map(archive=>stripeReader({archive,width,height,stripeRows}));
  if(lastCanvas)readers.push(direct);
  return {readers,
   stats:()=>({...budget.stats(),peakAppCanvases:peakCanvases,liveAppCanvases:live}),
   close(){close();signal?.removeEventListener('abort',abort);}};
 }catch{return null;}
 finally{if(!survived){close();signal?.removeEventListener('abort',abort);}}
}
