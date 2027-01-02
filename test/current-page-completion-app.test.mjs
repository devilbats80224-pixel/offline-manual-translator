import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {noteCurrentPreviewAttempt,claimChangedPreviewRepair} from '../src/current-page-completion.mjs';
import {currentMountedPreparedNativePreviewFile,currentSettledFullPreviewInputs,currentSettledMountedFallback} from '../src/pdf-preview-scope.mjs';
test('actual progressive preview refresh retries one distinct approved cover on the current same page',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function refreshPdfPreviewProgress(j){'),end=app.indexOf('function offerProgressivePreview(j){',start);assert.ok(start>=0&&end>start);
 const body={lines:['Clean the panel'],result:['清潔面板。']},doc={sections:[{p:1}]},j={doc,sections:[body],imageSections:[null],glossary:'terms'};
 let calls=0,save=false,valid=true,selected=1,raster=false,waiting=false;
 const original={rows:[]},newCover={current:()=>valid,rows:[{ordinal:0,source:'Clean the panel',target:'清潔面板。'}]};
 let cover=original;
 const controls={'pdf-compare-page':{get value(){return String(selected)}},'pdf-compare-stage':{dataset:{ready:'true',page:'1',imagesReady:'true'}},'pdf-compare-note':{textContent:''}};
 const bindings={compareJob:j,current:j,$:id=>controls[id],syncPdfPreviewOptions:()=>{},previewPageWaitingForImages:()=>waiting,staleOriginalPdfPreview:()=>false,imageOnlyPreviewCurrent:()=>false,renderComparisonPage:opts=>{assert.deepEqual(opts,{preserveVisible:true,background:true});calls++;},previewPartial:()=>'',pdfPreviewSaveReserved:()=>save,activeGlossary:()=>j.glossary,matchMedia:()=>({matches:false}),prepareOrdinaryAdaptivePreviewCover:()=>cover,claimChangedPreviewRepair,claimProvisionalFigureUpgrade:()=>true,coverageRevision:()=>[],__LITE__:false,hasSourceReviewedRaster:()=>raster,currentNativeCompletionNoteFor:()=>''};
 const call=new Function('b','const {compareJob,current,$,syncPdfPreviewOptions,previewPageWaitingForImages,staleOriginalPdfPreview,imageOnlyPreviewCurrent,renderComparisonPage,previewPartial,pdfPreviewSaveReserved,activeGlossary,matchMedia,prepareOrdinaryAdaptivePreviewCover,claimChangedPreviewRepair,claimProvisionalFigureUpgrade,coverageRevision,__LITE__,hasSourceReviewedRaster,currentNativeCompletionNoteFor}=b;'+app.slice(start,end)+'return refreshPdfPreviewProgress;')(bindings);
 noteCurrentPreviewAttempt(j,1,original);call(j);assert.equal(calls,0);
 cover=newCover;save=true;call(j);assert.equal(calls,0);
 save=false;valid=false;call(j);assert.equal(calls,0);
 valid=true;raster=true;call(j);assert.equal(calls,0);raster=false;j.reviewedAtlas=true;call(j);assert.equal(calls,0);j.reviewedAtlas=false;
 valid=true;waiting=true;controls['pdf-compare-stage'].dataset.imagesReady='false';controls['pdf-compare-stage'].dataset.nativeProofDeferred='true';
 call(j);assert.equal(calls,0,'pending same page cannot trigger optional repair');
 waiting=false;call(j);assert.equal(calls,1,'own figure ready triggers exactly one full frame');
 delete controls['pdf-compare-stage'].dataset.nativeProofDeferred;controls['pdf-compare-stage'].dataset.imagesReady='true';noteCurrentPreviewAttempt(j,1,cover);
 call(j);assert.equal(calls,1,'same renderer hold may not repeat');
 selected=2;call(j);assert.equal(calls,1);
});
test('actual completion note revokes on first current generation failure and cannot reappear after apparent restore',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function currentNativeCompletionNote(report){'),end=app.indexOf('function refreshResidualAssociationAudit(j){',start);
 assert.ok(start>=0&&end>start);const j={},currentNativeCompletionNotes=new WeakMap(),report={state:'native-reading-and-preview-proof-observed'};
 let live=true;const controls={count:{dataset:{currentNativePageCompletion:JSON.stringify(report)}},'pdf-compare-stage':{dataset:{currentNativePageCompletion:JSON.stringify(report)}}};
 currentNativeCompletionNotes.set(j,{page:1,report,live:()=>live});
 const note=new Function('currentNativeCompletionNotes','$',app.slice(start,end)+'return currentNativeCompletionNoteFor;')(currentNativeCompletionNotes,id=>controls[id]);
 assert.match(note(j,1),/原位預覽證據/);live=false;assert.equal(note(j,1),'');assert.equal(controls.count.dataset.currentNativePageCompletion,undefined);assert.equal(controls['pdf-compare-stage'].dataset.currentNativePageCompletion,undefined);
 live=true;assert.equal(note(j,1),'');
});
test('actual automatic document queue skips selected page, missing cover and unchanged held input; only supported current detached page dispatches',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function nativePlacementQueue(j){'),end=app.indexOf('function publishCurrentNativePageCompletion(',start);
 assert.ok(start>=0&&end>start);
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{hasCurrentPlacementWork,claimBackgroundPlacementAttempt}=await import('../src/current-page-completion.mjs');
 const sections=[1,2,3].map(p=>({p,units:[{text:'source '+p,orig:'source '+p}]})),doc={fileDigest:'a'.repeat(64),sections,renderComparison(){}},j={doc,sections:sections.map(s=>({lines:[s.units[0].text],result:['譯文 '+s.p]})),imageSections:[],glossary:'terms'};
 const report=p=>({schema:'current-native-page-completion-v1',edition:doc.fileDigest,page:p,state:'placement-held',groups:[{kind:'row',members:[0],sourceSHA:sha(j.sections[p-1].lines[0]),targetSHA:sha(j.sections[p-1].result[0]),readingState:'reading-screen-clear',associationState:'verified-current',placementState:'held',state:'placement-held',nextAction:'await-current-placement-proof'}],graphicAcceptance:'unknown',saveVerified:false,automaticPromotion:false});
 const cover={current:()=>true,rows:[{ordinal:0,source:'source 2',target:'譯文 2'}]},nativeDocumentPlacementQueues=new WeakMap(),timers=[],calls=[],controls={'pdf-compare-stage':{dataset:{ready:'true'}},'pdf-compare-page':{value:'1'},'page-step':{checked:false},count:{dataset:{}},'native-placement-progress':{textContent:''}};
 const bindings={currentMountedPreparedNativePreviewFile,sharedOrdinaryVisualRun:null,ordinaryVisualCompletionStates:new WeakMap(),scheduleOrdinaryVisualCompletion:job=>assert.equal(job,j),nativeDocumentPlacementQueues,current:j,compareJob:j,loading:false,cancelled:false,compareTicket:0,__LITE__:false,syntheticPublic:false,activeNativeUiRenderTicket:null,$:id=>controls[id],hasSourceReviewedRaster:()=>false,pdfPreviewSaveReserved:()=>false,coverageRevision:()=>['terms'],activeGlossary:()=>j.glossary,matchMedia:()=>({matches:false}),prepareOrdinaryAdaptivePreviewCover:(_j,p)=>p===2?cover:null,inspectCurrentNativePageCompletion:(_j,p)=>report(p),hasCurrentPlacementWork,claimBackgroundPlacementAttempt,liveReaderOutput:()=>({after(){}}),document:{createElement:()=>({})},setTimeout:f=>timers.push(f),verifyBackgroundPdfPage:async(_j,p,_a,opts)=>{if(!opts.begin())return {state:'held'};assert.equal(opts.current(),true);calls.push(p);return {state:'held'};}};
 const {initialPdfPreviewPage}=await import('../src/ordinary-retained-preview-plan.mjs');bindings.previewReadyCount=job=>job.sections.length;bindings.initialPdfPreviewPage=initialPdfPreviewPage;
 const qfFactory=new Function('b','const {previewReadyCount,initialPdfPreviewPage,currentMountedPreparedNativePreviewFile,sharedOrdinaryVisualRun,ordinaryVisualCompletionStates,scheduleOrdinaryVisualCompletion,nativeDocumentPlacementQueues,current,compareJob,loading,cancelled,compareTicket,__LITE__,syntheticPublic,activeNativeUiRenderTicket,$,hasSourceReviewedRaster,pdfPreviewSaveReserved,coverageRevision,activeGlossary,matchMedia,prepareOrdinaryAdaptivePreviewCover,inspectCurrentNativePageCompletion,hasCurrentPlacementWork,claimBackgroundPlacementAttempt,liveReaderOutput,document,setTimeout,verifyBackgroundPdfPage}=b;'+app.slice(start,end)+'return {nativePlacementQueue,queueNativePlacementVerification,drainNativePlacementVerification,showNativePlacementQueue,refreshNativePlacementPassive:typeof refreshNativePlacementPassive==="function"?refreshNativePlacementPassive:null};');const qf=qfFactory(bindings);
 for(const page of [1,2,3])qf.queueNativePlacementVerification(j,page,report(page));
 const q=qf.nativePlacementQueue(j);assert.deepEqual([...q.pending],[1,2,3]);assert.equal(timers.length,1);
 await qf.drainNativePlacementVerification(j,q);assert.deepEqual(calls,[2]);await qf.drainNativePlacementVerification(j,q);assert.deepEqual(calls,[2]);await qf.drainNativePlacementVerification(j,q);assert.equal(q.pending.size,0);
 qf.queueNativePlacementVerification(j,2,report(2));await qf.drainNativePlacementVerification(j,q);assert.deepEqual(calls,[2]);
 // Actual passive source-only publication: old code replaced page status
 // but did not revoke the compact physical record or refresh an idle note.
 const publish=(page,r)=>{if(qf.refreshNativePlacementPassive)qf.refreshNativePlacementPassive(j,page,r,()=>true);else q.pages.set(page,{report:r,current:()=>true});};
 const pixelReport=p=>{const r=report(p);r.groups[0].placementState='verified-preview';r.groups[0].state='verified-preview';return r;};
 const positive=()=>JSON.parse(controls.count.dataset.nativeDocumentPlacement).pagesWithCurrentOwnerPixelProof;
 const note=()=>controls['native-placement-progress'].textContent;
 const firstTarget=j.sections[1].result[0],firstFigure=j.imageSections[1];
 const old={kind:'detached',report:pixelReport(2),current:()=>j.sections[1].result[0]===firstTarget&&j.imageSections[1]===firstFigure};
 q.records.set(2,old);q.pages.set(2,old);qf.showNativePlacementQueue(j,q);assert.equal(positive(),1);
 j.sections[1].result[0]=j.sections[1].lines[0];const held=report(2);held.groups[0].readingState='held';held.groups[0].state='translation-held';held.state='translation-held';
 publish(2,held);qf.queueNativePlacementVerification(j,2,held);assert.equal(positive(),0);assert.equal(q.records.has(2),false);assert.equal(q.pending.size,0);assert.doesNotMatch(note(),/1 頁至少有/);assert.deepEqual(calls,[2]);
 j.sections[1].result[0]=firstTarget;const priorFigure=j.imageSections[1],oldFigure={kind:'detached',report:pixelReport(2),current:()=>j.imageSections[1]===priorFigure};
 q.records.set(2,oldFigure);q.pages.set(2,oldFigure);qf.showNativePlacementQueue(j,q);assert.equal(positive(),1);
 j.imageSections[1]={lines:['changed'],result:['圖字']};publish(2,null);assert.equal(positive(),0);assert.equal(q.records.has(2),false);assert.deepEqual(calls,[2]);
 // Progress display can throw before/after actual verification; cannot
 // strand the one active queue lease or trigger an unhandled rejection.
 j.sections[1].result[0]='新譯文';cover.rows[0].target='新譯文';const changed=report(2);
 Object.defineProperty(controls.count,'dataset',{configurable:true,get(){throw Error('display unavailable');}});
 qf.queueNativePlacementVerification(j,2,changed);await qf.drainNativePlacementVerification(j,q);
 assert.equal(q.active,false);assert.deepEqual(calls,[2,2]);assert.equal(q.pending.size,0);
 // A protected initial automatic frame has not bound compareJob while its
 // own figures settle. That exact intended page may not launch a detached
 // duplicate, but other current pages remain eligible.
 const implicitCalls=[],implicitTimers=[],implicitQ=new WeakMap();
 const implicit=qfFactory({...bindings,compareJob:null,nativeDocumentPlacementQueues:implicitQ,setTimeout:f=>implicitTimers.push(f),prepareOrdinaryAdaptivePreviewCover:(_j,p)=>({current:()=>true,rows:[{ordinal:0,source:j.sections[p-1].lines[0],target:j.sections[p-1].result[0]}]}),verifyBackgroundPdfPage:async(_j,p,_a,opts)=>{implicitCalls.push(p);return {state:'held'};}});
 j.previewWasOpened=false;j.historyPage=2;
 implicit.queueNativePlacementVerification(j,2,report(2));implicit.queueNativePlacementVerification(j,1,report(1));const iq=implicit.nativePlacementQueue(j);
 await implicit.drainNativePlacementVerification(j,iq);assert.deepEqual(implicitCalls,[1]);
 await implicit.drainNativePlacementVerification(j,iq);assert.deepEqual(implicitCalls,[1]);assert.deepEqual([...iq.pending],[2]);
 // Changing the pending actual first-page intent releases old page2; a
 // closed/previously-opened preview likewise no longer reserves that page.
 j.historyPage=3;await implicit.drainNativePlacementVerification(j,iq);assert.deepEqual(implicitCalls,[1,2]);
 implicit.queueNativePlacementVerification(j,3,report(3));await implicit.drainNativePlacementVerification(j,iq);assert.deepEqual(implicitCalls,[1,2]);
 j.previewWasOpened=true;await implicit.drainNativePlacementVerification(j,iq);assert.deepEqual(implicitCalls,[1,2,3]);
 for(const inactive of [{loading:true},{cancelled:true},{current:{}}]){
  const inactiveQueue=qfFactory({...bindings,compareJob:null,...inactive,nativeDocumentPlacementQueues:new WeakMap(),verifyBackgroundPdfPage:async()=>{throw Error('inactive may not launch');}});
  inactiveQueue.queueNativePlacementVerification(j,1,report(1));await inactiveQueue.drainNativePlacementVerification(j,inactiveQueue.nativePlacementQueue(j));
 }


});

test('first current preview avoids optional source carriers until the actual base frame has mounted',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const adaptiveCover=',app.indexOf('async function renderComparisonPage(')),
   defer=app.lastIndexOf('const protectedPrepared=',start),end=app.indexOf('const frame=',start);
 assert.ok(start>=0&&end>start);
 // Run the actual producer selection seam, not an interchangeable mock of the decision.
 const source=app.slice(defer>=0?defer:start,end),predicate=app.slice(app.indexOf('function isCurrentOrdinarySinglePageCover('),app.indexOf('function currentOrdinaryMountedFit('));
 const isCurrentOrdinarySinglePageCover=new Function(predicate+'return isCurrentOrdinarySinglePageCover;')();
 const run=({background=true,explicitSelection=false,imagesReady=false,bodyOnly=false,retain=false,deferred=false,priorBody=false,ordinary=false,protectedNative=false}={})=>{
   let calls=[],reads=[];const body={result:['已核准來源']},terms=new Map([['source','已核准來源']]),splitReadings=[{sourceOnly:true}],blocked=()=>false;
   const j={doc:{requiresCurrentNativePreview:()=>protectedNative},sections:[body]},stage={dataset:{...(deferred?{nativeProofDeferred:'true'}:{}),...(priorBody?{nativeBodyOnly:'true'}:{})}};
   const bind={isCurrentOrdinarySinglePageCover,currentSettledFullPreviewInputs,currentSettledMountedFallback,fullSopOffline:false,adaptiveSurface:'normal',background,explicitSelection,imagesReady,bodyOnly,retain,stage,j,p:1,__LITE__:false,hasReviewedRaster:false,nativeSelectionEpoch:0,pendingInitialNativePreview:null,ticket:1,
    uiPhase:()=>{},imageCurrent:()=>false,uiCurrent:()=>true,coverageRevision:()=>0,$:()=>({}),captureCurrentBodyOnlyPreview:()=>null,
    prepareOrdinaryAdaptivePreviewCover:()=>{calls.push('adaptive');return ordinary?{page:1,rows:[{ordinaryDraftOwner:{}}],current:()=>true}:{rows:[]};},
    prepareReviewedDamagedExportCover:()=>{calls.push('damaged');return {};},
    matchMedia:()=>({matches:false}),observeAdaptive:()=>{},noteCurrentPreviewAttempt:()=>calls.push('attempt'),
    ordinaryArchiveReadOptions:job=>{assert.equal(job,j);reads.push('blocked');return {blocked};},termsFor:job=>{assert.equal(job,j);reads.push('terms');return terms;},nativeSplitClipReadings:new Map([[body,splitReadings]])};
   const result=new Function(...Object.keys(bind),source+'return {adaptiveCover,damagedCover,retainedOrdinaryInputs};')(...Object.values(bind));
   if(result.retainedOrdinaryInputs.retainedOrdinaryBlocked){assert.equal(result.retainedOrdinaryInputs.retainedOrdinaryBlocked,blocked);assert.equal(result.retainedOrdinaryInputs.retainedOrdinaryTerms,terms);assert.equal(result.retainedOrdinaryInputs.retainedOrdinarySplitReadings,splitReadings);assert.deepEqual(reads,['blocked','terms']);}
   else{assert.deepEqual(result.retainedOrdinaryInputs,{});assert.deepEqual(reads,[]);}
   return {calls,result,reads};
 };
 assert.deepEqual(run(),{calls:[],result:{adaptiveCover:null,damagedCover:null,retainedOrdinaryInputs:{}},reads:[]},'initial incomplete own-figure generation does not start expensive carriers');
 assert.deepEqual(run({retain:true,deferred:true}).calls,[],'same provisional frame cannot repeat carrier work');
 for(const input of [{explicitSelection:true},{background:false},{bodyOnly:true}])
   assert.deepEqual(run(input).calls,[],'first incomplete/special body mount avoids optional preflight');
 for(const input of [{imagesReady:true},{retain:true,priorBody:true,imagesReady:true}])assert.deepEqual(run(input).calls,['adaptive'],'full image ready page classifies current ordinary ownership without starting optional damaged carrier');
 assert.deepEqual(run({imagesReady:true,protectedNative:true}).calls,['adaptive','attempt','damaged'],'actual protected native page uses its normal authenticated first preview');
 const full=run({imagesReady:true,ordinary:true});assert.deepEqual(full.calls,['adaptive','attempt','damaged'],'current ordinary full-image cover selects final composition without provisional mounting');assert.deepEqual(full.reads,['blocked','terms']);
 for(const input of [{retain:true,imagesReady:true},{retain:true,explicitSelection:true},{retain:true,background:false}])assert.deepEqual(run(input).calls,['adaptive','attempt','damaged'],'already mounted current base enables exact advanced proof');
});

test('actual progressive UI reacts only to a private changed native receipt for the current mounted page',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function refreshPdfPreviewProgress(j){'),end=app.indexOf('function offerProgressivePreview(j){',start);
 const j={doc:{nativeNormalPreviewRevision(){return {};}},glossary:'terms'},controls={'pdf-compare-page':{value:'1'},'pdf-compare-stage':{dataset:{ready:'true',page:'1',imagesReady:'true'}},'pdf-compare-before':{},'pdf-compare-after':{},'pdf-compare-note':{}};
 let changed=false,save=false,calls=0;
 const bind={compareJob:j,current:j,$:id=>controls[id],syncPdfPreviewOptions:()=>{},previewPageWaitingForImages:()=>false,staleOriginalPdfPreview:()=>false,imageOnlyPreviewCurrent:()=>false,renderComparisonPage:()=>calls++,previewPartial:()=>'',pdfPreviewSaveReserved:()=>save,nativeNormalPreviewUpgradeNeeded:(_j,p,b,a)=>p===1&&b===controls['pdf-compare-before']&&a===controls['pdf-compare-after']&&changed,activeGlossary:()=>j.glossary,matchMedia:()=>({matches:false}),prepareOrdinaryAdaptivePreviewCover:()=>null,claimChangedPreviewRepair:()=>false,__LITE__:false,hasSourceReviewedRaster:()=>false,currentNativeCompletionNoteFor:()=>''};
 const call=new Function(...Object.keys(bind),app.slice(start,end)+'return refreshPdfPreviewProgress;')(...Object.values(bind));
 call(j);assert.equal(calls,0);changed=true;save=true;call(j);assert.equal(calls,0);save=false;
 controls['pdf-compare-stage'].dataset.updating='true';call(j);assert.equal(calls,0);delete controls['pdf-compare-stage'].dataset.updating;
 call(j);assert.equal(calls,1);changed=false;call(j);assert.equal(calls,1);
});

test('actual mounted cooperative source coverage does not repeat the expensive combined physical lease; placement and publication still do',async(t)=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const inspect=app.slice(app.indexOf('function inspectCurrentNativePageCompletion('),app.indexOf('function nativePlacementQueue('));
 const publish=app.slice(app.indexOf('function publishCurrentNativePageCompletion('),app.indexOf('function currentNativeCompletionNote('));
 const {bindCommittedRenderFrame,committedRenderFrameGeneration,committedRenderFramePairCurrent,committedRenderFramePairBound}=await import('../src/current-render-generation.mjs');
 const {pageCoverage,pageCoverageYielding}=await import('../src/upload-coverage.mjs'),{observeCurrentNativePage,observeCurrentNativePageYielding}=await import('../src/current-page-completion.mjs');
 async function run({old=false,drift=null}={}){
  const units=Array.from({length:6},(_,i)=>({text:'Clean the panel '+i,orig:'Clean the panel '+i,boxes:[{text:'Clean the panel '+i,orig:'Clean the panel '+i,x:2,y:10+i,w:20,h:8}]})),doc={fileDigest:'a'.repeat(64),sections:[{p:1,units,view:{width:100,height:100,rotation:0,transform:[1,0,0,-1,0,100],viewBox:[0,0,100,100]}}],renderComparison(){}},entry={lines:units.map(u=>u.text),result:units.map((_,i)=>'清潔面板 '+i),unresolved:units.map(()=>false)},job={doc,sections:[entry],glossary:'terms'};
  const before={width:100,height:100,isConnected:true},after={...before},stage={dataset:{ready:'true',page:'1'}},count={dataset:{}},select={value:'1'},notes=new WeakMap();
  let physical=0,valid=true,revision='current',sourceCalls=0,placementCalls=0;
  const generation=Object.freeze({current:()=>{physical++;return valid;}});bindCommittedRenderFrame(before,generation);bindCommittedRenderFrame(after,generation);physical=0;
  const phaseCounts={},bindings={currentMountedPreparedNativePreviewFile,__LITE__:false,currentNativeCompletionNotes:notes,$:id=>({'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare-page':select,count}[id]),current:job,compareJob:job,compareTicket:2,nativeSelectionEpoch:1,activeGlossary:()=>job.glossary,coverageRevision:()=>[revision],committedRenderFrameGeneration,committedRenderFramePairCurrent,committedRenderFramePairBound,
   documentMaintenanceFor:()=>false,pageCoverage,pageCoverageYielding:async(...args)=>{sourceCalls++;return pageCoverageYielding(...args)},observeCurrentNativePage,observeCurrentNativePageYielding,readTranslationAssociationPageEvidence:()=>null,nativeParagraphObservation:()=>[],readOrdinaryPagePlacementObservation:()=>{placementCalls++;return null;},readAdaptiveGroupPlacementObservation:()=>null};
  // The actual previous source evaluated frameCurrent() as part of every
  // source checkpoint. Only its old fence is restored for measured RED.
  const prior=publish.replace('const frame=checkpoint?frameBound():frameCurrent();','const frame=frameCurrent();').replace('(checkpoint?frameBound():frameCurrent())','frameCurrent()');
  const fn=new Function(...Object.keys(bindings),inspect+(old?prior:publish)+'return publishCurrentNativePageCompletion;')(...Object.values(bindings));
  let ticks=0;const checkpoint=force=>Promise.resolve().then(()=>{if(!force&&++ticks===2){if(drift==='geometry')units[0].boxes[0].x++;if(drift==='revision')revision='changed';if(drift==='binding')bindCommittedRenderFrame(after,Object.freeze({current:()=>true}));if(drift==='pixels')valid=false;if(drift==='dimensions'){before.width++;after.width++;}}return true;});
  const result=await fn(job,1,{preview:true,checkpoint,auditPhase:phase=>phaseCounts[phase]=physical});
  return{result,physical,phaseCounts,sourceCalls,placementCalls,published:!!notes.get(job),ticks};
 }
 const old=await run({old:true}),fresh=await run();
 assert.ok(old.result&&fresh.result);assert.deepEqual(fresh.result,old.result);
 assert.equal(fresh.ticks,6);assert.equal(fresh.sourceCalls,1);assert.equal(fresh.phaseCounts['coverage-returned']-fresh.phaseCounts['coverage-entered'],0);
 assert.ok(old.phaseCounts['coverage-returned']-old.phaseCounts['coverage-entered']>6);assert.equal(fresh.physical,2);
 t.diagnostic(JSON.stringify({oldCoveragePhysical:old.phaseCounts['coverage-returned']-old.phaseCounts['coverage-entered'],newCoveragePhysical:fresh.phaseCounts['coverage-returned']-fresh.phaseCounts['coverage-entered'],oldWholeAuditPhysical:old.physical,newWholeAuditPhysical:fresh.physical}));
 assert.equal(fresh.placementCalls,1);assert.equal(fresh.published,true);assert.equal(fresh.result.saveVerified,false);
 for(const drift of ['geometry','revision','binding','pixels','dimensions']){const bad=await run({drift});assert.equal(bad.result,null,drift);assert.equal(bad.published,false);assert.equal(bad.placementCalls,0);}
});
