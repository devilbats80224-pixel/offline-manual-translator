import test from 'node:test';
import assert from 'node:assert/strict';
import {exactWhiteOcrMargin} from '../src/ocr-exact-white-margin.mjs';
const image=(w,h)=>new Uint8ClampedArray(w*h*4).fill(255);
const put=(a,w,x,y,rgba)=>a.set(rgba,(y*w+x)*4);
const region={x:80,y:60,w:100,h:12};
test('one exact real white-margin crop retains every nonwhite source pixel and actual projection',()=>{
 const w=420,h=260,p=image(w,h);
 for(let y=60;y<137;y++)for(let x=80;x<312;x++)if((x+y)%3===0)put(p,w,x,y,[15,42,77,255]);
 put(p,w,79,59,[254,255,255,255]);put(p,w,312,138,[255,255,255,254]);
 const before=p.slice(),a=exactWhiteOcrMargin(p,w,h,[region]);assert.ok(a);
 assert.deepEqual([a.x,a.y,a.width,a.height],[67,47,258,104]);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const at=(y*w+x)*4;
  if(x>=a.x&&x<a.x+a.width&&y>=a.y&&y<a.y+a.height){const b=((y-a.y)*a.width+x-a.x)*4;assert.deepEqual(a.pixels.subarray(b,b+4),p.subarray(at,at+4));}
  else assert.deepEqual([...p.subarray(at,at+4)],[255,255,255,255]);
 }
 assert.deepEqual(p,before);
 // Actual current crop projection is an exact coordinate translation, not
 // image resize or independent fitted replacement.
 const local={x0:15,y0:20,x1:50,y1:35};assert.deepEqual([local.x0+a.x,local.y0+a.y,local.x1+a.x,local.y1+a.y],[82,67,117,82]);
});
test('blank, no trustworthy source margin, full extent or edge ink never becomes a dropped source claim',()=>{
 const w=200,h=150,p=image(w,h);
 assert.equal(exactWhiteOcrMargin(p,w,h,[region]),null);
 put(p,w,0,0,[255,254,255,255]);put(p,w,w-1,h-1,[0,0,0,255]);
 assert.equal(exactWhiteOcrMargin(p,w,h,[region]),null);
 const isolated=image(w,h);put(isolated,w,0,49,[255,255,255,254]);put(isolated,w,20,75,[0,0,0,255]);
 assert.equal(exactWhiteOcrMargin(isolated,w,h,[]),null);
 assert.equal(exactWhiteOcrMargin(isolated,w,h,[{...region,h:NaN}]),null);
 const a=exactWhiteOcrMargin(isolated,w,h,[region]);assert.ok(a);assert.equal(a.x,0);
 assert.deepEqual([...a.pixels.subarray((49-a.y)*a.width*4,(49-a.y)*a.width*4+4)],[255,255,255,254]);
 assert.equal(exactWhiteOcrMargin(new Uint8ClampedArray(3),w,h,[region]),null);
});