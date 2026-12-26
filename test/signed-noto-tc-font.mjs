// Hosted diagnostic only. Verify exact selected face and per-glyph advances
// from its SFNT tables, not just the presence of another system CJK family.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const H=b=>createHash('sha256').update(b).digest('hex');
const family='Noto Sans CJK TC',alias='PokadotVerifiedNotoTc';
const stack='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
export function sfntGlyphIdentity(font,ch){
 try{
  const u16=(b,p)=>b.readUInt16BE(p),u32=(b,p)=>b.readUInt32BE(p),ts=new Map(),n=u16(font,4);
  if(n<1||n>128)return null;
  for(let i=0;i<n;i++){const p=12+16*i,tag=font.toString('ascii',p,p+4),o=u32(font,p+8),len=u32(font,p+12);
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
export async function attestSignedNotoTc({fontPath,receiptPath,target,GlobalFonts,canvas,style='Regular'}){
 assert.ok(style==='Regular'||style==='Bold');
 const variantAlias=style==='Bold'?alias+'Bold':alias,fontPrefix=style==='Bold'?'bold ':'';

 const bytes=await readFile(fontPath),receipt=JSON.parse(await readFile(receiptPath,'utf8'));
 assert.equal(receipt.packageSHA,'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c');
 assert.equal(receipt.faceSHA,H(bytes));assert.equal(receipt.family,family);assert.equal(receipt.style,style);if(style==='Bold')assert.equal(receipt.weightClass,700);assert.equal(receipt.sameTables,true);
 assert.ok(!GlobalFonts.has('PingFang TC')&&!GlobalFonts.has('Microsoft JhengHei'));
 const a=GlobalFonts.register(bytes,variantAlias),b=GlobalFonts.register(bytes,family);
 assert.ok(a&&b&&GlobalFonts.has(variantAlias)&&GlobalFonts.has(family));
 try{
  const expected=Array.from(target,ch=>sfntGlyphAdvance(bytes,ch));assert.ok(expected.every(x=>Number.isFinite(x)&&x>0));
  const capture=f=>{
   const c=canvas(512,64),g=c.getContext('2d');g.font=fontPrefix+'32px '+f;g.fillStyle='#000';g.textBaseline='alphabetic';
   const advances=Array.from(target,ch=>g.measureText(ch).width),m=g.measureText(target);g.fillText(target,4,48);
   return {advances,width:m.width,right:m.actualBoundingBoxRight,pixels:g.getImageData(0,0,512,64).data};
  };
  const explicit=capture('"'+variantAlias+'"'),actual=capture(stack);
  const metricStats=values=>{
   const errors=expected.map((v,i)=>Math.abs(values[i]-32*v));
   return {mismatches:errors.filter(v=>!Number.isFinite(v)||v>=.03).length,maxError:errors.every(Number.isFinite)?Math.max(...errors):null};
  };
  const explicitStats=metricStats(explicit.advances),stackStats=metricStats(actual.advances);
  assert.ok(expected.every((v,i)=>Math.abs(explicit.advances[i]-32*v)<.03&&Math.abs(actual.advances[i]-32*v)<.03),
   JSON.stringify({stage:'signed-tc-advance-parity',style,glyphCount:expected.length,explicit:explicitStats,stack:stackStats,threshold:.03}));
  assert.deepEqual(explicit.advances,actual.advances);assert.equal(explicit.width,actual.width);assert.equal(explicit.right,actual.right);
  assert.ok(explicit.pixels.some((v,i)=>i%4===3&&v>0));assert.ok(explicit.pixels.every((v,i)=>v===actual.pixels[i]));
  return {receipt:{faceSHA:receipt.faceSHA,collectionSHA:receipt.collectionSHA,faceIndex:receipt.faceIndex,family,style,selectedGlyphs:expected.length,exactMetrics:true,exactStackPixels:true},release:()=>{GlobalFonts.remove(a);GlobalFonts.remove(b);}};
 }catch(e){GlobalFonts.remove(a);GlobalFonts.remove(b);throw e;}
}
