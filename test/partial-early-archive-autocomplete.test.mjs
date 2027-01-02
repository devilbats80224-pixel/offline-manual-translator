import {ordinaryArchivePreparationSlots} from '../src/partial-archive-preparation-budget.mjs';
import {documentWorkWidth} from '../src/multi-document-work.mjs';
import {retainedPreviewFirst} from '../src/ordinary-retained-preview-plan.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
const from=app.indexOf('function schedulePartialEarlyDraft('),to=app.indexOf('async function addOne(',from);
function fixture({complete=false,mountedArchive=false}={}){
 const entry={prior:{body:[1,2,3],completedFramePages:complete?[1,2,3]:[1]},current:()=>true,initialPresentationCommitted:true};
 const job={earlyDraft:entry,file:{name:'x.pdf'}},stage={dataset:{ready:'true',page:'1',earlyDraft:'true'}},calls=[];
 const create=new Function('job','stage','calls','retainedPreviewFirst','ordinaryArchivePreparationSlots','documentWorkWidth','mountedArchive',`const earlyMountedArchivePresentations=new WeakMap(),ordinaryVisualCompletionStates=new WeakMap(),frameState={selected:true};if(mountedArchive){earlyMountedArchivePresentations.set(job,frameState);ordinaryVisualCompletionStates.set(job,frameState);}const transferCurrentEarlyArchivePresentation=(j,q)=>{calls.push(['transfer',j,q]);earlyMountedArchivePresentations.delete(j);return false;};const ordinaryMultiFileAdmission=false,ordinarySharedVisualCeiling=null,ordinaryInitialReadOwners=new Set(),bodyWorkOwners=new Set(),earlyImageWorkResources={count:0,bytes:0},ordinaryVisualPreparationActive=new Set(),ordinaryVisualActiveResources={count:0,bytes:0},documentResourceOptions=()=>({cores:8,memory:8,bytes:0,readPressure:()=>false}),ordinaryVisualCompletionEligible=()=>false;let current=job,jobs=[job],earlyDraftPreviewJob=job,compareJob=null,loading=false,running=null,activeBatch=null,cancelled=false;const $=id=>id==='pdf-compare-stage'?stage:{value:'1'};const setButtons=()=>{},status=()=>{},redraw=()=>calls.push('redraw'),closeComparison=()=>calls.push('closed'),scheduleOrdinaryVisualCompletion=j=>calls.push(['schedule',j]),openPdfPreview=()=>calls.push('opened');async function addOne(...args){calls.push('materialize');await Promise.resolve();args.at(-1).job.doc={};} ${app.slice(from,to)} return {schedule:()=>schedulePartialEarlyDraft(job),pending:()=>job.earlyDraft?.pending,state:()=>({current,compareJob,loading,retainedPresentation:earlyMountedArchivePresentations.has(job)}),selectOther:()=>{current={other:true};}};`);
 return {job,entry,stage,calls,...create(job,stage,calls,retainedPreviewFirst,ordinaryArchivePreparationSlots,documentWorkWidth,mountedArchive)};
}
test('actual partial archive route schedules only missing ordinary pages and retains the original mounted draft',async()=>{
 assert.ok(from>=0&&to>from);const f=fixture();f.schedule();f.schedule();await new Promise(r=>setTimeout(r,0));await f.entry.pending;assert.equal(f.calls.filter(x=>x==='materialize').length,1);assert.ok(!f.calls.includes('closed')&&!f.calls.includes('opened'));assert.equal(f.state().compareJob,f.job);assert.equal(f.stage.dataset.ready,'true');assert.equal(f.stage.dataset.nativeProofDeferred,'true');assert.ok(f.calls.some(x=>Array.isArray(x)&&x[0]==='schedule'&&x[1]===f.job));
});
test('complete archive untouched and changing selection cannot mount another document',async()=>{
 const full=fixture({complete:true});full.schedule();assert.equal(full.calls.length,0);
 const moved=fixture();moved.schedule();moved.selectOther();await new Promise(r=>setTimeout(r,0));await moved.entry.pending;assert.equal(moved.state().compareJob,null);assert.ok(!moved.calls.some(x=>x==='closed'||x==='opened'));assert.ok(moved.calls.some(x=>Array.isArray(x)&&x[0]==='schedule'&&x[1]===moved.job));
});

test('selected early archive presentation transfers once only while same document remains selected',async()=>{
 const kept=fixture({mountedArchive:true});kept.schedule();await new Promise(r=>setTimeout(r,0));await kept.entry.pending;assert.equal(kept.calls.filter(a=>a?.[0]==='transfer').length,1);assert.equal(kept.calls.find(a=>a?.[0]==='transfer')[1],kept.job);assert.equal(kept.state().retainedPresentation,false);
 const moved=fixture({mountedArchive:true});moved.schedule();moved.selectOther();await new Promise(r=>setTimeout(r,0));await moved.entry.pending;assert.equal(moved.calls.filter(a=>a?.[0]==='transfer').length,0);assert.equal(moved.state().retainedPresentation,false);
});

test('unselected partial archives materialize without changing the selected document or global loading and skip all complete archives',async()=>{
 const entry={prior:{body:[1,2],completedFramePages:[1]},current:()=>true},other={file:{name:'other.pdf'},earlyDraft:entry},full={file:{name:'full.pdf'},earlyDraft:{prior:{body:[1],completedFramePages:[1]},current:()=>true}},selected={doc:{}},calls=[];
 const make=new Function('other','full','selected','calls','retainedPreviewFirst','ordinaryArchivePreparationSlots','documentWorkWidth',`const earlyMountedArchivePresentations=new WeakMap();const ordinaryMultiFileAdmission=false,ordinarySharedVisualCeiling=null,ordinaryInitialReadOwners=new Set(),bodyWorkOwners=new Set(),earlyImageWorkResources={count:0,bytes:0},ordinaryVisualPreparationActive=new Set(),ordinaryVisualActiveResources={count:0,bytes:0},documentResourceOptions=()=>({cores:8,memory:8,bytes:0,readPressure:()=>false}),ordinaryVisualCompletionEligible=()=>false;let current=selected,jobs=[selected,other,full],loading=false,running=null,activeBatch=null,cancelled=false,earlyDraftPreviewJob=null,compareJob=null;const $=()=>({dataset:{}}),setButtons=()=>{},status=()=>calls.push('status'),redraw=()=>calls.push('redraw'),closeComparison=()=>calls.push('close'),scheduleOrdinaryVisualCompletion=j=>calls.push(['visual',j]),openPdfPreview=()=>calls.push('open');async function addOne(...args){const opts=args.at(-1);calls.push(['source',opts.job,opts.quiet,loading]);opts.job.doc={};} ${app.slice(from,to)} return {go:scheduleUnselectedPartialArchives,selected:()=>current,loading:()=>loading};`);
 const f=make(other,full,selected,calls,retainedPreviewFirst,ordinaryArchivePreparationSlots,documentWorkWidth);f.go();f.go();await new Promise(r=>setTimeout(r,20));assert.equal(f.selected(),selected);assert.equal(f.loading(),false);assert.deepEqual(calls.filter(x=>Array.isArray(x)&&x[0]==='source'),[['source',other,true,false]]);assert.ok(other.doc&&!other.earlyDraft);assert.ok(full.earlyDraft&&!full.doc);assert.ok(!calls.some(x=>x==='status'||x==='open'||x==='close'));
});
test('actual ordinary source preparation shares one immutable same-document hydrate across foreground/background runs',async()=>{
 const start=app.indexOf('async function ensureOrdinaryVisualSource('),end=app.indexOf('async function prepareSharedOrdinaryVisualJob(',start);assert.ok(start>=0&&end>start);
 const ready=Promise.withResolvers(),calls=[],doc={sections:[1,2]},j={doc,lazyDraftPrior:{},lazyPreparedPages:new Set()};
 const make=new Function('j','calls','ready',`const ordinaryVisualSourcePreparations=new WeakMap(),ordinaryVisualPreparationActive=new Set();let sharedOrdinaryVisualRun=null,current=j;const $=()=>({value:'1',querySelectorAll:()=>[]});const prepareLazyDraftPage=async(job,page,options)=>{calls.push([job,page,options]);await ready.promise;job.lazyPreparedPages=new Set([1,2]);return true;};${app.slice(start,end)}return ensureOrdinaryVisualSource;`);
 const read=make(j,calls,ready),one=read(j,doc),two=read(j,doc);await Promise.resolve();assert.equal(calls.length,1);assert.deepEqual(calls[0][2],{all:false,maxWidth:1});ready.resolve();assert.deepEqual(await Promise.all([one,two]),[true,true]);assert.equal(await read(j,doc),true);assert.equal(calls.length,1);
});

test('actual passive source preparation reporter never accesses a nonexistent job source during initial upload',()=>{
 const at=app.indexOf('if(j.ordinaryVisualPrepare&&'),end=app.indexOf('\n',at);assert.ok(at>=0&&end>at);const run=new Function('j','b',app.slice(at,end));
 const b={dataset:{}};assert.doesNotThrow(()=>run({file:{name:'first.pdf'}},b));assert.deepEqual(b.dataset,{});
 const doc={},live={dataset:{}};run({doc,ordinaryVisualPrepare:{doc,state:'source-ready',elapsed:74}},live);assert.deepEqual(live.dataset,{visualPrepare:'source-ready',visualPrepareMs:'74'});
});
