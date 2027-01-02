import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runSharedOrdinaryVisualCompletion} from '../src/ordinary-visual-completion.mjs';
test('Save pauses admission, lets already-started current pages finish and does not start another page or abort a valid frame',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('async function stopOrdinaryVisualCompletion('),end=src.indexOf('function scheduleOrdinaryVisualCompletion(',start);assert.ok(start>=0&&end>start);
 let cancelled=0,release,notified=0;const active={controller:new AbortController(),promise:new Promise(r=>release=r),notify:()=>notified++};
 const stop=new Function('sharedOrdinaryVisualRun','cancelBackgroundPdfVisualPages',src.slice(start,end)+'return stopOrdinaryVisualCompletion;')(active,async()=>{cancelled++;release();});
 const drain=stop({}, {finishCurrent:true});await Promise.resolve();
 assert.equal(active.pauseForSave,true);assert.equal(active.controller.signal.aborted,false);assert.equal(cancelled,0);assert.equal(notified,1);release();await drain;
 assert.match(src,/work:\(\)=>run.pauseForSave\?\[\]:/u);assert.match(src,/waitWhenEmpty:\(\)=>run.pauseForSave\?null:/u);
 assert.match(src,/stopOrdinaryVisualCompletion\(selectedOrdinaryJob,\{finishCurrent:true\}\)/u);
});
test('scheduler leaves the in-flight result valid and never dispatches the remaining page once Save has requested handoff',async()=>{
 let paused=false,release,started=[],finished=[],notify;const change=()=>new Promise(r=>notify=r),waiting=change(),job={},items=[1,2].map(page=>({job,page,priority:page,cost:{bytes:1},current:()=>true})),controller={current:()=>true,snapshot:()=>({ceiling:1}),available:()=>true,now:()=>0,observe:async()=>{}};
 const run=runSharedOrdinaryVisualCompletion({controller,current:()=>true,selected:()=>job,work:()=>paused?[]:items.filter(x=>!finished.includes(x.page)),maximumActive:()=>1,waitForChange:()=>waiting,waitWhenEmpty:()=>null,capture:async x=>{started.push(x.page);await new Promise(r=>release=r);return {page:x.page,current:()=>true};},onPage:async(x,f)=>{assert.ok(f?.current());finished.push(x.page);}});
 while(!release)await Promise.resolve();paused=true;release();await run;assert.deepEqual(started,[1]);assert.deepEqual(finished,[1]);
});

test('Save joins the current document background translation before pausing admission; terminal pages are not redispatched',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('async function waitForSelectedOrdinarySavePages('),end=src.indexOf('async function stopOrdinaryVisualCompletion(',start);
 assert.ok(start>=0&&end>start);
 let release,done=false,updates=0,run;const doc={sections:[{p:1},{p:2},{p:3}]},job={doc},q={doc,generation:{current:()=>true},attempted:new Set([1])};
 const progress=()=>new Promise(r=>{release=r;});run={waitSaveProgress:progress,promise:new Promise(()=>{})};
 const state=new WeakMap([[job,q]]),join=new Function('ordinaryVisualCompletionStates','getRun','retainedPreviewCount','currentJob','status',src.slice(start,end).replaceAll('sharedOrdinaryVisualRun','getRun()').replaceAll('current===j','currentJob()===j')+'return waitForSelectedOrdinarySavePages;')(state,()=>run,()=>3,()=>job,()=>{updates++});
 const waiting=join(job).then(v=>{done=v;});await Promise.resolve();assert.equal(done,false);assert.equal(run.pauseForSave,undefined);
 q.attempted.add(2);release();await Promise.resolve();await Promise.resolve();assert.equal(done,false);
 q.attempted.add(3);release();await waiting;assert.equal(done,true);assert.equal(run.pauseForSave,undefined);
 assert.match(src,/await waitForSelectedOrdinarySavePages\(selectedOrdinaryJob\)/u);
});

test('terminal source-reading holds are reported before Save reopens a parser or enters a full native routing audit',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=src.indexOf('function currentOrdinarySourceHeldForSave('),end=src.indexOf('async function stopOrdinaryVisualCompletion(',start);assert.ok(start>=0&&end>start);
 let live=true;const doc={sections:[{p:1},{p:2},{p:3},{p:4}]},j={doc},q={doc,generation:{current:()=>live},attempted:new Set([1,2,3,4]),complete:new Set([1]),pageEvidence:new Map([[1,{imageReviewHeld:true}],[2,{imageReviewHeld:true}],[3,{bodyPlacementMissing:[2]}],[4,{bodyTranslationMissing:[0]}]])};
 const states=new WeakMap([[j,q]]),held=new Function('ordinaryVisualCompletionStates',src.slice(start,end)+'return currentOrdinarySourceHeldForSave;')(states);
 assert.deepEqual(held(j),[2,4]);live=false;assert.deepEqual(held(j),[]);
 const click=src.slice(src.indexOf("$('save').onclick=async()=>{"));assert.ok(click.indexOf('currentOrdinarySourceHeldForSave(selectedOrdinaryJob)')<click.indexOf('reserveDocumentExport(observe)'));
});
test('current retained source reading is not a missing translation; physical holds remain for the native Save route',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('function currentOrdinarySourceHeldForSave('),b=src.indexOf('async function stopOrdinaryVisualCompletion(',a);
 const edition='a'.repeat(64),pngSHA='b'.repeat(64),originalPNGSHA='c'.repeat(64);let live=true;
 const doc={fileDigest:edition,sections:[{p:1},{p:2},{p:3},{p:4},{p:5},{p:6}]},j={doc};
 const base={bodyUnresolved:[1,2],retainedReadingComplete:[1,2],retainedReadingNeedsReview:[],bodyPlacementMissing:[2],pngSHA,originalPNGSHA,rendered:true,partial:false};
 const frames=new Map([1,2,3,4,5].map(page=>[page,{page,sourceSHA:edition,pngSHA,originalPNGSHA,partial:false,current:()=>live}]));
 const q={doc,generation:{current:()=>true},attempted:new Set([1,2,3,4,5]),complete:new Set(),frames,pageEvidence:new Map([[1,base],[2,{...base,retainedReadingComplete:[1]}],[3,{...base,bodyTranslationMissing:[2]}],[4,{...base,retainedReadingNeedsReview:[2]}],[5,{...base,imageReviewHeld:true}],[6,{...base,bodyTranslationMissing:[1]}]])};
 const held=new Function('ordinaryVisualCompletionStates',src.slice(a,b)+'return currentOrdinarySourceHeldForSave;')(new WeakMap([[j,q]]));
 assert.deepEqual(held(j),[2,3,4,5]);assert.equal(q.complete.size,0);
 frames.get(1).pngSHA='d'.repeat(64);assert.deepEqual(held(j),[1,2,3,4,5]);frames.get(1).pngSHA=pngSHA;live=false;assert.deepEqual(held(j),[1,2,3,4,5]);
});
test('only genuine current mounted complete-reading draft pages may bypass old native PDF fallback; held original pages stay explicit',async()=>{
 const {eligibleCurrentMountedVisualDraftReading}=await import('../src/current-mounted-visual-draft-save.mjs'),{readRetainedOxsCombinedPage}=await import('../src/retained-oxs-combined-archive.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const pack=packs.find(x=>x.id==='tel-oxs-appnote'),page=2,proof=readRetainedOxsCombinedPage(pack,page),section=structuredClone(pack.nativeSkeleton[page-1]),unresolved=[0,3,4,5,8],body={...proof.body,result:proof.body.result.map((v,i)=>unresolved.includes(i)?proof.body.lines[i]:v),unresolved:proof.body.lines.map((_,i)=>unresolved.includes(i))},image=proof.images,edition=pack.rawSHA;
 let live=true;const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,canvasWidth:928,canvasHeight:1200,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),current:()=>live,rows:proof.searchRows,overflow:[],layout:proof.images.lines.map((source,i)=>({page,source,translation:proof.images.result[i],state:'image-caption',previewOnly:true,saveVerified:false,box:[40,677,179,702]}))};
 const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,retainedReadingComplete:unresolved,imageReviewHeld:false,bodyTranslationMissing:[],retainedReadingNeedsReview:[],bodyReadingHeld:[],bodyRequiredReadingCorrections:[],bodyPlacementMissing:[],imageUnresolved:[],imageReadingHeld:[],imageRequiredReadingCorrections:[],imagePlacementMissing:[],holds:[]};
 const args={frame,evidence,body,image,section,edition,page};assert.equal(eligibleCurrentMountedVisualDraftReading(args),true);
 for(const patch of [{evidence:{...evidence,bodyReadingHeld:[3]}},{evidence:{...evidence,imageReviewHeld:true}},{frame:{...frame,pngSHA:'c'.repeat(64)}},{frame:{...frame,layout:[]}},{frame:{...frame,rows:frame.rows.map((r,i)=>i===0?{...r,translation:'OLD ENGLISH'}:r)}},{frame:{...frame,rows:frame.rows.slice(1)}},{frame:{...frame,rows:[...frame.rows,{rowId:'foreign-graphic',source:'foreign',translation:'不相關',boxes:[[1,1,5,5]]}]}},{frame:{...frame,sourceSHA:'d'.repeat(64)}}])assert.equal(eligibleCurrentMountedVisualDraftReading({...args,...patch}),false);
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('function currentOrdinaryMountedVisualDraftFrames('),b=src.indexOf('async function exportResult(',a);assert.ok(a>=0&&b>a);
 const doc={fileDigest:edition,sections:[{p:1},section,{p:3}]},j={doc,sections:[null,body,null],imageSections:[null,image,null]},brand=new WeakSet([frame]),q={doc,generation:{current:()=>true},frames:new Map([[page,frame],[3,{...frame,page:3}]]),mountedVisualDraftFrames:new Map([[page,frame]]),strictPreviewPages:new Map(),attempted:new Set([page,3]),pageEvidence:new Map([[page,evidence]]),complete:new Set()};
 const read=new Function('ordinaryVisualCompletionStates','isCapturedVisualDraftFrame','eligibleCurrentMountedVisualDraftReading',src.slice(a,b)+'return currentOrdinaryMountedVisualDraftFrames;')(new WeakMap([[j,q]]),f=>brand.has(f),eligibleCurrentMountedVisualDraftReading);
 assert.deepEqual(read(j,page,[],()=>true),[frame]);assert.equal(q.complete.size,0);assert.deepEqual(read(j,3,[],()=>true),[]);
 // Whole-document partial Save may retain a currently held selected page as
 // original and reuse already mounted independent current siblings.
 assert.deepEqual(read(j,null,[],()=>true),[frame]);assert.deepEqual(read(j,null,[page],()=>true),[]);assert.deepEqual(read(j,page,[page],()=>true),[]);
 q.strictPreviewPages.set(page,true);assert.deepEqual(read(j,null,[],()=>true),[]);assert.deepEqual(read(j,page,[],()=>true),[]);q.strictPreviewPages.delete(page);
 q.mountedVisualDraftFrames.set(page,{...frame});assert.deepEqual(read(j,page,[],()=>true),[]);q.mountedVisualDraftFrames.set(page,frame);
 // The already validated mounted frame's current effective whole group
 // reading, not the intentionally unresolved raw members, must be checked.
 const originalBody=j.sections[page-1],raw={...originalBody,result:originalBody.result.map(()=> 'foreign unresolved raw source')};j.sections[page-1]=raw;
 let projectionLive=true;q.projectedFrameBodies=new Map([[page,{frame,rawBody:raw,body:originalBody,current:()=>projectionLive}]]);
 assert.deepEqual(read(j,null,[],()=>true),[frame]);projectionLive=false;assert.deepEqual(read(j,null,[],()=>true),[]);projectionLive=true;
 j.sections[page-1]={...raw};assert.deepEqual(read(j,null,[],()=>true),[]);j.sections[page-1]=originalBody;q.projectedFrameBodies.clear();
 assert.match(src,/narrowCapturedVisualDraftFrameCurrent\(frame,projected\.current\)/u);
 live=false;assert.deepEqual(read(j,null,[],()=>true),[]);assert.deepEqual(read(j,page,[],()=>true),[]);
 const route=src.slice(src.indexOf("observe('save-source-role-entered')"),src.indexOf("observe('save-native-plan-entered')"));assert.match(route,/composeCurrentVisualDraftPdf\(\{frames,sourceSHA:doc.fileDigest/);assert.match(route,/retainedOriginalDraftPages/);assert.match(route,/saveVerified:false/);assert.match(route,/未改用不同的原始文字匯出/);
});


test('exact partial mounted snapshot export precedes unrelated live preview drain and preserves the strict native route otherwise',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=src.indexOf('function currentIndependentMountedVisualDraft('),b=src.indexOf('async function saveIndependentMountedVisualDraft(',a),c=src.indexOf('async function exportResult(',b);
 const doc={renderComparison:true},j={doc,imageSections:[]},frame={page:2};let readCalls=0;
 const route=new Function('__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','currentOrdinaryMountedVisualDraftFrames',src.slice(a,b)+'return currentIndependentMountedVisualDraft;')(false,false,false,new WeakMap(),(_j,page,protectedPages,current)=>{readCalls++;assert.equal(page,null);assert.deepEqual(protectedPages,[]);return current()?[frame]:[];});
 assert.deepEqual(route(j,()=>true),[frame]);assert.equal(readCalls,1);assert.deepEqual(route(j,()=>false),[]);
 j.imageSections=[{publicImageSourceReadings:[{}]}];assert.deepEqual(route(j,()=>true),[]);j.imageSections=[];
 j.historyVisualPages=1;assert.deepEqual(route(j,()=>true),[]);delete j.historyVisualPages;
 j.reviewedAtlas={};assert.deepEqual(route(j,()=>true),[]);delete j.reviewedAtlas;
 const helper=src.slice(b,c);assert.doesNotMatch(helper,/reservePdfPreviewForSave|\.ready\(\)|doc\.export\(/u);assert.match(helper,/retainedOriginalDraftPages/);assert.match(helper,/saveVerified:false/);assert.match(helper,/q\.mountedVisualDraftFrames\.get\(f\.page\)===f/);assert.match(helper,/currentVisualOriginalSource/);assert.match(helper,/composeCurrentVisualDraftPdf/);
 const out=src.slice(c,src.indexOf('const reservation=reservePdfPreviewForSave(',c)+'const reservation=reservePdfPreviewForSave('.length);assert.ok(out.indexOf('saveIndependentMountedVisualDraft(')>=0&&out.indexOf('saveIndependentMountedVisualDraft(')<out.indexOf('reservePdfPreviewForSave('));assert.match(out,/if\(requireMountedPartial\).*throw new StaleRenderGenerationError/u);
 const click=src.slice(src.indexOf("$('save').onclick=async()=>{"));assert.match(click,/selectedOrdinaryJob&&!independentMounted/u);assert.match(click,/if\(sourceHeld.length&&!independentMounted&&!completeReadOnlyPdf\?\.current\(\)&&!\(mixedCompletePlan\?\.partial&&mixedCompletePlan.current\(\)\)\)/u);assert.match(click,/if\(!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf\?\.current\(\)&&typeof stopOrdinaryVisualCompletion/u);assert.match(click,/if\(selectedOrdinaryJob&&!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf\?\.current\(\)\)/u);assert.ok(click.indexOf('if(mixedCompletePlan?.held)')<click.indexOf('waitForSelectedOrdinarySavePages(selectedOrdinaryJob)'));assert.ok(click.indexOf('if(mixedCompletePlan?.held)')<click.indexOf('stopOrdinaryVisualCompletion(selectedOrdinaryJob'));
});

test('shared visual run releases Save handoff and resumes exactly current ready unattempted siblings, not held or zero-progress pages',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf(' })().catch(()=>{}).finally(async()=>{',src.indexOf('async function drainSharedOrdinaryVisualCompletion(')),b=src.indexOf('\n });\n await run.promise;',a);
 assert.ok(a>=0&&b>a);const code=src.slice(a+' })().catch(()=>{}).finally(async()=>{'.length,b);
 async function scenario({paused=true,progressed=false,notified=false,unprepared=false,held=false,foreign=false,handoff=false,reserved=false,ready=true,aborted=false}={}){
  const jobs=[7,7,8,7].map(n=>({doc:{sections:Array.from({length:n},(_,i)=>({p:i+1}))}}));let wakes=0,placements=0;
  const controller=new AbortController();if(aborted)controller.abort();const run={controller,pauseForSave:paused,progressed,resumeRequested:notified};
  const prepared=new Map(jobs.map(j=>{const q={doc:j.doc,run,writes:Promise.resolve(),generation:{current:()=>!foreign},attempted:new Set(j.doc.sections.filter(s=>held||s.p<=6).map(s=>s.p))};return [j,{j,q,doc:j.doc,stable:()=>!foreign}];}));
  if(unprepared)prepared.delete(jobs[0]);
  const bindings={jobs,prepared,failed:new Set(),run,controller,ordinarySaveHandoffPending:handoff,activeNativeUiRenderTicket:null,pdfPreviewSaveReserved:()=>reserved,publishOrdinaryVisualCompletion:()=>{},scheduleUnselectedPartialArchives:()=>{},scheduleStrictNativePreviewPreparation:()=>{},ordinaryVisualCompletionEligible:()=>true,ordinaryCommittedPageReady:()=>ready,retainedPreviewIncludes:()=>true,scheduleOrdinaryVisualCompletion:()=>{wakes++;},scheduleNativePlacementVerification:()=>{placements++;},current:jobs[0]};
  await new Function('b',`const {${Object.keys(bindings).join(',')}}=b;let sharedOrdinaryVisualRun=run,ordinarySharedVisualCeiling=1;return (async()=>{${code}})();`)(bindings);
  assert.ok([...prepared.values()].every(e=>e.q.run===null));return wakes;
 }
 assert.equal(await scenario(),1,'Save already released with five ready unattempted pages');
 assert.equal(await scenario({paused:false,progressed:true}),1,'normal drain after genuine new page progress');
 assert.equal(await scenario({paused:false,notified:true}),1,'new event arrived during current drain');
 assert.equal(await scenario({paused:false,notified:true,unprepared:true}),1,'new source became ready during current drain');
 for(const patch of [{held:true},{foreign:true},{handoff:true},{reserved:true},{ready:false},{aborted:true},{paused:false,progressed:false},{paused:false,progressed:false,unprepared:true}])assert.equal(await scenario(patch),0,JSON.stringify(patch));
});

test('shared visual queue waits for a live source preparation occupying the last lane and resumes the same unattempted owner',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('waitWhenEmpty:()=>run.pauseForSave?null:',src.indexOf('async function drainSharedOrdinaryVisualCompletion(')),b=src.indexOf(',onActive:',a);assert.ok(a>=0&&b>a);
 let release,changed=new Promise(r=>release=r),finished=false,waitChecks=0,started=0;const job={doc:{sections:[{p:1}]}},q={attempted:new Set()},run={},ordinaryVisualPreparationActive=new Set([{source:job}]);
 const bindings={run,preparing:new Map(),ordinaryArchivePreparationJobs:new Set(),ordinaryInitialReadOwners:new Set(),bodyWorkOwners:new Set(),earlyImageWorkResources:{count:0},ordinaryVisualPreparationActive,jobs:[job],ordinaryVisualCompletionEligible:j=>j===job,prepared:new Map([[job,{doc:job.doc,q}]]),retainedPreviewCount:(_j,d)=>d.sections.length,changed};
 const wait=new Function('b',`const {${Object.keys(bindings).join(',')}}=b;return (${src.slice(a+'waitWhenEmpty:'.length,b)});`)(bindings);
 const controller={current:()=>true,snapshot:()=>({ceiling:1}),available:()=>true,now:()=>0,observe:async()=>{}};
 const task=runSharedOrdinaryVisualCompletion({controller,current:()=>true,selected:()=>job,maximumActive:()=>1-ordinaryVisualPreparationActive.size,work:()=>q.attempted.has(1)?[]:[{job,page:1,priority:1,cost:{bytes:1},current:()=>true}],waitWhenEmpty:()=>{waitChecks++;return wait();},capture:async()=>{started++;return {page:1,current:()=>true};},onPage:()=>q.attempted.add(1)}).then(()=>{finished=true;});
 while(!waitChecks)await Promise.resolve();await Promise.resolve();assert.equal(started,0);assert.equal(finished,false);assert.equal(wait(),changed,'occupied source lane is live, not a terminal held page');
 ordinaryVisualPreparationActive.clear();release();await task;assert.equal(started,1);assert.equal(finished,true);assert.equal(wait(),null,'no retry when current ready page is already attempted');
 ordinaryVisualPreparationActive.add({source:job});assert.equal(wait(),null,'no needless wait with terminal attempted source');q.attempted.clear();run.pauseForSave=true;assert.equal(wait(),null,'Save still owns the handoff');
});
