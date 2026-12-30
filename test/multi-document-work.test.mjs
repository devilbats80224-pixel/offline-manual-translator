import test from 'node:test';
import assert from 'node:assert/strict';
import {runDocumentWork,createSharedModelDispatch} from '../src/multi-document-work.mjs';
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('two distinct documents genuinely overlap, settle independently, and respect memory pressure',async()=>{
 const a=defer(),b=defer(),started=[],ended=[];
 const docs=[{size:1024,type:'pdf'},{size:1024,type:'docx'},{size:1024,type:'txt'}];
 const run=runDocumentWork(docs,{cores:8,memory:8,bytes:3*1024,readPressure:()=>false,work:async(d,i)=>{started.push(i);if(i===0)await a.promise;if(i===1)await b.promise;ended.push(i);return d.type;}});
 await new Promise(r=>setTimeout(r,0));assert.deepEqual(started,[0,1]);b.resolve();await new Promise(r=>setTimeout(r,0));assert.deepEqual(ended,[1,2]);a.resolve();assert.deepEqual(await run,['pdf','docx','txt']);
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
