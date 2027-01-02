import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Execute the actual browser harness function body with a controlled first
// operation exception and a separate context-close failure. No browser or
// package is created merely to prove JavaScript exception preservation.
test('native hosted harness preserves first actual operation failure if context cleanup also closes',async()=>{
 const source=await readFile(new URL('./hosted-native-lazy-browser.mjs',import.meta.url),'utf8'),begin=source.indexOf('export async function exerciseHostedNativeLazy(');assert.ok(begin>=0);
 const {runTestWithCleanup}=await import('./test-primary-failure-cleanup.mjs').catch(()=>({runTestWithCleanup:undefined}));
 const build=new Function('runTestWithCleanup',source.slice(begin).replace('export async function','async function')+'\nreturn exerciseHostedNativeLazy;');
 const run=build(runTestWithCleanup),primary=Error('actual first hosted page operation'),secondary=Error('context already closed');
 let closed=0;const context={route:async()=>{},newPage:async()=>({goto:async()=>{throw primary;}}),close:async()=>{closed++;throw secondary;}};
 await assert.rejects(run({browser:{newContext:async()=>context},url:'https://example.invalid/',base:'https://example.invalid',manifest:{},runtimeRequests:()=>[],resetRequests:()=>{},offlineUrl:''}),e=>e===primary);
 assert.equal(closed,1);
});

test('whole browser cleanup runs every cleanup and does not hide either original or cleanup-only failure',async()=>{
 const {runTestWithCleanup}=await import('./test-primary-failure-cleanup.mjs'),first=Error('actual operation'),cleanup=Error('closed browser'),records=[],called=[];
 const cleanups=[['browser',async()=>{called.push('browser');throw cleanup;}],['server',async()=>{called.push('server');}],['temp',async()=>{called.push('temp');}]];
 const opts={cleanups,stage:()=> 'native-save',report:r=>records.push(r)};
 await assert.rejects(runTestWithCleanup({...opts,run:async()=>{throw first;}}),e=>e===first);
 assert.deepEqual(called,['browser','server','temp']);assert.deepEqual(records,[{stage:'native-save',kind:'first-operation-failure'},{stage:'browser',kind:'cleanup-failure',primaryFailure:true}]);
 called.length=records.length=0;
 await assert.rejects(runTestWithCleanup({...opts,run:async()=>42}),e=>e===cleanup);assert.deepEqual(called,['browser','server','temp']);assert.deepEqual(records,[{stage:'browser',kind:'cleanup-failure',primaryFailure:false}]);
 assert.equal(await runTestWithCleanup({run:async()=>42,cleanups:[['browser',async()=>{}]]}),42);
});
test('native Save registers both terminal waiters even when clicking fails before download or app error',async()=>{
 const text=await readFile(new URL('./hosted-native-lazy-browser.mjs',import.meta.url),'utf8'),start=text.indexOf('async function saveNative('),end=text.indexOf('export async function exerciseHostedNativeLazy',start);
 const {assertTestWorkflowState}=await import('./open-advanced.mjs');
 const run=new Function('makeNativeWorkerBrowserFixture','localizedA','assertTestWorkflowState',text.slice(start,end)+'\nreturn saveNative;')(async()=>new Uint8Array([1]),'synthetic target',assertTestWorkflowState);
 const primary=Error('actual click failure');let readyCalls=0,rejectDownload,rejectPage,clicks=0;
 const page={
  locator:id=>id==='#save'?{click:()=>{clicks++;throw primary;}}:id==='#file'?{setInputFiles:async()=>{}}:id==='#workflow-state'?{evaluate:async(fn,key)=>fn({dataset:{defaults:JSON.stringify({'public-auto':true,'public-sentence-enable':true})}},key)}:{evaluate:async()=>{}},
  waitForEvent:()=>new Promise((_,reject)=>{rejectDownload=reject;}),
  waitForFunction:()=>++readyCalls===1?Promise.resolve():new Promise((_,reject)=>{rejectPage=reject;}),
  evaluate:async()=>null
 };
 await assert.rejects(run(page),e=>e===primary);assert.equal(clicks,1);assert.equal(typeof rejectDownload,'function');assert.equal(typeof rejectPage,'function');
 // Neither losing waiter may be unhandled after context closure.
 rejectDownload(Error('closed download waiter'));rejectPage(Error('closed app waiter'));await new Promise(resolve=>setImmediate(resolve));
});
