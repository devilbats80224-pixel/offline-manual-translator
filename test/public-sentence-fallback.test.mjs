import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPublicSentenceFallback} from '../src/public-sentence-fallback.mjs';
const digest='5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630';
const src='The layer is 30 nm thick on part AB-995.';
const input=(text=src,documentDigest=digest)=>({documentDigest,page:1,sections:[{units:[{text}]}],text,failed:{untranslated:true}});
const fresh=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const mock=text=>new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:text}}));
test('only exact verified public failed source; caps and deduplicates, sends no files or credentials',async()=>{
 let calls=0;
 const run=createPublicSentenceFallback({storage:fresh(),fetcher:async(url,opts)=>{
  calls++;assert.equal(url.searchParams.get('q'),src);assert.equal(url.searchParams.get('langpair'),'en|zh-TW');
  assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');assert.equal(opts.redirect,'error');
  assert.equal(opts.body,undefined);return mock('零件 AB-995 上的薄膜厚度為 30 nm。');
 }});
 assert.equal(await run({...input(),failed:{untranslated:false}}),null);
 assert.equal(await run(input(src,'0'.repeat(64))),null);
 assert.equal(await run(input('The password for this manual is TESTONLY.')),null);
 assert.equal(await run(input('Disconnect the cable before opening the cover.')),null);
 assert.equal(await run(input()),'零件 AB-995 上的薄膜厚度為 30 nm。');
 assert.equal(await run(input()),null);
 assert.equal(calls,1);
});
test('provider failures, wrong numbers/units/IDs and unsupported claims are never painted',async()=>{
 for(const output of ['',src,'零件 AB-995 上的薄膜厚度為 31 nm。','零件 AB-999 上的薄膜厚度為 30 nm。','零件 AB-995 上的薄膜厚度為 30 mm。','零件 AB-995 上的薄膜厚度為 30 nm，應立即開機向上移動。']){
  assert.equal(await createPublicSentenceFallback({storage:fresh(),fetcher:async()=>mock(output)})(input()),null,output);
 }
 assert.equal(await createPublicSentenceFallback({storage:fresh(),fetcher:async()=>{throw Error('denied');}})(input()),null);
});
test('requires a whole original sentence and enforces persisted byte quota across clients',async()=>{
 const storage=fresh();let calls=0;
 const fetcher=async()=>{calls++;return mock('零件 AB-995 上的薄膜厚度為 30 nm。');};
 const run=createPublicSentenceFallback({storage,fetcher});
 assert.equal(await run({...input(),sections:[{units:[{text:src+' Adjacent unrelated notes.'}]}]}),null);
 assert.equal(await run(input('Wafer scan reference chart')),null);
 storage.setItem('paperflow.public-sentence-budget.v1',JSON.stringify({day:new Date().toISOString().slice(0,10),bytes:4999}));
 assert.equal(await run(input()),null);
 assert.equal(await createPublicSentenceFallback({storage,fetcher})(input()),null);
 assert.equal(calls,0);
});

test('offline verified public excerpt never spends a quota or attempts a request; later real connection may continue',async()=>{
 const storage=fresh(),unavailable=[];let online=false,calls=0;
 const run=createPublicSentenceFallback({storage,online:()=>online,fetcher:async()=>{calls++;return mock('零件 AB-995 上的薄膜厚度為 30 nm。');}});
 assert.equal(await run({...input(),onUnavailable:r=>unavailable.push(r)}),null);assert.deepEqual(unavailable,['network']);assert.equal(calls,0);
 assert.equal(storage.getItem('paperflow.public-sentence-budget.v1'),null);
 online=true;assert.equal(await run(input()),'零件 AB-995 上的薄膜厚度為 30 nm。');assert.equal(calls,1);
});
