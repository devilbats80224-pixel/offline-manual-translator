// Exact same-format local raster writers. TIFF/BMP are lossless. GIF uses
// a local exact per-frame palette; unrepresentable colors are not guessed.
import {zlibSync} from 'fflate';
const fail=message=>{throw Error(message);};
const valid=f=>Number.isSafeInteger(f?.width)&&Number.isSafeInteger(f?.height)&&f.width>0&&f.height>0&&f.rgba instanceof Uint8ClampedArray&&f.rgba.length===f.width*f.height*4;
const checked32=n=>{if(!Number.isSafeInteger(n)||n<0||n>0xffffffff)fail('圖片格式本身無法表示此檔案大小。');return n;};
export function encodeBmp(frame){
 if(!valid(frame))fail('圖片像素不完整。');const {width,height,rgba}=frame,n=checked32(width*height*4),out=new Uint8Array(checked32(122+n)),v=new DataView(out.buffer);
 out.set([66,77]);v.setUint32(2,out.length,true);v.setUint32(10,122,true);v.setUint32(14,108,true);v.setInt32(18,width,true);v.setInt32(22,-height,true);v.setUint16(26,1,true);v.setUint16(28,32,true);v.setUint32(30,3,true);v.setUint32(34,n,true);
 for(const [i,mask]of [0x00ff0000,0x0000ff00,0x000000ff,0xff000000].entries())v.setUint32(54+i*4,mask,true);v.setUint32(70,0x73524742,true);
 for(let i=0;i<rgba.length;i+=4)out.set([rgba[i+2],rgba[i+1],rgba[i],rgba[i+3]],122+i);
 return out;
}
export function encodeTiff(frames){
 if(!Array.isArray(frames)||!frames.length||!frames.every(valid))fail('圖片像素不完整。');
 const pages=frames.map(f=>({f,strip:zlibSync(f.rgba)})),count=12,ifdSize=2+count*12+4,records=[];let offset=8;
 for(const p of pages){const ifd=offset,bits=ifd+ifdSize,strip=bits+8;offset=checked32(strip+p.strip.length);records.push({...p,ifd,bits,start:strip});}
 const out=new Uint8Array(offset),v=new DataView(out.buffer);out.set([73,73,42,0,8,0,0,0]);
 for(const [i,{f,strip,ifd,bits,start}]of records.entries()){
  v.setUint16(ifd,count,true);
  const entries=[[256,4,1,f.width],[257,4,1,f.height],[258,3,4,bits],[259,3,1,8],[262,3,1,2],[273,4,1,start],[277,3,1,4],[278,4,1,f.height],[279,4,1,strip.length],[284,3,1,1],[317,3,1,1],[338,3,1,2]];
  for(const [j,[tag,type,n,value]]of entries.entries()){const x=ifd+2+j*12;v.setUint16(x,tag,true);v.setUint16(x+2,type,true);v.setUint32(x+4,n,true);v.setUint32(x+8,value,true);}
  for(let j=0;j<4;j++)v.setUint16(bits+j*2,8,true);v.setUint32(ifd+2+count*12,records[i+1]?.ifd??0,true);out.set(strip,start);
 }
 return out;
}
const le16=n=>{if(!Number.isInteger(n)||n<0||n>65535)fail('GIF 格式本身無法表示此尺寸或播放時間。');return [n&255,n>>8];};
const str=s=>Array.from(s,c=>c.charCodeAt(0));
function exactPalette(frame){
 const colors=[],map=new Map(),indices=new Uint8Array(frame.width*frame.height);let transparent=null;
 for(let i=0;i<frame.rgba.length;i+=4){const [r,g,b,a]=frame.rgba.subarray(i,i+4);if(a!==0&&a!==255)fail('GIF 僅支援全透明或不透明，無法無損保存譯文的半透明像素。');const key=a===0?'transparent':r+','+g+','+b;
  if(!map.has(key)){if(colors.length===256)fail('GIF 無法無損容納這張譯文全部色彩；原檔未修改。');map.set(key,colors.length);if(a===0)transparent=colors.length;colors.push([r,g,b]);}indices[i/4]=map.get(key);
 }
 const bits=Math.max(2,Math.ceil(Math.log2(colors.length))),size=1<<bits;while(colors.length<size)colors.push([0,0,0]);return {colors,indices,bits,transparent};
}
function gifLzw(indices,bits){
 // A clear is sent before reaching a code-width boundary. Codes are
 // dictionary-compressed inside each epoch; no encoder/decoder width drift.
 const clear=1<<bits,end=clear+1,width=bits+1,bytes=[];let acc=0,n=0;
 const send=code=>{acc|=code<<n;n+=width;while(n>=8){bytes.push(acc&255);acc>>>=8;n-=8;}};
 let dict=new Map(),next=end+1,prefix=indices[0];send(clear);
 for(let i=1;i<indices.length;i++){
  const k=indices[i],id=prefix*256+k,known=dict.get(id);if(known!==undefined){prefix=known;continue;}
  send(prefix);
  if(next<(1<<width)-1){dict.set(id,next++);}
  else{send(clear);dict=new Map();next=end+1;}
  prefix=k;
 }
 send(prefix);send(end);if(n)bytes.push(acc&255);return Uint8Array.from(bytes);
}
export function encodeGif(frames,{durations,loop=null}={}){
 if(!Array.isArray(frames)||!frames.length||!frames.every(valid))fail('圖片像素不完整。');
 const {width,height}=frames[0];if(frames.some(f=>f.width!==width||f.height!==height))fail('GIF 影格尺寸不一致。');
 if(frames.length>1&&(!Array.isArray(durations)||durations.length!==frames.length||durations.some(d=>!Number.isSafeInteger(d)||d<0||d%10000!==0)))fail('無法確認 GIF 原始播放時間，不能聲稱完整匯出動畫。');
 const chunks=[Uint8Array.from([...str('GIF89a'),...le16(width),...le16(height),0x70,0,0])];
 if(loop!==null)chunks.push(Uint8Array.from([0x21,0xff,11,...str('NETSCAPE2.0'),3,1,...le16(loop),0]));
 for(const [i,f] of frames.entries()){
  const p=exactPalette(f),delay=durations?durations[i]/10000:0;
  chunks.push(Uint8Array.from([0x21,0xf9,4,8|(p.transparent!==null?1:0),...le16(delay),p.transparent??0,0,0x2c,0,0,0,0,...le16(width),...le16(height),0x80|(p.bits-1),...p.colors.flat(),p.bits]));
  const data=gifLzw(p.indices,p.bits);for(let j=0;j<data.length;j+=255){const q=data.subarray(j,j+255);chunks.push(Uint8Array.of(q.length),q);}chunks.push(Uint8Array.of(0));
 }
 chunks.push(Uint8Array.of(0x3b));const out=new Uint8Array(chunks.reduce((a,b)=>a+b.length,0));let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length;}return out;
}
