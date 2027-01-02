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
test('actual clamped readback can compare to private sealed byte snapshot without a new copy',()=>{
 for(let n=0;n<65;n++)for(let ao=0;ao<4;ao++)for(let bo=0;bo<4;bo++){
  const a=new Uint8ClampedArray(n+4).subarray(ao,ao+n),b=new Uint8Array(n+4).subarray(bo,bo+n);
  for(let i=0;i<n;i++)a[i]=b[i]=(i*7+22)%256;
  assert.equal(equalReviewedFixedBytes(a,b,true,false),true);
  for(let i=0;i<n;i++){const old=b[i];b[i]=old^1;assert.equal(equalReviewedFixedBytes(a,b,true,false),false);b[i]=old;}
  assert.equal(equalReviewedFixedBytes(a,new Uint8ClampedArray(a),true,false),false);
  assert.equal(equalReviewedFixedBytes(new Uint8Array(a),b,true,false),false);
 }
 const a=new Uint8ClampedArray([1,2,3,4]),b=new Uint8Array([1,2,3,4]);let count=0;Object.defineProperty(b,'length',{get(){count++;throw Error('fake')}});assert.equal(equalReviewedFixedBytes(a,b,true,false),false);assert.equal(count,0);
});

test('actual page snapshot and visual archive use strict word-wise fixed comparison for large images',async()=>{
 const {readFile}=await import('node:fs/promises');
 const files=await Promise.all(['pdf-preview-scope','reviewed-results-pack','visual-page-history','layout'].map(x=>readFile(new URL('../src/'+x+'.mjs',import.meta.url),'utf8')));
 assert.match(files[0],/const visualDraftBytesEqual=.*equalReviewedFixedBytes/);
 assert.match(files[1],/const sameBytes=.*equalReviewedFixedBytes/);
 assert.match(files[2],/equalReviewedFixedBytes\(seals\[0\],png\)&&equalReviewedFixedBytes\(seals\[1\],originalPNG\)/);
 assert.match(files[3],/equalReviewedFixedBytes\(ownerTarget.getImageData\(0,0,W,H\).data,provedAfter,true\)/);
 const w=928,h=1200,a=new Uint8ClampedArray(w*h*4),b=a.slice();
 for(const i of [0,4*w+2,a.length-1]){b[i]=255;assert.equal(equalReviewedFixedBytes(a,b,true),false);b[i]=0;}
 assert.equal(equalReviewedFixedBytes(a,b,true),true);
});
