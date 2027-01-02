import test from 'node:test';import assert from 'node:assert/strict';
import * as wait from './atomic-current-preview-wait.mjs';
const state={page:'7',ready:'false',imagesReady:'true',updating:'true'},phase=(ticket,phase)=>({page:7,ticket,phase,at:0});
const terminal=wait.currentAtomicPreviewTerminal??(()=>null);
function inPage(ds,trace,selected='7'){
 const oldDoc=globalThis.document,oldWindow=globalThis.window;
 globalThis.document={getElementById:id=>id==='pdf-compare-stage'?{dataset:ds}:id==='pdf-compare-page'?{value:selected}:null};globalThis.window={__qaPreviewSchedulingPhases:()=>trace};
 try{return terminal(7);}finally{globalThis.document=oldDoc;globalThis.window=oldWindow;}
}
test('real selected ticket past the old whole-action deadline still needs mounted completion',()=>{
 const progressed=[phase(2,'ui-selected'),{...phase(2,'ui-layout-ordinary-owner-atomic-supplement-end'),at:86100}];
 assert.equal(inPage(state,progressed),false);assert.equal(inPage({...state,ready:'true',updating:'false'},progressed).kind,'ready');
 assert.equal(inPage({...state,ready:'true',imagesReady:'false',updating:'false',nativeBodyOnly:'true'},[...progressed,phase(2,'ui-finished')]),false);
 assert.equal(inPage({...state,ready:'true',imagesReady:'false',updating:'false',nativeProofDeferred:'true'},[...progressed,phase(2,'ui-finished')]),false);
 assert.equal(inPage({...state,updating:'false'},[...progressed,phase(2,'ui-finished')]).kind,'incomplete');
 assert.equal(inPage(state,[...progressed,phase(2,'ui-error')]).kind,'error');
 assert.equal(inPage(state,[...progressed,phase(2,'ui-error'),phase(3,'ui-selected')]),false,'superseded older failure is not current');
 assert.equal(inPage(state,progressed,'8').kind,'selection-changed');
});
test('wait observes only actual current terminal and explicit outer interruption, no fixed content duration',async()=>{
 let supplied,disposed=false;const ui={waitForFunction:async(fn,page,options)=>{supplied={fn,page,options};return {jsonValue:async()=>({kind:'ready',ticket:3}),dispose:async()=>{disposed=true;}};}};
 assert.deepEqual(await wait.waitCurrentAtomicPreview(ui,7),{kind:'ready',ticket:3});assert.deepEqual(supplied.options,{timeout:0});assert.equal(supplied.fn,terminal);assert.equal(disposed,true);
 await assert.rejects(wait.waitCurrentAtomicPreview({...ui,waitForFunction:async()=>({jsonValue:async()=>({kind:'incomplete',ticket:3}),dispose:async()=>{}})},7),{name:'AtomicPreviewIncomplete'});
 await assert.rejects(wait.waitCurrentAtomicPreview({...ui,waitForFunction:async()=>({jsonValue:async()=>({kind:'error',ticket:3}),dispose:async()=>{}})},7),{name:'AtomicPreviewCurrentError'});
 const stop=new AbortController(),pending=wait.waitCurrentAtomicPreview({...ui,waitForFunction:()=>new Promise(()=>{})},7,stop.signal);stop.abort();await assert.rejects(pending,{name:'AtomicPreviewInfrastructureStopped'});
});

test('actual atomic fixture waits for issued current ticket rather than fixed sixty-second preview rule',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),body=code.slice(code.indexOf('async function verifyAtomicPreview(ui,hostContext){'),code.indexOf('async function verifyAtomicOutput(output){'));
 assert.match(body,/phase='wait-current-preview';[\s\S]*?waitCurrentAtomicPreview\(ui,7,/u);assert.doesNotMatch(body,/waitForFunction[\s\S]*?timeout:60000/u);
});

test('infrastructure interruption and actual current terminal failures stay distinct from semantic acceptance',async()=>{
 const {atomicPreviewWaitFailure}=await import('./atomic-preview-failure-summary.mjs');const failures=[['AtomicPreviewInfrastructureStopped','infrastructure-stopped'],['AtomicPreviewCurrentError','current-preview-error'],['AtomicPreviewIncomplete','current-preview-incomplete'],['AtomicPreviewSelectionChanged','selection-changed']];
 for(const [name,reason]of failures){const e=new Error('private arbitrary source');e.name=name;const r=atomicPreviewWaitFailure({error:e,phase:'wait-current-preview',stages:[phase(3,'ui-layout-atomic-proof-host-proved')],state:{browserConnected:true,contextClosed:false}});assert.equal(r.reason,reason);assert.equal(r.lastHostStage,'host-proved');assert.equal(r.ticket,3);assert.ok(!JSON.stringify(r).includes('private'));}
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(code,/process\.once\('SIGTERM',interrupt\)/u);assert.match(code,/atomic-preview-infrastructure-stopped/u);assert.match(code,/atomic-preview-current-ready/u);assert.match(code,/atomicSelectedPreviewReadyMs/u);
});
