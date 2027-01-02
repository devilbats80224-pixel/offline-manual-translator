// A lossless optical glyph tile encoder. RGB is the independently selected
// authored ink; the actual rendered glyph's alpha silhouette is unchanged.
// This encoder grants no source/target/ownership or physical acceptance.
const signature=Uint8Array.of(137,80,78,71,13,10,26,10);
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 let c=n;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;
});
function chunk(name,bytes){
 const out=new Uint8Array(12+bytes.length),v=new DataView(out.buffer);
 v.setUint32(0,bytes.length);
 for(let i=0;i<4;i++)out[4+i]=name.charCodeAt(i);
 out.set(bytes,8);
 let crc=0xffffffff;for(let i=4;i<out.length-4;i++)crc=crcTable[(crc^out[i])&255]^(crc>>>8);
 v.setUint32(out.length-4,(crc^0xffffffff)>>>0);return out;
}
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
// Capture actual typed-array storage through intrinsic getters only.
// Reject own accessor/method aliases before touching supplied properties.
const typed=Object.getPrototypeOf(Uint8ClampedArray.prototype);
const bufferGet=Object.getOwnPropertyDescriptor(typed,'buffer').get,lengthGet=Object.getOwnPropertyDescriptor(typed,'length').get,byteLengthGet=Object.getOwnPropertyDescriptor(typed,'byteLength').get,offsetGet=Object.getOwnPropertyDescriptor(typed,'byteOffset').get,resizableGet=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
const ownOverrides=['buffer','byteOffset','byteLength','length','slice','subarray','some','every','set','constructor',Symbol.iterator];
function rgbaStorage(rgba,n){
 try{if(!rgba||Object.getPrototypeOf(rgba)!==Uint8ClampedArray.prototype||ownOverrides.some(k=>Object.hasOwn(rgba,k)))return null;
  const buffer=bufferGet.call(rgba),length=lengthGet.call(rgba),byteLength=byteLengthGet.call(rgba),offset=offsetGet.call(rgba);
  return Object.getPrototypeOf(buffer)===ArrayBuffer.prototype&&(!resizableGet||resizableGet.call(buffer)===false)&&length===n&&byteLength===n&&offset>=0?{buffer,offset}:null;
 }catch{return null;}
}
export async function encodeNativeStraightAlphaPng({rgba,width,height,ink,signal}={}){
 let reader,writer,writing,raw;
 const abort=()=>{if(reader)void reader.cancel().catch(()=>{});if(writer)void writer.abort().catch(()=>{});};
 try{
  if(!integer(width,1,0xffffffff)||!integer(height,1,0xffffffff)||!Number.isSafeInteger(width*height*4)||
     typeof ink!=='string'||!/^#[0-9a-f]{6}$/u.test(ink)||typeof CompressionStream!=='function'||signal?.aborted)return null;
  const storage=rgbaStorage(rgba,width*height*4);if(!storage)return null;
  const rgb=ink.slice(1).match(/../gu).map(v=>parseInt(v,16)),stride=width*4+1,alpha=new Uint8Array(width*height);
  raw=new Uint8Array(stride*height);let visible=0;
  for(let y=0,j=0;y<height;y++)for(let x=0;x<width;x++,j++){
   const at=y*stride+1+x*4,value=rgba[j*4+3];alpha[j]=value;
   raw[at]=rgb[0];raw[at+1]=rgb[1];raw[at+2]=rgb[2];raw[at+3]=value;
   if(value)visible++;
  }
  if(!visible||signal?.aborted)return null;
  let valid=true;const current=()=>{if(!valid)return false;try{const latest=rgbaStorage(rgba,width*height*4);return valid=!signal?.aborted&&latest?.buffer===storage.buffer&&latest.offset===storage.offset&&Uint8Array.prototype.every.call(alpha,(a,i)=>rgba[i*4+3]===a);}catch{return valid=false;}};
  const codec=new CompressionStream('deflate');reader=codec.readable.getReader();writer=codec.writable.getWriter();
  signal?.addEventListener('abort',abort,{once:true});
  writing=(async()=>{await writer.write(raw);await writer.close();})();void writing.catch(()=>{});
  // Worst-case overhead bound, well below the existing 4MiB PNG cap.
  const max=raw.length+Math.ceil(raw.length/100)+1024,compressed=new Uint8Array(max);let n=0;
  for(;;){if(!current())return null;const {value,done}=await reader.read();if(done)break;
   if(!(value instanceof Uint8Array)||n+value.length>max)return null;compressed.set(value,n);n+=value.length;
  }
  await writing;if(!current()||n<6)return null;
  const header=new Uint8Array(13),view=new DataView(header.buffer);view.setUint32(0,width);view.setUint32(4,height);header[8]=8;header[9]=6;
  const chunks=[signature,chunk('IHDR',header),chunk('IDAT',compressed.subarray(0,n)),chunk('IEND',new Uint8Array())],size=chunks.reduce((a,b)=>a+b.length,0);
  if(!Number.isSafeInteger(size)||!current())return null;
  const png=new Uint8Array(size);for(let at=0,i=0;i<chunks.length;i++){png.set(chunks[i],at);at+=chunks[i].length;}
  return current()?png:null;
 }catch{return null;}
 finally{abort();try{signal?.removeEventListener('abort',abort);}catch{}}
}
