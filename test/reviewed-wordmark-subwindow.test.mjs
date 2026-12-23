import test from 'node:test';
import assert from 'node:assert/strict';
import * as masks from '../src/rotated-raster-glyph-mask.mjs';
import * as wire from '../src/private-reviewed-raster-association.mjs';
const w=40,h=30,window=[10,4,34,26],rgb=[0,80,150];
function sample(){
 const original=new Uint8ClampedArray(w*h*4).fill(255),withoutRaster=original.slice();
 const ink=(b,x,y,color)=>b.set([...color,255],4*(y*w+x));
 for(let y=7;y<21;y++)for(let x=14;x<30;x++)if(x%3!==0||y%2===0)ink(original,x,y,rgb);
 for(let y=8;y<22;y++)for(let x=4;x<9;x++)ink(original,x,y,rgb); // same owner, protected diamond
 for(let y=26;y<29;y++)for(let x=13;x<34;x++)ink(original,x,y,[15,15,15]); // protected tagline
 return {w,h,window,original,withoutNative:original.slice(),withoutRaster,ink:rgb};
}
test('two exact reviewed visual lines are bound to unchanged translated wording',()=>{
 assert.deepEqual(wire.reviewedWordmarkLines(['豐美泰克','國際'],'豐美泰克國際'),['豐美泰克','國際']);
 for(const l of [['不同','字詞'],['豐','美','泰克國際'],['豐美泰克\\n','國際']])assert.equal(wire.reviewedWordmarkLines(l,'豐美泰克國際'),null);
});
test('shared subwindow uses only proved paper and never erases same-owner mark outside',()=>{
 const q=sample(),m=masks.verifiedRasterWordmarkWindow(q);assert.ok(m);
 assert.ok(m.paint[10*w+15]);assert.equal(m.paint[12*w+7],0);assert.equal(m.paint[27*w+20],0);
});
test('crossing blue, dark foreign pigment, native overlap and impure backdrop fail closed',()=>{
 for(const [key,x,y,rgba] of [['original',10,12,[0,80,150,255]],['original',20,12,[10,10,10,255]],
  ['withoutNative',20,12,[1,80,150,255]],['withoutRaster',20,12,[254,255,255,255]]]){
  const q=sample();q[key].set(rgba,4*(y*w+x));if(key==='original')q.withoutNative=q.original.slice();
  assert.equal(masks.verifiedRasterWordmarkWindow(q),null,key);
 }
});
