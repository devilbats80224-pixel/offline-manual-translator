import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import * as api from '../src/ordinary-terminal-page-capture.mjs';
const digest='a'.repeat(64),recipe='b'.repeat(64),beforeSHA='c'.repeat(64),afterSHA='d'.repeat(64);
function fixture(){
 const plan=Object.freeze({sha:digest,bytes:100,documentPages:4,pages:Object.freeze([1,3,4])}),source={p:1,view:{viewBox:[0,0,612,792],rotation:0,userUnit:1},units:[{orig:'Source',text:'Source'}]},body={lines:['Source'],result:['原文'],unresolved:[false]},image={lines:[],result:[],unresolved:[]},frame={page:1,partial:false,sourceSHA:digest,sourceOnly:true,saveVerified:false,originalPNG:new Uint8Array([1,2]),png:new Uint8Array([3,4]),originalPNGSHA:beforeSHA,pngSHA:afterSHA,canvasWidth:928,canvasHeight:1200,rows:[{rowId:0,memberOrdinals:[0],source:'Source',translation:'原文',boxes:[[1,1,2,2]]}],layout:[],overflow:[],current:()=>true},job={retainedPreviewPlan:plan,file:{size:100},doc:{fileDigest:digest,sections:[source,{},{},{}]},sections:[body],imageSections:[image]},queue={doc:job.doc,generation:{current:()=>true},complete:new Set([1]),attempted:new Set([1,3]),frames:new Map([[1,frame]]),pageEvidence:new Map([[1,{page:1,rendered:true,partial:false,pngSHA:afterSHA,originalPNGSHA:beforeSHA}]]),persistence:new Map([[1,'store-capacity']]),publisher:new Map()},proof={complete:true,evidence:queue.pageEvidence.get(1),current:()=>true};
 return {plan,source,job,queue,body,image,frame,proof,page:1,rawBody:body,recipe,installed:false,queueCurrent:()=>true};
}
test('terminal membership is complete/held/pending based on actual queue, not history success or partial progress; no names or content',()=>{
 const x=fixture();const e=api.ordinaryVisualTerminalSummary(x.job,x.queue);assert.deepEqual(e,{complete:[1],held:[3],pending:[4],persistence:{1:'store-capacity'},publisher:{}});
 x.queue.frames.set(3,{partial:true});assert.deepEqual(api.ordinaryVisualTerminalSummary(x.job,x.queue),e);
 x.queue.attempted.add(4);x.queue.persistence.set(4,'private raw text');x.queue.publisher.set(1,'persisted');assert.deepEqual(api.ordinaryVisualTerminalSummary(x.job,x.queue),{complete:[1],held:[3,4],pending:[],persistence:{1:'store-capacity'},publisher:{1:'persisted'}});
});
test('explicit exact selected public capture is one-shot; local callback receives immutable source-bound copies and no authority; capacity does not block capture',async()=>{
 const x=fixture(),records=[],changes=[],p=api.createCanonicalPublisherCapture({verifyOrigin:(s,b,n)=>s===digest&&b===100&&n===4,eligible:()=>true});
 x.body.privateMetadata='not in capture';assert.equal(p.register(x.plan,async lease=>{assert.ok(lease.current());const v=lease.read();records.push(v);assert.equal(lease.read(),null);v.beforePNG[0]=9;v.body.result[0]='changed local copy';return true;}),true);
 assert.equal(p.schedule({...x,notify:()=>changes.push(x.queue.publisher.get(1))}),true);assert.equal(p.schedule(x),false);await x.queue.publisherWrites;
 assert.equal(records.length,1);assert.equal(x.frame.originalPNG[0],1);assert.equal(x.body.result[0],'原文');assert.equal(x.queue.persistence.get(1),'store-capacity');assert.equal(x.queue.publisher.get(1),'persisted');assert.deepEqual(changes,['pending','persisted']);
 assert.ok(!Object.hasOwn(records[0].body,'privateMetadata'));assert.equal(records[0].edition,digest);assert.equal(records[0].page,1);assert.equal(records[0].recipe,recipe);assert.equal(records[0].sourceOnly,true);assert.equal(records[0].localCapture,true);assert.equal(records[0].automaticStore,false);assert.equal(records[0].paintAuthority,false);assert.equal(records[0].saveAuthority,false);assert.equal(records[0].beforeSHA,beforeSHA);assert.equal(records[0].afterSHA,afterSHA);
});
test('foreign plan/file, no real complete state, stale generation or proof, private reading or unselected page can never expose a capture',async()=>{
 for(const mutate of [x=>x.job.file.size++,x=>x.job.doc.fileDigest='f'.repeat(64),x=>x.queue.complete.clear(),x=>x.proof.complete=false,x=>x.proof.current=()=>false,x=>x.queue.generation.current=()=>false,x=>x.queueCurrent=()=>false,x=>x.frame.partial=true,x=>x.page=2,x=>x.job.sections[0]={...x.rawBody},x=>x.job.imageSections[0]={...x.image},x=>x.eligible=false]){
  const x=fixture();let called=0;const p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>x.eligible!==false});p.register(x.plan,()=>{called++;return true;});mutate(x);assert.equal(p.schedule(x),false);if(x.queue.publisherWrites)await x.queue.publisherWrites;assert.equal(called,0);
 }
 const x=fixture(),p=api.createCanonicalPublisherCapture({verifyOrigin:()=>false,eligible:()=>true});assert.equal(p.register(x.plan,()=>true),false);assert.equal(p.schedule(x),false);
 const y=fixture(),q=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});let payload;let called=0;q.register(y.plan,async lease=>{called++;y.queue.complete.clear();payload=lease.read();return true;});assert.ok(q.schedule(y));await y.queue.publisherWrites;assert.equal(called,1);assert.equal(payload,null);assert.equal(y.queue.publisher.get(1),'held');
});
test('installed archive uses its already-issued proof without local reclassification or fake ordinary approval',async()=>{
 const x=fixture();delete x.frame.sourceSHA;x.frame.archiveReceipt={edition:digest};x.installed=true;x.proof={edition:digest,evidence:{...x.proof.evidence,archiveCurrent:true},current:()=>true};x.queue.pageEvidence.set(1,x.proof.evidence);
 const p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});let copy;p.register(x.plan,lease=>{copy=lease.read();return !!copy;});assert.equal(p.requested(x.plan),true);assert.ok(p.schedule(x));await x.queue.publisherWrites;assert.equal(copy.captureKind,'installed-archive');assert.equal(copy.saveAuthority,false);
});
test('actual application wires explicit plan registration, terminal persistence and archive/final callbacks; partial progress does not capture',async()=>{
 const s=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(s,/dataset\.visualTerminalPages=JSON\.stringify\(ordinaryVisualTerminalSummary/);
 assert.match(s,/requestRetainedPreviewPages[\s\S]{0,1800}publisherPageCapture\.register\(/);
 assert.match(s,/createVisualPageHistory\(\{job:j[\s\S]{0,800}observe:\(page,stage\)=>/);
 assert.match(s,/publishCurrentOrdinaryArchive[\s\S]{0,1200}scheduleCanonicalPageCapture/);
 const a=s.indexOf('onProgress:async frame=>'),b=s.indexOf('},workerObserve:',a);assert.doesNotMatch(s.slice(a,b),/scheduleCanonicalPageCapture/);
 assert.match(s.slice(b),/inspection\?\.complete[\s\S]{0,1000}scheduleCanonicalPageCapture/);
});
test('passive explicitly requested provisional frame checkpoint cannot become an accepted capture',async()=>{
 const x=fixture(),records=[],p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});
 x.queue.complete.clear();x.proof.complete=false;x.frame.overflow=[{source:'Source',state:'held'}];
 p.register(x.plan,()=>assert.fail('held reached complete callback'));
 assert.equal(p.registerCheckpoint(x.plan,lease=>{const r=lease.read();assert.equal(lease.read(),null);records.push(r);r.beforePNG[0]=9;return true}),true);
 assert.equal(p.schedule(x),false);assert.equal(p.scheduleCheckpoint(x),true);assert.equal(p.scheduleCheckpoint(x),false);await x.queue.publisherWrites;
 assert.equal(records.length,1);assert.equal(records[0].schema,'canonical-local-provisional-visual-checkpoint-v1');assert.equal(records[0].accepted,false);assert.equal(records[0].complete,false);assert.equal(records[0].paintAuthority,false);assert.equal(records[0].saveAuthority,false);assert.equal(records[0].automaticStore,false);assert.equal(x.frame.originalPNG[0],1);
 const e=api.ordinaryVisualTerminalSummary(x.job,x.queue);assert.deepEqual(e.complete,[]);assert.deepEqual(e.held,[1,3]);assert.equal(e.checkpointPublisher[1],'persisted');assert.deepEqual(e.publisher,{});
});
test('provisional checkpoints hold fabricated, unselected, stale, partial, complete or foreign input; no callback without explicit opt-in',async()=>{
 for(const mutate of [x=>x.queue.complete.add(1),x=>x.proof.complete=true,x=>x.proof.evidence={...x.proof.evidence},x=>x.frame.current=()=>false,x=>x.proof.current=()=>false,x=>x.frame.partial=true,x=>x.page=2,x=>x.job.file.size++,x=>x.queue.generation.current=()=>false,x=>x.job.sections[0]={...x.rawBody},x=>x.eligible=false]){
  const x=fixture();x.queue.complete.clear();x.proof.complete=false;let seen=0;const p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>x.eligible!==false});p.registerCheckpoint(x.plan,()=>{seen++;return true});mutate(x);assert.equal(p.scheduleCheckpoint(x),false);assert.equal(seen,0);
 }
 const x=fixture();x.queue.complete.clear();x.proof.complete=false;const p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});assert.equal(p.scheduleCheckpoint(x),false);
 let received;p.registerCheckpoint(x.plan,lease=>{x.frame.current=()=>false;received=lease.read();return true});assert.equal(p.scheduleCheckpoint(x),true);await x.queue.publisherWrites;assert.equal(received,null);assert.equal(x.queue.checkpointPublisher.get(1),'held');
});
test('a rendered complete inspection with independently pending source reading may persist only a held local checkpoint',async()=>{
 const x=fixture(),records=[],p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});
 x.queue.complete.clear();x.job.publicTechnicalImagePending=new Set([1]);assert.equal(x.proof.complete,true);
 p.register(x.plan,()=>assert.fail('pending source reading reached complete callback'));p.registerCheckpoint(x.plan,lease=>{records.push(lease.read());return true});
 assert.equal(p.schedule(x),false);assert.equal(p.scheduleCheckpoint(x),true);await x.queue.publisherWrites;
 assert.equal(records.length,1);assert.equal(records[0].accepted,false);assert.equal(records[0].complete,false);assert.equal(records[0].sourceReviewPending,true);assert.equal(records[0].saveAuthority,false);assert.equal(x.queue.checkpointPublisher.get(1),'persisted');
 const y=fixture();y.queue.complete.clear();y.job.publicTechnicalImagePending=new Set([1]);const blocked=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});let out;blocked.registerCheckpoint(y.plan,lease=>{y.job.publicTechnicalImagePending.clear();out=lease.read();return true});assert.equal(blocked.scheduleCheckpoint(y),true);await y.queue.publisherWrites;assert.equal(out,null);assert.equal(y.queue.checkpointPublisher.get(1),'held');
});
test('drained body exception becomes terminal held, preserves genuine completed pages, and never captures raw error text',()=>{
 const x=fixture(),err=new ReferenceError('private source phrase must not enter diagnostic');
 x.job.translationError=err.message;
 const receipt=api.recordOrdinaryBodyFailure(x.job,{stage:'owner-resolve',page:3,ordinal:9,error:err});
 assert.deepEqual(receipt,{stage:'owner-resolve',page:3,ordinal:9,kind:'reference-error'});
 assert.deepEqual(api.ordinaryBodyFailureReceipt(x.job),receipt);
 assert.deepEqual(api.ordinaryBodyFailureHold(x.job),{complete:[],held:[1,3,4],pending:[],persistence:{1:'not-written',3:'not-written',4:'not-written'},publisher:{},checkpointPublisher:{}});
 assert.deepEqual(api.ordinaryVisualTerminalSummary(x.job,x.queue),{complete:[1],held:[3,4],pending:[],persistence:{1:'store-capacity',4:'not-written'},publisher:{}});
 assert.ok(!JSON.stringify(receipt).includes('private source'));
 api.clearOrdinaryBodyFailure(x.job);delete x.job.translationError;
 assert.equal(api.ordinaryBodyFailureReceipt(x.job),null);
 assert.deepEqual(api.ordinaryVisualTerminalSummary(x.job,x.queue).pending,[4]);
 const old=x.job.doc;x.job.doc={...old};x.job.translationError='source changed';
 assert.equal(api.recordOrdinaryBodyFailure(x.job,{stage:'owner-resolve',page:3,ordinal:9,error:err,expectedDoc:old}),null);
 assert.equal(api.ordinaryBodyFailureHold(x.job),null);
});

test('actual multi document body path preserves first typed owner failure and drains other jobs',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/catch\(error\)\{if\(!signal\.aborted&&!cancelled\)recordOrdinaryBodyFailure\(j,\{stage,page,ordinal,error,expectedDoc:bodyAttemptDoc\}\);throw error;\}/u);
 assert.match(app,/b\.dataset\.stage=bodyHeld\?'held'/u);
 assert.match(app,/b\.dataset\.bodyFailure=JSON\.stringify\(bodyFailure\)/u);
 assert.match(app,/catch\(e\)\{if\(signal\.aborted\|\|cancelled\)throw e;showQueue\(\);\}/u);
});

test('typed figure error remains independent of committed body and visible pages, exact document only',async()=>{
 const {tagOCRFailure}=await import('../src/ocr-first-failure.mjs'),x=fixture();
 const error=tagOCRFailure(Error('private OCR path'), 'worker-initialize',3);
 assert.equal(api.ordinaryFigureFailureReceipt({}),null);
 assert.deepEqual(api.recordOrdinaryFigureFailure(x.job,error),{stage:'worker-initialize',kind:'error',page:3});
 assert.equal(api.ordinaryFigureFailureHold(x.job),null,'independent body may still be processing');
 x.job.sections=x.job.doc.sections.slice();x.job.imageSections=[{}];
 const hold=api.ordinaryFigureFailureHold(x.job);assert.deepEqual(hold.held,[3,4]);assert.deepEqual(hold.pending,[1]);
 const terminal=api.ordinaryVisualTerminalSummary(x.job,x.queue);assert.deepEqual(terminal.complete,[1]);assert.deepEqual(terminal.held,[3,4]);assert.deepEqual(terminal.pending,[]);
 assert.equal(api.ordinaryFigureFailureError(x.job),error);assert.ok(!JSON.stringify(api.ordinaryFigureFailureReceipt(x.job)).includes('private'));
 x.job.doc={...x.job.doc};assert.equal(api.ordinaryFigureFailureReceipt(x.job),null);assert.equal(api.ordinaryFigureFailureHold(x.job),null);
 api.clearOrdinaryFigureFailure(x.job);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const failure=prefetch\.failure\(\);if\(failure\)throw failure/u);
 assert.match(app,/const failed=ordinaryFigureFailureError\(j\);if\(failed&&!prefetch\)/u);
 assert.match(app,/if\(cancelled\|\|\$\('status'\)\.dataset\.bad==='true'&&!ordinaryFigureFailureReceipt\(job\)\)break/u);
});

test('fresh exact QA capture is not denied by a foreign current-run model-only local observation; production, same occurrence and unissued records held',async()=>{
 const x=fixture(),foreign={kind:'local-observed-v1',status:'draft',sourceOnly:true,origin:'model',edition:'e'.repeat(64),occurrence:{page:1}},sameOtherPage={...foreign,edition:digest,occurrence:{page:3}},samePage={...foreign,edition:digest},online={provider:'MyMemory',status:'draft'},edited={...foreign,origin:'edited'},issued=new WeakSet([foreign,sameOtherPage,samePage,edited]);
 let drafts=[foreign,sameOtherPage],authorized=true,called=0;
 const oldGlobal=()=>drafts.length===0;
 assert.equal(oldGlobal(),false);
 const eligible=()=>!drafts.length||api.freshQaUnrelatedDrafts(drafts,{edition:digest,page:1,issued,authorized});
 const p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible,eligibilityReason:()=> 'eligible-online-draft-memory'});p.register(x.plan,lease=>{called++;assert.equal(lease.read().afterSHA,afterSHA);return true;});
 assert.ok(p.schedule(x));await x.queue.publisherWrites;assert.equal(called,1);assert.equal(x.queue.publisher.get(1),'persisted');
 for(const [rows,enabled] of [[[foreign],false],[[samePage],true],[[{...foreign}],true],[[online],true],[[edited],true]]){
  drafts=rows;authorized=enabled;const y=fixture(),q=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible,eligibilityReason:()=> 'eligible-online-draft-memory'});q.register(y.plan,()=>assert.fail('private or same-page draft admitted'));assert.equal(q.schedule(y),false);y.queue.publisher.set(1,'held');assert.deepEqual(api.ordinaryVisualTerminalSummary(y.job,y.queue).publisherRefusal,{1:'eligible-online-draft-memory'});
 }
});
test('late final evidence becomes the actual newest observation and refusal diagnostics distinguish phase without source text',async()=>{
 const x=fixture(),old={page:1,partial:true},other={page:3,partial:false},final={page:1,partial:false};
 x.queue.pageEvidence=new Map([[1,old],[3,other]]);
 x.queue.pageEvidence.set(1,final);assert.equal([...x.queue.pageEvidence.values()].at(-1),other,'old last-insertion behavior missed late final update');
 api.noteOrdinaryVisualPageEvidence(x.queue,1,final);assert.equal([...x.queue.pageEvidence.values()].at(-1),final);
 const y=fixture(),p=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});p.register(y.plan,()=>assert.fail('foreign input reached callback'));y.frame.sourceSHA='e'.repeat(64);assert.equal(p.schedule(y),false);y.queue.publisher.set(1,'held');assert.deepEqual(api.ordinaryVisualTerminalSummary(y.job,y.queue).publisherRefusal,{1:'frame-authority'});
 const z=fixture(),q=api.createCanonicalPublisherCapture({verifyOrigin:()=>true,eligible:()=>true});q.register(z.plan,lease=>{z.queue.complete.clear();assert.equal(lease.read(),null);return false;});assert.equal(q.schedule(z),true);await z.queue.publisherWrites;assert.deepEqual(api.ordinaryVisualTerminalSummary(z.job,z.queue).publisherRefusal,{1:'lease-queue-current'});
});
