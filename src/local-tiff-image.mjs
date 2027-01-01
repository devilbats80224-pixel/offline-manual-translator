// Small local baseline TIFF strip decoder. No browser-specific plugin or
// conversion service. Unsupported TIFF encodings are explicitly refused.
import {Unzlib,Inflate} from 'fflate';
const fail=()=>{throw Error('此 TIFF 使用目前未支援的編碼或版面。原檔未修改。');};
const int=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
function expand(compression,bytes,expected){
 const out=new Uint8Array(expected);let at=0;
 const put=part=>{if(at+part.length>expected)fail();out.set(part,at);at+=part.length;};
 if(compression===1){if(bytes.length!==expected)fail();put(bytes);}
 else if(compression===32773){for(let i=0;i<bytes.length;){const n=bytes[i++];if(n<=127){const k=n+1;if(i+k>bytes.length)fail();put(bytes.subarray(i,i+k));i+=k;}else if(n>=129){if(i>=bytes.length||at+257-n>expected)fail();out.fill(bytes[i++],at,at+257-n);at+=257-n;}}}
 else if(compression===8||compression===32946){
  const decoder=new (compression===8?Unzlib:Inflate)(part=>put(part));for(let i=0;i<bytes.length;i+=16384)decoder.push(bytes.subarray(i,i+16384),i+16384>=bytes.length);
 }else if(compression===5){
  // TIFF LZW uses MSB-first, early code-length change.
  let bit=0,width=9,next=258,previous=null,ended=false;const dict=Array.from({length:256},(_,i)=>Uint8Array.of(i));
  const read=()=>{if(bit+width>bytes.length*8)return null;let v=0;for(let i=0;i<width;i++,bit++)v=(v<<1)|((bytes[bit>>3]>>(7-bit%8))&1);return v;};
  for(;;){const k=read();if(k===null)break;if(k===256){dict.length=256;width=9;next=258;previous=null;continue;}if(k===257){ended=true;break;}
   let entry=dict[k];if(!entry&&k===next&&previous){entry=new Uint8Array(previous.length+1);entry.set(previous);entry[previous.length]=previous[0];}
   if(!entry)fail();put(entry);
   if(previous&&next<4096){const v=new Uint8Array(previous.length+1);v.set(previous);v[previous.length]=entry[0];dict[next++]=v;if(width<12&&next===(1<<width)-1)width++;}
   previous=entry;
  }if(!ended)fail();
 }else fail();
 if(at!==expected)fail();return out;
}
export function decodeBaselineTiff(input){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(bytes.length<8)fail();const le=bytes[0]===73&&bytes[1]===73;if(!le&&!(bytes[0]===77&&bytes[1]===77))fail();
 const range=(o,n)=>{if(!int(o)||!int(n)||o>bytes.length||n>bytes.length-o)fail();};
 const u16=o=>{range(o,2);return v.getUint16(o,le);},u32=o=>{range(o,4);return v.getUint32(o,le);};
 if(u16(2)!==42)fail();let ifd=u32(4);const seen=new Set(),frames=[];
 while(ifd){
  if(seen.has(ifd))fail();seen.add(ifd);const count=u16(ifd);range(ifd+2,count*12+4);const tags=new Map();
  for(let i=0;i<count;i++){const p=ifd+2+i*12,tag=u16(p),kind=u16(p+2),n=u32(p+4);if(tags.has(tag))fail();if(![1,3,4].includes(kind))continue;const size=kind===1?1:kind===3?2:4,len=n*size,off=len<=4?p+8:u32(p+8);range(off,len);tags.set(tag,{n,get:i=>{if(!int(i)||i>=n)fail();return kind===1?bytes[off+i]:kind===3?u16(off+i*2):u32(off+i*4);}});}
  const val=(tag,defaultValue)=>{const x=tags.get(tag);return x?.n===1?x.get(0):x?fail():defaultValue;},array=tag=>{const x=tags.get(tag);return x?Array.from({length:x.n},(_,i)=>x.get(i)):[];};
  const width=val(256,0),height=val(257,0),compression=val(259,1),photometric=val(262,0),samples=val(277,1),rowsPerStrip=val(278,height),planar=val(284,1),predictor=val(317,1),orientation=val(274,1),fill=val(266,1),bits=array(258),offsets=array(273),lengths=array(279);
  if(!int(width,1)||!int(height,1)||!int(width*height*4,1)||!int(rowsPerStrip,1)||planar!==1||![1,2].includes(predictor)||![1,2].includes(fill)||orientation<1||orientation>8||!int(samples,1)||![0,1,2,3].includes(photometric))fail();
  const depth=bits.length?bits[0]:1;if(bits.some(b=>b!==depth)||bits.length&&bits.length!==samples||!([1,8].includes(depth)))fail();
  if((photometric===2&&![3,4].includes(samples))||(photometric!==2&&samples!==1)||depth===1&&(samples!==1||predictor!==1)||depth!==8&&photometric===2)fail();
  const stripCount=Math.ceil(height/rowsPerStrip),stride=Math.ceil(width*samples*depth/8);
  if(offsets.length!==stripCount||lengths.length!==stripCount||!int(stride*height,1))fail();
  const colors=photometric===3?array(320):null;if(colors&&colors.length!==3*(1<<depth))fail();
  const result=new Uint8ClampedArray(width*height*4);
  const extras=array(338);if(samples===4&&!(extras.length===1&&[1,2].includes(extras[0])))fail();
  for(let strip=0;strip<stripCount;strip++){
   const start=strip*rowsPerStrip,rows=Math.min(rowsPerStrip,height-start);range(offsets[strip],lengths[strip]);
   const decoded=expand(compression,bytes.subarray(offsets[strip],offsets[strip]+lengths[strip]),rows*stride);
   for(let y=0;y<rows;y++){
    if(predictor===2)for(let x=samples;x<stride;x++)decoded[y*stride+x]=(decoded[y*stride+x]+decoded[y*stride+x-samples])&255;
    for(let x=0;x<width;x++){const dest=((start+y)*width+x)*4,src=y*stride+x*samples;const gray=depth===1?((decoded[y*stride+(x>>3)]>>(fill===1?7-x%8:x%8))&1):decoded[src];
     let r,g,b,a=255;
     if(photometric===2){r=decoded[src];g=decoded[src+1];b=decoded[src+2];if(samples===4){a=decoded[src+3];if(extras[0]===1&&a!==255){r=a?Math.round(r*255/a):0;g=a?Math.round(g*255/a):0;b=a?Math.round(b*255/a):0;}}}
     else if(colors){const k=1<<depth;r=colors[gray]>>8;g=colors[k+gray]>>8;b=colors[2*k+gray]>>8;}
     else{const p=depth===1?gray*255:gray;r=g=b=photometric===0?255-p:p;}
     result.set([r,g,b,a],dest);
    }
   }
  }
  const swap=orientation>=5,w=swap?height:width,h=swap?width:height;let rgba=result;
  if(orientation!==1){rgba=new Uint8ClampedArray(result.length);for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const [X,Y]=orientation===2?[width-1-x,y]:orientation===3?[width-1-x,height-1-y]:orientation===4?[x,height-1-y]:orientation===5?[y,x]:orientation===6?[height-1-y,x]:orientation===7?[height-1-y,width-1-x]:[y,width-1-x];
    rgba.set(result.subarray((y*width+x)*4,(y*width+x+1)*4),(Y*w+X)*4);
  }}
  frames.push({width:w,height:h,rgba});ifd=u32(ifd+2+count*12);
 }
 if(!frames.length)fail();return frames;
}
