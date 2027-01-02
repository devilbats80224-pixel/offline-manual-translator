
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {prefetchImagePages,createOrderedImageCommitBuffer} from '../src/image-prefetch.mjs';

test('actual selected body safe boundary consumes exact ready source with same active lock, no worker or whole body barrier',async()=>{
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=source.indexOf('const bodyFigureInterleaves=new WeakMap(),bodyFigureStageBuffers=new WeakMap();'),end=source.indexOf('async function runBatch(eligible)',begin);assert.ok(begin>0&&end>begin);
 assert.match(source,/await translateJobs\(eligible,\{bodyFigurePrefetch:prefetch,bodyFigureBatch:batchToken,prepareMultiFigures:batchToken.multiDocument\?signal=>createMultiReadyFigureCoordinator\(batchToken,eligible,signal\):null\}\)/u);
 assert.match(source,/for\(let i=focus\?\.start\?\?j.sections.length;i<stopAt;i\+\+\)\{[\s\S]{0,600}if\(\(!earlySelectedRelation\|\|relationBarrier.complete\(\)\)&&!focus&&!one&&bodyFigurePrefetch\?\.ownedBy\(j\)===true&&bodyFigureBatch\)await consumeReadySelectedFigureDuringBody\(j,signal,bodyFigurePrefetch,bodyFigureBatch\)/u);
 const controller=new AbortController(),batch={},doc={hasEnglish:true,scanIllustrations(){},sections:[{p:1},{p:2},{p:3}]},entry={lines:['source1'],result:['translated1']},j={doc,sections:[entry],imageSections:[],imageGlossary:'stamp'},selected={value:'1'},events=[];
 let emit,finish;const pending=new Promise(r=>finish=r),prefetch=prefetchImagePages(async f=>{emit=f;await pending;},{owner:j});await Promise.resolve();
 const make=(fn)=>new Function('pendingImagePrefetch','activeBatch','running','halt','cancelled','current','compareJob','$','activeGlossary','previewPageWaitingForImages','nativeSourceGraph','translateImages',source.slice(begin,end)+'\nreturn {run:consumeReadySelectedFigureDuringBody,read:t=>bodyFigureInterleaves.get(t)};')(prefetch,batch,j,controller,false,j,j,id=>id==='page-step'?{checked:false}:selected,()=> 'stamp',()=>true,p=>p,fn);
 let boundary,lease;boundary=make(async(job,queue,{bodyInterleave})=>{
  assert.equal(job,j);assert.equal(queue,prefetch);lease=boundary.read(bodyInterleave);assert.equal(lease.signal,controller.signal);assert.equal(lease.page,1);assert.equal(lease.live(),true);
  const item=queue.takeReadyNow(lease.page,()=>lease.live()&&j.imageSections.length+1===lease.page);assert.ok(item);events.push('consume');const buffer=createOrderedImageCommitBuffer({next:()=>j.imageSections.length+1,commit:(p,section)=>{events.push('commit');j.imageSections.push(section)}});buffer.store(item.page,item.data,null,lease.live);return true;
 });
 emit(2,{labels:[{text:'future'}]});assert.equal(await boundary.run(j,controller.signal,prefetch,batch),false);assert.deepEqual(events,[]);
 const first={labels:[{text:'selected'}]};emit(1,first);assert.equal(await boundary.run(j,controller.signal,prefetch,batch),true);assert.deepEqual(events,['consume','commit']);assert.equal(j.imageSections[0],first);assert.equal(j.sections.length,1);assert.equal(lease.live(),false);
 assert.equal(await boundary.run(j,controller.signal,prefetch,batch),false);assert.equal(prefetch.hasReady(2),true);
 // Foreign batch, same-value copied body, cancelled signal hold the lease.
 assert.equal(await boundary.run(j,controller.signal,prefetch,{}),false);
 selected.value='2';j.sections.push({lines:['source2'],result:['translated2']});
 let stale=make(async(job,queue,{bodyInterleave})=>{const l=stale.read(bodyInterleave);j.sections[1]={...j.sections[1]};assert.equal(l.live(),false);return !!queue.takeReadyNow(2,()=>l.live());});assert.equal(await stale.run(j,controller.signal,prefetch,batch),false);assert.equal(prefetch.hasReady(2),true);
 controller.abort();assert.equal(await boundary.run(j,controller.signal,prefetch,batch),false);finish();await prefetch.close();
 // The genuine consumer shares normal guarded append and does not scan or
 // close the prefetch when an earlier body boundary owns an already-ready item.
 const consumer=source.slice(source.indexOf('async function translateImages'),source.indexOf("$('ocr').onclick"));
 const earlyStart=consumer.indexOf('// This exact source'),earlyEnd=consumer.indexOf('// An old snapshot',earlyStart);assert.ok(earlyStart>=0&&earlyEnd>earlyStart);const early=consumer.slice(earlyStart,earlyEnd);
 assert.match(early,/prefetch.takeReadyNow\(early.page,\(p,data\)=>early.live\(\)&&\s*\(p===j.imageSections.length\+1\|\|staged.canStage\(p\)\)&&\(!early.ordinaryOnly\|\|ordinaryReadyFigureForAhead\(j,p,data\)\)\)/u);assert.match(early,/await consume\(item.page,item.data,prefetch\)/u);assert.doesNotMatch(early,/scanImageRange|prefetch.close|withDocumentOCR/u);
 assert.match(consumer,/if\(early\)return await consumeSession\(early.ocr\?\?\{signal:early.signal\}\);\s*return await withDocumentOCR/u);assert.match(consumer,/finally\{if\(!early\)\{clearStagedFigurePreviews\(j\);if\(prefetch\)bodyFigureStageBuffers.delete\(prefetch\);\}closeRawFigureJob\(rawFigureJob\);if\(!early\)\{running=null;halt=null;/u);
});

test('last exact committed body page admits its already-ready current figure after immediate learning and before terminal redraw/hydration',async()=>{
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),body=source.slice(source.indexOf('async function translateJobs'),source.indexOf('async function startExplicitFullSopReading'));
 const start=body.indexOf("observeBodyCommitPhase('contextual-learning-end',s.p);}"),end=body.indexOf('await new Promise(r=>setTimeout(r,0));',start);
 assert.ok(start>=0&&end>start);const boundary=body.slice(start+("observeBodyCommitPhase('contextual-learning-end',s.p);}").length,end);
 const run=new Function('i','stopAt','earlySelectedRelation','relationBarrier','focus','one','bodyFigurePrefetch','bodyFigureBatch','j','signal','consumeReadySelectedFigureDuringBody','return (async()=>{'+boundary+'})()');
 const j={},foreign={},signal=new AbortController().signal,batch={},prefetch={ownedBy:job=>job===j};let calls=0;
 const consume=async(job,sameSignal,queue,sameBatch)=>{assert.equal(job,j);assert.equal(sameSignal,signal);assert.equal(queue,prefetch);assert.equal(sameBatch,batch);calls++;return false;};
 await run(0,1,false,{complete:()=>false},null,false,prefetch,batch,j,signal,consume);
 assert.equal(calls,1,'single final commit must offer ready figure immediately instead of always waiting for terminal body processing');
 for(const args of [[0,2,false,{complete:()=>true},null,false,prefetch,batch,j],[0,1,true,{complete:()=>false},null,false,prefetch,batch,j],[0,1,false,{complete:()=>true},{},false,prefetch,batch,j],[0,1,false,{complete:()=>true},null,true,prefetch,batch,j],[0,1,false,{complete:()=>true},null,false,prefetch,null,j],[0,1,false,{complete:()=>true},null,false,prefetch,batch,foreign]])await run(...args,signal,consume);
 assert.equal(calls,1,'other page, incomplete barrier, focused/one-page, foreign owner or missing batch must keep existing route');
});
