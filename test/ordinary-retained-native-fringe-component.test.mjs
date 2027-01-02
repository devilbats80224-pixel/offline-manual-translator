import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {retainedNativeFringeComponent} from '../src/ordinary-exact-recovered-visual.mjs';

// Physical projection of the retained raised-sign line and preceding
// native literal, normalized to a small local test canvas. Ink is synthetic
// and intentionally touches the owner's adjacent same-line glyph, not the
// preceding literal. No source frame is stored in the test.
const q=(a,x,y)=>a[0]<=x&&x<a[2]&&a[1]<=y&&y<a[3];
function fixture(){
 const width=40,height=30,old=new Uint8ClampedArray(width*height*4).fill(255),paint=(p,x,y,v=0)=>p.set([v,v,v,255],(y*width+x)*4);
 const supports=[[1,14,20,29],[19,10,31,24]],foreign=(x,y)=>q([1,1,38,12],x,y);
 for(let x=3;x<32;x++)paint(old,x,8);
 paint(old,24,11,248);paint(old,25,11,244);
 for(let y=12;y<22;y++)paint(old,24,y);
 for(let x=13;x<=24;x++)paint(old,x,20);
 const clean=old.slice();
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(supports.some(a=>q(a,x,y)))paint(clean,x,y,255);
 return {width,height,old,clean,host:old.slice(),supports,foreign,blocked:()=>false,ink:[0,0,0],x:24,y:11,paint};
}
test('separate selected raised sign can cross a blank foreign text envelope in source omission only',()=>{
 const a=fixture();
 assert.equal(a.foreign(a.x,a.y),true,'old envelope-only rule refuses actual selected fringe');
 assert.equal(retainedNativeFringeComponent(a),true);
 assert.equal(retainedNativeFringeComponent({...a,x:25}),true);
 const source=fs.readFileSync(new URL('../src/ordinary-exact-recovered-visual.mjs',import.meta.url),'utf8');
 assert.match(source,/sourceProtectedAt\(own\[0\],x,y\)/);
 assert.match(source,/sourceProtectedAt\(i,x,y\)/);
 assert.match(source,/const sameBacking=\(x,y\)=>[\s\S]*?return !protectedAt\(x,y\)/,'target geometry still protects every foreign envelope');
 assert.match(source,/if\(!scene\|\|protectedApprovedOccurrences\|\|!scene\.current\(\)/,'strict and stale leases cannot use fringe exception');
});
test('actual foreign ink touch, residual clean ink, photo/link/mark, changed host and no exclusive owner stay held',()=>{
 for(const change of [
  a=>{a.paint(a.old,24,10);a.paint(a.old,24,9);},
  a=>a.paint(a.clean,24,15),
  a=>a.blocked=(x,y)=>x===24&&y===15,
  a=>a.paint(a.host,24,15,99),
  a=>a.foreign=()=>true,
  a=>a.supports=[[19,10,25,15]],
 ]){
  const a=fixture();change(a);assert.equal(retainedNativeFringeComponent(a),false);
 }
});
