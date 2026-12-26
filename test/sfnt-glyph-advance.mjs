// Browser and hosted Node use the same bounds-checked SFNT glyph metric reader.
export function sfntGlyphIdentity(font,ch){
 try{
  const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),u16=(b,p)=>view(b).getUint16(p),u32=(b,p)=>view(b).getUint32(p),ts=new Map(),n=u16(font,4);
  if(n<1||n>128)return null;
  for(let i=0;i<n;i++){const p=12+16*i,tag=String.fromCharCode(...font.subarray(p,p+4)),o=u32(font,p+8),len=u32(font,p+12);
   if(ts.has(tag)||o+len>font.length)return null;ts.set(tag,font.subarray(o,o+len));}
  const head=ts.get('head'),hhea=ts.get('hhea'),hmtx=ts.get('hmtx'),maxp=ts.get('maxp'),cmap=ts.get('cmap'),code=ch.codePointAt(0),units=u16(head,18),max=u16(maxp,4),hcount=u16(hhea,34);
  if(units<16||hcount<1||hcount>max)return null;
  const matches=[];
  for(let i=0;i<u16(cmap,2);i++){
   const p=4+8*i,pl=u16(cmap,p),enc=u16(cmap,p+2),o=u32(cmap,p+4),form=u16(cmap,o);
   if(pl!==0&&!(pl===3&&[1,10].includes(enc)))continue;
   let glyph=0;
   if(form===12){
    const len=u32(cmap,o+4),groups=u32(cmap,o+12);if(groups>200000||o+len>cmap.length||16+12*groups>len)return null;
    let lo=0,hi=groups-1;
    while(lo<=hi){const j=(lo+hi)>>1,q=o+16+j*12,a=u32(cmap,q),b=u32(cmap,q+4);
     if(code<a)hi=j-1;else if(code>b)lo=j+1;else{glyph=u32(cmap,q+8)+code-a;break;}}
   }else if(form===4&&code<=65535){
    const len=u16(cmap,o+2),count=u16(cmap,o+6)/2;if(!Number.isSafeInteger(count)||count<1||o+len>cmap.length||16+8*count>len)return null;
    const end=o+14,start=end+2*count+2,delta=start+2*count,offset=delta+2*count;
    for(let j=0;j<count;j++)if(code>=u16(cmap,start+2*j)&&code<=u16(cmap,end+2*j)){
     const d=u16(cmap,delta+2*j),r=u16(cmap,offset+2*j);
     if(!r)glyph=(code+d)&65535;else{const q=offset+2*j+r+2*(code-u16(cmap,start+2*j));if(q+2>o+len)return null;glyph=u16(cmap,q);if(glyph)glyph=(glyph+d)&65535;}
     break;
    }
   }else continue;
   if(glyph)matches.push(glyph);
  }
  if(!matches.length||new Set(matches).size!==1||matches[0]>=max)return null;
  const advance=u16(hmtx,4*Math.min(matches[0],hcount-1));return {glyphId:matches[0],advance:advance/units,units};
 }catch{return null;}
}
export function sfntGlyphAdvance(font,ch){return sfntGlyphIdentity(font,ch)?.advance??null;}
