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

test('two OCR lanes split the short tail and deliver every page in original order',async()=>{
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
 assert.deepEqual(active,[[1,4],[5,8],[9,9],[10,10]]);
 assert.deepEqual(emitted,[1,2,3,4,5,6,7,8,9,10]);
 assert.equal(chooseImageLanes({pages:18,memory:8,cores:8,pointer:'fine'}),2);
 assert.equal(chooseImageLanes({pages:10,memory:8,cores:4,pointer:'fine'}),2);
 assert.equal(chooseImageLanes({pages:13,memory:8,cores:3,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:13,memory:undefined,cores:10,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:9,memory:16,cores:10,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:13,memory:16,cores:10,pointer:'none'}),1);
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

test('PDF artwork source loads once per lane across groups and closes each task once',async()=>{
 const {scanImageGroups,createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 assert.equal(typeof createDocumentIllustrationSession,'function','share a PDF source task per illustration lane');
 const opens=[],closes=[],seen=[];
 const owner=createDocumentIllustrationSession(lane=>{
  opens.push(lane);
  return {promise:Promise.resolve({document:'immutable-fixture',lane}),destroy(){closes.push(lane);}};
 },async(source,first,last,emit,stop)=>{
  assert.equal(source.document,'immutable-fixture');
  for(let p=first;p<=last&&!stop();p++)emit(p,{labels:[]});
 });
 try{
  await scanImageGroups((first,last,accept,stop,lane)=>owner.scan(lane,first,last,accept,stop),{
   first:1,last:13,lanes:2,shouldStop:()=>false,emit:p=>seen.push(p),
  });
 }finally{await owner.close();await owner.close();}
 assert.deepEqual(seen,Array.from({length:13},(_,i)=>i+1));
 assert.deepEqual(opens.sort(),[0,1]);assert.deepEqual(closes.sort(),[0,1]);
});

test('cancellation during PDF source loading releases the caller and destroys once',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const ctl=new AbortController(),stalled=new Promise(()=>{});
 let loads=0,closed=0,scans=0;
 const owner=createDocumentIllustrationSession(()=>{loads++;return {promise:stalled,destroy(){closed++;}};},
  ()=>{scans++;},ctl.signal);
 const pending=owner.scan(0,1,4,()=>{},()=>false);
 await Promise.resolve();ctl.abort();
 await assert.rejects(pending,{name:'AbortError'});
 await owner.close();assert.deepEqual([loads,closed,scans],[1,1,0]);
});

test('a changed document identity cannot use a previous PDF source or open another lane',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const original={},other={};
 let current=original,opens=0,closes=0,scans=0;
 const owner=createDocumentIllustrationSession(()=>{opens++;return {promise:Promise.resolve(original),destroy(){closes++;}};},
  ()=>{scans++;},null,()=>current===original);
 await owner.scan(0,1,4,()=>{},()=>false);
 current=other;
 await assert.rejects(owner.scan(1,5,8,()=>{},()=>false),{name:'AbortError'});
 await owner.close();
 assert.deepEqual([opens,scans,closes],[1,1,1]);
});


test('phase observation is sourced from the active scan and cannot reject an OCR page',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const ctl=new AbortController(),phases=[],rows=[];
 const owner=createDocumentIllustrationSession(()=>({promise:Promise.resolve({}),destroy(){}}),
  async(_page,_lo,_hi,emit,_stop,_recognize,_signal,observe)=>{
   observe('whole-image',3,0,0,1500);
   emit(3,{labels:['kept']});
   ctl.abort();
   observe('image-crop',3,1,1,400);
  },ctl.signal);
 await assert.rejects(owner.scan(0,3,3,(_p,r)=>rows.push(r),()=>false,()=>[],(...args)=>{
  phases.push(args);throw Error('Observer failure must not alter outputs');
 }),{name:'AbortError'});
 await owner.close();
 assert.deepEqual(phases,[['whole-image',3,0,0,1500]]);
 assert.deepEqual(rows,[{labels:['kept']}]);
});
