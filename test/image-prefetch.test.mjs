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
