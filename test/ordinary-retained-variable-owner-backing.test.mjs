import test from 'node:test';
import assert from 'node:assert/strict';
import * as runtime from '../src/ordinary-exact-recovered-visual.mjs';
const W=6,H=5,white=[255,255,255,255],yellow=[255,225,0,255],blue=[0,30,120,255],black=[0,0,0,255],ink=[0,0,0];
const offset=(x,y)=>(y*W+x)*4;
function fixture(){
 const clean=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)clean.set(x<3?white:yellow,offset(x,y));
 clean.set(blue,offset(1,1)); // independent unchanged vector color, even inside SHOW box.
 const old=clean.slice();for(const [x,y] of [[2,2],[3,2],[4,2]])old.set(black,offset(x,y));
 return {width:W,height:H,scope:[0,0,W,H],supports:[[1,1,4,4]],other:[],old,clean,host:old.slice(),ink,protectedAt:(x,y)=>x===1&&y===1,sourceProtectedAt:(x,y)=>x===1&&y===1};
}
test('selected actual local background is not required to have a globally flat RGB, while unchanged colored mark is retained',()=>{
 const q=fixture(),r=runtime.collectRetainedSelectedSourceDelta(q);
 assert.deepEqual(r?.reason,null);
 assert.deepEqual(r?.deltas,[[offset(2,2),offset(2,2)],[offset(3,2),offset(3,2)],[offset(4,2),offset(4,2)]]);
 assert.deepEqual(r?.fringeSupports,[[4,2,5,3]]);
 assert.deepEqual(Array.from(q.old.subarray(offset(1,1),offset(1,1)+4)),blue);
});
test('actual changed foreign, wrong host, unselected disconnected fringe and incompatible ink still refuse',()=>{
 const q=fixture(),r=runtime.collectRetainedSelectedSourceDelta;
 assert.equal(r({...q,sourceProtectedAt:(x,y)=>x===3&&y===2}).reason,'protected-source-foreign');
 const host=q.host.slice();host.set(blue,offset(2,2));assert.equal(r({...q,host}).reason,'protected-source-host');
 const foreign=q.old.slice();foreign.set(black,offset(0,0));assert.equal(r({...q,old:foreign,host:foreign}).reason,'protected-source-fringe');
 const wrong=q.old.slice();wrong.set([255,0,0,255],offset(3,2));assert.equal(r({...q,old:wrong,host:wrong}).reason,'protected-source-ink');
});
