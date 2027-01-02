import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {ordinaryRetainedOverlapConflict} from '../src/pdf-local-multiline-preview.mjs';
function fixture(){
 const width=9,height=7,original=new Uint8ClampedArray(width*height*4).fill(255),host=original.slice(),next=host.slice(),set=(p,x,y,v)=>p.set([v,v,v,255],(y*width+x)*4);
 // A prior sibling removed its old source glyph. Current selected target
 // is allowed by the real local preparation to occupy this true vacancy.
 set(original,4,4,0);set(next,4,4,30);
 return {width,height,original,host,next,x:0,y:0,priorText:[[2,2,7,6]],protectedBoxes:[],currentOrdinaryTargetBoxes:[[3,3,6,6]],set};
}
test('current ordinary target may use truly cleared prior source vacancy, not stale original geometry',()=>{
 const a=fixture();assert.equal(ordinaryRetainedOverlapConflict({...a,currentOrdinaryTargetBoxes:null}),true,'old rule forbids even opaque white vacancy');
 assert.equal(ordinaryRetainedOverlapConflict(a),false);
 const code=fs.readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(code,/currentOrdinaryTargetBoxes:prepared\.current\(\)&&live\(\)\?prepared\.boxes\.slice\(1\):null/);
});
test('prior translated ink, its actual target glyph envelope, unrelated hard owner and unproved box stay protected',()=>{
 for(const change of [
  a=>a.set(a.host,4,4,50),
  a=>{a.set(a.host,5,4,70);a.set(a.next,5,4,70);},
  a=>a.protectedBoxes=[[4,4,5,5]],
  a=>a.currentOrdinaryTargetBoxes=[[5,5,6,6]],
  a=>a.next[(4*a.width+4)*4+3]=100,
  a=>a.currentOrdinaryTargetBoxes=[[0,0,10,10]],
 ]){const a=fixture();change(a);assert.equal(ordinaryRetainedOverlapConflict(a),true);}
});
