import test from 'node:test';import assert from 'node:assert/strict';
import {opposingTileSeamPlan,whiteOpposingClipMargin} from '../src/pdf-opposing-tile-seam.mjs';
const rects=[[96.6,309.78,488.6,323.38],[96.6,295.92,511,309.52]];
const transforms=[1.8,2,3].map(s=>[s,0,0,-s,0,792*s]);
test('actual opposing source geometry old overlap one projected cell, inset clips preserve original masks at all three proof scales',()=>{
 const plan=opposingTileSeamPlan(rects,transforms);assert.ok(plan);assert.equal(plan.cells,1);
 assert.equal(plan.clips[0][1],310);assert.equal(plan.clips[1][3],309.5);
 const projection=(r,t)=>[Math.floor(r[0]*t[0]+t[4]),Math.floor(r[3]*t[3]+t[5]),Math.ceil(r[2]*t[0]+t[4]),Math.ceil(r[1]*t[3]+t[5])];
 const [u,l]=rects.map(r=>projection(r,transforms[1]));assert.equal(u[3]-l[1],1);
 for(const t of transforms){const [a,b]=plan.clips.map(r=>projection(r,t));assert.ok(a[3]<=b[1]);}
 assert.equal(rects[0][1],309.78);assert.equal(rects[1][3],309.52);
});
test('foreign text image/rule, physically overlapping and unsupported transforms are rejected',()=>{
 for(const obstacle of [[100,309.6,101,309.7],[101,310,103,311]])assert.equal(opposingTileSeamPlan(rects,transforms,[obstacle]),null);
 assert.equal(opposingTileSeamPlan([rects[0],[96,295,511,310]],transforms),null);
 assert.equal(opposingTileSeamPlan(rects,[[0,2,-2,0,0,0]]),null);
});
test('only fully opaque white clipped margin is discardable; actual target ink/alpha is never clipped',()=>{
 const p=opposingTileSeamPlan(rects,transforms),width=10,height=34;
 for(let k=0;k<2;k++){
  const data=new Uint8Array(width*height*4).fill(255);data[(17*width+2)*4]=0;
  assert.equal(whiteOpposingClipMargin(data,width,height,rects[k],p.clips[k]),true);
  const i=(k===0?(height-1)*width:0)*4;
  data[i]=254;assert.equal(whiteOpposingClipMargin(data,width,height,rects[k],p.clips[k]),false);
  data[i]=255;data[i+3]=254;assert.equal(whiteOpposingClipMargin(data,width,height,rects[k],p.clips[k]),false);
 }
});
