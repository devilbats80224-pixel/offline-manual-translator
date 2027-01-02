import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runOrderedInference,SecondaryInferenceError} from '../src/ordered-inference.mjs';

test('uses idle lane immediately, returns source order, and runs only two at once',async()=>{
 const active=new Set(), started=[]; let release;const stalled=new Promise(r=>{release=r;});
 let sawThird;const third=new Promise(r=>{sawThird=r;});
 const pending=runOrderedInference(['slow','fast','next'],async (value,lane)=>{
  assert.ok(!active.has(lane));active.add(lane);started.push([value,lane]);
  if(value==='slow')await stalled;
  if(value==='next')sawThird();
  active.delete(lane);return value.toUpperCase();
 },{parallel:true});
 await third;
 assert.deepEqual(started,[['slow',0],['fast',1],['next',1]]);
 release();assert.deepEqual(await pending,['SLOW','FAST','NEXT']);
});

test('secondary failure retries only its unfinished item on primary, once',async()=>{
 const choices=[];
 const result=await runOrderedInference(['a','b','c','d'],async(t,lane)=>{
  choices.push([t,lane]); if(lane===1)throw new SecondaryInferenceError('lost secondary');
  await Promise.resolve();return t;
 },{parallel:true});
 assert.deepEqual(result,['a','b','c','d']);
 assert.deepEqual(choices.filter(([t])=>t==='b'),[['b',1],['b',0]]);
 assert.equal(choices.filter(([,w])=>w===1).length,1);
});

test('abort and real processing failure are not swallowed or retried',async()=>{
 const c=new AbortController();
 await assert.rejects(runOrderedInference(['a','b'],async()=>{c.abort();return 'late';},{parallel:true,signal:c.signal}),{name:'AbortError'});
 const seen=[];
 await assert.rejects(runOrderedInference(['a','b'],async(x,lane)=>{seen.push([x,lane]);if(lane===1)throw Error('format error');return x;},{parallel:true}),/format error/u);
 assert.deepEqual(seen,[['a',0],['b',1]]);
});

test('auxiliary eligibility is device resource based, not source size',async()=>{
 const {allowAuxiliaryInference:ok}=await import('../src/ordered-inference.mjs');
 const medium={bytes:3000000,pages:18,cores:6,memory:8};
 for(const patch of [{},{bytes:17*1024*1024},{pages:1},{pages:27}])assert.equal(ok({...medium,...patch}),true);
 for(const patch of [{cores:2},{memory:2},{memory:NaN},{memory:undefined}])assert.equal(ok({...medium,...patch}),false);
});

test('resource-admitted independent owners exceed two, compare as each completes and return source order',async()=>{
 const gates=Array.from({length:3},()=>{let resolve;const promise=new Promise(r=>resolve=r);return {resolve,promise};});
 const started=[],compared=[];
 const pending=runOrderedInference(['slow','middle','fast','next'],async(value,lane)=>{
  started.push([value,lane]);if(value!=='next')await gates[lane].promise;compared.push(value);return value.toUpperCase();
 },{width:3});
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(started,[['slow',0],['middle',1],['fast',2]]);
 gates[2].resolve();await new Promise(r=>setImmediate(r));
 assert.deepEqual(compared,['fast','next']);gates[1].resolve();gates[0].resolve();
 assert.deepEqual(await pending,['SLOW','MIDDLE','FAST','NEXT']);
});

test('two additional failed sessions retry only their unfinished owners once on primary',async()=>{
 const calls=[];
 const output=await runOrderedInference(['a','b','c','d','e'],async(value,lane)=>{
  calls.push([value,lane]);if(lane>0)throw new SecondaryInferenceError('session failed');
  await Promise.resolve();return value;
 },{width:3});
 assert.deepEqual(output,['a','b','c','d','e']);
 for(const [value,lane] of calls.filter(([,lane])=>lane>0))assert.deepEqual(calls.filter(([v])=>v===value),[[value,lane],[value,0]]);
 assert.equal(calls.length,7);
});

test('production owner width uses global session budget, independent from the page-ahead scheduler',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const independentOwnerWidth=\(\)=>sharedBodyPool\?modelPoolCapacity\(inferenceResources\(\)\):1/);
 assert.match(app,/runOrderedInference\(input,work,\{width:independentOwnerWidth\(\),signal\}\)/);
 assert.match(app,/const allowAhead=.*canPair\(i\)/);
 assert.match(app,/return await plan\.completeIndependentOwner\(styled\)/);
 assert.doesNotMatch(app,/canParallelInference/);
});
