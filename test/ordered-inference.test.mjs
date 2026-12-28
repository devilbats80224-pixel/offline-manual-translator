import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runOrderedInference,SecondaryInferenceError,waitForSelectedPreviewInference} from '../src/ordered-inference.mjs';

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

test('auxiliary eligibility is bounded and serial for weak or tiny devices',async()=>{
 const {allowAuxiliaryInference:ok}=await import('../src/ordered-inference.mjs');
 const medium={bytes:3000000,pages:18,cores:6,memory:undefined};
 assert.equal(ok(medium),true);
 for(const patch of [{bytes:17*1024*1024},{cores:2},{cores:4},{pages:7},{pages:27},{memory:2},{memory:NaN}]){
  assert.equal(ok({...medium,...patch}),false);
 }
});

test('selected first-useful inference admission is event-driven, current page runnable and late releases cannot start stale work',async()=>{
 let holder=1,live=true,notes=0,sends=0;const listeners=new Set(),controller=new AbortController();
 const args=page=>({page,signal:controller.signal,holderPage:()=>holder,subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)},current:()=>live,onDeferred:()=>notes++});
 const notify=()=>{for(const fn of [...listeners])fn();};
 assert.equal(waitForSelectedPreviewInference(args(1)),null);
 const held=waitForSelectedPreviewInference(args(2)).then(()=>sends++);await Promise.resolve();assert.equal(sends,0);assert.equal(notes,1);
 holder=3;notify();await Promise.resolve();assert.equal(sends,0);
 holder=2;notify();await held;assert.equal(sends,1);assert.equal(listeners.size,0);
 holder=1;const next=waitForSelectedPreviewInference(args(3)).then(()=>sends++);holder=null;notify();await next;assert.equal(sends,2);
 holder=1;const abort=waitForSelectedPreviewInference(args(2)).then(()=>sends++);controller.abort();await assert.rejects(abort,e=>e.name==='AbortError');holder=null;notify();assert.equal(sends,2);assert.equal(listeners.size,0);
 let current=true;holder=1;const other=new AbortController(),stale=waitForSelectedPreviewInference({...args(2),signal:other.signal,current:()=>current}).then(()=>sends++);current=false;notify();await assert.rejects(stale,e=>e.name==='AbortError');assert.equal(listeners.size,0);assert.equal(sends,2);
});

test('actual app binds selected priority at exact per-page model boundaries and cannot prioritize speculative unrelated pages',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('async function translateJobs('),end=app.indexOf("$('go').onclick",begin),body=app.slice(begin,end);
 assert.match(body,/translateDraft\(text,lane,provenance,job=null,doc=null,page=null,section=null\)/);
 assert.match(body,/current:\(\)=>running===job&&job.doc===doc&&doc.sections\[page-1\]===section&&section\?\.p===page&&!cancelled/);
 assert.match(body,/translateDraft\(text,lane,provenance,j,coverageDoc,sourcePage,s\)/);
 assert.match(body,/translateOnDemand\(text,signal,provenance,null,beforeModel\)/);
 assert.match(body,/const client=await extraSession;\s*for\(let wait=beforeModel\?\.\(\);wait;wait=beforeModel\?\.\(\)\)await wait/);
 assert.match(body,/allowAhead=canPair\(i\)&&!j.pageReuse&&i\+1<stopAt&&currentPdfPreviewRecognitionPage\(j\)===null/);
 const onDemand=app.slice(app.indexOf('async function translateOnDemand'),app.indexOf('async function prepareEngine'));
 assert.match(onDemand,/const engine=await ensureEngine\(\);\s*for\(let wait=beforeModel\?\.\(\);wait;wait=beforeModel\?\.\(\)\)await wait/);
});

test('actual primary model send stays unsent during unrelated first-useful holder; selected and existing in-flight run',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),source=app.slice(app.indexOf('async function translateOnDemand'),app.indexOf('async function prepareEngine'));
 const sent=[],listeners=new Set(),controller=new AbortController();let holder=null,finishOld;
 const client={translate:async text=>{sent.push(text);if(text==='already-running')return new Promise(r=>{finishOld=r;});return text;}};
 const call=new Function('ensureEngine',source+'return translateOnDemand;')(async()=>client);
 const gate=page=>()=>waitForSelectedPreviewInference({page,signal:controller.signal,holderPage:()=>holder,subscribe:f=>{listeners.add(f);return ()=>listeners.delete(f)},current:()=>true});
 const old=call('already-running',controller.signal,null,null,gate(2));await Promise.resolve();assert.deepEqual(sent,['already-running']);
 holder=1;const waiting=call('unrelated',controller.signal,null,null,gate(2));const selected=call('selected',controller.signal,null,null,gate(1));await selected;
 assert.deepEqual(sent,['already-running','selected']);finishOld('done');assert.equal(await old,'done');
 holder=null;for(const fn of [...listeners])fn();assert.equal(await waiting,'unrelated');assert.deepEqual(sent,['already-running','selected','unrelated']);assert.equal(listeners.size,0);
});
