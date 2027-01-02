import {retainedPreviewFirst} from '../src/ordinary-retained-preview-plan.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const a=source.indexOf('function openPdfPreview(j,'),b=source.indexOf("$('pdf-compare-open').onclick",a);
const f=new Function('retainedPreviewFirst',`${source.slice(a,b)}
const current={earlyDraft:{prior:{body:[{},{}]}}},calls=[];let loading=false;
const $=()=>({value:'2'}),openEarlyDraftPreview=j=>calls.push(['archive',j===current]),materializeEarlyDraft=(j,p)=>calls.push(['actual',j===current,p]);
openPdfPreview(current,{automatic:true});openPdfPreview(current,{background:true});openPdfPreview(current);openPdfPreview({earlyDraft:{prior:{body:[{}]}}});return calls;`);
test('automatic reading frame remains instant; explicit reopen of same job requests actual source at current page, never another job',()=>{
 assert.deepEqual(f(retainedPreviewFirst),[['archive',true],['archive',true],['actual',true,2]]);
});

test('first explicit page-one click joins pending exact archive presentation, later reopen stays live',async()=>{
 const ga=source.indexOf('async function openEarlyDraftPreview('),gb=source.indexOf('// An exact public completed archive',ga);
 const bytes=new Uint8Array([1,2,3]),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 const frame={width:2,height:2,before:bytes,after:bytes,beforeSHA:hash,afterSHA:hash};
 const buildFn=new Function('frame','retainedPreviewFirst',`${source.slice(a,b)}
 ${source.slice(ga,gb)}
 const calls=[];let loading=false,current,compareTicket=0,earlyDraftPreviewJob=null,live=true,released=false,finish;
 const decoded=new Promise(resolve=>{finish=resolve;}),controls={},earlyMountedArchivePresentations=new WeakMap();
 const entry={current:()=>live,prior:{body:[{},{}],frame}};
 current={earlyDraft:entry};const jobs=[current];
 for(const id of ['pdf-compare-before','pdf-compare-after'])controls[id]={replaceWith:node=>{controls[id]=node;}};
 const document={createElement:()=>({getContext:()=>({drawImage:()=>calls.push('mount')}),replaceWith(node){controls[this.id]=node;}})};
 controls['pdf-compare-stage']={dataset:{}};controls['pdf-compare-page']={value:'1',replaceChildren(){}};controls['pdf-compare']={hidden:true};controls['pdf-compare-range']={};controls['pdf-compare-note']={};
 const $=id=>controls[id],applySplit=()=>{},Option=class{},scheduled=[],setTimeout=f=>scheduled.push(f),schedulePartialEarlyDraft=j=>{assertSame(j);calls.push('schedule-partial');},scheduleUnselectedPartialArchives=()=>calls.push('schedule-unselected'),assertSame=j=>{if(j!==current)throw Error('foreign schedule');},materializeEarlyDraft=(j,p)=>{calls.push('live:'+p);return false;};
 const createImageBitmap=async()=>{calls.push('decode');await decoded;return {width:2,height:2,close(){}};};
 return {entry,calls,controls,scheduled,flush(){for(const f of scheduled.splice(0))f();},open:options=>openPdfPreview(current,options),release(){released=true;finish();},stale(){live=false;},mount:()=>openEarlyDraftPreview(current),select:p=>controls['pdf-compare-page'].value=String(p)};`);
 const build=frame=>buildFn(frame,retainedPreviewFirst);
 const h=build(frame),auto=h.mount();const explicit=h.open();assert.equal(h.entry.initialPresentationCommitted,undefined);
 h.release();assert.equal(await auto,true);assert.equal(await explicit,true);
 assert.deepEqual(h.calls,['decode','decode','mount','mount']);assert.equal(h.entry.initialPresentationCommitted,true);
 assert.equal(h.controls['pdf-compare-stage'].dataset.nativeProofDeferred,'true');assert.equal(h.scheduled.length,1);h.flush();assert.deepEqual(h.calls.slice(-2),['schedule-partial','schedule-unselected']);
 await h.open();assert.equal(h.calls.at(-1),'live:1','later explicit reopen still asks for actual source');
 const wrongPage=build(frame);wrongPage.select(2);await wrongPage.open();assert.deepEqual(wrongPage.calls,['live:2']);
 const bad=build({...frame,beforeSHA:'0'.repeat(64)}),failed=bad.open();bad.release();assert.equal(await failed,false);assert.equal(bad.entry.initialPresentationCommitted,undefined);assert.ok(bad.calls.includes('live:1'));
 const stale=build(frame),pending=stale.mount();stale.stale();stale.release();assert.equal(await pending,false);assert.equal(stale.entry.initialPresentationCommitted,undefined);assert.ok(!stale.calls.includes('mount'));
});
