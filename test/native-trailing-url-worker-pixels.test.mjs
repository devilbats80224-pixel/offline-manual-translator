import test from 'node:test';
import assert from 'node:assert/strict';
import {trailingUrlPrefixRemoval,trailingUrlPrefixPixels} from '../src/pdf-native-display-replacement.mjs';
function frame(scale){
 const w=48*scale,h=32*scale,pixels=new Uint8ClampedArray(w*h*4).fill(255);
 return {w,h,pixels,point:(x,y)=>[x*scale,h-y*scale]};
}
const set=(f,x,y,c,alpha=255)=>{const i=(y*f.w+x)*4;f.pixels.set([...c,alpha],i);};
function filled(f,l,t,r,b,c){for(let y=Math.floor(t);y<Math.ceil(b);y++)for(let x=Math.floor(l);x<Math.ceil(r);x++)set(f,x,y,c);}
function sample(scale){
 const original=frame(scale),clean=frame(scale),visible=frame(scale),final=frame(scale);
 const plan={sourceOnly:true,paintAuthority:false,box:[4,12,24,24],urlX:28,baseline:18};
 const n=x=>x*scale;
 // Unchanged blue URL and unrelated nearby native ink stay outside prefix.
 for(const f of [original,clean,visible,final]){
  filled(f,n(28),n(10),n(43),n(14),[0,112,192]);
  filled(f,n(5),n(22),n(15),n(25),[0,0,0]);
 }
 filled(original,n(7),n(10),n(15),n(14),[0,0,0]);
 for(const f of [visible,final])filled(f,n(8),n(11),n(20),n(16),[0,0,0]);
 return {original,clean,visible,final,plan};
}
test('prefix-only two-scale physical proof cannot erase blue URL or neighboring ink',()=>{
 for(const scale of [1,1.5]){
  const a=sample(scale),proof=trailingUrlPrefixPixels(a.original,a.clean,a.visible,a.final,a.plan);
  assert.ok(proof);assert.ok(trailingUrlPrefixRemoval(a.original,a.clean,a.plan));assert.ok(proof.removed[0]>=20&&proof.written[0]>=20&&proof.finalDelta[0]>=20);
 }
});
test('no proof for overhang, wrong color, dirty underlay, missing glyphs, URL or neighbor damage, displaced frame or carrier raster drift',()=>{
 const mutants=[
  a=>set(a.original,25,12,[0,0,0]),a=>set(a.original,8,11,[0,112,192]),
  a=>set(a.clean,8,11,[1,1,1]),a=>set(a.visible,30,10,[255,255,255]),
  a=>set(a.final,30,10,[255,255,255]),a=>set(a.clean,6,23,[255,255,255]),
  a=>set(a.visible,6,23,[255,255,255]),a=>set(a.final,6,23,[255,255,255]),
  a=>{a.visible.pixels.set(a.clean.pixels);a.final.pixels.set(a.clean.pixels);},
  a=>set(a.visible,10,11,[255,0,0]),a=>set(a.final,10,11,[10,10,10]),
  a=>a.plan.urlX=24.2,a=>a.plan.paintAuthority=true,a=>a.final.point=(x,y)=>[x+1,32-y],
 ];
 for(const m of mutants){const a=sample(1);m(a);assert.equal(trailingUrlPrefixPixels(a.original,a.clean,a.visible,a.final,a.plan),null);}
});
