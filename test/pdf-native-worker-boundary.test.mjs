import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {boundedNativeWorkerRequest,createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const version='a'.repeat(64);
const bytes=new TextEncoder().encode('%PDF-1.7\nordinary fixture');
const text='Wipe down the affected chamber area using a water-dampened HT1234 UltraSOLV sponge';
const localized='用水沾濕的無塵清潔海綿（UltraSOLV HT1234）擦拭 Chamber 受影響的區域。';
const [before,after]=localized.split('HT1234');
const box={text:text.split(' UltraSOLV')[0],x:20,y:50,w:40,h:11};
const input={source:bytes,sourceSha:sha(bytes),plan:{pageNumber:1,pageCount:2,source:text,localized,
 unit:{text,boxes:[box,{...box,text:'UltraSOLV sponge',y:39}]},code:'HT1234',scope:[15,34,90,65],markedPath:20,
 placement:{x:20,y:50,size:10},segments:[{text:before,role:'body'},{text:'HT1234',role:'markedSku'},{text:after,role:'body'}]},allPageUnits:[{text,boxes:[box,{...box,text:'UltraSOLV sponge',y:39}]}]};
const out=new TextEncoder().encode('%PDF-1.7\nordinary staged fixture');
const fakeChannel=()=>({port1:{close(){this.closed=true;},start(){}},port2:{close(){this.closed=true;}}});
test('snapshot strips nonprotocol fields and rejects oversized, wrong candidate or other coordinates',()=>{
 const proposed={...input,plan:{...input.plan,userSecret:'never transfer'},userSecret:'no'};
 const first=boundedNativeWorkerRequest(proposed,version);
 assert.ok(first);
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
