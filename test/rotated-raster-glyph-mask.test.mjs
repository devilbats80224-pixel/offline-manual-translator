import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedRasterGlyphMask,verifiedRasterGroupInkMask,composeRasterGlyphOverlay} from '../src/rotated-raster-glyph-mask.mjs';
const ink=[12,74,130], w=18,h=14, pos=(x,y)=>y*w+x, white=()=>new Uint8ClampedArray(w*h*4).fill(255);
const paint=(z,p,color=ink)=>z.set([...color,255],p*4);
function source(){
 const original=white(),glyphs=[];for(let x=6;x<=10;x++)for(let y=4;y<=7;y++){const k=pos(x,y);glyphs.push(k);paint(original,k)}
 paint(original,pos(0,5));paint(original,pos(11,1),[40,40,40]);
 return {original,withoutNative:original.slice(),withoutRaster:white(),w,h,window:[5,3,12,9],ink,glyphs};
}
test('whole reviewed pigment components are the only lifted pixels; neighboring artwork is transparent',()=>{
 const s=source(), m=verifiedRasterGlyphMask(s);
 assert.ok(m);assert.equal(m.count,s.glyphs.length);assert.equal(m.rgba[pos(0,5)*4+3],0);assert.equal(m.rgba[pos(11,1)*4+3],0);
 const text=new Uint8ClampedArray(w*h*4);for(let x=5;x<=9;x++)for(let y=4;y<=6;y++)paint(text,pos(x,y));
 const merged=composeRasterGlyphOverlay({mask:m,original:s.original,target:text});
 assert.ok(merged);assert.deepEqual([...merged.slice(pos(8,6)*4,pos(8,6)*4+4)],[...ink,255]);
 assert.equal(merged[pos(11,1)*4+3],0);
 paint(text,pos(11,1));assert.equal(composeRasterGlyphOverlay({mask:m,original:s.original,target:text}),null);
 paint(text,pos(3,9));assert.equal(composeRasterGlyphOverlay({mask:m,original:s.original,target:text}),null);
});
test('refuse split graphic components, a foreign text operator, or dark image backdrop',()=>{
 for(const kind of ['crossing','native','backdrop']){
  const s=source(), at=pos(6,4);
  if(kind==='crossing'){paint(s.original,pos(6,3));paint(s.original,pos(6,2));s.withoutNative=s.original.slice()}
  if(kind==='native')paint(s.withoutNative,at,[100,100,100]);
  if(kind==='backdrop')paint(s.withoutRaster,at,[120,120,120]);
  assert.equal(verifiedRasterGlyphMask(s),null,kind);
 }
});

test('exact group matte includes faint owned antialias and only proven white halo; preserve other artwork',()=>{
 const s=source(), p=pos(11,5),foreign=pos(10,2);
 paint(s.original,p,[254,254,254]);paint(s.original,foreign,[235,235,235]);
 s.withoutNative=s.original.slice();
 for(const i of [pos(0,5),pos(11,1),foreign])s.withoutRaster.set(s.original.subarray(i*4,i*4+4),i*4);
 const m=verifiedRasterGroupInkMask(s);
 assert.ok(m);assert.equal(m.count,s.glyphs.length+1);
 assert.deepEqual([...m.rgba.slice(p*4,p*4+4)],[255,255,255,255]);
 assert.equal(m.rgba[foreign*4+3],0);
 assert.equal(m.rgba[pos(5,5)*4+3],255);
 paint(s.withoutNative,p,[253,253,253]);assert.equal(verifiedRasterGroupInkMask(s),null);
});
