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
