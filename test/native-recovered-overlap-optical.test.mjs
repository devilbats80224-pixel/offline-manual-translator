import test from 'node:test';
import assert from 'node:assert/strict';
import {proveRecoveredOverlappingSourceRows as prove} from '../src/native-recovered-overlap-optical.mjs';
const scopes=Object.freeze([[1,2,7,7],[1,1,7,5]].map(Object.freeze)),protect=Object.freeze([[1,6,7,8]].map(Object.freeze));
function fixture(){
 const w=8,h=8,viewportTransform=[1,0,0,-1,0,8],point=(x,y)=>[x,8-y],white=()=>new Uint8ClampedArray(w*h*4).fill(255),a=white(),b=white(),ink=(p,x,y)=>p.set([0,0,0,255],(y*w+x)*4),clear=(p,x,y)=>p.set([255,255,255,255],(y*w+x)*4);
 ink(a,2,1);ink(b,2,1);ink(a,2,3);ink(a,2,5);
 const frame=pixels=>({w,h,pixels,point,viewportTransform:viewportTransform.slice()});
 const original=frame(a),clean=frame(b),first=new Uint8ClampedArray(a),second=new Uint8ClampedArray(a);
 clear(first,2,3);clear(second,2,5);
 const rows=[first,second],read=async i=>frame(new Uint8ClampedArray(rows[i]));
 return {original,clean,rows,read,frame,ink,clear,args:{original,clean,sourceScopes:scopes,protectedScopes:protect,read,current:()=>true}};
}
test('overlapping real conservative source scopes require unique actual per-row deltas and preserve retained heading',async()=>{
 const f=fixture(),r=await prove(f.args);assert.ok(r);assert.deepEqual(r.scopes,[[2,4,3,5],[2,2,3,3]]);
 assert.deepEqual(r.read(0).pixels,f.rows[0]);assert.deepEqual(r.read(1).pixels,f.rows[1]);assert.equal(r.paintAuthority,false);
 f.original.pixels[0]--;assert.equal(r.current(),false);f.original.pixels[0]++;assert.equal(r.current(),false);assert.equal(r.read(0),null);
});
test('reject duplicate attribution, protected glyph, missing full delta, exterior change, wrong clean, backing alias and terminal drift',async()=>{
 for(const change of [
  f=>f.clear(f.rows[1],2,3),f=>f.clear(f.rows[0],2,1),f=>f.ink(f.rows[0],0,0),f=>f.ink(f.clean.pixels,2,3),f=>f.rows[1]=f.rows[0].slice(),f=>{f.args.read=async()=>f.original;},f=>{const old=f.args.read;f.args.read=async i=>{const a=await old(i);f.clean.pixels[0]--;return a;};}
 ]){const f=fixture();change(f);assert.equal(await prove(f.args),null);}
});
