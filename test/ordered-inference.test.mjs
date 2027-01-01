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
