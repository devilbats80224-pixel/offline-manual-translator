import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const scope=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8');
test('actual UI supersedes only the still-current pending initial body when its own full figure is ready, then upgrades one mounted base after actual paint',()=>{
 const start=app.indexOf('function refreshPdfPreviewProgress(j){'),end=app.indexOf('function offerProgressivePreview(j){',start);assert.ok(start>=0&&end>start);
 const j={doc:{},glossary:'terms'},before={},after={},stage={dataset:{ready:'false'}},controls={'pdf-compare-page':{value:'1'},'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare-note':{}},calls=[],pending={job:j,doc:j.doc,page:1,ticket:4,imagesReady:false,superseded:false},latch=new WeakMap();let waiting=true,save=false;
 const b={compareJob:j,current:j,compareTicket:4,pendingInitialNativePreview:pending,attemptedDeferredNativeFrames:new WeakSet(),pendingMountedBodyPaints:latch,$:id=>controls[id],syncPdfPreviewOptions:()=>{},previewPageWaitingForImages:()=>waiting,staleOriginalPdfPreview:()=>false,imageOnlyPreviewCurrent:()=>false,renderComparisonPage:opts=>calls.push(opts),previewPartial:()=>'',pdfPreviewSaveReserved:()=>save,activeGlossary:()=>j.glossary,matchMedia:()=>({matches:false}),prepareOrdinaryAdaptivePreviewCover:()=>null,claimChangedPreviewRepair:()=>false,__LITE__:false,hasSourceReviewedRaster:()=>false,currentNativeCompletionNoteFor:()=>''};
 const run=new Function(...Object.keys(b),app.slice(start,end)+'return refreshPdfPreviewProgress;')(...Object.values(b));
 run(j);assert.deepEqual(calls,[]);waiting=false;save=true;run(j);assert.deepEqual(calls,[]);save=false;run(j);run(j);assert.deepEqual(calls,[{background:true}]);assert.equal(pending.superseded,true);
 stage.dataset={ready:'true',page:'1',imagesReady:'true',nativeProofDeferred:'true'};let painted=false;latch.set(before,{live:()=>!painted});run(j);assert.equal(calls.length,1);painted=true;run(j);run(j);assert.deepEqual(calls,[{background:true},{preserveVisible:true,background:true}]);
 stage.dataset={ready:'false'};pending.job={};pending.superseded=false;run(j);assert.equal(calls.length,2);pending.job=j;pending.ticket=3;run(j);assert.equal(calls.length,2);
});
test('actual layout route flags short-circuit every optional worker on the base request while ordinary/explicit Save proof remains independent',async()=>{
 const start=layout.indexOf('const fitAdmission=[]'),end=layout.indexOf("uiLayoutPhase('ui-layout-admission-end');",start);
 assert.ok(start>=0&&end>start);const lane=layout.slice(start,end);
 const calls=[];const bind={backgroundOrdinaryVisual:false,visualAdmissionCurrent:()=>true,strictAdmissionSections:[{p:1,view:{rotation:0},units:[]}],basePreviewOnly:true,explicitSave:false,direct:true,artworkControl:{signal:{},nativeScopedPreview:true,nativeNormalPreviewReady:()=>{}},nativeReplacementProducer:()=>{},documentBuffer:{byteLength:100},atomicStart:null,legacySingleStart:null,legacyMultiStart:null,fo13Start:null,fo13Page4Start:null,previewPage:1,sections:[{p:1,view:{rotation:0},units:[]}],pdfPreviewSections:s=>s,exactEdition:'a'.repeat(64),activeEdition:'a'.repeat(64),artwork:{stopped:()=>false},fitCurrent:()=>true,observeGeneric:()=>{},hasPublicTrailingUrlPage:()=>false,publicBomStartCurrent:()=>true,klaBoldStartCurrent:()=>true,fo13Current:()=>true,atomicCurrent:()=>true,telStartCurrent:()=>true,normalPreviewContinuation:{request:()=>{calls.push('normal');return {pending:false,review:null};},adopt:()=>{}},this:null,result:null,nativePageReviewFor:()=>null,reviewedReplacement:null,inventoryEdition:'a'.repeat(64),captureNormalNativePreviewScope:()=>{calls.push('normal-capture');return null;},fo17Start:[],publicBomStart:[],uiLayoutPhase:()=>{},allowHost:false,checkedNativeReview:async()=>{calls.push('legacy');return null;},checkedScopedSave:async()=>{calls.push('scoped');return null;},checkedTelCompositeSave:async()=>{calls.push('tel');return null;},checkedDisplaySave:async()=>{calls.push('display');return null;},checkedReviewedSingletonSave:async()=>{calls.push('singleton');return null;},disjointFitHostIntent:async()=>{calls.push('fit');return null;},singletonIntent:null,singletonTrace:null,fo13NativeEdition:'other',publicTrailingUrlRows:()=>[],uiCheckpoint:null,__LITE__:false,imageGeometry:new Map(),hitsRaster:()=>false,verifiedNativeHeading:()=>false,prepareFo17CompactMarkerPlan:()=>null,prepareDualBomMarkerPlan:()=>null,readPublicPrimaryBodyReading:()=>null,readReviewedContextualNative:()=>null,telStart:null};
 delete bind.this;delete bind.fitCurrent;const run=new Function(...Object.keys(bind),'return async function(){'+lane+'return {legacy,scopedPending,telPending,existingPending,singletonPending};}')(...Object.values(bind));const output=await run.call({});assert.deepEqual(output,{legacy:null,scopedPending:null,telPending:null,existingPending:null,singletonPending:null});assert.deepEqual(calls,[]);
 const save={...bind,basePreviewOnly:false,explicitSave:true,direct:false,previewPage:null,singletonIntent:{current:()=>true}};const saveRun=new Function(...Object.keys(save),'return async function(){'+lane+'return {legacy,scopedPending,telPending,existingPending,singletonPending};}')(...Object.values(save));await saveRun.call({});assert.deepEqual(calls,['fit','normal-capture','legacy','scoped','tel','display','singleton']);
 assert.match(layout,/const singletonEnabled=!backgroundOrdinaryVisual&&!basePreviewOnly/u);assert.match(scope,/nativeBodyOnlyPreview:bodyOnly,nativeBasePreviewOnly/u);assert.match(scope,/nativeReviewedCurrent:generation.current,nativeBasePreviewOnly/u);
});

test('figure readiness while a native body upgrade is busy is reconciled at the exact terminal ticket',()=>{
 const lo=app.indexOf('if(activeNativeUiRenderTicket===ticket)activeNativeUiRenderTicket=null;',app.indexOf('async function renderComparisonPage(')),hi=app.indexOf("uiPhase('ui-finished');",lo);assert.ok(lo>=0&&hi>lo);
 const j={doc:{}},stage={dataset:{ready:'true',page:'1',nativeBodyOnly:'true',imagesReady:'false',updating:'true'}},calls=[];
 const run=({ticket=7,compareTicket=7,compareJob=j,waiting=false}={})=>{
  let activeNativeUiRenderTicket=7,pendingInitialNativePreview={ticket:7};const b={ticket,compareTicket,compareJob,current:j,j,p:1,stage,activeNativeUiRenderTicket,pendingInitialNativePreview,normalReviewReady:false,previewPageWaitingForImages:()=>waiting,refreshPdfPreviewProgress:()=>calls.push('ready'),scheduleNativePlacementVerification:()=>{},scheduleOrdinaryVisualCompletion:()=>{}};
  new Function(...Object.keys(b),app.slice(lo,hi))(...Object.values(b));
 };
 run({waiting:true});assert.deepEqual(calls,[]);run({compareTicket:8});assert.deepEqual(calls,[]);run({compareJob:{}});assert.deepEqual(calls,[]);run();assert.deepEqual(calls,['ready']);assert.equal(stage.dataset.updating,undefined);
});

test('ready ordinary exact owners take one composition and skip only the post-paint informational audit after actual current fit',()=>{
 const start=app.indexOf('function isCurrentOrdinarySinglePageCover('),end=app.indexOf('function deferMountedNativeBodyCompletion(',start);assert.ok(start>=0&&end>start);
 let live=true,actual=true;const row={ordinaryDraftOwner:{},ordinal:4,source:'Source',target:'中文'},cover={page:2,rows:[row],current:()=>live};
 const get=new Function('readOrdinaryFastPagePlacementObservation',app.slice(start,end)+'return {isCurrentOrdinarySinglePageCover,currentOrdinaryMountedFit};')(()=>actual?{rows:[{}]}:null);
 const before={},after={},pdf={direct:true,nativeRegion:{page:2,placements:[{rowId:4,source:row.source,translation:row.target,boxes:[[0,0,1,1]]}]},nativeOrdinaryAdaptiveCurrent:()=>live};
 const input={cover,page:2,pdf,before,after,edition:'a'.repeat(64)};
 assert.equal(get.isCurrentOrdinarySinglePageCover(cover,2),true);assert.equal(get.currentOrdinaryMountedFit(input),true);
 assert.equal(get.isCurrentOrdinarySinglePageCover({...cover,rows:[{...row,group:{}}]},2),false);
 assert.equal(get.isCurrentOrdinarySinglePageCover({...cover,rows:[{...row,reviewedCompletePair:true}]},2),false);
 assert.equal(get.isCurrentOrdinarySinglePageCover({...cover,rows:[]},2),false);
 assert.equal(get.isCurrentOrdinarySinglePageCover(cover,1),false);
 actual=false;assert.equal(get.currentOrdinaryMountedFit(input),false);actual=true;
 pdf.nativeRegion.placements[0].translation='不同';assert.equal(get.currentOrdinaryMountedFit(input),false);pdf.nativeRegion.placements[0].translation=row.target;
 live=false;assert.equal(get.currentOrdinaryMountedFit(input),false);
 assert.match(app,/ordinaryReadyCover=.*imagesReady&&!bodyOnly\?prepareOrdinaryAdaptivePreviewCover/u);
 assert.match(app,/const deferNativeProof=!ordinaryReady&&/u);assert.match(app,/if\(!audit\|\|currentMountedPreparedNativePreviewFile\(j\)\)return; \/\/ The mounted issued artifact already has independent source\/physical proof/u);
});


test('new current independently completed selected checkpoint replaces prior mounted snapshot without native reprocessing or stale frame export',async()=>{
 const lo=app.indexOf('function refreshMountedOrdinarySnapshot('),hi=app.indexOf('function refreshPdfPreviewProgress(',lo);assert.ok(lo>=0&&hi>lo);
 const j={doc:{}},stage={dataset:{ready:'true',page:'2',visualDraftSnapshot:'true',updating:'false'}},selection={value:'2'},old={page:2,current:()=>true},next={page:2,current:()=>true},final={page:2,current:()=>true},q={generation:{current:()=>true},frames:new Map([[2,next]]),mountedVisualDraftFrames:new Map([[2,old]])},states=new WeakMap([[j,q]]),tasks=[],buttons=[];
 const mount=(job,page,node,current)=>new Promise(resolve=>tasks.push({page,current,finish:()=>{if(!current())return resolve(false);q.mountedVisualDraftFrames.set(page,q.frames.get(page));node.dataset.updating='false';resolve(true);}}));
 const run=new Function('current','compareJob','ordinaryVisualCompletionStates','$','cancelled','ordinarySaveHandoffPending','ordinarySaveWaitingJob','pdfPreviewSaveReserved','activeNativeUiRenderTicket','mountOrdinaryVisualCompletionFrame','setButtons','let compareTicket=1;'+app.slice(lo,hi)+'return refreshMountedOrdinarySnapshot;')(j,j,states,id=>id==='pdf-compare-stage'?stage:selection,false,false,null,()=>false,null,mount,()=>buttons.push(stage.dataset.updating));
 assert.equal(run(j,q),true);assert.equal(stage.dataset.updating,'true');assert.equal(tasks.length,1);assert.equal(run(j,q),true);assert.equal(tasks.length,1);
 q.frames.set(2,final);assert.equal(run(j,q),true);assert.equal(tasks.length,2);assert.equal(tasks[0].current(),false);tasks[0].finish();tasks[1].finish();await Promise.resolve();assert.equal(q.mountedVisualDraftFrames.get(2),final);assert.equal(stage.dataset.updating,'false');assert.equal(run(j,q),false);
 selection.value='1';q.frames.set(2,next);assert.equal(run(j,q),false);assert.equal(tasks.length,2);assert.match(app,/refreshMountedOrdinarySnapshot\(j,q\);\n if\(fullSopOffline/u);
});
