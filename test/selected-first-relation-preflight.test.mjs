import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=app.indexOf('function createSelectedPageRelationBarrier(');
const end=app.indexOf('async function translateJobs(',start);
assert.ok(start>=0&&end>start);
const barrier=new Function(app.slice(start,end)+'\nreturn createSelectedPageRelationBarrier;')();
const deferred=()=>{let release;const promise=new Promise(r=>release=r);return {promise,release};};
const turn=()=>new Promise(r=>setImmediate(r));
function fixture({early=true}={}){
 let current=true;const hold=deferred(),events=[],plans=new Map();
 const prepare=async index=>{
  events.push('lookup-'+index+'-enter');
  if(index===1)await hold.promise;
  events.push('lookup-'+index+'-done');
  return {batchCurrent:()=>current};
 };
 const schedule=barrier({start:0,stop:3,early,current:()=>current,prepare,retain:(i,p)=>{assert.ok(!plans.has(i));plans.set(i,p);}});
 return {schedule,events,plans,hold,retire:()=>{current=false;}};
}
test('known selected first page can settle before later relation lookup; fresh provider remains fenced',async()=>{
 const {schedule,events,plans,hold}=fixture();
 await schedule.initial();
 assert.deepEqual(events,['lookup-0-enter','lookup-0-done']);
 assert.equal(schedule.complete(),false);
 assert.ok(plans.get(0).batchCurrent());
 events.push('current-verified-first-page-commit');
 const a=schedule.all().then(()=>events.push('fresh-provider-A')),b=schedule.all().then(()=>events.push('fresh-provider-B'));
 await turn();
 assert.deepEqual(events,['lookup-0-enter','lookup-0-done','current-verified-first-page-commit','lookup-1-enter']);
 hold.release();await Promise.all([a,b]);
 assert.deepEqual([...plans.keys()],[0,1,2]);
 assert.equal(schedule.complete(),true);
 assert.equal(events.filter(x=>x==='lookup-1-enter').length,1);
 assert.ok(events.indexOf('fresh-provider-A')>events.indexOf('lookup-2-done'));
 assert.ok(events.indexOf('fresh-provider-B')>events.indexOf('lookup-2-done'));
});
test('ordinary or unknown selected page keeps complete relation barrier',async()=>{
 for(const early of [false,true]){
  const {schedule,events,hold}=fixture({early});let provider=0;
  const pending=schedule.initial().then(()=>schedule.all()).then(()=>provider++);
  await turn();
  assert.equal(provider,0);
  assert.equal(events.includes('lookup-1-enter'),true);
  assert.equal(events.includes('lookup-2-enter'),false);
  hold.release();await pending;
  assert.equal(provider,1);
  assert.deepEqual(events.slice(-2),['lookup-2-enter','lookup-2-done']);
 }
});
test('retired source during later relation work cannot cross provider or publish',async()=>{
 const {schedule,plans,hold,retire}=fixture();
 await schedule.initial();let ran=0;
 const pending=schedule.all().then(()=>ran++);
 await turn();retire();hold.release();
 await assert.rejects(pending,/已暫停/u);
 await assert.rejects(schedule.all(),/已暫停/u);
 assert.equal(ran,0);assert.deepEqual([...plans.keys()],[0]);assert.equal(schedule.complete(),false);
});
test('ordinary native selected fast path retains exact source, completeness and all fresh provider fences',()=>{
 const body=app.slice(app.indexOf('async function translateJobs('),app.indexOf("async function startExplicitFullSopReading("));
 assert.match(body,/async function translateDraft\(text,lane,provenance\)\{\s*if\(beforeFreshBodyProvider\)await beforeFreshBodyProvider\(\);\s*if\(ownerModelBatch[^\n]+return ownerModelBatch\.request\(text,provenance\);\s*return translateOnDemand\(text,signal,provenance\);/u);
 for(const name of ['nativeFallback.translate','publicTechnicalReference','explicitPublicSentence']){
  const calls=[...body.matchAll(new RegExp('await '+name.replace('.','\\.')+'\\(','gu'))];
  assert.ok(calls.length>0,name);
  for(const call of calls)assert.match(body.slice(Math.max(0,call.index-300),call.index),/beforeFreshBodyProvider/u);
 }
 assert.match(body,/if\(earlySelectedRelation&&\(i>relationStart\|\|j\.pageReuse\)\)await relationBarrier\.all\(\);/u);
 assert.match(body,/const allowAhead=\(!earlySelectedRelation\|\|relationBarrier\.complete\(\)\)&&canPair\(i\)/u);
 assert.match(body,/if\(\(!earlySelectedRelation\|\|relationBarrier\.complete\(\)\)&&!focus[^\n]*consumeReadySelectedFigureDuringBody/u);
 const research=app.slice(app.indexOf('function queuePublicMaintenance('),app.indexOf('const contextualLearningQueues='));
 assert.match(research,/documentDisallowsEgress\(job\)/u);assert.match(research,/a\?\.untranslated===true/u);assert.match(research,/if\(!failed\.length\)return/u);assert.match(research,/researchCurrent\(\{job,section,unit:u,failed:a,known,current:\(\)=>jobs\.includes\(job\)&&job\.doc===doc&&!cancelled,\s*originCurrent:\(\)=>!!readOrdinaryPublicLayoutOrigin\(doc,job\.file\)/u);
 assert.match(body,/if\(!clear\)await relationBarrier\.all\(\);[\s\S]*?if\(!relationCurrent\(\)\|\|associationToken&&!currentAssociation\(\)\)[\s\S]*?queuePublicMaintenance\(j,s,drafts\)/u);
 assert.match(body,/if\(!clear\)await relationBarrier\.all\(\);/u);
 assert.match(body,/selectedCurrent=\(\)=>[^\n]*currentAssociation\(\)/u);
 assert.match(body,/earlySelectedRelation=[^\n]*!j\.pageReuse[^\n]*!previewPageWaitingForImages\(j,1\)/u);
 assert.match(body,/drafts\.every\(\(d,k\)=>\{/u);
 assert.match(body,/reading-screen-clear','exact-printed-literal/u);
 assert.match(body,/offerProgressivePreview\(j\)/u);
});

test('real bounded relation scheduler opens independent lookups concurrently, still fences every provider and retains source order',async()=>{
 const a=deferred(),events=[],plans=[];let ready=true;const schedule=barrier({start:0,stop:4,early:true,width:3,current:()=>ready,prepare:async i=>{events.push('start'+i);if(i===1)await a.promise;events.push('done'+i);return {batchCurrent:()=>ready};},retain:i=>plans.push(i)});
 await schedule.initial();assert.deepEqual(plans,[0]);const all=schedule.all();await turn();assert.ok(events.includes('start2')&&events.includes('start3'));assert.equal(schedule.complete(),false);assert.deepEqual(plans,[0]);a.release();await all;assert.deepEqual(plans,[0,1,2,3]);assert.equal(schedule.complete(),true);
});
test('parallel relation window with retired source never commits an ahead result',async()=>{
 const a=deferred(),plans=[];let ready=true;const schedule=barrier({start:0,stop:3,early:false,width:3,current:()=>ready,prepare:async i=>{if(i===0)await a.promise;return {batchCurrent:()=>ready};},retain:i=>plans.push(i)});const run=schedule.initial();await turn();ready=false;a.release();await assert.rejects(run,/已暫停/u);assert.deepEqual(plans,[]);assert.equal(schedule.complete(),false);
});

test('actual relation barrier consumes adaptable resource windows and keeps fresh-provider fence across downshift',async()=>{
 const {createAdaptivePageWorkController}=await import('../src/bounded-page-work.mjs'),light={bytes:30*1024*1024,work:1,known:true},events=[],retained=[];
 let pressure=false,lag=1;const gate=deferred(),controller=createAdaptivePageWorkController({pages:6,bytes:24e6,cores:12,memory:8,readPressure:()=>pressure,sampleLoopDelay:async()=>lag});
 const schedule=barrier({start:0,stop:6,early:true,current:()=>true,controller,costAt:()=>light,prepare:async i=>{events.push('start'+i);if(i===1)await gate.promise;events.push('done'+i);return {batchCurrent:()=>true};},retain:i=>retained.push(i)});
 await schedule.initial();assert.deepEqual(retained,[0]);const full=schedule.all();await turn();assert.ok(events.includes('start2'),'resource-qualified independent source preparation overlaps');assert.deepEqual(retained,[0]);assert.equal(schedule.complete(),false);
 pressure=true;lag=70;gate.release();await full;assert.deepEqual(retained,[0,1,2,3,4,5]);assert.equal(schedule.complete(),true);assert.equal(controller.snapshot().width,1);assert.ok(events.indexOf('done3')<events.indexOf('start4')&&events.indexOf('done4')<events.indexOf('start5'),'new launches are serialized immediately after measured pressure');
 assert.match(app,/controller:nativeRelationPreflight\?relationScheduler:null,costAt/u);assert.match(app,/await bodyScheduler\.observe\(\{elapsedMs:bodyScheduler\.now\(\)-entered,costs:/u);assert.match(app,/computePageDrafts\(i,allowAhead\?Math\.max\(1,draftWidthAt\(i\)\):1\)/u);
});

test('both actual owner batch and direct provider await the same selected relation fence',async()=>{
 const a=app.indexOf('async function translateDraft(text,lane,provenance)'),b=app.indexOf('  bodyWorkOwners.add(j)',a);assert.ok(a>=0&&b>a);
 const make=(beforeFreshBodyProvider,ownerModelBatch,translateOnDemand)=>new Function('beforeFreshBodyProvider','ownerModelBatch','translateOnDemand','signal',app.slice(a,b)+'return translateDraft;')(beforeFreshBodyProvider,ownerModelBatch,translateOnDemand,{});
 for(const batch of [false,true]){
  const gate=deferred(),events=[],provenance={area:'body',source:{},context:{}};
  const translate=make(()=>gate.promise,batch?{request:async(text,p)=>{assert.equal(p,provenance);events.push('batch');return text;}}:null,async(text,_signal,p)=>{assert.equal(p,provenance);events.push('direct');return text;});
  const pending=translate('source',0,provenance);await turn();assert.deepEqual(events,[]);
  gate.release();assert.equal(await pending,'source');assert.deepEqual(events,[batch?'batch':'direct']);
  const held=make(async()=>{throw Error('source revision expired');},{request:()=>assert.fail('stale batch provider')},()=>assert.fail('stale direct provider'));
  await assert.rejects(held('source',0,provenance),/source revision expired/);
 }
});
