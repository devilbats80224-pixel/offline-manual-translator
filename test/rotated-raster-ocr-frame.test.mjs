import test from 'node:test';
import assert from 'node:assert/strict';
import {rotatedRasterOcrFrame,verifiedExclusiveRasterInk,parsedRasterGroupIdentity} from '../src/rotated-raster-ocr-frame.mjs';

function viewport(rotation,scale=2){
 const matrices={90:[0,scale,scale,0,-20*scale,-10*scale],180:[-scale,0,0,scale,110*scale,-20*scale],270:[0,-scale,-scale,0,220*scale,110*scale]};
 const [a,b,c,d,e,f]=matrices[rotation],det=a*d-b*c;
 return {rotation,scale,transform:[a,b,c,d,e,f],width:(rotation===180?100:200)*scale,height:(rotation===180?200:100)*scale,
  convertToViewportPoint:(x,y)=>[a*x+c*y+e,b*x+d*y+f],
  convertToPdfPoint:(x,y)=>[(d*(x-e)-c*(y-f))/det,(-b*(x-e)+a*(y-f))/det]};
}
const figure=[20,40,60,160],box=[30,70,42,125];
test('display-oriented rotated source crop maps all four corners and PDF embed uses right-angle',()=>{
 for(const rot of [90,180,270]){
  const pv=viewport(rot), f=rotatedRasterOcrFrame({viewport:pv,rotation:rot,box:rot===180?[30,70,52,82]:box,figure});
  assert.ok(f);
  const [l,t,r,b]=f.pixelRect;
  const [u,v]=pv.convertToViewportPoint(f.stamp.x,f.stamp.y);
  assert.deepEqual([u,v],[l,b]);assert.ok(r>l&&b>t);
  assert.equal(f.stamp.rotate,rot);
  const theta=rot*Math.PI/180;
  const round=z=>z.map(Math.round);
  assert.deepEqual(round(pv.convertToViewportPoint(f.stamp.x+f.stamp.width*Math.cos(theta),f.stamp.y+f.stamp.width*Math.sin(theta))),[r,b]);
  assert.deepEqual(round(pv.convertToViewportPoint(f.stamp.x-f.stamp.height*Math.sin(theta),f.stamp.y+f.stamp.height*Math.cos(theta))),[l,t]);
 }
});
test('clipped, neighboring overlapping or skew/reflection mismatched geometry is not a candidate',()=>{
 const pv=viewport(90);
 assert.equal(rotatedRasterOcrFrame({viewport:pv,rotation:0,box,figure}),null);
 assert.equal(rotatedRasterOcrFrame({viewport:{...pv,transform:[0,2,-2,0,0,0]},rotation:90,box,figure}),null);
 assert.equal(rotatedRasterOcrFrame({viewport:pv,rotation:90,box:[19,70,42,125],figure}),null);
 assert.equal(rotatedRasterOcrFrame({viewport:pv,rotation:90,box,figure,protectedBoxes:[[41,124,50,134]]}),null);
});
test('source operators must prove exclusive ink, unchanged with native text off and all ink gone with raster off',()=>{
 const w=20,h=16, base=Uint8ClampedArray.from({length:w*h*4},()=>255), rgb=base.slice();
 for(let i=0;i<14;i++){const k=((5+Math.floor(i/7))*w+(5+i%7))*4;rgb.fill(10,k,k+3)}
 const input={w,h,original:rgb,withoutNative:rgb.slice(),withoutRaster:base};
 assert.equal(verifiedExclusiveRasterInk(input),14);
 const native=input.withoutNative.slice();native[0]=0;
 assert.equal(verifiedExclusiveRasterInk({...input,withoutNative:native}),0);
 const foreign=base.slice();foreign[(5*w+5)*4]=0;
 assert.equal(verifiedExclusiveRasterInk({...input,withoutRaster:foreign}),0);
 const edge=rgb.slice();edge.fill(0,0,3);
 assert.equal(verifiedExclusiveRasterInk({...input,original:edge,withoutNative:edge}),0);
});
test('reviewed asymmetric pad only narrows inside the proven image and never permits ink touching the rim',()=>{
 const pv=viewport(90), localBox=[30,70,42,125], tightFigure=[29.8,69,54,126];
 const f=rotatedRasterOcrFrame({viewport:pv,rotation:90,box:localBox,figure:tightFigure,inwardPad:[2.4,1.2,2.4,2.4]});
 assert.ok(f);
 assert.ok(f.pdfBox.every((v,i)=>i<2?v>=tightFigure[i]:v<=tightFigure[i]));
 assert.equal(rotatedRasterOcrFrame({viewport:pv,rotation:90,box:localBox,figure:tightFigure,inwardPad:[2.4,10,2.4,2.4]}),null);
});

test('approved group identity fails closed on duplicate, wrong kind or changed operand even with same index',()=>{
 const list={fnArray:[1,2,13,3,4,5,13,3,4],argsArray:[]};
 list.argsArray[2]=['left',320,26];list.argsArray[6]=['right',320,26];
 const first=parsedRasterGroupIdentity(list,13,[2,6]);assert.ok(first);
 assert.equal(parsedRasterGroupIdentity(list,13,[2,2]),null);
 assert.equal(parsedRasterGroupIdentity(list,12,[2,6]),null);
 list.argsArray[6]=['right',321,26];assert.notEqual(parsedRasterGroupIdentity(list,13,[2,6]),first);
});
