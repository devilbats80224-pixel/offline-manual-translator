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
 const prior=actual.replace('const committedOriginal=staleOriginalPdfPreview(j,page,stage.dataset,imageOnlyPreviewCurrent);','const committedOriginal=false;');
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
 assert.deepEqual(invoke(actual),[{preserveVisible:true,background:true,explicitSelection:true}],'automatic committed original upgrades use current native route but can yield to Save');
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
test('current native body survives figure arrival and same-input refused upgrade; disjoint exact full pixels may follow',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',boxes:[{x:1,y:1,w:1,h:1,text:'Inspect component.'}]};
 const sections=[{p:1,units:[unit]}],row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]},placement={...row,translation:unit.tr};
 const makeCanvas=()=>{const data=new Uint8ClampedArray(4*4*4);data.fill(255);return {width:4,height:4,data,getContext(){return {getImageData(x,y,w,h){const out=new Uint8ClampedArray(w*h*4);for(let i=0;i<h;i++)out.set(data.subarray((4*(y+i)+x)*4,(4*(y+i)+x+w)*4),i*w*4);return {data:out};}};}};};
 const allocate=()=>[makeCanvas(),makeCanvas()],calls=[];let drift=false;
 const doc={fileDigest:'body-only',hasEnglish:true,sections,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(images,_rep,page,canvases,control){
  const figure=images[0];calls.push({figure,prior:control.nativePriorBodyPreview});canvases[1].data[(4+1)*4]=drift?12:0;if(figure)canvases[1].data[(12+3)*4]=33;
  return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[placement]}};
 }};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'};
 const opts={nativeNormalPreviewReady:()=>{},uiCurrent:()=>true},body=await scope.getPdfDirectPreview(job,1,allocate,{...opts,bodyOnly:true});
 for(const canvas of body.canvases)bindCommittedRenderFrame(canvas,body.generation);
 assert.equal(scope.noteNativeNormalPreviewFrame(job,1,body,...body.canvases),true);
 assert.equal(scope.noteMountedBodyFigureUpgrade(job,1,...body.canvases,body.generation),true);
 const token=scope.captureCurrentBodyOnlyPreview(job,1,...body.canvases);assert.ok(token);assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}).saveAuthority,false);
 assert.equal(scope.readCurrentBodyOnlyPreview({...token},{doc,page:1}),null);assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc:{...doc},page:1}),null);
 job.imageSections[0]={lines:['FIG'],result:['已核圖']};assert.equal(body.generation.current(),true);assert.ok(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}));
 assert.equal(scope.claimNativeBodyOnlyFigureUpgrade({...job},1,...body.canvases),false);assert.equal(scope.claimNativeBodyOnlyFigureUpgrade(job,2,...body.canvases),false);assert.equal(scope.claimNativeBodyOnlyFigureUpgrade(job,1,...body.canvases),true);assert.equal(scope.claimNativeBodyOnlyFigureUpgrade(job,1,...body.canvases),false);
 drift=true;const denied=await scope.getPdfDirectPreview(job,1,allocate,{...opts,priorBodyPreview:token});
 assert.equal(scope.admitNativeNormalPreviewFrame(job,1,denied,...body.canvases),false);
 assert.equal(scope.nativeBodyOnlyFigureUpgradeNeeded(job,1,...body.canvases),false);
 assert.equal(scope.captureCurrentBodyOnlyPreview(job,1,...body.canvases),token);
 job.imageSections[0]={lines:['FIG'],result:['新圖']};assert.equal(scope.nativeBodyOnlyFigureUpgradeNeeded(job,1,...body.canvases),true);
 assert.equal(scope.claimNativeBodyOnlyFigureUpgrade(job,1,...body.canvases),true);assert.equal(scope.claimNativeBodyOnlyFigureUpgrade(job,1,...body.canvases),false);
 drift=false;const good=await scope.getPdfDirectPreview(job,1,allocate,{...opts,priorBodyPreview:token});
 assert.equal(scope.admitNativeNormalPreviewFrame(job,1,good,...body.canvases),true);
 assert.equal(calls.length,3);assert.equal(calls[0].figure,undefined);assert.equal(calls[1].prior,token);assert.equal(calls[2].prior,token);
 unit.tr='更正內容';assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null);unit.tr=placement.translation;assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null);
});

test('actual direct queue cancels only stale selected-page work, coalesces same current input and retains completed body',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const sections=[{p:1,units:[]},{p:2,units:[]}],entered=Promise.withResolvers(),released=Promise.withResolvers(),calls=[];
 let selection=1,first=true,aborted=false;
 const doc={hasEnglish:true,sections,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_im,_rep,page,_canvases,control){
  calls.push(page);if(first){first=false;control.signal.addEventListener('abort',()=>{aborted=true;released.resolve();},{once:true});entered.resolve();await released.promise;}return {direct:true};
 }};
 const job={doc,sections:[{lines:[],result:[]},{lines:[],result:[]}],imageSections:[],repairs:[]};
 const request=(page,live)=>scope.getPdfDirectPreview(job,page,()=>[{},{}],{bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:live});
 let old=request(1,()=>selection===1);old.catch(()=>{});await entered.promise;
 const repeated=request(1,()=>selection===1);assert.equal(old,repeated);assert.equal(aborted,false);
 selection=2;const latest=request(2,()=>selection===2);assert.equal(aborted,true);await assert.rejects(old);
 const frame=await latest;assert.ok(frame.generation.current());selection=1;assert.ok(frame.generation.current(),'completed source body survives changed UI selection');assert.deepEqual(calls,[1,2]);
});
test('mounted body region metadata is sealed at render, not later carry; equal replacement or observed ABA cannot mint authority',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',boxes:[{x:1,y:1,w:1,h:1}]};
 const sections=[{p:1,units:[unit]}],doc={sections,hasEnglish:true,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_images,_r,page){const row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]};return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[{...row,translation:unit.tr}]}};}};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},allocate=()=>[{width:4,height:4},{width:4,height:4}],opts={bodyOnly:true,nativeNormalPreviewReady:()=>{}};
 const produce=async()=>await scope.getPdfDirectPreview(job,1,allocate,opts);
 const mount=f=>{for(const c of f.canvases)bindCommittedRenderFrame(c,f.generation);assert.equal(scope.noteNativeNormalPreviewFrame(job,1,f,...f.canvases),true);};
 const old=await produce();mount(old);
 const box=old.pdf.nativeRegion.placements[0].boxes[0];box[0]=0;
 assert.equal(scope.captureCurrentBodyOnlyPreview(job,1,...old.canvases),null);assert.equal(old.generation.current(),false);
 box[0]=1;assert.equal(scope.captureCurrentBodyOnlyPreview(job,1,...old.canvases),null);assert.equal(old.generation.current(),false);
 const fresh=await produce();assert.notEqual(fresh,old);mount(fresh);
 const prior=fresh.pdf.nativeRegion;fresh.pdf.nativeRegion=structuredClone(prior);
 assert.equal(scope.captureCurrentBodyOnlyPreview(job,1,...fresh.canvases),null);fresh.pdf.nativeRegion=prior;assert.equal(fresh.generation.current(),false);
 const genuine=await produce();mount(genuine);const token=scope.captureCurrentBodyOnlyPreview(job,1,...genuine.canvases);assert.ok(token);assert.ok(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}));
});
test('latest selected page retires actual active holder hidden behind an intermediate queued same-page repaint',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const sections=[{p:1,units:[]},{p:2,units:[]}],entered=Promise.withResolvers(),released=Promise.withResolvers(),calls=[],phases=[];
 let ticket=1,revision=null,first=true,aborted=false;
 const doc={hasEnglish:true,sections,renderComparison(){},nativeNormalPreviewRevision:()=>revision,async export(_im,_rep,page,_cs,control){
  calls.push(page);if(first){first=false;control.signal.addEventListener('abort',()=>{aborted=true;},{once:true});entered.resolve();await released.promise;}return {direct:true};
 }};
 const job={doc,sections:[{lines:[],result:[]},{lines:[],result:[]}],imageSections:[],repairs:[]};
 const request=(page,own)=>scope.getPdfDirectPreview(job,page,()=>[{},{}],{bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>ticket===own,uiPhase:phase=>phases.push([own,phase])});
 const old=request(1,1);old.catch(()=>{});await entered.promise;
 ticket=2;revision=Object.freeze({});const intermediate=request(1,2);intermediate.catch(()=>{});
 ticket=3;const selected=request(2,3);selected.catch(()=>{});
 try{
  assert.equal(aborted,true,'actual running page1 must yield, not last pending page1');
  await Promise.resolve();assert.deepEqual(calls,[1],'new source does not start before real old resource release');
  released.resolve();await assert.rejects(old);assert.equal(await intermediate,null);
  const frame=await selected;assert.ok(frame.generation.current());assert.deepEqual(calls,[1,2]);
  assert.ok(phases.some(([,p])=>p==='ui-prior-retired'));assert.ok(phases.some(([t,p])=>t===3&&p==='ui-direct-export-start'));
 }finally{released.resolve();await old.catch(()=>{});await intermediate.catch(()=>{});await selected.catch(()=>{});}
});

test('selected direct and actual fallback PDF share one running visible holder; no prior fallback overlap',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const sections=[{p:1,units:[]},{p:2,units:[]}],entered=Promise.withResolvers(),released=Promise.withResolvers(),calls=[],phases=[];
 let ticket=1,aborted=false;
 const doc={hasEnglish:true,sections,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_im,_rep,page,cs,control){
  calls.push([page,!!cs]);if(page===1){control.signal.addEventListener('abort',()=>{aborted=true;},{once:true});entered.resolve();await released.promise;}return {direct:!!cs};
 }};
 const job={doc,sections:[{lines:[],result:[]},{lines:[],result:[]}],imageSections:[],repairs:[]};
 const fallback=scope.getPdfPreviewOutput(job,1,undefined,{bodyOnly:true,uiCurrent:()=>ticket===1,uiPhase:p=>phases.push([1,p])});fallback.catch(()=>{});await entered.promise;
 ticket=2;const latest=scope.getPdfDirectPreview(job,2,()=>[{},{}],{bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>ticket===2,uiPhase:p=>phases.push([2,p])});latest.catch(()=>{});
 try{
  assert.equal(aborted,true,'selected UI must cancel actual stale fallback');
  await Promise.resolve();assert.deepEqual(calls,[[1,false]]);
  released.resolve();await assert.rejects(fallback);const frame=await latest;assert.ok(frame.generation.current());
  assert.deepEqual(calls,[[1,false],[2,true]]);assert.ok(phases.some(([t,p])=>t===2&&p==='ui-active-drain-start'));assert.ok(phases.some(([t,p])=>t===2&&p==='ui-active-drain-end'));
 }finally{released.resolve();await fallback.catch(()=>{});await latest.catch(()=>{});}
});

test('an interactive page leaves a real task boundary before export and at expensive owner checkpoints; stale work never paints',async()=> {
 const scope=await import('../src/pdf-preview-scope.mjs');
 const sections=[{p:1,units:[]},{p:2,units:[]}];let ticket=1,selected,oldCv;
 const calls=[],doc={sections,hasEnglish:true,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_im,_r,p,cs,control){
   calls.push(p);assert.equal(typeof control.uiCheckpoint,'function');
   if(p===1){oldCv=cs;setTimeout(()=>{ticket=2;selected=request(2);selected.catch(()=>{});},0);await control.uiCheckpoint(true);assert.fail('stale page should not reach further rendering');}
   return {direct:true};
 }};
 const job={doc,sections:[{lines:[],result:[]},{lines:[],result:[]}],imageSections:[],repairs:[]};
 const request=p=>scope.getPdfDirectPreview(job,p,()=>[{width:20,height:20},{width:20,height:20}],{bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>ticket===p});
 const old=request(1);old.catch(()=>{});
 await assert.rejects(old);const result=await selected;assert.ok(result?.generation.current());assert.deepEqual(calls,[1,2]);assert.ok(oldCv.every(c=>c.width===1&&c.height===1));
});
test('detached export retains unchanged work path with no UI scheduling capability',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const doc={sections:[{p:1}],async export(_im,_r,_p,_cs,control){assert.equal(Object.hasOwn(control,'uiCheckpoint'),false);return {direct:true};}};
 const job={doc,sections:[{p:1}],imageSections:[],repairs:[]};
 assert.ok(await scope.getPdfDirectPreview(job,1,()=>[{},{}]));
});

test('input already queued by the browser can supersede automatic first-page export before any costly work',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),calls=[];let selected=1,next,selection=Promise.withResolvers();
 const doc={sections:[{p:1},{p:2}],hasEnglish:true,nativeNormalPreviewRevision:()=>null,async export(_im,_r,p){calls.push(p);return {direct:true};}};
 const job={doc,sections:[{p:1},{p:2}],imageSections:[],repairs:[]};
 const request=p=>scope.getPdfDirectPreview(job,p,()=>[{},{}],{uiCurrent:()=>p===selected,background:p===1});
 setTimeout(()=>{selected=2;next=request(2);next.catch(()=>{});selection.resolve();},0);
 const first=request(1);first.catch(()=>{});await selection.promise;
 await first.catch(()=>{});assert.ok(await next);assert.deepEqual(calls,[2]);
});

test('actual visible export forwards a single passive omission timing batch and preserves ordinary current frame lifecycle',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),rows=Object.freeze([Object.freeze({phase:'ui-layout-damage-omission-input-current',at:10}),Object.freeze({phase:'ui-layout-damage-omission-final-seal-ready',at:30})]),seen=[];
 const doc={hasEnglish:true,sections:[{p:1,units:[]}],renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_im,_rep,_p,_cs,control){control.uiLayoutPhase('ui-layout-damage-omission-subphases',rows);return {direct:true};}};
 const job={doc,sections:[{lines:[],result:[]}],imageSections:[],repairs:[]};
 const frame=await scope.getPdfDirectPreview(job,1,()=>[{},{}],{bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,uiPhase:(p,d)=>seen.push([p,d])});
 assert.ok(frame?.generation.current());assert.deepEqual(seen.filter(([p])=>p==='ui-layout-damage-omission-subphases'),[['ui-layout-damage-omission-subphases',rows]]);
});


test('OCR priority is the actual private current first useful visible export only',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),sections=[{p:1,units:[]},{p:2,units:[]}],events=[],enters=[Promise.withResolvers(),Promise.withResolvers()],releases=[Promise.withResolvers(),Promise.withResolvers()];let ticket=1,n=0;
 const doc={hasEnglish:true,sections,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(){const i=n++;enters[i].resolve();await releases[i].promise;return {direct:true};}};
 const job={doc,sections:[{lines:[],result:[]},{lines:[],result:[]}],imageSections:[],repairs:[]},foreign={...job},changes=[];
 const unsubscribe=scope.subscribePdfPreviewRecognitionPriority(()=>changes.push(scope.currentPdfPreviewRecognitionPage(job)));
 const req=(p,t,priority)=>scope.getPdfDirectPreview(job,p,()=>[{},{}],{nativeScopedPreview:true,bodyOnly:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>ticket===t,uiPhase:phase=>events.push(phase),prioritizeRecognition:priority});
 const a=req(1,1,true);a.catch(()=>{});await enters[0].promise;
 try{
  assert.equal(scope.currentPdfPreviewRecognitionPage(job),1);assert.equal(scope.currentPdfPreviewRecognitionPage(foreign),null);
  scope.notePdfPreviewRecognitionDeferred(job);assert.ok(events.includes('ui-ocr-background-deferred'));
  ticket=2;const same=req(1,2,false);assert.equal(same,a);assert.equal(scope.currentPdfPreviewRecognitionPage(job),null,'same active mounted upgrade relinquishes priority');
  ticket=3;const again=req(1,3,true);assert.equal(again,a);assert.equal(scope.currentPdfPreviewRecognitionPage(job),1,'same actual pending holder can follow current first useful selection without duplicate work');
  ticket=4;assert.equal(scope.currentPdfPreviewRecognitionPage(job),null);const b=req(2,4,false);b.catch(()=>{});releases[0].resolve();await assert.rejects(a);await enters[1].promise;
  assert.equal(scope.currentPdfPreviewRecognitionPage(job),null,'already mounted upgrade does not defer OCR');releases[1].resolve();assert.ok(await b);assert.equal(scope.currentPdfPreviewRecognitionPage(job),null);
  assert.ok(changes.includes(1));assert.equal(changes.at(-1),null);
 }finally{unsubscribe();for(const r of releases)r.resolve();}
});


test('mounted stable body carry invokes the exact native reading lease once per synchronous check and rejects observed custody drift',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame,combineMountedPageRenderGenerations}=await import('../src/current-render-generation.mjs');
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',boxes:[{x:1,y:1,w:1,h:1}]};
 let reads=0,mutate=null;
 const sections=[{p:1,units:[unit]}],doc={sections,fileDigest:'same-body',hasEnglish:true,renderComparison(){},nativeNormalPreviewRevision:()=>null,captureNativeSingletonRenderState(){return ()=>{reads++;mutate?.();return true;};},
 async export(_images,_r,page){const row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]};return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[{...row,translation:unit.tr}]}};}};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},allocate=()=>[{width:4,height:4},{width:4,height:4}],opts={bodyOnly:true,nativeNormalPreviewReady:()=>{}};
 const body=await scope.getPdfDirectPreview(job,1,allocate,opts);
 const paired=combineMountedPageRenderGenerations(Object.freeze({current:()=>true}),body.generation);
 for(const c of body.canvases)bindCommittedRenderFrame(c,paired);
 assert.equal(scope.noteNativeNormalPreviewFrame(job,1,body,...body.canvases),true);
 reads=0;const token=scope.captureCurrentBodyOnlyPreview(job,1,...body.canvases);assert.ok(token);assert.equal(reads,1);
 reads=0;assert.ok(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}));assert.equal(reads,1);
 job.imageSections[0]={lines:['FIG'],result:['圖']};reads=0;assert.ok(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}));assert.equal(reads,1);
 // A current callback that swaps either private mounted canvas binding is
 // not authorized merely because the old callback returned true.
 const replacement=Object.freeze({current:()=>true});mutate=()=>bindCommittedRenderFrame(body.canvases[1],replacement);
 assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null);
 mutate=null;bindCommittedRenderFrame(body.canvases[1],paired);assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null);
});


test('verified no-paint rebinds the actual same body; completed unknown figure uses normal full render and remains unverified',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame,combineMountedPageRenderGenerations}=await import('../src/current-render-generation.mjs');
 const {captureImageCoverageContext,recordImageCoverage,currentImageNoPaintDisposition,captureImageNoPaintLedgerCurrent}=await import('../src/upload-coverage.mjs');
 const {noConfirmedImageText}=await import('../src/image-review.mjs');
 const run=async(empty,drift=null)=>{
  const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',x:1,y:2,w:3,h:4,boxes:[{x:1,y:2,w:3,h:4}]};
  let exports=0;const calls=[];const native={p:1,units:[unit]},doc={sections:[native],fileDigest:'same-body',hasEnglish:true,renderComparison(){},scanIllustrations(){},nativeNormalPreviewRevision:()=>null,async export(images,_r,page,_canvases,control){exports++;calls.push({images,control});const row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]};return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[{...row,translation:unit.tr}]}};}};
  const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},allocate=()=>[{width:4,height:4},{width:4,height:4}],opts={bodyOnly:true,nativeNormalPreviewReady:()=>{}};
  const body=await scope.getPdfDirectPreview(job,1,allocate,opts);
  for(const c of body.canvases)bindCommittedRenderFrame(c,body.generation);
  assert.ok(scope.noteNativeNormalPreviewFrame(job,1,body,...body.canvases));
  const revision=['terms'],context=captureImageCoverageContext(doc,1,revision),figure={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],result:[empty==='no-raster'?'本頁無可辨識的點陣圖片。':'可能無英文，或辨識不清。請查看原圖。'],imageReview:{images:empty==='no-raster'?0:1,labels:0,uncertain:0,untranslated:0}};
  assert.ok(recordImageCoverage(doc,1,figure,[],{context,revision,diagnostics:{empty,uncertainRows:0,sourceHeld:0,untranslated:0}}));
  job.imageSections[0]=figure;const token=scope.captureCurrentBodyOnlyPreview(job,1,...body.canvases);assert.ok(token);
  const next={...opts,bodyOnly:false,priorBodyPreview:token,figureRevision:()=>revision};
  if(drift){
   const substitute={...figure,imageReview:{...figure.imageReview}};
   if(drift==='note')next.nativeOrdinaryAdaptiveObserve=phase=>{if(phase==='body-only-figure-source-held')job.imageSections[0]=substitute;};
   next.uiPhase=phase=>{if(phase==='ui-body-figure-source-held')job.imageSections[0]=drift==='note'?figure:substitute;};
   await assert.rejects(async()=>scope.getPdfDirectPreview(job,1,allocate,next),{name:'StaleRenderGenerationError'});
   assert.equal(exports,1,'external observation cannot transfer full-render authority to replacement or restored figure');
   job.imageSections[0]=figure;return;
  }
  const full=await scope.getPdfDirectPreview(job,1,allocate,next);
  assert.ok(full&&full!==body);assert.equal(full.generation.current(),true);
  if(empty==='unknown-image'){
   assert.equal(exports,2,'genuine completed unresolved figure cannot strand the body-only frame or falsely promote it');
   assert.notEqual(full.canvases,body.canvases);assert.notEqual(full.pdf,body.pdf);assert.equal(calls[1].images[0],figure);
   assert.equal(calls[1].control.nativeBodyOnlyPreview,false);assert.equal(calls[1].control.nativePriorBodyPreview,token);
   assert.equal(currentImageNoPaintDisposition(doc,1,figure,revision),'unknown-no-paint');
   assert.equal(captureImageNoPaintLedgerCurrent(doc,1,figure,revision),null);
  }else{
   assert.equal(exports,1,'verified no-paint still reuses the actual current body without a new export');
   assert.equal(full.canvases,body.canvases);assert.equal(full.pdf,body.pdf);
  }
  // This new full generation survives the old mounted canvas binding;
  // actual source/figure mutation cannot be adopted as a new current frame.
  const combined=combineMountedPageRenderGenerations(scope.capturePdfPageRenderGeneration(job,1),full.generation);
  for(const c of full.canvases)bindCommittedRenderFrame(c,combined);assert.ok(scope.noteNativeNormalPreviewFrame(job,1,full,...full.canvases));
  assert.equal(full.generation.current(),true);figure.imageReview.uncertain=1;assert.equal(full.generation.current(),false);figure.imageReview.uncertain=0;assert.equal(full.generation.current(),false);
 };
 await run('no-raster');await run('unknown-image');await run('unknown-image','note');await run('unknown-image','ui');
});


test('source-proved decoration-only full frame survives genuine empty figure ledger without rerender; unknown, overlay and foreign source invalidate',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const {sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs'),{captureImageCoverageContext,recordImageCoverage}=await import('../src/upload-coverage.mjs'),{noConfirmedImageText}=await import('../src/image-review.mjs');
 const ops={beginText:1,endText:2,showText:3,constructPath:4,fill:5,eoFill:6},raw={rotation:0,viewBox:[0,0,200,200],items:[{str:'Inspect component.',dir:'ltr',transform:[12,0,0,12,20,100],width:100,height:12}]};
 const list={fnArray:[1,3,2,4],argsArray:[[],[[{unicode:'Inspect component.'}]],[],[5,[new Float32Array([0,20,98,1,60,98,1,60,99,1,20,99,4])],new Float32Array([20,98,60,99])]]};
 const inv=sourceGraphicInventory(list,ops,[],[],0,raw);assert.equal(inv.needsQuickScan,false);let currentInventory=inv;
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',x:20,y:100,w:100,h:12,boxes:[{x:20,y:100,w:100,h:12}]},native={p:1,units:[unit]};let exports=0;
 const doc={fileDigest:'source-id',sections:[native],hasEnglish:true,renderComparison(){},scanIllustrations(){},graphicInventoryAt:()=>currentInventory,nativeNormalPreviewRevision:()=>null,async export(images,_r,p){exports++;assert.equal(images[p-1],undefined);return {direct:true};}};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},revision=['terms'],opts={nativeNormalPreviewReady:()=>{},figureRevision:()=>revision};
 const frame=await scope.getPdfDirectPreview(job,1,()=>[{},{}],opts);assert.equal(exports,1);
 const {noteCurrentPreviewAttempt,claimChangedPreviewRepair}=await import('../src/current-page-completion.mjs');const cover={rows:[{ordinal:0,source:unit.orig,target:unit.tr}]};assert.ok(noteCurrentPreviewAttempt(job,1,cover,()=>revision));
 const section={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],result:['本頁無可辨識的點陣圖片。'],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}};
 const context=captureImageCoverageContext(doc,1,revision);assert.ok(recordImageCoverage(doc,1,section,[],{context,revision,diagnostics:{empty:'no-raster',uncertainRows:0,sourceHeld:0,untranslated:0}}));
 job.imageSections[0]=section;assert.equal(frame.generation.current(),true);assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true,()=>revision),false,'real no-raster ledger must not request another mounted paint');
 const again=await scope.getPdfDirectPreview(job,1,()=>[{},{}],opts);assert.equal(again,frame);assert.equal(exports,1);
 const currentGeneration=()=>scope.capturePdfPageRenderGeneration(job,1,undefined,{figureRevision:()=>revision});
 for(const invalid of [{...section},{...section,labelBoxes:[{i:0,box:[1,2,3,4]}]},{...section,imageReview:{images:1,labels:0,uncertain:0,untranslated:0}}]){
  job.imageSections[0]=section;const before=currentGeneration();assert.equal(before.current(),true);job.imageSections[0]=invalid;assert.equal(before.current(),false);job.imageSections[0]=section;assert.equal(before.current(),false);
 }
 job.imageSections[0]={...section};assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true,()=>revision),true,'unproved copied ledger remains a distinct retry');job.imageSections[0]=section;
 const ledgerRevision=currentGeneration();revision[0]='changed';assert.equal(ledgerRevision.current(),false);revision[0]='terms';assert.equal(ledgerRevision.current(),false);
 const inventoryRevision=currentGeneration();currentInventory=sourceGraphicInventory(list,ops,[],[],0,raw);assert.equal(inventoryRevision.current(),false);currentInventory=inv;assert.equal(inventoryRevision.current(),false);
 const before=currentGeneration();unit.boxes[0].x=21;assert.equal(before.current(),false);unit.boxes[0].x=20;assert.equal(before.current(),false);
});

test('same exact pending native cover transfers actual closed phases to new current caller without another export',async()=>{
 const {getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 const entered=Promise.withResolvers(),release=Promise.withResolvers(),seen1=[],seen2=[],calls=[];
 const adaptive=Object.freeze({page:1,surface:'normal',current:()=>true});
 const j={doc:{sections:[{p:1}],async export(_im,_r,p,_cv,control){calls.push(p);control.nativeOrdinaryAdaptiveObserve('adaptive-owner-loop-enter');control.nativeOrdinaryAdaptiveObserve('synthetic-private-unknown');entered.resolve();await release.promise;control.nativeOrdinaryAdaptiveObserve('adaptive-owner-prepare-held');return {direct:true};}},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
 const allocate=()=>[{},{}],opts={nativeOrdinaryAdaptiveCover:adaptive};
 const first=getPdfDirectPreview(j,1,allocate,{...opts,nativeOrdinaryAdaptiveObserve:p=>seen1.push(p)});await entered.promise;
 const next=getPdfDirectPreview(j,1,allocate,{...opts,nativeOrdinaryAdaptiveObserve:p=>seen2.push(p)});
 assert.equal(first,next);assert.ok(seen2.includes('adaptive-owner-loop-enter'));assert.equal(seen2.includes('synthetic-private-unknown'),false);
 release.resolve();assert.equal(await first,await next);assert.deepEqual(calls,[1]);assert.ok(seen2.includes('adaptive-owner-prepare-held'));assert.equal(seen1.includes('adaptive-owner-prepare-held'),false);
});
test('selected held adaptive lease reacquires exact current same page once before source export; no foreign or stale use',async()=>{
 const {getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 for(const kind of ['current','foreign','stale']){
  let oldLive=true,refresh=0,calls=0,received,phases=[];
  const old=Object.freeze({page:1,surface:'normal',current:()=>oldLive}),fresh=Object.freeze({page:kind==='foreign'?2:1,surface:'normal',current:()=>true});
  const j={doc:{sections:[{p:1}],async export(_im,_r,p,_cv,control){calls++;received=control.nativeOrdinaryAdaptiveCover;return {direct:true,...(received===fresh?{nativeOrdinaryAdaptiveCurrent:()=>true}:{})};}},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
  const allocate=()=>[{},{}],opts={nativeOrdinaryAdaptiveCover:old,nativeOrdinaryAdaptiveObserve:p=>phases.push(p),refreshNativeOrdinaryAdaptiveCover:()=>{refresh++;if(kind==='stale')j.sections[0].result[0]='changed';return fresh;}};
  const pending=getPdfDirectPreview(j,1,allocate,opts);oldLive=false;
  if(kind==='stale'){await assert.rejects(pending);assert.equal(calls,0);continue;}
  const frame=await pending;assert.equal(refresh,1);assert.equal(calls,1);
  if(kind==='foreign'){assert.equal(received,null);assert.ok(phases.includes('direct-adaptive-cover-current-held'));continue;}
  assert.equal(received,fresh);assert.ok(frame.pdf.nativeOrdinaryAdaptiveCurrent());assert.ok(phases.includes('direct-adaptive-cover-rebound'));assert.equal(await getPdfDirectPreview(j,1,allocate,{nativeOrdinaryAdaptiveCover:fresh}),frame);assert.equal(calls,1);
 }
});
test('verified no-figure-paint cannot bypass a newly selected native adaptive source owner or retain a revoked selected lease',async()=>{
 for(const scenario of ['missing','terminal-drift','later-drift']){
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const {captureImageCoverageContext,recordImageCoverage}=await import('../src/upload-coverage.mjs'),{noConfirmedImageText}=await import('../src/image-review.mjs');
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',x:1,y:2,w:3,h:4,boxes:[{x:1,y:2,w:3,h:4}]};
 let calls=0,selectedLive=true;
 const native={p:1,units:[unit]},doc={sections:[native],fileDigest:'same-body',hasEnglish:true,renderComparison(){},scanIllustrations(){},nativeNormalPreviewRevision:()=>null,async export(_im,_r,page,_cv,control){calls++;const row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]};return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[{...row,translation:unit.tr}]},...(control.nativeOrdinaryAdaptiveCover?{nativeOrdinaryAdaptiveCurrent:()=>true}:{})};}};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},allocate=()=>[{width:4,height:4},{width:4,height:4}],opts={bodyOnly:true,nativeNormalPreviewReady:()=>{}};
 const rows=[{ordinal:0,source:unit.orig,target:unit.tr}],oldCover=Object.freeze({page:1,surface:'normal',current:()=>true,rows});
 const body=await scope.getPdfDirectPreview(job,1,allocate,{...opts,...(scenario==='missing'?{}:{nativeOrdinaryAdaptiveCover:oldCover})});for(const c of body.canvases)bindCommittedRenderFrame(c,body.generation);assert.ok(scope.noteNativeNormalPreviewFrame(job,1,body,...body.canvases));
 const revision=['terms'],context=captureImageCoverageContext(doc,1,revision),figure={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],result:['本頁無可辨識的點陣圖片。'],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}};
 assert.ok(recordImageCoverage(doc,1,figure,[],{context,revision,diagnostics:{empty:'no-raster',uncertainRows:0,sourceHeld:0,untranslated:0}}));job.imageSections[0]=figure;
 const token=scope.captureCurrentBodyOnlyPreview(job,1,...body.canvases);assert.ok(token);const adaptive=Object.freeze({page:1,surface:'normal',current:()=>selectedLive,rows});
 const full=await scope.getPdfDirectPreview(job,1,allocate,{...opts,bodyOnly:false,priorBodyPreview:token,figureRevision:()=>revision,nativeOrdinaryAdaptiveCover:adaptive,nativeOrdinaryAdaptiveObserve:p=>{if(scenario==='terminal-drift'&&p==='body-only-verified-no-figure-paint')selectedLive=false;}});
 if(scenario==='missing'){assert.equal(calls,2);assert.ok(full.pdf.nativeOrdinaryAdaptiveCurrent());assert.notEqual(full.canvases,body.canvases);assert.equal(full.generation.current(),true);}
 else if(scenario==='terminal-drift'){assert.equal(calls,1);assert.equal(full,null);selectedLive=true;}
 else{assert.equal(calls,1);assert.equal(full.canvases,body.canvases);assert.equal(full.generation.current(),true);selectedLive=false;assert.equal(full.generation.current(),false);selectedLive=true;assert.equal(full.generation.current(),false);}
 }
});

test('failed exact cache replay does not retain the stale observer for subsequent source phases',async()=>{
 const {getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 const entered=Promise.withResolvers(),release=Promise.withResolvers(),seen=[];
 const adaptive=Object.freeze({page:1,surface:'normal',current:()=>true});
 const j={doc:{sections:[{p:1}],async export(_im,_r,_p,_cv,control){control.nativeOrdinaryAdaptiveObserve('adaptive-owner-loop-enter');entered.resolve();await release.promise;control.nativeOrdinaryAdaptiveObserve('adaptive-owner-prepare-held');return {direct:true};}},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
 const alloc=()=>[{},{}],first=getPdfDirectPreview(j,1,alloc,{nativeOrdinaryAdaptiveCover:adaptive});first.catch(()=>{});await entered.promise;
 const next=getPdfDirectPreview(j,1,alloc,{nativeOrdinaryAdaptiveCover:adaptive,nativeOrdinaryAdaptiveObserve:p=>{seen.push(p);j.sections[0].result[0]='changed';}});
 await assert.rejects(next);release.resolve();await assert.rejects(first);assert.equal(seen.includes('adaptive-owner-prepare-held'),false);
});

test('actual selected current base mounts before held optional source proof, and advanced cache is independent',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');const entered=Promise.withResolvers(),release=Promise.withResolvers(),calls=[];
 const doc={sections:[{p:1}],async export(_im,_r,p,cs,c){calls.push([!!cs,c.nativeBasePreviewOnly===true]);if(!c.nativeBasePreviewOnly){entered.resolve();await release.promise;}return {direct:!!cs,p};}},job={doc,sections:[{p:1}],imageSections:[],repairs:[]},allocate=()=>[{},{}];
 const first=scope.getPdfDirectPreview(job,1,allocate,{nativeBasePreviewOnly:true});first.catch(()=>{});let base;
 try{assert.equal(await Promise.race([first.then(v=>{base=v;return 'base';}),entered.promise.then(()=> 'optional')]),'base');assert.ok(base.generation.current());assert.deepEqual(calls,[[true,true]]);const advanced=scope.getPdfDirectPreview(job,1,allocate,{nativeBasePreviewOnly:false});advanced.catch(()=>{});await entered.promise;assert.ok(base.generation.current());assert.deepEqual(calls,[[true,true],[true,false]]);release.resolve();assert.notEqual(await advanced,base);}
 finally{release.resolve();await first.catch(()=>{});}
});

test('visual draft selectable rows follow only actual current painted owners, never replaced English',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const width=12,height=10,beforePixels=new Uint8ClampedArray(width*height*4).fill(255),afterPixels=beforePixels.slice();
 for(const [x,y] of [[1,1],[3,1],[6,1]])afterPixels[(y*width+x)*4]=0;
 // The retained unchanged literal actually has visible original ink.
 beforePixels[(1*width+6)*4]=0;afterPixels[(1*width+6)*4]=0;
 const source=['Wear PPE.','Shield eyes.','Edge','Unchanged label','Changed unknown'];
 const section={units:source.map(orig=>({orig}))};
 const region={width,height,rows:source.map((source,rowId)=>({rowId,source,boxes:[[rowId*2,1,rowId*2+2,2]]})),placements:[
  {rowId:0,source:'Wear PPE. Shield eyes.',translation:'穿戴防護具並護眼。',memberOrdinals:[0,1],boxes:[[0,1,2,2]]},
  {rowId:0,source:'Wear PPE. Shield eyes.',translation:'穿戴防護具並護眼。',memberOrdinals:[0,1],boxes:[[2,1,4,2]]},
  {rowId:2,source:'Edge',translation:'邊緣',boxes:[[4,1,6,2]]}
 ]};
 // Edge source/target pixels actually changed; the unknown source pixels
 // were changed independently so it must not be indexed as visible text.
 afterPixels[(1*width+4)*4]=0;afterPixels[(1*width+8)*4]=0;
 afterPixels[(1*width+6)*4]=0;
 const actual=collectVisualDraftSearchRows({region,section,beforePixels,afterPixels,width,height});
 assert.deepEqual(actual.map(r=>[r.rowId,r.translation]),[[0,'穿戴防護具並護眼。'],[2,'邊緣'],[3,'Unchanged label']]);
 assert.equal(actual[0].boxes.length,2);
 assert.equal(collectVisualDraftSearchRows({region:{...region,rows:[{...region.rows[0],source:'foreign'},...region.rows.slice(1)]},section,beforePixels,afterPixels,width,height}),null);
 assert.equal(collectVisualDraftSearchRows({region:{...region,width:99},section,beforePixels,afterPixels,width,height}),null);
});

test('visual draft frame admission rejects a forged or undrained Save reservation without dispatch',async()=>{
 const {capturePdfVisualDraftFrameForSave,reservePdfPreviewForSave}=await import('../src/pdf-preview-scope.mjs');
 const j={doc:{sections:[{p:1}]},sections:[{p:1}],imageSections:[],repairs:[]};let called=0;
 const args={job:j,page:1,allocate:()=>{called++;return [{},{}];},figureRevision:()=>1};
 assert.equal(await capturePdfVisualDraftFrameForSave({...args,reservation:{ready:()=>true,current:()=>true}}),null);
 const lease=reservePdfPreviewForSave(j,{current:()=>true},()=>true);
 assert.ok(lease);
 try{assert.equal(await capturePdfVisualDraftFrameForSave({...args,reservation:lease}),null);}finally{lease.release();}
 assert.equal(called,0);
});

test('visual draft snapshots cached pages before any missing dispatch and orders independent bounded results',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs');
 const log=[],workers=[],cached={page:2,current:()=>true};let active=0,max=0;
 const frame=page=>({page,current:()=>true});
 const out=await collectVisualDraftFramesInOrder({pageCount:5,maximumWorkers:2,current:()=>true,
   reuse:async p=>{log.push('reuse'+p);return p===2?cached:null;},
   openWorker:async()=>{const w={exportPage(){},close(){log.push('close'+workers.indexOf(w));}};workers.push(w);return w;},
   render:async(p,w)=>{assert.ok(workers.includes(w));log.push('render'+p);max=Math.max(max,++active);await new Promise(r=>setTimeout(r,p===1?8:1));active--;return frame(p);}});
 assert.deepEqual(log.slice(0,5),['reuse1','reuse2','reuse3','reuse4','reuse5']);
 assert.deepEqual(out.frames.map(f=>f.page),[1,2,3,4,5]);
 assert.equal(out.frames[1],cached);assert.ok(!log.includes('render2'));
 assert.equal(max,2);assert.equal(out.workers,2);
 assert.equal(log.filter(x=>x.startsWith('close')).length,2);
});

test('visual draft worker failure closes both leases and refuses a partial document',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs');
 let closed=0,attempts=[];
 const args={pageCount:5,maximumWorkers:2,current:()=>true,reuse:async()=>null,
  openWorker:async()=>({exportPage(){},close(){closed++;}}),
  render:async(p,w,live)=>{attempts.push(p);if(p===1)throw Error('held');await new Promise(r=>setTimeout(r,1));return {page:p,current:()=>live()};}};
 assert.equal(await collectVisualDraftFramesInOrder(args),null);
 assert.deepEqual(attempts,[1,2]);assert.equal(closed,2);
});

test('actual previously mounted visual draft survives unrelated lazy graph replacement without reviving its native proof',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const create=()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 for(const changed of [false,true]){
  const unit={orig:'Wear PPE',text:'Wear PPE',tr:null,boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},placeholder={p:2,units:[]},sections=[section,placeholder],file={};
  const doc={fileDigest:'a'.repeat(64),sections,lazyNativeGeometry:true,renderComparison(){},captureNativeSingletonRenderState(){const graph=sections.slice();return ()=>graph.every((v,i)=>sections[i]===v);},
   async export(_notes,_rep,page,canvases){assert.equal(page,1);const [before,after]=canvases;for(const c of canvases){const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,12,10);}const g=after.getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
    return {direct:true,nativeRegion:{page,width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:'戴防護具',boxes:[[0,0,10,4]]}]}};}};
  const body={lines:[unit.orig],result:['戴防護具']},job={doc,file,lazyDraftPrior:{},bundledDraftRevision:'v',reviewedPackCheck:'draft',sections:[body,{}],imageSections:[undefined,undefined],repairs:[],glossary:'g'},revision=()=>['g',1];
  const frame=await scope.getPdfDirectPreview(job,1,()=>[create(),create()],{nativeScopedPreview:true,figureRevision:revision});
  for(const c of frame.canvases)bindCommittedRenderFrame(c,frame.generation);
  const token=await scope.captureLazyVisualDraftHandoff(job,{figureRevision:revision,writeCurrent:()=>true});assert.ok(token);
  // Real lazy hydration replaces a different page's source graph; the old
  // selected page's native authority genuinely becomes invalid.
  sections[1]={p:2,units:[]};assert.equal(frame.generation.current(),false);
  if(changed){body.result[0]='使用者新修正';}
  const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);
  try{
   const claim=scope.claimLazyVisualDraftHandoff(token,job,lease);assert.ok(claim);assert.equal(scope.claimLazyVisualDraftHandoff(token,job,lease),null);
   let dispatched=0;const args={job,page:1,reservation:lease,allocate:()=>{dispatched++;return [create(),create()];},figureRevision:revision,reuseOnly:true,handoff:claim};
   const draft=await scope.capturePdfVisualDraftFrameForSave(args);
   if(changed)assert.equal(draft,null);
   else{assert.ok(draft?.current());assert.equal(draft.saveVerified,false);assert.equal(draft.reusedCurrentPreview,true);assert.equal(draft.rows[0].translation,'戴防護具');assert.ok(draft.originalPNG.length);assert.notEqual(draft.originalPNGSHA,draft.pngSHA);assert.equal(frame.generation.current(),false);assert.equal(await scope.capturePdfVisualDraftFrameForSave(args),null);}
   assert.equal(dispatched,0);
  }finally{lease.release();}
 }
});

test('explicit return may reuse a settled full visible canvas instead of regressing to its faster base',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const allocate=()=>[{width:4,height:4},{width:4,height:4}],calls=[];
 const native=Array.from({length:4},(_,i)=>({p:i+1,units:[]})),revisions=[{}, {}, {}, {}];
 const doc={sections:native,nativeNormalPreviewRevision:p=>revisions[p-1],async export(_im,_r,p,cv,c){calls.push([p,c.nativeBasePreviewOnly===true]);return {direct:!!cv,p};}};
 const job={doc,sections:native.map(s=>({p:s.p,lines:['source'],result:['中文']})),imageSections:[],repairs:[],glossary:'terms'};
 const opts={nativeScopedPreview:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,figureRevision:()=>['terms']};
 const request=async(page)=>{const cached=scope.currentSettledFullPreviewInputs?.(job,page,opts);return scope.getPdfDirectPreview(job,page,allocate,{...opts,nativeBasePreviewOnly:!cached,nativeReviewedDamagedCover:cached?.damaged,nativeOrdinaryAdaptiveCover:cached?.adaptive});};
 const full=await scope.getPdfDirectPreview(job,1,allocate,opts);
 await request(4);
 assert.equal(await request(1),full,'base preference must not replace unchanged full canvas');
 assert.deepEqual(calls,[[1,false],[4,true]]);
 assert.equal(scope.currentSettledFullPreviewInputs(job,1,{...opts,uiCurrent:()=>false}),null);
 // A changed page proof or target must not return the old full frame.
 revisions[0]={};assert.equal(scope.currentSettledFullPreviewInputs(job,1,opts),null);
 assert.notEqual(await request(1),full);
 assert.deepEqual(calls.at(-1),[1,true]);
 // A real full result for another page is independent and eviction still works.
 await scope.getPdfDirectPreview(job,2,allocate,opts);
 assert.equal(scope.currentSettledFullPreviewInputs(job,4,opts),null);
 const exact=await scope.getPdfDirectPreview(job,2,allocate,opts);
 assert.ok(scope.currentSettledFullPreviewInputs(job,2,opts));
 job.sections[1].result[0]='其他譯文';assert.equal(scope.currentSettledFullPreviewInputs(job,2,opts),null);
 job.sections[1].result[0]='中文';assert.equal(scope.currentSettledFullPreviewInputs(job,2,opts),null,'observed target ABA never revives the old frame');
 assert.equal(exact.generation.current(),false);
 let lease=true;const cover={page:3,current:()=>lease};
 await scope.getPdfDirectPreview(job,3,allocate,{...opts,nativeOrdinaryAdaptiveCover:cover});
 assert.equal(scope.currentSettledFullPreviewInputs(job,3,opts)?.adaptive,cover);
 lease=false;assert.equal(scope.currentSettledFullPreviewInputs(job,3,opts),null,'retired physical proof cannot be reused');
});

test('mixed native base selects only exact visual pages, keeps cached required frame when another draft page is held',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),seen=[],closed=[];
 const frame=p=>({page:p,current:()=>true});
 const result=await collectVisualDraftFramesInOrder({pageCount:6,pages:[2,4,6],allowPartial:true,maximumWorkers:2,current:()=>true,
  reuse:p=>{seen.push('reuse'+p);return p===2?frame(p):null;},render:async(p,w)=>{seen.push('render'+p);return p===4?null:frame(p);},
  openWorker:async()=>{const id=closed.length;closed.push(false);return {exportPage(){},close(){closed[id]=true;}};}});
 assert.deepEqual(result.frames.map(f=>f.page),[2,6]);assert.deepEqual(seen.slice(0,3),['reuse2','reuse4','reuse6']);assert.ok(!seen.includes('render2'));assert.ok(closed.every(Boolean));
 assert.equal(await collectVisualDraftFramesInOrder({pageCount:6,pages:[2,2],allowPartial:true,current:()=>true,reuse:frame,render:frame}),null);
});

test('completed current page snapshots publish as each independent page finishes',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),seen=[];
 const f=p=>({page:p,current:()=>true});
 const result=await collectVisualDraftFramesInOrder({pageCount:3,current:()=>true,reuse:p=>p===2?f(p):null,render:async p=>{seen.push('render'+p);return f(p);},onFrame:async p=>seen.push('publish'+p.page)});
 assert.deepEqual(seen,['publish2','render1','publish1','render3','publish3']);
 assert.deepEqual(result.frames.map(p=>p.page),[1,2,3]);
});

test('settled fallback displays participate in one two-page mounted LRU without acquiring native authority',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const {bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const native=Array.from({length:3},(_,i)=>({p:i+1,units:[]})),revisions=[{}, {}, {}],requests=[];
 const doc={sections:native,nativeNormalPreviewRevision:p=>revisions[p-1],async export(_im,_r,p,cv){requests.push([p,!!cv]);return {direct:!!cv&&p===1,p};}};
 const job={doc,sections:native.map(s=>({p:s.p,lines:['source'],result:['中文']})),imageSections:[],repairs:[],glossary:'terms'};
 const opts={nativeScopedPreview:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,figureRevision:()=>['terms']};
 const allocate=()=>[{width:20,height:30},{width:20,height:30}];
 const direct=await scope.getPdfDirectPreview(job,1,allocate,opts);
 for(const c of direct.canvases)bindCommittedRenderFrame(c,direct.generation);
 assert.equal(scope.noteSettledMountedPdfPreview(job,1,{...opts,frame:direct,pdf:direct.pdf,canvases:direct.canvases,generation:direct.generation}),true);
 const fallback=async p=>{
  assert.equal(await scope.getPdfDirectPreview(job,p,allocate,opts),null);
  const pdf=await scope.getPdfPreviewOutput(job,p,undefined,opts),generation=scope.capturePdfPageRenderGeneration(job,p,undefined,opts),canvases=allocate();
  for(const c of canvases)bindCommittedRenderFrame(c,generation);
  assert.equal(scope.noteSettledMountedPdfPreview(job,p,{...opts,pdf,generation,canvases}),true);
  return {pdf,canvases,generation};
 };
 const second=await fallback(2);
 assert.ok(scope.currentSettledFullPreviewInputs(job,1,opts));
 assert.equal(scope.currentSettledMountedFallback(job,2,opts)?.canvases,second.canvases);
 const third=await fallback(3);
 assert.equal(scope.currentSettledFullPreviewInputs(job,1,opts),null,'two genuinely mounted fallback pages evict old native display');
 assert.equal(scope.currentSettledFullPreviewInputs(job,2,opts),null,'fallback is not native proof');
 assert.equal(scope.currentSettledMountedFallback(job,2,opts)?.canvases,second.canvases);
 assert.equal(scope.currentSettledMountedFallback(job,3,opts)?.canvases,third.canvases);
 assert.equal(requests.length,5,'retrieval performs no renderer export');
 assert.equal(scope.currentSettledMountedFallback(job,3,{...opts,uiCurrent:()=>false}),null);
 revisions[1]={};assert.equal(scope.currentSettledMountedFallback(job,2,opts),null);
 job.sections[2].result[0]='其他譯文';assert.equal(scope.currentSettledMountedFallback(job,3,opts),null);
 job.sections[2].result[0]='中文';assert.equal(scope.currentSettledMountedFallback(job,3,opts),null,'observed target ABA never revives the old display');
});

test('retired mounted display marker cannot evict a newer exact renderer entry for the same page',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const {bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const native=Array.from({length:3},(_,i)=>({p:i+1,units:[]})),rev=[{}, {}, {}];
 const doc={sections:native,nativeNormalPreviewRevision:p=>rev[p-1],async export(_im,_r,p,cv){return {direct:!!cv&&p===1,p};}};
 const job={doc,sections:native.map(s=>({p:s.p,lines:['source'],result:['中文']})),imageSections:[],repairs:[],glossary:'terms'};
 const opts={nativeScopedPreview:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,figureRevision:()=>['terms']},allocate=()=>[{width:20,height:30},{width:20,height:30}];
 const old=await scope.getPdfDirectPreview(job,1,allocate,opts);
 for(const c of old.canvases)bindCommittedRenderFrame(c,old.generation);
 assert.equal(scope.noteSettledMountedPdfPreview(job,1,{...opts,frame:old,pdf:old.pdf,canvases:old.canvases,generation:old.generation}),true);
 const fallback=async p=>{
  assert.equal(await scope.getPdfDirectPreview(job,p,allocate,opts),null);
  const pdf=await scope.getPdfPreviewOutput(job,p,undefined,opts),generation=scope.capturePdfPageRenderGeneration(job,p,undefined,opts),canvases=allocate();
  for(const c of canvases)bindCommittedRenderFrame(c,generation);
  assert.equal(scope.noteSettledMountedPdfPreview(job,p,{...opts,pdf,generation,canvases}),true);
 };
 await fallback(2);
 rev[0]={};
 const newer=await scope.getPdfDirectPreview(job,1,allocate,opts);
 assert.notEqual(newer,old);
 // No new page-one display has been mounted. The retired marker belongs
 // only to the old frame and must not delete the newer renderer entry.
 await fallback(3);
 assert.ok(scope.currentSettledFullPreviewInputs(job,1,opts));
 assert.equal(await scope.getPdfDirectPreview(job,1,allocate,opts),newer);
});

test('independent ordinary missing pages start together before serial special candidates, commit original order',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),starts=[],first=Promise.withResolvers(),frame=page=>({page,current:()=>true});
 let active=0,max=0;
 const result=await collectVisualDraftFramesInOrder({pageCount:6,priorityPages:[3,6],maximumWorkers:2,current:()=>true,reuse:p=>p<=2?frame(p):null,
  openWorker:()=>({exportPage(){},close(){}}),render:async page=>{starts.push(page);active++;max=Math.max(max,active);if([3,6].includes(page)){if(starts.includes(3)&&starts.includes(6))first.resolve();await first.promise;}active--;return frame(page);}});
 assert.deepEqual(starts.slice(0,2),[3,6]);assert.equal(max,2);assert.deepEqual(result.frames.map(f=>f.page),[1,2,3,4,5,6]);
});

test('visual report retires stale native failure only for actual current complete placed owner, never duplicate or unknown source',async()=>{
 const {currentVisualDraftReport}=await import('../src/pdf-preview-scope.mjs'),section={units:[{orig:'Safety'},{orig:'Edge'},{orig:'Inlet'},{orig:'Inlet'},{orig:'Mixed'}]},row=(rowId,source,translation)=>({rowId,source,translation,boxes:[[1,1,2,2]]}),rows=[row(0,'Safety','安全'),row(1,'Edge','邊緣'),row(2,'Inlet','入口'),row(3,'Inlet','Inlet')],failure=(source,translation,state='unsupported-layout')=>({page:1,source,translation,state}),layout=[failure('Safety','安全'),failure('Edge','邊緣','image-overlap'),failure('Inlet','入口','image-overlap'),failure('Mixed','混合','style-unresolved'),failure('Unknown','未知'),{...failure('Safety','安全'),state:'preview-only'}],overflow=layout.slice(0,5);
 const r=currentVisualDraftReport({section,rows,layout,overflow,page:1});
 assert.deepEqual(r.overflow.map(x=>x.source),['Inlet','Mixed','Unknown']);assert.deepEqual(r.layout.map(x=>x.source),['Inlet','Mixed','Unknown','Safety']);
 assert.equal(currentVisualDraftReport({section,rows:[...rows.slice(0,3),row(3,'Inlet','入口')],layout,overflow,page:1}).overflow.some(x=>x.source==='Inlet'),false);
});

test('visual report resolves differently translated repeated labels only with exact body ordinal and placed target',async()=>{
 const {currentVisualDraftReport}=await import('../src/pdf-preview-scope.mjs'),body={lines:['Inlet','Inlet'],result:['進口','入口']},section={units:body.lines.map(orig=>({orig}))},layout=[{page:1,source:'Inlet',translation:'進口',state:'image-overlap'},{page:1,source:'Inlet',translation:'入口',state:'image-overlap'}],row=(i,target)=>({rowId:i,source:'Inlet',translation:target,boxes:[[i,1,i+1,2]],memberOrdinals:[i]});
 const run=rows=>currentVisualDraftReport({section,body,rows,layout,overflow:layout,page:1});
 assert.deepEqual(run([row(0,'進口'),row(1,'入口')]).overflow,[]);
 assert.deepEqual(run([row(0,'進口')]).overflow.map(x=>x.translation),['入口']);
 assert.deepEqual(run([row(1,'進口')]).overflow.map(x=>x.translation),['進口','入口']);
});
test('visual report exposes silent missing current body owner and does not confuse exact grouped placement',async()=>{
 const {currentVisualDraftReport}=await import('../src/pdf-preview-scope.mjs'),body={lines:['A','B','Missing'],result:['甲','乙','缺少']},section={units:body.lines.map(orig=>({orig}))},placed={rowId:0,source:'A B',translation:'甲 乙',memberOrdinals:[0,1],boxes:[[1,1,10,10]]};
 const result=currentVisualDraftReport({section,body,rows:[placed],layout:[],overflow:[],page:1});
 assert.deepEqual(result.overflow.map(x=>[x.source,x.state]),[['Missing','output-reading-pending']]);
 assert.equal(currentVisualDraftReport({section,body,rows:[placed,{rowId:2,source:'Missing',translation:'缺少',boxes:[[1,12,10,18]]}],layout:[],overflow:[],page:1}).overflow.length,0);
});

test('Save reuse requires exact current delivered owner rows after unrelated hydration, not physical success or cover-object identity',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const create=()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 for(const hydrated of [false,true])for(const missing of [false,true]){
  const unit={orig:'Wear PPE',text:'Wear PPE',tr:null,boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},second={orig:'Verify',text:'Verify',tr:null,boxes:[{x:0,y:5,w:10,h:2,text:'Verify'}]};
  const section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit,second]},sections=[section,{p:2,units:[]}],file={};let calls=[];
  const body={lines:[unit.orig,second.orig],result:['戴防護具','確認']},row=(ordinal)=>({ordinal,source:body.lines[ordinal],target:body.result[ordinal],current:()=>true}),cover=(extra=false)=>({page:1,rows:[],localMultilineRows:[row(0),...(extra?[row(1)]:[])],current:()=>true});
  const doc={fileDigest:'a'.repeat(64),sections,lazyNativeGeometry:true,renderComparison(){},captureNativeSingletonRenderState(){const graph=sections.slice();return ()=>graph.every((v,i)=>sections[i]===v);},
   async export(_notes,_rep,page,canvases,control){calls.push([control.nativeOrdinaryVisualDraftOverlay===true,control.nativeOrdinaryAdaptiveCover?.localMultilineRows.map(r=>r.ordinal)]);const [before,after]=canvases;for(const c of canvases){const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,12,10);}const g=after.getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
    // Owner 1 is intentionally not physically placed. Delivery, not success,
    // is the criterion for avoiding an unnecessary repeat.
    return {direct:true,nativeRegion:{page,width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]},{rowId:1,source:second.orig,boxes:[[0,5,10,9]]}],placements:[{rowId:0,source:unit.orig,translation:'戴防護具',boxes:[[0,0,10,4]]}]}};}};
  const job={doc,file,lazyDraftPrior:{},bundledDraftRevision:'v',reviewedPackCheck:'draft',sections:[body,{}],imageSections:[undefined,undefined],repairs:[],glossary:'g'},revision=()=>['g',1],initial=cover(!missing),expected=cover(true);
  const allocate=()=>[create(),create()];
  const frame=await scope.getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true,nativeOrdinaryAdaptiveCover:initial,nativeOrdinaryVisualDraftOverlay:true,figureRevision:revision});
  for(const c of frame.canvases)bindCommittedRenderFrame(c,frame.generation);
  const token=hydrated?await scope.captureLazyVisualDraftHandoff(job,{figureRevision:revision,writeCurrent:()=>true}):null;
  if(hydrated){assert.ok(token);sections[1]={p:2,units:[]};assert.equal(frame.generation.current(),false);}
  const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);
  try{
   const claim=hydrated?scope.claimLazyVisualDraftHandoff(token,job,lease):null,args={job,page:1,reservation:lease,allocate,figureRevision:revision,expectedCover:expected,nativeOrdinaryVisualDraftOverlay:true,handoff:claim};
   if(hydrated)assert.ok(claim);
   const collected=await scope.collectVisualDraftFramesInOrder({pageCount:1,current:()=>true,reuse:()=>scope.capturePdfVisualDraftFrameForSave({...args,reuseOnly:true}),render:()=>scope.capturePdfVisualDraftFrameForSave({...args,cover:expected})});
   assert.ok(collected);assert.equal(collected.frames[0].reusedCurrentPreview,!missing);assert.equal(calls.length,missing?2:1);
   assert.deepEqual(calls.at(-1),[true,[0,1]]);
  }finally{lease.release();}
 }
});

test('ordinary visual overlay cannot be reused as strict default or vice versa with same current selected page',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),allocate=()=>[{width:4,height:4},{width:4,height:4}],calls=[],revision={};
 const doc={sections:[{p:1,units:[]}],nativeNormalPreviewRevision:()=>revision,async export(_im,_r,_p,cv,c){calls.push(c.nativeOrdinaryVisualDraftOverlay===true);return {direct:!!cv};}};
 const job={doc,sections:[{p:1,lines:['source'],result:['中文']}],imageSections:[],repairs:[],glossary:'g'},opts={nativeScopedPreview:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,figureRevision:()=>['g']};
 const strict=await scope.getPdfDirectPreview(job,1,allocate,opts);assert.ok(strict);assert.equal(scope.currentSettledFullPreviewInputs(job,1,{...opts,nativeOrdinaryVisualDraftOverlay:true}),null);
 const visual=await scope.getPdfDirectPreview(job,1,allocate,{...opts,nativeOrdinaryVisualDraftOverlay:true});assert.notEqual(visual,strict);assert.ok(scope.currentSettledFullPreviewInputs(job,1,{...opts,nativeOrdinaryVisualDraftOverlay:true}));assert.equal(scope.currentSettledFullPreviewInputs(job,1,opts),null);
 assert.deepEqual(calls,[false,true]);
});

test('real mounted body capability is read using captured export owner inside unbound compose, not dynamic this',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('async function compose(sourceDoc,directOriginalLease=null,atomicHostOriginalToken=null)'),end=layout.indexOf('if(singletonTrace)layout.push',start);
 assert.ok(start>=0&&end>start);
 const uses=[...layout.slice(start,end).matchAll(/readCurrentBodyOnlyPreview\(artworkControl\.nativePriorBodyPreview,\{doc:[^,]+,page:s\.p\}\)/gu)].map(r=>r[0]);
 assert.equal(uses.length,2,'both actual damaged and ordinary adaptive consumers');
 const unit={orig:'Inspect component.',text:'Inspect component.',tr:'檢查元件。',boxes:[{x:1,y:1,w:1,h:1}]};
 const doc={fileDigest:'same-body',sections:[{p:1,units:[unit]}],hasEnglish:true,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_images,_rep,page){const row={rowId:0,source:unit.orig,boxes:[[1,1,2,2]]};return {direct:true,nativeRegion:{page,width:4,height:4,rows:[row],placements:[{...row,translation:unit.tr}]}};}};
 const job={doc,sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'current'},allocate=()=>[{width:4,height:4},{width:4,height:4}];
 const frame=await scope.getPdfDirectPreview(job,1,allocate,{bodyOnly:true,nativeNormalPreviewReady:()=>{}});
 for(const c of frame.canvases)bindCommittedRenderFrame(c,frame.generation);
 assert.ok(scope.noteNativeNormalPreviewFrame(job,1,frame,...frame.canvases));
 job.imageSections[0]={lines:['FIG'],result:['圖']};
 const token=scope.captureCurrentBodyOnlyPreview(job,1,...frame.canvases),expected=scope.readCurrentBodyOnlyPreview(token,{doc,page:1});assert.ok(expected);
 for(const expression of uses){
   // The actual export source captures its document, then passes compose
   // as a plain function to withDocument OR calls it without a receiver.
   const invoke=new Function('readCurrentBodyOnlyPreview','artworkControl','sourceOwnerDocument','s','"use strict";return (function compose(){return '+expression+';})();');
   assert.equal(invoke(scope.readCurrentBodyOnlyPreview,{nativePriorBodyPreview:token},doc,{p:1}),expected,'the genuine same owner must survive normal unbound composition');
   assert.equal(invoke(scope.readCurrentBodyOnlyPreview,{nativePriorBodyPreview:token},{...doc},{p:1}),null,'foreign owner cannot borrow the capability');
 }
 unit.tr='更正內容';assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null);unit.tr='檢查元件。';assert.equal(scope.readCurrentBodyOnlyPreview(token,{doc,page:1}),null,'observed drift remains sticky');
});

test('background visual snapshot releases actual direct canvases and worker yet remains current, reuses once, and rejects ABA/abort',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]};
 const body={lines:[unit.orig],result:[unit.tr]};let opened=0,closed=0,rendered=0,block=null;
 const fragment={page:1,state:'ocr-image-text-replaced',source:'Accept',translation:'確認',sourceFragmentOnly:true,sourceRowOrdinal:3,fragmentIndex:1,sourceControlRole:'enabled-toolbar-control',sourceBox:[1,1,3,2],anchor:[0,0,10,8],box:[1,1,5,2],tightMask:true,previewDraft:true,sourceMaskPixels:3,semanticApproved:false,saveVerified:false};

 const doc={fileDigest:'a'.repeat(64),sections:[section],openVisualDraftPageWorker({current}){opened++;let active=true;return {close:async()=>{active=false;closed++;},async exportPage(page,notes,repairs,canvases,control){rendered++;assert.equal(page,1);assert.equal(control.nativeExplicitSave,undefined);assert.equal(control.nativeOrdinaryVisualDraftOverlay,true);if(block)await block.promise;if(!current()||control.shouldStop())return null;for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);return {direct:true,blob:null,layout:[fragment],nativeOrdinaryAdaptiveCurrent:()=>active&&current(),nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};}};}};
 const job={doc,sections:[body],imageSections:[undefined],repairs:[],glossary:'g'},args={job,page:1,allocate,figureRevision:()=>['g'],current:()=>true};
 const first=await scope.captureBackgroundPdfVisualPage(args);assert.ok(first?.current());assert.equal(first.saveVerified,false);assert.deepEqual([opened,rendered,closed],[1,1,1]);assert.equal(first.rows[0].translation,'戴防護具');assert.equal(first.overflow.length,0);assert.deepEqual(first.layout[0],fragment,'current authored fragment metadata must survive real captured frame without granting Save');assert.ok(Object.isFrozen(first.layout[0].anchor));
 const again=await scope.captureBackgroundPdfVisualPage(args);assert.ok(again?.current());assert.deepEqual([opened,rendered,closed],[1,1,1]);
 const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);try{const saved=await scope.capturePdfVisualDraftFrameForSave({...args,reservation:lease,reuseOnly:true,nativeOrdinaryVisualDraftOverlay:true});assert.ok(saved?.current());assert.equal(saved.reusedCurrentPreview,true);assert.equal(saved.saveVerified,false);}finally{lease.release();}
 body.result[0]='新譯文';assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);body.result[0]=unit.tr;assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);assert.equal(first.current(),false);
 block=Promise.withResolvers();const stopped=scope.captureBackgroundPdfVisualPage(args);await new Promise(r=>setTimeout(r,0));const drain=scope.cancelBackgroundPdfVisualPages(job);block.resolve();assert.equal(await stopped,null);await drain;assert.deepEqual([opened,rendered,closed],[2,2,2]);assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);
});

test('background batch retains two independently busy source workers across four actual encodes and drains both',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const sections=Array.from({length:4},(_,i)=>({p:i+1,view:{viewBox:[0,0,12,10],rotation:0},units:[{orig:'Source '+i,text:'Source '+i,tr:'譯文'+i,boxes:[{x:0,y:1,w:10,h:2,text:'Source '+i}]}]}));
 let opened=0,closed=0,active=0,peak=0;const work=[],barrier=Promise.withResolvers();
 const doc={fileDigest:'b'.repeat(64),sections,openVisualDraftPageWorker({current}){const id=++opened;let busy=false;return {close:async()=>{assert.equal(busy,false);closed++;},async exportPage(page,notes,repairs,canvases,control){assert.equal(busy,false);busy=true;active++;peak=Math.max(peak,active);work.push([id,page]);try{await barrier.promise;if(!current()||control.shouldStop())return null;const unit=sections[page-1].units[0];for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);return {direct:true,blob:null,nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};}finally{busy=false;active--;}}};}};
 const job={doc,sections:sections.map(s=>({lines:[s.units[0].orig],result:[s.units[0].tr]})),imageSections:[],repairs:[],glossary:'g'};
 const batch=scope.beginBackgroundPdfVisualBatch({job,current:()=>true,maximumWorkers:2});assert.ok(batch);
 const page=p=>scope.captureBackgroundPdfVisualPage({job,page:p,allocate,figureRevision:()=>['g'],current:()=>true,batchToken:batch});
 const first=[page(1),page(2)];await new Promise(r=>setTimeout(r,0));assert.deepEqual([opened,active,peak],[2,2,2]);assert.equal(await page(1),null);assert.equal(await page(3),null);barrier.resolve();assert.ok((await Promise.all(first)).every(f=>f?.current()));
 assert.ok((await Promise.all([page(3),page(4)])).every(f=>f?.current()));assert.deepEqual(work,[[1,1],[2,2],[1,3],[2,4]]);assert.equal(closed,0);await scope.finishBackgroundPdfVisualBatch(batch);assert.deepEqual([opened,closed,active],[2,2,0]);
 assert.ok([1,2,3,4].every(p=>scope.readBackgroundPdfVisualPage(job,p)?.current()));assert.equal(await page(1),null);
});
test('a real occluded source owner is visible-completion neutral, never a painted row, and cannot cover an equal foreign source',async()=>{
 const {currentVisualDraftReport,bindVisualHiddenSourceRecord}=await import('../src/pdf-preview-scope.mjs'),body={lines:['Hidden label','Hidden label'],result:['隱藏標籤','另一標籤'],unresolved:[false,false]},section={p:1,units:body.lines.map((orig,i)=>({orig,tr:body.result[i]}))};
 const r={page:1,state:'not-visible',rowId:0,source:'Hidden label',translation:'隱藏標籤'},run=layout=>currentVisualDraftReport({section,body,rows:[],layout,overflow:[],page:1});
 assert.equal(run([r]).overflow.length,2);let live=true;assert.equal(bindVisualHiddenSourceRecord({record:r,section,unit:section.units[0],ordinal:0,current:()=>live}),true);
 assert.deepEqual(run([r]).overflow.map(x=>x.translation),['另一標籤']);assert.equal(run([structuredClone(r)]).overflow.length,2);
 body.unresolved[0]=true;assert.equal(run([r]).overflow.length,2);body.unresolved[0]=false;live=false;assert.equal(run([r]).overflow.length,2);
});

test('shared background batch owns two distinct document page-one canvases, per-job cancellation leaves the other live',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const barrier=Promise.withResolvers(),closed=[],opened=[],started=[];
 const {ordinaryPreviewAbortOrigin}=await import('../src/ordinary-preview-cancellation.mjs'),signals=new Map();
 const make=(key,target)=>{const unit={orig:'Source '+key,text:'Source '+key,tr:target,boxes:[{x:0,y:1,w:10,h:2,text:'Source '+key}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},doc={fileDigest:key.repeat(64),sections:[section],openVisualDraftPageWorker({current}){opened.push(key);return {close:async()=>closed.push(key),async exportPage(page,notes,repairs,canvases,control){started.push(key);signals.set(key,control.signal);await barrier.promise;if(!current()||control.shouldStop())return null;for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,key==='a'?3:5,2);return {direct:true,blob:null,nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:target,boxes:[[0,0,10,4]]}]}};}};}};return {doc,sections:[{lines:[unit.orig],result:[target]}],imageSections:[],repairs:[],glossary:'g'};};
 const a=make('a','甲譯文'),b=make('b','乙譯文'),foreign=make('c','外來'),members=new Set([a,b]);
 const batch=scope.beginBackgroundPdfVisualBatch({jobCurrent:j=>members.has(j),current:()=>true,maximumWorkers:2});assert.ok(batch);
 const page=job=>scope.captureBackgroundPdfVisualPage({job,page:1,allocate,figureRevision:()=>['g'],current:()=>true,batchToken:batch});
 const left=page(a),right=page(b);await new Promise(r=>setTimeout(r,0));assert.deepEqual(started,['a','b']);assert.equal(await page(foreign),null);
 const cancelled=scope.cancelBackgroundPdfVisualPages(a);assert.equal(ordinaryPreviewAbortOrigin(signals.get('a')),'job-cancel');assert.equal(signals.get('a').aborted,true);assert.equal(signals.get('b').aborted,false);assert.equal(ordinaryPreviewAbortOrigin(signals.get('b')),null);barrier.resolve();assert.equal(await left,null);await cancelled;const r=await right;assert.ok(r?.current());assert.equal(r.rows[0].translation,'乙譯文');assert.ok(scope.backgroundPdfVisualBatchCurrent(batch));assert.equal(scope.readBackgroundPdfVisualPage(a,1),null);assert.equal(scope.readBackgroundPdfVisualPage(b,1),r);
 await scope.finishBackgroundPdfVisualBatch(batch);assert.deepEqual(opened,['a','b']);assert.deepEqual(closed.sort(),['a','b']);assert.ok(r.current());assert.equal(scope.backgroundPdfVisualBatchCurrent(batch),false);
});

test('ordinary group placement retires exact old member and group holds, never missing or ambiguous members',async()=>{
 const {currentVisualDraftReport}=await import('../src/pdf-preview-scope.mjs'),body={lines:['A','B'],result:['甲','乙'],unresolved:[false,false]},section={units:body.lines.map(orig=>({orig}))},group={rowId:0,memberOrdinals:[0,1],source:'A B',translation:'甲 乙',boxes:[[1,1,10,10]]};
 const overflow=[{page:1,state:'unsupported-layout',source:'A B',translation:'甲 乙'},{page:1,state:'unsupported-layout',source:'A',translation:'甲'}],run=rows=>currentVisualDraftReport({section,body,rows,layout:overflow,overflow,page:1});
 assert.equal(run([group]).overflow.length,0);
 assert.equal(run([group,group]).overflow.length>=2,true);
 assert.equal(run([{...group,boxes:[]}]).overflow.length>=2,true);
 assert.equal(run([{...group,translation:'甲 丙'}]).overflow.length>=2,true);
});

test('ordinary first current partial canvas stays visible after later owner hold without becoming a Save cache or completion',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]};
 let active=true,closed=0,published=null;const final=Promise.withResolvers(),emitted=Promise.withResolvers();
 const doc={fileDigest:'c'.repeat(64),sections:[section],openVisualDraftPageWorker({current}){return {close:async()=>{active=false;closed++;},async exportPage(page,notes,repairs,canvases,control){for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);const p={direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>active&&current(),nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};assert.equal(await control.nativeOrdinaryProgressFrame(p),true);assert.equal(await control.nativeOrdinaryProgressFrame(p),false,'unchanged placement cannot force another frame encode');emitted.resolve();await final.promise;return null;}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},args={job,page:1,allocate,figureRevision:()=>['g'],current:()=>true,onProgress:f=>{published=f;}};
 const pending=scope.captureBackgroundPdfVisualPage(args);await Promise.race([emitted.promise,pending]);assert.ok(published?.current());assert.equal(published.partial,true);assert.equal(published.saveVerified,false);assert.equal(scope.isCapturedVisualDraftFrame(published),false);assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);final.resolve();const result=await pending;assert.equal(result,published);assert.equal(closed,1);assert.ok(result.current());assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);
 const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);try{assert.equal(await scope.capturePdfVisualDraftFrameForSave({...args,reservation:lease,reuseOnly:true,nativeOrdinaryVisualDraftOverlay:true}),null);}finally{lease.release();}
 body.result[0]='其他';assert.equal(result.current(),false);body.result[0]=unit.tr;assert.equal(result.current(),false);
});

test('partial checkpoint cannot poison final live native region when the real next owner appends placement',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const encodes=[0,0],allocate=()=>Array.from({length:2},(_,i)=>{const c=createCanvas(20,14);c.toBlob=cb=>{encodes[i]++;cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));};return c;});
 const units=[{orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:1,y:9,w:8,h:2,text:'Wear PPE'}]},{orig:'Clean chamber',text:'Clean chamber',tr:'清潔腔室',boxes:[{x:1,y:2,w:14,h:2,text:'Clean chamber'}]}],section={p:1,view:{viewBox:[0,0,20,14],rotation:0},units},body={lines:units.map(u=>u.orig),result:units.map(u=>u.tr)};
 let old,closed=0;const rows=[{rowId:0,source:units[0].orig,boxes:[[0,0,10,5]]},{rowId:1,source:units[1].orig,boxes:[[0,7,16,13]]}],placements=[];
 const doc={fileDigest:'d'.repeat(64),sections:[section],openVisualDraftPageWorker({current}){let active=true;return {close:async()=>{active=false;closed++;},async exportPage(page,notes,repairs,canvases,control){const nativeRegion={width:20,height:14,rows,placements,protectedPaint:[]};for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,20,14);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);placements.push({rowId:0,source:units[0].orig,translation:units[0].tr,boxes:[[0,0,10,5]]});const pdf={direct:true,blob:null,nativeRegion,nativeOrdinaryAdaptiveCurrent:()=>active&&current()};assert.equal(await control.nativeOrdinaryProgressFrame(pdf),true);g.fillRect(2,8,4,3);placements.push({rowId:1,source:units[1].orig,translation:units[1].tr,boxes:[[0,7,16,13]]});return pdf;}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},args={job,page:1,allocate,figureRevision:()=>['g'],current:()=>true,onProgress:f=>{old=f;}};
 const final=await scope.captureBackgroundPdfVisualPage(args);assert.ok(old?.partial&&old.current());assert.equal(final?.partial,undefined,'final real region must not reuse previous snapshot graph latch');assert.ok(final?.current());assert.equal(final.rows.length,2);assert.equal(closed,1);assert.equal(scope.readBackgroundPdfVisualPage(job,1),final);assert.notEqual(old.pngSHA,final.pngSHA);assert.equal(old.originalPNGSHA,final.originalPNGSHA);assert.deepEqual(encodes,[1,2],'unchanged original only encoded once, changed target twice');
});

test('actual visible draft cannot count erased or blank paper as a translated or retained reading',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const width=20,height=10,beforePixels=new Uint8ClampedArray(width*height*4).fill(255),afterPixels=beforePixels.slice(),put=(a,x,y,r,g,b)=>a.set([r,g,b,255],(y*width+x)*4);
 put(beforePixels,1,1,0,0,0); // erased original source, no actual target ink
 put(beforePixels,9,1,0,0,130);put(afterPixels,9,1,0,0,130); // genuinely retained printed literal
 for(let y=1;y<4;y++){put(afterPixels,14,y,20,20,20);put(afterPixels,16,y,20,20,20);} // actual translated target
 const units=['Erased heading','Invisible URL','Printed SKU','Actual text'].map(orig=>({orig})),rows=units.map((u,rowId)=>({rowId,source:u.orig,boxes:[[rowId*4,0,rowId*4+4,4]]}));
 const region={width,height,rows,placements:[{rowId:0,source:'Erased heading',translation:'已翻標題',boxes:[[0,0,4,4]]},{rowId:3,source:'Actual text',translation:'實際中文',boxes:[[12,0,18,4]]}]};
 const rowsActual=collectVisualDraftSearchRows({region,section:{units},beforePixels,afterPixels,width,height});
 assert.deepEqual(rowsActual.map(r=>[r.rowId,r.translation]),[[2,'Printed SKU'],[3,'實際中文']]);
});

test('an actual normal direct frame is independent of an unpainted optional cover; a painted cover still revokes',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),{getPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 const selection=layout.match(/if\(ordinaryAdaptiveOperation(?:&&ordinaryCoverPainted)?\)adaptivePreviewGuards\.push\(ordinaryAdaptiveOperation\.terminal\);/u)?.[0];assert.ok(selection);
 // Actual layout terminal selection, same returned proof field and real
 // direct queue/generation. No fabricated physical/native approval.
 const build=new Function('ordinaryAdaptiveOperation','ordinaryCoverPainted','adaptivePreviewGuards',selection+';return {direct:true,...(adaptivePreviewGuards.length?{nativeOrdinaryAdaptiveCurrent:()=>adaptivePreviewGuards.every(check=>check())}:{})};');
 for(const painted of [false,true]){
  let live=true;const phases=[],cover=Object.freeze({page:1,rows:[],localMultilineRows:[],current:()=>live});
  const j={doc:{sections:[{p:1}],export:async(_im,_r,_p,_cs,control)=>{assert.equal(control.nativeOrdinaryAdaptiveCover,cover);const result=build({terminal:()=>live},painted,[]);live=false;return result;}},sections:[{p:1,lines:['same'],result:['same']}],imageSections:[],repairs:[]};
  const args={nativeOrdinaryAdaptiveCover:cover,nativeOrdinaryVisualDraftOverlay:true,uiCurrent:()=>true,uiPhase:p=>phases.push(p)};
  if(painted){await assert.rejects(getPdfDirectPreview(j,1,()=>[{},{}],args));assert.ok(phases.includes('ui-direct-proof-adaptive-cover-held'));}
  else{const frame=await getPdfDirectPreview(j,1,()=>[{},{}],args);assert.ok(frame?.generation.current());assert.equal(frame.pdf.nativeOrdinaryAdaptiveCurrent,undefined);}
 }
});

test('ordinary final frame is captured before its actual temporary original parser lease expires',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{beginPdfUploadIdentity,pdfDirectSourceSession,readPdfDirectOriginalLease}=await import('../src/pdf-preview-session.mjs');
 const source=new Uint8Array([37,80,68,70,45,49,46,55,10,37,37,69,79,70]),identity=beginPdfUploadIdentity(source),edition=await identity.digest;
 assert.ok(edition);
 const parser={annotationStorage:{size:0}},session=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:()=>({promise:Promise.resolve(parser),destroy:async()=>{}})});
 const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]};
 const encodes=[0,0],allocate=()=>Array.from({length:2},(_,i)=>{const c=createCanvas(12,10);c.toBlob=cb=>{encodes[i]++;cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));};return c;});
 let prior,leaseWitness,closed=0;
 const doc={fileDigest:edition,sections:[section],openVisualDraftPageWorker({current}){return {close:async()=>{closed++;await session.close();},async exportPage(page,notes,repairs,canvases,control){return session.withDocumentShared(async (original,lease)=>{
  leaseWitness=()=>readPdfDirectOriginalLease(lease,{source,edition})===original;
  assert.ok(leaseWitness());for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
  const pdf={direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>leaseWitness()&&current(),nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};
  assert.equal(await control.nativeOrdinaryProgressFrame(pdf),true);await control.nativeOrdinaryFinalFrame?.(pdf);return pdf;
 });}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},args={job,page:1,allocate,figureRevision:()=>['g'],current:()=>true,onProgress:f=>{prior=f;}};
 const final=await scope.captureBackgroundPdfVisualPage(args);
 assert.ok(prior?.partial&&prior.current());assert.equal(leaseWitness(),false,'the parser lease really expired after composition');assert.equal(closed,1);assert.ok(final?.current()&&scope.isCapturedVisualDraftFrame(final));assert.equal(final.partial,undefined);assert.equal(scope.readBackgroundPdfVisualPage(job,1),final);assert.deepEqual(encodes,[1,1],'unchanged target and original snapshot bytes are reused, no repeated encode');
 body.result[0]='修改';assert.equal(final.current(),false);
});

test('ordinary in-lease capture cannot accept a rejected alternate result or changed actual owner graph',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 for(const variant of ['different-result','changed-region','revoked-before-capture']){
  const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]},allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
  let active=true;
  const doc={fileDigest:'e'.repeat(64),sections:[section],openVisualDraftPageWorker({current}){return {close:async()=>{active=false;},async exportPage(page,notes,repairs,canvases,control){for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);const pdf={direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>active&&current(),nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};
   if(variant==='revoked-before-capture')active=false;assert.equal(await control.nativeOrdinaryFinalFrame(pdf),variant!=='revoked-before-capture');active=false;
   if(variant==='changed-region')pdf.nativeRegion.placements[0].translation='錯譯';return variant==='different-result'?{...pdf}:pdf;
  }};}};
  const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'};assert.equal(await scope.captureBackgroundPdfVisualPage({job,page:1,allocate,figureRevision:()=>['g'],current:()=>true}),null);assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);
 }
});

test('selected ordinary direct frame retains actual temporary source lease custody only for same returned canvas and source',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{beginPdfUploadIdentity,pdfDirectSourceSession,readPdfDirectOriginalLease}=await import('../src/pdf-preview-session.mjs');
 for(const variant of ['valid','alternate','changed-region','changed-descriptor','changed-canvas','revoked','strict','damaged']){
  const source=new Uint8Array([37,80,68,70,45,49,46,55,10,37,37,69,79,70]),identity=beginPdfUploadIdentity(source),edition=await identity.digest;
  const parser={annotationStorage:{size:0}},session=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:()=>({promise:Promise.resolve(parser),destroy:async()=>{}})});
  const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]},cover={page:1,rows:[],current:()=>true};
  const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});let witness,returned,canvases,calls=0;
  const doc={fileDigest:edition,sections:[section],async export(_notes,_repairs,_page,cv,control){calls++;canvases=cv;return session.withDocumentShared(async(original,lease)=>{
   witness=()=>readPdfDirectOriginalLease(lease,{source,edition})===original;
   for(const c of cv){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}cv[1].getContext('2d').fillRect(1,1,3,2);
   const pdf={direct:true,blob:null,layout:[],overflow:[],nativeOrdinaryAdaptiveCurrent:()=>variant!=='revoked'&&witness()&&control.nativeReviewedCurrent(),nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};
   if(variant==='damaged')pdf.nativeReviewedDamagedCurrent=()=>witness();
   await control.nativeOrdinarySelectedFinalFrame?.(pdf);
   if(variant==='changed-region')pdf.nativeRegion.placements[0].translation='錯譯';
   if(variant==='changed-descriptor')pdf.nativeOrdinaryAdaptiveCurrent=()=>false;
   if(variant==='changed-canvas')cv[1].getContext('2d').clearRect(7,7,1,1);
   returned=variant==='alternate'?{...pdf}:pdf;return returned;
  });}};
  const phases=[];const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},opts={nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:variant!=='strict',nativeOrdinaryAdaptiveCover:cover,nativeReviewedDamagedCover:variant==='damaged'?cover:null,figureRevision:()=>['g'],uiCurrent:()=>true,uiPhase:stage=>phases.push(stage)};
  try{
   const request=scope.getPdfDirectPreview(job,1,allocate,opts);
   if(variant!=='valid'){await assert.rejects(request,undefined,variant);const expected={'alternate':'ui-direct-selected-result-held','changed-region':'ui-direct-selected-current-region-held','changed-descriptor':'ui-direct-selected-current-descriptor-held','changed-canvas':'ui-direct-selected-current-pixels-held','revoked':'ui-direct-selected-capture-native-held'}[variant];if(expected)assert.ok(phases.includes(expected),variant+': '+phases.join(','));continue;}
   const frame=await request;
   assert.equal(witness(),false,'actual temporary parser lease has ended');assert.equal(frame.pdf,returned);assert.equal(frame.canvases,canvases);assert.equal(frame.pdf.nativeOrdinaryAdaptiveCurrent(),false,'native authority is not extended');assert.ok(frame.generation.current());
   assert.equal(await scope.getPdfDirectPreview(job,1,allocate,opts),frame);assert.equal(calls,1);
   const reservation=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(reservation);assert.equal(await reservation.ready(),true);
   try{const saved=await scope.capturePdfVisualDraftFrameForSave({job,page:1,reservation,allocate,figureRevision:opts.figureRevision,expectedCover:cover,reuseOnly:true,nativeOrdinaryVisualDraftOverlay:true});assert.ok(saved?.current());assert.equal(saved.reusedCurrentPreview,true);assert.equal(saved.saveVerified,false);assert.equal(calls,1);}finally{reservation.release();}
   body.result[0]='其他譯文';assert.equal(frame.generation.current(),false);
  }finally{await session.close();}
 }
});

test('actual Save collector does not block complete verified frames on an optional history write',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),history=Promise.withResolvers(),calls=[];const frame=page=>({page,current:()=>true});
 const out=await Promise.race([collectVisualDraftFramesInOrder({pageCount:3,current:()=>true,reuse:p=>p===2?frame(p):null,render:async p=>{calls.push('render'+p);return frame(p);},onFrame:async f=>{calls.push('history'+f.page);await history.promise;},waitOnFrame:false}),new Promise(r=>setTimeout(()=>r('blocked'),50))]);
 history.resolve();assert.notEqual(out,'blocked');assert.deepEqual(out.frames.map(f=>f.page),[1,2,3]);assert.deepEqual(calls.filter(x=>x.startsWith('render')),['render1','render3']);
});

test('ordinary Save missing page uses the same retained source inputs and captures the final frame before the renderer lease retires',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const create=()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 const unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]};
 const section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]},doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){}},job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'};
 const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);
 const terms=new Map(),split=[{ordinal:0,token:{}}],blocked=u=>u!==unit;let calls=0,physical=true,delivered=false;
 const worker={async exportPage(page,notes,repairs,canvases,control){
  calls++;assert.equal(control.nativeRetainedOrdinaryBody,job.sections);assert.equal(control.nativeRetainedOrdinaryTerms,terms);assert.equal(control.nativeRetainedOrdinarySplitReadings,split);assert.equal(control.nativeRetainedOrdinaryBlocked(page,0),false);
  for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}let g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
  const pdf={direct:true,blob:null,nativeRegion:{page,width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]},layout:[],overflow:[],nativeOrdinaryAdaptiveCurrent:()=>physical};
  delivered=await control.nativeOrdinaryFinalFrame(pdf);physical=false;return pdf;
 }};
 try{
  const saved=await scope.capturePdfVisualDraftFrameForSave({job,page:1,reservation:lease,allocate:()=>[create(),create()],figureRevision:()=>['g'],nativeOrdinaryVisualDraftOverlay:true,worker,retainedOrdinaryBlocked:blocked,retainedOrdinaryTerms:terms,retainedOrdinarySplitReadings:split});
  assert.equal(calls,1);assert.equal(delivered,true);assert.ok(saved?.current());assert.equal(saved.rows[0].translation,'戴防護具');assert.equal(saved.saveVerified,false);
 }finally{lease.release();}
});
test('resource-selected shared background pool admits more than six lanes without hard-coded page or device caps',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs');
 const batch=scope.beginBackgroundPdfVisualBatch({jobCurrent:()=>true,current:()=>true,maximumWorkers:10});assert.ok(batch);assert.equal(scope.backgroundPdfVisualBatchCurrent(batch),true);await scope.finishBackgroundPdfVisualBatch(batch);
 const job={doc:{sections:Array.from({length:40},()=>({}))}};
 const single=scope.beginBackgroundPdfVisualBatch({job,current:()=>true,maximumWorkers:5});assert.ok(single);await scope.finishBackgroundPdfVisualBatch(single);
});

test('resource-selected save collector handles a 30-page document with five concurrent missing pages, reusing all other frames',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs');
 let active=0,peak=0,closed=0,reuses=0;const created=[],frame=page=>({page,current:()=>true});
 const result=await collectVisualDraftFramesInOrder({pageCount:30,maximumWorkers:5,current:()=>true,
  reuse:async p=>{reuses++;return p<=25?frame(p):null;},
  openWorker:()=>({exportPage(){},close(){closed++;}}),
  render:async p=>{created.push(p);peak=Math.max(peak,++active);await new Promise(r=>setTimeout(r,8));active--;return frame(p);}});
 assert.equal(reuses,30);assert.equal(peak,5);assert.equal(closed,5);assert.deepEqual(created,[26,27,28,29,30]);assert.deepEqual(result.frames.map(f=>f.page),Array.from({length:30},(_,i)=>i+1));
});

test('terminal preview hold cannot block an independently verified existing current snapshot; true missing held frame is not rendered again',async()=>{
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs');
 let opens=0,rendered=[];const f=page=>({page,current:()=>true}),args={pageCount:3,maximumWorkers:3,current:()=>true,canRenderMissing:p=>p!==2,openWorker:()=>({exportPage(){},close(){}}),render:p=>{rendered.push(p);opens++;return f(p);}};
 const reused=await collectVisualDraftFramesInOrder({...args,reuse:p=>p===2?f(p):null});
 assert.deepEqual(reused.frames.map(x=>x.page),[1,2,3]);assert.deepEqual(rendered,[1,3]);
 rendered=[];opens=0;assert.equal(await collectVisualDraftFramesInOrder({...args,reuse:()=>null}),null);assert.equal(opens,0);assert.deepEqual(rendered,[]);
});

test('new current supplemental whole owner cannot reuse previous visual frame missing its actual group paint',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(24,16);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const units=['Safety: keep hands away','Report problems immediately.'].map(orig=>({orig,text:orig,tr:null})),section={p:1,view:{viewBox:[0,0,24,16],rotation:0},units},body={lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:[true,true]};
 const source=body.lines.join(' '),target='安全：雙手遠離。發生問題立即通報。';let calls=0,live=true;
 const doc={fileDigest:'8'.repeat(64),sections:[section],openVisualDraftPageWorker(){return {close:async()=>{},async exportPage(_p,_notes,_repairs,canvases,control){calls++;for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,24,16);g.fillStyle='#000';g.fillRect(1,1,6,2);g.fillRect(1,9,6,2);}const group=control.nativeOrdinaryAdaptiveCover?.supplementalGroups?.[0],placements=[];
 if(group){const g=canvases[1].getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,24,16);g.fillStyle='#000';g.fillRect(2,3,10,2);g.fillRect(2,11,9,2);placements.push({rowId:0,memberOrdinals:[0,1],wholeNativeGroup:true,source,translation:group.target,boxes:[[0,0,14,6],[0,8,14,14]]});}
 return {direct:true,blob:null,nativeRegion:{width:24,height:16,rows:units.map((u,rowId)=>({rowId,source:u.orig,boxes:[[0,rowId*8,14,rowId*8+6]]})),placements,protectedPaint:[]}};}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},base={job,page:1,allocate,figureRevision:()=>['g'],current:()=>true};
 const old=await scope.captureBackgroundPdfVisualPage(base);assert.ok(old?.current());assert.equal(calls,1);
 const cover={page:1,rows:[],localMultilineRows:[],supplementalGroups:[{ordinals:[0,1],source,target,current:()=>live}],current:()=>true};
 assert.equal(scope.readBackgroundPdfVisualPage(job,1,{expectedCover:cover}),null,'old frame was never offered the whole supplemental group');
 const next=await scope.captureBackgroundPdfVisualPage({...base,cover});assert.ok(next?.current());assert.equal(calls,2);assert.notEqual(next.pngSHA,old.pngSHA);assert.equal(scope.readBackgroundPdfVisualPage(job,1,{expectedCover:cover}),next);
 const changed={...cover,supplementalGroups:[{...cover.supplementalGroups[0],target:'其他譯文'}]};assert.equal(scope.readBackgroundPdfVisualPage(job,1,{expectedCover:changed}),null);live=false;assert.equal(scope.readBackgroundPdfVisualPage(job,1,{expectedCover:cover}),null);
});

test('a foreground cache offered the current whole group is not proof of actual mounted painting',async()=>{
 const {cachedForegroundSupplementalOwnersMounted}=await import('../src/pdf-preview-scope.mjs');const source='New Procedure: whole source',target='新版流程：完整譯文。',group={ordinals:[20,21],source,target,current:()=>true},cover={page:1,supplementalGroups:[group],current:()=>true};
 const row={rowId:20,memberOrdinals:[20,21],wholeNativeGroup:true,source,translation:target,boxes:[[10,10,200,40]]};
 const missing={placements:[{...row,memberOrdinals:[20],wholeNativeGroup:false}]};
 assert.equal(cachedForegroundSupplementalOwnersMounted({cover,page:1,nativeRegion:missing}),false);
 assert.equal(cachedForegroundSupplementalOwnersMounted({cover,page:1,nativeRegion:{placements:[row]}}),true);
 assert.equal(cachedForegroundSupplementalOwnersMounted({cover,page:1,nativeRegion:{placements:[row,row]}}),false);
 assert.equal(cachedForegroundSupplementalOwnersMounted({cover,page:1,nativeRegion:{placements:[{...row,translation:'其他'}]}}),false);
 assert.equal(cachedForegroundSupplementalOwnersMounted({cover:null,page:1,nativeRegion:missing}),true);
});

test('foreground cache offered but did not paint supplemental group uses one actual background attempt',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(24,16);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const units=['Safety: keep hands away','Report problems immediately.'].map(orig=>({orig,text:orig,tr:null})),section={p:1,view:{viewBox:[0,0,24,16],rotation:0},units},body={lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:[true,true]};
 const source=body.lines.join(' '),target='安全：雙手遠離。發生問題立即通報。',cover={page:1,rows:[],localMultilineRows:[],supplementalGroups:[{ordinals:[0,1],source,target,current:()=>true}],current:()=>true};
 let foreground=0,background=0;function frame(canvases,paint){for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,24,16);g.fillStyle='#000';g.fillRect(1,1,6,2);g.fillRect(1,9,6,2);}const placements=[];
 if(paint){const g=canvases[1].getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,24,16);g.fillStyle='#000';g.fillRect(2,3,10,2);g.fillRect(2,11,9,2);placements.push({rowId:0,memberOrdinals:[0,1],wholeNativeGroup:true,source,translation:target,boxes:[[0,0,14,6],[0,8,14,14]]});}
 return {direct:true,blob:null,nativeRegion:{width:24,height:16,rows:units.map((u,rowId)=>({rowId,source:u.orig,boxes:[[0,rowId*8,14,rowId*8+6]]})),placements,protectedPaint:[]}};}
 const doc={fileDigest:'9'.repeat(64),sections:[section],async export(_im,_r,_p,canvases,control){foreground++;assert.equal(control.nativeOrdinaryAdaptiveCover,cover);return frame(canvases,false);},openVisualDraftPageWorker(){return {close:async()=>{},async exportPage(_p,_notes,_repairs,canvases,control){background++;assert.equal(control.nativeOrdinaryAdaptiveCover,cover);return frame(canvases,true);}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},figureRevision=()=>['g'];
 const cached=await scope.getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:true,nativeOrdinaryAdaptiveCover:cover,figureRevision});assert.ok(cached?.generation.current());assert.equal(foreground,1);assert.equal(background,0);
 const args={job,page:1,allocate,figureRevision,current:()=>true,cover},mounted=await scope.captureBackgroundPdfVisualPage(args);assert.ok(mounted?.current());assert.equal(background,1);assert.equal(mounted.reusedCurrentPreview,false);assert.deepEqual(mounted.rows[0].memberOrdinals,[0,1]);assert.equal(mounted.rows[0].translation,target);
 assert.equal(await scope.captureBackgroundPdfVisualPage(args),mounted);assert.equal(background,1,'no duplicate background paint after actual group mounted');
 // This is exactly the application path after a source-proved complete
 // supplemental whole group. Object spread used to drop private byte seal
 // even though source/physical rows remained current and visibly mounted.
 assert.equal(scope.isCapturedVisualDraftFrame(mounted),true);let projectionCurrent=true;
 const old=Object.freeze({...mounted,current:()=>mounted.current()&&projectionCurrent});assert.equal(scope.isCapturedVisualDraftFrame(old),false);
 const projected=scope.narrowCapturedVisualDraftFrameCurrent(mounted,()=>projectionCurrent);assert.ok(projected?.current());assert.equal(scope.isCapturedVisualDraftFrame(projected),true);
 assert.equal(projected.png,mounted.png);assert.equal(projected.originalPNG,mounted.originalPNG);assert.equal(projected.rows,mounted.rows);assert.equal(projected.pngSHA,mounted.pngSHA);assert.equal(projected.saveVerified,false);
 assert.equal(scope.narrowCapturedVisualDraftFrameCurrent(old,()=>true),null);assert.equal(scope.narrowCapturedVisualDraftFrameCurrent(mounted,()=>false),null);
 projectionCurrent=false;assert.equal(projected.current(),false);projectionCurrent=true;assert.equal(projected.current(),false);assert.equal(mounted.current(),true);
 assert.equal(background,1,'retaining the exact current projected frame does not render again');
});

test('background entry refusal emits only closed stage for each already evaluated guard and never opens a duplicate worker',async()=>{
 const {captureBackgroundPdfVisualPage}=await import('../src/pdf-preview-scope.mjs');
 const {ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const u={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[u]},body={lines:[u.orig],result:[u.tr]};
 let opened=0,closed=0,rendered=0;
 const doc={fileDigest:'a'.repeat(64),sections:[section],openVisualDraftPageWorker(){opened++;return {close:async()=>{closed++;},exportPage:async()=>{rendered++;return null;}};}};
 const job={doc,sections:[body],imageSections:[undefined],repairs:[],glossary:'g'},args={job,page:1,allocate:()=>[],figureRevision:()=>['g'],current:()=>true};
 const run=async(overrides,stage,openCount=0,closeCount=openCount)=>{
  const seen=[],before=[opened,closed,rendered];
  assert.equal(await captureBackgroundPdfVisualPage({...args,...overrides,workerObserve:event=>seen.push(event)}),null);
  assert.deepEqual(seen,[{phase:'adaptive-stage',page:1,stage}]);
  assert.deepEqual(ordinaryVisualStageEvidence({...seen[0],source:'private text',path:'private path'},5),{stage,elapsedMs:5});
  assert.deepEqual([opened-before[0],closed-before[1],rendered-before[2]],[openCount,closeCount,0]);
 };
 await run({allocate:undefined},'ordinary-entry-admission-held');
 await run({job:{...job,sections:[]}},'ordinary-entry-input-held');
 await run({cover:{current:()=>false}},'ordinary-entry-generation-held');
 let calls=0;await run({current:()=>++calls<=2},'ordinary-entry-boundary-held');
 await run({cover:{page:2,current:()=>true}},'ordinary-entry-signature-held');
 await run({job:{...job,doc:{...doc,openVisualDraftPageWorker(){opened++;return null;}}}},'ordinary-entry-worker-held',1,0);
 await run({},'ordinary-entry-canvas-held',1,1);
 assert.equal(ordinaryVisualStageEvidence({stage:'ordinary-entry-private-data-held'},5),null);
 const invalid=[];
 assert.equal(await captureBackgroundPdfVisualPage({...args,page:'private-path',workerObserve:e=>invalid.push(e)}),null);
 assert.deepEqual(invalid,[{phase:'adaptive-stage',page:null,stage:'ordinary-entry-input-held'}]);
 assert.equal(await captureBackgroundPdfVisualPage({...args,allocate:undefined,workerObserve:()=>{throw Error('observer failure');}}),null);
});

test('settled actual direct ordinary canvas can be encoded once under the current Save lease; stale or foreign canvas cannot',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const create=()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 const unit={orig:'Wear PPE',text:'Wear PPE',tr:null,boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},sections=[section,{p:2,units:[]}],body={lines:[unit.orig],result:['戴防護具']},revision={};
 let calls=0,live=true;
 const doc={fileDigest:'a'.repeat(64),sections,nativeNormalPreviewRevision:()=>revision,renderComparison(){},async export(_notes,_rep,page,canvases){calls++;for(const c of canvases){const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);return {direct:true,blob:null,layout:[],overflow:[],nativeRegion:{page,width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:'戴防護具',boxes:[[0,0,10,4]]}]}};}};
 const job={doc,file:{},sections:[body,{}],imageSections:[],repairs:[],glossary:'g'},opts={nativeScopedPreview:true,nativeNormalPreviewReady:()=>{},nativeOrdinaryVisualDraftOverlay:true,uiCurrent:()=>live,figureRevision:()=>['g']};
 const frame=await scope.getPdfDirectPreview(job,1,()=>[create(),create()],opts);assert.ok(frame);
 for(const c of frame.canvases)bindCommittedRenderFrame(c,frame.generation);
 const [before,after]=frame.canvases,args={before,after,figureRevision:opts.figureRevision,current:()=>live};
 assert.equal(scope.currentSettledMountedOrdinaryVisualIntent(job,1,args),null,'unmounted cache has no display authority');
 assert.equal(scope.noteSettledMountedPdfPreview(job,1,{...opts,frame,pdf:frame.pdf,canvases:frame.canvases,generation:frame.generation}),true);
 assert.equal(scope.currentSettledMountedOrdinaryVisualIntent(job,1,{...args,before:create()}),null);
 const intent=scope.currentSettledMountedOrdinaryVisualIntent(job,1,args);assert.ok(intent?.current());
 let sourceLive=true;const savedSibling=await scope.captureSettledMountedOrdinaryVisualSnapshot({job,intent,body,current:()=>sourceLive});
 assert.ok(savedSibling?.current());assert.equal(savedSibling.reusedCurrentPreview,true);assert.equal(calls,1);
 assert.equal(await scope.captureSettledMountedOrdinaryVisualFrameForSave({job,intent,current:()=>true}),null);
 const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);
 try{
  const snapped=await scope.captureSettledMountedOrdinaryVisualFrameForSave({job,intent,reservation:lease,body,current:()=>true});
  assert.ok(snapped?.current());assert.equal(snapped.reusedCurrentPreview,true);assert.equal(calls,1);assert.equal(snapped.rows[0].translation,'戴防護具');
  live=false;assert.equal(snapped.current(),false);assert.equal(await scope.captureSettledMountedOrdinaryVisualFrameForSave({job,intent,reservation:lease,body,current:()=>true}),null);
  assert.ok(savedSibling.current(),'actual captured sibling stays source-current after selection retires');sourceLive=false;assert.equal(savedSibling.current(),false);sourceLive=true;assert.equal(savedSibling.current(),false,'stale source cannot revive captured frame');
 }finally{lease.release();}
});

test('Fo12 explicitly reserved original identifier keeps its genuine unchanged searchable source occurrence beside translated owner',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const width=32,height=8,beforePixels=new Uint8ClampedArray(width*height*4).fill(255),afterPixels=beforePixels.slice(),put=(a,x,y)=>a.set([0,0,0,255],(y*width+x)*4);
 const units=[{orig:'PM Kit P/N:'},{orig:'HT4500-HARP1'}],rows=[{rowId:0,source:units[0].orig,boxes:[[0,1,12,7]]},{rowId:1,source:units[1].orig,boxes:[[14,1,30,7]]}];
 put(beforePixels,15,3);put(afterPixels,15,3);put(afterPixels,3,3);
 const literal={rowId:1,source:units[1].orig,translation:units[1].orig,boxes:[[14,1,30,7]]},label={rowId:0,source:units[0].orig,translation:'保養套件料號：',boxes:[[0,1,12,7]]};
 const args={region:{width,height,rows,placements:[label,literal]},section:{units},beforePixels,afterPixels,width,height};
 assert.deepEqual(collectVisualDraftSearchRows(args).map(r=>[r.rowId,r.translation]),[[0,label.translation],[1,literal.translation]]);
 const changed=afterPixels.slice();put(changed,18,3);assert.deepEqual(collectVisualDraftSearchRows({...args,afterPixels:changed}).map(r=>r.rowId),[0]);
 const blank=afterPixels.slice();blank.set([255,255,255,255],(3*width+15)*4);assert.deepEqual(collectVisualDraftSearchRows({...args,beforePixels:blank,afterPixels:blank}).map(r=>r.rowId),[]);
 const cropped={...literal,boxes:[[14,1,20,7]]};assert.deepEqual(collectVisualDraftSearchRows({...args,region:{...args.region,placements:[label,cropped]}}).map(r=>r.rowId),[0]);
});

test('ordinary foreground forwards the exact retained source reading and protects an original literal before its neighboring label paint',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='foamtec-12'),body=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[0];
 assert.equal(body.lines[26],'HT4500-HARP1');assert.equal(body.result[26],body.lines[26]);assert.equal(body.unresolved[26],false);
 const {captureCurrentPreservedLiteralPlacement}=await import('../src/ordinary-source-literal-retention.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const units=body.lines.map((text,i)=>({orig:text,text,tr:i===26?null:body.result[i]})),section={p:1,units},terms=new Map(),split=[],literal=units[26];
 const source=new Uint8ClampedArray(16).fill(255);source.set([0,0,0,255],4);let current=true,blocked=false,control,proof;
 const job={doc:{sections:[section],export:async(_i,_r,page,_c,o)=>{
   control=o;assert.ok(o.nativeRetainedOrdinaryBody===job.sections);assert.equal(o.nativeRetainedOrdinaryTerms,terms);assert.equal(o.nativeRetainedOrdinarySplitReadings,split);assert.equal(o.nativeRetainedOrdinaryBlocked(page,26),false);
   proof=captureCurrentPreservedLiteralPlacement({unit:literal,row:{rowId:26,source:literal.orig,boxes:[[0,0,2,2]]},sourceOwner:{role:'native-extraction-source-items-only',sourceSHA:sha(literal.orig),indices:[90]},before:{width:2,height:2,getContext:()=>({getImageData:()=>({data:source.slice()})})},target:{canvas:{width:2,height:2},getImageData:()=>({data:source.slice()})},body:o.nativeRetainedOrdinaryBody[0],current:()=>current,retainedReadingCurrent:()=>!o.nativeRetainedOrdinaryBlocked(page,26)});
   assert.ok(proof?.current());return {direct:true};
 }},sections:[body],imageSections:[],repairs:[]};
 const frame=await scope.getPdfDirectPreview(job,1,()=>[{},{}],{nativeOrdinaryVisualDraftOverlay:true,retainedOrdinaryBlocked:u=>u!==literal||blocked,retainedOrdinaryTerms:terms,retainedOrdinarySplitReadings:split});
 assert.ok(frame?.pdf.direct);assert.ok(proof?.current());
 assert.equal(control.nativeRetainedOrdinaryBlocked(2,26),true);assert.equal(control.nativeRetainedOrdinaryBlocked(1,25),true);
 blocked=true;assert.equal(proof.current(),false);
 blocked=false;job.sections=[{...body}];current=false;assert.equal(control.nativeRetainedOrdinaryBlocked(1,26),true);
});

test('selectable positively painted translated owner does not depend on a fixed raster contrast threshold',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');const width=8,height=6,beforePixels=new Uint8ClampedArray(width*height*4).fill(255),afterPixels=beforePixels.slice(),put=(a,x,y,v)=>a.set([v,v,v,255],(y*width+x)*4);
 const units=[{orig:'Edge'}],rows=[{rowId:0,source:'Edge',boxes:[[0,0,3,3]]}],placements=[{rowId:0,source:'Edge',translation:'邊緣',boxes:[[4,0,7,3]]}];put(beforePixels,1,1,80);put(afterPixels,5,1,248);
 const args={section:{units},region:{width,height,rows,placements},beforePixels,afterPixels,width,height};assert.deepEqual(collectVisualDraftSearchRows(args).map(r=>r.translation),['邊緣']);
 const blank=afterPixels.slice();put(blank,5,1,255);assert.deepEqual(collectVisualDraftSearchRows({...args,afterPixels:blank}),[]);
 const unchanged=beforePixels.slice();assert.deepEqual(collectVisualDraftSearchRows({...args,afterPixels:unchanged}),[]);
});

test('every newly painted current owner can publish its real progressive frame beyond two checkpoints',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(20,24);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const units=['Clean chamber','Wear PPE','Close cover','Stop pump'].map((orig,i)=>({orig,text:orig,tr:['清潔腔室','穿戴防護具','關閉外蓋','停止泵浦'][i],boxes:[{x:1,y:20-i*6,w:12,h:3,text:orig}]})),section={p:1,view:{viewBox:[0,0,20,24],rotation:0},units},body={lines:units.map(u=>u.orig),result:units.map(u=>u.tr)},rows=units.map((u,rowId)=>({rowId,source:u.orig,boxes:[[0,rowId*6,15,rowId*6+5]]})),placements=[],published=[];
 let closed=0;const doc={fileDigest:'c'.repeat(64),sections:[section],openVisualDraftPageWorker({current}){let active=true;return {close:async()=>{active=false;closed++;},async exportPage(_p,_notes,_repairs,canvases,control){for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,20,24);}const g=canvases[1].getContext('2d');g.fillStyle='#000';const pdf={direct:true,blob:null,nativeOrdinaryAdaptiveCurrent:()=>active&&current(),nativeRegion:{width:20,height:24,rows,placements,protectedPaint:[]}};for(let i=0;i<units.length;i++){g.fillRect(1,i*6+1,4,2);placements.push({...rows[i],translation:units[i].tr});assert.equal(await control.nativeOrdinaryProgressFrame(pdf),true);assert.equal(await control.nativeOrdinaryProgressFrame(pdf),false);}return pdf;}};}};
 const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},final=await scope.captureBackgroundPdfVisualPage({job,page:1,allocate,figureRevision:()=>['g'],current:()=>true,onProgress:f=>published.push(f)});assert.deepEqual(published.map(f=>f.rows.length),[1,2,3,4]);assert.ok(published.every(f=>f.partial&&f.saveVerified===false&&f.current()));assert.ok(final?.current()&&scope.isCapturedVisualDraftFrame(final));assert.equal(final.rows.length,4);assert.equal(closed,1);
});

test('figure upgrade accepts independently verified reflow in nearby whitespace and rejects missing, foreign or unproved ownership',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs');
 for(const variant of ['reflow','missing','foreign','unproved','blank']){
  const unit={orig:'Clean cover.',text:'Clean cover.',tr:'清潔外蓋。',boxes:[{x:1,y:7,w:4,h:2,text:'Clean cover.'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]},row={rowId:0,source:unit.orig,boxes:[[0,1,5,4]]},cover={page:1,rows:[],current:()=>true},allocate=()=>[createCanvas(12,10),createCanvas(12,10)];
  const doc={fileDigest:'a'.repeat(64),sections:[section],hasEnglish:true,renderComparison(){},nativeNormalPreviewRevision:()=>null,async export(_notes,_r,_p,cv,control){
   for(const c of cv){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);g.fillStyle='#134c88';g.fillRect(9,7,2,2);}cv[0].getContext('2d').fillStyle='#000';cv[0].getContext('2d').fillRect(1,2,2,1);
   const first=control.nativeBodyOnlyPreview,box=first?[0,1,5,4]:[4,1,9,5],g=cv[1].getContext('2d');g.fillStyle=first?'#000':'#303030';if(variant!=='blank'||first)g.fillRect(first?1:5,2,first?2:3,1);
   const placement={...row,translation:!first&&variant==='foreign'?'外來錯譯':unit.tr,boxes:[box]},pdf={direct:true,blob:null,layout:[],overflow:[],nativeRegion:{page:1,width:12,height:10,rows:[row],placements:!first&&variant==='missing'?[]:[placement]}};
   if(!first&&variant!=='unproved'){pdf.nativeOrdinaryAdaptiveCurrent=()=>control.nativeReviewedCurrent()===true;assert.equal(control.nativeOrdinarySelectedFinalFrame(pdf),true);}
   return pdf;
  }};
  const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},opts={nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,nativeOrdinaryVisualDraftOverlay:true};
  const old=await scope.getPdfDirectPreview(job,1,allocate,{...opts,bodyOnly:true});for(const c of old.canvases)bindCommittedRenderFrame(c,old.generation);assert.ok(scope.noteNativeNormalPreviewFrame(job,1,old,...old.canvases));const token=scope.captureCurrentBodyOnlyPreview(job,1,...old.canvases);assert.ok(token);
  job.imageSections[0]={lines:['FIG'],result:['圖']};const next=await scope.getPdfDirectPreview(job,1,allocate,{...opts,priorBodyPreview:token,nativeOrdinaryAdaptiveCover:cover});assert.ok(next?.generation.current());
  assert.equal(scope.admitNativeNormalPreviewFrame(job,1,next,...old.canvases),variant==='reflow',variant);
  if(variant==='reflow'){assert.notDeepEqual(next.pdf.nativeRegion.placements[0].boxes,old.pdf.nativeRegion.placements[0].boxes);assert.deepEqual(next.canvases[1].getContext('2d').getImageData(9,7,2,2).data,old.canvases[1].getContext('2d').getImageData(9,7,2,2).data);}
 }
});

test('foreground exact native source pending cannot bypass the one real background painter; painted current owners are reused',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(28,22);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 // R16 Fo10/Fo23 terminal structure: no unresolved reading, a current
 // native ordinary source pending marker, and a partial foreground cache.
 for(const alreadyPainted of [false,true]){
  const units=['Install cover.','Clean chamber.','HT1234'].map(orig=>({orig,text:orig,tr:null})),section={p:1,view:{viewBox:[0,0,28,22],rotation:0},units},body={lines:units.map(u=>u.orig),result:['安裝外蓋。','清潔腔室。','HT1234'],unresolved:[false,false,false]};
  let foreground=0,background=0;const seen=[];
  const frame=(canvases,paint)=>{for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,28,22);g.fillStyle='#000';for(let i=0;i<3;i++)g.fillRect(1,1+i*7,6,2);}const g=canvases[1].getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,28,7);g.fillStyle='#000';g.fillRect(2,3,12,2);if(paint){g.fillStyle='#fff';g.fillRect(0,7,28,7);g.fillStyle='#000';g.fillRect(2,10,10,2);}
   const rows=units.map((u,rowId)=>({rowId,source:u.orig,boxes:[[0,rowId*7,20,rowId*7+6]]})),placements=[{rowId:0,source:body.lines[0],translation:body.result[0],boxes:[[0,0,20,6]]},...(paint?[{rowId:1,source:body.lines[1],translation:body.result[1],boxes:[[0,7,20,13]]}]:[])];
   const pending={page:1,rowId:1,source:body.lines[1],translation:body.result[1],state:'unsupported-layout',kind:'native-ordinary-current-source-pending'};
   return {direct:true,blob:null,nativeRegion:{width:28,height:22,rows,placements,protectedPaint:[]},layout:[pending],overflow:[pending]};};
  const doc={fileDigest:'7'.repeat(64),sections:[section],async export(_im,_r,_p,canvases){foreground++;return frame(canvases,alreadyPainted);},openVisualDraftPageWorker(){return {close:async()=>{},async exportPage(_p,_n,_r,canvases){background++;return frame(canvases,true);}};}};
  const job={doc,sections:[body],imageSections:[],repairs:[],glossary:'g'},figureRevision=()=>['g'];
  const cached=await scope.getPdfDirectPreview(job,1,allocate,{nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:true,figureRevision});assert.ok(cached?.generation.current());assert.equal(foreground,1);
  const args={job,page:1,allocate,figureRevision,current:()=>true,workerObserve:event=>seen.push(event.stage)};
  const mounted=await scope.captureBackgroundPdfVisualPage(args);assert.ok(mounted?.current());assert.equal(background,alreadyPainted?0:1);assert.equal(mounted.reusedCurrentPreview,alreadyPainted);assert.equal(mounted.rows.find(r=>r.rowId===1)?.translation,body.result[1]);assert.equal(mounted.overflow.length,0);
  assert.equal(seen.includes('ordinary-source-painter-dispatch'),!alreadyPainted);assert.equal(await scope.captureBackgroundPdfVisualPage(args),mounted);assert.equal(background,alreadyPainted?0:1);
 }
});

test('a revoked ordinary batch source worker cannot poison the next independently current page',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const allocate=()=>Array.from({length:2},()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
 const sections=Array.from({length:3},(_,i)=>({p:i+1,view:{viewBox:[0,0,12,10],rotation:0},units:[{orig:'Source '+i,text:'Source '+i,tr:'譯文'+i,boxes:[{x:0,y:1,w:10,h:2,text:'Source '+i}]}]}));
 const work=[],closed=[];let opened=0;
 const doc={fileDigest:'b'.repeat(64),sections,openVisualDraftPageWorker({current}){const id=++opened;let live=true;return {close:async()=>{live=false;closed.push(id);},async exportPage(page,notes,repairs,canvases,control){
  work.push([id,page]);if(!live||!current()||control.shouldStop())return null;
  if(page===1){live=false;return null;}
  const unit=sections[page-1].units[0];for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
  return {direct:true,blob:null,nativeRegion:{width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]}};
 }};}};
 const job={doc,sections:sections.map(s=>({lines:[s.units[0].orig],result:[s.units[0].tr]})),imageSections:[],repairs:[],glossary:'g'};
 const batch=scope.beginBackgroundPdfVisualBatch({job,current:()=>true,maximumWorkers:1});assert.ok(batch);
 const page=(p,more={})=>scope.captureBackgroundPdfVisualPage({job,page:p,allocate,figureRevision:()=>['g'],current:()=>true,batchToken:batch,...more});
 try{
  assert.equal(await page(1),null);assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);
  assert.equal(await page(2,{pageCurrent:()=>false}),null);
  assert.equal(await page(2,{job:{...job}}),null);
  const frame=await page(2);assert.ok(frame?.current());assert.equal(frame.rows[0].translation,'譯文1');
  assert.deepEqual(work,[[1,1],[2,2]]);assert.deepEqual(closed,[1]);assert.equal(scope.readBackgroundPdfVisualPage(job,1),null);
  assert.ok((await page(3))?.current());assert.deepEqual(work,[[1,1],[2,2],[2,3]]);
 }finally{await scope.finishBackgroundPdfVisualBatch(batch);}
 assert.deepEqual(closed,[1,2]);
});
