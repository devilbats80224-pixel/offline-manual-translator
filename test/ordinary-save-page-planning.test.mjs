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
 const deps={currentOrdinarySaveRoute,__LITE__:false,fullSopOffline:false,corrections:[],running:null,halt:null,cancelled:false,nativeSelectionEpoch:1,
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
 const nativePlan=new Function('currentOrdinarySaveRoute',app.slice(a,b)+'return ordinaryNativePagePlan;')(currentOrdinarySaveRoute);
 const row=(page,extra={})=>({page,hasStrictIntent:false,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false,intents:[],...extra});
 const exact=row(1,{hasStrictIntent:true,intents:['paired-reservation-emphasis'],nativeOnlySourceRows:[{kind:'paired-reservation-emphasis',ordinals:[21]}],coveredRows:[{ordinal:21,source:'exact-source',target:'exact-target'}]}),plain=row(2);
 const j={imageSections:[{lines:[],result:[]},{lines:[],result:[]}]};let live=true;
 const make=pages=>({j,doc:{hasCurrentStrictNativeSaveRoute:async()=>({pages})},current:()=>live,selectedPage:2,knownDraft:true,hasCurrentFrame:true,protectedSourcePages:[]});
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
