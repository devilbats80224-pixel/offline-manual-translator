import test from 'node:test';import assert from 'node:assert/strict';
test('independent visual draft pages share only sequential review admission, not their subsequent raster work',async()=>{
 const {createVisualDraftAdmissionGate}=await import('../src/visual-draft-worker-scope.mjs'),gate=createVisualDraftAdmissionGate(),events=[];let active=0,max=0,finishA,finishB;
 const endA=new Promise(r=>{finishA=r}),endB=new Promise(r=>{finishB=r});
 const run=async(name,end,ordinary)=>{const lease=await gate(()=>true);assert.ok(lease);events.push('admit'+name);if(ordinary)lease.release();active++;max=Math.max(max,active);events.push('paint'+name);await end;events.push('end'+name);active--;lease.release();};
 const a=run('a',endA,true),b=run('b',endB,true);await new Promise(r=>setTimeout(r,0));assert.deepEqual(events,['admita','painta','admitb','paintb']);assert.equal(max,2);finishB();finishA();await Promise.all([a,b]);
 const first=await gate(()=>true);let obtained=false;const pending=gate(()=>true).then(x=>{obtained=true;x.release();});await new Promise(r=>setTimeout(r,0));assert.equal(obtained,false);first.release();await pending;assert.equal(obtained,true);
});
test('stale queued review admission never reaches a raster lane',async()=>{
 const {createVisualDraftAdmissionGate}=await import('../src/visual-draft-worker-scope.mjs'),gate=createVisualDraftAdmissionGate();let current=true;const first=await gate(()=>true),waiting=gate(()=>current);current=false;first.release();assert.equal(await waiting,null);const next=await gate(()=>true);assert.ok(next);let throws=false;const failed=gate(()=>{if(throws)throw Error('retired');return true;});throws=true;next.release();assert.equal(await failed,null);const final=await gate(()=>true);assert.ok(final);final.release();
});

test('actual direct layout worker borrows the exact hydrated source parser and keeps separate page caches/admission',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=s.indexOf('openVisualDraftPageWorker({current,page=null}'),stop=s.indexOf('nativeNormalPreviewRevision(',start);assert.ok(start>0&&stop>start);
 const route=s.slice(start,stop);
 assert.match(route,/visualDraftLanes\.size>=createAdaptivePageWorkController\(/u);assert.doesNotMatch(route,/visualDraftLanes\.size>=2/u);assert.match(route,/const session=uploadDirect/u);assert.doesNotMatch(route,/pdfDirectSourceSession\(/u);assert.match(route,/other!==lane&&other.page===page/u);
 assert.match(route,/sourcePlanes=createPreviewSourcePlaneCache\(\),graphicOwners=createNativeGraphicOwnerReuse\(\)/u);
 assert.match(route,/acquireVisualDraftAdmission\(live\)/u);assert.match(route,/result\.export\(notes,repairs,page,canvases,\{\.\.\.control,nativeVisualDraftLane:token\}\)/u);
 assert.match(s,/visualLane\.parallel=true;visualLane\.admission\.release\(\)/u);
 assert.match(s,/const session=visualLane\?\.session\?\?directSource/u);assert.match(s,/await session.withDocumentShared\(compose\)/u);
 assert.match(s,/nativeVisualDraftObserve\?\.\(Object\.freeze\(\{phase:'compose-start',page:previewPage,active:visualDraftActivePaints,ordinary:visualLane\.parallel\}\)\)/u);
});

test('ordinary worker accepts only its exact directly extracted page; legacy all-page callers still require every current original section',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=s.indexOf('const allDirectGeometryCurrent=');assert.ok(start>0);const expr=s.slice(start+'const allDirectGeometryCurrent='.length,s.indexOf(';',start));
 const page1={p:1},page2={p:2},sections=[page1,page2],direct=new Map([[1,page1],[2,page2]]),hydrated=new Set([1,2]);
 const bind=lazy=>new Function('sections','directExtractedNativePages','lazySkeleton','hydratedNativePages','return ('+expr+')')(sections,direct,lazy,hydrated);
 assert.equal(bind(null)(),true);assert.equal(bind({})(),true);hydrated.delete(2);assert.equal(bind({})(),false);assert.equal(bind(null)(),true);
 sections[1]={p:2};assert.equal(bind(null)(),false);sections[1]=page2;direct.delete(2);assert.equal(bind(null)(),false);
 assert.match(s,/if\(initial&&uploadLease\)directExtractedNativePages\.set\(p,section\)/u);
 const route=s.slice(s.indexOf('openVisualDraftPageWorker({current,page=null}'),s.indexOf('nativeNormalPreviewRevision('));
 assert.match(route,/!uploadBytes\|\|!uploadDirect\|\|uploadHost\|\|uploadLite\|\|this\.fileDigest!==uploadedEdition\|\|uploadedEdition!==inventoryEdition\|\|!\(page===null\?allDirectGeometryCurrent\(\):directVisualPageCurrent\(page\)\)/u);
 const match=s.match(/const directVisualPageCurrent=([^;]+);/);assert.ok(match);const selected=new Function('sections','directExtractedNativePages','lazySkeleton','hydratedNativePages','return '+match[1])(sections,direct,{},hydrated);assert.equal(selected(1),true);assert.equal(selected(2),false);sections[0]={p:1};assert.equal(selected(1),false);sections[0]=page1;assert.match(route,/!directVisualPageCurrent\(page\)/u);
 assert.match(route,/control\.nativeExplicitSave===true\|\|control\.nativeOrdinaryVisualDraftOverlay!==true/u);
});

test('real layout admission defers native worker for a private ordinary visual lane only; explicit routes still dispatch',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const expression=name=>{const m=source.slice(source.indexOf('const backgroundOrdinaryVisual=')).match(new RegExp('const '+name+'=([^;]+);'));assert.ok(m,name);return m[1];};
 const policy=new Function('visualLane','artworkControl','return '+expression('backgroundOrdinaryVisual'));
 assert.equal(policy(null,{nativeOrdinaryVisualDraftOverlay:true}),false,'caller flag cannot mint private visual lane');assert.equal(policy({},{}),false);assert.equal(policy({},{nativeOrdinaryVisualDraftOverlay:true}),true);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 let calls=[];const values={joinedFo13:null,basePreviewOnly:false,fo17Start:[],explicitNative:null,normalChoice:null,checkedNativeReview:async()=>{calls.push('normal');return null;},previewPage:1,direct:true,allowHost:false,explicitSave:false,legacy:null,normalPreviewPending:false,scopedPreview:true,artworkControl:{},scopedDiagnostic:null,checkedScopedSave:async()=>{calls.push('scoped');return null;}};
 const run=(name,backgroundOrdinaryVisual,parameters=values)=>new AsyncFunction('backgroundOrdinaryVisual',...Object.keys(parameters),'return '+expression(name))(backgroundOrdinaryVisual,...Object.values(parameters));
 assert.equal(await run('legacy',true),null);assert.equal(await run('scopedPending',true),null);assert.deepEqual(calls,[]);
 await run('legacy',false);await run('scopedPending',false);assert.deepEqual(calls,['normal','scoped']);
 calls=[];await run('scopedPending',false,{...values,explicitSave:true,scopedPreview:false});assert.deepEqual(calls,['scoped']);
 assert.match(source,/const singletonEnabled=!backgroundOrdinaryVisual/u);assert.match(source,/fitRouteEnabled=!backgroundOrdinaryVisual/u);assert.match(source,/const telEligible=!backgroundOrdinaryVisual/u);assert.match(source,/const existingPending=telPending\?\?\(!backgroundOrdinaryVisual/u);
});

test('ordinary background does not establish unused strict intents while exact current ordinary source cover stays required',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const part=source.slice(source.indexOf("uiLayoutPhase('ui-layout-host-admitted')"),source.indexOf('const pending=singletonPending??existingPending;'));
 const expr=name=>{const m=part.match(new RegExp('const '+name+'=([^;]+);'));assert.ok(m,name);return m[1];};
 const sections=[{p:1},{p:2}];let nativeReads=0;const select=()=>{nativeReads++;return [sections[1]];};
 const choose=new Function('backgroundOrdinaryVisual','sections','previewPage','pdfPreviewSections','return '+expr('strictAdmissionSections'));
 assert.deepEqual(choose(true,sections,2,select),[]);assert.equal(nativeReads,0);assert.deepEqual(choose(false,sections,2,select),[sections[1]]);assert.equal(nativeReads,1);
 for(const name of ['atomicCandidates','legacySingleCandidates','legacyMultiCandidates','publicBomStart','fo17Start'])assert.match(expr(name),/^strictAdmissionSections\.map/);
 for(const name of ['rasterHeadingPreview','contextualPreview','telSection'])assert.match(expr(name),/^!backgroundOrdinaryVisual/);
 let coverCurrent=true,sourceCurrent=true;const guard=new Function('backgroundOrdinaryVisual','artworkControl','visualAdmissionCover','visualAdmissionOperation','return '+expr('visualAdmissionCurrent'));
 const current=guard(true,{nativeReviewedCurrent:()=>sourceCurrent},{current:()=>coverCurrent},null);assert.ok(current());coverCurrent=false;assert.equal(current(),false);coverCurrent=true;sourceCurrent=false;assert.equal(current(),false);assert.equal(guard(false,{},null,null)(),true);
 assert.match(source,/if\(!visualAdmissionCurrent\(\)\)return false/u);
});

test('ordinary background finalizes bounded natural draw without entering native carrier fallback, strict path still invokes it',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const boundary=source.indexOf('if(deferOrdinaryOptionalNativeFallback({direct,explicitSave,backgroundOrdinaryVisual,row,sourceSession,fastRows}))'),natural=source.lastIndexOf('renderOrdinaryOwnedWhiteLabelPreview',boundary),strict=source.indexOf('prepareOrdinaryAdaptiveParagraphPreview',boundary);assert.ok(natural>=0&&natural<boundary&&strict>boundary);
 const {deferOrdinaryOptionalNativeFallback}=await import('../src/ordinary-native-fallback-policy.mjs');const row={ordinaryDraftOwner:{}},common={direct:true,sourceSession:{},fastRows:[row],row};assert.equal(deferOrdinaryOptionalNativeFallback({...common,backgroundOrdinaryVisual:true}),true);assert.equal(deferOrdinaryOptionalNativeFallback({...common,explicitSave:true}),false);assert.equal(deferOrdinaryOptionalNativeFallback({...common,backgroundOrdinaryVisual:false}),true);const strictRow={group:{ordinals:[1,2]}};assert.equal(deferOrdinaryOptionalNativeFallback({...common,row:strictRow,fastRows:[strictRow],backgroundOrdinaryVisual:false}),false);const code=source.slice(boundary,strict);assert.match(code,/style-unresolved/u);assert.match(code,/ordinary-native-carrier-deferred.*continue;/u);
});
