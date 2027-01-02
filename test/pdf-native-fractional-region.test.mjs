import test from 'node:test';
import assert from 'node:assert/strict';
import {stageFractionalNativeRegion,fractionalRegionPixels} from '../src/pdf-native-fractional-region.mjs';
const snap={sourceSha:'a'.repeat(64),finalSha:'b'.repeat(64),page:3,width:928,height:1200,
 transform:[1.5151515151515151,0,0,-1.5151515151515151,0,1200]};
const rect=[100,200,104,204],patchRect=[101,201,103,203];
const old=[39,61,70,255],keep=[56,61,63,255],blue=[0,112,192,255];
function rgba(...ink){
 const out=new Uint8Array(4*4*4).fill(255);
 for(const [x,y,c] of ink)out.set(c,(x+y*4)*4);
 return out;
}
const setup=()=>({identity:snap,scope:rect,patchRect,host:rgba([0,0,old],[3,3,keep]),
 original:rgba([0,0,old],[3,3,keep]),owned:rgba([0,0,old]),
 omitted:rgba([3,3,keep]),retained:rgba([3,3,keep]),freshInk:rgba([1,1,blue]),
 reopened:rgba([1,1,blue],[3,3,keep])});
test('fractional region stages only the independently witnessed native erasure plus paper-bound Chinese ink',()=>{
 const data=setup(),receipt=stageFractionalNativeRegion(data);
 assert.ok(receipt);
 const output=fractionalRegionPixels(receipt,{...snap,scope:rect});
 assert.deepEqual(output,{x:100,y:200,width:4,height:4,rgba:rgba([1,1,blue],[3,3,keep])});
 output.rgba.fill(0);data.reopened.fill(0);
 assert.deepEqual(fractionalRegionPixels(receipt,{...snap,scope:rect}).rgba,rgba([1,1,blue],[3,3,keep]));
 assert.equal(fractionalRegionPixels(receipt,{...snap,scope:[101,200,105,204]}),null);
 assert.equal(fractionalRegionPixels(receipt,{...snap,transform:[1,0,0,-1,0,1200],scope:rect}),null);
 assert.equal(fractionalRegionPixels({...receipt},{...snap,scope:rect}),null);
});
test('reject an untrusted host / unrelated retained stroke / displaced new ink / reopened mismatch / alpha',()=>{
 for(const alter of [
  x=>x.host[3]=254,
  x=>x.host[0]=old[0]+1,
  x=>x.retained[60]=255,
  x=>x.freshInk.set(blue,60), // fresh new raster cannot touch foreign ink
  x=>x.reopened.set(blue,60), // candidate renderer attempts to touch foreign ink
  x=>x.owned.set(old,60), // unrelated foreground cannot be claimed as owned
  x=>x.retained.set(keep,20), // independent original is NOT white in the approved ink patch
  x=>x.patchRect=[99,201,103,203],
 ]){
  const input=setup();alter(input);assert.equal(stageFractionalNativeRegion(input),null);
 }
 const x=setup(),a=new AbortController();a.abort();
 assert.equal(stageFractionalNativeRegion({...x,signal:a.signal}),null);
});

test('a proved crop transaction writes only its absolute source rectangle in a separately preserved original frame',()=>{
 const x=setup(),receipt=stageFractionalNativeRegion(x),out=fractionalRegionPixels(receipt,{...snap,scope:rect});
 assert.ok(out);
 const [left,top]=rect,source=new Uint8Array(snap.width*snap.height*4).fill(255);
 // Two independently-known exterior controls model surrounding document ink.
 source.set(keep,(199*snap.width+97)*4);source.set(blue,(204*snap.width+101)*4);
 for(let y=0;y<out.height;y++)source.set(x.host.subarray(y*out.width*4,(y+1)*out.width*4),((top+y)*snap.width+left)*4);
 const painted=source.slice();
 for(let y=0;y<out.height;y++)painted.set(out.rgba.subarray(y*out.width*4,(y+1)*out.width*4),((out.y+y)*snap.width+out.x)*4);
 let inside=0,outside=0;
 for(let i=0;i<painted.length;i+=4){
  if([0,1,2,3].every(n=>painted[i+n]===source[i+n]))continue;
  const px=i/4%snap.width,py=Math.floor(i/(4*snap.width));
  if(px>=rect[0]&&px<rect[2]&&py>=rect[1]&&py<rect[3])inside++;else outside++;
 }
 assert.deepEqual({inside,outside},{inside:2,outside:0});
 assert.deepEqual(painted.slice((203*snap.width+103)*4,(203*snap.width+103)*4+4),Uint8Array.from(keep));
});

test('fractional transaction compares live source and writes exact dirty runs, not the bounding crop',async()=>{
 const {paintFractionalNativeRegion}=await import('../src/pdf-native-fractional-region.mjs');
 const a=setup(),receipt=stageFractionalNativeRegion(a),view={...snap,scope:rect},calls=[];
 let live=Uint8ClampedArray.from(a.host);
 const painter={canvas:{width:snap.width,height:snap.height},getImageData:()=>({data:live.slice()}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData(image,x,y,localX,localY,w,h){calls.push([x,y,localX,localY,w,h]);}};
 const abort=new AbortController();abort.abort();
 assert.equal(paintFractionalNativeRegion({receipt,view,context:painter,signal:abort.signal}),null);assert.equal(calls.length,0);
 live[60]^=1;
 assert.equal(paintFractionalNativeRegion({receipt,view,context:painter}),null);assert.equal(calls.length,0);
 live=Uint8ClampedArray.from(a.host);
 assert.deepEqual(paintFractionalNativeRegion({receipt,view,context:painter}),{pixels:2,runs:2});
 assert.deepEqual(calls,[[100,200,0,0,1,1],[100,200,1,1,1,1]]);
});

test('host compositing accepts real opaque data on alpha-enabled contexts, not attributes or an unproved copier',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas');
 const {copyAndPaintFractionalNativeRegion}=await import('../src/pdf-native-fractional-region.mjs');
 const a=setup(),receipt=stageFractionalNativeRegion(a),view={...snap,scope:rect};
 for(const fault of [undefined,'transparent','wrong-scope','wrong-copy','wrong-dirty','foreign-ink','aliased','abort']){
  const source=createCanvas(snap.width,snap.height).getContext('2d',{alpha:true});
  const target=fault==='aliased'?source:createCanvas(snap.width,snap.height).getContext('2d',{alpha:true});
  const {width,height}=snap;
  assert.equal(source.getContextAttributes().alpha,true);
  source.fillStyle='#ffffff';source.fillRect(0,0,width,height);
  const img=source.createImageData(4,4);img.data.set(a.host);source.putImageData(img,100+(fault==='wrong-scope'?1:0),200);
  source.fillStyle='#111111';source.fillRect(0,0,1,1);
  if(fault==='transparent')source.clearRect(8,8,1,1);
  const before=source.getImageData(0,0,width,height).data;
  const write=target.putImageData.bind(target);
  let dirty=0;
  if(fault==='wrong-copy')target.putImageData=(img,x,y,...r)=>write(img,x+1,y,...r);
  else if(fault==='wrong-dirty')target.putImageData=(img,x,y,...r)=>write(img,x+Number(r.length>0),y,...r);
  else if(fault==='foreign-ink')target.putImageData=(img,x,y,...r)=>{
   write(img,x,y,...r);
   if(r.length&&dirty++===0){target.fillStyle='#272727';target.fillRect(0,1,1,1);}
  };
  const control=new AbortController();if(fault==='abort')control.abort();
  const result=copyAndPaintFractionalNativeRegion({receipt,view,source,target,signal:control.signal});
  if(fault)assert.equal(result,null,fault);
  else{
   assert.deepEqual(result,{pixels:2,runs:2});
   assert.deepEqual(target.getImageData(100,200,4,4).data,Uint8ClampedArray.from(a.reopened));
   assert.deepEqual(target.getImageData(0,0,1,1).data,Uint8ClampedArray.from([17,17,17,255]));
  }
  assert.deepEqual(source.getImageData(0,0,width,height).data,before,fault);
 }
});

test('fractional host copy, proof and take read bounded wider stripes without missing any tail pixel',async()=>{
 const {copyAndPaintFractionalNativeRegion,verifyFractionalNativePresentation}=await import('../src/pdf-native-fractional-region.mjs');
 const a=setup(),receipt=stageFractionalNativeRegion(a),view={...snap,scope:rect},{width,height}=snap;
 function frame(){
  const pixels=new Uint8ClampedArray(width*height*4).fill(255),reads=[];
  const canvas={width,height},ctx={canvas,createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   getImageData(x,y,w,h){reads.push([x,y,w,h]);const image=this.createImageData(w,h);for(let r=0;r<h;r++)image.data.set(pixels.subarray(4*((y+r)*width+x),4*((y+r)*width+x+w)),r*w*4);return image;},
   putImageData(img,x,y,dx=0,dy=0,w=img.width,h=img.height){for(let r=dy;r<dy+h;r++)pixels.set(img.data.subarray(4*(r*img.width+dx),4*(r*img.width+dx+w)),4*((y+r)*width+x+dx));}};
  return {pixels,reads,ctx};
 }
 const source=frame(),target=frame();
 for(let r=0;r<4;r++)source.pixels.set(a.host.subarray(r*16,(r+1)*16),4*((rect[1]+r)*width+rect[0]));
 source.pixels.set(keep,4*(width*height-1)); // final exterior pixel must survive
 const before=source.pixels.slice(),args={receipt,view,source:source.ctx,target:target.ctx},fullReads=f=>f.reads.filter(r=>r[0]===0&&r[2]===width);
 assert.deepEqual(copyAndPaintFractionalNativeRegion(args),{pixels:2,runs:2});
 assert.equal(Math.ceil(height/32),38);
 assert.equal(fullReads(source).length,20,'two exact full-frame passes use 10 stripes each, not 38');
 assert.equal(fullReads(target).length,20);
 assert.ok([...fullReads(source),...fullReads(target)].every(r=>r[3]*width*4<=4096*32*4));
 const wanted=before.slice();for(let r=0;r<4;r++)wanted.set(a.reopened.subarray(r*16,(r+1)*16),4*((rect[1]+r)*width+rect[0]));
 assert.deepEqual(target.pixels,wanted);assert.deepEqual(source.pixels,before);
 assert.equal(verifyFractionalNativePresentation(args),true);assert.equal(fullReads(source).length,30);assert.equal(fullReads(target).length,30);
 target.pixels[target.pixels.length-4]^=1;assert.equal(verifyFractionalNativePresentation(args),false);target.pixels.set(keep,target.pixels.length-4);
 source.pixels[source.pixels.length-1]=254;assert.equal(verifyFractionalNativePresentation(args),false);source.pixels[source.pixels.length-1]=255;
 target.reads.length=source.reads.length=0;const controller=new AbortController(),get=source.ctx.getImageData.bind(source.ctx);
 source.ctx.getImageData=(...r)=>{const out=get(...r);if(r[1]>=128)controller.abort();return out;};
 assert.equal(copyAndPaintFractionalNativeRegion({...args,signal:controller.signal}),null);
 assert.ok(fullReads(source).length<10,'abort prevents remaining source stripes');
});
test('large actual fractional scope and >8192 dirty runs are not omitted; current source readback streams and verifies all writes',async()=>{
 const {paintFractionalNativeRegion}=await import('../src/pdf-native-fractional-region.mjs');
 const w=500,h=500,identity={...snap,page:25,width:w,height:h,transform:[1,0,0,-1,0,h]},scope=[0,0,w,h],patchRect=[8,8,w-8,h-8],paper=new Uint8Array(w*h*4).fill(255),host=paper.slice(),owned=paper.slice(),freshInk=paper.slice(),reopened=paper.slice(),retained=paper.slice();
 host.set(old,0);owned.set(old,0);const foreign=(w*h-1)*4;host.set(keep,foreign);retained.set(keep,foreign);reopened.set(keep,foreign);
 let expected=1;for(let y=10;y<50;y++)for(let x=10;x<w-10;x+=2){const at=(y*w+x)*4;freshInk.set(blue,at);reopened.set(blue,at);expected++;}
 assert.ok(w*h>200000&&expected>8192);
 const receipt=stageFractionalNativeRegion({identity,scope,patchRect,host,original:host.slice(),owned,omitted:retained.slice(),retained,freshInk,reopened});assert.ok(receipt);
 const data=Uint8ClampedArray.from(host),calls=[];
 const context={canvas:{width:w,height:h},getImageData(x,y,width,height){return{data:data.slice(y*w*4,(y+height)*w*4)}},createImageData(width,height){return{width,height,data:new Uint8ClampedArray(width*height*4)}},putImageData(img,x,y,dx,dy,width,height){calls.push([x,y,dx,dy,width,height]);assert.equal(height,1);data.set(img.data.subarray((dy*img.width+dx)*4,(dy*img.width+dx+width)*4),((y+dy)*w+x+dx)*4)}};
 const painted=paintFractionalNativeRegion({receipt,view:{...identity,scope},context});assert.deepEqual(painted,{pixels:expected,runs:expected});assert.equal(calls.length,expected);assert.deepEqual(data,Uint8ClampedArray.from(reopened));
 const altered=host.slice();altered[foreign]=255;assert.equal(stageFractionalNativeRegion({identity,scope,patchRect,host:altered,original:host,owned,omitted:retained,retained,freshInk,reopened}),null);
});
