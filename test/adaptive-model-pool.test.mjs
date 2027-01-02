import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdaptiveModelPool,modelPoolCapacity,embeddedModelBytes} from '../src/adaptive-model-pool.mjs';
const tick=()=>new Promise(r=>setImmediate(r));
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {resolve,promise};};
const opts={cores:12,memoryGiB:16,packedModelBytes:80*1024*1024};
test('capacity derives only from measured resources, not source size/page count',()=>{
 assert.ok(modelPoolCapacity(opts)>2);
 assert.equal(modelPoolCapacity({...opts,memoryGiB:2}),1);
 assert.equal(modelPoolCapacity({...opts,memoryGiB:undefined}),1);
 assert.equal(modelPoolCapacity({...opts,pressure:true}),1);
});
test('independent owner results complete immediately, one session per lane, primary-only work stays primary',async()=>{
 let opened=0,closed=0;const gates=[defer(),defer(),defer()],seen=[];
 const pool=createAdaptiveModelPool({resources:()=>opts,openAuxiliary:async()=>({client:++opened,close:()=>closed++})});
 const a=pool.primary(async()=>{await gates[0].promise;seen.push('a');return 'a';});
 const b=pool.body(()=>assert.fail('primary busy'),async n=>{await gates[1].promise;seen.push('b');return 'b'+n;});
 const c=pool.body(()=>assert.fail('primary busy'),async n=>{await gates[2].promise;seen.push('c');return 'c'+n;});
 await tick();assert.equal(opened,2);gates[2].resolve();assert.equal(await c,'c2');assert.deepEqual(seen,['c']);gates[1].resolve();gates[0].resolve();
 assert.deepEqual(await Promise.all([a,b,c]),['a','b1','c2']);await pool.close();assert.equal(closed,2);
});
test('auxiliary boot failure and typed transport failure fall back once; semantic error never does',async()=>{
 const hold=defer();let attempts=0,opened=0;
 const pool=createAdaptiveModelPool({resources:()=>opts,openAuxiliary:async()=>{opened++;throw Error('boot');}});
 const a=pool.primary(()=>hold.promise);const b=pool.body(()=>++attempts,()=>assert.fail('no client'));await tick();hold.resolve();await a;assert.equal(await b,1);assert.equal(opened,1);await pool.close();
 const h=defer(),q=createAdaptiveModelPool({resources:()=>opts,openAuxiliary:async()=>({client:1,close(){}}),recoverable:e=>e.name==='NetworkError'});
 const p=q.primary(()=>h.promise),bad=q.body(()=>assert.fail('semantic must not retry'),()=>{throw Error('semantic');});
 await assert.rejects(bad,/semantic/);const retry=q.body(()=>++attempts,()=>{throw new DOMException('transport','NetworkError');});await tick();h.resolve();await p;assert.equal(await retry,2);await q.close();
});
test('queued abort does not invoke model and pressure prevents auxiliary admission',async()=>{
 const hold=defer(),controller=new AbortController();let invoked=0;
 const pool=createAdaptiveModelPool({resources:()=>({...opts,pressure:true}),openAuxiliary:async()=>{throw Error('unexpected');}});
 const a=pool.primary(()=>hold.promise),b=pool.body(()=>++invoked,()=>++invoked,controller.signal);controller.abort();await assert.rejects(b,{name:'AbortError'});hold.resolve();await a;await pool.close();assert.equal(invoked,0);
});

test('existing packed model descriptors count one immutable weight asset, no repeat copies or fetch',()=>{
 const first={dataset:{resource:'onnx/encoder.onnx',resourceBytes:'1234'},get textContent(){throw Error('must not read base64');}};
 const second={dataset:{resource:'onnx/encoder.onnx',resourceBytes:'1234'}};
 const decoder={dataset:{resource:'onnx/decoder.onnx'},textContent:'QUJD'};
 assert.equal(embeddedModelBytes([first,second,decoder,{dataset:{resource:'not-model.wasm'}}]),1237);
});
test('real pressure drains active auxiliary without cancelling completed owners, then queued owners use primary',async()=>{
 let pressure=false,closed=0;const main=defer(),aux=defer();
 const pool=createAdaptiveModelPool({resources:()=>({...opts,pressure}),openAuxiliary:async()=>({client:1,close(){closed++;}})});
 const a=pool.primary(()=>main.promise),b=pool.body(()=>assert.fail('aux already admitted'),()=>aux.promise);await tick();
 pressure=true;const c=pool.body(()=>3,()=>assert.fail('pressure must not open another session'));
 aux.resolve(2);assert.equal(await b,2);await tick();assert.equal(closed,1);main.resolve(1);assert.deepEqual(await Promise.all([a,c]),[1,3]);await pool.close();
});
