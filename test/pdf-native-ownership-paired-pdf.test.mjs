import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Worker} from 'node:worker_threads';
import {PDFDocument,rgb} from 'pdf-lib';
import {makeNativeWorkerBrowserFixture,nativeWorkerFixturePlan} from './native-worker-browser-fixture.mjs';
import {produceLocalNativeReplacement} from '../src/pdf-native-local-provider.mjs';
import {createNativeOwnershipChild} from '../src/pdf-native-ownership-parallel.mjs';
import {provePdfInkScalePartition} from '../src/pdf-native-paint-oracle.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),version='a'.repeat(64);
const entry=import.meta.resolve('../src/pdf-native-ownership-parallel.mjs');
const oracle=import.meta.resolve('../src/pdf-native-paint-oracle.mjs');
const workerCode=`
 const {workerData,parentPort}=require('node:worker_threads');
 (async()=>{
  const [{serveNativeOwnershipChild},{provePdfInkScalePartition},{createCanvas},{getDocument}]=await Promise.all([
   import(workerData.entry),import(workerData.oracle),import('@napi-rs/canvas'),import('pdfjs-dist/legacy/build/pdf.mjs'),
  ]);
  if(!serveNativeOwnershipChild(workerData.port,workerData.version,args=>provePdfInkScalePartition({...args,
    open:data=>getDocument({data}),createCanvas},'child')))throw Error('no private proof port');
  parentPort.postMessage('ready');
 })().catch(e=>{throw e;});
`;
async function childSession(){
 const pair=new MessageChannel();
 const worker=new Worker(workerCode,{eval:true,workerData:{entry,oracle,version,port:pair.port2},transferList:[pair.port2]});
 const ready=new Promise((ok,bad)=>{worker.once('message',ok);worker.once('error',bad);});
 const client=createNativeOwnershipChild(pair.port1,version);
 return {ready,client,async close(){client.close();await worker.terminate();}};
}

test('real isolated desktop sibling retains exact final PDF and five-scale proof chain',async t=>{
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without the optional native test canvas');return;}
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const createCanvas=(w,h)=>{const c=canvas.createCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})),()=>fn(null));return c;};
 const HostDate=globalThis.Date;
 const worker=await childSession();
 try{
  globalThis.Date=class extends HostDate{constructor(...a){super(...(a.length?a:[1735689600000]));}};
  const source=Uint8Array.from(await makeNativeWorkerBrowserFixture()),sourceSha=sha(source);
  const intent={source,sourceSha,...nativeWorkerFixturePlan(),OPS,createCanvas,open:(data,options={})=>getDocument({data,...options})};
  const before=await produceLocalNativeReplacement(intent);assert.ok(before);
  await worker.ready;
  const phases=[];
  const after=await produceLocalNativeReplacement({...intent,ownershipChild:worker.client,onPhase:s=>phases.push(s)});
  assert.ok(after);assert.ok(phases.includes('omission-two-lanes'));
  assert.deepEqual(after.proofs,before.proofs);
  assert.deepEqual(after.read('export'),before.read('export'));
  assert.equal(after.binding.finalSha,before.binding.finalSha);
 }finally{globalThis.Date=HostDate;await worker.close();}
});

test('fresh independent foreign ink fails both partitions before any five-scale proof',async t=>{
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without the optional native test canvas');return;}
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 async function pdf(kind,wrong=false){
  const d=await PDFDocument.create(),p=d.addPage([50,38]);d.setTitle(kind);
  if(kind==='source'||kind==='owned')p.drawRectangle({x:10,y:10,width:10,height:5,color:rgb(0,0,.8)});
  if(kind!=='owned')p.drawRectangle({x:wrong?31:30,y:23,width:9,height:5,color:rgb(0,0,0)});
  return d.save({useObjectStreams:false});
 }
 const [source,owned,omitted,retained]=await Promise.all(['source','owned','omitted','retained'].map(v=>pdf(v)));
 const sourceRect=[9,9,22,17],binding={sourceSha:sha(source),draftSha:sha(omitted),pageNumber:1,groupSha:'a'.repeat(64)};
 const good={source,owned,omitted,retained,binding,sourceRect};
 const wrong=await pdf('omitted',true);
 const bad={...good,omitted:wrong,binding:{...binding,draftSha:sha(wrong)}};
 const child=await childSession(),valid=await childSession();
 try{
  await Promise.all([child.ready,valid.ready]);
  assert.equal(await provePdfInkScalePartition({...bad,open:data=>getDocument({data}),createCanvas:canvas.createCanvas},'owner'),null);
  assert.equal(await child.client.run(bad),null);
  assert.deepEqual((await valid.client.run(good))?.map(r=>r.scale),[1,5]);
  assert.equal(await valid.client.run(good),null,'the same child/port is never reused');
 }finally{await Promise.all([child.close(),valid.close()]);}
});

// The actual producer must retain only its independently built reference PDF
// bytes; generic claims, stale signal and repeated use cannot obtain a lease.
test('real source-bound omission installs one fractional reference lease and rejects a different signal',async t=>{
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without the optional native test canvas');return;}
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {deriveBrowserNativeRow}=await import('../src/pdf-native-browser-transcript.mjs');
 const {stageNativeInkGroupWithPdfJs,takeNativeFractionalReferences,releaseNativeFractionalReferences}=await import('../src/pdf-native-group-stage.mjs');
 const {releasePreparedNativeReferencePages,takePreparedNativeReferencePage}=await import('../src/pdf-native-paint-oracle.mjs');
 const {openNativePageSource,writeNativeStageOmission,buildNativeOwnershipPlanes}=await import('../src/pdf-native-reopen-bridge.mjs');
 const {rereadNativeOmission}=await import('../src/pdf-native-browser-readback.mjs');
 const source=Uint8Array.from(await makeNativeWorkerBrowserFixture()),sourceSha=sha(source),{plan,allPageUnits}=nativeWorkerFixturePlan();
 const open=(data,options={})=>getDocument({data,...options}),createCanvas=canvas.createCanvas;
 const native=await deriveBrowserNativeRow({source,sourceSha,plan,allPageUnits,open,createCanvas,OPS});assert.ok(native);
 const {proof,underline}=native,profile={sourceSha,pageNumber:plan.pageNumber,streamRef:proof.streamRef,receipt:{...proof.receipt,underline:underline.underline},native:proof.native,graphics:proof.graphics,nearby:proof.nearby,nativeUnderline:underline.nativeUnderline};
 // A real production native original/draft readback plus actual five-scale
 // paint proof is required; this fixture needs no opaque foreground itself.
 const make=async signal=>stageNativeInkGroupWithPdfJs({source,profile,open,createCanvas,signal,keepFractionalReferences:true,paperWitness:{check:()=>true},readers:{
  async inspectOriginal({pdfBytes,pageNumber}){const original=await openNativePageSource(pdfBytes,pageNumber);return original?{sourceSha:original.sourceSha,pageNumber,streamRef:original.streamRef,decodedBytes:original.decodedBytes}:null;},
  writeIsolated:({pdfBytes,replacement,decodedSha})=>writeNativeStageOmission({source:pdfBytes,profile,replacement,decodedSha}),
  async inspectDraft({pdfBytes,pageNumber,streamRef}){const draft=await openNativePageSource(pdfBytes,pageNumber),seen=await rereadNativeOmission({sourcePdf:source,draftPdf:pdfBytes,plan,open,signal});return draft&&seen?{...seen,sourceSha,pageNumber,streamRef,draftSha:draft.sourceSha,decodedSha:draft.decodedSha}:null;}
 }});
 const controller=new AbortController(),signal=controller.signal;
 for(const stale of [false,true]){const proof=await make(signal);assert.ok(proof);let refs;
  try{const opts={profile,binding:proof.binding,signal,open,createCanvas};refs=await takeNativeFractionalReferences(proof,{...opts,signal:stale?new AbortController().signal:signal});
   if(stale)assert.equal(refs,null);else{assert.ok(refs?.prepared);const fresh=await buildNativeOwnershipPlanes({source,profile,binding:proof.binding});assert.ok(fresh);
    // pdf-lib metadata may include timestamps; decoded reference content,
    // exact original source scope and fresh native rendering remain required.
    for(const k of ['owned','retained']){const cached=await openNativePageSource(refs[k],plan.pageNumber),rebuilt=await openNativePageSource(fresh[k],plan.pageNumber);assert.ok(cached&&rebuilt);assert.equal(cached.decodedSha,rebuilt.decodedSha);assert.equal(cached.rawText,rebuilt.rawText);}
    for(const role of ['owned','omitted','retained']){const bytes=role==='omitted'?proof.bytes:refs[role];const item=await takePreparedNativeReferencePage(refs.prepared,{...opts,role,bytes,scope:profile.receipt.sourceRect,pageNumber:profile.pageNumber,pageCount:1});assert.ok(item,role);}
   }
   assert.equal(await takeNativeFractionalReferences(proof,opts),null);
  }finally{if(refs?.prepared)await releasePreparedNativeReferencePages(refs.prepared);await releaseNativeFractionalReferences(proof);}
 }
});
