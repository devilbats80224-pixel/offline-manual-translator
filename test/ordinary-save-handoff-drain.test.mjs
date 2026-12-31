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
