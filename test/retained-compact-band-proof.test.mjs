import test from 'node:test';
import assert from 'node:assert/strict';
import {dualBomPixelProof} from './public-dual-bom-visual.mjs';
import {reconcileRetainedCompactBand} from './retained-compact-band-proof.mjs';
const width=24,height=20,band=[1,1,23,12],masks=[[2,2,5,7],[8,2,11,7]],boxes=[[14,7,20,17]];
const set=(p,x,y,rgb)=>p.set([...rgb,255],(y*width+x)*4),black=[0,0,0],white=[255,255,255];
function setup(){
 const original=new Uint8ClampedArray(width*height*4).fill(255);
 for(const [l,t] of masks)for(let y=t;y<t+3;y++)set(original,l,y,black);
 set(original,15,10,black);set(original,15,14,black);
 const independent=original.slice(),prior=original.slice();
 for(const [l,t] of masks)for(let y=t;y<t+3;y++){set(prior,l,y,white);set(prior,l+1,y,black);}
 const expected=prior.slice();set(expected,15,10,white);set(expected,15,14,white);set(expected,16,15,black);
 return {original,independent,actual:expected.slice(),prior,expected,width,height,boxes,band,masks,historicalOwned:1};
}
test('old broad-band red becomes exact source-attributed green; old two compact masks and all other band bytes retained',()=>{
 const a=setup(),old=dualBomPixelProof({...a,before:a.original,after:a.actual,channels:4}),frozen=a.actual.slice();
 assert.equal(old.protectedChanged,1);const result=reconcileRetainedCompactBand(a);
 assert.equal(result.bandRemoved,1);assert.equal(result.changed,3);assert.deepEqual(result.restoredProof,{...old,protectedChanged:0});assert.deepEqual(a.actual,frozen);
 for(const mutate of [
  q=>set(q.actual,21,10,black), // foreign protected band
  q=>set(q.actual,15,10,[10,10,10]), // actual target differs
  q=>{set(q.actual,17,10,black);set(q.expected,17,10,black);}, // new target paint in old protected blank
  q=>{set(q.actual,15,10,[20,20,20]);set(q.expected,15,10,[20,20,20]);}, // source removal not pure white
  q=>set(q.independent,21,10,black), // source differs inside band
  q=>set(q.prior,15,14,[100,100,100]), // prior owner differs
  q=>q.historicalOwned=2,
  q=>q.actual=q.expected,
  q=>q.boxes=[[2,2,20,17]], // would rewrite old compact pixels if chosen
 ]){
  const q=setup();mutate(q);if(q.boxes[0][0]===2){set(q.expected,2,2,black);set(q.actual,2,2,black);}
  assert.equal(reconcileRetainedCompactBand(q),null);
 }
});
