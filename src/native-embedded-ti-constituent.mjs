// Source-only witness for an already identified Bold ti ligature when the
// same embedded font did not visibly emit separate t/i on this page. The
// PDF.js isolated original worker exposes its sanitized sfnt and CID map.
// Require exact native glyph and constituent bytes plus actual cmap mapping;
// a font name, a character guess, or a matching width alone cannot pass.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const glyphs=new Map([
 [0x19a,[300,'2c54190ca7867be3bf52d89892e917fc7adf8042fd2bf04bc1488fd617add3d2']],
 [0x15d,[168,'3389c100b52ca46279e9f270e3b4f2297c4ffd36ec7b5b85286b84e5ffe6cf3a']],
 [0x19f,[24,'745e27592b12918aac1974438022f657124036c10b6393951957a8fc27c648d2']],
 [0x1a8,[238,'ed63773c72e869306dbb3ba3d94bfc4b660f1380f583fdc4688e7321c0134f7b']],
 [0x225,[72,'380a96b773e5c8172cbf17a4611dd867476832d6eb908de0a0ae7036925ed7fe']]
]);
export function verifiedEmbeddedBoldTi(font,glyph){
 try{
  if(font?.fontExtraProperties!==true||glyph?.originalCharCode!==0x19f||glyph.width!==585||
     typeof glyph.fontChar!=='string'||glyph.fontChar.length!==1||!(font.toFontChar instanceof Map))return false;
  const data=font.data;
  if(!(data instanceof Uint8Array)||Object.getPrototypeOf(data)!==Uint8Array.prototype||data.length<1024||data.length>2*1024*1024)return false;
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength),u16=a=>v.getUint16(a),s16=a=>v.getInt16(a),u32=a=>v.getUint32(a);
  if(u32(0)!==0x00010000||u16(4)<5||u16(4)>32||12+16*u16(4)>data.length)return false;
  const table=new Map();
  for(let i=0;i<u16(4);i++){
   const a=12+16*i,tag=String.fromCharCode(...data.slice(a,a+4)),start=u32(a+8),length=u32(a+12);
   if(table.has(tag)||start+length>data.length)return false;
   table.set(tag,{start,length});
  }
  const c=table.get('cmap'),head=table.get('head'),loc=table.get('loca'),glyf=table.get('glyf'),maxp=table.get('maxp');
  if(!c||!head||!loc||!glyf||!maxp||c.length<16||head.length<54||maxp.length<6||s16(head.start+50)!==1)return false;
  const total=u16(maxp.start+4);
  if(total<=0x225||total>16000||loc.length<(total+1)*4||u16(c.start)!==0||u16(c.start+2)!==1||
     u16(c.start+4)!==3||u16(c.start+6)!==1)return false;
  const format=c.start+u32(c.start+8);
  if(format<c.start+12||format+16>c.start+c.length||u16(format)!==4)return false;
  const end=format+u16(format+2),seg=u16(format+6)/2;
  if(!Number.isInteger(seg)||seg<1||seg>2048||end>c.start+c.length||format+16+8*seg>end)return false;
  const ends=format+14,starts=ends+2*seg+2,deltas=starts+2*seg,offsets=deltas+2*seg;
  const mapped=code=>{
   if(!Number.isSafeInteger(code)||code<0||code>0xffff)return null;
   let matches=0,gid=null;
   for(let i=0;i<seg;i++){
    const first=u16(starts+2*i),last=u16(ends+2*i);
    if(first>last)return null;if(code<first||code>last)continue;
    matches++;const delta=s16(deltas+2*i),o=offsets+2*i,range=u16(o);
    if(!range)gid=(code+delta)&0xffff;
    else {const at=o+range+2*(code-first);if(at<offsets+2*seg||at+2>end)return null;const base=u16(at);gid=base?(base+delta)&0xffff:0;}
   }
   return matches===1?gid:null;
  };
  for(const cid of [0x19a,0x15d,0x19f]){
   const code=Map.prototype.get.call(font.toFontChar,cid);
   if(mapped(code)!==cid||cid===0x19f&&code!==glyph.fontChar.charCodeAt(0))return false;
  }
  let compound=null;
  for(const [gid,[length,digest]] of glyphs){
   const a=u32(loc.start+4*gid),b=u32(loc.start+4*(gid+1));
   if(b<a||b-a!==length||b>glyf.length)return false;
   const bytes=data.slice(glyf.start+a,glyf.start+b);
   const hex=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
   if(sha(hex)!==digest)return false;
   if(gid===0x19f)compound=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  }
  // Pin the actual two component IDs of the original ti ligature as an
  // additional check. These are independently decoded original outlines.
  return compound?.getInt16(0)===-1&&compound.getUint16(12)===0x1a8&&compound.getUint16(18)===0x225;
 }catch{return false;}
}
