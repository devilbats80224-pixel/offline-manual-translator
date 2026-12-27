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

test('ordinary exact crop results reuse only identical pixels and mode, clone rows, and never replace confirmation or other sessions',async()=>{
 const source=new Uint8ClampedArray(8*8*4).fill(255);
 const c=()=>({width:8,height:8,getContext(){return {getImageData:()=>({data:source.slice()})};}});
 let calls=0;
 const open=async()=>({recognize:async()=>{calls++;return [{text:'LABEL',confidence:95,bbox:{x0:1,y0:1,x1:4,y1:4}}];},close(){}});
 const owner=need()(open);
 const first=await owner.recognize(0,c(),11,true);first[0].text='changed';
 assert.equal((await owner.recognize(1,c(),undefined,true))[0].text,'LABEL');
 assert.equal(calls,1);assert.equal(owner.cropReuseHits(),1);
 source[5]=0;await owner.recognize(1,c(),11,true);assert.equal(calls,2);
 source[5]=255;await owner.recognize(0,c(),7,true);assert.equal(calls,3);
 await owner.recognize(0,c(),11,false);assert.equal(calls,4);
 owner.close();
 const other=need()(open);await other.recognize(0,c(),11,true);assert.equal(calls,5);other.close();
});
test('changed crop during inference, empty or oversized result cannot seed a later recognition',async()=>{
 const source=new Uint8ClampedArray(8*8*4).fill(255);
 const c={width:8,height:8,getContext(){return {getImageData:()=>({data:source.slice()})};}};
 let calls=0;const owner=need()(async()=>({recognize:async()=>{calls++;if(calls===1)source[9]=0;return calls===2?[]:[{text:'LABEL'}];},close(){}}));
 await owner.recognize(0,c,11,true);source[9]=255;
 await owner.recognize(0,c,11,true);
 await owner.recognize(0,c,11,true);assert.equal(calls,3);
 await owner.recognize(0,c,11,true);assert.equal(calls,3);
 const big={width:1000,height:1000,getContext(){assert.fail('oversized pixel read');}};
 await owner.recognize(0,big,11,true);assert.equal(calls,4);owner.close();
});
