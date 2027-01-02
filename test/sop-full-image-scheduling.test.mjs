import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {currentPdfPreviewRecognitionPage,subscribePdfPreviewRecognitionPriority,notePdfPreviewRecognitionDeferred} from '../src/pdf-preview-scope.mjs';
const source=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
const part=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a,start);return source.slice(a,b);};
const review=part('const automaticImageReview=','const readyDocument=');
const readiness=part('const ocrReady=','const previewReadyCount=');
function actual(fullSopOffline,__LITE__=false){
 return new Function('fullSopOffline','__LITE__','bulkClaimAt','graphicSourceUnknownAt',
  review+readiness+'return {fullSopDocumentImageReview,automaticImageReview,awaitingImages,ocrReady};')(
  fullSopOffline,__LITE__,(j,p)=>j.claims?.includes(p)?[1]:[],(edition,p)=>edition==='unknown'&&p===2?1:0);
}
const job=(props={})=>({doc:{scanIllustrations(){},illustratedPages:[2],hasEnglish:true,sections:[{p:1},{p:2}],...props},imageSections:[]});
test('manual-start authenticated full SOP schedules full local images, never focus or ordinary auto-start by proxy',()=>{
 const full=actual(true),ordinary=actual(false),j=job();
 assert.equal(full.fullSopDocumentImageReview(j,2),true);
 for(const page of [0,null,-1,1.5,'2'])assert.equal(full.fullSopDocumentImageReview(j,page),false);
 assert.equal(ordinary.fullSopDocumentImageReview(j,2),false);
 assert.equal(actual(true,true).fullSopDocumentImageReview(j,2),false);
 assert.equal(full.fullSopDocumentImageReview(job({illustratedPages:[]}),2),false);
 assert.equal(full.fullSopDocumentImageReview({...job({illustratedPages:[]}),claims:[2]},2),true);
 assert.equal(full.fullSopDocumentImageReview(job({illustratedPages:[],fileDigest:'unknown'}),2),true);
 assert.equal(full.fullSopDocumentImageReview(job({scanIllustrations:null}),2),false);
 const add=part('async function addOne(','async function addFiles(');
 assert.match(add,/if\(fullSopDocumentImageReview\(j,fullSopPage\)\)j\.autoOcr=true;/u);
 const files=part('async function addFiles(','function queuePublicMaintenance(');
 assert.match(files,/const automatic=!fullSopOffline&&/u);
 assert.match(files,/if\(fullSopOffline\)return added\[0\]/u);
 const receiver=part('if(fullSopReceiver&&!syntheticPublicChild','// This receiver is enabled only');
 assert.match(receiver,/addFiles\(\[file\],\{fullSopPage:page\}\)/u);
 assert.match(receiver,/addFiles\(\[file\],\{nativeHostPreview:hostNativeReproof\}\)/u);
});
test('body complete alone cannot release Save before all image pages and pending source checks settle',()=>{
 const full=actual(true),j=job();j.autoOcr=full.fullSopDocumentImageReview(j,1);j.sections=j.doc.sections.slice();
 assert.equal(full.awaitingImages(j),true);j.imageSections.push({});assert.equal(full.awaitingImages(j),true);
 j.imageSections.push({});j.publicTechnicalImagePending=new Set([2]);assert.equal(full.awaitingImages(j),true);
 j.publicTechnicalImagePending.clear();assert.equal(full.ocrReady(j),true);assert.equal(full.awaitingImages(j),false);
 const controls=part('function setButtons()','function showQueue()');
 assert.match(controls,/\$\('save'\)\.disabled=!documentSaveAvailable\(current\)/u);
 assert.match(part('function documentSaveAvailable(','async function reserveDocumentExport('),/readyDocument\(job\)/u);
 assert.match(part('const readyDocument=', 'async function saveRepeat('),/!awaitingImages\(j\)/u);
});
test('actual OCR session waits for the full offline package and never creates a late worker after cancellation',async()=>{
 const segment=part('async function withDocumentOCR(','function isPublicTechnicalImagePage(');
 const run=async({offline,cancel=false,replace=false})=>{
  let release,opened=0,waits=0,closed=0;
  const ready=new Promise(ok=>release=ok),controller=new AbortController(),j={doc:{}};
  const make=(open)=>({signal:controller.signal,close(){closed++;},recognize:open,failure:()=>null});
  const invoke=new Function('fullSopOffline','createDocumentOCRSession','waitForPackedOCR','openOCR','activeDocumentOCR','currentPdfPreviewRecognitionPage','subscribePdfPreviewRecognitionPriority','notePdfPreviewRecognitionDeferred','cancelled','syntheticPublic','recordOrdinaryFigureFailure',
   segment+'return withDocumentOCR;')(offline,make,()=>{waits++;return ready;},async()=>{opened++;return true;},new WeakMap(),currentPdfPreviewRecognitionPage,subscribePdfPreviewRecognitionPriority,notePdfPreviewRecognitionDeferred,false,false,()=>{});
  const done=invoke(j,controller.signal,scope=>scope.recognize());
  await Promise.resolve();
  if(offline)assert.equal(opened,0);
  if(cancel)controller.abort();if(replace)j.doc={};release();
  if(cancel||replace)await assert.rejects(done,{name:'AbortError'});else assert.equal(await done,true);
  return {opened,waits,closed};
 };
 assert.deepEqual(await run({offline:true}),{opened:1,waits:1,closed:1});
 assert.deepEqual(await run({offline:true,cancel:true}),{opened:0,waits:1,closed:1});
 assert.deepEqual(await run({offline:true,replace:true}),{opened:0,waits:1,closed:1});
 assert.deepEqual(await run({offline:false}),{opened:1,waits:0,closed:1});
});

test('actual Save button and reservation admit only the OCR-ready zero-native draft without changing native completion',async()=>{
 const rules=part('function strictNativePreparationReady(','function scheduleStrictNativePreviewPreparation(')+part('const finished=','const hasSourceReviewedRaster=')+part('const readyDocument=','async function saveRepeat(');
 const button=source.split('\n').find(x=>x.includes("$('save').disabled=")).split(';')[0];
 const reservation=part('function documentSaveAvailable(','function setButtons()');
 // Actual predicates and ordinary reservation; the real packaged lane
 // separately verifies PDF Save, protected output and re-open.
 const {captureOutputCoverageContext,outputCoverageCurrent}=await import('../src/upload-coverage.mjs');
 const actual=new Function('current','loading','running','activeBatch','queuedExport','syntheticPublic','syntheticFixtureCurrent','$','jobs','nativeSelectionEpoch','coverageRevision','captureOutputCoverageContext','outputCoverageCurrent',rules+reservation+button+";return {disabled:$(\'save\').disabled,finished:finished(current),ready:readyDocument(current),enter:reserveDocumentExport};");
 const numeric={doc:{hasEnglish:false,scanIllustrations(){},sections:[{units:[]}]},sections:[],imageSections:[{}],autoOcr:true};
 const evaluate=(j,loading=false,synthetic=false,approved=true,queuedExport=null)=>{const control={};return actual(j,loading,null,null,queuedExport,synthetic,()=>approved,()=>control,[j],0,()=>[],captureOutputCoverageContext,outputCoverageCurrent);};
 async function check(j,save,finished=false,loading=false,synthetic=false,approved=true,queuedExport=null){
  const a=evaluate(j,loading,synthetic,approved,queuedExport);assert.equal(!a.disabled,save);assert.equal((await a.enter())?.job===j,save);assert.equal(a.finished,finished);
 }
 await check(numeric,true);
 await check({...numeric,imageSections:[]},false);
 await check({...numeric,publicTechnicalImagePending:new Set([1])},false);
 await check({...numeric,error:'failed'},false);
 await check({...numeric,doc:{...numeric.doc,scanIllustrations:null}},false);
 await check(numeric,false,false,true);
 await check(numeric,false,false,false,false,true,{});
 await check(numeric,false,false,false,true,false);
 const native={...numeric,doc:{...numeric.doc,hasEnglish:true,sections:[{units:[{text:'source'}]}]},sections:[{}]};
 await check(native,true,true);
 await check({...native,imageSections:[]},false,true);
 await check({...native,sections:[]},false);
});

test('manual start leaves the same real graphic review eligible as automatic start',()=>{
 const add=part('async function addOne(','async function addFiles(');
 const independent=add.indexOf('j.autoOcr=automaticImageReview(j);'),automatic=add.indexOf('if(automatic){');assert.ok(independent>=0&&automatic>independent,'manual import must schedule eligible figure OCR');
 const full=actual(false),j=job();j.autoOcr=full.automaticImageReview(j);assert.equal(j.autoOcr,true);assert.equal(full.awaitingImages(j),true);
});

test('current exact reviewed photo and wordmark plan is common to both import modes; mixed wordmark page remains pending',()=>{
 const add=part('async function addOne(','async function addFiles(');assert.match(add,/exactReviewedRawPhotoProof\(\{source:j.doc.publicManual,origin:readOrdinaryPublicLayoutOrigin\(j.doc,file\)\}\)/u);const install=add.indexOf('if(standardDefaults&&j.autoOcr&&!j.doc.scannedPages?.length)await installReviewedFigures();'),automatic=add.indexOf('if(automatic){');assert.ok(install>=0&&automatic>install);assert.match(add,/reviewed\.wordmarks\]\.filter\(\(\[p,m\]\)=>reviewedWordmarkPageMaySkipScan/u);
});
