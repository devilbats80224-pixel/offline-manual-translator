// Encode the already measured uniform authored target alpha as exact
// straight RGB. The caller must separately own an authentic uniform
// authored policy; this function itself grants no paint or source authority.
import {zlibSync} from 'fflate';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const magic=new Uint8Array([137,80,78,71,13,10,26,10]);
function crc32(bytes){
 let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}
 return (c^0xffffffff)>>>0;
}
function chunk(type,data){
 const out=new Uint8Array(data.length+12),v=new DataView(out.buffer),name=new TextEncoder().encode(type);v.setUint32(0,data.length);out.set(name,4);out.set(data,8);v.setUint32(data.length+8,crc32(out.subarray(4,data.length+8)));return out;
}
export function encodeNativeUniformPalettePng({pixels,width,height,ink,current}={}){
 try{
  if(!reviewedFixedBytes(pixels)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||pixels.length!==width*height*4||typeof current!=='function'||!/^#[0-9a-f]{6}$/u.test(ink)||current()!==true)return null;
  const sealed=copyReviewedFixedBytes(pixels),rgb=ink.slice(1).match(/../gu).map(x=>parseInt(x,16)),scan=new Uint8Array(height*(1+width*4));
  let nonzero=0;for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=(y*width+x)*4,o=y*(1+width*4)+1+x*4,a=sealed[i+3];
   // Exact alpha is retained, including low-alpha antialias. Only
   // quantization-compatible uniform foreground is canonicalized; a true
   // different opaque role cannot be repainted by this encoder.
   if(a){if(rgb.some((v,j)=>Math.abs(v-sealed[i+j])>(a===255?0:Math.ceil(255/a))))return null;scan.set(rgb,o);nonzero++;}
   scan[o+3]=a;
  }
  if(!nonzero||!equalReviewedFixedBytes(copyReviewedFixedBytes(pixels),sealed)||current()!==true)return null;
  const ihdr=new Uint8Array(13),d=new DataView(ihdr.buffer);d.setUint32(0,width);d.setUint32(4,height);ihdr[8]=8;ihdr[9]=6;
  const chunks=[magic,chunk('IHDR',ihdr),chunk('IDAT',zlibSync(scan,{level:6})),chunk('IEND',new Uint8Array(0))],length=chunks.reduce((n,b)=>n+b.length,0);
  if(!Number.isSafeInteger(length)||!equalReviewedFixedBytes(copyReviewedFixedBytes(pixels),sealed)||current()!==true)return null;
  const png=new Uint8Array(length);let at=0;for(const b of chunks){png.set(b,at);at+=b.length;}
  return at===length&&current()===true&&equalReviewedFixedBytes(copyReviewedFixedBytes(pixels),sealed)?png:null;
 }catch{return null;}
}
