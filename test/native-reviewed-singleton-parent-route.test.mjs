import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fullSopParent} from '../src/sop-full-handoff.mjs';

// Both the passive packed split probe and actual UI must open the same
// canonical authenticated parent route, not a convenient unrelated '/'
// which the actual app rejects even when served by the same loopback.
test('singleton hosted lanes use the production SOP parent pathname',async()=>{
 const source=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 const origin='http://127.0.0.1:8642';
 const route=source.match(/const parentPath=mode==='sop'\?'([^']+)':'([^']+)';/u);
 const old=source.match(/page\.goto\(base\+'([^']+)'/u)?.[1];
 const sopPath=route?.[1]??old,ordinaryPath=route?.[2]??old;
 assert.equal(fullSopParent({location:{origin,pathname:sopPath}},origin),true);
 assert.equal(ordinaryPath,'/');
 assert.equal(fullSopParent({location:{origin,pathname:ordinaryPath}},origin),false);
 assert.equal(fullSopParent({location:{origin:'http://127.0.0.1:8643',pathname:sopPath}},origin),false);
 assert.equal(fullSopParent({location:{origin,pathname:sopPath+'extra'}},origin),false);
 assert.match(source,/q\.url===parentPath\?\(mode==='ordinary'\?html:parent\)/u);
 assert.equal((source.match(/\[parentPath,'\/offline-manual-translator\/sop-full\.html'\]\.includes\(u\.pathname\)/gu)??[]).length,2);
 assert.doesNotMatch(source,/addInitScript\(\{content:compiled\}/u);
 assert.doesNotMatch(source,/bypassCSP|probePath|addScriptTag\(/u);
 assert.match(source,/bindLocalReviewedProbe\(context,script,expectedView\)/u);
 assert.match(source,/bindLocalReviewedProbe\(ui,script,expectedView\)/u);
 assert.match(source,/await install\(view\)/u);
 assert.match(source,/typeof globalThis\.__reviewedSingletonSplitProbe==='function'/u);
 assert.equal((source.match(/\.goto\(base\+parentPath,\{waitUntil:'commit',timeout:120000\}\)/gu)??[]).length,2);
});

test('actual packaged singleton uploads use immutable current controls, authenticated SOP start and unchanged Save/reopen proof',async()=>{
 const {coreWorkflowDefaults,createCoreWorkflowState}=await import('../src/automatic-workflow.mjs'),{assertCurrentFixedUploadWorkflow,currentSopUploadStartState,startCurrentSopUpload}=await import('./current-fixed-upload-workflow.mjs');
 const source=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8'),shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.doesNotMatch(source,/\b(?:disable|disabled)\(view\)|locator\(['"]#(?:public-auto|public-sentence-enable|page-step)['"]\)\.(?:check|evaluate)/u);
 for(const id of Object.keys(coreWorkflowDefaults))assert.doesNotMatch(shell,new RegExp('id=["\x27]'+id+'["\x27]','u'));
 assert.match(source,/await assertCurrentFixedUploadWorkflow\(view,mode\);stage='upload-file';await view\.locator\('#file'\)\.setInputFiles/u);
 assert.match(source,/assert\.equal\(await p\.evaluate\(\(\)=>window\.qaTerminal\),'sop:full-accepted:v1'\);stage='upload-sop-start';await startCurrentSopUpload\(view,pages\)/u);
 for(const mode of ['ordinary','sop']){
  const state=createCoreWorkflowState({offlineOnly:mode==='sop'}),view={locator(id){return {count:async()=>id==='#workflow-state'?1:0,evaluate:async(_fn,key)=>state[key].checked};}};
  await assertCurrentFixedUploadWorkflow(view,mode);
 }
 const dom=(o={},n=0)=>({getElementById:id=>o[id]??null,querySelectorAll:()=>Array.from({length:n},()=>({}))});
 assert.equal(currentSopUploadStartState(3,dom({go:{disabled:false,hidden:false}})),'start');
 assert.equal(currentSopUploadStartState(3,dom({go:{disabled:true},save:{disabled:false},stop:{disabled:true}},3)),'ready');
 assert.equal(currentSopUploadStartState(3,dom({go:{disabled:true},save:{disabled:false},stop:{disabled:false}},3)),'pending');
 assert.equal(currentSopUploadStartState(3,dom({go:{disabled:true},save:{disabled:false},stop:{disabled:true}},2)),'pending');
 assert.equal(currentSopUploadStartState(3,dom({status:{dataset:{bad:'true'}},go:{disabled:false}})),'held');
 for(const expected of ['start','ready','held','pending']){let clicked=0;const v={waitForFunction:async()=>{},evaluate:async()=>expected,locator:id=>({click:async()=>{assert.equal(id,'#go');clicked++;}})};if(expected==='held'||expected==='pending')await assert.rejects(startCurrentSopUpload(v,3));else assert.equal(await startCurrentSopUpload(v,3),expected);assert.equal(clicked,expected==='start'?1:0);}
 assert.match(source,/view\.locator\('#save'\)|view\.locator\('#save\b/u);assert.match(source,/saveVerified:true,previewVerified:true/u);
});
