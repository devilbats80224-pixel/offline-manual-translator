import test from 'node:test';import assert from 'node:assert/strict';import {gzipSync} from 'node:zlib';
import {openOCR} from '../src/ocr-engine.mjs';
test('concurrent local OCR workers share one immutable package while modes and lifecycle stay independent',async()=>{
 let reads=0,created=0,revoked=0,terminated=0;const modes=[],urls=[],oldDocument=globalThis.document,oldEngine=globalThis.Tesseract,oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
 const fixture=gzipSync('local fake OCR code').toString('base64');
 globalThis.document={readyState:'complete',querySelector(selector){if(selector==='meta[name="paperflow-shared-runtime"]')return null;if(selector==='template[data-ocr-assets-ready]')return {};assert.match(selector,/^script\[data-ocr="(?:eng\.gz|core\.js|worker\.js)"\]$/u);reads++;return {textContent:fixture};}};
 URL.createObjectURL=blob=>{assert.ok(blob.size>0);return 'blob:fixture/'+(++created);};
 URL.revokeObjectURL=()=>{revoked++;};
 globalThis.Tesseract={async createWorker(_,__,opts){const id=urls.length;urls.push(opts.workerPath);return {async setParameters(p){modes.push([id,p.tessedit_pageseg_mode]);},async recognize(){return {data:{blocks:[]}};},async terminate(){terminated++;}};}};
 try{
  const [a,b]=await Promise.all([openOCR(),openOCR()]);assert.equal(reads,6);assert.equal(created,1);assert.equal(urls[0],urls[1]);await Promise.all([a.recognize({},7),b.recognize({},11)]);assert.deepEqual(modes.sort(),[[0,7],[1,11]]);
  await a.close();assert.equal(revoked,0);await b.close();await Promise.resolve();assert.equal(revoked,1);assert.equal(terminated,2);
  const c=await openOCR();assert.equal(created,2);await c.close();await Promise.resolve();assert.equal(revoked,2);
 }finally{globalThis.document=oldDocument;globalThis.Tesseract=oldEngine;URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;}
});

test('ordinary standalone OCR waits for genuinely complete streamed assets before opening any worker',async()=>{
 const oldDocument=globalThis.document,oldEngine=globalThis.Tesseract,oldObserve=globalThis.MutationObserver;
 const {readOCRFailure}=await import('../src/ocr-first-failure.mjs');
 const doc=new EventTarget(),nodes=new Map(),fixture=gzipSync('local fake OCR code').toString('base64');
 Object.assign(doc,{readyState:'loading',body:{},querySelector:s=>nodes.get(s)??null});
 let mutate,opens=0,clean=0,terminal=false;
 globalThis.document=doc;delete globalThis.Tesseract;
 globalThis.MutationObserver=class {constructor(fn){mutate=fn;}observe(){}disconnect(){clean++;}};
 try{
  const pending=openOCR().then(worker=>{terminal=true;return worker;},error=>{terminal=true;return error;});
  await Promise.resolve();await Promise.resolve();assert.equal(terminal,false,'parser still loading; no premature frontend-unavailable');
  globalThis.Tesseract={async createWorker(){opens++;return {async terminate(){}};}};
  for(const n of ['eng.gz','core.js','worker.js'])nodes.set('script[data-ocr="'+n+'"]',{textContent:fixture});
  mutate();await Promise.resolve();assert.equal(opens,0);assert.equal(terminal,false);
  nodes.set('template[data-ocr-assets-ready]',{});mutate();
  const worker=await pending;assert.equal(readOCRFailure(worker),null);assert.equal(opens,1);assert.equal(clean,1);await worker.close();
 }finally{globalThis.document=oldDocument;globalThis.Tesseract=oldEngine;globalThis.MutationObserver=oldObserve;}
});

test('ordinary standalone OCR terminates on true incomplete package boundaries and retains closed cause',async()=>{
 const oldDocument=globalThis.document,oldEngine=globalThis.Tesseract,oldObserve=globalThis.MutationObserver;
 const {readOCRFailure}=await import('../src/ocr-first-failure.mjs');
 let mutate,opens=0,clean=0;
 globalThis.MutationObserver=class {constructor(fn){mutate=fn;}observe(){}disconnect(){clean++;}};
 const make=()=>{const doc=new EventTarget(),nodes=new Map();Object.assign(doc,{readyState:'loading',body:{},querySelector:s=>nodes.get(s)??null});globalThis.document=doc;return {doc,nodes};};
 try{
  delete globalThis.Tesseract;
  let f=make(),pending=openOCR();
  f.doc.readyState='interactive';f.doc.dispatchEvent(new Event('readystatechange'));
  await assert.rejects(pending,e=>readOCRFailure(e)?.stage==='frontend-unavailable');
  f=make();globalThis.Tesseract={async createWorker(){opens++;throw Error('must not open');}};
  pending=openOCR();f.nodes.set('template[data-ocr-assets-ready]',{});mutate();
  await assert.rejects(pending,e=>readOCRFailure(e)?.stage==='embedded-package');assert.equal(opens,0);
  assert.equal(clean,2);
 }finally{globalThis.document=oldDocument;globalThis.Tesseract=oldEngine;globalThis.MutationObserver=oldObserve;}
});
