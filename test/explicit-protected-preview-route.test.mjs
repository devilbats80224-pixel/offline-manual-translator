import {initialPdfPreviewPage} from '../src/ordinary-retained-preview-plan.mjs';
import {isAutomaticRetainedArchivePreview} from '../src/partial-archive-preparation-budget.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
test('actual app route: explicit new selection and source-bound protected page do not dispatch provisional base, keep true progressive image wait',()=>{
 const line=app.match(/const deferNativeProof=[^\n]+;/u)?.[0];assert.ok(line);
 const inputs={ordinaryReady:false,settledFull:null,settledFallback:null,__LITE__:false,j:{reviewedAtlas:false},hasReviewedRaster:false,retain:false,background:false,explicitSelection:true,bodyOnly:false,stage:{dataset:{}},imagesReady:true,protectedReady:false};
 const run=overrides=>{const x={...inputs,...overrides};return new Function(...Object.keys(x),line+'return deferNativeProof;')(...Object.values(x));};
 assert.equal(run({}),false,'explicit full selected first frame');assert.equal(run({explicitSelection:false,protectedReady:true,background:true}),false,'source-bound protected full page ordered once');assert.equal(run({explicitSelection:false,background:true}),true,'truly progressive ordinary first frame retained');assert.equal(run({imagesReady:false,bodyOnly:true}),true,'pending graphic uses body-only');assert.equal(run({retain:true,background:true,explicitSelection:false,stage:{dataset:{nativeBodyOnly:'true'}},imagesReady:true}),true);
});
test('actual SOP committed original-frame transition promotes only current selected complete page and keeps visible canvas',()=>{
 const lo=app.indexOf('function refreshPdfPreviewProgress(j){'),hi=app.indexOf('function offerProgressivePreview(j){',lo),calls=[],job={doc:{},glossary:'t'},d={ready:'true',page:'2',renderPath:'local-region-original',imagesReady:'true'},select={value:'2'};
 const b={compareJob:job,current:job,syncPdfPreviewOptions:()=>{},$:id=>({'pdf-compare-stage':{dataset:d},'pdf-compare-page':select,'pdf-compare-note':{}}[id]),previewPageWaitingForImages:()=>false,staleOriginalPdfPreview:()=>true,imageOnlyPreviewCurrent:()=>false,pdfPreviewSaveReserved:()=>false,renderComparisonPage:x=>calls.push(x),previewPartial:()=>'',currentNativeCompletionNoteFor:()=>''};
 const run=new Function(...Object.keys(b),app.slice(lo,hi)+'return refreshPdfPreviewProgress;')(...Object.values(b));run(job);assert.deepEqual(calls,[{preserveVisible:true,background:true,explicitSelection:true}]);d.updating='true';run(job);assert.equal(calls.length,1);run({doc:{}});assert.equal(calls.length,1);
});
test('actual known source route retains native worker and scoped/display guards but avoids optional legacy pending branch that prevented dispatch',()=>{
 const line=layout.match(/const normalChoice=[^\n]+;/u)?.[0];assert.ok(line);
 const x={basePreviewOnly:false,managedNormal:true,fo17Start:[],explicitNative:null,protectedCurrent:true,normalPreviewContinuation:{request:()=>({pending:true})},previewPage:7,artworkControl:{}};
 const run=overrides=>{const b={...x,...overrides};return new Function(...Object.keys(b),line+'return normalChoice;')(...Object.values(b));};
 assert.equal(run({}),null);assert.deepEqual(run({protectedCurrent:false}),{pending:true});assert.equal(run({basePreviewOnly:true}),null);
 assert.match(layout,/!normalPreviewPending&&!fo17Start.length&&\(explicitSave\|\|scopedPreview\)\?await checkedScopedSave/u);
 assert.match(layout,/await checkedDisplaySave/u);
});
test('actual SOP handoff selects its requested page as explicit once, not a background replay',()=>{
 const a=app.indexOf('function showFullSopPage(j){'),b=app.indexOf('// Test-only invented source parent',a);assert.ok(a>=0&&b>a);
 const j={fullSopPage:7},select={value:'1'},calls=[];
 const make=new Function('fullSopOffline','compareJob','$','previewReadyCount','promotePdfPreview','renderComparisonPage',app.slice(a,b)+'return showFullSopPage;');
 const run=make(true,j,()=>select,()=>11,(job,p)=>calls.push(['promote',job===j,p]),x=>calls.push(['render',x]));
 assert.equal(run(j),true);assert.equal(select.value,'7');assert.deepEqual(calls,[['promote',true,7],['render',{explicitSelection:true}]]);assert.equal(j.fullSopPage,null);assert.equal(run(j),false);
 j.fullSopPage=15;assert.equal(run(j),false);assert.equal(j.fullSopPage,15);
});
test('actual source scheduling helper is bound to real current document, exact selected hydrated page and existing role',()=>{
 const lo=layout.indexOf('requiresCurrentNativePreview(page){'),hi=layout.indexOf('    nativeNormalPreviewRevision(page)',lo),code=layout.slice(lo,hi);
 const sections=[{p:1},{p:2}],hydratedNativePages=new Set([1]);let role=true;
 const body=new Function('sections','hydratedNativePages','role',`
 const inventoryEdition='e',fo13NativeEdition='other',nativeReplacementProducer=null,lazySkeleton=true,readPublicPrimaryBodyReading=()=>null,atomicPrimaryHostIntent=(edition,s,current)=>role()&&s.p===1?{current}:null,prepareDualBomMarkerPlan=()=>null,hasPublicTrailingUrlPage=()=>false;
 const result={fileDigest:inventoryEdition,${code}};return result;`);
 const doc=body(sections,hydratedNativePages,()=>role);assert.equal(doc.requiresCurrentNativePreview(1),true);assert.equal(doc.requiresCurrentNativePreview(2),false);assert.equal(doc.requiresCurrentNativePreview.call({...doc},1),false);role=false;assert.equal(doc.requiresCurrentNativePreview(1),false);
});

test('actual SOP automatic selected native Preview yields to accepted Save; explicit user Preview retains priority',async()=>{
 const {getPdfDirectPreview,reservePdfPreviewForSave,deferAutomaticProtectedNativePreview}=await import('../src/pdf-preview-scope.mjs');
 const {captureDocumentRenderGeneration,StaleRenderGenerationError}=await import('../src/current-render-generation.mjs');
 const a=app.indexOf('function openPdfPreview(j,'),z=app.indexOf("$('pdf-compare-open').onclick",a);assert.ok(a>=0&&z>a);
 for(const automatic of [true,false]){
  const unit={text:'Read gauge',orig:'Read gauge',tr:'讀取量表',boxes:[{text:'Read gauge',orig:'Read gauge',x:25,y:45,w:180,h:12}]};
  const entered=Promise.withResolvers(),released=Promise.withResolvers();let signal,aborted=false,route;
  const job={fullSopPage:1,doc:{fileDigest:'invented-unseen-edition',sections:[{p:1,units:[unit]}],async export(_images,_repairs,_page,cs,control){signal=control.signal;signal.addEventListener('abort',()=>{aborted=true;},{once:true});entered.resolve();await released.promise;return {direct:!!cs};}},sections:[{lines:[unit.orig],result:[unit.tr]}],imageSections:[],repairs:[],glossary:'g',revision:['g']};
  const select={value:'1',replaceChildren(){}},elements={'pdf-compare':{hidden:true},'pdf-compare-range':{},'pdf-compare-page':select};
  const env={initialPdfPreviewPage,isAutomaticRetainedArchivePreview,deferAutomaticProtectedNativePreview,previewPageWaitingForImages:()=>false,current:job,loading:false,syntheticPublic:false,compareJob:null,fullSopOffline:true,$:id=>elements[id],previewReadyCount:()=>1,applySplit(){},syncPdfPreviewOptions(){},Option:class{},document:{querySelectorAll:()=>[]},renderComparisonPage:options=>{route=options;return getPdfDirectPreview(job,1,()=>[{},{}],{...options,uiCurrent:()=>true});}};
  const open=new Function(...Object.keys(env),app.slice(a,z)+'return openPdfPreview;')(...Object.values(env));
  const prior=open(job,{automatic});prior.catch(()=>{});await entered.promise;
  const reserve=reservePdfPreviewForSave(job,captureDocumentRenderGeneration(job,j=>j.revision),()=>true);assert.ok(reserve);let settled=false;
  const drain=reserve.ready().finally(()=>{settled=true;});
  try{assert.equal(route.explicitSelection,true);assert.equal(route.background,automatic);assert.equal(aborted,automatic);await Promise.resolve();assert.equal(settled,false,'must wait for real resource release');released.resolve();let frame;if(automatic)await assert.rejects(prior,StaleRenderGenerationError);else frame=await prior;assert.equal(await drain,true);assert.equal(reserve.visibleFrame(),automatic?null:frame,'Save retains only the exact existing current visible frame after actual final readback');}
  finally{released.resolve();await prior.catch(()=>{});await drain;reserve.release();}
 }
});

test('actual exact same-content resumed PDF mounts the full ready frame first and reuses its real two-page direct cache',async()=>{
 const {getPdfDirectPreview,currentSettledFullPreviewInputs}=await import('../src/pdf-preview-scope.mjs');
 const line=app.match(/const deferNativeProof=[^\n]+;/u)?.[0];assert.ok(line);
 const native=Array.from({length:4},(_,i)=>({p:i+1,units:[]})),revision={},calls=[];
 const doc={sections:native,nativeNormalPreviewRevision:()=>revision,async export(_notes,_repairs,p,cs,c){calls.push([p,c.nativeBasePreviewOnly]);return {direct:true,blob:null,laidOutPages:1};}};
 const j={doc,resumed:true,sections:native.map(s=>({p:s.p,lines:['source'],result:['中文']})),imageSections:[],repairs:[],glossary:'same'},allocate=()=>[{width:12,height:10},{width:12,height:10}];
 const opts={nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:true,nativeNormalPreviewReady:()=>{},uiCurrent:()=>true,figureRevision:()=>['same']};
 const route=(p,explicitSelection,overrides={})=>{const settledFull=currentSettledFullPreviewInputs(j,p,opts);
  const input={ordinaryReady:false,settledFull,settledFallback:null,__LITE__:false,j,hasReviewedRaster:false,retain:false,background:!explicitSelection,explicitSelection,bodyOnly:false,stage:{dataset:{}},imagesReady:true,protectedReady:false,...overrides};
  return new Function(...Object.keys(input),line+'return deferNativeProof;')(...Object.values(input));
 };
 const request=async(p,explicit)=>getPdfDirectPreview(j,p,allocate,{...opts,nativeBasePreviewOnly:route(p,explicit)});
 const first=await request(1,false);assert.ok(first.generation.current());assert.equal(first.pdf.laidOutPages,1);
 await request(4,true);const again=await request(1,true);
 assert.equal(again.canvases[1],first.canvases[1],'same actual translated renderer canvas, not equivalent pixels');assert.deepEqual(calls,[[1,false],[4,false]]);
 assert.equal(route(2,false,{imagesReady:false,bodyOnly:true}),true,'restored origin still does not bypass pending figures');
 j.resumed=false;assert.equal(route(2,false),true,'genuinely new unknown page retains progressive first display');
 j.resumed=true;j.sections[0].result[0]='修改';assert.equal(first.generation.current(),false);assert.notEqual((await request(1,true)).canvases[1],first.canvases[1]);
});

test('actual exact Fo13 native source owner protects its complete first preview and existing scoped worker from unrelated progressive normal admission',async()=>{
 const {fo13NativeEdition,fo13HostReading,fo13Page4HostReading}=await import('../src/public-fo13-native-binding.mjs');
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),technical=JSON.parse(await readFile(new URL('../src/public-technical-phrase-pack.json',import.meta.url),'utf8'));
 const p=packs.find(x=>x.id==='foamtec-13'),sections=p.nativeSkeleton.map(s=>({...s,units:s.units.map(u=>({...u,tr:null}))}));
 const lo=layout.indexOf('requiresCurrentNativePreview(page){'),hi=layout.indexOf('    nativeNormalPreviewRevision(page)',lo),code=layout.slice(lo,hi);
 const env={sections,inventoryEdition:p.rawSHA,lazySkeleton:false,hydratedNativePages:new Set(),atomicPrimaryHostIntent:()=>null,prepareDualBomMarkerPlan:()=>null,readPublicPrimaryBodyReading:()=>null,hasPublicTrailingUrlPage:()=>false,nativeReplacementProducer:null,fo13NativeEdition,fo13HostReading,fo13Page4HostReading,fo13Revisions:new WeakMap()};
 const doc=new Function(...Object.keys(env),'const result={fileDigest:inventoryEdition,'+code+'};return result;')(...Object.values(env));
 const lines=layout.match(/const protectedCurrent=managedNormal[^\n]+;/u)?.[0]+'\n'+layout.match(/const normalChoice=[^\n]+;/u)?.[0];
 const normal=(fo13Start,fo13Page4Start,managedNormal=true)=>{let calls=0;const b={managedNormal,fo13Start,fo13Page4Start,atomicStart:null,urlStart:null,publicBomStart:[],fo17Start:[],basePreviewOnly:false,explicitNative:null,previewPage:5,artworkControl:{},normalPreviewContinuation:{request(){calls++;return {pending:true};}}};return {choice:new Function(...Object.keys(b),lines+'return normalChoice;')(...Object.values(b)),calls};};
 for(const [page,index,bind] of [[4,11,fo13Page4HostReading],[5,8,fo13HostReading]]){
   const u=sections[page-1].units[index],target=technical.find(r=>r.edition===p.rawSHA&&r.page===page).rows.find(r=>r.index===index).target;
   assert.equal(doc.requiresCurrentNativePreview(page),false);
   u.tr=target;const receipt=bind({edition:p.rawSHA,sections,section:sections[page-1],revision:()=>0,current:()=>true});assert.ok(receipt?.current());
   assert.equal(doc.requiresCurrentNativePreview(page),true,'exact actual current protected native owner cannot be bypassed by first base frame');
   assert.deepEqual(normal(page===5?receipt:null,page===4?receipt:null),{choice:null,calls:0});
   assert.equal(doc.requiresCurrentNativePreview(3),false);assert.equal(doc.requiresCurrentNativePreview.call({...doc},page),false);
   u.tr=target+'!';assert.equal(receipt.current(),false);assert.equal(doc.requiresCurrentNativePreview(page),false);assert.deepEqual(normal(page===5?receipt:null,page===4?receipt:null),{choice:{pending:true},calls:1});
   u.tr=null;
 }
});
