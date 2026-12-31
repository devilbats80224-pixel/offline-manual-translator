import test from 'node:test';import assert from 'node:assert/strict';import {gzipSync} from 'node:zlib';
import {openOCR} from '../src/ocr-engine.mjs';
test('concurrent local OCR workers share one immutable package while modes and lifecycle stay independent',async()=>{
 let reads=0,created=0,revoked=0,terminated=0;const modes=[],urls=[],oldDocument=globalThis.document,oldEngine=globalThis.Tesseract,oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
 const fixture=gzipSync('local fake OCR code').toString('base64');
 globalThis.document={querySelector(selector){if(selector==='meta[name="paperflow-shared-runtime"]')return null;assert.match(selector,/^script\[data-ocr="(?:eng\.gz|core\.js|worker\.js)"\]$/u);reads++;return {textContent:fixture};}};
 URL.createObjectURL=blob=>{assert.ok(blob.size>0);return 'blob:fixture/'+(++created);};
 URL.revokeObjectURL=()=>{revoked++;};
 globalThis.Tesseract={async createWorker(_,__,opts){const id=urls.length;urls.push(opts.workerPath);return {async setParameters(p){modes.push([id,p.tessedit_pageseg_mode]);},async recognize(){return {data:{blocks:[]}};},async terminate(){terminated++;}};}};
 try{
  const [a,b]=await Promise.all([openOCR(),openOCR()]);assert.equal(reads,3);assert.equal(created,1);assert.equal(urls[0],urls[1]);await Promise.all([a.recognize({},7),b.recognize({},11)]);assert.deepEqual(modes.sort(),[[0,7],[1,11]]);
  await a.close();assert.equal(revoked,0);await b.close();await Promise.resolve();assert.equal(revoked,1);assert.equal(terminated,2);
  const c=await openOCR();assert.equal(created,2);await c.close();await Promise.resolve();assert.equal(revoked,2);
 }finally{globalThis.document=oldDocument;globalThis.Tesseract=oldEngine;URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;}
});
