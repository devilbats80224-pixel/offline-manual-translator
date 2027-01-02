import {readCompletedNativePreviewFile} from '../src/pdf-preview-scope.mjs';
import {currentArchiveFramesFixture} from './unmounted-current-visual-draft-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reviewedSingletonWireRequest,reviewedSingletonWorkerReply} from '../src/native-reviewed-singleton-wire.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient,isNativeWorkerReceipt,nativePreviewWorkerStartFailed,reviewedSingletonWorkerDiagnosticStage} from '../src/pdf-native-worker-boundary.mjs';
import {verifyReviewedSingletonHostCarrier,reviewedSingletonHostPreviewMatches,verifyReviewedSingletonComposedSave,reviewedSingletonComposedPixels} from '../src/native-reviewed-singleton-carrier.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),pdf=s=>new TextEncoder().encode('%PDF-1.7\n'+s),version='a'.repeat(64),nonce='b'.repeat(32);
function fixture(){
 const source=pdf('source-only test'),clean=pdf('clean-only test'),visible=pdf('visible-only test'),bytes=pdf('final-only test'),sourceSha=H(source),scopes=[[2,2,30,12],[2,15,30,25]],rows=scopes.map((q,i)=>({ordinal:i+2,sourceSHA:H('s'+i),targetSHA:H('t'+i),styleSHA:H('style'+i),rawSHA:H('raw'+i),scopes:[q]}));
 const scopedPage={pageNumber:1,view:[0,0,80,40],displayRotation:0,nativeSingleton:{edition:sourceSha,revision:1,cleanSHA:H(clean),rows}};
 const input={source,sourceSha,scopedPage},binding={sourceSha,cleanSha:H(clean),visibleSHA:H(visible),finalSha:H(bytes),pageNumber:1,scopes,used:[true,true],proofs:[1,1.8,2.7,4,5].map(scale=>({mode:'outline',scale,removed:[8,8],added:[8,8],omitted:[20,20],written:[20,20],unused:0,exteriorChanged:0,protectedChanged:0})),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default',ordinals:[2,3],targetSHAs:rows.map(r=>r.targetSHA)};
 return {input,reply:{kind:'singleton-scoped-reviewed',version,nonce,sourceSha,pageNumber:1,bytes,clean,visible,binding}};
}
test('joint original hash-only request and outline reply reject incomplete, foreign, or getter-backed data',()=>{
 const x=fixture(),request=boundedScopedSaveWorkerRequest(x.input,version);assert.ok(request);assert.ok(reviewedSingletonWorkerReply(x.reply,request,nonce,version));
 assert.deepEqual(reviewedSingletonWireRequest(x.input.sourceSha,x.input.scopedPage),x.input.scopedPage);
 for(const change of [
  r=>r.binding.targetSHAs[0]='f'.repeat(64),r=>r.binding.cleanSha='f'.repeat(64),r=>r.binding.used[0]=false,
  r=>r.binding.proofs[0].removed[0]=21,r=>r.binding.proofs[2].scale=1.5,r=>r.binding.proofs[0].protectedChanged=1,
  r=>r.binding.proofs[4].written[1]=0,r=>r.binding.physicalAcceptance='host-default-proved',
  r=>r.nonce='c'.repeat(32),r=>r.clean=r.visible,r=>r.binding.extra=true,
 ]){const y=fixture();change(y.reply);assert.equal(reviewedSingletonWorkerReply(y.reply,request,nonce,version),null);}
 let calls=0;const bad=structuredClone(x.input.scopedPage);Object.defineProperty(bad.nativeSingleton.rows[0],'targetSHA',{get(){calls++;return 'f'.repeat(64);},enumerable:true});assert.equal(reviewedSingletonWireRequest(x.input.sourceSha,bad),null);assert.equal(calls,0);
});
test('private worker channel binds all three immutable PDF digests but receipt remains host-held',async()=>{
 let channel,request;const x=fixture(),client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(r){request=r;}})});
 const pending=client(x.input);await Promise.resolve();assert.equal(request.kind,'scoped-review');assert.ok(request.scopedPage.nativeSingleton);
 channel.port1.onmessage({data:{...x.reply,nonce:request.nonce}});
 const r=await pending;assert.ok(isNativeWorkerReceipt(r));assert.equal(r.nativeSingleton.physicalAcceptance,'held-until-host-default');assert.equal(r.nativeSingleton.paintAuthority,false);assert.equal(H(r.read()),x.reply.binding.finalSha);assert.equal(H(r.readSingletonLayers().clean),x.reply.binding.cleanSha);assert.equal(H(r.readSingletonLayers().visible),x.reply.binding.visibleSHA);
 let calls=0;assert.equal(await verifyReviewedSingletonHostCarrier({input:{},source:x.input.source,receipt:r,open(){calls++;},createCanvas(){calls++;}}),null);assert.equal(calls,0);
 const y=fixture(),again=client(y.input);await Promise.resolve();y.reply.clean[14]^=1;channel.port1.onmessage({data:{...y.reply,nonce:request.nonce}});assert.equal(await again,null);
});

test('mandatory hosted singleton fixture invokes actual packaged private worker and default host split, with strict joint/Poppler gates',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8');
 assert.match(source,/data-native-pdf-worker/);
 assert.match(source,/localFullSopByteBridge\(html,\{verifiedHostPreview:true\}\)/u);
 assert.match(source,/dispatch=beginReviewedSingletonHostDispatch\(input,source,wire\.nativeSingleton\.revision\+1\)/u);
 assert.match(source,/const native=embeddedNativePdfWorker\(version\)/u);
 assert.match(source,/await native\(\{source,sourceSha,scopedPage:dispatch\.wire,directPreview:false/u);
 assert.match(source,/await verifyReviewedSingletonHostCarrier\(\{dispatch,input,source,receipt,open,createCanvas/u);
 assert.match(source,/stale=beginReviewedSingletonHostDispatch\(input,source,wire\.nativeSingleton\.revision\)/u);
 assert.match(source,/if\(replay\|\|wrongCalls\)/u);
 assert.match(runner,/assert\.equal\(counts\.jointPhysical,lanes\);assert\.equal\(counts\.jointPoppler,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts\.splitSingleVerified,lanes\);assert\.equal\(counts\.splitJointVerified,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts\.splitSinglePoppler,lanes\);assert\.equal\(counts\.splitJointPoppler,lanes\)/u);
});


test('normal output reproof protects all selected source/unused slots and halo, allows only attributable disjoint changes',async()=>{
 const frame=()=>({w:20,h:20,pixels:new Uint8ClampedArray(20*20*4).fill(255),point:(x,y)=>[x,20-y]}),a=frame(),b=frame(),scope=[[4,4,10,10]],stamps=[[12,12,17,17]];
 const ink=(f,x,y)=>{f.pixels[(y*f.w+x)*4]=f.pixels[(y*f.w+x)*4+1]=f.pixels[(y*f.w+x)*4+2]=0;};
 ink(b,14,5);assert.equal(reviewedSingletonComposedPixels(a,b,scope,stamps),true);
 for(const [x,y] of [[4,10],[3,10],[11,2]]){const bad=frame();ink(bad,14,5);ink(bad,x,y);assert.equal(reviewedSingletonComposedPixels(a,bad,scope,stamps),false);}
 const halo=frame();ink(halo,10,10);assert.equal(reviewedSingletonComposedPixels(a,halo,scope,[[10,8,12,11]]),false);
 const alpha=frame();alpha.pixels[3]=0;assert.equal(reviewedSingletonComposedPixels(a,alpha,scope,stamps),false);
 assert.equal(reviewedSingletonComposedPixels(a,a,scope,[]),false);assert.equal(reviewedSingletonComposedPixels(a,b,scope,[]),false);
 let calls=0;assert.equal(await reviewedSingletonHostPreviewMatches({},null,null),false);
 assert.equal(await verifyReviewedSingletonComposedSave({host:{},output:new Uint8Array(),stampedScopes:[],current:()=>true,open(){calls++;},createCanvas(){calls++;}}),false);assert.equal(calls,0);
});
test('actual normal UI singleton route is mandatory and uses current read, branded reply, exact direct frame, all-five Save proof',async()=>{
 const {readFile}=await import('node:fs/promises');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8'),ui=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 assert.match(app,/doc\.registerNativeSingletonReadings\?\.\(entry,sealed\)/u);
 assert.match(layout,/beginReviewedSingletonHostDispatch\(input,source,intent.revision,intent.current\)/u);
 assert.match(layout,/reviewedSingletonHostPreviewMatches\(displayPage.reviewedSingleton,before,after\)/u);
 assert.match(layout,/verifyReviewedSingletonComposedSave\(\{host:singletonPage.reviewedSingleton,output,stampedScopes:singletonStamps/u);
 assert.match(layout,/singletonTrace\.stage==='save-reopen-held'&&reviewedSingletonReopenDiagnosticStage\(singletonTrace\.reopenStage\)/u);
 assert.match(ui,/reopenStage:saveStage\?\.stage==='save-reopen-held'\?reviewedSingletonReopenDiagnosticStage\(saveStage\.reopenStage\):null/u);
 assert.match(runner,/reopenStage=reason==='save-reopen-held'\?reviewedSingletonReopenDiagnosticStage\(actual\.reopenStage\):null/u);
 assert.match(layout,/singletonTrace\.reopenStage==='graph-bound'&&reviewedSingletonReopenBoundDiagnostic\(singletonTrace\.reopenBound\)/u);
 assert.match(ui,/saveStage\?\.reopenStage==='graph-bound'\?reviewedSingletonReopenBoundDiagnostic\(saveStage\.reopenBound\):null/u);
 assert.match(runner,/reopenBound=reopenStage==='graph-bound'\?reviewedSingletonReopenBoundDiagnostic\(actual\.reopenBound\):null/u);

 assert.match(ui,/setInputFiles\(\{name:'public-reviewed-singleton.pdf'/u);
 assert.match(ui,/type:'sop:full-open:v1'/u);
 assert.match(ui,/view.locator\('#save'\).click/u);assert.match(ui,/view.locator\('#pdf-compare-open'\).click/u);
 assert.match(ui,/b\.binding\?\.sourceSha!==sourceSha\|\|save&&\(save\.binding\.finalSha!==b\.binding\?\.finalSha\|\|save\.binding\.cleanSha!==b\.binding\?\.cleanSha\)/u);
 assert.match(runner,/assert\.equal\(counts.uiSingleVerified,lanes\);assert\.equal\(counts.uiJointVerified,lanes\)/u);
 assert.match(runner,/assert\.equal\(counts.uiSinglePoppler,lanes\);assert\.equal\(counts.uiJointPoppler,lanes\)/u);
});

test('actual singleton private-client refusal stages distinguish busy, abort, startup, channel, transport and reply',async()=>{
 const x=fixture(),trace=[],request=(extra={})=>({...x.input,onStage:s=>trace.push(s),...extra});
 const aborted=new AbortController();aborted.abort();let starts=0;
 let client=createNativePdfWorkerClient({version,start:()=>{starts++;return null;}});
 assert.equal(await client(request({signal:aborted.signal})),null);assert.deepEqual(trace.splice(0),['worker-aborted']);assert.equal(starts,0);
 assert.equal(await client(request()),null);assert.deepEqual(trace.splice(0),['worker-start-held']);assert.equal(starts,1);
 assert.equal(await client(request({sourceSha:'f'.repeat(64)})),null);assert.deepEqual(trace.splice(0),['request-admission']);
 client=createNativePdfWorkerClient({version,start:()=>nativePreviewWorkerStartFailed});assert.equal(await client(request()),nativePreviewWorkerStartFailed);assert.deepEqual(trace.splice(0),['worker-start-held']);
 const abort=new AbortController();let channel,worker,sent;
 client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>worker={postMessage(r){sent=r;},terminate(){}}});
 const pending=client(request({signal:abort.signal}));await Promise.resolve();assert.ok(sent);
 assert.equal(await client(request()),null);assert.deepEqual(trace.splice(0),['worker-busy']);abort.abort();assert.equal(await pending,null);assert.deepEqual(trace.splice(0),['worker-aborted']);
 for(const [newChannel,start,expected] of [
  [()=>({port1:null,port2:{close(){}}}),()=>({terminate(){}}),'worker-channel-held'],
  [()=>({port1:{start(){},close(){}},port2:{close(){}}}),()=>({postMessage(){throw Error('private marker must not leak');},terminate(){}}),'worker-transport-held'],
 ]){client=createNativePdfWorkerClient({version,newChannel,start});assert.equal(await client(request()),null);assert.deepEqual(trace.splice(0),[expected]);}
 client=createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({postMessage(r){sent=r;},terminate(){}})});
 for(const [stage,expected] of [['singleton-source-context','singleton-source-context'],['singleton-carrier-independent-outline-1-pixel-sensitivedata','worker-reply-admission']]){
  const p=client(request());await Promise.resolve();channel.port1.onmessage({data:{kind:'scoped-no-op',version,nonce:sent.nonce,sourceSha:x.input.sourceSha,pageNumber:1,stage}});assert.equal(await p,null);assert.deepEqual(trace.splice(0),[expected]);
 }
 for(const wrong of [{nonce:'c'.repeat(32)},{pageNumber:2}]){const held=client(request());await Promise.resolve();channel.port1.onmessage({data:{kind:'scoped-no-op',version,nonce:sent.nonce,sourceSha:x.input.sourceSha,pageNumber:1,stage:'singleton-source-context',...wrong}});assert.equal(await held,null);assert.deepEqual(trace.splice(0),['worker-reply-admission']);}
 const y=fixture(),p=client({...y.input,onStage:s=>trace.push(s)});await Promise.resolve();y.reply.clean[14]^=1;channel.port1.onmessage({data:{...y.reply,nonce:sent.nonce}});assert.equal(await p,null);assert.deepEqual(trace.splice(0),['worker-receipt-hash-held']);
 const verified=fixture(),good=client({...verified.input,onStage:s=>trace.push(s)});await Promise.resolve();channel.port1.onmessage({data:{...verified.reply,nonce:sent.nonce}});assert.ok(isNativeWorkerReceipt(await good));assert.deepEqual(trace.splice(0),['worker-receipt-verified']);
 const invalidStage=Object.freeze({toString(){throw Error('no coercion');}});assert.equal(reviewedSingletonWorkerDiagnosticStage(invalidStage),null);assert.equal(reviewedSingletonWorkerDiagnosticStage('worker-receipt-hash-held'), 'worker-receipt-hash-held');
 const lost=client(request());await Promise.resolve();channel.port1.onmessageerror();assert.equal(await lost,null);assert.deepEqual(trace.splice(0),['worker-message-held']);
 const timeout=createNativePdfWorkerClient({version,deadline:1,newChannel:()=>({port1:{start(){},close(){}},port2:{close(){}}}),start:()=>({postMessage(){},terminate(){}})});
 assert.equal(await timeout(request()),null);assert.deepEqual(trace.splice(0),['worker-timeout']);
});

test('actual checked singleton Save extraction transports only closed worker refusal stage, distinguishes stale intent',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('  async function checkedReviewedSingletonSave('),end=layout.indexOf('\n  const result={sections,',start);assert.ok(start>=0&&end>start);
 const extract=new Function('bindings','const {documentBuffer,nativeReplacementProducer,inventoryEdition,pdfjs,pipePDF,document,sections,beginReviewedSingletonHostDispatch,isNativeWorkerReceipt,reviewedSingletonWorkerDiagnosticStage,verifyReviewedSingletonHostCarrier,reviewedSingletonHostCurrent}=bindings;'+layout.slice(start,end)+';return checkedReviewedSingletonSave;');
 let current=true;const intent={current:()=>current,revision:1,prepare:async()=>({input:{},page:1})};
 for(const [reported,stale,expected] of [['worker-busy',false,'worker-busy'],['arbitrary-private-marker',false,'worker-result-held'],['worker-receipt-verified',true,'worker-intent-stale']]){
  current=true;const trace={};const run=extract({documentBuffer:new Uint8Array(30).buffer,nativeReplacementProducer:async input=>{input.onStage?.(reported);if(stale){current=false;return {};}return null;},inventoryEdition:'a'.repeat(64),pdfjs:{OPS:{}},pipePDF:()=>({}),document:{},sections:[{p:1}],beginReviewedSingletonHostDispatch:()=>({wire:{pageNumber:1}}),isNativeWorkerReceipt:receipt=>stale&&receipt!==null,reviewedSingletonWorkerDiagnosticStage});
  assert.equal(await run(intent,null,undefined,trace),null);assert.equal(trace.stage,'worker-held');assert.equal(trace.workerStage,expected);assert.equal(trace.workerPage,1);
 } const pages=[{p:1,units:[{tr:null}]},{p:2,units:[{tr:null}]}],multi={current:()=>true,revision:2,prepare:async()=>({pages:[{page:1,input:{page:1}},{page:2,input:{page:2}}]})},trace={};
 const run=extract({documentBuffer:new Uint8Array(30).buffer,nativeReplacementProducer:async input=>{input.onStage?.(input.scopedPage.pageNumber===1?'worker-receipt-verified':'worker-timeout');return input.scopedPage.pageNumber===1?{}:null;},inventoryEdition:'a'.repeat(64),pdfjs:{OPS:{}},pipePDF:()=>({}),document:{},sections:pages,beginReviewedSingletonHostDispatch:input=>({wire:{pageNumber:input.page}}),isNativeWorkerReceipt:receipt=>receipt!==null,reviewedSingletonWorkerDiagnosticStage,verifyReviewedSingletonHostCarrier:async()=>({rows:[{ordinal:0,scope:[0,0,1,1],translation:'測試',line:0}],binding:{used:[true]}}),reviewedSingletonHostCurrent:()=>true});
 assert.equal(await run(multi,null,undefined,trace),null);assert.equal(trace.page,1);assert.equal(trace.workerPage,2);assert.equal(trace.workerStage,'worker-timeout');assert.equal(trace.stage,'worker-held');
});

// The actual UI projection exposes no unrecognised diagnostic strings and
// keeps the prior stage/placed gate authoritative.
test('actual singleton Preview dataset emits only the closed worker-stage vocabulary',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),ui=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8');
 const a=app.indexOf('    const singletonDiagnostic=pdf.layout?.find('),b=app.indexOf('    const contextualProof=',a);assert.ok(a>=0&&b>a);
 const {reviewedSingletonCompositionDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const {graphicDraftPhysicalObservation,graphicDraftBindingObservation}=await import('../src/graphic-draft-preview.mjs');
 const run=new Function('pdf','p','stage','reviewedSingletonWorkerDiagnosticStage','reviewedSingletonCompositionDiagnostic','graphicDraftPhysicalObservation','graphicDraftBindingObservation','const bodyOnly=false,j={imageSections:[]};'+app.slice(a,b));
 const stage={dataset:{}};
 for(const [input,expected] of [['worker-timeout','worker-timeout'],['singleton-carrier-independent-outline-1-pixel-private-marker',undefined]]){run({layout:[{kind:'native-reviewed-singleton-boundary',page:1,stage:'worker-held',placed:0,workerStage:input,workerPage:1}]},1,stage,reviewedSingletonWorkerDiagnosticStage,reviewedSingletonCompositionDiagnostic,graphicDraftPhysicalObservation,graphicDraftBindingObservation);const q=JSON.parse(stage.dataset.reviewedSingletonStage);assert.equal(q.stage,'worker-held');assert.equal(q.placed,0);assert.equal(q.workerStage,expected);assert.equal(q.workerPage,expected?1:undefined);}
 run({layout:[{kind:'native-reviewed-singleton-boundary',page:1,stage:'worker-held',placed:0,workerStage:'worker-busy',workerPage:2}]},1,stage,reviewedSingletonWorkerDiagnosticStage,reviewedSingletonCompositionDiagnostic,graphicDraftPhysicalObservation,graphicDraftBindingObservation);assert.equal(JSON.parse(stage.dataset.reviewedSingletonStage).workerPage,undefined);
 run({layout:[{kind:'native-reviewed-singleton-boundary',page:1,stage:'worker-held',placed:5,workerStage:'worker-busy'}]},1,stage,reviewedSingletonWorkerDiagnosticStage,reviewedSingletonCompositionDiagnostic,graphicDraftPhysicalObservation,graphicDraftBindingObservation);assert.equal(stage.dataset.reviewedSingletonStage,undefined);
 assert.match(ui,/workerStage:reviewedSingletonWorkerDiagnosticStage\(saveStage\?\.workerStage\)/u);assert.match(ui,/workerStage:reviewedSingletonWorkerDiagnosticStage\(visual\?\.workerStage\)/u);assert.match(runner,/const workerStage=reviewedSingletonWorkerDiagnosticStage\(actual.workerStage\)/u);
});

test('opt-in exact private scoped phase observations survive timeout without becoming a worker reply',async t=>{
 // The 20ms deadline is a simulated worker clock, not a performance gate
 // on shared CI runners. Advance only the two explicit timeout cases.
 t.mock.timers.enable({apis:['setTimeout']});
 const {reviewedSingletonPhaseRecipeSHA,readReviewedSingletonPhaseTrace}=await import('../src/pdf-native-worker-boundary.mjs');
 const {projectSingletonPhaseTrace}=await import('./native-reviewed-singleton-packaged-split.mjs');
 let channel,sent,kills=0;const x=fixture(),client=createNativePdfWorkerClient({version,deadline:20,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({postMessage(r){sent=r;},terminate(){kills++;}})});
 const stages=[];const input={...x.input,onStage:s=>stages.push(s)};
 const old=client(input);await Promise.resolve();assert.equal(Object.hasOwn(sent,'reviewedSingletonPhaseTrace'),false);t.mock.timers.tick(20);assert.equal(await old,null);assert.deepEqual(stages.splice(0),['worker-timeout']);assert.equal(globalThis.__takeReviewedSingletonPhaseTrace,undefined);
 globalThis.__observeReviewedSingletonWorkerPhases=true;
 try{
  const pending=client(input);await Promise.resolve();assert.equal(sent.reviewedSingletonPhaseTrace,true);const actual=sent,deliver=channel.port1.onmessage;
  const identity={nonce:actual.nonce,version,sourceSha:actual.sourceSha,pageNumber:actual.scopedPage.pageNumber,revision:actual.scopedPage.nativeSingleton.revision,recipeSHA:reviewedSingletonPhaseRecipeSHA(actual.scopedPage)};
  const phase={kind:'singleton-phase-trace',...identity,stage:'singleton-source-wire',elapsedMs:3};assert.deepEqual(readReviewedSingletonPhaseTrace(phase,identity),{stage:phase.stage,workerElapsedMs:3});
  for(const wrong of [{nonce:'f'.repeat(32)},{pageNumber:2},{revision:2},{sourceSha:'f'.repeat(64)},{recipeSHA:'f'.repeat(64)},{stage:'private raw marker'},{elapsedMs:-1},{extra:'private'}])deliver({data:{...phase,...wrong}});
  deliver({data:phase});deliver({data:phase});deliver({data:{...phase,stage:'singleton-carrier-independent-outline-1-original-render',elapsedMs:4}});deliver({data:{...phase,stage:'singleton-source-native',elapsedMs:2}});
  t.mock.timers.tick(20);assert.equal(await pending,null);assert.deepEqual(stages.splice(0),['worker-timeout']);assert.equal(kills,2);
  deliver({data:{...phase,stage:'singleton-source-context',elapsedMs:5}});
  const records=globalThis.__takeReviewedSingletonPhaseTrace(),projected=projectSingletonPhaseTrace(records,x.input.scopedPage,1);
  assert.deepEqual(projected.map(p=>[p.stage,p.workerElapsedMs]),[[phase.stage,3],['singleton-carrier-independent-outline-1-original-render',4]]);assert.doesNotMatch(JSON.stringify(projected),/nonce|sourceSha|recipeSHA|private/);assert.deepEqual(projectSingletonPhaseTrace(records,x.input.scopedPage,2),[]);
  assert.deepEqual(projectSingletonPhaseTrace([...records,...records],x.input.scopedPage,1),[]);
  const abort=new AbortController(),aborted=client({...input,signal:abort.signal});await Promise.resolve();const newDeliver=channel.port1.onmessage;abort.abort();assert.equal(await aborted,null);assert.deepEqual(stages.splice(0),['worker-aborted']);newDeliver({data:{...phase,nonce:sent.nonce}});assert.equal(globalThis.__takeReviewedSingletonPhaseTrace()[0].phases.length,0);
  // A normal exact final reply remains independently admissible only through
  // its existing byte/outline verification, even with a trace enabled.
  const y=fixture(),good=client(y.input);await Promise.resolve();channel.port1.onmessage({data:{...y.reply,nonce:sent.nonce}});assert.ok(isNativeWorkerReceipt(await good));globalThis.__takeReviewedSingletonPhaseTrace();
 }finally{delete globalThis.__observeReviewedSingletonWorkerPhases;}
});

test('actual scoped worker stage reporter is opt-in, finite, source-stamped and never emits raw or an acceptance receipt',async()=>{
 const {readFile}=await import('node:fs/promises'),{reviewedSingletonPhaseRecipeSHA,readReviewedSingletonPhaseTrace}=await import('../src/pdf-native-worker-boundary.mjs');
 const worker=await readFile(new URL('../src/pdf-native-worker.mjs',import.meta.url),'utf8'),buildRecipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 const a=worker.indexOf('    const trace=data.reviewedSingletonPhaseTrace===true?'),b=worker.indexOf("    report('singleton-source-wire');",a);assert.ok(a>0&&b>a);
 const make=new Function('data','intent','performance','reviewedSingletonPhaseRecipeSHA','reviewedSingletonWorkerDiagnosticStage','channel','nonce','build','safe','let scopedStage;'+worker.slice(a,b)+'return {report,stage:()=>scopedStage};');
 const x=fixture(),intent=x.input.scopedPage,identity={nonce,version,sourceSha:x.input.sourceSha,pageNumber:1,revision:1,recipeSHA:reviewedSingletonPhaseRecipeSHA(intent)};
 for(const enabled of [false,true]){let now=0;const emitted=[],reporter=make({reviewedSingletonPhaseTrace:enabled},intent,{now:()=>now},reviewedSingletonPhaseRecipeSHA,reviewedSingletonWorkerDiagnosticStage,{postMessage:r=>emitted.push(r)},nonce,version,{sourceSha:x.input.sourceSha});
  reporter.report('singleton-source-wire');reporter.report('singleton-source-wire');now=4;reporter.report('singleton-carrier-independent-outline-1-original-render');reporter.report('arbitrary-private');now=12001;reporter.report('singleton-source-context');
  assert.equal(reporter.stage(),'singleton-source-context');assert.equal(emitted.length,enabled?2:0);
  assert.deepEqual(emitted.map(r=>readReviewedSingletonPhaseTrace(r,identity)?.stage),enabled?['singleton-source-wire','singleton-carrier-independent-outline-1-original-render']:[]);assert.doesNotMatch(JSON.stringify(emitted),/arbitrary-private|paintAuthority|physicalAcceptance/);
 }
 const stamp=buildRecipe.slice(buildRecipe.indexOf('const nativeWorkerFiles='),buildRecipe.indexOf('const nativeWorkerVersion='));assert.match(stamp,/'worker-boundary','ordinary-worker-request','worker','normal-witness'/u);assert.match(stamp,/'src\/bounded-source-sha\.mjs'/u);assert.match(stamp,/\.map\(x=>'src\/pdf-native-'\+x\+'\.mjs'\)/u);
});

test('actual Save diagnosis projects only closed bounded stage and pointer/download flags',async()=>{
 const {projectUiSaveBoundary,projectUiSaveFallbackComposition}=await import('./native-reviewed-singleton-packaged-split.mjs');
 assert.equal(projectUiSaveBoundary({stage:'preview-drain-held',failure:'stale',pointerComplete:true,downloadObserved:false}),'save-pointer-complete-preview-drain-held-stale');
 for(const stage of ['preview-drain-timeout-held','preview-drain-current-held'])assert.equal(projectUiSaveBoundary({stage,failure:'stale',pointerComplete:true,downloadObserved:false}),'save-pointer-complete-'+stage+'-stale');
 assert.equal(projectUiSaveBoundary({stage:'intent-handoff-source-held',pointerComplete:true}),'save-pointer-complete-intent-handoff-source-held');
 for(const stage of ['native-export-null-atomic-current','native-export-null-bom-current','native-export-null-composite-current','native-export-null-display-current','native-export-null-fallback-empty','native-export-null-fallback-stale','native-export-null-fit-current','native-export-null-initial-current','native-export-null-kla-current','native-export-null-legacy-current','native-export-null-pending-current','native-export-null-pending-stale','native-export-null-retry-stale','native-export-null-scoped-current','native-export-null-tel-current','native-export-null-url-current','native-export-null-held','native-export-rejected-held','native-export-invalid-held','native-export-result-ready','native-output-receipt-entered','native-output-coverage-entered','native-output-layout-entered','native-download-entered'])assert.equal(projectUiSaveBoundary({stage,failure:'exception',pointerComplete:true,downloadObserved:false}),'save-pointer-complete-'+stage+'-exception');
 for(const stage of ['generic-plan-entered','generic-vector-source','generic-document-bind','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held','generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held','generic-stamp-collector-stage-held','generic-stamp-owner-finish-held','generic-stamp-protected-overlap-held','generic-stamp-exception-held','generic-finalize-entered','generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered','native-export-fallback-entered'])
  assert.equal(projectUiSaveBoundary({stage,pointerComplete:true,domCurrent:true,trustedClicks:1,closedCause:'timeout'}),'save-pointer-complete-'+stage+'-timeout');
 assert.equal(projectUiSaveBoundary({stage:'download-issued',downloadObserved:true}),'save-download-received-download-issued');
 assert.equal(projectUiSaveBoundary({stage:'raw sensitive text',failure:'raw failure',pointerComplete:'true',downloadObserved:'true'}),'save-pointer-held-no-intent');
 assert.equal(projectUiSaveBoundary({pointerComplete:true,domCurrent:false,closedCause:'page-crash'}),'save-pointer-complete-dom-unavailable-page-crash');
 assert.equal(projectUiSaveBoundary({pointerComplete:true,domCurrent:true,trustedClicks:0,closedCause:'timeout'}),'save-pointer-complete-no-trusted-click-timeout');
 assert.equal(projectUiSaveBoundary({pointerComplete:true,domCurrent:true,trustedClicks:1}),'save-pointer-complete-trusted-click-no-intent');
 assert.equal(projectUiSaveBoundary({pointerComplete:true,domCurrent:'replaced',trustedClicks:1,stage:'download-issued'}),'save-pointer-complete-control-replaced');
 assert.equal(projectUiSaveBoundary({pointerComplete:true,domCurrent:true,trustedClicks:2,stage:'download-issued'}),'save-pointer-complete-duplicate-trusted-click');
 const first={plan:'generic-plan-ready',stage:'generic-stamp-fit-held'},same={domCurrent:true,trustedClicks:1,composition:JSON.stringify(first)};
 assert.deepEqual(projectUiSaveFallbackComposition(same),first);
 for(const invalid of [{...same,domCurrent:false},{...same,domCurrent:'replaced'},{...same,trustedClicks:0},{...same,trustedClicks:2},{...same,trustedClicks:'1'},{...same,composition:JSON.stringify({...first,raw:'unknown'})},{...same,composition:'invalid'}, {...same,composition:'x'.repeat(1025)}])assert.equal(projectUiSaveFallbackComposition(invalid),null);


});

test('actual export boundary distinguishes refused output types without changing return or rejection',async()=>{
 const {readFile}=await import('node:fs/promises'),{currentDocumentExport}=await import('../src/current-render-generation.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function exportResult('),to=app.indexOf('let sopWarmComparison=',from);assert.ok(from>=0&&to>from);
 const {reviewedSingletonCompositionDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const coverA=app.indexOf('function prepareReviewedDamagedExportCover('),coverB=app.indexOf('function clearMainBodyProjection(',coverA);assert.ok(coverA>=0&&coverB>coverA);
 const prepareReviewedDamagedExportCover=new Function('const reviewedDamagedExportCovers=new WeakMap();'+app.slice(coverA,coverB)+'return prepareReviewedDamagedExportCover;')();
 assert.equal(prepareReviewedDamagedExportCover({doc:{sections:[]},sections:[]}),null);
 const timingA=app.indexOf('function visualDraftPageTiming('),timingB=app.indexOf('async function exportResult(',timingA);assert.ok(timingA>=0&&timingB>timingA);
 const {eligibleFullSopVisualArchive}=await import('../src/sop-current-visual-archive-route.mjs');
 const partialStart=app.indexOf('function currentAuthenticatedPartialSopArchive('),partialEnd=app.indexOf('const currentOrdinaryArchiveReader=',partialStart);assert.ok(partialStart>=0&&partialEnd>partialStart);
 // This ordinary native-output diagnostic fixture has no authenticated full SOP receiver.
 // Bind the actual current helper in its real unauthenticated state.
 const currentAuthenticatedPartialSopArchive=new Function('fullSopReceiver',app.slice(partialStart,partialEnd)+'return currentAuthenticatedPartialSopArchive;')(false);
 const make=new Function('readCompletedNativePreviewFile','compareJob','reservePdfPreviewForSave','currentDocumentExport','corrections','running','halt','reviewedSingletonCompositionDiagnostic','prepareReviewedDamagedExportCover','fullSopOffline','__LITE__','authenticatedSopVisualArchiveEligible','currentCompleteArchiveFrames','currentAuthenticatedPartialSopArchive','$',app.slice(timingA,timingB)+app.slice(from,to)+'\nreturn exportResult;');
 const exportResult=make(readCompletedNativePreviewFile,null,()=>({ready:async()=>true,current:()=>true,release(){}}),currentDocumentExport,[],null,null,reviewedSingletonCompositionDiagnostic,prepareReviewedDamagedExportCover,true,false,job=>eligibleFullSopVisualArchive({job,prior:job.bundledDraftPrior,authenticated:false,defaults:false}),currentArchiveFramesFixture(app,{fullSopOffline:true}),currentAuthenticatedPartialSopArchive,id=>{assert.equal(id,'pdf-compare-stage');return {dataset:{}};});
 const sentinel=Symbol('private'),good={blob:new Blob(['invented'])};
 for(const [value,stage] of [[null,'native-export-null-held'],[sentinel,'native-export-rejected-held'],[1,'native-export-invalid-held'],[good,'native-export-returned']]){
  const stages=[],doc={sections:[],renderComparison:true,export:async()=>value},job={doc,sections:[],imageSections:[]},generation={doc,current:()=>true};
  const pending=exportResult(job,generation,generation.current,s=>stages.push(s));
  if(value===null)await assert.rejects(pending);else assert.equal(await pending,value);
  assert.equal(stages.at(-1),stage);assert.ok(!stages.some(s=>s.includes('private')));
 }
 for(const reason of ['native-export-null-display-current','native-export-null-fallback-stale','generic-stamp-page','private-content']){const stages=[],doc={sections:[],renderComparison:true,export:async(_a,_b,_c,_d,o)=>{o.nativeGenericObserve(reason);return null;}},job={doc,sections:[],imageSections:[]},generation={doc,current:()=>true};await assert.rejects(exportResult(job,generation,generation.current,s=>stages.push(s)));assert.equal(stages.at(-1),reason.startsWith('native-export-null-')?reason:'native-export-null-held');assert.equal(stages.includes('private-content'),false);if(reason==='generic-stamp-page')assert.ok(stages.includes(reason));}
 const first={plan:'generic-plan-ready',stage:'generic-stamp-fit-held'},stages=[],details=[];
 const doc={sections:[],renderComparison:true,export:async(_a,_b,_c,_d,o)=>{
   o.nativeGenericObserve('native-export-fallback-composition-held',{...first,raw:'private'});
   o.nativeGenericObserve('native-export-fallback-composition-held',first);
   o.nativeGenericObserve('native-export-fallback-composition-held',{plan:'generic-not-applicable',stage:'composition-output'});
   o.nativeGenericObserve('native-export-fallback-entered');return good;
 }},job={doc,sections:[],imageSections:[]},generation={doc,current:()=>true};
 assert.equal(await exportResult(job,generation,generation.current,(stage,detail)=>detail?details.push(detail):stages.push(stage)),good);
 assert.deepEqual(details,[first]);assert.ok(stages.includes('native-export-fallback-entered'));assert.equal(stages.at(-1),'native-export-returned');
});

test('composed Save first refusal distinguishes actual nonselected page graph from input and pixel failure without new rendering',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{readFile}=await import('node:fs/promises'),{proveNativeLogicalRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs');
 const {reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenGraphStage,reviewedSingletonReopenBoundDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const N=PDFName.of,d=await PDFDocument.create({updateMetadata:false});for(let i=0;i<2;i++){const p=d.addPage([40,30]);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));p.node.set(N('Resources'),d.context.obj({Font:{}}));}
 const candidate=await d.save({useObjectStreams:false}),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),finalSha=await sha(candidate);
 const load=()=>PDFDocument.load(candidate.slice(),{updateMetadata:false,throwOnInvalidObject:true});
 const src=await readFile(new URL('../src/native-reviewed-singleton-carrier.mjs',import.meta.url),'utf8'),body=src.slice(src.indexOf('export async function verifyReviewedSingletonComposedSave('),src.indexOf('// A separately reusable final-output pixel predicate.')).replace('export async function','async function');
 let opens=0;const stages=[],bounds=[],onRefusal=(s,d)=>{stages.push(s);if(d)bounds.push(d);},fake=Object.freeze({binding:{pageNumber:1,finalSha,scopes:[[4,4,10,10]]},read:()=>candidate.slice()});
 // Extract only the actual already-branded boundary with a controlled host
 // predicate. Every graph refusal below uses real PDF bytes and the actual
 // preservation function; no physical host receipt/acceptance is minted.
 const run=new Function('reviewedSingletonHostCurrent','hash','same','proveNativeLogicalRoleCarrierPreservation','reviewedSingletonReopenDiagnosticStage','reviewedSingletonReopenGraphStage','reviewedSingletonReopenBoundDiagnostic',body+'return verifyReviewedSingletonComposedSave;')(()=>true,sha,(a,b)=>JSON.stringify(a)===JSON.stringify(b),proveNativeLogicalRoleCarrierPreservation,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenGraphStage,reviewedSingletonReopenBoundDiagnostic);
 const args={host:fake,current:()=>true,open(){opens++;},createCanvas(){opens++;},stampedScopes:[],onRefusal};
 // Actual byte-bound refusal, not simulated reason or acceptance. This
 // candidate exceeds the existing limit before parse/reopen. Old observer
 // emitted only graph-bound; all typed counts now follow the real refusal.
 const tooLarge=new Uint8Array(candidate.length+8*65536+1);
 assert.equal(await run({...args,output:tooLarge}),false);assert.deepEqual(stages.splice(0),['graph-bound']);assert.equal(opens,0);
 assert.deepEqual(bounds.splice(0),[{reason:'input-bound',candidateBytes:candidate.length,outputBytes:tooLarge.length,stampCount:0}]);
 const many=await load();for(let i=0;i<513;i++)many.context.register(many.context.obj(i));
 const crowded=await many.save({useObjectStreams:false});
 assert.equal(await run({...args,output:crowded}),false);assert.deepEqual(stages.splice(0),['graph-bound']);assert.equal(opens,0);
 assert.deepEqual(bounds.splice(0),[{reason:'object-inventory',candidateBytes:candidate.length,outputBytes:crowded.length,stampCount:0,inventoryKind:'output-object-count-or-budget'}]);
 const shared=await load();for(const page of shared.getPages())page.drawRectangle({x:2,y:2,width:1,height:1});
 const sharedBytes=await shared.save({useObjectStreams:false});assert.equal(await run({...args,output:sharedBytes}),false);assert.deepEqual(stages.splice(0),['graph-bound']);assert.equal(opens,0);assert.deepEqual(bounds.splice(0),[{reason:'object-inventory',candidateBytes:candidate.length,outputBytes:sharedBytes.length,stampCount:0,inventoryKind:'output-shared-content-ref'}]);
 const detail={reason:'stream-bound',candidateBytes:100,outputBytes:200,stampCount:1};
 assert.deepEqual(reviewedSingletonReopenBoundDiagnostic(detail),detail);
 for(const x of [null,{...detail,reason:'raw-id'},{...detail,candidateBytes:-1},{...detail,stampCount:513},{...detail,path:'foreign'},{...detail,inventoryKind:'output-shared-content-ref'},{...detail,reason:'object-inventory',inventoryKind:'private raw object' },Object.defineProperty({...detail},'reason',{get(){throw Error('getter');}})])assert.equal(reviewedSingletonReopenBoundDiagnostic(x),null);

 const foreign=await load();foreign.getPage(1).setCropBox(1,1,20,20);
 assert.equal(await run({...args,output:await foreign.save({useObjectStreams:false})}),false);assert.deepEqual(stages.splice(0),['graph-nonselected-page']);assert.equal(opens,0);
 const selected=await load();selected.getPage(0).node.set(N('Annots'),selected.context.obj([]));
 assert.equal(await run({...args,output:await selected.save({useObjectStreams:false})}),false);assert.deepEqual(stages.splice(0),['graph-selected-page']);assert.equal(opens,0);
 const oldObject=await load(),oldRef=oldObject.getPage(0).node.get(N('Contents')).get(0);oldObject.context.assign(oldRef,oldObject.context.flateStream('q q Q Q'));
 assert.equal(await run({...args,output:await oldObject.save({useObjectStreams:false})}),false);assert.deepEqual(stages.splice(0),['graph-original-object']);assert.equal(opens,0);
 const resource=await load(),rp=resource.getPage(0);rp.node.get(N('Contents')).push(resource.context.register(resource.context.flateStream('q Q')));rp.node.set(N('Resources'),resource.context.obj({}));
 assert.equal(await run({...args,output:await resource.save({useObjectStreams:false})}),false);assert.deepEqual(stages.splice(0),['graph-resource']);assert.equal(opens,0);
 assert.equal(await run({...args,output:candidate,stampedScopes:[[9,9,11,11]]}),false);assert.deepEqual(stages.splice(0),['stamp-overlap']);assert.equal(opens,0);
 assert.equal(await run({...args,output:candidate,stampedScopes:[[9,9,8,11]]}),false);assert.deepEqual(stages.splice(0),['stamp-geometry']);assert.equal(opens,0);
 assert.equal(await verifyReviewedSingletonComposedSave({...args,host:{},output:candidate}),false);assert.deepEqual(stages.splice(0),['source-current']);assert.equal(opens,0);
 const frame=()=>({w:20,h:20,pixels:new Uint8ClampedArray(20*20*4).fill(255),point:(x,y)=>[x,20-y]}),a=frame(),b=frame();b.pixels[(10*20+4)*4]=0;
 assert.equal(reviewedSingletonComposedPixels(a,b,[[4,4,10,10]],[],onRefusal),false);assert.deepEqual(stages.splice(0),['pixel-protected']);
 const exterior=frame();exterior.pixels[0]=0;assert.equal(reviewedSingletonComposedPixels(a,exterior,[[4,4,10,10]],[],onRefusal),false);assert.deepEqual(stages.splice(0),['pixel-exterior']);
 const alpha=frame();alpha.pixels[3]=0;assert.equal(reviewedSingletonComposedPixels(a,alpha,[[4,4,10,10]],[],onRefusal),false);assert.deepEqual(stages.splice(0),['pixel-alpha']);
 assert.equal(reviewedSingletonComposedPixels(a,frame(),[[4,4,10,10]],[],onRefusal),true);assert.deepEqual(stages,[]);
 assert.equal(reviewedSingletonComposedPixels(a,b,[[4,4,10,10]],[],()=>{throw Error('observer');}),false);
 for(const x of [null,'raw sensitive value',{},'graph-nonselected-page-1'])assert.equal(reviewedSingletonReopenDiagnosticStage(x),null);
});

test('actual private reviewed-host display gate evaluates complete same-host current once, rejects stale/foreign slot substitution',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),carrier=await readFile(new URL('../src/native-reviewed-singleton-carrier.mjs',import.meta.url),'utf8'),runtime=await readFile(new URL('../src/native-paragraph-physical-runtime.mjs',import.meta.url),'utf8');
 const a=layout.indexOf('  async function checkedReviewedSingletonSave('),b=layout.indexOf('\n  const result={sections,',a);assert.ok(a>=0&&b>a);
 // Bind the exact current callback in the real carrier and its complete
 // joint input membership check; the controlled host merely counts calls.
 assert.match(layout,/beginReviewedSingletonHostDispatch\(input,source,intent\.revision,intent\.current\)/u);
 assert.match(carrier,/hostDispatches\.get\(dispatch\)\?\.current\(\)===true&&\(single\?reviewedSingletonCarrierInputCurrent\(input,source\):joint&&reviewedSingletonJointCarrierInputCurrent\(input,source\)\)/u);
 assert.match(runtime,/frozen\.every\(\(x,i\)=>Object\.getOwnPropertyDescriptor\(inputs,String\(i\)\)\?\.value===x&&reviewedSingletonCarrierInputCurrent\(x,source\)\)/u);
 assert.match(layout,/singletonPending&&pending===singletonPending\)\{if\(!singletonPending\.singletonDisplayCurrent\(\)\)return false;\}/u);
 const create=async()=>{
  let generation=true,hostCalls=0,intentCalls=0;const accepted=[true,true],sections=[{p:1,units:[{tr:null},{tr:null}]}],controller=new AbortController();
  const host={binding:{used:[true,true,true,false]},rows:[0,0,1,1].map((ordinal,line)=>({ordinal,line,scope:[1,line+1,4,line+2],translation:'測試'})),read:()=>new Uint8Array([1])};
  const intent={current:()=>{intentCalls++;return generation;},revision:1,prepare:async()=>({page:1,input:{}})};
  const env={documentBuffer:new ArrayBuffer(2),nativeReplacementProducer:async()=>({}),inventoryEdition:'abc',pdfjs:{OPS:{}},pipePDF:()=>({}),document:{},sections,beginReviewedSingletonHostDispatch:()=>({wire:{pageNumber:1}}),isNativeWorkerReceipt:()=>true,reviewedSingletonWorkerDiagnosticStage:()=>null,verifyReviewedSingletonHostCarrier:async()=>host,reviewedSingletonHostCurrent:h=>{hostCalls++;return h===host&&accepted.every(Boolean);}};
  const actual=new Function(...Object.keys(env),layout.slice(a,b)+'\nreturn checkedReviewedSingletonSave;')(...Object.values(env));
  const result=await actual(intent,null,controller.signal,{});assert.ok(result);
  return {result,accepted,controller,revoke:()=>generation=false,restore:()=>generation=true,reset:()=>{hostCalls=intentCalls=0;},counts:()=>[hostCalls,intentCalls]};
 };
 let x=await create();x.reset();assert.equal(x.result.displayPages[0].rows.every(r=>r.current()),true);assert.deepEqual(x.counts(),[4,4],'old physical slot loop');
 x.reset();assert.equal(x.result.singletonDisplayCurrent(),true);assert.deepEqual(x.counts(),[1,1],'one complete checked host gate');
 x.reset();x.accepted[1]=false;assert.equal(x.result.singletonDisplayCurrent(),false);assert.deepEqual(x.counts(),[1,1]);x.accepted[1]=true;assert.equal(x.result.singletonDisplayCurrent(),false,'observed stale host never revives');
 x=await create();x.revoke();assert.equal(x.result.singletonDisplayCurrent(),false);x.restore();assert.equal(x.result.singletonDisplayCurrent(),false);
 x=await create();x.controller.abort();assert.equal(x.result.singletonDisplayCurrent(),false);
 for(const change of [
  r=>r.displayPages[0].rows[1].current=()=>true,
  r=>r.displayPages[0].rows[1].scope[0]+=.25,
  r=>r.displayPages[0].rows.reverse(),
  r=>r.displayPages[0].reviewedSingleton={},
  r=>r.displayPages[0]={...r.displayPages[0]},
  r=>r.displayPages=r.displayPages.slice(),
  r=>r.displayPages[0].rows[1].unit={tr:null}
 ]){x=await create();x.reset();change(x.result);assert.equal(x.result.singletonDisplayCurrent(),false);assert.deepEqual(x.counts(),[0,0]);}
 x=await create();assert.throws(()=>Object.defineProperty(x.result,'singletonDisplayCurrent',{value:()=>true}));assert.equal(x.result.singletonDisplayCurrent(),true);
});

// Source-level execution of the actual layout boundary, browser dataset
// projection, packaged UI refusal return, and hosted runner receipt. No
// product acceptance or source pixels are simulated by this test.
test('actual composition-held diagnostic survives original attempt, fallback, Save and Preview transport only',async()=>{
 const {readFile}=await import('node:fs/promises'),{createReviewedSingletonCompositionTrace,reviewedSingletonCompositionDiagnostic,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const {reviewedSingletonWorkerDiagnosticStage}=await import('../src/pdf-native-worker-boundary.mjs');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8'),ui=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 const trace=createReviewedSingletonCompositionTrace(),first=trace.begin();first.plan('generic-plan-ready');first.stage('generic-stamp-page');first.stage('generic-stamp-source-raster');const tile={page:1,ordinal:14,tile:0,sourceSHA:'1'.repeat(64),targetSHA:'2'.repeat(64),reason:'font-role'};first.stage('generic-stamp-tile-proof-held',tile);first.stage('generic-stamp-owner-finish-held');first.stage('generic-materialize');trace.seal();first.stage('composition-output');first.plan('generic-source-held');assert.equal(trace.begin(),null);assert.equal(trace.read('save-reopen-proved'),null);
 const expected={plan:'generic-plan-ready',stage:'generic-stamp-tile-proof-held',tile};assert.deepEqual(trace.read('composition-held'),expected);
 const rejectLine=layout.split('\n').find(l=>l.includes('if(genericPageToken&&!found)')&&l.includes('generic-stamp-fit-held'));assert.ok(rejectLine);
 const fitTrace=createReviewedSingletonCompositionTrace(),fit=fitTrace.begin(),rejected=Object.freeze({});let refusals=0;
 const fitCheck=new Function('genericPageToken','found','rejectGenericOwner','fitAfterFallback','let measuredFallback=false;const fit=()=>{if(!measuredFallback)throw Error("expected measured fallback");found=fitAfterFallback();};'+rejectLine+'return true;');
 assert.equal(fitCheck({},true,()=>{refusals++;},()=>{throw Error('already fitted row should not retry');}),true);
 assert.equal(fitCheck({},false,stage=>{refusals++;fit.stage(stage);return rejected;},()=>false),rejected);
 assert.equal(fitCheck({},false,()=>{throw Error('measured valid fit rejected');},()=>true),true);fit.stage('generic-stamp-owner-finish-held');fitTrace.seal();assert.equal(refusals,1);assert.deepEqual(fitTrace.read('composition-held'),{plan:null,stage:'generic-stamp-fit-held'});
 const stampStart=layout.indexOf('          if(genericCollector){\n            if(!genericPageToken'),stampEnd=layout.indexOf('          const png=await',stampStart);assert.ok(stampStart>=0&&stampEnd>stampStart);
 const stampCheck=new Function('genericCollector','genericPageToken','savedOwner','reviewedTile','clipRect','noteGeneric','stampedRegions','saveBounds','actual',layout.slice(stampStart,stampEnd));
 for(const [tile,ok,want,stageCalls] of [[null,false,'generic-stamp-legacy-paint-held',0],[{},false,'generic-stamp-collector-stage-held',1],[{},true,null,1]]){
  let stages=0,holds=0;const observed=[],scopes=[],collector={stage(){stages++;return ok;},holdUnsupported(){holds++;}};
  assert.equal(stampCheck(collector,{},{},tile,null,s=>observed.push(s),scopes,r=>r,[1,2,3,4]),ok);
  assert.equal(stages,stageCalls);assert.equal(holds,ok?0:1);assert.deepEqual(observed,want?[want]:[]);assert.equal(scopes.length,ok?1:0);
 }
 // Preserve the actual held owner's unchanged rollback bookkeeping and
 // prove exact raster null refusal before any later tile or style attempt.
 const heldLine=layout.split('\n').find(l=>l.includes("if(state==='held')")&&l.includes("generic-stamp-owner-finish-held"));assert.ok(heldLine);
 for(const [state,genericCollector,want] of [['held',{},true],['held',null,false],['committed',{},false]]){
  const trace=createReviewedSingletonCompositionTrace(),attempt=trace.begin(),layoutRows=[],overflow=[];
  const finish=new Function('state','genericCollector','noteGeneric','s','t','layout','overflow',heldLine);
  finish(state,genericCollector,x=>attempt.stage(x),{p:1},{orig:'invented',tr:'譯文'},layoutRows,overflow);
  attempt.stage('generic-stamp-tile-shape-held');trace.seal();
  assert.equal(layoutRows.length,state==='held'?1:0);assert.deepEqual(layoutRows,overflow);
  assert.equal(trace.read('composition-held').stage,want?'generic-stamp-owner-finish-held':'generic-stamp-tile-shape-held');
 }
 const rasterLine=layout.split('\n').find(l=>l.includes('if(genericPageToken){')&&l.includes("generic-stamp-source-raster-held"));assert.ok(rasterLine);
 for(const [result,want] of [[null,true],[{},false]]){
  const trace=createReviewedSingletonCompositionTrace(),attempt=trace.begin(),clean={width:8,height:9};let captures=0;
  const raster=new Function('genericPageToken','noteGeneric','captureReviewedGenericNativeSourceRaster','genericOriginalToken','s','originalPage','proof','cleanTask','pdfjs','savedCurrent','clean','let genericRaster;'+rasterLine+'return genericRaster;');
  assert.equal(raster({},x=>attempt.stage(x),()=>{captures++;return result;},{},{p:1},{},{renderTask:{}},{},{OPS:{}},()=>true,clean),result);
  assert.equal(captures,1);assert.equal(clean.width,want?0:8);assert.equal(clean.height,want?0:9);
  attempt.stage('generic-stamp-tile-shape-held');trace.seal();
  assert.equal(trace.read('composition-held').stage,want?'generic-stamp-source-raster-held':'generic-stamp-tile-shape-held');
 }
 const layoutLine=layout.split('\n').find(l=>l.includes("if(singletonTrace)layout.push({kind:'native-reviewed-singleton-boundary'"));assert.ok(layoutLine);
 const singletonTrace={page:1,stage:'host-proved',workerStage:'worker-receipt-verified',workerPage:1},output=[];
 new Function('singletonTrace','layout','singletonPage','directRequested','singletonCompositionTrace','reviewedSingletonReopenDiagnosticStage','reviewedSingletonReopenBoundDiagnostic','reviewedSingletonWorkerDiagnosticStage','sections',layoutLine)(singletonTrace,output,null,false,trace,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonWorkerDiagnosticStage,[{p:1}]);
 assert.equal(output[0].stage,'composition-held');assert.deepEqual(output[0].composition,expected);
 const stage={dataset:{}},appLine=app.split('\n').find(l=>l.includes('stage.dataset.reviewedSingletonStage=JSON.stringify'));assert.ok(appLine);
 new Function('stage','singletonDiagnostic','reviewedSingletonCompositionDiagnostic','reviewedSingletonWorkerDiagnosticStage','p',appLine)(stage,output[0],reviewedSingletonCompositionDiagnostic,reviewedSingletonWorkerDiagnosticStage,1);
 const visual=JSON.parse(stage.dataset.reviewedSingletonStage);assert.deepEqual(visual.composition,expected);
 const receiptLine=ui.split('\n').find(l=>l.includes('const logReceipt='));assert.ok(receiptLine);
 const logs=[],logReceipt=new Function('mode','console',receiptLine+'return logReceipt;')('synthetic',{log:s=>logs.push(JSON.parse(s))});
 const saveLine=ui.split('\n').find(l=>l.includes("if(saveStage?.stage!=='save-reopen-proved'")),previewLine=ui.split('\n').find(l=>l.includes("if(visual?.stage!=='preview-proved'"));assert.ok(saveLine&&previewLine);
 const runSave=new Function('saveStage','wire','rows','save','sourceReadingPresent','reviewedSingletonCompositionDiagnostic','reviewedSingletonReopenDiagnosticStage','reviewedSingletonReopenBoundDiagnostic','reviewedSingletonWorkerDiagnosticStage','pages','workerPhases','logReceipt','return (async()=>{'+saveLine+'})();');
 const actual=await runSave(output[0],{nativeSingleton:{rows:[{}]},pageNumber:1},[],[],false,reviewedSingletonCompositionDiagnostic,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonWorkerDiagnosticStage,1,{},logReceipt);assert.equal(actual.saveVerified,false);assert.deepEqual(actual.composition,expected);
 const preview=new Function('visual','wire','preview','save','reviewedSingletonCompositionDiagnostic','reviewedSingletonWorkerDiagnosticStage','workerPhases','logReceipt',previewLine)(visual,{pageNumber:1,nativeSingleton:{rows:[{}]}},[],null,reviewedSingletonCompositionDiagnostic,reviewedSingletonWorkerDiagnosticStage,{},logReceipt);assert.equal(preview.previewVerified,false);assert.deepEqual(preview.composition,expected);
 assert.deepEqual(logs.map(r=>r.phase),['save','preview']);assert.ok(logs.every(r=>r.verifiedTransferBytes===0));
 const runnerLine=runner.split('\n').find(l=>l.includes('if(!actual.saveVerified||!actual.previewVerified)'));assert.ok(runnerLine);
 const counts={uiWorkerFailures:[],uiReopenFailures:[],uiCompositionFailures:[],held:{}};new Function('actual','counts','key','pages','reviewedSingletonCompositionDiagnostic','reviewedSingletonReopenDiagnosticStage','reviewedSingletonReopenBoundDiagnostic','reviewedSingletonWorkerDiagnosticStage',runnerLine)(actual,counts,'Single',1,reviewedSingletonCompositionDiagnostic,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonWorkerDiagnosticStage);
 assert.deepEqual(counts.uiCompositionFailures,[{kind:'single',...expected}]);assert.equal(counts.held['ui-single-composition-held-worker-receipt-verified'],1);
 const fallbackCounts={uiWorkerFailures:[],uiReopenFailures:[],uiCompositionFailures:[],held:{}};
 new Function('actual','counts','key','pages','reviewedSingletonCompositionDiagnostic','reviewedSingletonReopenDiagnosticStage','reviewedSingletonReopenBoundDiagnostic','reviewedSingletonWorkerDiagnosticStage',runnerLine)({saveVerified:false,stage:'save-pointer-complete-native-export-fallback-entered-timeout',fallbackComposition:expected},fallbackCounts,'Joint',1,reviewedSingletonCompositionDiagnostic,reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonWorkerDiagnosticStage);
 assert.deepEqual(fallbackCounts.uiCompositionFailures,[{kind:'joint',boundary:'save-fallback',...expected}]);assert.equal(fallbackCounts.held['ui-joint-save-pointer-complete-native-export-fallback-entered-timeout'],1);
 for(const detail of [{plan:'raw text',stage:'generic-materialize'},{plan:'generic-plan-ready',stage:'raw text'},{...expected,raw:'private'},null,[]])assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',detail),null);
 for(const bad of [{...tile,reason:'raw text'},{...tile,sourceSHA:'private'},{...tile,ordinal:-1},{...tile,tile:24},{...tile,page:0},{...tile,raw:'private'},{...tile,get reason(){throw Error('accessor')}}])assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,tile:bad}),null);assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,stage:'generic-stamp-group-held'}),null);assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',{plan:expected.plan,stage:expected.stage}),{plan:expected.plan,stage:expected.stage});
 assert.equal(reviewedSingletonCompositionDiagnostic('preview-proved',expected),null);
 assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{get plan(){throw Error('accessor')},stage:expected.stage}),null);
});

// Execute the actual candidate-plan gate with changing currentness. The
// diagnostic must observe the identical single synchronous decision, never
// consume a second guard result or retain currentness through later awaits.
test('generic composition plan diagnostic uses the original single live decision',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const a=source.indexOf('      let genericMode=null;'),b=source.indexOf("        noteGeneric('generic-plan-entered');",a);assert.ok(a>=0&&b>a);
 const gate=new Function('genericWorker','genericCurrent','composition','explicitSave','directRequested','scopedPreview','reflowTarget','review',source.slice(a,b)+'return true;}return false;');
 for(const first of [false,true]){let calls=0;const notes=[],guard=()=>++calls===1?first:!first;
  assert.equal(gate({},guard,{plan:s=>notes.push(s)},true,false,false,null,{genericSource:true}),first);assert.equal(calls,1);assert.deepEqual(notes,first?[]:['generic-current-held']);}
 let calls=0;const notes=[];assert.equal(gate(null,()=>{calls++;throw Error('absent worker guard');},{plan:s=>notes.push(s)},true,false,false,null,{genericSource:true}),false);assert.equal(calls,0);assert.deepEqual(notes,['generic-worker-join-held']);
});

test('older browser without resizable ArrayBuffer descriptor imports source module, but new group source stays held',async()=>{
 const {spawnSync}=await import('node:child_process'),entry=new URL('../src/native-reviewed-singleton-worker-source.mjs',import.meta.url).href;
 const run=spawnSync(process.execPath,['--input-type=module','--eval',`
 import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
 assert.equal(delete ArrayBuffer.prototype.resizable,true);assert.equal(Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable'),undefined);
 const m=await import(${JSON.stringify(entry)});
 assert.equal(typeof m.prepareReviewedSingletonWorkerSource,'function');assert.equal(await m.prepareReviewedSingletonWorkerSource({}),null);
 const source=new Uint8Array(20),edition=createHash('sha256').update(source).digest('hex'),h='a'.repeat(64),wire={kind:'reviewed-complete-group-source:v1',edition,page:1,revision:1,members:[0,1],view:[0,0,100,100],scopes:[[1,1,20,10],[1,12,20,22]],sourceSHA:h,targetSHA:h,sourcePlanSHA:h,styleTranscriptSHA:h};let opened=0;
 assert.equal(await m.prepareReviewedCompleteGroupWorkerSource({source,wire,OPS:{},current:()=>true,open:()=>{opened++;throw Error('must hold before source open');}}),null);assert.equal(opened,0);
 `],{encoding:'utf8',timeout:30000});
 assert.equal(run.status,0,run.stderr);
});

test('passive singleton receipt transport exact single phase, typed chunk hash and duplicate payload release',async()=>{
 const {installSingletonReceiptObserver,readSingletonReceiptPart,readSingletonSaveReceipt}=await import('./native-reviewed-singleton-receipt-transfer.mjs'),{createHash}=await import('node:crypto'),{runInNewContext}=await import('node:vm');
 const H=b=>createHash('sha256').update(b).digest('hex'),edition='a'.repeat(64),sandbox={Uint8Array,btoa,atob,structuredClone,crypto:globalThis.crypto,MessageChannel:class{constructor(){this.port1={addEventListener:(_kind,fn)=>this.emit=fn};}}};
 runInNewContext('('+installSingletonReceiptObserver.toString()+')('+JSON.stringify(edition)+');',sandbox);
 const channel=new sandbox.MessageChannel(),bytes=new Uint8Array(1024*1024+17).fill(37),clean=new Uint8Array(73).fill(91),binding={sourceSha:edition,finalSha:H(bytes),cleanSha:H(clean),scopes:[[1,2,3,4]]},emit=(over={})=>channel.emit({data:{kind:'singleton-scoped-reviewed',sourceSha:edition,binding,bytes,clean,...over}});
 sandbox.__singletonObservePhase('save');emit({sourceSha:'b'.repeat(64)});emit();bytes[0]=9;clean[0]=3;sandbox.__singletonObservePhase('');
 const a=sandbox.__singletonObserved('save');assert.equal(a.count,1);assert.equal(a.observedBytes,1024*1024+90);assert.equal(a.retainedBytes,a.observedBytes);assert.equal(a.peakRetainedBytes,a.retainedBytes);assert.equal(Object.hasOwn(a,'bytes'),false);
 const view={evaluate:async(_fn,arg)=>sandbox.__singletonObservedChunk(arg)},f=await readSingletonReceiptPart(view,'save','bytes',a.bytesLength,a.binding.finalSha,{retain:true}),c=await readSingletonReceiptPart(view,'save','clean',a.cleanLength,a.binding.cleanSha,{retain:true});
 assert.ok(f&&c);assert.equal(f.bytes[0],37);assert.equal(c.bytes[0],91);assert.equal(f.chunks,2);assert.equal(f.largestChunk,1024*1024);assert.equal(f.transferredBytes,a.bytesLength);
 assert.equal(await readSingletonReceiptPart(view,'save','bytes',a.bytesLength,'0'.repeat(64)),null);
 const foreign={evaluate:async(_fn,arg)=>sandbox.__singletonObservedChunk({...arg,phase:'preview'})};assert.equal(await readSingletonReceiptPart(foreign,'save','bytes',a.bytesLength,a.binding.finalSha),null);
 let releases=0;const releaseHeld={evaluate:async(_fn,arg)=>arg===undefined?(releases++,false):sandbox.__singletonObservedChunk(arg)};
 assert.equal((await readSingletonSaveReceipt(releaseHeld,{...a,binding:{...a.binding,sourceSha:'b'.repeat(64)}},edition)).saveVerified,false);assert.equal(releases,0);
 assert.equal((await readSingletonSaveReceipt(releaseHeld,{...a,binding:{...a.binding,finalSha:'0'.repeat(64)}},edition)).saveVerified,false);assert.equal(releases,0);
 assert.equal((await readSingletonSaveReceipt(releaseHeld,{...a,binding:{...a.binding,cleanSha:'0'.repeat(64)}},edition)).saveVerified,false);assert.equal(releases,0);
 assert.equal((await readSingletonSaveReceipt(releaseHeld,{...a,count:0},edition)).saveVerified,false);assert.equal(releases,0);
 assert.equal((await readSingletonSaveReceipt(releaseHeld,a,edition)).saveVerified,false);assert.equal(releases,1);
 const caller=await (await import('node:fs/promises')).readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');assert.match(caller,/if\(!receipt\.saveVerified\)return \{stage:'same-carrier-held',saveVerified:false,previewVerified:false,workerPhases\}/u);
 const released={evaluate:async(_fn,arg)=>arg===undefined?sandbox.__singletonRelease('save'):sandbox.__singletonObservedChunk(arg)},accepted=await readSingletonSaveReceipt(released,a,edition);
 assert.equal(accepted.saveVerified,true);assert.equal(H(accepted.saveBytes.bytes),a.binding.finalSha);assert.equal(H(accepted.saveClean.bytes),a.binding.cleanSha);
 assert.equal(sandbox.__singletonObserved('save').retainedBytes,0);assert.equal(sandbox.__singletonObservedChunk({phase:'save',part:'bytes',offset:0,length:1}),null);
 // Fresh Preview record in a separate controlled realm. Browser-local visual
 // consumes exact captured bytes only after independent Node stream hash.
 const second={Uint8Array,btoa,atob,structuredClone,crypto:globalThis.crypto,MessageChannel:class{constructor(){this.port1={addEventListener:(_kind,fn)=>this.emit=fn};}}};
 runInNewContext('('+installSingletonReceiptObserver.toString()+')('+JSON.stringify(edition)+');',second);
 const currentBinding={...binding,finalSha:H(bytes),cleanSha:H(clean)},ch=new second.MessageChannel();
 second.__singletonObservePhase('preview');ch.emit({data:{kind:'singleton-scoped-reviewed',sourceSha:edition,binding:currentBinding,bytes,clean}});second.__singletonObservePhase('');
 const meta=second.__singletonObserved('preview');meta.binding.scopes[0][0]=999;assert.equal(second.__singletonObserved('preview').binding.scopes[0][0],1);
 const p=await readSingletonReceiptPart({evaluate:async(_f,arg)=>second.__singletonObservedChunk(arg)},'preview','bytes',meta.bytesLength,currentBinding.finalSha);assert.ok(p);assert.equal(p.bytes,null);
 let visualCalls=0;second.__reviewedSingletonVisibleCheck=async x=>{visualCalls++;return H(x.candidate)===currentBinding.finalSha&&x.original[0]===1&&x.page===2;};
 const visible={original:'AQID',page:2,scopes:currentBinding.scopes,expectedSHA:currentBinding.finalSha};assert.equal(await second.__singletonVisiblePreview(visible),true);assert.equal(visualCalls,1);
 second.__reviewedSingletonVisibleCheck=async x=>{x.candidate[0]^=1;return true;};assert.equal(await second.__singletonVisiblePreview(visible),false);
 sandbox.__singletonObservePhase('preview');emit();emit();emit();sandbox.__singletonObservePhase('');const b=sandbox.__singletonObserved('preview');
 assert.equal(b.count,3);assert.equal(b.observedBytes,3*a.observedBytes);assert.equal(b.retainedBytes,0);assert.equal(b.peakRetainedBytes,a.observedBytes);assert.equal(sandbox.__singletonObservedChunk({phase:'preview',part:'bytes',offset:0,length:1}),null);
});

test('preview-only short lane uses actual independent visible proof before any Save and keeps full Save regression',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 const start=code.indexOf('    const provePreview=async(save=null)=>{'),end=code.indexOf("    stage='save';await view.evaluate(",start),short=code.slice(start,end);
 assert.ok(start>=0&&end>start);assert.match(short,/if\(previewOnly===true\)/u);assert.match(short,/saveVerified:false,scope:'selected-page-visible-only',wholeDocumentSemanticAcceptance:false/u);
 assert.doesNotMatch(short,/waitForEvent\('download'|layout-report|#save\)\.click/u);
 assert.match(code,/const previewResult=await provePreview\(save\)/u);assert.match(code,/readSingletonSaveReceipt\(view,save,sourceSha\)/u);
 // Execute the exact exposed helper+short route with controlled browser UI
 // seams; no real browser, PDF or physical acceptance claimed.
 const source=new Uint8Array([1,2,3]),sourceSha='a'.repeat(64),binding={sourceSha,finalSha:'b'.repeat(64),cleanSha:'c'.repeat(64),scopes:[[1,2,3,4]]},wire={pageNumber:2,nativeSingleton:{rows:[{}]}};
 let current,opened=0,trace=0,visible=0,release=0,streams=[],stage='translation';
 const select={inputValue:async()=> '1',selectOption:async p=>{assert.equal(p,'2');}};
 const view={locator:id=>id==='#pdf-compare'?{isVisible:async()=>false}:id==='#pdf-compare-open'?{click:async()=>{opened++;}}:id==='#pdf-compare-page'?select:id==='#pdf-compare-stage'?{evaluate:async()=>({stage:'preview-proved',placed:1})}:{},waitForFunction:async()=>true,evaluate:async(fn,arg)=>{const text=fn.toString();if(text.includes('__singletonObserved'))return {count:1,binding,bytesLength:3,cleanLength:2};if(text.includes('__singletonVisiblePreview')){assert.equal(arg.expectedSHA,binding.finalSha);visible++;return current;}if(text.includes('__singletonRelease')){release++;return true;}return true;}};
 const preview=new Function('view','wire','source','sourceSha','workerPhases','captureTrace','logReceipt','readSingletonReceiptPart','reviewedSingletonCompositionDiagnostic','reviewedSingletonWorkerDiagnosticStage','openAdvanced','outward','previewOnly','mobilePreview','stage', 'return (async()=>{'+short+'})()');
 const run=async flag=>{current=flag;streams=[];return preview(view,wire,source,sourceSha,{},async phase=>{assert.equal(phase,'preview');trace++;},()=>{},async(_v,phase,part,length,sha)=>{assert.equal(phase,'preview');assert.equal(sha,part==='bytes'?binding.finalSha:binding.cleanSha);streams.push(part);return {sha,transferredBytes:length};},()=>null,()=>null,()=>{throw Error('unexpected close');},0,true,true,stage);};
 const ok=await run(true);assert.equal(ok.previewVerified,true);assert.equal(ok.saveVerified,false);assert.equal(ok.scope,'selected-page-visible-only');assert.equal(ok.wholeDocumentSemanticAcceptance,false);assert.equal(ok.viewportMode,'mobile-chromium-emulation');assert.deepEqual(streams,['bytes','clean']);assert.equal(opened,1);assert.equal(trace,1);assert.equal(visible,1);assert.equal(release,1);
 const held=await run(false);assert.equal(held.previewVerified,false);assert.equal(held.saveVerified,false);assert.equal(held.stage,'visible-independent-held');assert.equal(release,1);
});

test('actual genuine tile mismatch counters retain exact native composition identity without granting paint authority',async()=>{
 const {reviewedGenericTilePixelDiagnostic}=await import('../src/native-generic-target-tile.mjs');
 const {createReviewedSingletonCompositionTrace,reviewedSingletonCompositionDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const clean=new Uint8ClampedArray(16).fill(255),target=clean.slice(),actual=clean.slice(),backing=clean.slice();
 target[0]=0;actual[0]=30;actual[4]=90;backing[4]=90;
 const pixelDiagnostic=reviewedGenericTilePixelDiagnostic({backing,clean,target,actual,width:2,height:2});
 assert.deepEqual(pixelDiagnostic,{backingPixels:1,targetPixels:2,alphaPixels:0,outsideExpectedInk:1,maxChannelDelta:165,first:'backing'});
 const tile={page:1,ordinal:13,tile:0,sourceSHA:'1'.repeat(64),targetSHA:'2'.repeat(64),reason:'target-pixels',pixelDiagnostic};
 const expected={plan:'generic-plan-ready',stage:'generic-stamp-tile-proof-held',tile};
 const trace=createReviewedSingletonCompositionTrace(),active=trace.begin();active.plan(expected.plan);active.stage(expected.stage,tile);active.stage('generic-stamp-owner-finish-held');trace.seal();
 assert.deepEqual(trace.read('composition-held'),expected);
 assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',JSON.parse(JSON.stringify(expected))),expected);
 assert.equal(reviewedSingletonCompositionDiagnostic('preview-proved',expected),null);
 // Real typed pixel planes above the former arbitrary count still report
 // only aggregate diagnostics. No raw pixels or physical approval.
 const width=257,height=256,largeClean=new Uint8ClampedArray(width*height*4).fill(255),largeTarget=largeClean.slice();
 for(let i=0;i<largeTarget.length;i+=4)largeTarget[i]=0;
 const large=reviewedGenericTilePixelDiagnostic({backing:largeClean.slice(),clean:largeClean,target:largeTarget,actual:largeClean.slice(),width,height});
 assert.equal(large.targetPixels,width*height);assert.ok(large.targetPixels>65536);assert.equal(large.outsideExpectedInk,0);
 const largePayload={...expected,tile:{...tile,pixelDiagnostic:large}};assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',largePayload),largePayload);assert.equal(reviewedSingletonCompositionDiagnostic('preview-proved',largePayload),null);

 for(const bad of [{...pixelDiagnostic,raw:'private'},{...pixelDiagnostic,first:'target-glyph-or-state'},{...pixelDiagnostic,targetPixels:Number.MAX_SAFE_INTEGER+1},{...pixelDiagnostic,alphaPixels:3},{...pixelDiagnostic,outsideExpectedInk:3},{...pixelDiagnostic,backingPixels:-1},{...pixelDiagnostic,maxChannelDelta:256},{...pixelDiagnostic,get first(){throw Error('accessor')}}])
  assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,tile:{...tile,pixelDiagnostic:bad}}),null);
 assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,tile:{...tile,reason:'font-role'}}),null);
 const legacy={...tile};delete legacy.pixelDiagnostic;assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,tile:legacy}),{...expected,tile:legacy});
 // First state category is retained only for exact backing plus a real glyph
 // pixel mismatch, with closed enum and no arbitrary details/accessors.
 const state={...pixelDiagnostic,backingPixels:0,first:'target-glyph-or-state',drawState:'metrics'},stateTile={...tile,pixelDiagnostic:state};
 for(const drawState of ['unobserved','draw-origin','font-selection','font-loading','text-layout','metrics','ink-style','compositing','transform','captured-state-equal']){
  const value={...state,drawState},payload={...expected,tile:{...stateTile,pixelDiagnostic:value}};
  assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',JSON.parse(JSON.stringify(payload))),payload);
 }
 for(const bad of [{...state,drawState:'raw font value'}, {...state,drawState:{width:25}}, {...pixelDiagnostic,drawState:'metrics'}, {...state,get drawState(){throw Error('accessor')}}])assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...expected,tile:{...stateTile,pixelDiagnostic:bad}}),null);

});

test('actual generic group first refusal reports a closed reason without granting physical authority',async()=>{
 const {createReviewedSingletonCompositionTrace,reviewedSingletonCompositionDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const layout=await (await import('node:fs/promises')).readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('if(genericPageToken&&t.boxes.length>1){',layout.indexOf('let genericTargetGroup=null')),
 end=layout.indexOf('const nativeTiles=',start),snippet=layout.slice(start,end);
 assert.ok(start>=0&&end>start);
 const run=new Function('readReviewedGenericNativeVectorScopes','genericPageToken','compact','expanded','emphasis','draw','t','bindReviewedGenericNativeTargetGroup','doc','sourceOwnerDocument','s','rowId','savedCurrent','styleCurrent','rejectGenericOwner', 'let genericTargetGroup;'+snippet+'return genericTargetGroup;');
 for(const [vector,compact,expanded,emphasis,actual,expected,bind,reason] of [[null,false,false,false,2,2,null,'vector-source'],[{},true,false,false,2,2,null,'compact-target'],[{},false,true,false,2,2,null,'expanded-target'],[{},false,false,true,2,2,null,'emphasis-owner'],[{},false,false,false,1,2,null,'draw-owner-count'],[{},false,false,false,2,2,null,'binding-unproved']]){
  const trace=createReviewedSingletonCompositionTrace(),active=trace.begin();active.plan('generic-plan-ready');
  const result=run(()=>vector,{},compact,expanded,emphasis,Array(actual),{boxes:Array(expected)},()=>bind,{}, {},{p:1},0,()=>true,()=>true,(stage,reason)=>{active.stage(stage,reason);return false;});
  assert.equal(result,false);active.stage('generic-stamp-owner-finish-held');trace.seal();
  const receipt={plan:'generic-plan-ready',stage:'generic-stamp-group-held',groupReason:reason};assert.deepEqual(trace.read('composition-held'),receipt);
  assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',receipt),receipt);
  assert.equal(reviewedSingletonCompositionDiagnostic('preview-proved',receipt),null);
  assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{...receipt,groupReason:'raw private value'}),null);
 }
 const token={};assert.equal(run(()=>({}),{},false,false,false,Array(2),{boxes:Array(2)},()=>token,{}, {},{p:1},0,()=>true,()=>true,()=>{throw Error('valid group unexpectedly rejected');}),token);
});

test('mounted exact main-body or singleton reading is independently diagnosed without Save authority',async()=>{
 const {singletonMountedReadingRoute}=await import('./native-reviewed-singleton-packaged-split.mjs');
 const rows=[{ordinal:2,sourceSHA:H('known original'),targetSHA:H('已知譯文')}];
 const projected=['first','second','已知譯文'],groups=[{members:[{page:1,ordinal:3}],sourceSHA:rows[0].sourceSHA,targetSHA:rows[0].targetSHA}];
 const part={hidden:false,dataset:{nativeBodyGroups:JSON.stringify(groups),nativeBodyProjectedResults:JSON.stringify(projected)},textContent:projected.join('\n')};
 const section={querySelectorAll:selector=>selector==='[data-native-body-groups]'?[part]:[]};
 assert.equal(await singletonMountedReadingRoute(section,rows),'exact-main-body');
 part.textContent='different';assert.equal(await singletonMountedReadingRoute(section,rows),'main-body-not-exact');
 part.textContent=projected.join('\n');groups[0].sourceSHA='0'.repeat(64);part.dataset.nativeBodyGroups=JSON.stringify(groups);assert.equal(await singletonMountedReadingRoute(section,rows),'main-body-not-exact');
 const aside={hidden:false,querySelector:s=>({textContent:s.includes('source')?'known original':'已知譯文'})};
 assert.equal(await singletonMountedReadingRoute({querySelectorAll:()=>[aside]},rows),'exact-singleton-aside');
 aside.hidden=true;assert.equal(await singletonMountedReadingRoute({querySelectorAll:()=>[aside]},rows),'source-reading-absent');
});

test('actual generic target group predicate reports first closed binding refusal, without overriding the existing gate',async()=>{
 const {readFile}=await import('node:fs/promises'),{reviewedGenericGroupBindingRefusalReasons}=await import('../src/native-generic-target-tile.mjs'),{reviewedSingletonCompositionDiagnostic}=await import('../src/native-reviewed-singleton-carrier.mjs');
 const source=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8'),lo=source.indexOf('export function bindReviewedGenericNativeTargetGroup'),hi=source.indexOf('export function reviewedGenericNativeTargetGroupCurrent',lo);assert.ok(lo>=0&&hi>lo);
 const {pdfHardLineAtomGroups}=await import('../src/layout-report.mjs');
 const compile=new Function('nativeItemOwnershipForDocument','reviewedGenericNativeTileBounds','pdfWrapAtoms','pdfHardLineAtomGroups','renderUnitRevision','nativeSourceGraph','same','groups',source.slice(lo,hi).replace('export function','function')+'return bindReviewedGenericNativeTargetGroup;');
 const box=(text,i)=>({text,x:i,y:0,w:20,h:10}),boxes=[box('a',0),box('b',1)],u={orig:'a b',text:'a b',tr:'甲乙',boxes},section={units:[u]},doc={sections:[section],fileDigest:'bound'},draw=boxes.map((box,i)=>({box,size:8,s:['甲','乙'][i]})),owned={rows:[{role:'native-extraction-source-items-only',lineItemSHAs:['one','two']}]};
 const run=({page=1,current=()=>true,source=owned,ds=draw,target='甲乙',atoms=s=>Array.from(s),layout=b=>[b.x,b.y,b.w,b.h],changeSource=null}={})=>{u.tr=target;if(changeSource)u.text=changeSource;const observed=[],f=compile(()=>source,layout,atoms,pdfHardLineAtomGroups,()=>0,()=>({stable:true}),(a,b)=>JSON.stringify(a)===JSON.stringify(b),new WeakMap());let v;try{v=f({doc,page,ordinal:0,draw:ds,current,onRefusal:r=>observed.push(r)});}finally{u.text=u.orig;u.tr='甲乙';}return {v,observed};};
 for(const [opts,reason] of [[{page:0},'binding-address'],[{current:()=>false},'binding-current'],[{ds:[]},'binding-box-count'],[{target:' 甲'},'binding-target'],[{changeSource:'foreign'},'binding-source'],[{source:null},'binding-ownership'],[{ds:[{...draw[0],box:{}},draw[1]]},'binding-draw'],[{layout:()=>null},'binding-geometry'],[{atoms:()=>[]},'binding-atoms'],[{ds:[{...draw[0],s:''},draw[1]]},'binding-wrap-empty'],[{ds:[{...draw[0],s:'誤'},draw[1]]},'binding-wrap-content'],[{ds:[draw[0],{...draw[1],s:''}]},'binding-wrap-tail']]){
  const q=run(opts);assert.equal(q.v,null);assert.deepEqual(q.observed,[reason]);assert.ok(reviewedGenericGroupBindingRefusalReasons.includes(reason));const receipt={plan:'generic-plan-ready',stage:'generic-stamp-group-held',groupReason:reason};assert.deepEqual(reviewedSingletonCompositionDiagnostic('composition-held',receipt),receipt);assert.equal(reviewedSingletonCompositionDiagnostic('preview-proved',receipt),null);
 }
 const ok=run();assert.ok(ok.v);assert.deepEqual(ok.observed,[]);assert.equal(reviewedSingletonCompositionDiagnostic('composition-held',{plan:'generic-plan-ready',stage:'generic-stamp-group-held',groupReason:'private raw'}),null);
});

test('singleton transport preserves complete current owned physical counts and many selected scopes without old nominal floors',()=>{
 const x=fixture(),p=x.input.scopedPage;p.pageNumber=25;p.view=[0,0,200,100];
 p.nativeSingleton.rows=Array.from({length:26},(_,i)=>({ordinal:i+1000,sourceSHA:H('source'+i),targetSHA:H('target'+i),styleSHA:H('style'+i),rawSHA:H('raw'+i),scopes:[[i*5,0,i*5+4,4]]}));
 const request=boundedScopedSaveWorkerRequest(x.input,version);assert.ok(request);
 const r=x.reply,b=r.binding;r.pageNumber=b.pageNumber=25;b.scopes=p.nativeSingleton.rows.flatMap(q=>q.scopes);b.used=b.scopes.map(()=>true);b.ordinals=p.nativeSingleton.rows.map(q=>q.ordinal);b.targetSHAs=p.nativeSingleton.rows.map(q=>q.targetSHA);
 b.proofs=b.proofs.map(q=>({...q,removed:b.scopes.map(()=>0),added:b.scopes.map(()=>0),omitted:b.scopes.map(()=>1),written:b.scopes.map(()=>1)}));
 assert.ok(reviewedSingletonWorkerReply(r,request,nonce,version));b.proofs[0].written[0]=0;assert.equal(reviewedSingletonWorkerReply(r,request,nonce,version),null);
});
