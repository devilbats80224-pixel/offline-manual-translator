import test from 'node:test';
import assert from 'node:assert/strict';
import * as image from '../src/image-prefetch.mjs';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const need=()=>{assert.equal(typeof image.createDocumentOCRSession,'function');return image.createDocumentOCRSession;};

test('single same-document lane reuses one worker across bands; every region and mode are submitted in order',async()=>{
 const session=need();let opens=0,closes=0;const hits=[];
 for(const [last,regionCount] of [[10,29],[13,39]]){
  const owner=session(async()=>{opens++;return {recognize:async(c,mode)=>{hits.push([last,c,mode]);return c;},close:()=>{closes++;}};});
  const seen=[];let sent=0;
  try{
   await image.scanImageGroups(async(first,end,deliver,stop,lane)=>{
    for(let i=first;i<=end;i++){
     const count=i===last?regionCount-sent:2;
     for(let n=0;n<count;n++)await owner.recognize(lane,++sent,n%2?7:11);
     deliver(i,{labels:[]});
    }
   },{first:1,last,lanes:1,shouldStop:()=>false,emit:i=>seen.push(i)});
  }finally{owner.close();}
  assert.deepEqual(seen,Array.from({length:last},(_,i)=>i+1)); assert.equal(sent,regionCount);
 }
 assert.equal(opens,2);assert.equal(closes,2);
 for(const [pages,regions] of [[10,29],[13,39]]){
  const calls=hits.filter(x=>x[0]===pages);
  assert.deepEqual(calls.map(c=>c[1]),Array.from({length:regions},(_,i)=>i+1));
  assert.ok(calls.every(c=>[7,11].includes(c[2])));
 }
});

test('two bounded lanes stay separate, balance the final band and close only the acquired workers',async()=>{
 const owner=need()(async lane=>({recognize:async x=>[lane,x],close:()=>stops.push(lane)}));
 const stops=[],visited=[],emitted=[];
 try{
  await image.scanImageGroups(async(first,last,deliver,stop,lane)=>{
   for(let page=first;page<=last;page++){visited.push(await owner.recognize(lane,page,7));deliver(page,{});}
  },{first:1,last:13,lanes:2,shouldStop:()=>false,emit:i=>emitted.push(i)});
 }finally{owner.close();}
 assert.deepEqual(emitted,Array.from({length:13},(_,i)=>i+1));
 assert.deepEqual(visited.filter(x=>x[0]===1).map(x=>x[1]),[5,6,7,8,12,13]);
 assert.deepEqual(stops.sort(),[0,1]);
});

test('user cancellation rejects a pending recognition and closes its acquired worker exactly once',async()=>{
 const controller=new AbortController(),waiting=deferred();let calls=0,closed=0;
 const owner=need()(async()=>({recognize:()=>{calls++;return waiting.promise;},close:()=>{closed++;}}),controller.signal);
 const active=owner.recognize(0,1,11);
 await flush();assert.equal(calls,1);
 controller.abort();await assert.rejects(active,{name:'AbortError'});
 owner.close();assert.equal(closed,1);
 waiting.resolve('stale');await flush();
 await assert.rejects(owner.recognize(0,2,11),{name:'AbortError'});
 assert.equal(calls,1);
});

test('closing stale boot unblocks prefetch and disposes an OCR handle only if it later arrives',async()=>{
 const creating=deferred();let calls=0,closed=0;
 const pre=image.prefetchImagePages(async(_emit,signal)=>{
  const owner=need()(()=>creating.promise,signal);
  try{await owner.recognize(0,1,11);}finally{owner.close();}
 });
 await flush();await pre.close();assert.equal(await pre.take(1),null);assert.equal(closed,0);
 creating.resolve({recognize:()=>{calls++;},close:()=>{closed++;}});
 await flush();assert.equal(closed,1);assert.equal(calls,0);
});

test('rejecting one worker closes it and cannot submit later bands with a poisoned handle',async()=>{
 let opens=0,closes=0,calls=0;
 const owner=need()(async()=>{opens++;return {recognize:()=>{calls++;throw Error('engine rejected');},close:()=>{closes++;}};});
 await assert.rejects(owner.recognize(0,1,11),/engine rejected/);
 await assert.rejects(owner.recognize(0,2,7),{name:'AbortError'});
 owner.close();assert.deepEqual([opens,closes,calls],[1,1,1]);
});

test('the exact same lane starts one worker while its first actual raster renders, not after render or for any other lane',async()=>{
 const boot=deferred(),ownerOpen=[],events=[];
 const owner=need()(lane=>{ownerOpen.push(lane);events.push('boot');return boot.promise;});
 try{
  const preparing=owner.prepare(0);
  await flush();
  assert.deepEqual(ownerOpen,[0]);
  events.push('rendering');
  const again=owner.prepare(0);
  const recognizing=owner.recognize(0,'page and crop',11);
  await flush();assert.deepEqual(events,['boot','rendering']);
  boot.resolve({recognize:async(...args)=>{events.push(args);return ['same rows'];},close:()=>{}});
  await Promise.all([preparing,again]);
  assert.deepEqual(await recognizing,['same rows']);
  assert.deepEqual(ownerOpen,[0]);
  assert.deepEqual(events,['boot','rendering',['page and crop',11]]);
 }finally{owner.close();}
});
test('an early lane preparation never opens another worker after denial or stale cancellation',async()=>{
 const open=deferred();let boots=0,closed=0,reads=0;
 const owner=need()(()=>{boots++;return open.promise;});
 const pending=owner.prepare(0);await flush();
 owner.close();await assert.rejects(pending,{name:'AbortError'});
 await assert.rejects(owner.prepare(0),{name:'AbortError'});
 open.resolve({recognize(){reads++;},close(){closed++;}});
 await flush();assert.deepEqual([boots,closed,reads],[1,1,0]);
 const failure=need()(()=>{throw Error('boot rejected');});
 await assert.rejects(failure.prepare(0),/boot rejected/);
 await assert.rejects(failure.recognize(0,{},11),/boot rejected/);
 failure.close();
});
