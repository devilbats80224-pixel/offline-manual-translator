import {assertExactRetiredAuthoredFrame} from './retired-authored-frame-fixture.mjs';
import {currentArchiveFramesFixture} from './unmounted-current-visual-draft-fixture.mjs';
import test from'node:test';
import assert from'node:assert/strict';
import {readFile} from'node:fs/promises';
import {createHash} from'node:crypto';
import {getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import packs from'../src/public-draft-result-pack.json'with{type:'json'};
import{readEarlyBundledDraft,readBundledNativeSkeleton}from'../src/reviewed-results-pack.mjs';
import{prepareAuthenticatedFullSopArchiveReading,eligibleFullSopVisualArchive,currentFullSopVisualArchiveFrame}from'../src/sop-current-visual-archive-route.mjs';
import{captureDocumentRenderGeneration,captureOrdinaryVisualQueueGeneration}from'../src/current-render-generation.mjs';
import{capturePdfPageRenderGeneration,captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave,collectVisualDraftFramesInOrder}from'../src/pdf-preview-scope.mjs';
import{composeCurrentVisualDraftPdf}from'../src/visual-draft-pdf.mjs';
import{createCurrentOrdinaryArchiveReader,commitCurrentOrdinaryArchiveFrame}from'../src/ordinary-current-archive-reader.mjs';
import{canMountCompletedArchiveBeforeNativeHydration,resolveOrdinaryArchiveMountRoute}from'../src/ordinary-archive-mount-route.mjs';
import{bindPairedReservationNativeIntent}from'../src/pdf-contextual-emphasis.mjs';
import{readCurrentOxsArchive,verifyOxsArchivePairs,verifyOxsMountedFrame,verifyOxsArchiveOutput}from'./oxs-current-archive-proof.mjs';
import atomicCatalogue from'../src/public-reconstructed-body-catalog.json'with{type:'json'};
import{publicTrailingUrlRows}from'../src/public-trailing-url-host-intent.mjs';
import{readOrdinaryCurrentUrlArchive,verifyOrdinaryUrlMountedFrame,verifyCurrentUrlSavedOutput}from'./public-url-current-archive-proof.mjs';

async function input(id){
 const p=packs.find(x=>x.id===id),pin={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(pin),{sections}=await readBundledNativeSkeleton(prior.lazySource,pin),doc={fileDigest:p.rawSHA,sections,renderComparison(){assert.fail('archive must not rerender');}},job={doc,file:{size:p.rawBytes},sections:[],imageSections:[],repairs:[],glossary:'terms'};
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 const env={job,prior,authenticated:true,defaults:true,overrides,blocked:()=>false,current:()=>true};return {p,pin,prior,job,env};
}
function publish(job,prior,proof){job.sections=proof.body;job.imageSections=proof.images;job.bundledDraftPrior=prior;job.bundledDraftRevision=prior.revision;job.reviewedPackCheck='draft';}
test('exact authenticated URL visual archive resolves real current searchable Save for the four former standalone-native-item failures',async()=>{
 for(const [id,owners] of [['foamtec-31',2],['foamtec-32',1],['foamtec-35',5],['tel-unity-drm',5]]){
  const {p,pin,prior,job,env}=await input(id),reading=prepareAuthenticatedFullSopArchiveReading(env);
  if(id==='tel-unity-drm'){assert.ok(await assertExactRetiredAuthoredFrame(p,3,prior));assert.equal(reading,null,'retired source-bound page prevents old full archive shortcut');assert.equal(eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true}),false);await assert.rejects(readOrdinaryCurrentUrlArchive({...pin,pages:p.pages,ordinary:false,authenticatedSop:true}),/current URL archive page missing/u);continue;}
  assert.ok(reading?.current(),id);publish(job,prior,reading);
  const eligible=()=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true});
  assert.equal(eligible(),true);assert.equal(await readOrdinaryCurrentUrlArchive({...pin,pages:p.pages,ordinary:false}),null);
  const a=await readOrdinaryCurrentUrlArchive({...pin,pages:p.pages,ordinary:false,authenticatedSop:true});assert.ok(a,id);
  const visual=await verifyOrdinaryUrlMountedFrame(a,{before:Buffer.from(a.f.before).toString('base64'),after:Buffer.from(a.f.after).toString('base64')});assert.equal(visual.protectedRows,owners);
  const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);const current=()=>generation.current()&&eligible();const reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
  try{
   const collected=await collectVisualDraftFramesInOrder({pageCount:p.pages,current,canRenderMissing:()=>false,render:()=>assert.fail('no render'),reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
   assert.equal(collected.workers,0);assert.equal(collected.frames.length,p.pages);
   const output=await composeCurrentVisualDraftPdf({frames:collected.frames,sourceSHA:p.rawSHA,current});assert.equal(output.visualDraft,true);assert.equal(output.saveVerified,false);
   const reopened=await verifyCurrentUrlSavedOutput(a,output.bytes,{verifyNative:()=>assert.fail('valid explicit visual draft must not use native fallback')});assert.equal(reopened.route,'visual');assert.equal(reopened.protectedRows,owners);assert.equal(reopened.rows,a.f.rows.length);
   // The previous strict-native oracle demanded one standalone URL item.
   // The current exact visual archive has the known URL inside its precise
   // searchable approved instruction, not a separately native-painted URL.
   const known=publicTrailingUrlRows(p.rawSHA)[0],original=a.body.lines.find(s=>createHash('sha256').update(s).digest('hex')===known.sourceSHA);assert.ok(known&&original);
   const literal=original.match(/https?:\/\/[^\s]+$/u)?.[0];assert.ok(literal);
   const t=getDocument({data:new Uint8Array(output.bytes),verbosity:VerbosityLevel.ERRORS});try{const doc=await t.promise,page=await doc.getPage(2),raw=await page.getTextContent();assert.equal(raw.items.filter(x=>x.str===literal).length,0,'old standalone native URL gate rejects actual visual-only source archive');}finally{await t.destroy();}
  }finally{reservation.release();}
 }
});

test('Fo10 exact current reading source admits one private current archive mount before native hydration; native BOM roles stay strict',async()=>{
 const {p,prior,job,env}=await input('foamtec-10'),reading=prepareAuthenticatedFullSopArchiveReading(env);assert.ok(reading?.current());publish(job,prior,reading);
 const eligible=()=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true});
 const generation=captureOrdinaryVisualQueueGeneration(job,()=>['terms']);assert.ok(generation);
 const reader=createCurrentOrdinaryArchiveReader({eligible,captureLease:(j,page)=>{const g=capturePdfPageRenderGeneration(j,page,undefined,{figureRevision:()=>['terms']});return ()=>generation.current()&&g?.current()===true;}});
 const q={generation,frames:new Map(),complete:new Set(),attempted:new Set(),pageEvidence:new Map()};
 const f=await reader.read(job,1);assert.ok(f?.current());assert.ok(commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame:f,page:1,body:job.sections[0],image:job.imageSections[0]}));
 assert.equal(canMountCompletedArchiveBeforeNativeHydration({queue:q,page:1,body:job.sections[0],image:job.imageSections[0],current:()=>true}),true);
 assert.equal(resolveOrdinaryArchiveMountRoute({frame:f,page:1,body:job.sections[0],image:job.imageSections[0],nativeProofRequested:true}),'strict-native-probe');
 assert.equal(f.archiveReceipt.paintAuthority,false);assert.equal(f.archiveReceipt.saveAuthority,false);
 for(const id of ['foamtec-11','foamtec-17']){const b=await input(id);assert.equal(prepareAuthenticatedFullSopArchiveReading(b.env),null,id);publish(b.job,b.prior,b.prior);assert.equal(eligibleFullSopVisualArchive({job:b.job,prior:b.prior,authenticated:true,defaults:true}),false,id);}
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function mountOrdinaryVisualCompletionFrame'),end=app.indexOf('function refreshPdfPreviewProgress',start),mount=app.slice(start,end);assert.match(mount,/stage\.dataset\.visualDraftSnapshot='true'/);
 const runner=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(runner,/ordinary:!isSop,authenticatedSop:isSop/);assert.match(runner,/if\(cleanExpected\)\{const proof=await verifyCleanDerivedOutput\(cleanExpected,input,output\)/);assert.match(runner,/else if\(isFo17\)await verifyFo17Output\(output\);else if\(isBom&&!completePreparedFo11\)await verifyBomOutput\(output\)/);
});

test('actual canonical paired-reservation and atomic primary native source intents never select generic authenticated SOP archive',async()=>{
 for(const id of ['mit-lam-rainbow','rit-asml']){
  const {p,prior,job,env}=await input(id);
  if(id==='mit-lam-rainbow'){
   const sections=structuredClone(job.doc.sections);for(const s of sections)for(const [i,u] of s.units.entries())u.tr=prior.body[s.p-1].result[i];
   const section=sections[0],unit=section.units[21];
   assert.ok(bindPairedReservationNativeIntent({sections,section,unit,ordinal:22,revision:()=>0,current:()=>true,edition:p.rawSHA})?.current());
  }else{
   const matching=atomicCatalogue.filter(g=>g.edition===p.rawSHA&&g.page===7&&g.semanticRole==='reticle-unload-ui-pair-v1');
   assert.equal(matching.length,1);assert.equal(matching[0].primaryGroups[0].rows.length,2);
  }
  assert.equal(prepareAuthenticatedFullSopArchiveReading(env),null,id);
  publish(job,prior,prior);
  assert.equal(eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true}),false,id);
 }
});

test('authenticated exact OXS archive retains all approved lockout/source-photo and searchable visual-only output',async()=>{
 const {p,prior,job,env}=await input('tel-oxs-appnote'),reading=prepareAuthenticatedFullSopArchiveReading(env);assert.ok(reading?.current());publish(job,prior,reading);
 const a=await readCurrentOxsArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages});
 const pairs=rows=>Object.fromEntries(rows.map((r,i)=>[i+1,{source:r.lines,target:r.result}]));
 assert.equal(verifyOxsArchivePairs(pairs(reading.body),a.body,'body'),73);assert.equal(verifyOxsArchivePairs(pairs(reading.images),a.images,'image'),19);
 const eligible=()=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true}),generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);
 const current=()=>generation.current()&&eligible(),reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
 try{
 const gathered=await collectVisualDraftFramesInOrder({pageCount:p.pages,current,canRenderMissing:()=>false,render:()=>assert.fail('no render'),reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
 assert.equal(gathered.workers,0);assert.equal(gathered.frames.length,7);
 const f=gathered.frames[2];assert.deepEqual(await verifyOxsMountedFrame(a,{before:Buffer.from(f.originalPNG).toString('base64'),after:Buffer.from(f.png).toString('base64')}),{protectedRows:9,rows:14});
 const output=await composeCurrentVisualDraftPdf({frames:gathered.frames,sourceSHA:p.rawSHA,current});assert.equal(output.saveVerified,false);
 assert.deepEqual(await verifyOxsArchiveOutput(a,output.bytes),{rows:92,protectedRows:36,pages:7});
 }finally{reservation.release();}
});

test('exact Utah/Arizona previously mounted private source frames are immediately reusable by authenticated visual-only Save',async()=>{
 for(const id of ['kla-tencor-utah','kla-arizona-p15']){
  const {p,prior,job,env}=await input(id),reading=prepareAuthenticatedFullSopArchiveReading(env);assert.ok(reading?.current());publish(job,prior,reading);
  const eligible=()=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true});assert.equal(eligible(),true);
  const generation=captureOrdinaryVisualQueueGeneration(job,()=>['terms']);assert.ok(generation);
  let reads=0;const reader=createCurrentOrdinaryArchiveReader({eligible,captureLease:()=>()=>generation.current(),readReceipt:async(...args)=>{
   reads++;const {readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs');return readBundledCompletedVisualFrame(...args);
  }});
  const q={generation,frames:new Map(),complete:new Set(),attempted:new Set(),pageEvidence:new Map()};
  for(let page=1;page<=p.pages;page++){const f=await reader.read(job,page);assert.ok(commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame:f,page,body:job.sections[page-1],image:job.imageSections[page-1]}));}
  const gathered=await collectVisualDraftFramesInOrder({pageCount:p.pages,current:()=>generation.current()&&eligible(),canRenderMissing:()=>false,render:()=>assert.fail('no repeat renderer'),reuse:(page,workCurrent)=>{const f=q.frames.get(page);return workCurrent()&&currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
  assert.equal(gathered?.workers,0);assert.equal(gathered.frames.length,p.pages);assert.equal(reads,p.pages);
  assert.ok(gathered.frames.every((f,i)=>f===q.frames.get(i+1)&&f.sourceSHA===p.rawSHA&&f.paintAuthority===false&&f.saveAuthority===false));
 }
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');const save=app.slice(app.indexOf('async function exportResult('),app.indexOf('const visualCandidate='));
 assert.match(save,/if\(preparedNative&&\(!preparedNative\.preparedNativeCurrent\|\|compareJob===j&&\$\(\x27pdf-compare-stage\x27\)\.dataset\.ready===\x27true\x27&&\$\(\x27pdf-compare-stage\x27\)\.dataset\.preparedNativeSHA===preparedNative\.preparedNativeSHA&&\$\(\x27pdf-compare-stage\x27\)\.dataset\.updating!==\x27true\x27\)&&current\(\)&&reservation\.current\(\)&&!\(fullSopOffline&&authenticatedSopVisualArchiveEligible\(j\)\)\)/u);
 assert.match(save,/currentFullSopVisualArchiveFrame\(mounted,\{job:j,page\}\)\)return mounted/u);
});

test('complete mounted exact archive Save click preserves source identities rather than hydrating and rewriting all native pages',async()=>{
 const {currentCompleteInstalledArchiveFrames}=await import('../src/sop-current-visual-archive-route.mjs');
 const sourceApp=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 for(const id of ['kla-tencor-utah','kla-arizona-p15']){
  const {p,prior,job,env}=await input(id),reading=prepareAuthenticatedFullSopArchiveReading(env);assert.ok(reading?.current());publish(job,prior,reading);
  const generation=captureOrdinaryVisualQueueGeneration(job,()=>['terms']);let active=true,reads=0;const current=()=>active&&generation.current();
  const reader=createCurrentOrdinaryArchiveReader({eligible:()=>true,captureLease:()=>current,readReceipt:async(...args)=>{reads++;const {readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs');return readBundledCompletedVisualFrame(...args);}});
  const q={doc:job.doc,generation,frames:new Map(),complete:new Set(),attempted:new Set(),pageEvidence:new Map()};
  for(let page=1;page<=p.pages;page++){const frame=await reader.read(job,page);assert.ok(commitCurrentOrdinaryArchiveFrame({reader,queue:q,frame,page,body:job.sections[page-1],image:job.imageSections[page-1]}));}
  const actualGuard=currentArchiveFramesFixture(sourceApp,{queue:new WeakMap([[job,q]]),reader,jobs:[job]});
  const frames=currentCompleteInstalledArchiveFrames({job,queue:q,prior,current});assert.deepEqual(actualGuard(job,current),frames);assert.equal(frames.length,p.pages);assert.ok(frames.every((f,i)=>q.frames.get(i+1)===f));assert.equal(reads,p.pages);
  const holds=[],onHold=(reason,page)=>holds.push([reason,page]);
  q.complete.delete(1);assert.equal(currentCompleteInstalledArchiveFrames({job,queue:q,prior,current,onHold}),null);assert.deepEqual(holds.pop(),['page-incomplete',1]);assert.equal(actualGuard(job,current),null);q.complete.add(1);
  q.strictPreviewPages=new Map([[1,true]]);assert.equal(currentCompleteInstalledArchiveFrames({job,queue:q,prior,current,onHold}),null);assert.deepEqual(holds.pop(),['strict-page',1]);q.strictPreviewPages.clear();
  const f=q.frames.get(1);q.frames.set(1,{...f});assert.equal(currentCompleteInstalledArchiveFrames({job,queue:q,prior,current,onHold}),null);assert.deepEqual(holds.pop(),['frame-brand',1]);q.frames.set(1,f);
  const output=await composeCurrentVisualDraftPdf({frames,sourceSHA:p.rawSHA,current});assert.ok(output.visualDraft);assert.equal(output.pageCount,p.pages);assert.equal(output.saveVerified,false);assert.equal(reads,p.pages);
  active=false;assert.equal(currentCompleteInstalledArchiveFrames({job,queue:q,prior,current}),null);assert.equal(actualGuard(job,current),null);
 }
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),click=app.slice(app.indexOf("$('save').onclick=async()=>"),app.indexOf('let draftHandoff=null')+2500);
 assert.match(click,/if\(current\?\.lazyDraftPrior&&!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf\?\.current\(\)&&!currentCompleteArchiveFrames\(current,/u);assert.match(click,/completeReadOnlyPdf=activeBatch\?\.multiDocument&&!documentWorkActive\(selectedOrdinaryJob\)\?currentReadOnlyCompletePdfSave\(selectedOrdinaryJob,/u);assert.ok(click.indexOf('if(mixedCompletePlan?.held)')<click.indexOf('if(current?.lazyDraftPrior'));assert.match(click,/if\(mixedCompletePlan\?\.held\)\{[^]*?else\{[^{}]*return;\}/u);
 const exp=app.slice(app.indexOf('async function exportResult('),app.indexOf('const visualCandidate='));
 assert.match(exp,/const completedArchive=currentCompleteArchiveFrames\(j,/u);assert.ok(exp.indexOf('const completedArchive=')<exp.indexOf('const preparedNative='));
});
