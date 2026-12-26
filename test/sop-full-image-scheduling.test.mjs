import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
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
 assert.match(controls,/\$\('save'\)\.disabled=[^;]*!readyDocument\(current\)/u);
 assert.match(part('const readyDocument=', 'async function saveRepeat('),/!awaitingImages\(j\)/u);
});
test('actual OCR session waits for the full offline package and never creates a late worker after cancellation',async()=>{
 const segment=part('async function withDocumentOCR(','function isPublicTechnicalImagePage(');
 const run=async({offline,cancel=false,replace=false})=>{
  let release,opened=0,waits=0,closed=0;
  const ready=new Promise(ok=>release=ok),controller=new AbortController(),j={doc:{}};
  const make=(open)=>({signal:controller.signal,close(){closed++;},recognize:open});
  const invoke=new Function('fullSopOffline','createDocumentOCRSession','waitForPackedOCR','openOCR','activeDocumentOCR',
   segment+'return withDocumentOCR;')(offline,make,()=>{waits++;return ready;},async()=>{opened++;return true;},new WeakMap());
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

test('actual Save button and handler admit only the OCR-ready zero-native draft without changing native completion',()=>{
 const rules=part('const finished=','const hasSourceReviewedRaster=')+part('const readyDocument=','async function saveRepeat(');
 const button=source.split('\n').find(x=>x.includes("$('save').disabled=")).split(';')[0];
 const guard=part("$('save').onclick=async()=>{","loading=true;setButtons();").split('const j=current;')[1];
 // Execute the actual app's predicates and initial click guard. No fake
 // export result: the mandatory full packaged ordinary/SOP gate separately
 // verifies actual PDF Save, protected output and re-open.
 const actual=new Function('current','loading','activeBatch','syntheticPublic','syntheticFixtureCurrent','$',rules+button+';return {disabled:$(\'save\').disabled,finished:finished(current),ready:readyDocument(current),enter:()=>{const j=current;'+guard+'return true;}};');
 const numeric={doc:{hasEnglish:false,scanIllustrations(){},sections:[{units:[]}]},sections:[],imageSections:[{}],autoOcr:true};
 const evaluate=(j,loading=false,synthetic=false,approved=true,activeBatch=null)=>{const control={};return actual(j,loading,activeBatch,synthetic,()=>approved,()=>control);};
 function check(j,save,finished=false,loading=false,synthetic=false,approved=true,activeBatch=null){
  const a=evaluate(j,loading,synthetic,approved,activeBatch);assert.equal(!a.disabled,save);assert.equal(a.enter()===true,save);assert.equal(a.finished,finished);
 }
 check(numeric,true); // same input used to be refused by both Save gates
 check({...numeric,imageSections:[]},false);
 check({...numeric,publicTechnicalImagePending:new Set([1])},false);
 check({...numeric,error:'failed'},false);
 check({...numeric,doc:{...numeric.doc,scanIllustrations:null}},false);
 check(numeric,false,false,true);
 check(numeric,false,false,false,false,true,{});
 check(numeric,false,false,false,true,false);
 const native={...numeric,doc:{...numeric.doc,hasEnglish:true,sections:[{units:[{}]}]},sections:[{}]};
 check(native,true,true);
 check({...native,imageSections:[]},false,true);
 check({...native,sections:[]},false);
});
