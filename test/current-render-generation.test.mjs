import {captureCurrentCompleteVisualSave} from '../src/current-complete-visual-save.mjs';
import {documentOutputExtension} from '../src/document-formats.mjs';
import {originalNativeReadingCurrent} from '../src/native-original-readable.mjs';
const currentOriginalOnlyFixture=app=>new Function('originalNativeReadingCurrent',app.slice(app.indexOf('const originalOnlyCurrent='),app.indexOf('const readyDocument=',app.indexOf('const originalOnlyCurrent=')))+'return originalOnlyCurrent;')(originalNativeReadingCurrent);
import {unmountedCurrentVisualDraft,currentArchiveFramesFixture,unmountedMixedCompletePlan} from './unmounted-current-visual-draft-fixture.mjs';
import {clearOrdinaryFigureFailure} from '../src/ordinary-terminal-page-capture.mjs';
import {canMountCompletedArchiveBeforeNativeHydration} from '../src/ordinary-archive-mount-route.mjs';
import {readRetainedReadingCoverage} from '../src/retained-reading-alignment.mjs';
import {compileLayoutUnitPutHook} from './source-extraction-closure.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {bindCommittedRenderFramePair,captureDocumentRenderGeneration,currentDocumentExport,StaleRenderGenerationError} from '../src/current-render-generation.mjs';
import {promotePendingFullNativeUiTask,readCompletedNativePreviewFile,currentMountedPreparedNativePreviewFile,getPdfPreviewOutput,getPdfDirectPreview,captureCurrentBodyOnlyPreview,retainNativeBodyOnlyFrameOnRefusal,noteMountedNativeGraphicFrame} from '../src/pdf-preview-scope.mjs';
import {uploadCoverage} from '../src/upload-coverage.mjs';
import {combineMountedPageRenderGenerations} from '../src/current-render-generation.mjs';
import {graphicDraftBindingObservation,graphicDraftPhysicalObservation} from '../src/graphic-draft-preview.mjs';
import {noteCurrentPreviewAttempt} from '../src/current-page-completion.mjs';
// These inventively scoped worker/DOM fixtures have no separately reviewed
// native owners, placement queue or mounted completion. Normal source and
// generation checks below still execute, with these optional boundaries held.
const noReviewedCover=()=>null;
// Keep the real current native-preparation gate in extracted Save handlers.
const nativePreparationReadyFixture=app=>{const lo=app.indexOf('function strictNativePreparationReady('),hi=app.indexOf('function scheduleStrictNativePreviewPreparation(',lo);assert.ok(lo>=0&&hi>lo);return new Function(app.slice(lo,hi)+'return strictNativePreparationReady;')();};
const currentPreviewHarness=()=>({ordinaryArchiveReadOptions:()=>({blocked:()=>false}),termsFor:()=>[],nativeSplitClipReadings:new WeakMap(),bindCommittedRenderFramePair,promotePendingFullNativeUiTask,currentMountedPreparedNativePreviewFile,ordinaryVisualCompletionStates:new WeakMap(),sharedOrdinaryVisualRun:null,canMountCompletedArchiveBeforeNativeHydration,stopOrdinaryVisualCompletion:async()=>{},mountOrdinaryVisualCompletionFrame:async()=>false,scheduleOrdinaryVisualCompletion:()=>{},noteMountedBodyFigureUpgrade:()=>true,noteMountedNativeGraphicFrame,currentNativeCompletionNotes:new WeakMap(),activeNativeUiRenderTicket:null,pendingInitialNativePreview:null,coverageRevision:readRevision,matchMedia:()=>({matches:false}),prepareOrdinaryAdaptivePreviewCover:noReviewedCover,isCurrentOrdinarySinglePageCover:cover=>{assert.equal(cover,null);return false;},prepareReviewedDamagedExportCover:noReviewedCover,noteCurrentPreviewAttempt,appendAdaptivePreviewTrace:()=>false,combineMountedPageRenderGenerations,graphicDraftBindingObservation,graphicDraftPhysicalObservation,deferMountedNativeBodyCompletion:()=>false,publishCurrentNativePageCompletion:()=>null,currentNativeCompletionNoteFor:()=>'',scheduleNativePlacementVerification:()=>{}});

function unseen(){
 const unit=(text,tr)=>({text,orig:text,tr,boxes:[{text,orig:text,x:25,y:45,w:180,h:12}]});
 const a=unit('Read gauge at 23 nm','讀取 23 nm 量表'),b=unit('Close the access cover','關閉檢修蓋');
 const sections=[{p:1,units:[a]},{p:2,units:[b]}],calls=[];
 const doc={fileDigest:'invented-unseen-edition',sections,renderComparison(){},async export(images,repairs,p,canvases){
   const token=p===null?sections.map(q=>q.units.map(u=>u.tr)).flat().join('|'):sections[p-1].units[0].tr;
   calls.push({p,token,figure:images?.[p-1]?.result?.[0]});
   return {direct:!!canvases,token,figure:images?.[p-1]?.result?.[0],overflow:[],layout:[]};
 }};
 const job={doc,sections:sections.map(q=>({lines:q.units.map(u=>u.orig),result:q.units.map(u=>u.tr)})),
   imageSections:[{lines:['GAUGE'],result:['量表']},{lines:[],result:[]}],repairs:[],glossary:'terms-v1',revision:['terms-v1','corrections-v1']};
 return {job,a,b,calls};
}
const readRevision=j=>j.revision,allocate=()=>[{},{}];
const generation=j=>captureDocumentRenderGeneration(j,readRevision);
const save=(j,g=generation(j))=>currentDocumentExport(j,g,()=>j.doc.export(j.imageSections,j.repairs,null));

test('unseen two-page PDF correction changes same-reference preview and Save; unchanged unrelated page stays cached',async()=>{
 const {job,a,b,calls}=unseen();
 const oldPreview=await getPdfPreviewOutput(job,1),oldDirect=await getPdfDirectPreview(job,1,allocate),
   oldSave=await save(job),page2=await getPdfPreviewOutput(job,2);
 assert.equal(oldPreview.token,a.tr);assert.equal(oldDirect.pdf.token,a.tr);assert.match(oldSave.token,/23 nm/u);
 // In-place correction: legacy cache key lengths and object refs are identical.
 const legacyScope=[job.doc,job.sections[0],job.imageSections[0],job.repairs,job.glossary];
 const legacySaveKey=job.sections.length+':'+job.imageSections.length;
 a.tr='讀取量表的 23 nm 數值';job.sections[0].result[0]=a.tr;
 assert.ok(legacyScope.every((v,i)=>v===[job.doc,job.sections[0],job.imageSections[0],job.repairs,job.glossary][i]));
 assert.equal(legacySaveKey,job.sections.length+':'+job.imageSections.length);
 assert.equal((await getPdfPreviewOutput(job,1)).token,a.tr);
 assert.equal((await getPdfDirectPreview(job,1,allocate)).pdf.token,a.tr);
 assert.match((await save(job)).token,/數值/u);
 assert.equal(await getPdfPreviewOutput(job,2),page2);
 assert.equal(calls.filter(x=>x.p===2).length,1);
 assert.equal(calls.filter(x=>x.p===null).length,2);
 assert.notEqual(oldSave.token,(await save(job)).token);
 assert.equal(calls.filter(x=>x.p===null).length,2,'same exact current generation reuses Save result');
 // Current text is still not an independent semantic/visual acceptance.
 const audit=uploadCoverage(job.doc,job.sections,job.imageSections,{revision:job.revision});
 assert.equal(audit.semanticAccepted,false);assert.equal(audit.visualAccepted,false);
});

test('same ref OCR label, native placement target/geometry and repair mutation invalidate current generation separately',async()=>{
 const {job,a}=unseen();
 const preview=await getPdfPreviewOutput(job,1);let whole=await save(job);
 job.imageSections[0].result[0]='壓力量表';
 assert.equal((await getPdfPreviewOutput(job,1)).figure,'壓力量表');
 assert.notEqual(await save(job),whole);whole=await save(job);
 a.tr='讀取量測值 23 nm'; // reading result untouched; old report snapshot omitted native target
 assert.notEqual(await save(job),whole);
 assert.equal((await getPdfPreviewOutput(job,1)).token,a.tr);
 const g=generation(job);a.boxes[0].x+=2;assert.equal(g.current(),false);
 const q=generation(job);job.repairs.push({page:1,source:'Gauge',translation:'量表',box:[1,2,3,4]});assert.equal(q.current(),false);
 assert.notEqual(preview,await getPdfPreviewOutput(job,1));
});

test('actual pending export and direct preview discard stale target and edit-restore; no duplicate if current',async()=>{
 const {job,a}=unseen();let release;
 const pending=new Promise(r=>{release=r;});
 const g=generation(job);
 const result=currentDocumentExport(job,g,async()=>{await pending;return {token:'old'};});
 await Promise.resolve();
 noteRenderUnitChange(a);a.tr='誤改';noteRenderUnitChange(a);a.tr=job.sections[0].result[0];
 release();await assert.rejects(result,StaleRenderGenerationError);
 assert.equal(g.current(),false);assert.equal(job.compareExport,null);
 const current=await save(job);assert.equal(current.token,a.tr+'|'+job.doc.sections[1].units[0].tr);
 let resolvePaint,started;
 const start=new Promise(r=>{started=r;});const frameWait=new Promise(r=>{resolvePaint=r;});
 job.doc.export=async()=>{started();await frameWait;return {direct:true};};
 const surfaces=[{},{}],painting=getPdfDirectPreview(job,1,()=>surfaces);
 await start;a.tr='讀取校正後數值 23 nm';resolvePaint();
 await assert.rejects(painting,StaleRenderGenerationError);
 assert.deepEqual(surfaces.map(c=>[c.width,c.height]),[[1,1],[1,1]]);
});

test('actual integration checks generation at output/download and tracks existing native put route',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(app,/generation=doc\.renderComparison\?captureDocumentRenderGeneration\(job,coverageRevision\):null/u);
 assert.match(app,/requireDocumentExportIntent\(intent\);\s*observeOutput\('native-output-layout-entered'\);\s*if\(current===j\)showLayoutResult\(j\);\s*requireDocumentExportIntent\(intent\);\s*observeOutput\('native-download-entered'\);\s*save\(/u);
 assert.match(app,/valid=output&&\(output\.generation\?output\.generation\.current\(\):outputCoverageCurrent/u);
 assert.match(app,/requireCurrentRenderGeneration\(generation\);\s*if\(j\.doc\.hasEnglish===false&&!hasReviewedRaster&&!imageOnlyPreviewCurrent\(j,p\)\)throw new StaleRenderGenerationError\(\);\s*if\(frame&&typeof j\.doc\.nativeNormalPreviewRevision==='function'&&!admitNativeNormalPreviewFrame[\s\S]*?uiPhase\('ui-frame-mount-start'\);bindCommittedRenderFramePair\(cs\[0\],cs\[1\],generation\);for\(const \[i,id\] of \['pdf-compare-before','pdf-compare-after'\]/u);
 const instrument=await compileLayoutUnitPutHook(layout);
 const {job,a}=unseen();a.put=function(v){this.tr=v;};
 instrument({section:{units:[a]},klaBoldRevisions:new WeakMap(),fo13Revisions:new WeakMap(),contextualStyleRevisions:new WeakMap()});
 const token=generation(job),old=a.tr;a.put('另一個值');a.put(old);
 assert.equal(token.current(),false);
});

test('actual app Save orchestration invokes current generation rather than stale length-key output',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('function visualDraftPageTiming('),end=app.indexOf('let sopWarmComparison',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('readCompletedNativePreviewFile','compareJob','currentDocumentExport','requireCurrentRenderGeneration','StaleRenderGenerationError','corrections','reviewedRasterNotes','running','halt','reservePdfPreviewForSave','prepareReviewedDamagedExportCover','fullSopOffline','__LITE__','$','syntheticPublic','ordinaryVisualCompletionStates','currentCompleteArchiveFrames','compareTicket','captureCurrentCompleteVisualSave','isCapturedVisualDraftFrame','currentIndependentMountedVisualDraft',app.slice(start,end)+'return exportResult;')
   (readCompletedNativePreviewFile,null,currentDocumentExport,(await import('../src/current-render-generation.mjs')).requireCurrentRenderGeneration,StaleRenderGenerationError,[],async(_j,_p,x)=>x,null,null,(await import('../src/pdf-preview-scope.mjs')).reservePdfPreviewForSave,noReviewedCover,false,false,id=>{assert.equal(id,'pdf-compare-stage');return {dataset:{}};},false,new WeakMap(),currentArchiveFramesFixture(app),1,captureCurrentCompleteVisualSave,()=>false,unmountedCurrentVisualDraft(app));
 const {job,a,calls}=unseen();
 const first=await run(job,generation(job));
 a.tr='量測 23 nm 後記錄';job.sections[0].result[0]=a.tr;
 const next=await run(job,generation(job));
 assert.notEqual(next.token,first.token);assert.match(next.token,/後記錄/u);
 assert.equal(calls.filter(x=>x.p===null).length,2);
 const third=await run(job,generation(job));assert.equal(third,next);
 assert.equal(calls.filter(x=>x.p===null).length,2);
});

test('detached reviewed combined figure cannot certify a changed underlying base or correction; unchanged other page remains cached',async()=>{
 const {captureReviewedFigureInput,retainReviewedFigure}=await import('../src/current-render-generation.mjs');
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const {combineReviewedRasterNotes}=await import('../src/private-reviewed-raster-association.mjs');
 const {job}=unseen(),base=job.imageSections[0];
 const reviewed={lines:['LEVEL'],result:['液位'],labelBoxes:[]};
 let revision='reviewed-v1',combined=combineReviewedRasterNotes(base,reviewed);
 retainReviewedFigure(job,1,combined,captureReviewedFigureInput(job,1,base,()=>revision));
 const old=await getPdfPreviewOutput(job,1),other=await getPdfPreviewOutput(job,2),g=capturePdfPageRenderGeneration(job,1);
 assert.equal(old.figure,'液位');assert.equal(g.current(),true);
 base.result[0]='壓力量表';
 assert.equal(g.current(),false);
 await assert.rejects(async()=>getPdfPreviewOutput(job,1),StaleRenderGenerationError);
 combined=combineReviewedRasterNotes(base,reviewed);
 retainReviewedFigure(job,1,combined,captureReviewedFigureInput(job,1,base,()=>revision));
 assert.notEqual(await getPdfPreviewOutput(job,1),old);
 assert.equal(await getPdfPreviewOutput(job,2),other);
 const live=capturePdfPageRenderGeneration(job,1);revision='reviewed-v2';
 assert.equal(live.current(),false);
 await assert.rejects(async()=>getPdfDirectPreview(job,1,allocate),StaleRenderGenerationError);
});

test('committed frame checks actual earlier generation after encode and warm; rebinding same canvas cannot bless pending output',async()=>{
 const {bindCommittedRenderFrame,committedRenderFrameCurrent,committedRenderFrameGeneration}=await import('../src/current-render-generation.mjs');
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const {job,a}=unseen(),canvas={};
 const g=capturePdfPageRenderGeneration(job,1);bindCommittedRenderFrame(canvas,g);
 const sent=committedRenderFrameGeneration(canvas);
 assert.equal(committedRenderFrameCurrent(canvas,sent),true);
 a.tr='校正量表 23 nm';
 assert.equal(committedRenderFrameCurrent(canvas,sent),false);
 const newer=capturePdfPageRenderGeneration(job,1);bindCommittedRenderFrame(canvas,newer);
 assert.equal(committedRenderFrameCurrent(canvas,sent),false);
 assert.equal(committedRenderFrameCurrent(canvas,newer),true);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/sameFrame=\(\)=>[^\n]+committedRenderFrameCurrent\(canvas,generation\)/u);
 assert.match(app,/canvas\.toBlob\(async blob=>\{\s*if\(!blob\|\|!sameFrame\(\)\)[\s\S]+?await recordWarm\(page,canvas,generation\)[\s\S]+?if\(!sameFrame\(\)\)/u);
 assert.match(app,/encoder-settled'\);\s*if\(!blob\?\.size\|\|ended\|\|!frame\.generation\?\.current\(\)\|\|!focusGeneration\.current\(\)/u);
 assert.match(app,/if\(!blob\?\.size\|\|ended\|\|job!==sourceJob\|\|!scopeGeneration\.current\(\)\|\|!scopeInput\.current\(\)\)/u);
});

test('actual SOP bridge callback cannot send stale encoded or warm-awaited frames',async()=>{
 const {bindCommittedRenderFrame,committedRenderFrameCurrent,committedRenderFrameGeneration}=await import('../src/current-render-generation.mjs');
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf(" const render=()=>{",app.indexOf("let warmAccept,warmNonce,warmAnchor;")),end=app.indexOf(" new MutationObserver(render)",start);
 assert.ok(start>=0&&end>start);
 const create=new Function('$','stage','select','port','compareJob','committedRenderFrameCurrent','committedRenderFrameGeneration','recordWarm','send','renderComparisonPage','contextualNonce','warmRevision',
  "let wanted=1,lastSent=null,compareTicket=1,batchSettled=true;"+app.slice(start,end)+"return render;");
 for(const kind of ['native','image-only'])for(const phase of ['encode','warm','current']){
  const {job,a}=unseen(),sent=[];let imageCurrent=true;
  if(kind==='image-only'){job.doc.hasEnglish=false;job.doc.sections[0].units=[];job.sections=[];job.glossary='';}
  const invalidate=()=>{if(kind==='image-only')imageCurrent=false;else a.tr='已更新';};
  let encode,releaseWarm,startedWarm;
  const warmStarted=new Promise(r=>{startedWarm=r;});
  const canvas={width:2,height:2,toBlob:cb=>{encode=cb;}};
  bindCommittedRenderFrame(canvas,capturePdfPageRenderGeneration(job,1,kind==='image-only'?()=>imageCurrent:undefined));
  const nodes={'pdf-compare-after':canvas,'pdf-compare-note':{textContent:'ready'}};
  const render=create(k=>nodes[k],{dataset:{ready:'true',page:'1',imagesReady:'true'}},{value:'1'},true,job,committedRenderFrameCurrent,committedRenderFrameGeneration,async()=>{startedWarm();await new Promise(r=>{releaseWarm=r;});return false;},(...a)=>sent.push(a),()=>{},null,'test');
  render();assert.equal(typeof encode,'function');
  if(phase==='encode')invalidate();
  const pending=encode({size:1});
  if(phase!=='encode'){
   await warmStarted;
   if(phase==='warm')invalidate();
   releaseWarm();
  }
  await pending;
  assert.equal(sent.length,phase==='current'?1:0,kind+':'+phase);
 }
});

test('derived reviewed target or nested geometry drift cannot be recertified, even on same object with unchanged input',async()=>{
 const {captureReviewedFigureInput,retainReviewedFigure,currentReviewedFigure}=await import('../src/current-render-generation.mjs');
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const {combineReviewedRasterNotes}=await import('../src/private-reviewed-raster-association.mjs');
 const {job}=unseen(),base=job.imageSections[0],review={lines:['LEVEL'],result:['液位'],labelBoxes:[{i:0,box:[1,2,3,4]}]};
 const input=()=>captureReviewedFigureInput(job,1,base,()=>1),derived=combineReviewedRasterNotes(base,review);
 retainReviewedFigure(job,1,derived,input());assert.equal(currentReviewedFigure(job,1),derived);
 const previous=capturePdfPageRenderGeneration(job,1);derived.result[0]='未核准文字';
 assert.equal(previous.current(),false);
 assert.throws(()=>currentReviewedFigure(job,1),StaleRenderGenerationError);
 assert.throws(()=>retainReviewedFigure(job,1,derived,input()),StaleRenderGenerationError);
 derived.result[0]='液位';assert.throws(()=>retainReviewedFigure(job,1,derived,input()),StaleRenderGenerationError);
 const fresh=combineReviewedRasterNotes(base,review);retainReviewedFigure(job,1,fresh,input());
 fresh.labelBoxes[0].box=[1,2,3,4]; // equal values; replacement ref is still not the verified graph
 assert.throws(()=>currentReviewedFigure(job,1),StaleRenderGenerationError);
});

test('actual reviewedRasterNotes cache verifies prepared and combined graph; corrupt note requires new source verification',async()=>{
 const {captureDerivedFigure}=await import('../src/current-render-generation.mjs');
 const {nativeSourceGraph}=await import('../src/source-graphic-inventory.mjs');
 const {combineReviewedRasterNotes}=await import('../src/private-reviewed-raster-association.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function reviewedRasterNotes('),end=app.indexOf('async function exportResult(',start);
 const {job}=unseen();job.doc.prepareReviewedRotatedRasterSlot=()=>{};
 const corrections=[{association:{role:'rotated-raster',edition:job.doc.fileDigest,page:1}}];
 let verifications=0,prepared;
 const resolver=async()=>{verifications++;return prepared={lines:['LEVEL'],result:['液位'],labelBoxes:[{i:0,box:[1,2,3,4]}]};};
 const notes=new Function('corrections','serializeCorrections','nativeSourceGraph','resolveReviewedRasterPage','captureDerivedFigure','StaleRenderGenerationError','combineReviewedRasterNotes',app.slice(start,end)+'return reviewedRasterNotes;')(corrections,JSON.stringify,nativeSourceGraph,resolver,captureDerivedFigure,StaleRenderGenerationError,combineReviewedRasterNotes);
 const original=await notes(job,1);assert.equal(verifications,1);assert.equal(await notes(job,1),original);
 original.result[0]='不曾核准';
 await assert.rejects(notes(job,1),StaleRenderGenerationError);assert.equal(verifications,1);
 const restored=await notes(job,1);assert.equal(verifications,2);assert.equal(restored.result[0],'液位');
 prepared.result[0]='另一個不曾核准文字';
 await assert.rejects(notes(job,1),StaleRenderGenerationError);
 assert.equal((await notes(job,1)).result[0],'液位');assert.equal(verifications,3);
});

test('image-only committed frame and cache latch exact OCR-current predicate after encode or glossary drift',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/imageCurrent=j\.doc\.hasEnglish===false&&!hasReviewedRaster\?imageOnlyPreviewCurrent:undefined/u);
 assert.match(app,/capturePdfPageRenderGeneration\(j,p,imageCurrent,\{bodyOnly,figureRevision:\(\)=>coverageRevision\(j\)\}\)/u);
 assert.match(app,/getPdfDirectPreview\(j,p,allocate,\{nativeScopedPreview:!__LITE__,nativeOrdinaryVisualDraftOverlay:!fullSopOffline&&!__LITE__,\.\.\.retainedOrdinaryInputs,imageCurrent,background,[^\n]*?bodyOnly,priorBodyPreview,figureRevision:\(\)=>coverageRevision\(j\),uiCurrent,uiPhase/u);
 assert.match(app,/getPdfPreviewOutput\(j,p,imageCurrent,\{background,bodyOnly,figureRevision:\(\)=>coverageRevision\(j\),uiCurrent,uiPhase,nativeBasePreviewOnly:deferNativeProof\}\)/u);
 const {bindCommittedRenderFrame,committedRenderFrameCurrent}=await import('../src/current-render-generation.mjs');
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const image={lines:['FOCUS'],result:['對焦']};let calls=0,live=true;
 const job={doc:{hasEnglish:false,sections:[{p:1,units:[]}],async export(_images,_repairs,_page,canvases){calls++;return {direct:!!canvases};}},sections:[],imageSections:[image],repairs:[],glossary:''};
 const exact=(j,p)=>live&&j===job&&p===1;
 const generation=capturePdfPageRenderGeneration(job,1,exact),canvas={};
 bindCommittedRenderFrame(canvas,generation);
 await getPdfPreviewOutput(job,1,exact);
 const direct=await getPdfDirectPreview(job,1,allocate,{imageCurrent:exact});
 assert.equal(calls,2);assert.equal(committedRenderFrameCurrent(canvas,generation),true);
 live=false; // active glossary or pending source changed without replacing arrays
 assert.equal(committedRenderFrameCurrent(canvas,generation),false);
 assert.equal(direct.generation.current(),false);
 await assert.rejects(async()=>getPdfPreviewOutput(job,1,exact),StaleRenderGenerationError);
 await assert.rejects(async()=>getPdfDirectPreview(job,1,allocate,{imageCurrent:exact}),StaleRenderGenerationError);
 live=true;
 assert.equal(committedRenderFrameCurrent(canvas,generation),false);
 const fresh=await getPdfDirectPreview(job,1,allocate,{imageCurrent:exact});
 assert.notEqual(fresh,direct);assert.equal(calls,3);
});

test('reviewed singleton source-only reading generation invalidates actual preview and Save cache without changing native targets',async()=>{
 const {job,calls}=unseen(),states=[0,0];
 job.doc.captureNativeSingletonRenderState=pages=>{
  const values=pages.map(p=>states[p-1]);let valid=true;
  return ()=>valid=valid&&pages.every((p,i)=>states[p-1]===values[i]);
 };
 const prior=await getPdfPreviewOutput(job,1),other=await getPdfPreviewOutput(job,2),oldSave=await save(job);
 const oldDirect=await getPdfDirectPreview(job,1,allocate);
 const oldGeneration=generation(job);states[0]++;assert.equal(oldGeneration.current(),false);
 states[0]--;assert.equal(oldGeneration.current(),false);states[0]++;
 assert.notEqual(await getPdfPreviewOutput(job,1),prior);assert.notEqual(await getPdfDirectPreview(job,1,allocate),oldDirect);
 assert.notEqual(await save(job),oldSave);assert.equal(await getPdfPreviewOutput(job,2),other);
 assert.equal(calls.filter(x=>x.p===2).length,1);
});

test('actual ready Save queues once across batch learning/history and acquires loading before releasing the batch; stale intent never exports',async()=>{
 const {requireCurrentRenderGeneration}=await import('../src/current-render-generation.mjs');
 const {chooseBatchImagePrefetchOwner}=await import('../src/image-prefetch.mjs');
 const {captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const extract=(a,b)=>{const start=app.indexOf(a),end=app.indexOf(b,start);assert.ok(start>=0&&end>start);return app.slice(start,end);};
 const reservation=extract('function documentSaveAvailable(','function setButtons()'),batch=extract('async function runBatch(',"$('file').addEventListener");
 const button=app.split('\n').find(x=>x.includes("$('save').disabled=")).split(';')[0];
 for(const scenario of ['stable','duplicate','selection','epoch-aba','doc','source','target','revision','cancel','not-ready','batch-failed','batch-throw','strict-native-pending']){
  const {job,a}=unseen(),events=new Map(),learning=Promise.withResolvers(),entered=Promise.withResolvers(),calls=[];let ready=true;
  const $=id=>{if(!events.has(id))events.set(id,{dataset:{},checked:false});return events.get(id);};
  const env={strictNativePreparationReady:nativePreparationReadyFixture(app),clearOrdinaryFigureFailure,chooseBatchImagePrefetchOwner,flushCommittedContextualPages:async()=>{},memoryBootstrap:Promise.resolve(),loading:false,running:null,activeBatch:null,queuedExport:null,current:job,jobs:[job],nativeSelectionEpoch:7,cancelled:false,pendingImagePrefetch:null,__LITE__:false,$,syntheticPublic:false,syntheticFixtureCurrent:()=>true,
   captureDocumentRenderGeneration,requireCurrentRenderGeneration,captureOutputCoverageContext,outputCoverageCurrent,coverageRevision:readRevision,
   readyDocument:j=>j===job&&ready,finished:()=>true,awaitingImages:()=>false,activeGlossary:j=>j.glossary,refreshDocumentCatalog:()=>{},publicCatalog:{startFor(){}},startPublicFor:q=>assert.equal(q,job),createImageRecognitionCounter:()=>({snapshot:()=>({})}),startImagePipelineTiming:()=>{},readTranslationAssociationEvidence:()=>[],setButtons:()=>{},redraw:()=>{},offerProgressivePreview:()=>{},
   translateJobs:async()=>{calls.push('body');},learnFinishedJob:async()=>{calls.push('learning');entered.resolve();await learning.promise;if(scenario==='batch-throw')throw Error('synthetic batch failure');},translateImages:async()=>{assert.fail('no images pending');},saveHistory:async()=>{calls.push('history');return true;},saveRepeat:async()=>{},saveOnlineDraftProposals:async q=>assert.equal(q,job),captureAssociationBatchTerminalCurrent:()=>()=>true,updateAssociationBatchTerminal:()=>{},retrySettledEvidence:async()=>{calls.push('retry');}};
  const x=new Function(...Object.keys(env),reservation+batch+`
   return {runBatch,reserveDocumentExport,disabled:()=>{${button};return $('save').disabled;},state:()=>({active:!!activeBatch,queued:!!queuedExport,loading}),
   select:(j)=>{current=j;nativeSelectionEpoch++;},cancel:()=>{cancelled=true;}};`)(...Object.values(env));
  const work=x.runBatch([job]);await entered.promise;
  if(scenario==='strict-native-pending'){job.doc.nativePreviewPreparationPages=()=>[1];job.doc.nativePreviewPreparationReady=()=>false;assert.equal(x.disabled(),true);assert.equal(await x.reserveDocumentExport(),null);learning.resolve();await work;assert.deepEqual(x.state(),{active:false,queued:false,loading:false});continue;}
  assert.equal(x.disabled(),false,scenario);const intent=x.reserveDocumentExport();assert.deepEqual(x.state(),{active:true,queued:true,loading:false});assert.equal(x.disabled(),true);
  await x.runBatch([job]);assert.deepEqual(calls,['body','learning']);
  if(scenario==='duplicate')assert.equal(await x.reserveDocumentExport(),null);
  if(scenario==='selection')x.select(null);
  if(scenario==='epoch-aba'){x.select(null);x.select(job);}
  if(scenario==='doc')job.doc={...job.doc};
  if(scenario==='source')a.orig='Changed original source';
  if(scenario==='target')job.sections[0].result[0]='變更譯文';
  if(scenario==='revision')job.revision=['changed'];
  if(scenario==='cancel')x.cancel();
  if(scenario==='not-ready')ready=false;
  if(scenario==='batch-failed')$('status').dataset.bad='true';
  learning.resolve();if(scenario==='batch-throw')await assert.rejects(work,/synthetic batch failure/);else await work;
  const result=await intent,accepted=['stable','duplicate'].includes(scenario);
  assert.equal(result?.job??null,accepted?job:null,scenario);if(accepted)assert.equal(result.current(),true);assert.deepEqual(x.state(),{active:false,queued:false,loading:accepted},scenario);
  if(accepted){assert.deepEqual(calls,['body','learning','history']);await x.runBatch([job]);assert.deepEqual(calls,['body','learning','history'],'loading reservation excludes the next batch');}
  else assert.equal(calls.filter(x=>x==='retry').length,1,'revoked queue releases late retry');
 }
});

test('actual asynchronously queued Save click retains the reserved source generation through handoff and actual download',async()=>{
 const {requireCurrentRenderGeneration}=await import('../src/current-render-generation.mjs');
 const {captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const extract=(a,b)=>{const start=app.indexOf(a),end=app.indexOf(b,start);assert.ok(start>=0&&end>start);return app.slice(start,end);};
 const reserve=extract('function documentSaveAvailable(','function setButtons()'),handler=extract("$('save').onclick=async()=>{","$('reading').onclick");
 for(const scenario of ['direct','direct-running','queued','handoff-microtask','download-await','future-selection']){
  const {job,a}=unseen();job.file={name:'synthetic.pdf'};const events=new Map(),batchDone=Promise.withResolvers(),exportDone=Promise.withResolvers(),exportEntered=Promise.withResolvers(),calls=[];let auditDrains=0;
  const $=id=>{if(!events.has(id))events.set(id,{dataset:{},textContent:''});return events.get(id);};
  const activeBatch=scenario.startsWith('direct')?null:{completed:false,success:false,done:batchDone.promise};
  const env={captureCurrentCompleteVisualSave,compareTicket:1,isCapturedVisualDraftFrame:()=>false,readCompletedNativePreviewFile,compareJob:null,strictNativePreparationReady:nativePreparationReadyFixture(app),documentOutputExtension,originalOnlyCurrent:currentOriginalOnlyFixture(app),currentCompleteArchiveFrames:currentArchiveFramesFixture(app),currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),currentCompleteMixedMountedVisualPlan:unmountedMixedCompletePlan(app),current:job,jobs:[job],nativeSelectionEpoch:7,cancelled:false,loading:false,running:scenario==='direct-running'?job:null,activeBatch,queuedExport:null,ordinarySaveHandoffPending:false,ordinarySaveWaitingJob:null,waitForSelectedOrdinarySavePages:async()=>true,currentOrdinarySourceHeldForSave:()=>[],scheduleOrdinaryVisualCompletion:()=>{},scheduleUnselectedPartialArchives:()=>{},drainMountedCompletionAudit:()=>{auditDrains++;},syntheticPublic:false,fullSopOffline:false,syntheticFixtureCurrent:()=>true,$,
   readyDocument:()=>true,captureDocumentRenderGeneration,requireCurrentRenderGeneration,StaleRenderGenerationError,captureOutputCoverageContext,outputCoverageCurrent,coverageRevision:readRevision,
   setButtons:()=>{},redraw:()=>{},retrySettledEvidence:async()=>{calls.push('retry');},status:()=>{},
   exportResult:async(j,g)=>{assert.equal(j,job);assert.equal(g.current(),true);calls.push('export');exportEntered.resolve();if(scenario==='download-await'||scenario==='future-selection')await exportDone.promise;return {overflow:[],layout:[],blob:new Blob(['synthetic'])};},
   uploadOutputReceipts:new WeakMap(),imageReviewNotice:()=>'',imageReviewReport:()=>({}),readRetainedReadingCoverage,untranslatedParagraphs:()=>[],uploadCoverage:()=>({body:0,counts:{},graphicSourceUnknown:0}),documentMaintenanceFor:()=>false,draftSuffix:()=>'',showLayoutResult:()=>{},save:()=>calls.push('download'),translatedName:()=>'',saveHistory:async()=>{calls.push('history');}};
  const x=new Function(...Object.keys(env),reserve+handler+`return {click:$('save').onclick,available:()=>documentSaveAvailable(current),state:()=>({active:!!activeBatch,queued:!!queuedExport,loading}),select:()=>{nativeSelectionEpoch++;}};`)(...Object.values(env));
  assert.equal(x.available(),scenario!=='direct-running');const work=x.click();
  if(activeBatch){await new Promise(r=>setImmediate(r));assert.deepEqual(x.state(),{active:true,queued:true,loading:false});activeBatch.completed=true;activeBatch.success=true;batchDone.resolve();if(scenario==='handoff-microtask')queueMicrotask(()=>{a.tr='更新';job.sections[0].result[0]='更新';});}
  if(scenario==='download-await'||scenario==='future-selection'){await exportEntered.promise;if(scenario==='future-selection')x.select();else{a.tr='更新';job.sections[0].result[0]='更新';}exportDone.resolve();}
  await work;assert.deepEqual(x.state(),{active:false,queued:false,loading:false},scenario);
  const expected=scenario==='direct-running'?[]:scenario==='handoff-microtask'?['retry']:scenario==='download-await'||scenario==='future-selection'?['export','retry']:['export','download','history','retry'];
  assert.deepEqual(calls,expected,scenario);assert.equal(auditDrains,1,'release of actual Save handoff drains deferred read-only audit');
  const stage=$('save').dataset.exportStage;
  assert.equal(stage,scenario==='direct-running'?'intent-unavailable':scenario==='handoff-microtask'?'intent-acquired':scenario==='download-await'||scenario==='future-selection'?'native-export-result-ready':'download-issued',scenario);
  if(['handoff-microtask','download-await','future-selection'].includes(scenario))assert.equal($('save').dataset.exportFailure,'stale');
 }
});

test('actual progressive preview and explicit Save cannot compete for the same genuine private worker slot',async()=>{
 const {createNativePdfWorkerClient,isNativeWorkerReceipt}=await import('../src/pdf-native-worker-boundary.mjs'),{createHash}=await import('node:crypto');
 const H=b=>createHash('sha256').update(b).digest('hex'),pdf=s=>new TextEncoder().encode('%PDF-1.7\n'+s),version='a'.repeat(64);
 const source=pdf('invented source'),clean=pdf('invented clean'),visible=pdf('invented visible'),bytes=pdf('invented final'),sourceSha=H(source),scope=[2,2,30,12],row={ordinal:2,sourceSHA:H('s'),targetSHA:H('t'),styleSHA:H('style'),rawSHA:H('raw'),scopes:[scope]};
 const input={source,sourceSha,scopedPage:{pageNumber:1,view:[0,0,80,40],displayRotation:0,nativeSingleton:{edition:sourceSha,revision:1,cleanSHA:H(clean),rows:[row]}}},binding={sourceSha,cleanSha:H(clean),visibleSHA:H(visible),finalSha:H(bytes),pageNumber:1,scopes:[scope],used:[true],proofs:[1,1.8,2.7,4,5].map(scale=>({mode:'outline',scale,removed:[8],added:[8],omitted:[20],written:[20],unused:0,exteriorChanged:0,protectedChanged:0})),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default',ordinal:2,targetSHA:row.targetSHA};
 const replies=[],starts=[];let channel;const client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(r){starts.push(r);const port=channel.port1;replies.push(()=>port.onmessage?.({data:{kind:'singleton-scoped-reviewed',version,nonce:r.nonce,sourceSha,pageNumber:1,bytes,clean,visible,binding}}));}})});
 const {job}=unseen(),calls=[];job.doc.export=async(_im,_rep,p,cs)=>{calls.push(p===null?'save':'preview');const receipt=await client(input);return {direct:!!cs,receipt};};
 const {requireCurrentRenderGeneration}=await import('../src/current-render-generation.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function visualDraftPageTiming('),end=app.indexOf('let sopWarmComparison',start);assert.ok(start>=0&&end>start);
 const {reservePdfPreviewForSave}=await import('../src/pdf-preview-scope.mjs');
 const run=new Function('readCompletedNativePreviewFile','compareJob','currentDocumentExport','requireCurrentRenderGeneration','StaleRenderGenerationError','corrections','reviewedRasterNotes','running','halt','reservePdfPreviewForSave','prepareReviewedDamagedExportCover','fullSopOffline','__LITE__','$','syntheticPublic','ordinaryVisualCompletionStates','currentCompleteArchiveFrames','compareTicket','captureCurrentCompleteVisualSave','isCapturedVisualDraftFrame','currentIndependentMountedVisualDraft',app.slice(start,end)+'return exportResult;' )(readCompletedNativePreviewFile,null,currentDocumentExport,requireCurrentRenderGeneration,StaleRenderGenerationError,[],async(_j,_p,v)=>v,null,null,reservePdfPreviewForSave,noReviewedCover,false,false,id=>{assert.equal(id,'pdf-compare-stage');return {dataset:{}};},false,new WeakMap(),currentArchiveFramesFixture(app),1,captureCurrentCompleteVisualSave,()=>false,unmountedCurrentVisualDraft(app));
 const first=getPdfDirectPreview(job,1,allocate);await new Promise(r=>setImmediate(r));assert.equal(starts.length,1);
 let settled=false;const savePromise=run(job,generation(job),()=>true).finally(()=>{settled=true;});savePromise.catch(()=>{});
 try{await new Promise(r=>setImmediate(r));assert.equal(settled,false,'explicit Save must wait for the active, current preview rather than receiving worker-busy');assert.deepEqual(calls,['preview']);replies[0]();assert.ok(isNativeWorkerReceipt((await first).pdf.receipt));await new Promise(r=>setImmediate(r));assert.deepEqual(calls,['preview','save']);assert.equal(starts.length,2);replies[1]();assert.ok(isNativeWorkerReceipt((await savePromise).receipt));}
 finally{for(const reply of replies)reply();await first.catch(()=>{});await savePromise.catch(()=>{});}
});


test('Save reservation gates new direct and fallback Preview, rejects duplicates and releases only its own current reservation',async()=>{
 const {reservePdfPreviewForSave,pdfPreviewSaveReserved}=await import('../src/pdf-preview-scope.mjs'),{job}=unseen();let finish;const waiting=new Promise(r=>{finish=r;});const calls=[];job.doc.export=async(_im,_rep,p,cs)=>{calls.push(p);if(p===1)await waiting;return {direct:!!cs};};
 const preview=getPdfDirectPreview(job,1,allocate);await new Promise(r=>setImmediate(r));assert.deepEqual(calls,[1]);
 const reservation=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(reservation);assert.ok(pdfPreviewSaveReserved());assert.equal(reservePdfPreviewForSave(job,generation(job),()=>true),null);
 try{const ready=reservation.ready();const queued=getPdfDirectPreview(job,2,allocate);await assert.rejects(getPdfPreviewOutput(job,2),StaleRenderGenerationError);finish();assert.equal((await preview).pdf.direct,true);assert.equal(await queued,null);assert.equal(await ready,true);assert.deepEqual(calls,[1]);assert.equal(await reservation.ready(),false);}
 finally{reservation.release();}
 assert.equal(pdfPreviewSaveReserved(),false);assert.equal((await getPdfDirectPreview(job,2,allocate)).pdf.direct,true);assert.deepEqual(calls,[1,2]);
});

test('Save reservation rejects foreign custody and never promotes a changed Save source/selection/cancelled wait',async()=>{
 const {reservePdfPreviewForSave,pdfPreviewSaveReserved}=await import('../src/pdf-preview-scope.mjs');
 for(const mode of ['foreign','source','selection','cancel','stale-preview']){
  const {job,a}=unseen(),other=unseen().job;let finish;const pending=new Promise(r=>{finish=r;});let selected=true;const abort=new AbortController();job.doc.export=async(_im,_rep,_p,cs)=>{await pending;return {direct:!!cs};};
  const prior=getPdfDirectPreview(job,1,allocate);prior.catch(()=>{});await new Promise(r=>setImmediate(r));
  if(mode==='foreign'){assert.equal(reservePdfPreviewForSave(other,generation(other),()=>true),null);finish();await prior;continue;}
  if(mode==='stale-preview'){a.tr='已改';job.sections[0].result[0]=a.tr;job.revision=['changed'];const r=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(r);const ready=r.ready();try{finish();await assert.rejects(prior,StaleRenderGenerationError);assert.equal(await ready,true);}finally{r.release();}continue;}
  const reserve=reservePdfPreviewForSave(job,generation(job),()=>selected,abort.signal);assert.ok(reserve);const ready=reserve.ready();
  try{if(mode==='source'){a.tr='已改';job.sections[0].result[0]=a.tr;job.revision=['changed'];}if(mode==='selection')selected=false;if(mode==='cancel')abort.abort();finish();assert.equal(await ready,false);assert.equal(reserve.heldStage(),'preview-drain-current-held');await prior.catch(()=>{});assert.equal(await reserve.ready(),false);}finally{reserve.release();}
  assert.equal(pdfPreviewSaveReserved(),false);
 }
});


test('a genuinely current pending Preview is not a wall-clock Save refusal; actual release or source cancellation settles',async t=>{
 const {reservePdfPreviewForSave,pdfPreviewSaveReserved,waitCurrentPreviewResource}=await import('../src/pdf-preview-scope.mjs'),{job}=unseen();let finish;const pending=new Promise(r=>{finish=r;});job.doc.export=async(_im,_rep,_p,cs)=>{await pending;return {direct:!!cs};};
 const prior=getPdfDirectPreview(job,1,allocate);await new Promise(r=>setImmediate(r));const reservation=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(reservation);
 let settled=false;const ready=reservation.ready().finally(()=>{settled=true;});
 try{await Promise.resolve();assert.equal(settled,false);assert.equal(pdfPreviewSaveReserved(),true);finish();await prior;assert.equal(await ready,true);assert.equal(await reservation.ready(),false);}
 finally{finish();await prior.catch(()=>{});await ready;reservation.release();}
 const cancel=new AbortController(),never=Promise.withResolvers();const wait=waitCurrentPreviewResource(never.promise,{current:()=>true,signal:cancel.signal});cancel.abort();assert.equal(await wait,false);never.resolve();assert.equal(pdfPreviewSaveReserved(),false);
});

test('actual page selection during reserved Save invalidates old UI ticket and renders only latest explicit page after release',async()=>{
 const {reservePdfPreviewForSave,pdfPreviewSaveReserved,deferPdfPreviewSelection,capturePdfPageRenderGeneration,promotePdfPreview,currentSettledFullPreviewInputs,currentSettledMountedFallback,noteSettledMountedPdfPreview}=await import('../src/pdf-preview-scope.mjs');
 const {requireCurrentRenderGeneration,effectiveFigureInput,bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const render=app.slice(app.indexOf('async function renderComparisonPage('),app.indexOf('function openPdfPreview('));
 const onchange=app.slice(app.indexOf("$('pdf-compare-page').onchange="),app.indexOf('let nativeSelectionEpoch='));
 for(const scenario of ['stable','latest','close','selection','cancel','document']){
  const {job}=unseen(),entered=Promise.withResolvers(),done=Promise.withResolvers(),selectedMount=Promise.withResolvers(),committed=[],calls=[],deferredCalls=[];const elements=new Map();
  job.doc.export=async(_im,_rep,p,cs)=>{calls.push(p);if(p===1&&calls.length===1){entered.resolve();await done.promise;}return {direct:!!cs,layout:[],overflow:[],laidOutPages:1};};
  const $=id=>{if(!elements.has(id))elements.set(id,{dataset:{},value:'1',hidden:false,replaceWith(c){if(id==='pdf-compare-after'){committed.push(c.page);if(c.page===2)selectedMount.resolve();}}});return elements.get(id);};
  const env={...currentPreviewHarness(),$,
   compareJob:job,current:job,compareTicket:0,nativeSelectionEpoch:1,cancelled:false,earlyDraftPreviewJob:null,syntheticPublic:false,fullSopOffline:false,__LITE__:false,
   pdfPreviewSaveReserved,deferPdfPreviewSelection:(j,current,render)=>deferPdfPreviewSelection(j,current,()=>{deferredCalls.push('render');render();}),promotePdfPreview,previewReadyCount:()=>2,clearCanonicalRegion:()=>{},previewPageWaitingForImages:()=>false,setRegionMode:()=>{},
   effectiveFigureInput,corrections:[],captureReviewedFigureInput:()=>()=>true,reviewedRasterNotes:async(_j,_p,v)=>v,retainReviewedFigure:()=>{},
   hasSourceReviewedRaster:()=>false,hasCommittedPdfPreviewPage:()=>false,imageOnlyPreviewCurrent:()=>true,
   capturePdfPageRenderGeneration,requireCurrentRenderGeneration,StaleRenderGenerationError,getPdfDirectPreview,currentSettledFullPreviewInputs,currentSettledMountedFallback,noteSettledMountedPdfPreview,getPdfPreviewOutput,captureCurrentBodyOnlyPreview,retainNativeBodyOnlyFrameOnRefusal,bindCommittedRenderFrame,
   document:{documentElement:{dataset:{}},createElement(){return {page:Number($('pdf-compare-page').value)};}},
   publicTrailingUrlDiagnostic:()=>null,fo13NativeEdition:'foreign',contextualNativeSummary:()=>null,previewPartial:()=>'',setButtons:()=>{},refreshPdfPreviewProgress:()=>{},
   historyOption:{checkbox:{checked:false}},historyStore:null,finished:()=>true};
  const x=new Function(...Object.keys(env),render+onchange+`return {render:renderComparisonPage,select(p){$('pdf-compare-page').value=String(p);$('pdf-compare-page').onchange();},close(){compareJob=null;compareTicket++;},selection(){nativeSelectionEpoch++;},cancel(){cancelled=true;}}`)(...Object.values(env));
  const first=x.render();let firstTimer;try{await Promise.race([entered.promise,new Promise((_,reject)=>{firstTimer=setTimeout(()=>reject(Error('Expected actual initial page dispatch; '+$('pdf-compare-note').textContent)),2000);})]);}finally{clearTimeout(firstTimer);}const r=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(r);
  try{
   const ready=r.ready();x.select(2);
   if(scenario==='latest'){x.select(1);x.select(2);} // repeated explicit requests replace one slot
   await x.render({preserveVisible:true}); // background progress cannot steal explicit ticket
   done.resolve();await first;assert.equal(await ready,true);
   assert.deepEqual(committed,[],scenario+' prior p1 must never commit after selection');assert.deepEqual(calls,[1]);assert.notEqual($('pdf-compare-stage').dataset.ready,'true');
   if(scenario==='close')x.close();
   if(scenario==='selection')x.selection();
   if(scenario==='cancel')x.cancel();
   if(scenario==='document')job.doc={...job.doc};
   assert.equal(reservePdfPreviewForSave(job,generation(job),()=>true),null);
  }finally{r.release();done.resolve();}
  const accepted=['stable','latest'].includes(scenario);
  // Actual visible render yields to the input queue before export, so one
  // setImmediate is not a committed-frame criterion. Wait only for the
  // exact selected mounted Canvas, not an arbitrary deadline extension.
  let timer;try{if(accepted)await Promise.race([selectedMount.promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Expected actual selected page mount; '+$('pdf-compare-note').textContent)),2000);})]);else await new Promise(r=>setImmediate(r));}finally{clearTimeout(timer);}
  assert.deepEqual(deferredCalls,accepted?['render']:[],scenario+' exact deferred dispatch');
  assert.deepEqual(calls,accepted?[1,2]:[1],scenario);
  assert.deepEqual(committed,accepted?[2]:[],scenario);
  if(accepted)assert.equal($('pdf-compare-stage').dataset.page,'2',$('pdf-compare-note').textContent);
 }
});

test('actual Save click after progressive image completion drains revoked preview custody but only exports freshly captured current document',async()=>{
 const {createNativePdfWorkerClient,isNativeWorkerReceipt}=await import('../src/pdf-native-worker-boundary.mjs'),{createHash}=await import('node:crypto');
 const {reservePdfPreviewForSave}=await import('../src/pdf-preview-scope.mjs'),{requireCurrentRenderGeneration}=await import('../src/current-render-generation.mjs');
 const {captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const H=b=>createHash('sha256').update(b).digest('hex'),pdf=s=>new TextEncoder().encode('%PDF-1.7\n'+s),version='a'.repeat(64);
 const source=pdf('invented source'),clean=pdf('invented clean'),visible=pdf('invented visible'),bytes=pdf('invented final'),sourceSha=H(source),scope=[2,2,30,12],row={ordinal:2,sourceSHA:H('s'),targetSHA:H('t'),styleSHA:H('style'),rawSHA:H('raw'),scopes:[scope]};
 const input={source,sourceSha,scopedPage:{pageNumber:1,view:[0,0,80,40],displayRotation:0,nativeSingleton:{edition:sourceSha,revision:1,cleanSHA:H(clean),rows:[row]}}},binding={sourceSha,cleanSha:H(clean),visibleSHA:H(visible),finalSha:H(bytes),pageNumber:1,scopes:[scope],used:[true],proofs:[1,1.8,2.7,4,5].map(scale=>({mode:'outline',scale,removed:[8],added:[8],omitted:[20],written:[20],unused:0,exteriorChanged:0,protectedChanged:0})),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default',ordinal:2,targetSHA:row.targetSHA};
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),extract=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
 const orchestration=extract('function documentSaveAvailable(','function setButtons()')+extract('function visualDraftPageTiming(','let sopWarmComparison')+extract("$('save').onclick=async()=>{","$('reading').onclick");
 for(const scenario of ['stable','stale-abort','background-abort','selection','source','cancelled-intent']){
  const {job}=unseen(),events=new Map(),calls=[],replies=[],observed=[];let auditDrains=0;job.file={name:'synthetic.pdf'};let channel;
  const client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(r){const port=channel.port1;replies.push(()=>port.onmessage?.({data:{kind:'singleton-scoped-reviewed',version,nonce:r.nonce,sourceSha,pageNumber:1,bytes,clean,visible,binding}}));}})});
  job.doc.export=async(images,_rep,p,cs,control)=>{calls.push(p===null?'save':'preview');const receipt=await client({...input,signal:['stale-abort','background-abort'].includes(scenario)?control?.signal:undefined});if(p!==null&&['stale-abort','background-abort'].includes(scenario)){assert.equal(receipt,null);return {direct:!!cs};}assert.ok(isNativeWorkerReceipt(receipt));if(p===null){assert.equal(images[0].result[0],'最新圖字');observed.push(receipt);}return {direct:!!cs,receipt,blob:new Blob([bytes]),layout:[],overflow:[]};};
  const $=id=>{if(!events.has(id))events.set(id,{dataset:{},textContent:''});return events.get(id);};
  const env={captureCurrentCompleteVisualSave,compareTicket:1,isCapturedVisualDraftFrame:()=>false,readCompletedNativePreviewFile,compareJob:null,strictNativePreparationReady:nativePreparationReadyFixture(app),documentOutputExtension,originalOnlyCurrent:currentOriginalOnlyFixture(app),currentCompleteArchiveFrames:currentArchiveFramesFixture(app),currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),currentCompleteMixedMountedVisualPlan:unmountedMixedCompletePlan(app),current:job,jobs:[job],nativeSelectionEpoch:7,cancelled:false,loading:false,running:null,activeBatch:null,queuedExport:null,ordinarySaveHandoffPending:false,ordinarySaveWaitingJob:null,waitForSelectedOrdinarySavePages:async()=>true,currentOrdinarySourceHeldForSave:()=>[],scheduleOrdinaryVisualCompletion:()=>{},scheduleUnselectedPartialArchives:()=>{},drainMountedCompletionAudit:()=>{auditDrains++;},syntheticPublic:false,syntheticFixtureCurrent:()=>true,fullSopOffline:false,__LITE__:false,ordinaryVisualCompletionStates:new WeakMap(),$,prepareReviewedDamagedExportCover:noReviewedCover,
   readyDocument:()=>true,captureDocumentRenderGeneration,requireCurrentRenderGeneration,StaleRenderGenerationError,captureOutputCoverageContext,outputCoverageCurrent,coverageRevision:readRevision,
   currentDocumentExport,reservePdfPreviewForSave,corrections:[],reviewedRasterNotes:async(_j,_p,v)=>v,halt:null,
   setButtons:()=>{},redraw:()=>{},retrySettledEvidence:async()=>{},status:(msg,bad)=>{if(bad)observed.push('held');},
   uploadOutputReceipts:new WeakMap(),imageReviewNotice:()=>'',imageReviewReport:()=>({}),readRetainedReadingCoverage,untranslatedParagraphs:()=>[],uploadCoverage:()=>({body:0,counts:{},graphicSourceUnknown:0}),documentMaintenanceFor:()=>false,draftSuffix:()=>'',showLayoutResult:()=>{},save:()=>observed.push('download'),translatedName:()=>'',saveHistory:async()=>{}};
  const ui=new Function(...Object.keys(env),orchestration+`return {click:$('save').onclick,select(){nativeSelectionEpoch++;},replace(){current=null;},loading:()=>loading};`)(...Object.values(env));
  if(scenario==='background-abort')job.imageSections[0]={lines:['GAUGE'],result:['最新圖字']};
  const preview=getPdfDirectPreview(job,1,allocate,{background:scenario==='background-abort'});preview.catch(()=>{});await new Promise(r=>setImmediate(r));assert.deepEqual(calls,['preview']);
  // Genuine current body may become ready while the same-document earlier
  // frame still owns the worker. The old frame is permanently stale.
  if(scenario!=='background-abort')job.imageSections[0]={lines:['GAUGE'],result:['最新圖字']};
  let settled=false;const work=ui.click().finally(()=>{settled=true;});work.catch(()=>{});
  try{
   await new Promise(r=>setImmediate(r));assert.equal(settled,false,'Save must drain exact same-doc old custody; not use the stale frame');assert.deepEqual(calls,['stale-abort','background-abort'].includes(scenario)?['preview','save']:['preview']);
   if(scenario==='selection')ui.select();
   if(scenario==='source')job.sections[0].result[0]='變更譯文';
   if(scenario==='cancelled-intent')ui.replace();
   replies[0]();await assert.rejects(preview,StaleRenderGenerationError);
   await new Promise(r=>setImmediate(r));
   if(['stable','stale-abort','background-abort'].includes(scenario)){assert.deepEqual(calls,['preview','save']);replies[1]();await work;assert.equal(observed.length,2);assert.ok(isNativeWorkerReceipt(observed[0]));assert.equal(observed[1],'download');}
   else {await work;assert.deepEqual(calls,['preview']);assert.deepEqual(observed,['held']);}
   assert.equal(ui.loading(),false);assert.equal(auditDrains,1,'release of actual Save handoff drains deferred read-only audit');
  }finally{for(const reply of replies)reply();await preview.catch(()=>{});await work.catch(()=>{});}
 }
});

test('Save cooperatively stops only an already stale same-document Preview and waits for actual resource release',async()=>{
 const {reservePdfPreviewForSave}=await import('../src/pdf-preview-scope.mjs');
 for(const mode of ['stale','current'])for(const route of ['direct','pdf']){
  const {job}=unseen(),entered=Promise.withResolvers(),released=Promise.withResolvers();let signal,aborted=false;
  job.doc.export=async(_im,_rep,p,cs,control)=>{signal=control.signal;signal?.addEventListener('abort',()=>{aborted=true;},{once:true});entered.resolve();await released.promise;return {direct:!!cs};};
  const prior=route==='direct'?getPdfDirectPreview(job,1,allocate):getPdfPreviewOutput(job,1);prior.catch(()=>{});await entered.promise;
  if(mode==='stale')job.imageSections[0]={lines:['GAUGE'],result:['最新圖字']};
  const reservation=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(reservation);let settled=false;
  const wait=reservation.ready().finally(()=>{settled=true;});
  try{
   assert.ok(signal instanceof AbortSignal);assert.equal(aborted,mode==='stale');
   await Promise.resolve();assert.equal(settled,false,'abort does not release the worker custody');
   released.resolve();if(mode==='stale')await assert.rejects(prior,StaleRenderGenerationError);else await prior;
   assert.equal(await wait,true);
  }finally{released.resolve();await prior.catch(()=>{});await wait;reservation.release();}
 }
});

test('accepted Save cooperatively yields only current background Preview, including explicit promotion of a shared pending frame',async()=>{
 const {reservePdfPreviewForSave,promotePdfPreview}=await import('../src/pdf-preview-scope.mjs');
 for(const route of ['direct','pdf'])for(const mode of ['background','explicit','promoted','promoted-sync']){
  const {job}=unseen(),entered=Promise.withResolvers(),released=Promise.withResolvers();let signal,aborted=false;
  job.doc.export=async(_im,_rep,p,cs,control)=>{signal=control.signal;signal.addEventListener('abort',()=>{aborted=true;},{once:true});entered.resolve();await released.promise;return {direct:!!cs};};
  const request=background=>route==='direct'?getPdfDirectPreview(job,1,allocate,{background}):getPdfPreviewOutput(job,1,undefined,{background});
  const prior=request(mode!=='explicit');prior.catch(()=>{});await entered.promise;
  if(mode==='promoted')assert.equal(request(false),prior);
  if(mode==='promoted-sync')promotePdfPreview(job,1);
  const reservation=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(reservation);let settled=false;
  const wait=reservation.ready().finally(()=>{settled=true;});
  try{
   assert.equal(aborted,mode==='background');await Promise.resolve();assert.equal(settled,false);
   released.resolve();if(mode==='background')await assert.rejects(prior,StaleRenderGenerationError);else await prior;
   assert.equal(await wait,true);
  }finally{released.resolve();await prior.catch(()=>{});await wait;reservation.release();}
 }
});

test('actual canceled background Preview preserves only a still-current previously committed frame during accepted Save',async()=>{
 const {reservePdfPreviewForSave,pdfPreviewSaveReserved,deferPdfPreviewSelection,capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const {requireCurrentRenderGeneration,effectiveFigureInput,bindCommittedRenderFrame,committedRenderFrameGeneration,committedRenderFrameCurrent}=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),render=app.slice(app.indexOf('async function renderComparisonPage('),app.indexOf('function openPdfPreview('));
 for(const stale of [false,true]){
  const {job}=unseen(),entered=Promise.withResolvers(),released=Promise.withResolvers(),elements=new Map(),replaced=[];
  const $=id=>{if(!elements.has(id))elements.set(id,{dataset:{},value:'1',hidden:false,replaceWith(c){replaced.push(c);}});return elements.get(id);};
  const stage=$('pdf-compare-stage');stage.dataset={ready:'true',page:'1',imagesReady:'true'};
  const before=$('pdf-compare-before'),after=$('pdf-compare-after'),old=capturePdfPageRenderGeneration(job,1);bindCommittedRenderFrame(before,old);bindCommittedRenderFrame(after,old);
  if(stale)job.imageSections[0]={lines:['GAUGE'],result:['最新圖字']};
  job.doc.export=async(_im,_rep,_p,cs,control)=>{assert.equal(control.signal.aborted,false);entered.resolve();await released.promise;assert.equal(control.signal.aborted,true);return {direct:!!cs};};
  const env={...currentPreviewHarness(),$,compareJob:job,current:job,compareTicket:0,nativeSelectionEpoch:1,cancelled:false,syntheticPublic:false,fullSopOffline:false,__LITE__:false,
   pdfPreviewSaveReserved,deferPdfPreviewSelection,previewReadyCount:()=>2,clearCanonicalRegion:()=>{},previewPageWaitingForImages:()=>false,setRegionMode:()=>{},effectiveFigureInput,corrections:[],captureReviewedFigureInput:()=>()=>true,reviewedRasterNotes:async(_j,_p,v)=>v,retainReviewedFigure:()=>{},hasSourceReviewedRaster:()=>false,hasCommittedPdfPreviewPage:()=>true,imageOnlyPreviewCurrent:()=>true,capturePdfPageRenderGeneration,requireCurrentRenderGeneration,StaleRenderGenerationError,getPdfDirectPreview,getPdfPreviewOutput,captureCurrentBodyOnlyPreview,retainNativeBodyOnlyFrameOnRefusal,bindCommittedRenderFrame,committedRenderFrameGeneration,committedRenderFrameCurrent,document:{createElement:()=>({})}};
  const run=new Function(...Object.keys(env),render+'return renderComparisonPage;')(...Object.values(env)),pending=run({background:true});await entered.promise;
  const r=reservePdfPreviewForSave(job,generation(job),()=>true);assert.ok(r);const ready=r.ready();
  try{released.resolve();await pending;assert.equal(await ready,true);assert.deepEqual(replaced,[]);assert.equal(stage.dataset.ready,stale?'false':'true');assert.equal(stage.dataset.page,stale?undefined:'1');assert.equal(stage.dataset.updating,undefined);assert.equal(committedRenderFrameCurrent(before),!stale);assert.equal(committedRenderFrameCurrent(after),!stale);}finally{released.resolve();await pending;r.release();}
 }
});

test('actual source-bound ahead figure is visible in page Preview while ordered Save stays incomplete; stale or copied source never survives',async()=>{
 const {captureImageCoverageContext,recordImageCoverage}=await import('../src/upload-coverage.mjs');
 const {retainStagedFigurePreview,stagedFigurePreviewCurrent,clearStagedFigurePreviews,effectiveFigureInput}=await import('../src/current-render-generation.mjs');
 const {job,calls}=unseen(),doc=job.doc;doc.fileDigest='a'.repeat(64);
 doc.graphicInventoryAt=()=>({rasterCount:1,needsQuickScan:true,vector:false,annotation:false,annotationCount:0,annotationUnknown:false,tiny:0,unboundRaster:false});
 // Third page has already processed native body; first two figure pages
 // still pending. One exact source PNG reading receipt, not a fake atlas.
 doc.sections.push({p:3,units:[{text:'A panel is visible.',orig:'A panel is visible.',tr:null,boxes:[{x:1,y:10,w:32,h:10}]}]});
 job.sections.push({lines:['A panel is visible.'],result:['面板可見。'],unresolved:[false]});
 job.imageSections.length=1;
 const section={label:'image',lines:['AFTER'],result:['之後'],unresolved:[false],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}};
 const observations=[{ordinal:0,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}];
 const revision=()=>job.revision;
 assert.equal(recordImageCoverage(doc,3,section,observations,{context:captureImageCoverageContext(doc,3,revision()),revision:revision(),diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 let live=true;const options={current:()=>live,revision};
 assert.equal(retainStagedFigurePreview(job,3,{...section},options),false);
 assert.equal(retainStagedFigurePreview(job,3,section,options),true);
 assert.equal(stagedFigurePreviewCurrent(job,3),true);
 assert.equal(job.imageSections.length,1);
 assert.equal((await getPdfDirectPreview(job,3,allocate)).pdf.figure,'之後');
 assert.equal(calls.at(-1).p,3);
 live=false;assert.equal(retainStagedFigurePreview(job,3,section,{current:()=>true,revision}),false);live=true;
 assert.equal(stagedFigurePreviewCurrent(job,3),false);assert.equal(effectiveFigureInput(job,3),undefined);
 assert.equal(retainStagedFigurePreview(job,3,section,options),false);
 const fresh=structuredClone(section);
 assert.equal(recordImageCoverage(doc,3,fresh,observations,{context:captureImageCoverageContext(doc,3,revision()),revision:revision(),diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 assert.equal(retainStagedFigurePreview(job,3,fresh,options),true);
 clearStagedFigurePreviews(job);assert.equal(effectiveFigureInput(job,3),undefined);
 assert.equal(retainStagedFigurePreview(job,3,fresh,options),false);
 assert.equal(job.imageSections.length,1);
 // Ordered commit hands over a freshly source-proved same object, without
 // another derived figure or claim of physical acceptance.
 const final=structuredClone(section);
 assert.equal(recordImageCoverage(doc,3,final,observations,{context:captureImageCoverageContext(doc,3,revision()),revision:revision(),diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 assert.equal(retainStagedFigurePreview(job,3,final,options),true);
 job.imageSections.push({lines:[],result:[]},final);
 assert.equal(effectiveFigureInput(job,3),final);
 assert.equal(stagedFigurePreviewCurrent(job,3),false);
});
test('native body-only Preview remains exact through own figure arrival; full and Save remain independent',async()=>{
 const {captureBodyOnlyPageRenderGeneration}=await import('../src/current-render-generation.mjs');
 const {job,a,calls}=unseen();job.doc.hasEnglish=true;job.doc.nativeNormalPreviewRevision=()=>null;
 const first=captureBodyOnlyPageRenderGeneration(job,1);assert.ok(first?.current());
 const oldFigure=job.imageSections[0],body=await getPdfDirectPreview(job,1,allocate,{bodyOnly:true,nativeNormalPreviewReady:()=>{}});
 assert.equal(body.pdf.figure,undefined);assert.equal(calls.length,1);
 job.imageSections[0]={lines:['GAUGE'],result:['已核圖字']};
 assert.equal(first.current(),true);assert.equal(body.generation.current(),true);
 assert.equal(await getPdfDirectPreview(job,1,allocate,{bodyOnly:true,nativeNormalPreviewReady:()=>{}}),body);assert.equal(calls.length,1);
 assert.equal((await getPdfDirectPreview(job,1,allocate,{nativeNormalPreviewReady:()=>{}})).pdf.figure,'已核圖字');
 assert.equal(calls.length,2);assert.equal((await save(job)).direct,false);
 a.tr='新正文';assert.equal(first.current(),false);assert.equal(body.generation.current(),false);
 a.tr='讀取 23 nm 量表';assert.equal(first.current(),false);assert.equal(body.generation.current(),false);
 job.doc.hasEnglish=false;assert.equal(captureBodyOnlyPageRenderGeneration(job,1),null);
 assert.ok(oldFigure);
});
test('actual body-only request can finish while its own image arrives; prior full-generation behavior refuses it',async()=>{
 const {job}=unseen(),entered=Promise.withResolvers(),release=Promise.withResolvers();
 job.doc.hasEnglish=true;job.doc.nativeNormalPreviewRevision=()=>null;job.imageSections=[];
 job.doc.export=async(images,_rep,_p,_cs,control)=>{assert.equal(images[0],undefined);entered.resolve();await release.promise;assert.equal(control.nativeReviewedCurrent(),true);return {direct:true};};
 const pending=getPdfDirectPreview(job,1,allocate,{bodyOnly:true,nativeNormalPreviewReady:()=>{}});pending.catch(()=>{});
 await entered.promise;job.imageSections[0]={lines:['FIG'],result:['新圖中文字']};release.resolve();
 const result=await pending;assert.ok(result.generation.current());assert.equal(job.imageSections[0].result[0],'新圖中文字');
});
test('actual retained BODY-only committed witness survives distinct figure updating; full and stale remain ineligible',async()=>{
 const {bindCommittedRenderFrame,committedRenderFrameCurrent,committedRenderFrameGeneration}=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf("$('pdf-compare-stage').addEventListener('paperflow-preview-frame-observe'"),end=app.indexOf('function showCanonicalRegion(',start);
 assert.ok(start>=0&&end>start);
 const edition='a'.repeat(64),job={doc:{fileDigest:edition}},before={width:4,height:4,isConnected:true},after={width:4,height:4,isConnected:true};let handler,live=true;
 const stage={dataset:{page:'2',ready:'true',imagesReady:'false',nativeBodyOnly:'true',updating:'true'},isConnected:true,addEventListener(_n,f){handler=f;}},pane={hidden:false},select={value:'2'};
 const $=id=>({'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare':pane,'pdf-compare-page':select}[id]);
 const generation={current:()=>live};bindCommittedRenderFrame(before,generation);bindCommittedRenderFrame(after,generation);
 const bindings={$: $,compareJob:job,current:job,compareTicket:1,committedRenderFrameGeneration,committedRenderFrameCurrent,readOrdinaryPagePlacementObservation:()=>null,readAdaptiveGroupPlacementObservation:()=>null,readReviewedDamagedPlacementObservation:()=>null};
 new Function(...Object.keys(bindings),app.slice(start,end))(...Object.values(bindings));assert.equal(typeof handler,'function');
 handler();assert.deepEqual(JSON.parse(stage.dataset.bodyPreviewFrameObservation),{schema:'current-body-preview-frame-v1',edition,page:2,width:4,height:4,current:true,imagesReady:false,nativeBodyOnly:true});
 assert.equal(stage.dataset.previewFrameObservation,undefined);
 stage.dataset.imagesReady='true';delete stage.dataset.nativeBodyOnly;handler();assert.equal(stage.dataset.previewFrameObservation,undefined);assert.equal(stage.dataset.bodyPreviewFrameObservation,undefined);
 stage.dataset.nativeProofDeferred='true';handler();assert.deepEqual(JSON.parse(stage.dataset.basePreviewFrameObservation),{schema:'current-base-preview-frame-v1',edition,page:2,width:4,height:4,current:true,imagesReady:true,nativeProofDeferred:true,saveVerified:false});assert.equal(stage.dataset.previewFrameObservation,undefined);assert.equal(stage.dataset.bodyPreviewFrameObservation,undefined);
 select.value='1';handler();assert.equal(stage.dataset.basePreviewFrameObservation,undefined);select.value='2';live=false;handler();assert.equal(stage.dataset.basePreviewFrameObservation,undefined);live=true;
 delete stage.dataset.nativeProofDeferred;stage.dataset.updating='false';handler();assert.equal(JSON.parse(stage.dataset.previewFrameObservation).schema,'current-preview-frame-v1');assert.equal(stage.dataset.basePreviewFrameObservation,undefined);
 stage.dataset.imagesReady='false';stage.dataset.nativeBodyOnly='true';stage.dataset.updating='true';live=false;handler();assert.equal(stage.dataset.bodyPreviewFrameObservation,undefined);assert.equal(stage.dataset.previewFrameObservation,undefined);
});
test('actual mounted BODY and full direct completion audit do not block first browser paint; stale after first frame never publishes',async()=>{
 const {bindCommittedRenderFrame,committedRenderFrameCurrent,committedRenderFramePairCurrent,committedRenderFramePairBound}=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),lo=app.indexOf('function deferMountedNativeBodyCompletion('),hi=app.indexOf('const nativeUiPreviewPhases=',lo);
 assert.ok(lo>=0&&hi>lo);
 const callbacks=[],phases=[],job={doc:{}},stage={dataset:{page:'2',ready:'true',nativeBodyOnly:'true',imagesReady:'false',pageNote:'已核正文'}},before={},after={},note={textContent:''},select={value:'2'};let current=true,audits=0,currentReads=0;
 const generation={current:()=>{currentReads++;return current;}};for(const c of [before,after])bindCommittedRenderFrame(c,generation);
 const $=id=>({'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare-note':note,'pdf-compare-page':select}[id]);
 const {createMountedCompletionAuditQueue}=await import('../src/current-page-completion.mjs');const mountedCompletionAudits=createMountedCompletionAuditQueue();let idle=false;const mountedCompletionAuditIdle=()=>idle,drainMountedCompletionAudit=()=>mountedCompletionAudits.drain(idle);
 const bindings={currentMountedPreparedNativePreviewFile,$: $,current:job,compareJob:job,compareTicket:7,committedRenderFrameCurrent,committedRenderFramePairCurrent,committedRenderFramePairBound,mountedCompletionAudits,mountedCompletionAuditIdle,drainMountedCompletionAudit,requestAnimationFrame:cb=>callbacks.push(cb),publishCurrentNativePageCompletion:()=>audits++,previewPartial:()=>'',currentNativeCompletionNoteFor:()=>''};
 const defer=new Function('pendingMountedBodyPaints',...Object.keys(bindings),app.slice(lo,hi)+'return deferMountedNativeBodyCompletion;')(new WeakMap(),...Object.values(bindings));
 currentReads=0;defer(job,2,null,7,generation,before,after,p=>phases.push(p));assert.equal(currentReads,1,"one exact current generation per mounted pair admission");assert.equal(audits,0);assert.equal(callbacks.length,1);
 callbacks.shift()();assert.equal(audits,0);assert.equal(callbacks.length,1);callbacks.shift()();assert.equal(audits,0);assert.deepEqual(phases,['ui-first-paint']);
 await new Promise(resolve=>setTimeout(resolve,5));assert.equal(audits,0,'actual active batch does not begin audit');idle=true;drainMountedCompletionAudit();await new Promise(resolve=>setTimeout(resolve,5));assert.equal(audits,1);assert.equal(note.textContent,'已核正文');
 assert.deepEqual(phases,['ui-first-paint','ui-completion-audit-start','ui-completion-audit-end']);
 defer(job,2,null,7,generation,before,after,p=>phases.push(p));callbacks.shift()();current=false;callbacks.shift()();assert.equal(audits,1);assert.equal(callbacks.length,0);
 // The actual active body can retire after the readiness event while
 // waiting for its first paint. No stale audit, but the still-selected
 // mount must wake the fresh full input. A foreign selection cannot.
 let staleResumes=0,paintResumes=0;current=true;
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),true,()=>paintResumes++,()=>staleResumes++),true);
 callbacks.shift()();current=false;callbacks.shift()();await new Promise(resolve=>setTimeout(resolve,5));assert.equal(staleResumes,1);assert.equal(paintResumes,0);assert.equal(audits,1);
 current=true;assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),true,()=>paintResumes++,()=>staleResumes++),true);
 callbacks.shift()();current=false;callbacks.shift()();select.value='1';await new Promise(resolve=>setTimeout(resolve,5));assert.equal(staleResumes,1);select.value='2';current=true;
 // A full current direct frame has a separate exact image-ready state.
 current=true;delete stage.dataset.nativeBodyOnly;stage.dataset.imagesReady='true';
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false),true);assert.equal(audits,1);callbacks.shift()();assert.equal(audits,1);callbacks.shift()();assert.equal(audits,1);await new Promise(resolve=>setTimeout(resolve,5));assert.equal(audits,2);
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false),true);callbacks.shift()();stage.dataset.updating='true';callbacks.shift()();assert.equal(audits,2);
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false),false);assert.equal(callbacks.length,0);delete stage.dataset.updating;
 idle=false;assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false),true);callbacks.shift()();callbacks.shift()();current=false;idle=true;drainMountedCompletionAudit();await new Promise(resolve=>setTimeout(resolve,5));assert.equal(audits,2,'stale pending audit never starts after settle');current=true;
 // A deferred full fallback base must also schedule the exact current
 // post-paint upgrade. Nondeferred fallback retains synchronous audit.
 const render=app.slice(app.indexOf('async function renderComparisonPage('),app.indexOf('function openPdfPreview('));
 const start=render.indexOf('    const compactControls='),end=render.indexOf('    setButtons();',start);assert.ok(start>=0&&end>start);
 let immediate=0,deferred=0,upgrades=0,paintCallback=null,auditFlag=null;
 const tailBindings={currentMountedPreparedNativePreviewFile,pdf:{layout:[],direct:true},frame:{},imagesReady:true,immediateOrdinaryFit:false,immediateAtomicFit:false,p:2,bodyOnly:true,deferNativeProof:false,j:job,adaptiveCover:null,stage,$: $,previewPartial:()=>'',currentNativeCompletionNoteFor:()=>'',publishCurrentNativePageCompletion:()=>immediate++,deferMountedNativeBodyCompletion:(...args)=>{deferred++;paintCallback=args[9];auditFlag=args[11];return true;},refreshPdfPreviewProgress:()=>upgrades++,ticket:7,generation,cs:[before,after],uiPhase:()=>{}};
 new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));
 assert.equal(immediate,0);assert.equal(deferred,1);
 tailBindings.bodyOnly=false;new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));assert.equal(immediate,0);assert.equal(deferred,2);assert.equal(auditFlag,true,'ordinary current frame still audits');
 // Exact atomic host-mounted current proof suppresses only its redundant
 // post-mount audit; the real first-paint scheduling remains in use.
 const {redundantMountedAtomicAudit}=await import('../src/current-page-completion.mjs');
 const atomicFrame={direct:true,nativeRegion:{page:2,placements:[{rowId:16,source:'source A',translation:'甲',boxes:[[1,2,3,4]]},{rowId:17,source:'source B',translation:'乙',boxes:[[5,6,7,8],[9,10,11,12]]}]},layout:[{page:2,kind:'native-searchable-atomic-primary',state:'adjusted',source:'source A',translation:'甲',physicalMasks:1},{page:2,kind:'native-searchable-atomic-primary',state:'adjusted',source:'source B',translation:'乙',physicalMasks:2},{page:2,kind:'native-atomic-primary-boundary',state:'diagnostic',stage:'atomic-primary-host-proved',workerStage:'worker-receipt-verified',hostStage:'host-proved',members:2,scopes:3,fallback:false,rasterEvidence:[1,1.5].map(scale=>({scale,defaultOmission:{state:'pass',outside:0,shared:0,owned:[50,51]},defaultCandidate:{state:'pass',outside:0,shared:0,owned:[80,81]}}))}]};
 tailBindings.immediateAtomicFit=redundantMountedAtomicAudit({pdf:atomicFrame,page:2,current:generation.current});
 assert.equal(tailBindings.immediateAtomicFit,true);
 new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));
 assert.equal(immediate,0);assert.equal(deferred,3);assert.equal(auditFlag,false,'verified atomic mount omits redundant audit');
 tailBindings.immediateAtomicFit=false;
 tailBindings.frame=null;new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));assert.equal(immediate,1);assert.equal(deferred,3);
 tailBindings.frame={};tailBindings.imagesReady=false;new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));assert.equal(immediate,2);assert.equal(deferred,3);
 tailBindings.frame=null;tailBindings.pdf.direct=false;tailBindings.imagesReady=true;tailBindings.deferNativeProof=true;
 new Function(...Object.keys(tailBindings),render.slice(start,end))(...Object.values(tailBindings));assert.equal(immediate,2);assert.equal(deferred,4);assert.equal(typeof paintCallback,'function');assert.equal(upgrades,0);
 // Use the real mounted generation/RAF path, not just an acknowledged callback.
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false,paintCallback),true);callbacks.shift()();assert.equal(upgrades,0);callbacks.shift()();assert.equal(upgrades,0);await new Promise(resolve=>setTimeout(resolve,5));assert.equal(upgrades,1);
 assert.equal(defer(job,2,null,7,generation,before,after,p=>phases.push(p),false,paintCallback),true);callbacks.shift()();current=false;callbacks.shift()();await new Promise(resolve=>setTimeout(resolve,5));assert.equal(upgrades,1,'stale non-direct generation cannot start advanced proof');current=true;
});

// Selected current reading witness does not re-prove unrelated page cards.
test('selected native main reading observer binds exact edition/page and sticky call boundaries',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function readSelectedNativeMainObservation('),end=source.indexOf("\n$('progress').addEventListener('paperflow-native-selected-main-observe'",start);assert.ok(start>=0&&end>start);
 const edition='a'.repeat(64),native={p:1,units:[{text:'source',tr:null}]},body={lines:['source'],result:['target']},other={},doc={fileDigest:edition,sections:[native,{p:2}]},j={doc,sections:[body,other]},events=[];
 const run=new Function('current','nativeParagraphObservation','nativeCrossMainObservation','nativeSplitMainObservation','nativeSourceGraph',source.slice(start,end)+'\nreturn readSelectedNativeMainObservation;')(j,(x,y)=>{assert.equal(x,j);assert.equal(y,body);events.push('paragraph');return [1]},(x,y)=>{assert.equal(y,body);events.push('cross');return []},(x,y)=>{assert.equal(y,body);events.push('split');return []},x=>x);
 assert.equal(run(j,'b'.repeat(64),1),null);assert.equal(run(j,edition,3),null);assert.deepEqual(run(j,edition,1),{schema:'current-selected-native-main-observation-v1',edition,page:1,paragraphs:[1],cross:[],split:[]});assert.deepEqual(events,['paragraph','cross','split']);
 const stale=new Function('current','nativeParagraphObservation','nativeCrossMainObservation','nativeSplitMainObservation','nativeSourceGraph',source.slice(start,end)+'\nreturn readSelectedNativeMainObservation;')(j,()=>{j.sections[0]={};return []},()=>{throw Error('stale cross')},()=>[],x=>x);assert.equal(stale(j,edition,1),null);
});

test('selected passive audit yields at background priority with exact live fallback',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('let last=performance.now();const checkpoint=(force=false)=>{'),end=source.indexOf('mountedCompletionAudits.retain(live,async()=>',start);assert.ok(start>=0&&end>start);
 const calls=[],fake={scheduler:{postTask:(f,options)=>{calls.push(options.priority);return Promise.resolve().then(f);}}};let valid=true;
 const run=new Function('globalThis','performance','auditInputLive','setTimeout','mountedCompletionAuditIdle',source.slice(start,end)+'return checkpoint;')(fake,{now:()=>20},()=>valid,setTimeout,()=>true);
 assert.equal(await run(true),true);assert.deepEqual(calls,['background']);const pending=run(true);valid=false;assert.equal(await pending,false);assert.equal(await run(true),false);
 const fallback=new Function('globalThis','performance','auditInputLive','setTimeout','mountedCompletionAuditIdle',source.slice(start,end)+'return checkpoint;')({}, {now:()=>20},()=>true,setTimeout,()=>true);assert.equal(await fallback(true),true);
});

test('already committed body is painted once before current ready figures upgrade its ticket',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),lo=app.indexOf('function refreshPdfPreviewProgress(j)'),hi=app.indexOf('function offerProgressivePreview(j)',lo);assert.ok(lo>0&&hi>lo);
 const j={},before={},after={},stage={dataset:{ready:'true',page:'1',nativeBodyOnly:'true',imagesReady:'false'}},selection={value:'1'},latch=new WeakMap(),events=[];let current=true;
 const $=k=>({'pdf-compare-page':selection,'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after}[k]);
 const refresh=new Function('compareJob','current','syncPdfPreviewOptions','$','previewPageWaitingForImages','staleOriginalPdfPreview','imageOnlyPreviewCurrent','pendingMountedBodyPaints','claimNativeBodyOnlyFigureUpgrade','pdfPreviewSaveReserved','renderComparisonPage',app.slice(lo,hi)+'return refreshPdfPreviewProgress;')(j,j,()=>{},$,()=>false,()=>false,()=>false,latch,()=>true,()=>false,()=>events.push('upgrade'));
 latch.set(before,{live:()=>current});refresh(j);assert.deepEqual(events,[]);current=false;refresh(j);assert.deepEqual(events,['upgrade']);assert.equal(latch.has(before),false);
});

test('lazy all-page preparation preserves only already authenticated page identity and its current preview',async()=>{
 const mod=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const {job,a,b,calls}=unseen();
 const priorPrepared=new Set([1]),body=job.sections,images=job.imageSections,repairs=job.repairs;
 const oldPage=await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true});
 // Exact lazy current cover uses the same array and selected page row.
 const selected=body[0],coverCurrent=()=>job.sections===body&&job.sections[0]===selected;
 const freshBody={lines:[b.orig],result:['新水位']},freshImage={lines:['VALVE'],result:['閥門']};
 const plans=[{row:selected,already:true},{row:freshBody,already:false}];
 // RED baseline: execute the old actual assignment when the new helper is
 // absent. GREEN production must explicitly call the shared helper.
 if(typeof mod.publishLazyPreparedDraftRows==='function'){
  assert.match(app,/publishLazyPreparedDraftRows\(j,plans,images,priorPrepared\)/u);
  mod.publishLazyPreparedDraftRows(job,plans,[images[0],freshImage],priorPrepared);
 }else{
  assert.match(app,/j\.sections=plans\.map\(p=>p\.row\)/u);
  assert.match(app,/j\.imageSections=images;j\.glossary=j\.imageGlossary=stamp;j\.repairs=\[\]/u);
  job.sections=plans.map(p=>p.row);job.imageSections=[images[0],freshImage];job.repairs=[];
 }
 assert.equal(job.sections,body);
 assert.equal(job.imageSections,images);
 assert.equal(job.repairs,repairs);
 assert.equal(job.sections[0],selected);
 assert.equal(job.sections[1],freshBody);
 assert.equal(job.imageSections[1],freshImage);
 assert.equal(coverCurrent(),true);
 assert.equal(oldPage.generation.current(),true);
 assert.equal(await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true}),oldPage);
 assert.equal(calls.filter(c=>c.p===1).length,1);
 // Correction on the genuine selected owner, including same array shape,
 // still revokes current page generation and cached preview.
 a.tr='實際修正後譯文';selected.result[0]=a.tr;
 assert.equal(oldPage.generation.current(),false);
 assert.notEqual(await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true}),oldPage);
});

test('lazy page retention refuses mismatching prepared owner and still invalidates genuine repairs',async()=>{
 const {publishLazyPreparedDraftRows}=await import('../src/current-render-generation.mjs');
 const {job}=unseen(),old=await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true});
 const previous=job.sections,images=job.imageSections,foreign={...previous[0],result:['不同使用者修正']};
 assert.equal(publishLazyPreparedDraftRows(job,[{row:foreign,already:true},{row:previous[1]}],images,new Set([1])),false);
 assert.notEqual(job.sections,previous);
 assert.equal(old.generation.current(),false);
 const fresh=await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true});
 // Resetting a true nonempty repair is a real change, not a no-op.
 job.repairs.push({page:1,source:'Gauge',translation:'量表',box:[1,2,3,4]});
 assert.equal(fresh.generation.current(),false);
 const repaired=await getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true}),had=job.repairs;
 assert.equal(publishLazyPreparedDraftRows(job,[{row:job.sections[0],already:true},{row:job.sections[1]}],job.imageSections,new Set([1])),true);
 assert.notEqual(job.repairs,had);
 assert.equal(repaired.generation.current(),false);
});

test('actual SOP provisional page whose figures finished during its render reconciles after the updating lock releases',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('  finally{finishPreviewTiming?.();'),end=app.indexOf('\n}',start);assert.ok(start>=0&&end>start);
 const j={doc:{}},stage={dataset:{ready:'true',page:'2',imagesReady:'false',nativeProofDeferred:'true',updating:'true'}};
 let reconciliations=0,visualWake=0;
 const env={finishSelectedPreview:()=>{},finishPreviewTiming:null,previewTiming:null,activeNativeUiRenderTicket:7,pendingInitialNativePreview:null,ticket:7,compareTicket:7,stage,compareJob:j,current:j,j,p:2,normalReviewReady:false,previewPageWaitingForImages:()=>false,
  refreshPdfPreviewProgress:q=>{assert.equal(q,j);assert.notEqual(stage.dataset.updating,'true');reconciliations++;},scheduleOrdinaryVisualCompletion:()=>{assert.notEqual(stage.dataset.updating,'true');visualWake++;},scheduleNativePlacementVerification:()=>{},uiPhase:()=>{}};
 new Function(...Object.keys(env),'try{}'+app.slice(start,end))(...Object.values(env));
 assert.equal(reconciliations,1,'current full inputs cannot leave the selected provisional view stuck when last figure became ready during its render');assert.equal(visualWake,1);
});

test('provisional SOP upgrade claim schedules only one actual current full input and rejects foreign or repeated custody',async()=>{
 const {claimProvisionalFigureUpgrade}=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const {job}=unseen(),before={},after={},other={},mounted={current:()=>true};
 bindCommittedRenderFrame(before,mounted);bindCommittedRenderFrame(after,mounted);
 assert.equal(claimProvisionalFigureUpgrade(job,1,before,other,readRevision),false);
 assert.equal(claimProvisionalFigureUpgrade(job,1,before,after,readRevision),true);
 assert.equal(claimProvisionalFigureUpgrade(job,1,before,after,readRevision),false);
 job.imageSections[0]={lines:['GAUGE'],result:['更新圖字']};
 assert.equal(claimProvisionalFigureUpgrade(job,1,before,after,readRevision),true);
 assert.equal(claimProvisionalFigureUpgrade(job,1,before,after,readRevision),false);
});

test('ordinary queue never walks unrelated native pages at each owner boundary; actual page lease still rejects same-page mutation and full Save remains strict',async()=>{
 const {captureOrdinaryVisualQueueGeneration,captureDocumentRenderGeneration}=await import('../src/current-render-generation.mjs'),{capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const {job}=unseen();job.file={name:'x.pdf'};const revision=['same'];const queue=captureOrdinaryVisualQueueGeneration(job,()=>revision),page=capturePdfPageRenderGeneration(job,1),whole=captureDocumentRenderGeneration(job,()=>revision);
 assert.ok(queue?.current()&&page?.current()&&whole?.current());const second=job.doc.sections[1],units=second.units;let reads=0;Object.defineProperty(second,'units',{configurable:true,get(){reads++;return units;}});
 for(let i=0;i<100;i++)assert.equal(queue.current(),true);assert.equal(reads,0,'no whole-document walk in queue');assert.ok(page.current());
 job.sections[0].result[0]='變更譯文';assert.equal(page.current(),false);assert.equal(whole.current(),false);assert.equal(queue.current(),true);
 job.repairs=[{page:1}];assert.equal(queue.current(),false);
});

test('actual SOP bridge page request is prioritized as explicit native selection, not deferred background work',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf(' const render=()=>{',app.indexOf('let warmAccept,warmNonce,warmAnchor;')),b=app.indexOf(' new MutationObserver(render)',a);
 assert.ok(a>=0&&b>a);
 const create=new Function('select','port','compareJob','promotePdfPreview','renderComparisonPage',`let wanted=1;${app.slice(a,b)}return render;`);
 const j={},calls=[],select={value:'2',options:[{value:'1',disabled:true},{value:'2',disabled:false}]};
 const render=create(select,true,j,(...args)=>calls.push(['promote',...args]),arg=>calls.push(['render',arg]));
 render();assert.deepEqual(calls,[],'Unready page does not start an invalid selection');
 select.options[0].disabled=false;render();
 assert.equal(select.value,'1');assert.deepEqual(calls,[['promote',j,1],['render',{explicitSelection:true}]]);
});

test('one mounted before/after pair checks a combined physical/source lease once with post-callback current binding and no reuse',async()=>{
 const {bindCommittedRenderFrame,committedRenderFramePairCurrent,combineMountedPageRenderGenerations}=await import('../src/current-render-generation.mjs');
 const before={},after={},third={};let sourceReads=0,physicalReads=0,current=true;
 const original={current(){sourceReads++;return current;}},physical={current(){physicalReads++;return current;}},g=combineMountedPageRenderGenerations(original,physical);
 bindCommittedRenderFrame(before,g);bindCommittedRenderFrame(after,g);sourceReads=physicalReads=0;
 assert.equal(committedRenderFramePairCurrent(before,after,g),true);assert.deepEqual([sourceReads,physicalReads],[2,1],'one complete combined guard, not two identical guards');
 assert.equal(committedRenderFramePairCurrent(before,third,g),false);assert.equal(committedRenderFramePairCurrent(before,before,g),false);assert.deepEqual([sourceReads,physicalReads],[2,1]);
 assert.equal(committedRenderFramePairCurrent(before,after,g),true);assert.deepEqual([sourceReads,physicalReads],[4,2],'no caching between boundaries');
 current=false;assert.equal(committedRenderFramePairCurrent(before,after,g),false);current=true;assert.equal(committedRenderFramePairCurrent(before,after,g),false,'observed stale remains sticky');
 const b={},a={},foreign={current:()=>true};let replace=false,reads=0;
 const callback={current(){reads++;if(replace)bindCommittedRenderFrame(b,foreign);return true;}};
 bindCommittedRenderFrame(b,callback);bindCommittedRenderFrame(a,callback);replace=true;reads=0;
 assert.equal(committedRenderFramePairCurrent(b,a,callback),false,'first actual canvas rebound during callback');assert.equal(reads,1);
});

test('all independently ready current source figures may stage ahead regardless of page count',async()=>{
 const {captureImageCoverageContext,recordImageCoverage}=await import('../src/upload-coverage.mjs');
 const {retainStagedFigurePreview,stagedFigurePreviewCurrent,clearStagedFigurePreviews,effectiveFigureInput}=await import('../src/current-render-generation.mjs');
 const {job}=unseen(),doc=job.doc;doc.fileDigest='a'.repeat(64);job.imageSections.length=1;
 for(let p=doc.sections.length+1;p<=13;p++)doc.sections.push({p,units:[{text:'A panel is visible.',orig:'A panel is visible.',tr:null,boxes:[{x:1,y:10,w:32,h:10}]}]});
 const section=()=>({label:'image',lines:['AFTER'],result:['之後'],unresolved:[false],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}});
 const observations=[{ordinal:0,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}],revision=()=>job.revision,options={current:()=>true,revision};
 const staged=[];
 for(let p=3;p<=13;p++){const s=section();assert.equal(recordImageCoverage(doc,p,s,observations,{context:captureImageCoverageContext(doc,p,revision()),revision:revision(),diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);assert.equal(retainStagedFigurePreview(job,p,s,options),true,'ready page '+p);staged.push(s);}
 for(let p=3;p<=13;p++){assert.equal(stagedFigurePreviewCurrent(job,p),true);assert.equal(effectiveFigureInput(job,p),staged[p-3]);}
 assert.equal(job.imageSections.length,1);clearStagedFigurePreviews(job);
 for(let p=3;p<=13;p++){assert.equal(stagedFigurePreviewCurrent(job,p),false);assert.equal(retainStagedFigurePreview(job,p,staged[p-3],options),false);}
});
