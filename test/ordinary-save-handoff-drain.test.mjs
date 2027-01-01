import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runSharedOrdinaryVisualCompletion} from '../src/ordinary-visual-completion.mjs';
test('Save pauses admission, lets already-started current pages finish and does not start another page or abort a valid frame',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('async function stopOrdinaryVisualCompletion('),end=src.indexOf('function scheduleOrdinaryVisualCompletion(',start);assert.ok(start>=0&&end>start);
 let cancelled=0,release,notified=0;const active={controller:new AbortController(),promise:new Promise(r=>release=r),notify:()=>notified++};
 const stop=new Function('sharedOrdinaryVisualRun','cancelBackgroundPdfVisualPages',src.slice(start,end)+'return stopOrdinaryVisualCompletion;')(active,async()=>{cancelled++;release();});
 const drain=stop({}, {finishCurrent:true});await Promise.resolve();
 assert.equal(active.pauseForSave,true);assert.equal(active.controller.signal.aborted,false);assert.equal(cancelled,0);assert.equal(notified,1);release();await drain;
 assert.match(src,/work:\(\)=>run.pauseForSave\?\[\]:/u);assert.match(src,/waitWhenEmpty:\(\)=>run.pauseForSave\?null:/u);
 assert.match(src,/stopOrdinaryVisualCompletion\(selectedOrdinaryJob,\{finishCurrent:true\}\)/u);
});
test('scheduler leaves the in-flight result valid and never dispatches the remaining page once Save has requested handoff',async()=>{
 let paused=false,release,started=[],finished=[],notify;const change=()=>new Promise(r=>notify=r),waiting=change(),job={},items=[1,2].map(page=>({job,page,priority:page,cost:{bytes:1},current:()=>true})),controller={current:()=>true,snapshot:()=>({ceiling:1}),available:()=>true,now:()=>0,observe:async()=>{}};
 const run=runSharedOrdinaryVisualCompletion({controller,current:()=>true,selected:()=>job,work:()=>paused?[]:items.filter(x=>!finished.includes(x.page)),maximumActive:()=>1,waitForChange:()=>waiting,waitWhenEmpty:()=>null,capture:async x=>{started.push(x.page);await new Promise(r=>release=r);return {page:x.page,current:()=>true};},onPage:async(x,f)=>{assert.ok(f?.current());finished.push(x.page);}});
 while(!release)await Promise.resolve();paused=true;release();await run;assert.deepEqual(started,[1]);assert.deepEqual(finished,[1]);
});

test('Save joins the current document background translation before pausing admission; terminal pages are not redispatched',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('async function waitForSelectedOrdinarySavePages('),end=src.indexOf('async function stopOrdinaryVisualCompletion(',start);
 assert.ok(start>=0&&end>start);
 let release,done=false,updates=0,run;const doc={sections:[{p:1},{p:2},{p:3}]},job={doc},q={doc,generation:{current:()=>true},attempted:new Set([1])};
 const progress=()=>new Promise(r=>{release=r;});run={waitSaveProgress:progress,promise:new Promise(()=>{})};
 const state=new WeakMap([[job,q]]),join=new Function('ordinaryVisualCompletionStates','getRun','retainedPreviewCount','currentJob','status',src.slice(start,end).replaceAll('sharedOrdinaryVisualRun','getRun()').replaceAll('current===j','currentJob()===j')+'return waitForSelectedOrdinarySavePages;')(state,()=>run,()=>3,()=>job,()=>{updates++});
 const waiting=join(job).then(v=>{done=v;});await Promise.resolve();assert.equal(done,false);assert.equal(run.pauseForSave,undefined);
 q.attempted.add(2);release();await Promise.resolve();await Promise.resolve();assert.equal(done,false);
 q.attempted.add(3);release();await waiting;assert.equal(done,true);assert.equal(run.pauseForSave,undefined);
 assert.match(src,/await waitForSelectedOrdinarySavePages\(selectedOrdinaryJob\)/u);
});

test('terminal source-reading holds are reported before Save reopens a parser or enters a full native routing audit',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('function currentOrdinarySourceHeldForSave('),end=src.indexOf('async function stopOrdinaryVisualCompletion(',start);assert.ok(start>=0&&end>start);
 let live=true;const doc={sections:[{p:1},{p:2},{p:3},{p:4}]},j={doc},q={doc,generation:{current:()=>live},attempted:new Set([1,2,3,4]),complete:new Set([1]),pageEvidence:new Map([[1,{imageReviewHeld:true}],[2,{imageReviewHeld:true}],[3,{bodyPlacementMissing:[2]}],[4,{bodyTranslationMissing:[0]}]])};
 const states=new WeakMap([[j,q]]),held=new Function('ordinaryVisualCompletionStates',src.slice(start,end)+'return currentOrdinarySourceHeldForSave;')(states);
 assert.deepEqual(held(j),[2,4]);live=false;assert.deepEqual(held(j),[]);
 const click=src.slice(src.indexOf("$('save').onclick=async()=>{"));assert.ok(click.indexOf('currentOrdinarySourceHeldForSave(selectedOrdinaryJob)')<click.indexOf('reserveDocumentExport(observe)'));
});
test('current retained source reading is not a missing translation; physical holds remain for the native Save route',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('function currentOrdinarySourceHeldForSave('),b=src.indexOf('async function stopOrdinaryVisualCompletion(',a);
 const edition='a'.repeat(64),pngSHA='b'.repeat(64),originalPNGSHA='c'.repeat(64);let live=true;
 const doc={fileDigest:edition,sections:[{p:1},{p:2},{p:3},{p:4},{p:5},{p:6}]},j={doc};
 const base={bodyUnresolved:[1,2],retainedReadingComplete:[1,2],retainedReadingNeedsReview:[],bodyPlacementMissing:[2],pngSHA,originalPNGSHA,rendered:true,partial:false};
 const frames=new Map([1,2,3,4,5].map(page=>[page,{page,sourceSHA:edition,pngSHA,originalPNGSHA,partial:false,current:()=>live}]));
 const q={doc,generation:{current:()=>true},attempted:new Set([1,2,3,4,5]),complete:new Set(),frames,pageEvidence:new Map([[1,base],[2,{...base,retainedReadingComplete:[1]}],[3,{...base,bodyTranslationMissing:[2]}],[4,{...base,retainedReadingNeedsReview:[2]}],[5,{...base,imageReviewHeld:true}],[6,{...base,bodyTranslationMissing:[1]}]])};
 const held=new Function('ordinaryVisualCompletionStates',src.slice(a,b)+'return currentOrdinarySourceHeldForSave;')(new WeakMap([[j,q]]));
 assert.deepEqual(held(j),[2,3,4,5]);assert.equal(q.complete.size,0);
 frames.get(1).pngSHA='d'.repeat(64);assert.deepEqual(held(j),[1,2,3,4,5]);frames.get(1).pngSHA=pngSHA;live=false;assert.deepEqual(held(j),[1,2,3,4,5]);
});
