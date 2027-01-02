import {captureCurrentCompleteVisualSave} from '../src/current-complete-visual-save.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {waitCurrentPreviewResource} from '../src/pdf-preview-scope.mjs';
import {StaleRenderGenerationError} from '../src/current-render-generation.mjs';
const app=await readFile(process.env.SELECTED_PREVIEW_SAVE_TEST_SOURCE??new URL('../src/app.mjs',import.meta.url),'utf8');
const start=app.indexOf('async function exportResult('),end=app.indexOf('let sopWarmComparison',start);
const code=app.slice(start,end);
const make=new Function('pendingInitialNativePreview','compareTicket','compareJob','currentIndependentMountedVisualDraft','saveIndependentMountedVisualDraft','reservePdfPreviewForSave','currentDocumentExport','waitCurrentPreviewResource','StaleRenderGenerationError','currentCompleteArchiveFrames','readCompletedNativePreviewFile','fullSopOffline','$','syntheticPublic','__LITE__','ordinaryVisualCompletionStates','captureCurrentCompleteVisualSave','isCapturedVisualDraftFrame',code+';return exportResult;');
async function scenario(stale=false,native=false){
 const doc={renderComparison(){}},j={doc},done=Promise.withResolvers(),rendered={},events=[];let current=true,released=false,mounted=false;
 const gen={doc,current:()=>current},pending={job:j,doc,ticket:1,background:false,done:done.promise},visible={generation:gen};
 const lease={current:()=>current&&!released,ready:async()=>true,visibleFrame:()=>visible,release(){released=true;events.push('release');}};
 const run=make(pending,1,j,()=>mounted&&!native?[rendered]:[],async(_j,_g,live,_obs,frames)=>{assert.ok(live());assert.deepEqual(frames,[rendered]);events.push('mounted-save');return rendered;},()=>lease,async(_j,g,f)=>f(g.current),waitCurrentPreviewResource,StaleRenderGenerationError,()=>null,()=>{if(!mounted)return null;events.push('native-reuse');return native?rendered:null;},false,()=>({dataset:{}}),false,false,new WeakMap(),captureCurrentCompleteVisualSave,()=>false);
 const p=run(j,gen,()=>current,x=>events.push(x));p.catch(()=>{});await new Promise(r=>setImmediate(r));assert.ok(events.includes('preview-drained'));assert.ok(!released);assert.ok(!events.includes('mounted-save'));assert.ok(!events.includes('native-reuse'));
 if(stale){current=false;done.resolve();await assert.rejects(p,StaleRenderGenerationError);assert.ok(!events.includes('mounted-save'));assert.ok(!events.includes('native-reuse'));}
 else{mounted=true;done.resolve();assert.equal(await p,rendered);assert.ok(events.includes(native?'native-reuse':'mounted-save'));}
 assert.ok(released);
}
test('normal Save waits actual selected UI settlement after renderer release and reuses mounted draft without second render',()=>scenario());
test('strict current native artifact is re-read from same settled selected task',()=>scenario(false,true));
test('changed source before selected UI completion cannot export or reuse prior frame',()=>scenario(true));

async function preparedScenario({pending=false,stale=false}={}){const doc={renderComparison(){}},j={doc},gen={doc,current:()=>true},done=Promise.withResolvers(),events=[],digest='a'.repeat(64),prepared={preparedNativeCurrent:true,preparedNativeSHA:digest,blob:new Blob(['prepared'])};let mounted=!pending,release=false;
 const selected=pending?{job:j,doc,ticket:1,background:false,done:done.promise}:null,lease={current:()=>!release,ready:async()=>true,visibleFrame:()=>({generation:gen}),release:()=>{release=true;}};
 const run=make(selected,1,j,()=>[],()=>{throw Error('unexpected visual draft');},()=>{events.push('reservation');return lease;},async(_j,g,f)=>f(g.current),waitCurrentPreviewResource,StaleRenderGenerationError,()=>null,()=>mounted&&!stale?prepared:null,false,()=>({dataset:mounted?{ready:'true',preparedNativeSHA:digest}: {ready:'false'}}),false,false,new WeakMap(),captureCurrentCompleteVisualSave,()=>false);
 const result=run(j,gen,()=>true,s=>events.push(s));result.catch(()=>{});if(pending){await new Promise(r=>setImmediate(r));mounted=true;done.resolve();}if(stale){await assert.rejects(result,StaleRenderGenerationError);assert.ok(events.includes('native-preview-artifact-current-held'));}else{assert.equal(await result,prepared);assert.ok(events.includes('native-preview-artifact-reused'));}assert.equal(events.includes('reservation'),pending,'mounted exact artifact bypasses old reservation and native render');assert.equal(release,pending);}
test('exact mounted prepared PDF directly returns same immutable bytes without old reservation',()=>preparedScenario());
test('pending selected prepared PDF reuses same artifact after genuine reservation settles',()=>preparedScenario({pending:true}));
test('stale mounted prepared SHA cannot fall through to wrong native output',()=>preparedScenario({stale:true}));
test('actual scheduler admits changed source but not already mounted prepared native job',()=>{
 const j={opening:false,error:false,glossary:'fab',doc:{renderComparison(){},sections:[{p:1}]}};let mounted=true;const gate=()=>mounted;
 const eligibleCode=app.slice(app.indexOf('function ordinaryVisualCompletionEligible('),app.indexOf('function publishOrdinaryVisualCompletion('));
 const eligible=new Function('currentMountedPreparedNativePreviewFile','jobs','fullSopOffline','syntheticPublic','__LITE__','loading','ordinaryMultiFileAdmission','cancelled','$','activeGlossary','retainedPreviewIncludes','ordinaryCommittedPageReady',eligibleCode+';return ordinaryVisualCompletionEligible;')(gate,[j],false,false,false,false,false,false,()=>({checked:false}),()=>j.glossary,()=>true,()=>true);
 const strictCode=app.slice(app.indexOf('function strictNativePageReady('),app.indexOf('function strictNativePreparationReady('));const strict=new Function('currentMountedPreparedNativePreviewFile','activeGlossary','ordinaryCommittedPageReady','previewPageWaitingForImages',strictCode+';return strictNativePageReady;')(gate,()=>j.glossary,()=>true,()=>false);
 assert.equal(eligible(j),false);assert.equal(strict(j,1),false);mounted=false;assert.equal(eligible(j),true);assert.equal(strict(j,1),true);
});

test('all assessed current UI selection keeps a separately valid whole visual plan ahead of partial writer',async()=>{
 const doc={renderComparison(){}},j={doc},frame={page:4},gen={doc,current:()=>true};
 const exactPartial={kind:'partial'},wholePlan={partial:false,current:()=>true};
 const events=[],stop=Error('joined-plan-reservation');
 const run=make(null,1,j,()=>[frame],async(_j,_g,_live,_obs,frames)=>{assert.deepEqual(frames,[frame]);events.push('partial');return exactPartial;},()=>{events.push('whole-reservation');throw stop;},()=>{},waitCurrentPreviewResource,StaleRenderGenerationError,()=>null,()=>null,false,()=>({dataset:{}}),false,false,new WeakMap(),captureCurrentCompleteVisualSave,()=>false);
 assert.equal(await run(j,gen,()=>true,()=>{},null,true,null),exactPartial);
 await assert.rejects(run(j,gen,()=>true,()=>{},null,false,wholePlan),e=>e===stop);
 assert.deepEqual(events,['partial','whole-reservation']);
});
