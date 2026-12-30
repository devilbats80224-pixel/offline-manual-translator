import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
const from=app.indexOf('function schedulePartialEarlyDraft('),to=app.indexOf('async function addOne(',from);
function fixture({complete=false}={}){
 const entry={prior:{body:[1,2,3],completedFramePages:complete?[1,2,3]:[1]},current:()=>true,initialPresentationCommitted:true};
 const job={earlyDraft:entry,file:{name:'x.pdf'}},stage={dataset:{ready:'true',page:'1',earlyDraft:'true'}},calls=[];
 const create=new Function('job','stage','calls',`let current=job,jobs=[job],earlyDraftPreviewJob=job,compareJob=null,loading=false,running=null,activeBatch=null,cancelled=false;const $=id=>id==='pdf-compare-stage'?stage:{value:'1'};const setButtons=()=>{},status=()=>{},redraw=()=>calls.push('redraw'),closeComparison=()=>calls.push('closed'),scheduleOrdinaryVisualCompletion=j=>calls.push(['schedule',j]),openPdfPreview=()=>calls.push('opened');async function addOne(...args){calls.push('materialize');await Promise.resolve();args.at(-1).job.doc={};} ${app.slice(from,to)} return {schedule:()=>schedulePartialEarlyDraft(job),pending:()=>job.earlyDraft?.pending,state:()=>({current,compareJob,loading}),selectOther:()=>{current={other:true};}};`);
 return {job,entry,stage,calls,...create(job,stage,calls)};
}
test('actual partial archive route schedules only missing ordinary pages and retains the original mounted draft',async()=>{
 assert.ok(from>=0&&to>from);const f=fixture();f.schedule();f.schedule();await f.entry.pending;assert.equal(f.calls.filter(x=>x==='materialize').length,1);assert.ok(!f.calls.includes('closed')&&!f.calls.includes('opened'));assert.equal(f.state().compareJob,f.job);assert.equal(f.stage.dataset.ready,'true');assert.equal(f.stage.dataset.nativeProofDeferred,'true');assert.deepEqual(f.calls.at(-1),['schedule',f.job]);
});
test('complete archive untouched and changing selection cannot mount another document',async()=>{
 const full=fixture({complete:true});full.schedule();assert.equal(full.calls.length,0);
 const moved=fixture();moved.schedule();moved.selectOther();await moved.entry.pending;assert.equal(moved.state().compareJob,null);assert.ok(!moved.calls.some(x=>x==='closed'||x==='opened'));assert.deepEqual(moved.calls.at(-1),['schedule',moved.job]);
});

test('unselected partial archives materialize without changing the selected document or global loading and skip all complete archives',async()=>{
 const entry={prior:{body:[1,2],completedFramePages:[1]},current:()=>true},other={file:{name:'other.pdf'},earlyDraft:entry},full={file:{name:'full.pdf'},earlyDraft:{prior:{body:[1],completedFramePages:[1]},current:()=>true}},selected={doc:{}},calls=[];
 const make=new Function('other','full','selected','calls',`let current=selected,jobs=[selected,other,full],loading=false,running=null,activeBatch=null,cancelled=false,earlyDraftPreviewJob=null,compareJob=null;const $=()=>({dataset:{}}),setButtons=()=>{},status=()=>calls.push('status'),redraw=()=>calls.push('redraw'),closeComparison=()=>calls.push('close'),scheduleOrdinaryVisualCompletion=j=>calls.push(['visual',j]),openPdfPreview=()=>calls.push('open');async function addOne(...args){const opts=args.at(-1);calls.push(['source',opts.job,opts.quiet,loading]);opts.job.doc={};} ${app.slice(from,to)} return {go:scheduleUnselectedPartialArchives,selected:()=>current,loading:()=>loading};`);
 const f=make(other,full,selected,calls);f.go();f.go();await new Promise(r=>setTimeout(r,20));assert.equal(f.selected(),selected);assert.equal(f.loading(),false);assert.deepEqual(calls.filter(x=>Array.isArray(x)&&x[0]==='source'),[['source',other,true,false]]);assert.ok(other.doc&&!other.earlyDraft);assert.ok(full.earlyDraft&&!full.doc);assert.ok(!calls.some(x=>x==='status'||x==='open'||x==='close'));
});
