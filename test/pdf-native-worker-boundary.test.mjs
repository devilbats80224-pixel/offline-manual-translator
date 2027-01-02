import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {boundedNativeWorkerRequest,createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const version='a'.repeat(64);
const bytes=new TextEncoder().encode('%PDF-1.7\nordinary fixture');
const text='Wipe down the affected chamber area using a water-dampened HT1234 UltraSOLV sponge';
const localized='用水沾濕的無塵清潔海綿（UltraSOLV HT1234）擦拭腔室受影響的區域。';
const [before,after]=localized.split('HT1234');
const box={text:text.split(' UltraSOLV')[0],x:20,y:50,w:40,h:11};
const input={source:bytes,sourceSha:sha(bytes),plan:{pageNumber:1,pageCount:2,source:text,localized,
 unit:{text,boxes:[box,{...box,text:'UltraSOLV sponge',y:39}]},code:'HT1234',scope:[15,34,90,65],markedPath:20,
 placement:{x:20,y:50,size:10},segments:[{text:before,role:'body'},{text:'HT1234',role:'markedSku'},{text:after,role:'body'}]},allPageUnits:[{text,boxes:[box,{...box,text:'UltraSOLV sponge',y:39}]}]};
const out=new TextEncoder().encode('%PDF-1.7\nordinary staged fixture');
const fakeChannel=()=>({port1:{close(){this.closed=true;},start(){}},port2:{close(){this.closed=true;}}});
test('snapshot strips nonprotocol fields and rejects malformed PDF, wrong candidate or other coordinates',()=>{
 const proposed={...input,plan:{...input.plan,userSecret:'never transfer'},userSecret:'no'};
 const first=boundedNativeWorkerRequest(proposed,version);
 assert.ok(first);
 const stale=localized.replace('擦拭腔室','擦拭 Chamber ');const [oldBefore,oldAfter]=stale.split('HT1234');
 assert.equal(boundedNativeWorkerRequest({...input,plan:{...input.plan,localized:stale,segments:[{text:oldBefore,role:'body'},{text:'HT1234',role:'markedSku'},{text:oldAfter,role:'body'}]}},version),null,'superseded Chamber target cannot pass exact native admission');
 assert.equal(first.plan.userSecret,undefined);assert.equal(first.userSecret,undefined);
 assert.equal(boundedNativeWorkerRequest({...input,source:new Uint8Array(9*1024*1024)},version),null);
 assert.equal(boundedNativeWorkerRequest({...input,plan:{...input.plan,placement:{x:91,y:100,size:10}}},version),null);
 assert.equal(boundedNativeWorkerRequest({...input,plan:{...input.plan,markedPath:-1}},version),null);
});
test('one isolated job, matching version, exact bytes, deterministic cleanup and replay rejection',async()=>{
 let callback,worker,channel;
 const c=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
  worker={terminate(){this.ended=true;},postMessage(request){callback=request;}};
  return worker;
 }});
 const promised=c(input);await Promise.resolve();
 assert.equal(await c(input),null);
 assert.equal(callback.kind,'review');
 const changed={bytes:out,kind:'reviewed',renderMode:'standard',nonce:callback.nonce,version,sourceSha:input.sourceSha,
  finalSha:sha(out),pageNumber:1,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:2}))};
 channel.port1.onmessage({data:changed});
 assert.equal((await promised)?.finalSha,changed.finalSha);
 assert.equal(worker.ended,true);
});
test('mismatched reply, disabled client and silent deadline all fall back without moving source bytes',async()=>{
 let endpoint,channel,touched=0;
 const c=createNativePdfWorkerClient({version,deadline:10,newChannel:()=>channel=fakeChannel(),start(){
  touched++;
  return (endpoint={terminate(){this.ended=true;},postMessage(){}});
 }});
 const first=c(input);await Promise.resolve();
 channel.port1.onmessage({data:{kind:'reviewed',version:'b'.repeat(64)}});
 assert.equal(await first,null);assert.equal(endpoint.ended,true);
 assert.equal(await c(input),null);assert.equal(endpoint.ended,true);assert.equal(touched,2);
 assert.equal(sha(bytes),input.sourceSha);
});

test('JSON lookalike worker receipt alone cannot make the ordinary scope active',async()=>{
 const {readWorkerNativeReplacement}=await import('../src/pdf-native-final-review.mjs');
 let n=0;
 const fake={sourceSha:input.sourceSha,version,read:()=>out,pageNumber:1,finalSha:sha(out)};
 assert.equal(await readWorkerNativeReplacement({receipt:fake,...input,version,open(){n++;}}),null);
 assert.equal(n,0);
});

test('reply digest is checked against an immutable buffer; forged digest rejects',async()=>{
 let endpoint,channel;
 const c=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
  return (endpoint={terminate(){},postMessage(r){this.request=r;}});
 }});
 const run=c(input);await Promise.resolve();const immutable=out.slice();
 const msg={kind:'reviewed',renderMode:'standard',nonce:endpoint.request.nonce,version,sourceSha:input.sourceSha,
  finalSha:sha(immutable),pageNumber:1,bytes:immutable,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))};
 channel.port1.onmessage({data:msg});immutable.fill(0);
 assert.equal(sha((await run).read()),sha(out));
 const forged=c(input);await Promise.resolve();
 channel.port1.onmessage({data:{...msg,nonce:endpoint.request.nonce,bytes:out.slice(),finalSha:'f'.repeat(64)}});
 assert.equal(await forged,null);
});

test('unsolicited default Worker boot cannot consume the per-job reply channel',async()=>{
 let endpoint,local,remote;
 const separate={port1:local={start(){},close(){this.closed=true;}},port2:remote={close(){this.closed=true;}}};
 const c=createNativePdfWorkerClient({version,newChannel:()=>separate,start(){
  return (endpoint={terminate(){this.terminated=true;},postMessage(r,transfer){
   assert.equal(transfer[0],remote);
   this.onmessage?.({data:{action:'ready',source:'PDF.js'}});
   local.onmessage({data:{kind:'reviewed',renderMode:'standard',nonce:r.nonce,version,sourceSha:input.sourceSha,
    finalSha:sha(out),pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))}});
  }});
 }});
 assert.equal((await c(input))?.finalSha,sha(out));
 assert.equal(local.closed,true);assert.equal(remote.closed,true);assert.equal(endpoint.terminated,true);
});

test('normal document switch cancellation closes both ports and late scoped receipt cannot affect second job',async()=>{
 const {MessageChannel}=await import('node:worker_threads');
 const live=[];
 const c=createNativePdfWorkerClient({version,newChannel:()=>new MessageChannel(),start(){
  const item={postMessage(data,transfer){this.request=data;this.port=transfer[0];},terminate(){this.closed=true;}};
  live.push(item);return item;
 }});
 const choose=new AbortController();
 const previous=c({...input,signal:choose.signal});
 choose.abort();
 assert.equal(await previous,null);assert.equal(live[0].closed,true);
 const next=c(input);
 function packet(job){return {kind:'reviewed',renderMode:'standard',nonce:job.request.nonce,version,sourceSha:input.sourceSha,finalSha:sha(out),
  pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))};}
 live[0].port.postMessage(packet(live[0])); // Receivers already closed; cannot be consumed.
 live[1].port.postMessage(packet(live[1]));
 assert.equal((await next)?.finalSha,sha(out));
 assert.equal(live[1].closed,true);
});

test('opaque job cannot accept even a valid digest if the worker returned standard paint mode',async()=>{
 let channel,endpoint;
 const c=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
  return (endpoint={terminate(){},postMessage(request){this.req=request;}});
 }});
 const run=c({...input,renderMode:'opaque'});
 await Promise.resolve();
 assert.equal(endpoint.req.renderMode,'opaque');
 channel.port1.onmessage({data:{kind:'reviewed',renderMode:'standard',nonce:endpoint.req.nonce,version,sourceSha:input.sourceSha,
  finalSha:sha(out),pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))}});
 assert.equal(await run,null);
});

test('only a requested, nonce-bound opaque Worker can supply a fractional region; geometry and live content still bind',async()=>{
 const {importWorkerFractionalNativeRegion,paintFractionalNativeRegion}=await import('../src/pdf-native-fractional-region.mjs');
 let endpoint,channel;
 const client=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
  return (endpoint={terminate(){this.closed=true;},postMessage(request){this.req=request;}});
 }});
 const view={sourceSha:input.sourceSha,finalSha:sha(out),page:1,width:928,height:1200,
  scope:[111,211,113,213],transform:[1.5151515151515151,0,0,-1.5151515151515151,0,1200]};
 function packet(wireView=view){
  const host=new Uint8Array(16).fill(255),rgba=host.slice();
  rgba.set([0,104,170,255],0);
  return {kind:'reviewed',renderMode:'opaque',nonce:endpoint.req.nonce,version,sourceSha:input.sourceSha,
   finalSha:sha(out),pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1})),
   fractional:{view:wireView,host,rgba}};
 }
 const request={...input,renderMode:'opaque',fractionalPreview:true};
 for(const changed of [{sourceSha:'f'.repeat(64)},{finalSha:'f'.repeat(64)},{page:2},{scope:[110,211,928,1200]},{transform:[1,0,0,-2,0,1200]}]){
  const run=client(request);await Promise.resolve();
  assert.equal(endpoint.req.fractionalPreview,true);
  channel.port1.onmessage({data:packet({...view,...changed})});
  assert.equal(await run,null);assert.equal(endpoint.closed,true);
 }
 const missing=client(request);await Promise.resolve();
 const noRegion=packet();delete noRegion.fractional;
 channel.port1.onmessage({data:noRegion});assert.equal(await missing,null);
 const old=client({...request,fractionalPreview:false});await Promise.resolve();channel.port1.onmessage({data:packet()});assert.equal(await old,null);
 const run=client(request);await Promise.resolve();
 const real=packet();channel.port1.onmessage({data:real});real.fractional.rgba.fill(0);
 const verified=await run;
 assert.equal(verified.fractionalRequired,true);
 assert.ok(importWorkerFractionalNativeRegion(verified));
 assert.equal(importWorkerFractionalNativeRegion({...verified}),null);
 const receipt=importWorkerFractionalNativeRegion(verified),writes=[];
 let bytes=new Uint8ClampedArray(16).fill(255);
 const context={canvas:{width:928,height:1200},getImageData:()=>({data:bytes.slice()}),
  createImageData:()=>({data:new Uint8ClampedArray(16)}),putImageData:(...args)=>writes.push(args)};
 assert.equal(paintFractionalNativeRegion({receipt,context,view:{...view,scope:[112,211,114,213]}}),null);
 bytes[0]=254;assert.equal(paintFractionalNativeRegion({receipt,view,context}),null);assert.equal(writes.length,0);
 bytes[0]=255;assert.deepEqual(paintFractionalNativeRegion({receipt,view,context}),{pixels:1,runs:1});
 assert.deepEqual(writes[0].slice(1),[111,211,0,0,1,1]);
 assert.deepEqual(Array.from(writes[0][0].data.slice(0,4)),[0,104,170,255]);
});

test('prepared worker starts with no input, accepts one private job and then terminates',async()=>{
 let starts=0,posts=0,kills=0,channel,request;const handles=[];
 const c=createNativePdfWorkerClient({version,prepareFor:1000,newChannel:()=>channel=fakeChannel(),start(){
  starts++;
  const w={terminate(){kills++;},postMessage(r){request=r;posts++;}};
  handles.push(w);return w;
 }});
 assert.equal(c.prepare(),true);assert.equal(c.prepare(),true);
 assert.equal(starts,1);assert.equal(posts,0);
 assert.equal(handles[0].onmessage,undefined);
 const pending=c(input);assert.equal(c.prepare(),false);
 assert.equal(starts,1);assert.equal(posts,1);
 channel.port1.onmessage({data:{kind:'reviewed',nonce:'stale',version,sourceSha:input.sourceSha}});
 assert.equal(await pending,null);assert.equal(kills,1);
 assert.equal(c.prepare(),true);assert.equal(starts,2);
 c.discardPrepared();c.discardPrepared();assert.equal(kills,2);
 assert.equal(request.sourceSha,input.sourceSha);
});

test('isolated delayed worker boot can run before dispatch without changing job deadline',async()=>{
 const {Worker}=await import('node:worker_threads');
 const code=`
   const {parentPort,workerData}=require('node:worker_threads');
   setTimeout(()=>{
    parentPort.postMessage('booted');
    parentPort.on('message', req=>{
     const bytes=new TextEncoder().encode('%PDF-1.7\\nordinary staged fixture');
     req.replyPort.postMessage({kind:'reviewed',nonce:req.nonce,sourceSha:req.sourceSha,version:req.version,
      renderMode:'standard',pageNumber:1,bytes,finalSha:workerData,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))});
    });
   },260);
 `;
 let worker,booted,terminated=[];
 const create=()=>createNativePdfWorkerClient({version,deadline:180,prepareFor:2000,start(){
  worker=new Worker(code,{eval:true,workerData:sha(out)});
  booted=new Promise(resolve=>worker.once('message',resolve));
  return {postMessage:(...args)=>worker.postMessage(...args),terminate:()=>{
   terminated.push(worker.terminate());
  },set onerror(fn){if(fn)worker.on('error',fn);}};
 }});
 const cold=create(),warm=create();
 try{
  assert.equal(await cold(input),null,'the same job deadline cannot include a 260ms cold startup');
  assert.equal(warm.prepare(),true);
  assert.equal(await booted,'booted');
  assert.equal((await warm(input))?.finalSha,sha(out),'warmup transfers no request before the unchanged 180ms proof deadline');
 }finally{
  cold.discardPrepared();warm.discardPrepared();await Promise.all(terminated);
 }
});

test('an expired or errored prepared worker never receives source and ordinary work starts fresh',async()=>{
 let workers=[],channel;
 const c=createNativePdfWorkerClient({version,prepareFor:8,newChannel:()=>channel=fakeChannel(),start(){
  const w={ended:false,posted:false,terminate(){this.ended=true;},postMessage(){this.posted=true;}};
  workers.push(w);return w;
 }});
 try{
  assert.equal(c.prepare(),true);
  workers[0].onerror();
  assert.equal(c.prepare(),true);
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(workers[1].ended,true);
  const pending=c(input);
  channel.port1.onmessage({data:{kind:'no-op'}});
  assert.equal(await pending,null);
  assert.deepEqual(workers.map(w=>[w.ended,w.posted]),[[true,false],[true,false],[true,true]]);
 }finally{c.discardPrepared();}
});

test('verified-ready refresh retains exactly one byte-free worker through the extended idle window',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let starts=0,kills=0,posts=0;const c=createNativePdfWorkerClient({version,prepareFor:15_000,
  start(){starts++;return {terminate(){kills++;},postMessage(){posts++;}};}});
 assert.equal(c.prepare(),true);
 t.mock.timers.tick(12_000);
 assert.equal(c.prepare(true),true);
 t.mock.timers.tick(4_000);
 assert.deepEqual([starts,kills,posts],[1,0,0]);
 c.discardPrepared();
 t.mock.timers.tick(15_000);
 assert.deepEqual([starts,kills,posts],[1,1,0]);
});

test('only the selected non-canceled document can prepare, including while another source finishes opening',async()=>{
 const {bindNativeWorkerPreparation}=await import('../src/pdf-native-browser-worker-client.mjs');
 const first={},second={};let selected=first,canceled=false,posts=0;const offers=[];
 const producer=()=>{posts++;};producer.prepare=renew=>{offers.push(renew);return true;};
 const forJob=j=>bindNativeWorkerPreparation(producer,()=>selected===j&&!canceled);
 const a=forJob(first),b=forJob(second);
 assert.equal(b.prepare(false),false);
 assert.equal(a.prepare(false),true); // selected source loading
 selected=second;
 assert.equal(a.prepare(false),false); // old source completes opening
 assert.equal(a.prepare(true),false); // old async ready/restore callback
 assert.equal(b.prepare(true),true); // common auto/manual ready callback
 canceled=true;
 assert.equal(b.prepare(true),false);
 assert.deepEqual(offers,[false,true]);assert.equal(posts,0);
});

test('initial selection is synchronized before parsing and does not discard its own idle Worker',async()=>{
 const {readFileSync}=await import('node:fs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const addOne=app.slice(app.indexOf('async function addOne('));
 assert.ok(/if\(!current\)\{current=j;syncNativeSelection\(current\);\}[\s\S]+?j\.doc=await openLayout\(/u.test(addOne),'initial selection must be committed before asynchronous layout admission');
 const {createNativeWorkerSelectionTracker,bindNativeWorkerPreparation}=await import('../src/pdf-native-browser-worker-client.mjs');
 let births=0,kills=0;const first={},second={};let selected=first;const transitions=[];
 const worker=createNativePdfWorkerClient({version,prepareFor:15000,start(){births++;return {terminate(){kills++;}};}});
 const transition=createNativeWorkerSelectionTracker((previous,next)=>{transitions.push([previous,next]);worker.discardPrepared();});
 const prepare=id=>bindNativeWorkerPreparation(worker,()=>selected===id);
 transition(first);
 assert.equal(prepare(first).prepare(false),true);
 transition(first); // usual post-open redraw even though first previously had no doc
 assert.deepEqual([births,kills],[1,0]);
 selected=second;transition(second);
 assert.deepEqual([births,kills],[1,1]);
 assert.equal(prepare(first).prepare(false),false);
 assert.equal(prepare(second).prepare(false),true);
 transition(second);
 assert.deepEqual([births,kills],[2,1]);
 selected=null;transition(null);
 assert.deepEqual([births,kills],[2,2]);
 assert.deepEqual(transitions,[[null,first],[first,second],[second,null]]);
});

test('first selected body slice renews an idle native Worker before a delayed preview without restarting it',async t=>{
 const {scheduleNativeWorkerBodyWarm}=await import('../src/pdf-native-browser-worker-client.mjs');
 t.mock.timers.enable({apis:['setTimeout']});
 for(const mode of ['active','switch','aborted','fast']){
  let births=0,kills=0,posts=0,epoch=0;const abort=new AbortController();
  const worker=createNativePdfWorkerClient({version,prepareFor:15_000,start(){
   births++;return {terminate(){kills++;},postMessage(){posts++;}};
  }});
  try{
   assert.equal(worker.prepare(),true);
   const stop=scheduleNativeWorkerBodyWarm({renew:()=>worker.prepare('active-body'),isActive:()=>epoch===0,signal:abort.signal});
   t.mock.timers.tick(5000);
   if(mode==='switch'){epoch++;worker.discardPrepared();}
   if(mode==='aborted')abort.abort();
   if(mode==='fast')stop();
   t.mock.timers.tick(3000);
   t.mock.timers.tick(13_000);
   assert.equal(births,1);
   assert.equal(kills,mode==='active'?0:1,mode);
   assert.equal(posts,0,'idle warm sends no source request');
  }finally{worker.discardPrepared();}
 }
});

test('three-core desktop policy admits only an adequately resourced scoped-native review',async()=>{
 const {allowsNativePdfWorkerCores}=await import('../src/pdf-native-browser-worker-client.mjs');
 const desktop={cores:3,memory:8,fine:true,mobile:false,scoped:true};
 assert.equal(allowsNativePdfWorkerCores(desktop),true);
 for(const change of [{cores:2},{memory:4},{memory:undefined},{fine:false},{mobile:true},{scoped:false}])
  assert.equal(allowsNativePdfWorkerCores({...desktop,...change}),false);
 assert.equal(allowsNativePdfWorkerCores({...desktop,cores:4,scoped:false}),true);
});

test('display-worker request admits all exact row slots through existing native source bound, rejects malformed mixed mode',async()=>{
 const {boundedScopedSaveWorkerRequest}=await import('../src/pdf-native-worker-boundary.mjs');
 const rows=Array.from({length:193},(_,rowIndex)=>({kind:'display',rowIndex,original:`Fig ${rowIndex+1}: Dampened 280 grit diamond ScrubPAD`,localized:`圖 ${rowIndex+1}：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。`,current:`圖 ${rowIndex+1}：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。`,boxes:[{x:20,y:50+rowIndex,w:300,h:11}]}));
 const make=(n,rotation=0)=>({source:bytes,sourceSha:sha(bytes),scopedPage:{pageNumber:1,displayRotation:rotation,view:[0,0,440,720],rows:rows.slice(0,n)}});
 assert.equal(boundedScopedSaveWorkerRequest(make(33),version).scopedPage.rows.length,33);
 assert.equal(boundedScopedSaveWorkerRequest(make(192,90),version).scopedPage.rows.length,192);
 assert.equal(boundedScopedSaveWorkerRequest(make(193),version).scopedPage.rows.length,193);
 const typed={kind:'caption',rowIndex:194,original:'Fig 6: Dampened 280 grit diamond ScrubPAD',localized:rows[5].localized,current:rows[5].localized,boxes:[{x:20,y:80,w:250,h:10}]};
 const mixed=make(1);mixed.scopedPage.rows.push(typed);
 assert.ok(boundedScopedSaveWorkerRequest(mixed,version));
 mixed.scopedPage.displayRotation=90;assert.equal(boundedScopedSaveWorkerRequest(mixed,version),null);
 const old=make(5);delete old.scopedPage.displayRotation;assert.equal(boundedScopedSaveWorkerRequest(old,version),null);
});

test('automatically selected second loaded native PDF starts a byte-free warm after selection and before body work',async()=>{
 const {readFileSync}=await import('node:fs');
 const {createNativeWorkerSelectionTracker,bindNativeWorkerPreparation}=await import('../src/pdf-native-browser-worker-client.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const addFiles=app.slice(app.indexOf('async function addFiles('));
 const begin=addFiles.indexOf('  finally{ordinaryMultiFileAdmission=false;loading=false;redraw();}');
 const end=addFiles.indexOf('  if(added.some(j=>j.error))',begin);
 assert.ok(begin>=0&&end>begin);
 const afterLoad=addFiles.slice(begin,end).replace('  finally{ordinaryMultiFileAdmission=false;loading=false;redraw();}','  ordinaryMultiFileAdmission=false;loading=false;redraw();');
 const method=layout.match(/  const prepareSelectedNativeSave=\(\)=>[^;]+;/u)?.[0];
 for(const scenario of ['auto','manual','failed','changed','canceled','no-source','first']){
  const previous={},next={},other={};let births=0,kills=0,posts=0,current=scenario==='first'?next:previous,canceled=false;
  const events=[];
  const worker=createNativePdfWorkerClient({version,prepareFor:15000,start(){births++;events.push(['start',current]);return {terminate(){kills++;events.push(['kill']);},postMessage(){posts++;}};}});
  try{
   const transition=createNativeWorkerSelectionTracker((old,n)=>{events.push(['selection',old,n]);worker.discardPrepared();});
   transition(current);
   const make=(owner,canWarm=true)=>{
    const producer=bindNativeWorkerPreparation(worker,()=>current===owner&&!canceled);
    const factory=Function('canWarm','nativeReplacementProducer',(method??'const prepareSelectedNativeSave=()=>canWarm&&nativeReplacementProducer.prepare()===true;')+'return prepareSelectedNativeSave;');
    return {prepareSelectedNativeSave:factory(canWarm,producer)};
   };
   previous.doc=make(previous);next.doc=scenario==='failed'?null:make(next,scenario!=='no-source');
   if(scenario!=='first')assert.equal(previous.doc.prepareSelectedNativeSave(),true);
   const added=[next],auto=scenario!=='manual';
   // Real selection callback receives the current exact job after assignment;
   // the old job's prepared worker must terminate before new preparation.
   const run=Function('added','current','$','automatic','sync','capture',
    'let loading=true,ordinaryMultiFileAdmission=true;const redraw=()=>{capture(current);sync(current);};'+afterLoad+'return current;');
   const capture=j=>{current=j;if(scenario==='changed'&&j===next)current=other;if(scenario==='canceled'&&j===next)canceled=true;};
   run(added,current,id=>({checked:id==='auto-start'&&auto}),auto,transition,capture);
   // Test actual selected job's own wrapper checks stale selection rather than
   // granting a speculative worker to another source.
   assert.equal(posts,0);
   if(scenario==='auto'||scenario==='first')assert.equal(births,scenario==='first'?1:2,scenario);
   else assert.equal(births,1,scenario);
   if(scenario==='auto'){assert.equal(kills,1);assert.deepEqual(events,[['selection',null,previous],['start',previous],['selection',previous,next],['kill'],['start',next]]);}
  }finally{worker.discardPrepared();}
 }
 assert.ok(method,'new source offer exists as the actual layout method');
 assert.ok(layout.includes('cancelNativeWorkerReview,prepareSelectedNativeSave,prepareActiveBodyNativeSave,prepareReadyNativeSave,regionCanvas'));
});

test('a long genuine selected first body retains one byte-free worker over initial expiry, then boundedly retires',async t=>{
 const {scheduleNativeWorkerBodyWarm,bindNativeWorkerPreparation}=await import('../src/pdf-native-browser-worker-client.mjs');
 t.mock.timers.enable({apis:['setTimeout']});
 let now=0;t.mock.method(performance,'now',()=>now);
 const advance=ms=>{now+=ms;t.mock.timers.tick(ms);};
 for(const mode of ['active','switch','abort','body-finished','never-started']){
  let births=0,kills=0,posts=0,offered=0,owner=true;
  const ac=new AbortController(),worker=createNativePdfWorkerClient({version,prepareFor:15000,start(){births++;return {terminate(){kills++;},postMessage(){posts++;}};}});
  const selected=bindNativeWorkerPreparation(worker,()=>owner&&!ac.signal.aborted);
  try{
   if(mode!=='never-started')assert.equal(selected.prepare(),true);
   const stop=scheduleNativeWorkerBodyWarm({renew:()=>{offered++;return selected.prepare('active-body');},isActive:()=>owner,signal:ac.signal});
   advance(8000);
   if(mode==='switch'){owner=false;worker.discardPrepared();}
   if(mode==='abort')ac.abort();
   if(mode==='body-finished')stop();
   advance(8000); // genuine active second bounded renewal at 16s
   advance(10000); // actual failed reading needed ~27s from initial file
   assert.equal(posts,0);
   if(mode==='active'){
    assert.deepEqual([births,kills,offered],[1,0,2],'same prewarmed worker survives the real long reading path, not a new cold start');
    assert.equal(selected.prepare(true),true); // final ready, still the same slot
    advance(15000);assert.equal(kills,1,'absolute slot lifetime stays bounded');
   }else if(mode==='never-started'){
    assert.deepEqual([births,kills,offered],[0,0,1],'body refresh never starts a new worker');
   }else{
    assert.deepEqual([births,kills,offered],[1,1,1],mode+' must not renew stale or stopped source');
    if(mode==='switch')assert.equal(selected.prepare('active-body'),false);
   }
  }finally{worker.discardPrepared();}
 }
});

test('one current private normal worker can finish verified progress after the old absolute deadline; actual host text reproof is still required',async()=>{
 const {startNativeReviewJob}=await import('../src/pdf-native-review-budget.mjs');
 const {readWorkerNativeReplacement}=await import('../src/pdf-native-final-review.mjs');
 const progressStages=['source-bound',...['1','1-8','2-7','4','5'].map(x=>'omission-serial-scale-'+x),'omission-proved','final-readback-proved',...['1','1-8','2-7','4','5'].map(x=>'final-verified-scale-'+x),'scales-proved'];
 for(const scenario of ['legacy','current','wrong-host','forged','replay','idle','stale','abort','wrong-sequence','mixed-partition','finite-total']){
  let now=0,live=true,endpoint,channel,opens=0,closes=0;
  const client=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
   return endpoint={postMessage(r){this.request=r;},terminate(){this.ended=true;}};
  }});
  // Run the existing receiving-side independent text reader on distinct
  // controlled source/final PDF inputs. Both must be opened and geometry,
  // translated source and protected neighbor are checked by production.
  const item=(str,x,y,w)=>({str,transform:[1,0,0,1,x,y],width:w,height:8});
  const job=startNativeReviewJob({clock:()=>now,...(scenario==='legacy'?{}:{progressCurrent:()=>live}),
   work:async signal=>{
    const receipt=await client({...input,signal});if(!receipt)return null;
    return readWorkerNativeReplacement({...input,receipt,version,signal,open(b){
     opens++;const original=sha(b)===input.sourceSha,neighbor=original||scenario!=='wrong-host'?'Neighbor retained':'WRONG neighbor';
     const items=[item(original?text:localized,20,40,55),item(neighbor,100,40,30)];
     return {promise:Promise.resolve({numPages:2,getPage:async()=>({rotate:0,view:[0,0,200,200],getTextContent:async()=>({items}),cleanup(){}})}),destroy:async()=>{closes++;}};
    }});
   }});
  await Promise.resolve();assert.ok(endpoint?.request);
  const packet=(phase,extra={})=>({kind:'native-review-progress',version,nonce:endpoint.request.nonce,sourceSha:input.sourceSha,pageNumber:1,phase,...extra});
  const send=(phase,extra)=>channel.port1.onmessage?.({data:packet(phase,extra)});
  const reply=()=>channel.port1.onmessage?.({data:{kind:'reviewed',renderMode:'standard',nonce:endpoint.request.nonce,version,sourceSha:input.sourceSha,finalSha:sha(out),pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:2}))}});
  assert.equal(endpoint.request.nativeReviewProgress,scenario==='legacy'?undefined:true);
  if(['current','wrong-host'].includes(scenario)){
   now=7000;for(const stage of progressStages){send(stage);now+=1000;}
   assert.ok(now>9000);assert.equal(job.signal.aborted,false);reply();
  }else if(scenario==='finite-total'){
   // Every meaningful stage nearly consumes its watchdog; the fixed total
   // derives from their finite count and cannot be extended by replay.
   for(const stage of progressStages){now+=8999;send(stage);}
   now=135001;send('scales-proved');reply();
  }else if(scenario==='abort'){now=7000;send('source-bound');job.cancel();reply();}
  else if(scenario==='stale'){now=7000;send('source-bound');live=false;send('omission-serial-scale-1');live=true;reply();}
  else if(scenario==='replay'){now=1000;send('source-bound');now=8000;send('source-bound');now=10001;reply();}
  else if(scenario==='forged'){now=7000;send('source-bound',{nonce:'f'.repeat(32)});send('source-bound',{version:'b'.repeat(64)});send('source-bound',{sourceSha:'c'.repeat(64)});send('source-bound',{pageNumber:2});now=9001;reply();}
  else if(scenario==='wrong-sequence'){now=7000;send('omission-proved');send('final-verified-scale-5');now=9001;reply();}
  else if(scenario==='mixed-partition'){now=1000;send('source-bound');now=2000;send('omission-serial-scale-1');now=10000;send('omission-child-scale-1');now=11001;reply();}
  else {now=9001;reply();}
  const result=await job.pending;
  if(scenario==='current'){assert.equal(result?.status,'worker-scoped-replacement-review-only');assert.deepEqual([opens,closes],[2,2]);}
  else {assert.equal(result,null,scenario);if(scenario==='wrong-host')assert.deepEqual([opens,closes],[2,2]);}
  assert.equal(endpoint.ended,true,scenario);
 }
});

test('one current private normal worker can finish verified progress after the old absolute deadline; actual host text reproof is still required',async()=>{
 const {startNativeReviewJob}=await import('../src/pdf-native-review-budget.mjs');
 const {readWorkerNativeReplacement}=await import('../src/pdf-native-final-review.mjs');
 const progressStages=['source-bound',...['1','1-8','2-7','4','5'].map(x=>'omission-serial-scale-'+x),'omission-proved','final-readback-proved',...['1','1-8','2-7','4','5'].map(x=>'final-verified-scale-'+x),'scales-proved'];
 for(const scenario of ['legacy','current','wrong-host','forged','replay','idle','stale','abort','wrong-sequence','mixed-partition','finite-total']){
  let now=0,live=true,endpoint,channel,opens=0,closes=0;
  const client=createNativePdfWorkerClient({version,newChannel:()=>channel=fakeChannel(),start(){
   return endpoint={postMessage(r){this.request=r;},terminate(){this.ended=true;}};
  }});
  // Run the existing receiving-side independent text reader on distinct
  // controlled source/final PDF inputs. Both must be opened and geometry,
  // translated source and protected neighbor are checked by production.
  const item=(str,x,y,w)=>({str,transform:[1,0,0,1,x,y],width:w,height:8});
  const job=startNativeReviewJob({clock:()=>now,...(scenario==='legacy'?{}:{progressCurrent:()=>live}),
   work:async signal=>{
    const receipt=await client({...input,signal});if(!receipt)return null;
    return readWorkerNativeReplacement({...input,receipt,version,signal,open(b){
     opens++;const original=sha(b)===input.sourceSha,neighbor=original||scenario!=='wrong-host'?'Neighbor retained':'WRONG neighbor';
     const items=[item(original?text:localized,20,40,55),item(neighbor,100,40,30)];
     return {promise:Promise.resolve({numPages:2,getPage:async()=>({rotate:0,view:[0,0,200,200],getTextContent:async()=>({items}),cleanup(){}})}),destroy:async()=>{closes++;}};
    }});
   }});
  await Promise.resolve();assert.ok(endpoint?.request);
  const packet=(phase,extra={})=>({kind:'native-review-progress',version,nonce:endpoint.request.nonce,sourceSha:input.sourceSha,pageNumber:1,phase,...extra});
  const send=(phase,extra)=>channel.port1.onmessage?.({data:packet(phase,extra)});
  const reply=()=>channel.port1.onmessage?.({data:{kind:'reviewed',renderMode:'standard',nonce:endpoint.request.nonce,version,sourceSha:input.sourceSha,finalSha:sha(out),pageNumber:1,bytes:out,proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:2}))}});
  assert.equal(endpoint.request.nativeReviewProgress,scenario==='legacy'?undefined:true);
  if(['current','wrong-host'].includes(scenario)){
   now=7000;for(const stage of progressStages){send(stage);now+=1000;}
   assert.ok(now>9000);assert.equal(job.signal.aborted,false);reply();
  }else if(scenario==='finite-total'){
   // Every meaningful stage nearly consumes its watchdog; the fixed total
   // derives from their finite count and cannot be extended by replay.
   for(const stage of progressStages){now+=8999;send(stage);}
   now=135001;send('scales-proved');reply();
  }else if(scenario==='abort'){now=7000;send('source-bound');job.cancel();reply();}
  else if(scenario==='stale'){now=7000;send('source-bound');live=false;send('omission-serial-scale-1');live=true;reply();}
  else if(scenario==='replay'){now=1000;send('source-bound');now=8000;send('source-bound');now=10001;reply();}
  else if(scenario==='forged'){now=7000;send('source-bound',{nonce:'f'.repeat(32)});send('source-bound',{version:'b'.repeat(64)});send('source-bound',{sourceSha:'c'.repeat(64)});send('source-bound',{pageNumber:2});now=9001;reply();}
  else if(scenario==='wrong-sequence'){now=7000;send('omission-proved');send('final-verified-scale-5');now=9001;reply();}
  else if(scenario==='mixed-partition'){now=1000;send('source-bound');now=2000;send('omission-serial-scale-1');now=10000;send('omission-child-scale-1');now=11001;reply();}
  else {now=9001;reply();}
  const result=await job.pending;
  if(scenario==='current'){assert.equal(result?.status,'worker-scoped-replacement-review-only');assert.deepEqual([opens,closes],[2,2]);}
  else {assert.equal(result,null,scenario);if(scenario==='wrong-host')assert.deepEqual([opens,closes],[2,2]);}
  assert.equal(endpoint.ended,true,scenario);
 }
});

test('ordinary request validation has a single pure function identity, independent of scoped and receipt machinery',async()=>{
 const standalone=await import('../src/pdf-native-ordinary-worker-request.mjs');
 assert.equal(standalone.boundedNativeWorkerRequest,boundedNativeWorkerRequest,'legacy host and worker must use the exact same validator instance');
 assert.deepEqual(standalone.boundedNativeWorkerRequest(input,version),boundedNativeWorkerRequest(input,version));
 for(const wrong of [{...input,renderMode:'unknown'},{...input,fractionalPreview:true},{...input,plan:{...input.plan,source:'different operation'}},{...input,plan:{...input.plan,scope:[20,50,21,51]}}])assert.equal(standalone.boundedNativeWorkerRequest(wrong,version),null);
 const {readFile}=await import('node:fs/promises'),raw=await readFile(new URL('../src/pdf-native-ordinary-worker-request.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(raw,/from ['"][^'"]*(?:scoped|reviewed-pair|worker-boundary)/u);
});

test('a valid version-bound native worker is dispatched at the actual expanded bundle size, without a fixed JS length ceiling',async()=>{
 const {useNativePdfWorker}=await import('../src/pdf-native-browser-worker-client.mjs');
 // The c706 hosted candidate actually decoded 12,242,194 JS code units.
 // This equivalent-length synthetic script proves host admission independent
 // of device-specific font rendering; the real hosted Save/independent PDF
 // reopen check still gates the actual emitted candidate in CI.
 const script='/*'+'x'.repeat(12_242_190)+'*/';
 let spawned=0,dispatched=0,ended=0;
 const c=useNativePdfWorker({version,available:()=>true,deadline:1000,
  readBundle:build=>build===version?script:null,
  spawn(content){assert.equal(content,script);spawned++;return {
   terminate(){ended++;},
   postMessage(r){dispatched++;assert.equal(r.kind,'review');assert.equal(r.version,version);assert.equal(r.sourceSha,input.sourceSha);
    r.replyPort.postMessage({kind:'reviewed',renderMode:'standard',nonce:r.nonce,version,sourceSha:r.sourceSha,
     finalSha:sha(out),pageNumber:1,bytes:out.slice(),proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))});
   }
  };}
 });
 assert.equal((await c(input))?.finalSha,sha(out));assert.equal(spawned,1);assert.equal(dispatched,1);assert.equal(ended,1);
 for(const wrong of [null,undefined,'','  \n',42]){
  const missing=useNativePdfWorker({version,available:()=>true,deadline:1000,readBundle:()=>wrong,spawn(){throw Error('missing/non-string must never spawn');}});
  assert.equal(await missing(input),null);
 }
});

test('same exact worker recipe admits real large multipage source, not an arbitrary byte/page/row ceiling',async()=>{
 const {PDFDocument}=await import('pdf-lib');
 const {boundedScopedSaveWorkerRequest}=await import('../src/pdf-native-worker-boundary.mjs');
 const d=await PDFDocument.create();for(let i=0;i<25;i++)d.addPage([440,720]);
 const pdf=await d.save();const source=new Uint8Array(pdf.length+8*1024*1024);
 source.set(pdf);source.fill(32,pdf.length);
 // Whitespace trailing the actual PDF is valid source bytes; parse the exact same allocation.
 assert.equal((await PDFDocument.load(source)).getPageCount(),25);
 const request=boundedNativeWorkerRequest({...input,source,sourceSha:sha(source),plan:{...input.plan,pageNumber:25,pageCount:25}},version);
 assert.ok(request);assert.equal(request.source.length,source.length);assert.equal(request.plan.pageNumber,25);
 assert.equal(boundedNativeWorkerRequest({...input,source,plan:{...input.plan,pageNumber:26,pageCount:25}},version),null);
 const rows=Array.from({length:260},(_,i)=>({kind:'display',rowIndex:i,original:'Source '+i,localized:'來源 '+i,current:'來源 '+i,boxes:[{x:20,y:50+i,w:300,h:11}]}));
 const r={source,sourceSha:sha(source),scopedPage:{pageNumber:25,view:[0,0,440,720],displayRotation:0,rows}};
 assert.equal(boundedScopedSaveWorkerRequest(r,version)?.scopedPage.rows.length,260);
 const duplicate={...r,scopedPage:{...r.scopedPage,rows:[...rows,rows[0]]}};
 assert.equal(boundedScopedSaveWorkerRequest(duplicate,version),null);
});
test('production current worker waits for exact valid receipt rather than imposing a nine-second lifetime',async(t)=>{
 t.mock.timers.enable({apis:['setTimeout']});let request,ended=0,finished=false;
 const client=createNativePdfWorkerClient({version,deadline:null,start:()=>({terminate(){ended++;},postMessage(r){request=r;}})});
 const controller=new AbortController(),outcome=client({...input,signal:controller.signal}).then(value=>(finished=true,value));
 await Promise.resolve();assert.ok(request);t.mock.timers.tick(60_000);await Promise.resolve();assert.equal(finished,false);
 request.replyPort.postMessage({kind:'reviewed',renderMode:'standard',nonce:request.nonce,version,sourceSha:request.sourceSha,finalSha:sha(out),pageNumber:1,bytes:out.slice(),proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:1}))});
 assert.equal((await outcome)?.finalSha,sha(out));assert.equal(ended,1);
 const pending=client({...input,signal:controller.signal});await Promise.resolve();controller.abort();assert.equal(await pending,null);assert.equal(ended,2);
});
