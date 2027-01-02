import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const section=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+1));
test('complete source-reviewed current UI frame can mount and Save without waiting for unrelated incomplete pages',()=>{
 const text=section('function currentFreshReviewedUIVisualFrame(','function currentOrdinaryCapturedMountInput(');
 assert.ok(text.length>0,'real current painted proof lease is required');
 let live=true;const edition='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',page=2;
 const doc={fileDigest:edition,sections:[{p:1},{p:2},{p:3},{p:4}]},body={},image={},j={doc,sections:[{},body],imageSections:[{},image],publicTechnicalImagePending:new Set([3,4])};
 const frame={sourceSHA:edition,page,sourceOnly:true,saveVerified:false,partial:false,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),current:()=>live};const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,imageReviewHeld:false,bodyTranslationMissing:[],bodyPlacementMissing:[],bodyReadingHeld:[],bodyRequiredReadingCorrections:[],imageUnresolved:[],imageReadingHeld:[],imageRequiredReadingCorrections:[],imagePlacementMissing:[],counts:{bodyUnresolved:0,imageUnresolved:0,bodyPlaced:3,bodySearchCovered:3,holds:0},holds:[]};
 const proof={complete:true,evidence,current:()=>live},sourceProof={complete:true,current:()=>live},uiProof={current:()=>live};
 const q={doc,generation:{current:()=>live},complete:new Set([1,2]),frames:new Map([[page,frame]]),pageEvidence:new Map([[page,evidence]]),currentFreshUIFrameProofs:new Map([[page,{frame,proof,sourceProof,uiProof,rawBody:body,image,section:doc.sections[1]}]])};
 const read=new Function('ordinaryVisualCompletionStates','isCapturedVisualDraftFrame','fullSopOffline','syntheticPublic','__LITE__','hasSourceReviewedRaster',text+'return currentFreshReviewedUIVisualFrame;')(new WeakMap([[j,q]]),f=>f===frame,false,false,false,()=>false);
 assert.equal(read(j,q,page),frame);
 q.complete.delete(page);assert.equal(read(j,q,page),null);q.complete.add(page);
 q.frames.set(page,{...frame});assert.equal(read(j,q,page),null);q.frames.set(page,frame);
 j.imageSections[1]={};assert.equal(read(j,q,page),null);j.imageSections[1]=image;
 j.publicTechnicalImagePending.add(page);assert.equal(read(j,q,page),null);j.publicTechnicalImagePending.delete(page);
 live=false;assert.equal(read(j,q,page),null);live=true;
 assert.match(app,/currentFreshReviewedUIVisualFrame\(j,q,p\)/u);
 assert.match(app,/currentFreshReviewedUIVisualFrame\(j,q,page\)/u);
});

test('selected current mounted private frames permit the existing partial Save only; missing or held selection cannot borrow sibling proof',()=>{
 const fragment=section('function currentIndependentMountedVisualDraft(','async function saveIndependentMountedVisualDraft('),admission=section('function documentSaveAvailable(','// The batch owns its entire lifetime');
 let live=true,selected=2;const doc={renderComparison:true,sections:[{p:1},{p:2},{p:3},{p:4}]},j={doc,sections:[{},{}],imageSections:[{},{}],bundledDraftRevision:'r',reviewedPackCheck:'draft',ordinaryExactFigureReadiness:{blocked:()=>true}};
 const f1={page:1},f2={page:2},q={doc,generation:{current:()=>live},complete:new Set([1,2]),currentFreshUIFrameProofs:new Map([[1,{}],[2,{}]]),mountedVisualDraftFrames:new Map([[1,f1],[2,f2]]),strictPreviewPages:new Map()};
 const $=id=>id==='pdf-compare-stage'?{dataset:{ready:'true',imagesReady:'true',updating:'false',visualDraftSnapshot:'true',page:String(selected)}}:{value:String(selected)};
 const read=new Function('__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','$','compareJob','currentFreshReviewedUIVisualFrame','currentCompleteMixedMountedVisualPlan',fragment+'return currentIndependentMountedVisualDraft;')(false,false,false,new WeakMap([[j,q]]),$,j,(_j,_q,p)=>live?[f1,f2][p-1]:null,()=>null);
 assert.deepEqual(read(j,()=>true),[f1,f2]);
 const enabled=new Function('strictNativePreparationReady','currentIndependentMountedVisualDraft','current','loading','queuedExport','running','activeBatch','readyDocument','syntheticPublic',admission+'return documentSaveAvailable;')(()=>false,read,j,false,null,null,null,()=>false,false);
 assert.equal(enabled(j),true);
 j.ordinaryExactFigureReadiness={blocked:()=>false};j.ordinaryReconstructedReadingPending=new Set([3]);assert.equal(enabled(j),true);
 // Actual UIC4 selected verified UI snapshot remains exact after the
 // unrelated queue becomes completely assessed (7/7 actual).
 q.complete.add(3);q.complete.add(4);
 assert.deepEqual(read(j,()=>true),[f1,f2]);assert.equal(enabled(j),true);
 selected=3;assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);selected=2;
 q.strictPreviewPages.set(2,true);assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);q.strictPreviewPages.clear();
 live=false;assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);
 assert.match(app,/if\(sourceHeld.length&&!independentMounted&&!completeReadOnlyPdf\?\.current\(\)&&!\(mixedCompletePlan\?\.partial&&mixedCompletePlan.current\(\)\)\)/u);
 assert.match(app,/if\(requireMountedPartial\).*throw new StaleRenderGenerationError/u);
});

test('mounted independent partial Save never force-hydrates unrelated lazy native pages; other routes retain existing preparation',()=>{
 const click=app.slice(app.indexOf("$('save').onclick=async()=>"),app.indexOf("const control=$('save'),observe="));
 const start=click.indexOf('if(current?.lazyDraftPrior'),end=click.indexOf('const selected=current,doc=selected.doc,epoch=nativeSelectionEpoch;',start);
 assert.ok(start>=0&&end>start);
 const guard=click.slice(start,end).replace(/\{\s*$/u,'');
 let calls=0,job={doc:{},lazyDraftPrior:{}};
 const check=new Function('current','independentMounted','currentCompleteArchiveFrames','selectedOrdinaryJob','selectedDoc','mixedCompletePlan','completeReadOnlyPdf',guard+' return true; return false;');
 const complete=()=>{calls++;return false;};
 // Actual UIC receipt: all seven terminal before click; selected1/2
 // current, held3/4, installed5/6/7. Lazy all hydration had advanced
 // nativeHydratedPages1→7 and displaced unrelated archive frames.
 const q={nativeHydratedPages:1,complete:[1,2,5,6,7],held:[3,4],pending:[]};
 const hydrateAll=()=>Object.assign(q,{nativeHydratedPages:7,complete:[1,2],held:[3],pending:[4,5,6,7]});
 if(check(job,true,complete,job,job.doc))hydrateAll();
 assert.deepEqual(q,{nativeHydratedPages:1,complete:[1,2,5,6,7],held:[3,4],pending:[]});
 assert.equal(calls,0,'no complete archive probing or lazy source hydration with exact mounted partial lease');
 assert.equal(check(job,false,complete,job,job.doc),true);assert.equal(calls,1,'held/native/SOP route still requires original preparation');
 assert.equal(check(job,false,complete,job,job.doc,{}),false,'exact same complete selected mounted and archived siblings need no hydration');assert.equal(calls,1);
 assert.equal(check(job,false,()=>true,job,job.doc),false,'already complete whole archive needs no preparation');
 assert.match(click,/prepareLazyDraftPage\(selected,Number\(\$\('pdf-compare-page'\)\.value\)\|\|1,\{all:true\}\)/u);
});

test('complete mixed plan owns exact selected live display plus independently verified installed siblings, not a background substitute',()=>{
 const code=section('function currentFreshOrdinaryInspection(','function currentIndependentMountedVisualDraft(');
 const doc={renderComparison(){},sections:[{p:1},{p:2},{p:3}]},body=[{},{},{}],image=[{},{},{}],prior={};
 const j={doc,sections:body,imageSections:image,bundledDraftPrior:prior,reviewedPackCheck:'draft',glossary:'g'};
 const frames=doc.sections.map(({p})=>({page:p,current:()=>true})),evidence={},fresh={frame:frames[1],rawBody:body[1],image:image[1],section:doc.sections[1],proof:{current:()=>true},evidence};
 const q={doc,generation:{current:()=>true},complete:new Set([1,2,3]),strictPreviewPages:new Map(),frames:new Map(frames.map(f=>[f.page,f])),pageEvidence:new Map([[2,evidence]]),currentFreshCompleteInspectionInputs:new Map([[2,fresh]])};
 const nodes={'pdf-compare-stage':{dataset:{page:'2',ready:'true',imagesReady:'true'}},'pdf-compare-page':{value:'2'},'pdf-compare-before':{},'pdf-compare-after':{}};
 let intentCurrent=true,active=true;const archiveEligible=new Set([1,3]);
 const deps=['ordinaryVisualCompletionStates','fullSopOffline','syntheticPublic','__LITE__','$','compareTicket','compareJob','eligibleCurrentInstalledVisualArchive','currentOrdinaryArchiveReader','activeGlossary','currentSettledMountedOrdinaryVisualIntent','coverageRevision'];
 const make=(sop=false)=>new Function(...deps,code+'return currentCompleteMixedMountedVisualPlan;')(new WeakMap([[j,q]]),sop,false,false,k=>nodes[k],1,j,({page})=>archiveEligible.has(page),{proof:f=>frames.includes(f)?{current:()=>true}:null},()=>j.glossary,(_j,p,{current})=>intentCurrent?{current}:null,()=>0);
 const read=make(),plan=read(j,()=>active);
 // Actual Fo13 shape has 5/6 complete with one unrelated held source.
 // Complete selected direct or snapshot evidence must not be denied solely
 // because that sibling cannot participate in a whole-file draft.
 q.complete.delete(3);const partial=read(j,()=>active);assert.ok(partial?.partial&&partial.current());assert.deepEqual(partial.siblings.map(o=>o.page),[1]);
 q.mountedVisualDraftFrames=new Map([[2,frames[1]]]);nodes['pdf-compare-stage'].dataset.visualDraftSnapshot='true';const mountedPartial=read(j,()=>active);assert.ok(mountedPartial?.partial&&mountedPartial.existing&&mountedPartial.current());q.mountedVisualDraftFrames.delete(2);delete nodes['pdf-compare-stage'].dataset.visualDraftSnapshot;
 q.strictPreviewPages.set(2,true);assert.equal(read(j,()=>active),null,'selected strict proof remains held');q.strictPreviewPages.clear();
 q.complete.add(3);

 assert.ok(plan?.current());assert.equal(plan.page,2);assert.deepEqual(plan.siblings.map(o=>o.page),[1,3]);
 q.frames.set(1,{...frames[0]});assert.equal(plan.current(),false);assert.deepEqual(read(j,()=>active),{held:true,reason:'sibling-inspection-held',page:1});q.frames.set(1,frames[0]);
 q.strictPreviewPages.set(3,true);assert.equal(read(j,()=>active),null);q.strictPreviewPages.clear();
 nodes['pdf-compare-stage'].dataset.ready='false';assert.deepEqual(read(j,()=>active),{held:true,reason:'selected-mounted-held',page:2});nodes['pdf-compare-stage'].dataset.ready='true';
 intentCurrent=false;assert.deepEqual(read(j,()=>active),{held:true,reason:'selected-mounted-held',page:2});intentCurrent=true;
 // A second genuinely current completed fresh page can reuse its exact
 // independently inspected background frame only when not previously shown
 // via a differing direct mount. Previously shown direct owns its immutable
 // captured source frame or stays held, never borrows its background.
 archiveEligible.delete(1);
 const siblingEvidence={},siblingFresh={frame:frames[0],rawBody:body[0],image:image[0],section:doc.sections[0],proof:{current:()=>true},evidence:siblingEvidence};
 q.pageEvidence.set(1,siblingEvidence);q.currentFreshCompleteInspectionInputs.set(1,siblingFresh);
 const unseen=read(j,()=>active);assert.ok(unseen?.current());assert.equal(unseen.siblings[0].frame,frames[0]);
 const display={body:body[0],image:image[0],section:doc.sections[0],glossary:j.glossary,repairs:j.repairs,ticket:0};
 q.currentNonSnapshotDisplays=new Map([[1,display]]);assert.equal(unseen.current(),false);assert.deepEqual(read(j,()=>active),{held:true,reason:'sibling-mounted-held',page:1});
 const captured={page:1,current:()=>true},direct={source:display,fresh:siblingFresh,frame:captured,proof:{current:()=>true}};
 q.currentDirectMountedSnapshots=new Map([[1,direct]]);
 const both=read(j,()=>active);assert.ok(both?.current());assert.equal(both.siblings[0].frame,captured);
 q.currentDirectMountedSnapshots.set(1,{...direct});assert.equal(both.current(),false);q.currentDirectMountedSnapshots.set(1,direct);
 j.imageSections[0]={};assert.equal(both.current(),false);assert.deepEqual(read(j,()=>active),{held:true,reason:'sibling-inspection-held',page:1});j.imageSections[0]=display.image;
 q.currentNonSnapshotDisplays.delete(1);q.mountedVisualDraftFrames=new Map([[1,frames[0]]]);assert.equal(read(j,()=>active).siblings[0].frame,frames[0]);
 assert.equal(make(true)(j,()=>active),null);active=false;assert.equal(plan.current(),false);
});

test('complete queue with a stale sibling can independently Save only genuinely mounted selected ordinary current source; full valid and selected-held routes unchanged',()=>{
 const fragment=section('function currentIndependentMountedVisualDraft(','async function saveIndependentMountedVisualDraft(');
 let selected=2,live=true,reading=true,reason='sibling-inspection-held',fullValid=false;
 const doc={renderComparison:true,fileDigest:'a'.repeat(64),sections:[{p:1},{p:2},{p:3}]},j={doc,sections:[{},{},{}],imageSections:[{},{},{}],bundledDraftRevision:'r',reviewedPackCheck:'draft',bundledDraftPrior:{}};
 const frames=doc.sections.map(({p})=>({page:p,current:()=>live})),e=[{},{},{}],q={doc,generation:{current:()=>live},complete:new Set([1,2,3]),strictPreviewPages:new Map(),frames:new Map(frames.map(f=>[f.page,f])),mountedVisualDraftFrames:new Map([[1,frames[0]],[2,frames[1]]]),pageEvidence:new Map(e.map((v,i)=>[i+1,v])),currentFreshCompleteInspectionInputs:new Map([[2,{frame:frames[1],rawBody:j.sections[1],image:j.imageSections[1],evidence:e[1],section:doc.sections[1]}]])};
 const $=id=>id==='pdf-compare-stage'?{dataset:{ready:'true',imagesReady:'true',updating:'false',visualDraftSnapshot:'true',page:String(selected)}}:{value:String(selected)};
 const deps=['__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','$','compareJob','currentFreshReviewedUIVisualFrame','currentCompleteMixedMountedVisualPlan','currentFreshOrdinaryInspection','isCapturedVisualDraftFrame','eligibleCurrentMountedVisualDraftReading'];
 const make=(sop=false)=>new Function(...deps,fragment+'return currentIndependentMountedVisualDraft;')(false,sop,false,new WeakMap([[j,q]]),$,j,()=>null,()=>fullValid?{}:{held:true,reason,page:1},(_q,_j,p,f)=>live&&p===2&&f===q.currentFreshCompleteInspectionInputs.get(2),f=>frames.includes(f),()=>reading);
 const read=make();assert.deepEqual(read(j,()=>live),[frames[1]]);
 reason='selected-mounted-held';assert.deepEqual(read(j,()=>live),[]);reason='sibling-mounted-held';assert.deepEqual(read(j,()=>live),[frames[1]]);
 fullValid=true;assert.deepEqual(read(j,()=>live),[]);fullValid=false;reading=false;assert.deepEqual(read(j,()=>live),[]);reading=true;
 selected=1;assert.deepEqual(read(j,()=>live),[]);selected=2;q.strictPreviewPages.set(2,true);assert.deepEqual(read(j,()=>live),[]);q.strictPreviewPages.clear();
 q.mountedVisualDraftFrames.set(2,{...frames[1]});assert.deepEqual(read(j,()=>live),[]);q.mountedVisualDraftFrames.set(2,frames[1]);live=false;assert.deepEqual(read(j,()=>live),[]);live=true;
 assert.deepEqual(make(true)(j,()=>live),[]);
});

test('selected fresh partial writer preserves omitted original source pages and does not claim a complete/native export',()=>{
 const exp=section('    if(mixedCompletePlan){','    const completedArchive=currentCompleteArchiveFrames');
 assert.match(exp,/plan.partial\?\{nativeBase:\{bytes:originalSource.bytes,sha:originalSource.sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:live\}/u);
 assert.match(exp,/doc.sections.map\(s=>s.p\).filter\(p=>!frames.some\(f=>f.page===p\)\)/u);
 assert.match(exp,/original-source-page-held/u);assert.match(exp,/saveVerified:false/u);
 assert.match(app,/out.retainedOriginalDraftPages.join\('、'\)/u);
});

test('fresh clean-derived selected complete frame retains partial Save despite unrelated held graphic sibling',async()=>{
 const fragment=section('function currentIndependentMountedVisualDraft(','async function saveIndependentMountedVisualDraft(');
 let selected=2,live=true,reading=true;
 const doc={renderComparison:true,fileDigest:'a'.repeat(64),sections:[{p:1},{p:2},{p:3}]},j={doc,sections:[{},{},{}],imageSections:[{publicImageSourceReadings:[{}]},{},{}],reviewedPackCheck:'miss'};
 const frame={page:2,current:()=>live},evidence={},fresh={frame,rawBody:j.sections[1],image:j.imageSections[1],section:doc.sections[1],evidence,inputs:{body:j.sections[1]}};
 const q={doc,generation:{current:()=>live},complete:new Set([2]),strictPreviewPages:new Map(),frames:new Map([[2,frame]]),mountedVisualDraftFrames:new Map([[2,frame]]),pageEvidence:new Map([[2,evidence]]),currentFreshCompleteInspectionInputs:new Map([[2,fresh]])};
 const stage={dataset:{ready:'true',imagesReady:'true',updating:'false',visualDraftSnapshot:'true',page:'2'}},$=id=>id==='pdf-compare-stage'?stage:{value:String(selected)};
 const run=new Function('__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','$','compareJob','currentFreshOrdinaryInspection','isCapturedVisualDraftFrame','eligibleCurrentMountedVisualDraftReading','currentOrdinaryMountedVisualDraftFrames',fragment+'return currentIndependentMountedVisualDraft;')(false,false,false,new WeakMap([[j,q]]),$,j,(_q,_j,p,f)=>live&&p===2&&f===fresh&&j.imageSections[1]===fresh.image,x=>x===frame,()=>reading,()=>[]);
 assert.deepEqual(run(j,()=>live),[frame]);
 // A public logical bundled draft need not have a raw installed frame.
 // It must use the exact same current selected fresh physical receipt.
 j.bundledDraftRevision='current-derived';j.reviewedPackCheck='draft';j.bundledDraftPrior={};assert.deepEqual(run(j,()=>live),[frame]);
 const admission=section('function documentSaveAvailable(','// The batch owns its entire lifetime');
 const enabled=new Function('strictNativePreparationReady','currentIndependentMountedVisualDraft','ordinaryVisualCompletionStates','current','loading','queuedExport','running','activeBatch','readyDocument','syntheticPublic',admission+'return documentSaveAvailable;')(()=>false,run,new WeakMap([[j,q]]),j,false,null,null,null,()=>false,false);assert.equal(enabled(j),true);
 const reservation=section('async function reserveDocumentExport(','function requireDocumentExportIntent('),context={},generation={current:()=>live,context},reserve=()=>new Function('documentSaveAvailable','current','activeBatch','nativeSelectionEpoch','captureDocumentRenderGeneration','requireCurrentRenderGeneration','jobs','cancelled','readyDocument','ordinaryVisualCompletionStates','currentIndependentMountedVisualDraft','syntheticPublic','outputCoverageCurrent','coverageRevision','running','loading','queuedExport',reservation+'return reserveDocumentExport;')(enabled,j,null,1,()=>generation,()=>{},[j],false,()=>false,new WeakMap([[j,q]]),run,false,()=>live,()=>1,false,false,null);
 const bundledIntent=await reserve()();assert.ok(bundledIntent?.current());assert.equal(bundledIntent.context,context);
 j.bundledDraftRevision=null;j.reviewedPackCheck='miss';assert.equal(enabled(j),true);const cleanIntent=await reserve()();assert.ok(cleanIntent?.current());
 reading=false;assert.equal(cleanIntent.current(),false);assert.equal(await reserve()(),null);assert.equal(enabled(j),false);assert.deepEqual(run(j,()=>live),[]);reading=true;
 j.imageSections[1]={};assert.deepEqual(run(j,()=>live),[]);j.imageSections[1]=fresh.image;
 q.strictPreviewPages.set(2,true);assert.deepEqual(run(j,()=>live),[]);q.strictPreviewPages.clear();
 q.mountedVisualDraftFrames.set(2,{...frame});assert.deepEqual(run(j,()=>live),[]);q.mountedVisualDraftFrames.set(2,frame);
 stage.dataset.updating='true';assert.deepEqual(run(j,()=>live),[]);stage.dataset.updating='false';
 selected=1;assert.deepEqual(run(j,()=>live),[]);selected=2;
 live=false;assert.deepEqual(run(j,()=>live),[]);
});
