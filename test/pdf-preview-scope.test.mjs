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
  const refresh=new Function('compareJob','syncPdfPreviewOptions','$','previewPageWaitingForImages','renderComparisonPage','previewPartial','staleOriginalPdfPreview','imageOnlyPreviewCurrent','__LITE__','current','pdfPreviewSaveReserved','hasSourceReviewedRaster','activeGlossary','prepareOrdinaryAdaptivePreviewCover','claimChangedPreviewRepair','currentNativeCompletionNoteFor','matchMedia',source+'\nreturn refreshPdfPreviewProgress;')
   (job,()=>{},id=>({'pdf-compare-page':select,'pdf-compare-stage':stage,'pdf-compare-note':note}[id]),()=>false,x=>paints.push(x),()=>'',staleOriginalPdfPreview,()=>false,false,job,()=>false,()=>false,()=>job.glossary,()=>null,()=>false,()=>'',()=>({matches:false}));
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

test('revoked reviewed damaged proof never returns cached native frame or commits its old generation',async()=>{
 const {getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 let coverLive=true,physicalLive=true,calls=0,getters=0;
 const cover=Object.freeze({current:()=>coverLive});
 const j={doc:{sections:[{p:1}],export:async (_im,_re,p,_cs,options)=>{
  calls++;return options.nativeReviewedDamagedCover===cover?{direct:true,p,nativeReviewedDamagedCurrent:()=>physicalLive}:{direct:true,p};
 }},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
 const alloc=()=>[{},{}],opts={nativeScopedPreview:true,nativeReviewedDamagedCover:cover};
 const first=await getPdfDirectPreview(j,1,alloc,opts);assert.equal(first.pdf.nativeReviewedDamagedCurrent(),true);
 assert.equal(await getPdfDirectPreview(j,1,alloc,opts),first);assert.equal(calls,1);
 coverLive=false;assert.equal(first.generation.current(),false);
 const next=await getPdfDirectPreview(j,1,alloc,opts);assert.notEqual(next,first);assert.equal(next.pdf.nativeReviewedDamagedCurrent,undefined);assert.equal(calls,2);
 coverLive=true;assert.equal(first.generation.current(),false);
 const fake={};Object.defineProperty(fake,'current',{get(){getters++;throw Error('getter');}});
 assert.equal(await getPdfDirectPreview(j,1,alloc,{nativeScopedPreview:true,nativeReviewedDamagedCover:fake}),next);assert.equal(getters,0);
 physicalLive=false;assert.equal(next.generation.current(),true,'ordinary fallback is not governed by damaged proof');
});

test('unchanged explicit damaged cover reuses the exact private registration; drift remints only through new proof',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=source.indexOf('const reviewedDamagedBodyViews='),b=source.indexOf('function clearMainBodyProjection(',a);assert.ok(a>=0&&b>a);
 let views=0,registrations=0,valid=true,registered=null,revoked=false;
 const body={label:'p1'},section={label:'p1',p:1},paragraphs=new WeakMap(),splits=new WeakMap([[body,[{}]]]);
 const j={sections:[body],doc:{sections:[section],nativeReviewedDamagedBodyViewCurrent:(b,v)=>{if(!valid)revoked=true;return !revoked&&b===body&&v===registered;},registerNativeReviewedDamagedBodyView:(b,v)=>{assert.equal(b,body);registrations++;registered=v;revoked=false;return true;}}};
 const main=()=>{views++;return {groups:[],splitGroups:[{members:[{}]}],current:()=>valid};};
 const coverFor=new Function('mainBodyProjection','nativeParagraphReadings','nativeSplitClipReadings',source.slice(a,b)+'\nreturn prepareReviewedDamagedExportCover;')(main,paragraphs,splits);
 const one=coverFor(j,1);assert.ok(one?.current());assert.equal(coverFor(j,1),one);assert.equal(views,1);assert.equal(registrations,1);
 valid=false;assert.equal(one.current(),false);valid=true;assert.equal(one.current(),false);
 const next=coverFor(j,1);assert.ok(next?.current());assert.notEqual(next,one);assert.equal(views,2);assert.equal(registrations,2);
 paragraphs.set(body,[{}]);assert.equal(next.current(),false);assert.equal(coverFor(j,1),null);
});

test('adaptive-only and combined direct preview generation are sticky and bind committed canvases',async()=>{
 const {getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 const {bindCommittedRenderFrame,committedRenderFrameCurrent}=await import('../src/current-render-generation.mjs');
 for(const combined of [false,true]){
  let adaptiveLive=true,damagedLive=true,coverLive=true,calls=0;
  const adaptive=Object.freeze({current:()=>coverLive}),damaged=Object.freeze({current:()=>true});
  const j={doc:{sections:[{p:1}],export:async(_im,_re,p,_cs,options)=>{calls++;return {direct:true,p,...(options.nativeOrdinaryAdaptiveCover===adaptive?{nativeOrdinaryAdaptiveCurrent:()=>adaptiveLive}:{}),...(combined&&options.nativeReviewedDamagedCover===damaged?{nativeReviewedDamagedCurrent:()=>damagedLive}:{})};}},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
  const opts={nativeScopedPreview:true,nativeOrdinaryAdaptiveCover:adaptive,...(combined?{nativeReviewedDamagedCover:damaged}:{})},alloc=()=>[{},{}];
  const first=await getPdfDirectPreview(j,1,alloc,opts);bindCommittedRenderFrame(first.canvases[1],first.generation);assert.equal(committedRenderFrameCurrent(first.canvases[1]),true);
  adaptiveLive=false;assert.equal(first.generation.current(),false);adaptiveLive=true;assert.equal(committedRenderFrameCurrent(first.canvases[1]),false);
  const fresh=await getPdfDirectPreview(j,1,alloc,opts);assert.notEqual(fresh,first);assert.equal(calls,2);
  const original=fresh.pdf.nativeOrdinaryAdaptiveCurrent;fresh.pdf.nativeOrdinaryAdaptiveCurrent=()=>true;assert.equal(fresh.generation.current(),false);fresh.pdf.nativeOrdinaryAdaptiveCurrent=original;assert.equal(fresh.generation.current(),false);
  if(combined){const both=await getPdfDirectPreview(j,1,alloc,opts);damagedLive=false;assert.equal(both.generation.current(),false);damagedLive=true;assert.equal(both.generation.current(),false);}
  coverLive=false;assert.equal(first.generation.current(),false);
 }
});

test('normal direct frame is visible before exact optional worker receipt; one current upgrade and no prior owner loss',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 for(const mode of ['ready','refused','loses-prior','held-fallback','held-loses-prior','stale','foreign']){
  let revision=null,notify,notifications=0,calls=0,settled=false;
  const owner={rowId:0,source:'prior owner',translation:'原位',boxes:[[1,1,2,2]]};
  const next={rowId:1,source:'next owner',translation:'新譯文',boxes:[[4,4,5,5]]};
  const exactToken=Object.freeze({}),originalDoc={sections:[{p:1}],nativeNormalPreviewRevision:()=>revision,nativeNormalPreviewOutcome:(_p,r)=>r===exactToken?(mode.startsWith('held-')?'held':'reviewed'):null,nativeNormalPreviewApplied:(_p,r,pdf)=>r===exactToken&&pdf.applied===true,
   async export(_im,_rep,p,canvases,control){
    calls++;assert.equal(p,1);assert.equal(canvases.length,2);assert.equal(typeof control.nativeNormalPreviewReady,'function');
    const advanced=control.nativeNormalPreviewRevision===exactToken;
    if(!advanced)notify=control.nativeNormalPreviewReady;
    return {direct:true,applied:advanced&&mode!=='refused'&&!mode.startsWith('held-'),nativeRegion:{placements:advanced?(['loses-prior','held-loses-prior'].includes(mode)?[next]:[owner,next]):[owner]}};
   }};
  const job={doc:originalDoc,sections:[{p:1}],imageSections:[],repairs:[]},allocate=()=>[{},{}],opts={nativeNormalPreviewReady:()=>notifications++};
  const original=await scope.getPdfDirectPreview(job,1,allocate,opts);settled=true;
  assert.equal(settled,true);assert.equal(original.pdf.applied,false);for(const c of original.canvases)bindCommittedRenderFrame(c,original.generation);assert.ok(scope.noteNativeNormalPreviewFrame(job,1,original,...original.canvases));
  assert.equal(scope.nativeNormalPreviewUpgradeNeeded(job,1,...original.canvases),false);
  assert.equal(await scope.getPdfDirectPreview(job,1,allocate,opts),original);
  if(mode==='stale'){job.sections[0]={p:1,lines:['changed']};revision=exactToken;notify();assert.equal(notifications,0);continue;}
  if(mode==='foreign'){job.doc={...originalDoc};revision=exactToken;notify();assert.equal(notifications,0);assert.equal(scope.nativeNormalPreviewUpgradeNeeded(job,1,...original.canvases),false);continue;}
  revision=exactToken;notify();assert.equal(notifications,1);assert.equal(scope.nativeNormalPreviewUpgradeNeeded(job,1,...original.canvases),true);
  const upgraded=await scope.getPdfDirectPreview(job,1,allocate,opts);assert.notEqual(upgraded,original);assert.equal(calls,2);
  const accepted=scope.admitNativeNormalPreviewFrame(job,1,upgraded,...original.canvases);
  assert.equal(accepted,['ready','held-fallback'].includes(mode));
  if(accepted){for(const c of upgraded.canvases)bindCommittedRenderFrame(c,upgraded.generation);assert.ok(scope.noteNativeNormalPreviewFrame(job,1,upgraded,...upgraded.canvases));assert.equal(scope.nativeNormalPreviewUpgradeNeeded(job,1,...upgraded.canvases),false);}
  else {assert.equal(scope.nativeNormalPreviewUpgradeNeeded(job,1,...original.canvases),false,'one refused upgrade cannot repeat or erase old frame');}
  assert.equal(await scope.getPdfDirectPreview(job,1,allocate,opts),upgraded);assert.equal(calls,2);
 }
});
