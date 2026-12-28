import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareExactEmbeddedNativeFonts} from './native-role-embedded-fonts.mjs';
// Controlled SFNT hmtx/cmap, no external font or PDF. The real hosted
// fixture uses actual PDF.js embedded SFNT data and NAPI font selection.
function sfnt(){
 const head=Buffer.alloc(54),hhea=Buffer.alloc(36),maxp=Buffer.alloc(6),hmtx=Buffer.alloc(8),cmap=Buffer.alloc(40);
 head.writeUInt16BE(1000,18);hhea.writeUInt16BE(2,34);maxp.writeUInt16BE(2,4);
 hmtx.writeUInt16BE(1000,0);hmtx.writeUInt16BE(950,4);
 cmap.writeUInt16BE(1,2);cmap.writeUInt16BE(3,4);cmap.writeUInt16BE(10,6);cmap.writeUInt32BE(12,8);cmap.writeUInt16BE(12,12);cmap.writeUInt32BE(28,16);cmap.writeUInt32BE(1,24);cmap.writeUInt32BE(0x4e00,28);cmap.writeUInt32BE(0x4e00,32);cmap.writeUInt32BE(1,36);
 const tabs={head,hhea,maxp,hmtx,cmap},names=Object.keys(tabs),out=Buffer.alloc(12+16*names.length+Object.values(tabs).reduce((n,b)=>n+b.length,0));out.writeUInt16BE(names.length,4);
 let at=12+16*names.length;for(const [i,k] of names.entries()){const p=12+16*i,b=tabs[k];out.write(k,p,'ascii');out.writeUInt32BE(at,p+8);out.writeUInt32BE(b.length,p+12);b.copy(out,at);at+=b.length;}return new Uint8Array(out);
}
function fixture(){
 const OPS={save:1,restore:2,setFont:3,setGState:4,showText:5,paintFormXObjectBegin:6,paintFormXObjectEnd:7},id='g_d1_f1',
  font={loadedName:id,missingFile:false,disableFontFace:false,fallbackName:'sans-serif',data:sfnt(),isType3Font:false},type3={isType3Font:true},fonts=new Map([[id,font],['g_d1_f2',type3]]),
  list={fnArray:[OPS.save,OPS.setFont,OPS.showText,OPS.restore,OPS.setFont,OPS.showText],argsArray:[[],[id,8],[[{isInFont:true,fontChar:'一'},{isInFont:false,fontChar:'二'}]],[],['g_d1_f2',8],[[{isInFont:true,fontChar:'三'}]]]},
  page={getOperatorList:async()=>list,commonObjs:{get:key=>fonts.get(key)}},registered=new Map(),options={};
 const GlobalFonts={has:k=>registered.has(k),register:(b,k)=>{assert.deepEqual(new Uint8Array(b),font.data);registered.set(k,true);return k;},remove:k=>registered.delete(k)};
 const canvas=()=>({getContext:()=>({font:'',measureText(){return {width:registered.has(id)?30.4+(options.drift??0):26};}})});
 return {id,font,fonts,list,page,OPS,GlobalFonts,canvas,registered,options};
}
test('embedded default alias RED→GREEN without fallback, original Type3 untouched, exact release',async()=>{
 const f=fixture(),original=f.canvas(8,8).getContext('2d');assert.equal(original.measureText('一').width,26);
 const held=await prepareExactEmbeddedNativeFonts(f);assert.ok(held);assert.deepEqual(held.stats,{registered:1,comparedGlyphs:1,unboundBefore:1});assert.equal(f.registered.size,1);assert.equal(original.measureText('一').width,30.4);assert.ok(held.release());assert.equal(f.registered.size,0);
});
test('missing/foreign/stale data, existing alias and fallback metrics cannot acquire embedded-font custody',async()=>{
 for(const [mutate,reason] of [[f=>{f.font.missingFile=true;},'font-operator-scope'],[f=>{f.font.loadedName='g_d9_f9';},'font-source-identity'],[f=>{f.registered.set(f.id,true);},'font-source-identity'],[f=>{f.options.drift=.031;},'font-advance-parity'],[f=>{f.font.data=new Uint8Array([1,2]);},'font-glyph-map']]){
  const f=fixture();mutate(f);const before=f.registered.size,reasons=[];assert.equal(await prepareExactEmbeddedNativeFonts({...f,onRefusal:r=>reasons.push(r)}),null);assert.equal(reasons.at(-1),reason);assert.equal(f.registered.size,before);
 }
 const f=fixture(),register=f.GlobalFonts.register;f.GlobalFonts.register=(b,k)=>{const h=register(b,k);f.font.data[0]^=1;return h;};let reason;
 assert.equal(await prepareExactEmbeddedNativeFonts({...f,onRefusal:r=>reason=r}),null);assert.equal(reason,'font-source-current');assert.equal(f.registered.size,0);
});
