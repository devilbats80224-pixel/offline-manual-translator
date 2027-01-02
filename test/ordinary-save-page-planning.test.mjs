import {captureCurrentCompleteVisualSave} from '../src/current-complete-visual-save.mjs';
import {unmountedCurrentVisualDraft} from './unmounted-current-visual-draft-fixture.mjs';
import {readCompletedNativePreviewFile} from '../src/pdf-preview-scope.mjs';
import {currentArchiveFramesFixture} from './unmounted-current-visual-draft-fixture.mjs';
import {unchangedNativeVisualPage} from '../src/unchanged-native-visual-page.mjs';
import {createAdaptivePageWorkController,nativePageWorkCost} from '../src/bounded-page-work.mjs';
import {createOrdinaryVisualBoundaryCheck} from '../src/ordinary-visual-boundary.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('actual ordinary Save route plans selected current page and complete native candidate pages before a whole native dispatch',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function exportResult('),b=app.indexOf('let sopWarmComparison',a),route=app.slice(a,b);
 assert.match(route,/ordinaryNativePagePlan\(/u);
 assert.ok(route.indexOf('ordinaryNativePagePlan(')<route.indexOf("observe('native-export-entered')"));
 assert.match(app.slice(app.indexOf("async function ordinaryNativePagePlan("),a),/currentOrdinarySaveRoute\(/u);
});
test('partial native intent elsewhere cannot force a native export of the actual ordinary selected frame',async()=>{
 const {currentOrdinarySaveRoute}=await import('../src/mixed-visual-draft-route.mjs');
 const row=(page,hasStrictIntent,allCurrentTranslatedRowsCovered=false)=>({page,hasStrictIntent,allCurrentTranslatedRowsCovered,sourceOnly:true,paintAuthority:false});
 const audit={pages:[row(1,true),row(2,false),row(3,true)]};
 const ordinary={audit,selectedPage:2,knownDraft:true,hasCurrentFrame:true,images:[false,true,false]};
 assert.deepEqual(currentOrdinarySaveRoute(ordinary),{route:'visual',completePages:[]});
 assert.deepEqual(currentOrdinarySaveRoute({...ordinary,selectedPage:1}),{route:'native',completePages:[]});
 assert.deepEqual(currentOrdinarySaveRoute({...ordinary,selectedPage:1,hasCurrentFrame:false}),{route:'visual',completePages:[]});
 const fullCandidate={pages:[row(1,true),row(2,false),row(3,true,true)]};
 assert.deepEqual(currentOrdinarySaveRoute({...ordinary,audit:fullCandidate}),{route:'native',completePages:[3]});
 assert.deepEqual(currentOrdinarySaveRoute({...ordinary,audit:fullCandidate,images:[false,true,true]}),{route:'visual',completePages:[]},'body-only proof does not claim graphic completeness');
 assert.equal(currentOrdinarySaveRoute({...ordinary,audit:{pages:[{...row(1,true),paintAuthority:true},row(2,false),row(3,true)]}}),null);
 assert.equal(currentOrdinarySaveRoute({...ordinary,audit:null}),null);
});
test('real ordinary export orchestration does one current source audit and never enters native renderer for unrelated partial intent',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function ordinaryNativePagePlan('),b=app.indexOf('let sopWarmComparison',a);
 const {currentOrdinarySaveRoute}=await import('../src/mixed-visual-draft-route.mjs');
 const stage={dataset:{page:'2',ready:'true',imagesReady:'true',updating:'false'}},control={dataset:{}},calls=[];
 const row=(page,hasStrictIntent)=>({page,hasStrictIntent,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false});
 const doc={fileDigest:'a'.repeat(64),sections:[{p:1},{p:2}],renderComparison:true,
  async hasCurrentStrictNativeSaveRoute({audit}){calls.push(audit?'audit':'whole');assert.equal(audit,true);return {pages:[row(1,true),row(2,false)]};},
  async export(){calls.push('native-export');throw Error('wrong native dispatch');}};
 const j={doc,bundledDraftRevision:'same',reviewedPackCheck:'draft',imageSections:[{lines:[],result:[]},{lines:[],result:[]}],repairs:[]};
 const frame={page:2,current:()=>true},archive={page:1,current:()=>true,reusedArchive:true};
 const deps={captureCurrentCompleteVisualSave,compareTicket:1,isCapturedVisualDraftFrame:()=>false,currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),readCompletedNativePreviewFile,compareJob:j,currentCompleteArchiveFrames:currentArchiveFramesFixture(app),createAdaptivePageWorkController,nativePageWorkCost,currentOrdinarySaveRoute,createOrdinaryVisualBoundaryCheck,ordinaryArchiveReadOptions:()=>({terms:new Map(),blocked:()=>false}),ordinaryVisualCompletionStates:new WeakMap(),syntheticPublic:false,__LITE__:false,fullSopOffline:false,corrections:[],running:null,halt:null,cancelled:false,nativeSelectionEpoch:1,
  StaleRenderGenerationError:class extends Error{},reservePdfPreviewForSave:()=>({ready:async()=>true,current:()=>true,release(){}}),currentDocumentExport:(_j,_g,fn)=>fn(()=>true),
  prepareReviewedDamagedExportCover:()=>null,prepareOrdinaryAdaptivePreviewCover:()=>null,coverageRevision:()=>[],matchMedia:()=>({matches:false}),navigator:{hardwareConcurrency:8,deviceMemory:8},document:{createElement:()=>({})},
  $:id=>id==='pdf-compare-stage'?stage:id==='pdf-compare-page'?{value:'2'}:control,
  capturePdfVisualDraftFrameForSave:async({page,reuseOnly})=>{calls.push('capture'+page);return page===2&&reuseOnly?frame:null;},
  captureBundledVisualDraftFrameForSave:async({page,workCurrent,protectedSourcePages})=>{assert.equal(workCurrent(),true);assert.deepEqual(protectedSourcePages,[]);calls.push('archive'+page);return page===1?archive:null;},
  collectVisualDraftFramesInOrder:async({reuse,current})=>{calls.push('visual-collector');assert.equal(await reuse(2,current),frame);assert.equal(await reuse(1,current),archive);return null;}};
 const run=new Function(...Object.keys(deps),app.slice(a,b)+'return exportResult;')(...Object.values(deps));
 await assert.rejects(run(j,{doc},()=>true),/原位預覽無法安全匯出/);
 assert.deepEqual(calls,['capture2','audit','visual-collector','capture1','archive1']);assert.equal(JSON.parse(control.dataset.ordinaryNativePagePlan).route,'visual');
});
test('an actual source-reviewed raster page requires original native graph custody even when selected page is ordinary',async()=>{
 const {currentOrdinarySaveRoute,mixedVisualDraftPages,mixedNativeOutputIncompletePages}=await import('../src/mixed-visual-draft-route.mjs');
 const audit={pages:[1,2,3].map(page=>({page,hasStrictIntent:false,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false}))};
 const options={audit,selectedPage:2,knownDraft:true,hasCurrentFrame:true,images:[true,false,true]};
 assert.equal(currentOrdinarySaveRoute({...options,protectedSourcePages:[1,3]}).route,'native');
 assert.equal(currentOrdinarySaveRoute({...options,protectedSourcePages:[4]}),null);
 assert.deepEqual(mixedVisualDraftPages({pageCount:3,layout:[],overflow:[1,2,3].map(page=>({page,source:'x',translation:'中文'})),known:true,cachedPages:[2],protectedSourcePages:[1,3]}),[2]);
 assert.deepEqual(mixedNativeOutputIncompletePages({nativeText:[1,2,3].map(page=>({page,text:''})),body:[[1],[2],[3]].map(()=>[{source:'x',target:'中文'}]),images:[[],[],[]],layout:[],protectedSourcePages:[1,3]}),[2]);
});
test('real current source custody helper accepts only revalidated exact claims, not generic graphic draft geometry or serialized markers',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function currentSourceProtectedPages('),b=app.indexOf('async function ordinaryNativePagePlan(',a);
 const token=Object.freeze({owner:'actual private proof'}),good={publicImageSourceReadings:[{owner:'verified'}]},generic={labelBoxes:[{i:0,box:[0,0,1,1]}]},forged={publicImageSourceReadings:[{owner:'fake'}]};
 const job={doc:{preparePublicTechnicalImageSource:async()=>token},imageSections:[good,generic,forged]};
 const calls=[];const deps={termsFor:()=>new Map(),bulkSourceFence:(_j,page)=>({current:()=>true,edition:'a'.repeat(64),rotation:0,overridden:()=>false}),publicTechnicalImageClaimAt:()=>null,
 verifiedBulkSavedMarkers:(t,e,edition,p,rotation,overridden)=>{assert.equal(t,token);assert.equal(overridden(),false);calls.push(p);return e===good?good.publicImageSourceReadings:[];},StaleRenderGenerationError:class extends Error{}};
 const run=new Function(...Object.keys(deps),app.slice(a,b)+'return currentSourceProtectedPages;')(...Object.values(deps));
 assert.deepEqual(await run(job,()=>true),[1]);assert.deepEqual(calls,[1,3]);
 await assert.rejects(run(job,()=>false),deps.StaleRenderGenerationError);
});


test('actual Save page timing keeps only bounded closed events and never arbitrary worker details',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('function visualDraftPageTiming('),b=app.indexOf('async function exportResult(',a);
 assert.ok(a>=0&&b>a);let now=10,published;
 const make=new Function(app.slice(a,b)+'return visualDraftPageTiming;')();
 const observe=make(4,value=>{published=JSON.parse(value);},()=>now++);
 observe({page:0,phase:'capture-start'});observe({page:1,phase:'private-file-name'});observe({page:1,phase:'layout-stage',stage:'private-content'});assert.equal(published,undefined);
 observe({page:2,phase:'capture-start',name:'not retained'});observe({page:2,phase:'layout-stage',stage:'ui-layout-enter',source:'not retained'});observe({page:2,phase:'archive-reused'});
 assert.deepEqual(published,[{page:2,phase:'capture-start',elapsed:1},{page:2,phase:'layout-stage',stage:'ui-layout-enter',elapsed:2},{page:2,phase:'archive-reused',elapsed:3}]);
 for(let i=0;i<120;i++)observe({page:3,phase:'capture-end'});
 assert.equal(published.length,100);
});

test('exact current paired reservation native source page cannot be replaced by cached visual draft during mixed Save',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function ordinaryNativePagePlan('),b=app.indexOf('function visualDraftPageTiming(',a);assert.ok(a>=0&&b>a);
 const {currentOrdinarySaveRoute,mixedVisualDraftPages,mixedNativeOutputIncompletePages}=await import('../src/mixed-visual-draft-route.mjs');
 const nativePlan=new Function('currentOrdinarySaveRoute','createOrdinaryVisualBoundaryCheck',app.slice(a,b)+'return ordinaryNativePagePlan;')(currentOrdinarySaveRoute,createOrdinaryVisualBoundaryCheck);
 const row=(page,extra={})=>({page,hasStrictIntent:false,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false,intents:[],...extra});
 const exact=row(1,{hasStrictIntent:true,intents:['paired-reservation-emphasis'],nativeOnlySourceRows:[{kind:'paired-reservation-emphasis',ordinals:[21]}],coveredRows:[{ordinal:21,source:'exact-source',target:'exact-target'}]}),plain=row(2);
 const j={imageSections:[{lines:[],result:[]},{lines:[],result:[]}]};let live=true;
 const make=pages=>{const doc={hasCurrentStrictNativeSaveRoute:async()=>({pages})};j.doc=doc;return {j,doc,current:()=>live,selectedPage:2,knownDraft:true,hasCurrentFrame:true,protectedSourcePages:[]};};
 const plan=await nativePlan(make([exact,plain]));assert.equal(plan.route,'native');assert.deepEqual(plan.protectedSourcePages,[1]);
 assert.deepEqual(mixedVisualDraftPages({pageCount:2,layout:[],overflow:[1,2].map(page=>({page,source:'x',translation:'中文'})),known:true,cachedPages:[1,2],protectedSourcePages:plan.protectedSourcePages}),[2]);
 assert.deepEqual(mixedNativeOutputIncompletePages({nativeText:[1,2].map(page=>({page,text:''})),body:[[1],[2]].map(()=>[{source:'x',target:'中文'}]),images:[[],[]],layout:[],protectedSourcePages:plan.protectedSourcePages}),[2]);
 for(const kind of ['two-line','single-line','trailing-url','scoped-save']){
  const source={...exact,intents:[kind],nativeOnlySourceRows:[{kind,ordinals:[21]}]};
  assert.deepEqual((await nativePlan(make([source,plain]))).protectedSourcePages,[1]);
  assert.deepEqual((await nativePlan(make([{...source,nativeOnlySourceRows:[{kind,ordinals:[22]}]},plain]))).protectedSourcePages,[]);
  assert.deepEqual((await nativePlan(make([{...source,nativeOnlySourceRows:[]},plain]))).protectedSourcePages,[]);
 }
 const foreign=await nativePlan(make([{...exact,intents:['reviewed-bold']},plain]));assert.equal(foreign.route,'visual');assert.deepEqual(foreign.protectedSourcePages,[]);
 assert.equal(await nativePlan(make([{...exact,paintAuthority:true},plain])),null);
 const stale=make([exact,plain]);stale.doc.hasCurrentStrictNativeSaveRoute=async()=>{live=false;return {pages:[exact,plain]};};assert.equal(await nativePlan(stale),null);
 const exportCode=app.slice(app.indexOf('async function exportResult('),app.indexOf('let sopWarmComparison',app.indexOf('async function exportResult(')));
 assert.match(exportCode,/protectedSourcePages=planned\.protectedSourcePages/u);
 assert.match(exportCode,/!protectedSourcePages\.includes\(mountedDraft\.page\)/u);
 assert.match(exportCode,/mixedCached\.has\(page\)\|\|protectedSourcePages\.includes\(page\)/u);
});

test('mixed ordinary Save fills only genuinely missing non-native frames before strict export and reports held ordinary pages without rerendering them',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const mixedCached=new Map()'),b=app.indexOf("observe('native-export-entered')",a);assert.ok(a>=0&&b>a);
 const s=app.slice(a,b);assert.match(s,/const ordinaryPages=planned&&knownVisualDraft&&strictRoute\?doc.sections.map\(s=>s.p\).filter\(p=>!planned.reuseProtectedPages.includes\(p\)\)/u);
 assert.match(s,/missingOrdinaryPages=ordinaryPages.filter\(p=>!mixedCached.has\(p\)&&!currentHeldPage\(p\)\)/u);
 assert.match(s,/pages:missingOrdinaryPages,allowPartial:true/u);
 assert.match(s,/ordinaryPages.filter\(p=>!unchangedMixed.has\(p\)&&!mixedReuse\?\.pages.includes\(p\)\)/u);
 assert.match(s,/throw Error\(/u);
});
test('mixed Save declines a known held ordinary page before native export and only renders previously missing ordinary pages',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function ordinaryNativePagePlan('),b=app.indexOf('let sopWarmComparison',a);
 const {currentOrdinarySaveRoute}=await import('../src/mixed-visual-draft-route.mjs');
 const stage={dataset:{page:'2',ready:'true',imagesReady:'true',updating:'false'}},control={dataset:{}},calls=[];
 const audit=(page,strict)=>({page,hasStrictIntent:strict,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false});
 const doc={fileDigest:'a'.repeat(64),sections:[{p:1},{p:2},{p:3}],renderComparison:true,async hasCurrentStrictNativeSaveRoute(){return {pages:[audit(1,false),audit(2,true),audit(3,false)]}},async export(){calls.push('native-export');throw Error('must not rerender held page in native export');}};
 const j={doc,sections:[{},{},{}],imageSections:[{lines:[],result:[]},{lines:[],result:[]},{lines:[],result:[]}],repairs:[],bundledDraftRevision:'same',reviewedPackCheck:'draft'};
 const f1={page:1,current:()=>true},f2={page:2,current:()=>true};
 const deps={captureCurrentCompleteVisualSave,compareTicket:1,isCapturedVisualDraftFrame:()=>false,currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),readCompletedNativePreviewFile,compareJob:j,currentCompleteArchiveFrames:currentArchiveFramesFixture(app),unchangedNativeVisualPage,createAdaptivePageWorkController,nativePageWorkCost,currentOrdinarySaveRoute,createOrdinaryVisualBoundaryCheck,ordinaryArchiveReadOptions:()=>({terms:new Map(),blocked:()=>false}),nativeSplitClipReadings:new WeakMap(),ordinaryVisualCompletionStates:new WeakMap(),syntheticPublic:false,__LITE__:false,fullSopOffline:false,corrections:[],running:null,halt:null,cancelled:false,nativeSelectionEpoch:1,StaleRenderGenerationError:class extends Error{},reservePdfPreviewForSave:()=>({ready:async()=>true,current:()=>true,release(){}}),currentDocumentExport:(_j,_g,fn)=>fn(()=>true),prepareReviewedDamagedExportCover:()=>null,prepareOrdinaryAdaptivePreviewCover:()=>null,coverageRevision:()=>[],matchMedia:()=>({matches:false}),navigator:{hardwareConcurrency:8,deviceMemory:8},document:{createElement:()=>({})},$:id=>id==='pdf-compare-stage'?stage:id==='pdf-compare-page'?{value:'2'}:control,
 capturePdfVisualDraftFrameForSave:async({page,reuseOnly})=>{calls.push((reuseOnly?'reuse:':'render:')+page);return page===2?f2:page===1?f1:null;},captureBundledVisualDraftFrameForSave:async({page})=>{calls.push('archive:'+page);return null;},
 collectVisualDraftFramesInOrder:async({pages,render,current})=>{assert.deepEqual(pages,[3]);await render(3,null,current);return null;},
 captureOrdinaryMixedNativeReuse:({frames,protectedSourcePages})=>{assert.ok(frames.includes(f1));assert.deepEqual(protectedSourcePages,[2]);return {pages:[1]};}};
 const run=new Function(...Object.keys(deps),app.slice(a,b)+'return exportResult;')(...Object.values(deps));
 await assert.rejects(run(j,{doc},()=>true),/第 3 頁.*不再重跑/);
 assert.deepEqual(calls.filter(x=>x.startsWith('render:')),['render:3']);assert.ok(!calls.includes('native-export'));
});
test('native source route audit does not rescan the whole current document for every row in one synchronous phase',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function ordinaryNativePagePlan('),b=app.indexOf('// Closed, bounded page timing',a);
 const {currentOrdinarySaveRoute}=await import('../src/mixed-visual-draft-route.mjs'),{createOrdinaryVisualBoundaryCheck}=await import('../src/ordinary-visual-boundary.mjs');
 const run=new Function('currentOrdinarySaveRoute','createOrdinaryVisualBoundaryCheck',app.slice(a,b)+'return ordinaryNativePagePlan;')(currentOrdinarySaveRoute,createOrdinaryVisualBoundaryCheck);
 let checks=0,valid=true;const j={imageSections:[{lines:[],result:[]}]},doc={async hasCurrentStrictNativeSaveRoute({current}){
  for(let i=0;i<200;i++)assert.equal(current(),true);await Promise.resolve();for(let i=0;i<200;i++)assert.equal(current(),true);return {pages:[{page:1,hasStrictIntent:false,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false}]};
 }};j.doc=doc;
 const result=await run({j,doc,current:()=>{checks++;return valid;},knownDraft:true});assert.equal(result.route,'visual');assert.ok(checks<10,'400 raw owner probes must not perform 400 full document checks');
 doc.hasCurrentStrictNativeSaveRoute=async({current})=>{assert.ok(current());await Promise.resolve();valid=false;assert.equal(current(),false);return {pages:[]}};assert.equal(await run({j,doc,current:()=>valid,knownDraft:true}),null);
});
test('ordinary Save never creates or rewrites a history document before exporting the current PDF',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('let visualHistory=null;',app.indexOf('async function exportResult(')),b=app.indexOf('const handoff=',a);assert.ok(a>=0&&b>a);
 const section=app.slice(a,b);
 assert.doesNotMatch(section,/await saveHistory\(/u,'optional history creation must not be on Save critical path');
 assert.match(section,/j.historyVisualPages>0/u,'only existing stored visual history is worth a read');
 assert.match(section,/ordinaryVisualCompletionStates.get\(j\)/u,'reuse already prepared background history');
});

test('Save reuses a completed current in-memory page before reopening its preview or stored archive',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const exportCode=app.slice(app.indexOf('async function exportResult('),app.indexOf('let sopWarmComparison',app.indexOf('async function exportResult(')));
 assert.match(exportCode,/const currentCompletedFrame=\(page,workCurrent\)=>/u);
 assert.match(exportCode,/const preview=currentCompletedFrame\(page,workCurrent\)\?\?/u);
 assert.match(exportCode,/const frame=currentCompletedFrame\(page,mixedLive\)\?\?/u);
 const start=exportCode.indexOf('const currentCompletedFrame='),end=exportCode.indexOf('// Fresh uploads already',start);
 const doc={fileDigest:'source'},job={doc},states=new WeakMap();let live=true,pageCurrent=true;
 const frame={page:1,sourceSHA:'source',sourceOnly:true,saveVerified:false,current:()=>pageCurrent};
 const q={doc,generation:{current:()=>live},complete:new Set([1]),frames:new Map([[1,frame]])};
 states.set(job,q);
 const read=new Function('j','doc','ordinaryVisualCompletionStates',exportCode.slice(start,end)+'return currentCompletedFrame;')(job,doc,states);
 assert.equal(read(1,()=>true),frame);
 assert.equal(read(2,()=>true),null);
 assert.equal(read(1,()=>false),null);
 pageCurrent=false;assert.equal(read(1,()=>true),null);pageCurrent=true;
 live=false;assert.equal(read(1,()=>true),null);live=true;
 q.complete.clear();assert.equal(read(1,()=>true),null);q.complete.add(1);
 frame.partial=true;assert.equal(read(1,()=>true),null);frame.partial=false;
 frame.sourceSHA='other-source';assert.equal(read(1,()=>true),null);

});

test('Save does not re-run an ordinary page already terminal-held in the identical current translation generation',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),s=app.slice(app.indexOf('async function exportResult('),app.indexOf('let sopWarmComparison',app.indexOf('async function exportResult(')));
 const start=s.indexOf('const currentHeldPage='),end=s.indexOf('// Fresh uploads already',start);
 assert.ok(start>=0&&end>start);const doc={},j={doc},states=new WeakMap();let live=true;
 const q={doc,generation:{current:()=>live},attempted:new Set([2,3]),complete:new Set([3])};states.set(j,q);
 const read=new Function('j','doc','ordinaryVisualCompletionStates',s.slice(start,end)+'return currentHeldPage;')(j,doc,states);
 assert.equal(read(1),false);assert.equal(read(2),true);assert.equal(read(3),false);live=false;assert.equal(read(2),false);
 assert.match(s,/missingOrdinaryPages=ordinaryPages.filter\(p=>!mixedCached.has\(p\)&&!currentHeldPage\(p\)\)/u);
});

test('fresh completed two-page preview Save assembles exact current searchable frames without rendering or recapturing',async()=>{
 const {unchangedNativeVisualPage}=await import('../src/unchanged-native-visual-page.mjs');
 const {createCanvas}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),{composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),{currentOrdinarySaveRoute,mixedVisualDraftReport}=await import('../src/mixed-visual-draft-route.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function ordinaryNativePagePlan('),b=app.indexOf('let sopWarmComparison',a);
 const code=app.slice(a,b).replaceAll("await import('./visual-draft-pdf.mjs')","await suppliedPdfComposer()");
 const stage={dataset:{page:'2',ready:'true',imagesReady:'true',updating:'false'}},control={dataset:{}},calls=[];
 const {PDFDocument}=await import('pdf-lib'),actualOriginal=await PDFDocument.create();actualOriginal.addPage([300,400]);actualOriginal.addPage([300,400]);const actualSourceBytes=await actualOriginal.save(),sourceSHA=createHash('sha256').update(actualSourceBytes).digest('hex'),targets=['耐酸手套 25片','清潔檢查'],row=page=>({page,hasStrictIntent:false,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false});
 let live=true,fileReads=0;const doc={fileDigest:sourceSHA,sections:[{p:1},{p:2}],renderComparison:true,
  async hasCurrentStrictNativeSaveRoute({audit}){calls.push(audit?'audit':'whole');return audit?{pages:[row(1),row(2)]}:false;},
  async export(){calls.push('native-render');throw Error('unexpected native reprocessing');}};
 const j={doc,file:{size:actualSourceBytes.length,arrayBuffer:async()=>{fileReads++;return actualSourceBytes.buffer.slice(actualSourceBytes.byteOffset,actualSourceBytes.byteOffset+actualSourceBytes.byteLength);}},sections:targets.map(t=>({lines:['English'],result:[t]})),imageSections:[{lines:[],result:[]},{lines:[],result:[]}],repairs:[]},states=new WeakMap();
 const frames=targets.map((translation,i)=>{const c=createCanvas(300,400),ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,400);ctx.fillStyle='#c22222';ctx.fillRect(5,10,20,21);const png=new Uint8Array(c.toBuffer('image/png'));return {page:i+1,sourceSHA,sourceOnly:true,saveVerified:false,width:300,height:400,rotation:0,canvasWidth:300,canvasHeight:400,png,pngSHA:createHash('sha256').update(png).digest('hex'),originalPNG:png,originalPNGSHA:createHash('sha256').update(png).digest('hex'),rows:[{rowId:0,source:'English',translation,boxes:[[25,35,170,56]]}],current:()=>live};});
 const q={doc,generation:{current:()=>live},complete:new Set([1,2]),attempted:new Set([1,2]),frames:new Map(frames.map(f=>[f.page,f]))};states.set(j,q);
 const fail=()=>{throw Error('unexpected repeat preview operation');};
 const deps={captureCurrentCompleteVisualSave,compareTicket:1,isCapturedVisualDraftFrame:()=>false,currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),readCompletedNativePreviewFile,compareJob:j,currentCompleteArchiveFrames:currentArchiveFramesFixture(app),unchangedNativeVisualPage,createAdaptivePageWorkController,nativePageWorkCost,currentOrdinarySaveRoute,createOrdinaryVisualBoundaryCheck,ordinaryArchiveReadOptions:()=>({terms:new Map(),blocked:()=>false}),ordinaryVisualCompletionStates:states,__LITE__:false,fullSopOffline:false,corrections:[],running:null,halt:null,cancelled:false,nativeSelectionEpoch:1,syntheticPublic:false,
  StaleRenderGenerationError:class extends Error{},reservePdfPreviewForSave:()=>({ready:async()=>true,current:()=>live,release(){}}),currentDocumentExport:(_j,_g,fn)=>fn(()=>live),
  prepareReviewedDamagedExportCover:()=>null,prepareOrdinaryAdaptivePreviewCover:()=>null,coverageRevision:()=>[],matchMedia:()=>({matches:false}),navigator:{hardwareConcurrency:8,deviceMemory:8},document:{createElement:()=>({})},
  $:id=>id==='pdf-compare-stage'?stage:id==='pdf-compare-page'?{value:'2'}:control,
  captureMountedGraphicVisualDraftForSave:fail,capturePdfVisualDraftFrameForSave:fail,captureBundledVisualDraftFrameForSave:fail,
  collectVisualDraftFramesInOrder,mixedVisualDraftReport,suppliedPdfComposer:async()=>({composeCurrentVisualDraftPdf})};
 const run=new Function(...Object.keys(deps),code+'return exportResult;')(...Object.values(deps));
 const out=await run(j,{doc},()=>live);assert.deepEqual(calls,['audit']);assert.equal(fileReads,1,'actual PDF facade has no originalBytes method; read admitted original File once');assert.equal(out.visualDraft,true);assert.equal(out.saveVerified,false);assert.equal(out.selectableRows,2);
 const task=getDocument({data:new Uint8Array(await out.blob.arrayBuffer()),verbosity:VerbosityLevel.ERRORS}),reopened=await task.promise;
 try{assert.equal(reopened.numPages,2);for(const [i,target] of targets.entries()){const p=await reopened.getPage(i+1),text=(await p.getTextContent()).items.map(x=>x.str).join('');assert.equal(text,target);assert.doesNotMatch(text,/English/u);}}finally{await task.destroy();}
 // Partial, foreign or stale background work is not an all-complete shortcut.
 for(const invalidate of [()=>q.complete.delete(1),()=>q.frames.set(1,{...frames[0],sourceSHA:'b'.repeat(64)}),()=>q.frames.set(1,{...frames[0],partial:true})]){
  q.complete=new Set([1,2]);q.frames.set(1,frames[0]);invalidate();await assert.rejects(run(j,{doc},()=>live),/原位預覽無法安全匯出/);
 }
});
test('actual current PDF facade has no originalBytes method; exact admitted File supplies ordinary and strict visual composer source once',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),a=app.indexOf('async function currentVisualOriginalSource('),b=app.indexOf('async function exportResult(',a);assert.ok(a>=0&&b>a);const read=new Function(app.slice(a,b)+'return currentVisualOriginalSource;')();assert.match(layout,/pdfPreviewSession\(\{[\s\S]*?originalBytes:\(\)=>documentBuffer\.slice\(0\)/u);assert.doesNotMatch(app.slice(b,app.indexOf('let sopWarmComparison',b)),/doc\.originalBytes\(/u);assert.match(app.slice(b,app.indexOf('let sopWarmComparison',b)),/currentVisualOriginalSource\(j,doc,live\)/u);
 const bytes=new Uint8Array([3,1,4]),doc={fileDigest:'a'.repeat(64),sections:[{p:1}]};let reads=0,live=true;const file={arrayBuffer:async()=>{reads++;return bytes.buffer.slice(0);}},j={doc,file};assert.equal(doc.originalBytes,undefined);const result=await read(j,doc,()=>live);assert.deepEqual(result.bytes,bytes);assert.equal(reads,1);assert.equal(result.sha,doc.fileDigest);assert.equal(result.current(),true);const reused=await read(j,doc,()=>live,bytes);assert.equal(reused.bytes,bytes);assert.equal(reads,1);j.file={arrayBuffer:async()=>bytes.buffer};assert.equal(result.current(),false);j.file={arrayBuffer:async()=>{j.file=file;return bytes.buffer;}};assert.equal(await read(j,doc,()=>live),null);live=false;assert.equal(await read(j,doc,()=>live),null);
});

test('actual Save timing preserves closed local target refusal subtypes, not arbitrary suffixes or payload',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('function visualDraftPageTiming('),b=app.indexOf('async function exportResult(',a);
 const make=new Function(app.slice(a,b)+'return visualDraftPageTiming;')(),reasons=['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','exception'];let now=10,published;
 const observe=make(4,value=>{published=JSON.parse(value);},()=>now++);for(const reason of reasons)observe({page:2,phase:'adaptive-stage',stage:'local-multiline-target-fit-'+reason+'-held',source:'private'});
 observe({page:2,phase:'adaptive-stage',stage:'local-multiline-target-fit-secret-held'});observe({page:2,phase:'adaptive-stage',stage:'local-multiline-target-fit-plan-held private'});
 assert.deepEqual(published,reasons.map((r,i)=>({page:2,phase:'adaptive-stage',stage:'local-multiline-target-fit-'+r+'-held',elapsed:i+1})));assert.doesNotMatch(JSON.stringify(published),/private|secret/);
});
