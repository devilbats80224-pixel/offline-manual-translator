import test from 'node:test';
import assert from 'node:assert/strict';
import {prefetchImagePages} from '../src/image-prefetch.mjs';

test('recognition starts before body translation requests any recognized page',async()=>{
 const calls=[];
 const p=prefetchImagePages(async(emit,signal)=>{
   calls.push('start');
   await emit(1,{labels:[{text:'Screen Label'}]});
   calls.push('recognized');
 },{maxBytes:1_000});
 await Promise.resolve();await Promise.resolve();
 assert.deepEqual(calls,['start','recognized']);
 assert.deepEqual(await p.take(1),{labels:[{text:'Screen Label'}]});
 assert.equal(await p.take(2),null);
 await p.close();
});
test('a byte cap, error or cancellation leaves unrecognised pages to the original path',async()=>{
 let stopped=false;
 const p=prefetchImagePages(async(emit,signal)=>{
   await emit(1,{text:'ok'});
   await emit(2,{text:'abc'.repeat(100)});
   stopped=signal.aborted;
 },{maxBytes:50});
 assert.deepEqual(await p.take(1),{text:'ok'});
 assert.equal(await p.take(2),null);
 assert.equal(stopped,true);
 await p.close();
 const q=prefetchImagePages(async()=>{throw Error('worker failed');});
 assert.equal(await q.take(1),null);
 await q.close();
});

test('two OCR lanes preserve original ranges and deliver pages in order',async()=>{
 const {scanImageGroups,chooseImageLanes}=await import('../src/image-prefetch.mjs');
 const active=[],emitted=[];
 let release;
 const waiting=new Promise(r=>{release=r;});
 const options={first:1,last:10,lanes:2,shouldStop:()=>false,emit:(index)=>emitted.push(index)};
 await scanImageGroups(async(first,last,send)=>{
   active.push([first,last]);
   if(first===1)await waiting;
   for(let i=first;i<=last;i++)send(i,{labels:[]});
   if(first===5){
     assert.deepEqual(emitted,[]);
     release();
   }
 },options);
 assert.deepEqual(active,[[1,4],[5,8],[9,10]]);
 assert.deepEqual(emitted,[1,2,3,4,5,6,7,8,9,10]);
 assert.equal(chooseImageLanes({pages:18,memory:8,cores:8,pointer:'fine'}),2);
 assert.equal(chooseImageLanes({pages:4,memory:8,cores:8,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:18,memory:4,cores:8,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:18,memory:8,cores:8,pointer:'coarse'}),1);
});

test('an incomplete range cannot silently allow later OCR pages through',async()=>{
 const {scanImageGroups}=await import('../src/image-prefetch.mjs');
 const emitted=[];
 await assert.rejects(scanImageGroups(async(first,last,emit)=>{
  if(first===1){emit(1,{});throw new Error('worker incomplete');}
  for(let i=first;i<=last;i++)emit(i,{});
 },{first:1,last:8,lanes:2,shouldStop:()=>false,emit:i=>emitted.push(i)}),/worker incomplete/u);
 assert.deepEqual(emitted,[1]);
});
