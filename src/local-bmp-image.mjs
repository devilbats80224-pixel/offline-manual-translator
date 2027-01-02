// Browser-independent Windows BMP BI_RGB and explicit bitfield decode. Unsupported compressed formats remain on the existing platform decoder path.
// Decode already-loaded bytes; never alternate original or exported format.
export function decodeBaselineBmp(input){
 const a=input instanceof Uint8Array?input:new Uint8Array(input);
 if(a.length<54||a[0]!==66||a[1]!==77)return null;
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength),u16=p=>v.getUint16(p,true),u32=p=>v.getUint32(p,true),i32=p=>v.getInt32(p,true);
 const offset=u32(10),dib=u32(14),declared=u32(2);
 if(dib<40||dib>a.length-14||offset<14+dib||offset>a.length||declared&&(declared>a.length||declared<offset))return null;
 const width=i32(18),signedHeight=i32(22),height=Math.abs(signedHeight),bits=u16(28),compression=u32(30);
 if(u16(26)!==1||![0,3,6].includes(compression)||width<=0||height<=0||![1,4,8,16,24,32].includes(bits))return null;
 const stride=Math.ceil(width*bits/32)*4,bytes=stride*height,outputBytes=width*height*4;
 if(!Number.isSafeInteger(bytes)||!Number.isSafeInteger(outputBytes)||bytes>(declared||a.length)-offset)return null;
 let masks=null;
 if(compression!==0){
  if(![16,32].includes(bits)||dib!==40&&dib<52||offset<54+12)return null;
  const alphaPresent=dib>=56||compression===6&&dib===40;
  if(alphaPresent&&offset<70)return null;
  const values=[u32(54),u32(58),u32(62),alphaPresent?u32(66):0];
  if(!values[0]||!values[1]||!values[2]||compression===6&&!values[3])return null;
  const maxWord=bits===16?0xffff:0xffffffff;let used=0;
  masks=[];
  for(const value of values){
   if(!value){masks.push(null);continue;}
   if(value>maxWord||(used&value)!==0)return null;
   used=(used|value)>>>0;
   const shift=31-Math.clz32((value&-value)>>>0),range=value>>>shift;
   if((range&(range+1))!==0)return null;
   masks.push({shift,range});
  }
 }
 const paletteCount=bits<=8?(u32(46)||(1<<bits)):0,paletteAt=14+dib;
 if(paletteCount>((1<<Math.min(bits,8)))||paletteAt+4*paletteCount>offset)return null;
 const rgba=new Uint8ClampedArray(outputBytes);
 for(let y=0;y<height;y++){
  const start=offset+(signedHeight>0?height-y-1:y)*stride;
  for(let x=0;x<width;x++){
   const out=(y*width+x)*4;let p;
   if(masks){
    const word=bits===16?u16(start+x*2):u32(start+x*4);
    for(let k=0;k<4;k++){const m=masks[k];rgba[out+k]=m?Math.round((((word>>>m.shift)&m.range)>>>0)*255/m.range):255;}
    continue;
   }
   if(bits<=8){
    const index=bits===8?a[start+x]:bits===4?(a[start+(x>>1)]>>(x%2===0?4:0))&15:(a[start+(x>>3)]>>(7-x%8))&1;
    if(index>=paletteCount)return null;
    p=paletteAt+index*4;
   }else if(bits===16){
    const word=u16(start+x*2);rgba[out]=Math.round(((word>>10)&31)*255/31);rgba[out+1]=Math.round(((word>>5)&31)*255/31);rgba[out+2]=Math.round((word&31)*255/31);rgba[out+3]=255;continue;
   }else p=start+x*(bits/8);
   rgba[out]=a[p+2];rgba[out+1]=a[p+1];rgba[out+2]=a[p];rgba[out+3]=255; // BI_RGB reserved byte is not alpha.
  }
 }
 return {width,height,rgba};
}
