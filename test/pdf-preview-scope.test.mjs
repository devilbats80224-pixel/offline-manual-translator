import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfPreviewSections, getPdfPreviewOutput} from '../src/pdf-preview-scope.mjs';

test('first and last pages only re-layout the chosen section; download still has all pages',()=>{
 const sections=[{p:1},{p:2},{p:3}];
 assert.deepEqual(pdfPreviewSections(sections,1),[sections[0]]);
 assert.deepEqual(pdfPreviewSections(sections,3),[sections[2]]);
 assert.deepEqual(pdfPreviewSections(sections,null),sections);
 assert.throws(()=>pdfPreviewSections(sections,6),RangeError);
});
test('same rendered page reuses a pending result without warming all pages; updates invalidate safely',async()=>{
 const requests=[];
 const source={export:async (images,repairs,p)=>{requests.push(p);return {p};}};
 const j={doc:source,sections:[{p:1},{p:2}],imageSections:[],repairs:[]};
 assert.deepEqual(await Promise.all([getPdfPreviewOutput(j,1),getPdfPreviewOutput(j,1),getPdfPreviewOutput(j,2)]),[{p:1},{p:1},{p:2}]);
 assert.deepEqual(await getPdfPreviewOutput(j,1),{p:1});
 assert.deepEqual(requests,[1,2]);
 j.repairs=[{page:1}];await getPdfPreviewOutput(j,1);
 assert.deepEqual(requests,[1,2,1]);
});

test('direct previews use one paint for the same page, reopen without PDF and invalidate after OCR',async()=>{
 const calls=[],scope=await import('../src/pdf-preview-scope.mjs');
 const j={doc:{sections:[{p:1},{p:2}],export:async (im,re,p,cs)=>{
  assert.equal(cs.length,2);calls.push([p,im[p-1]]);
  return {blob:null,direct:true,p};
 }},sections:[{p:1},{p:2}],imageSections:[],repairs:[]};
 const allocate=()=>[{},{}];
 const one=await scope.getPdfDirectPreview(j,1,allocate);
 assert.equal((await scope.getPdfDirectPreview(j,1,allocate)).canvases,one.canvases);
 await scope.getPdfDirectPreview(j,2,allocate);
 assert.equal((await scope.getPdfDirectPreview(j,1,allocate)).canvases,one.canvases);
 j.imageSections[0]={imageReview:true};
 assert.notEqual((await scope.getPdfDirectPreview(j,1,allocate)).canvases,one.canvases);
 assert.deepEqual(calls,[[1,undefined],[2,undefined],[1,j.imageSections[0]]]);
 scope.clearPdfDirectPreview(j);
 assert.equal((await scope.getPdfDirectPreview(j,1,allocate)).pdf.direct,true);
 assert.equal(calls.length,4);
});
test('rapid navigation drops stale queued work, retains last page, and allows rotated fallback',async()=>{
 const calls=[],scope=await import('../src/pdf-preview-scope.mjs');
 let release;
 const gate=new Promise(r=>{release=r;});
 const j={doc:{sections:[{p:1},{p:2},{p:3}],export:async (im,re,p)=>{
  calls.push(p);if(p===1)await gate;
  return p===3?null:{direct:true};
 }},sections:[{p:1},{p:2},{p:3}],imageSections:[],repairs:[]};
 const allocate=()=>[{},{}];
 const one=scope.getPdfDirectPreview(j,1,allocate);
 await Promise.resolve();
 const two=scope.getPdfDirectPreview(j,2,allocate);
 const three=scope.getPdfDirectPreview(j,3,allocate);
 release();assert.equal((await one).pdf.direct,true);
 assert.equal(await two,null);assert.equal(await three,null);
 assert.deepEqual(calls,[1,3]);
});

test('a geometry-verified wordmark paints on the first frame and does not repaint on receipt arrival',async()=>{
 const {getPdfDirectPreview,getPdfPreviewOutput}=await import('../src/pdf-preview-scope.mjs');
 const calls=[],mark={imageAnchor:[220,636,389,718],verifiedWordmark:true};
 const job={doc:{sections:[{p:1}],export:async(notes,repairs,p,canvases)=>{
  calls.push(notes[p-1]);
  return {direct:Boolean(canvases)};
 }},sections:[{p:1}],verifiedFigurePreview:new Map([[1,mark]]),imageSections:[],repairs:[]};
 const first=await getPdfDirectPreview(job,1,()=>[{},{}]);
 assert.equal(calls[0],mark);
 job.imageSections[0]={...mark,lines:['original'],result:['translated']};
 assert.equal(await getPdfDirectPreview(job,1,()=>[{},{}]),first);
 await getPdfPreviewOutput(job,1);
 assert.deepEqual(calls,[mark,mark]);
});

test('committed SOP page invalidates an original-only preview even when image readiness has not changed',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {staleOriginalPdfPreview}=await import('../src/pdf-preview-scope.mjs');
 const raw=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const actual=raw.slice(raw.indexOf('function refreshPdfPreviewProgress('),raw.indexOf('function offerProgressivePreview('));
 const prior=actual.replace('staleOriginalPdfPreview(j,page,stage.dataset,imageOnlyPreviewCurrent)||','');
 assert.notEqual(prior,actual);
 const job={doc:{sections:[{p:1},{p:2},{p:3}]},sections:[]};
 const stage={dataset:{ready:'true',page:'3',imagesReady:'true',renderPath:'local-region-original'}};
 const select={value:'3'},note={textContent:''};
 function invoke(source){
  const paints=[];
  const refresh=new Function('compareJob','syncPdfPreviewOptions','$','previewPageWaitingForImages','renderComparisonPage','previewPartial','staleOriginalPdfPreview','imageOnlyPreviewCurrent',source+'\nreturn refreshPdfPreviewProgress;')
   (job,()=>{},id=>({'pdf-compare-page':select,'pdf-compare-stage':stage,'pdf-compare-note':note}[id]),()=>false,x=>paints.push(x),()=>'',staleOriginalPdfPreview,()=>false);
  refresh(job);return paints;
 }
 assert.deepEqual(invoke(actual),[]);
 job.sections[0]={lines:['other completed page']};assert.deepEqual(invoke(actual),[]);
 job.sections[2]={lines:['Notes'],result:['注意事項']};
 assert.deepEqual(invoke(prior),[],'RED: old refresh misses committed source while imagesReady remains true');
 assert.deepEqual(invoke(actual),[{preserveVisible:true,background:true}]);
 stage.dataset.updating='true';assert.deepEqual(invoke(actual),[],'do not duplicate an in-flight paint');
 delete stage.dataset.updating;stage.dataset.renderPath='direct';assert.deepEqual(invoke(actual),[]);
});
test('deferred original-only view rechecks committed page, current navigation and document generation',async()=>{
 const {originalPdfPreviewDisposition,hasCommittedPdfPreviewPage}=await import('../src/pdf-preview-scope.mjs');
 const doc={sections:[{p:1},{p:2},{p:3}]},job={doc,sections:[]};
 let resolve,currentTicket=1,currentJob=job;
 const source=()=>({job,sourceDoc:doc,page:3,ticket:1,currentTicket,currentJob});
 assert.equal(originalPdfPreviewDisposition(source()),'original');
 const pending=new Promise(r=>{resolve=r;}).then(()=>originalPdfPreviewDisposition(source()));
 job.sections[2]={lines:['Notes'],result:['注意事項']};resolve();
 assert.equal(await pending,'rerender');
 assert.equal(hasCommittedPdfPreviewPage(job,3),true);assert.equal(hasCommittedPdfPreviewPage(job,2),false);
 currentTicket=2;assert.equal(originalPdfPreviewDisposition(source()),'discard');
 currentTicket=1;currentJob={...job};assert.equal(originalPdfPreviewDisposition(source()),'discard');
 currentJob=job;job.doc={sections:doc.sections};assert.equal(originalPdfPreviewDisposition(source()),'discard');
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(raw,/!hasCommittedPdfPreviewPage\(j,p,imageOnlyPreviewCurrent\)&&j\.doc\.regionCanvas/);
 assert.match(raw,/const disposition=originalPdfPreviewDisposition\([^\n]+\);\s*if\(disposition!==['"]original['"]\)\{\s*original\.width=original\.height=0;\s*if\(disposition===['"]rerender['"]\)void renderComparisonPage/);
});

test('zero-native image-only page switches from original SOP region to current image preview, never on unrelated or stale receipt',async()=>{
 const {hasCommittedPdfPreviewPage,staleOriginalPdfPreview,originalPdfPreviewDisposition}=await import('../src/pdf-preview-scope.mjs');
 const doc={hasEnglish:false,sections:[{p:1,units:[]},{p:2,units:[]}]},job={doc,sections:[],imageSections:[{label:'PDF 第 1 頁 · 圖片辨識待校（1 段）'}]};
 let current=false;const imageCurrent=(j,p)=>j===job&&p===1&&current;
 const args={job,sourceDoc:doc,page:1,ticket:1,currentTicket:1,currentJob:job,imageCurrent};
 assert.equal(hasCommittedPdfPreviewPage(job,1,imageCurrent),false);
 assert.equal(originalPdfPreviewDisposition(args),'original');
 current=true;
 assert.equal(hasCommittedPdfPreviewPage(job,1,imageCurrent),true);
 assert.equal(staleOriginalPdfPreview(job,1,{renderPath:'local-region-original'},imageCurrent),true);
 assert.equal(originalPdfPreviewDisposition(args),'rerender');
 assert.equal(hasCommittedPdfPreviewPage(job,2,imageCurrent),false);
 current=false;
 assert.equal(originalPdfPreviewDisposition(args),'original');
 assert.equal(originalPdfPreviewDisposition({...args,currentTicket:2}),'discard');
});
