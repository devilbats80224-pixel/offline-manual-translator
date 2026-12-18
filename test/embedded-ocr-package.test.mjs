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
test('rejects truncated and stalled packages without starting OCR',async()=>{
 const f=fixture(),p=waitForPackedOCR(f);
 f.doc.readyState='interactive';f.doc.dispatchEvent(new Event('DOMContentLoaded'));
 await assert.rejects(p,{name:'NotFoundError'});assert.equal(f.clean(),1);
 const g=fixture();await assert.rejects(waitForPackedOCR({...g,deadline:10}),{name:'NotFoundError'});assert.equal(g.clean(),1);
});
