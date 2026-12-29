import test from 'node:test';
import assert from 'node:assert/strict';
import {equalReviewedFixedBytes} from '../src/native-reviewed-fixed-bytes.mjs';
test('ordinary fixed RGBA comparison is bit exact for every alignment, length, byte and tail',()=>{
 for(let n=0;n<81;n++)for(let ao=0;ao<4;ao++)for(let bo=0;bo<4;bo++){
  const a=new Uint8ClampedArray(n+4).subarray(ao,ao+n),b=new Uint8ClampedArray(n+4).subarray(bo,bo+n);
  for(let i=0;i<n;i++)a[i]=b[i]=(i*23+17)%256;
  assert.equal(equalReviewedFixedBytes(a,b,true),true);
  for(let i=0;i<n;i++){const old=b[i];b[i]=old^128;assert.equal(equalReviewedFixedBytes(a,b,true),false);b[i]=old;assert.equal(equalReviewedFixedBytes(a,b,true),true);}
  assert.equal(equalReviewedFixedBytes(a,new Uint8ClampedArray(n+1),true),false);
  assert.equal(equalReviewedFixedBytes(a,new Uint8Array(a),true),false);
 }
});
test('RGBA comparator rejects fake typed/backing views and never invokes own accessors',()=>{
 const originals=[new Uint8ClampedArray([5]),new Uint8ClampedArray([5])];let called=0;
 const checks=['buffer','length','byteLength','byteOffset','every','set','constructor',Symbol.iterator];
 for(const k of checks){const a=new Uint8ClampedArray([5]);Object.defineProperty(a,k,{configurable:true,get(){called++;throw Error('fake');}});assert.equal(equalReviewedFixedBytes(a,originals[1],true),false);assert.equal(equalReviewedFixedBytes(originals[0],a,true),false);}
 const b=new Uint8ClampedArray([5]);Object.defineProperty(b.buffer,'byteLength',{get(){called++;throw Error('fake backing');}});assert.equal(equalReviewedFixedBytes(originals[0],b,true),false);
 assert.equal(equalReviewedFixedBytes({length:1,every:()=>true},originals[1],true),false);assert.equal(called,0);
});
