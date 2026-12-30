import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyRotatedOrdinarySourceDelta as run} from '../src/ordinary-rotated-preview-source.mjs';
const W=12,H=8,white=()=>new Uint8ClampedArray(W*H*4).fill(255),idx=(x,y)=>y*W+x,selected=[{supports:[[2,2,5,5]]},{supports:[[8,2,10,5]]}],base={width:W,height:H,selected,hard:[]};
const image=(x,y,rgba)=>{const a=white();a.set(rgba,idx(x,y)*4);return a;};
test('actual selected logical right fringe is uniquely attributed, only dark gray to exact white',()=>{
 const a=run({...base,old:image(5,3,[103,103,103,255]),cleaned:white()});
 assert.deepEqual(a.fringePixels,[[idx(5,3)],[]]);assert.deepEqual(a.changed,[[idx(5,3)*4],[]]);assert.equal(a.invalid.size,0);
});
test('foreign, ambiguous, protected, colored and nonwhite output cannot be committed',()=>{
 assert.equal(run({...base,old:image(6,3,[103,103,103,255]),cleaned:white()}),null);
 assert.equal(run({...base,selected:[selected[0],{supports:[[6,2,8,5]]}],old:image(5,3,[103,103,103,255]),cleaned:white()}),null);
 for(const opts of [
  {hard:[[5,3,6,4]],old:image(5,3,[103,103,103,255]),cleaned:white()},
  {old:image(5,3,[103,102,103,255]),cleaned:white()},
  {old:image(5,3,[103,103,103,254]),cleaned:white()},
  {old:image(5,3,[103,103,103,255]),cleaned:image(5,3,[254,254,254,255])}
 ]){const a=run({...base,...opts});assert.deepEqual([...a.invalid],[0]);assert.deepEqual(a.changed,[[],[]]);}
});
test('the two actual outer AA pixels require connected, accepted first fringe; no recursive or protected extension',()=>{
 const a=white();for(const [x,y]of [[5,3],[6,3],[6,4]])a.set([103,103,103,255],idx(x,y)*4);
 const b=run({...base,old:a,cleaned:white()});assert.deepEqual(b.fringePixels,[[idx(5,3),idx(6,3),idx(6,4)],[]]);
 assert.equal(run({...base,old:image(6,3,[103,103,103,255]),cleaned:white()}),null);
 a.set([103,103,103,255],idx(7,4)*4);assert.equal(run({...base,old:a,cleaned:white(),selected:[selected[0]]}),null);
 a.set([255,255,255,255],idx(7,4)*4);const c=run({...base,old:a,cleaned:white(),hard:[[6,3,7,4]]});assert.deepEqual([...c.invalid],[0]);
});
