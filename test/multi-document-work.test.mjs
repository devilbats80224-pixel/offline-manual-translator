import test from 'node:test';
import assert from 'node:assert/strict';
import {runDocumentWork,createSharedModelDispatch} from '../src/multi-document-work.mjs';
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('three distinct documents use available capacity, settle independently, and respect memory pressure',async()=>{
 const a=defer(),b=defer(),started=[],ended=[];
 const docs=[{size:1024,type:'pdf'},{size:1024,type:'docx'},{size:1024,type:'txt'}];
 const run=runDocumentWork(docs,{cores:8,memory:8,bytes:3*1024,readPressure:()=>false,sampleLoopDelay:async()=>0,work:async(d,i)=>{started.push(i);if(i===0)await a.promise;if(i===1)await b.promise;ended.push(i);return d.type;}});
 await new Promise(r=>setTimeout(r,0));assert.deepEqual(started,[0,1,2]);assert.deepEqual(ended,[2]);b.resolve();await new Promise(r=>setTimeout(r,0));assert.deepEqual(ended,[2,1]);a.resolve();assert.deepEqual(await run,['pdf','docx','txt']);
 let active=0,max=0;await runDocumentWork(docs,{cores:8,memory:8,bytes:3072,readPressure:()=>true,work:async()=>{max=Math.max(max,++active);await Promise.resolve();active--;}});assert.equal(max,1);
});
test('shared model transport never overlaps and failures cannot bleed into a later document',async()=>{
 const lane=createSharedModelDispatch(),first=defer(),seen=[];
 const a=lane(async()=>{seen.push('a');await first.promise;throw Error('a');});const b=lane(async()=>{seen.push('b');return 'b';});
 await new Promise(r=>setTimeout(r,0));assert.deepEqual(seen,['a']);first.resolve();await assert.rejects(a,/a/);assert.equal(await b,'b');assert.deepEqual(seen,['a','b']);
});

import {readFileSync} from 'node:fs';
test('actual document relation preflight carries the independent source-current predicate into page draft preparation',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function preparePageRelations('),end=app.indexOf('async function computePageDrafts(',start),route=app.slice(start,end);
 assert.match(route,/const selectionCurrent=\(\)=>multi\?jobs\.includes\(j\)&&j\.doc===bodyDocument:nativeSelectionEpoch===batchSelectionEpoch/);
 assert.match(route,/return \{[^\n]+batchSelectionEpoch,selectionCurrent,batchContextCurrent/);
 assert.match(route,/const \{[^\n]+batchSelectionEpoch,selectionCurrent,batchContextCurrent[^\n]+\}=preflight/);
 assert.match(route,/modelBatchCurrent:\(\)=>batchCurrent\(\)&&selectionCurrent\(\)/);
});

test('resource-measured five independent documents can ramp past two; weak device, absent memory and other active workers remain bounded',async()=>{
 const docs=Array.from({length:9},(_,i)=>({name:'file'+i+'.txt',size:1024,type:'text/plain'}));
 let active=0,peak=0,clock=0;const seen=[];
 const work=async(d,i)=>{peak=Math.max(peak,++active);seen.push(i);await new Promise(r=>setTimeout(r,3));active--;clock+=20;return d.name;};
 await runDocumentWork(docs,{cores:12,memory:8,bytes:9216,readPressure:()=>false,now:()=>clock,sampleLoopDelay:async()=>0,work});assert.ok(peak>=3);assert.equal(seen.length,9);
 peak=0;clock=0;await runDocumentWork(docs,{cores:12,memory:2,bytes:9216,readPressure:()=>false,sampleLoopDelay:async()=>0,work});assert.equal(peak,1);
 peak=0;clock=0;await runDocumentWork(docs,{cores:12,bytes:9216,readPressure:()=>false,now:()=>clock,sampleLoopDelay:async()=>0,work});assert.ok(peak>=2&&peak<=3);
 let outside=2;peak=0;const bounded=runDocumentWork(docs.slice(0,3),{cores:4,memory:8,bytes:3072,externalActive:()=>({count:outside,bytes:64*1024*1024}),readPressure:()=>false,sampleLoopDelay:async()=>0,work});await new Promise(r=>setTimeout(r,5));assert.equal(peak,0);outside=0;assert.equal((await bounded).length,3);assert.ok(peak<=2);
});
