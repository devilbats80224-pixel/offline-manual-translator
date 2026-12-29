import assert from 'node:assert/strict';
import test from 'node:test';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
import {proveOwnedGraphicMaskForPreview} from '../src/ocr-flat-label-layout.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
function make(i){
 const width=520,height=160,c=createCanvas(width,height),g=c.getContext('2d'),pixels=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const n=(y*width+x)*4,v=225+Math.floor((x*17+y*5)/(width+height));pixels.set([v,v+3,v+6,255],n);}
 g.putImageData(new ImageData(pixels,width,height),0,0);
 const frame=[8,8,width-8,height-8],source=[20,38,width-20,118],words=[[27,47,145,104],[160,47,312,104],[327,47,492,104]];
 g.fillStyle='rgb(23,30,35)';
 for(const start of [36,170,337])for(let k=0;k<5;k++){
  const x=start+k*18,y=62+i%3,stroke=3+i%3;g.fillRect(x,y,stroke,27);g.fillRect(x,y,11,stroke);g.fillRect(x,y+12,11,stroke);g.fillRect(x,y+24,11,stroke);
 }
 if(i>=6){g.fillRect(36,62+i%3,5,86-i%3);g.fillRect(25,137,130,5);}
 return {pixels:g.getImageData(0,0,width,height).data,width,height,frame,source,words};
}
const inputs=Array.from({length:10},(_,i)=>make(i));
const full=make(0);full.source=full.frame.slice();inputs.push(full);
const overlap=make(1);overlap.words=[[27,47,180,104],[160,47,345,104],[327,47,492,104]];inputs.push(overlap);
const outside=make(2);outside.words[0]=[1,1,145,104];inputs.push(outside);
const flat=make(0);flat.pixels.fill(0);for(let i=3;i<flat.pixels.length;i+=4)flat.pixels[i]=255;inputs.push(flat);
const extremes=make(0);for(let y=0;y<extremes.height;y++)for(let x=0;x<extremes.width;x++)if(x<20||x>500){const j=(y*extremes.width+x)*4;extremes.pixels[j]=extremes.pixels[j+1]=extremes.pixels[j+2]=x%2?255:0;}inputs.push(extremes);
const edge=make(0);for(let y=8;y<=65;y++)for(let x=36;x<39;x++){const j=(y*edge.width+x)*4;edge.pixels.set([23,30,35,255],j);}inputs.push(edge);
const compact=r=>r.value?{mode:r.value.mode,first:r.firstRefusal,refusal:r.refusal,w:r.value.w,h:r.value.h,count:r.value.count,components:r.value.components,background:r.value.background,ink:r.value.ink,mask:H(r.value.mask),available:H(r.value.available),replacement:H(r.value.replacement),original:H(r.value.original)}:{first:r.firstRefusal,refusal:r.refusal};

// Exact output hashes from the pre-change actual raster mask kernel. Includes
// every owned, available, reconstructed-background and original byte, plus
// measured ink, geometry, counts and the closed refusal states.
const oldPins=["3cd1cfaae5ed2fb2dbae894c624a99322b0bf12e7c71d709897ecf6c2955365c","1d99238f60604796e196601226716bb8598c83b093f3fe242d4bc2c43124448c","39cc9ad2fac0926d21581f4e9800d4d85ea49700313cced1daaabe1cc95f076a","3cd1cfaae5ed2fb2dbae894c624a99322b0bf12e7c71d709897ecf6c2955365c","1d99238f60604796e196601226716bb8598c83b093f3fe242d4bc2c43124448c","39cc9ad2fac0926d21581f4e9800d4d85ea49700313cced1daaabe1cc95f076a","3c01f46129df5f829ce9b1e9a8b2454c55a8505c89aec61953461fc6cb0c8cb0","3c01f46129df5f829ce9b1e9a8b2454c55a8505c89aec61953461fc6cb0c8cb0","3c01f46129df5f829ce9b1e9a8b2454c55a8505c89aec61953461fc6cb0c8cb0","3c01f46129df5f829ce9b1e9a8b2454c55a8505c89aec61953461fc6cb0c8cb0","98efa7bc87d5f6a034c751dc8fd5f09efe2e22bd7c01a73eafed62e935c4dbfd","1d99238f60604796e196601226716bb8598c83b093f3fe242d4bc2c43124448c","43b136769f285239944cf684384cac934d4adbe62c18e05b1daf6d3e8a74f925","9ff1b88264567fbfbf641152c754f6857adf9133c6bce503147e55b36cd3decb","c82841beb8a90f4dc0f0bb941b3ea0b260b55605bed58837be6d57bf8c9037f3","3c01f46129df5f829ce9b1e9a8b2454c55a8505c89aec61953461fc6cb0c8cb0"];
test('varied mask preserves actual 16 source/foreign/extreme cases while removing redundant byte-population sorts',()=>{
 const results=[],sorts=[];
 for(const input of inputs){
  let count=0;const orig=Array.prototype.sort;
  Array.prototype.sort=function(...a){count++;return orig.apply(this,a);};
  try{results.push(compact(proveOwnedGraphicMaskForPreview(input)));}finally{Array.prototype.sort=orig;sorts.push(count);}
 }
 assert.deepEqual(results.map(x=>H(JSON.stringify(x))),oldPins);
 assert.equal(results.slice(0,6).every(x=>x.mode==='varied'&&x.refusal===null),true);
 assert.equal(results.slice(6,10).every(x=>x.refusal==='connected-foreign'),true);
 // Deterministic work invariant, not an arbitrary machine timing threshold.
 assert.deepEqual(sorts,[1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1]);
});
