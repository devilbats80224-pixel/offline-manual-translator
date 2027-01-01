import test from 'node:test';
import assert from 'node:assert/strict';
import {waitForPackedOCR} from '../src/embedded-ocr-package.mjs';
function fixture(){
 const doc=new EventTarget(),nodes=new Map();
 let mutation,clean=0;
 Object.assign(doc,{readyState:'loading',body:{},querySelector:k=>nodes.get(k)});
 class Observe {
  constructor(callback){mutation=callback;}
  observe(){}
  disconnect(){clean++;}
 }
 return {doc,nodes,Observe,mutate:()=>mutation(),clean:()=>clean};
}
test('waits for packaged OCR end marker even when all partial elements exist',async()=>{
 const f=fixture();
 const saved=globalThis.Tesseract;
 try{
  globalThis.Tesseract={createWorker(){}};
  let ready=false;
  const pending=waitForPackedOCR(f).then(()=>{ready=true;});
  for(const n of ['eng.gz','core.js','worker.js'])f.nodes.set('script[data-ocr="'+n+'"]',{textContent:'some bytes'});
  f.mutate();await Promise.resolve();
  assert.equal(ready,false);
  f.nodes.set('template[data-ocr-assets-ready]',{});
  f.mutate();await pending;assert.equal(ready,true);assert.equal(f.clean(),1);
 } finally{globalThis.Tesseract=saved;}
});
test('rejects truncated packages and releases shared pending wait on pagehide without starting OCR',async()=>{
 const f=fixture(),p=waitForPackedOCR(f);
 f.doc.readyState='interactive';f.doc.dispatchEvent(new Event('DOMContentLoaded'));
 await assert.rejects(p,{name:'NotFoundError'});assert.equal(f.clean(),1);
 const g=fixture();g.doc.defaultView=new EventTarget();const a=waitForPackedOCR(g),b=waitForPackedOCR(g);assert.equal(a,b);
 g.doc.defaultView.dispatchEvent(new Event('pagehide'));await assert.rejects(a,{name:'AbortError'});await assert.rejects(b,{name:'AbortError'});assert.equal(g.clean(),1);
});
test('default readiness shares one parser observer and does not impose a transfer clock',async()=>{
 const f=fixture(),saved=globalThis.Tesseract,realTimer=globalThis.setTimeout;
 globalThis.Tesseract={createWorker(){}};
 try{
  globalThis.setTimeout=()=>assert.fail('asset readiness has no elapsed-time authority');
  const a=waitForPackedOCR(f),b=waitForPackedOCR(f);
  assert.equal(a,b,'ordinary and SOP callers share the actual document wait');
  for(const n of ['eng.gz','core.js','worker.js'])f.nodes.set('script[data-ocr="'+n+'"]',{textContent:'complete bytes'});
  f.nodes.set('template[data-ocr-assets-ready]',{});f.mutate();
  await Promise.all([a,b]);assert.equal(f.clean(),1);
 }finally{globalThis.setTimeout=realTimer;globalThis.Tesseract=saved;}
});
