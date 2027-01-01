import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {fileURLToPath} from 'node:url';

// Focused real HTML parser + worker package seam, no full app/model build.
// The synthetic worker has no OCR engine and processes no document.
const src=fileURLToPath(new URL('../src/',import.meta.url));
const bundle=(await build({stdin:{contents:`import {openOCR} from './ocr-engine.mjs';
import {readOCRFailure} from './ocr-first-failure.mjs';
window.state={phase:'waiting',opens:0,started:performance.now()};
openOCR().then(async w=>{await w.close();Object.assign(state,{phase:'done',ended:performance.now()});},
e=>Object.assign(state,{phase:'failed',ended:performance.now(),failure:readOCRFailure(e)}));`,resolveDir:src},bundle:true,write:false,format:'iife',platform:'browser'})).outputFiles[0].text;
const prefix='<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\' blob:;worker-src blob:;connect-src \'none\'"></head><body><script>'+bundle.replace(/<\/script/giu,'<\\/script')+'</script>';
const frontend='<script>window.Tesseract={async createWorker(_lang,_mode,options){state.opens++;const w=new Worker(options.workerPath);await new Promise((resolve,reject)=>{w.addEventListener("message",e=>e.data==="synthetic-local-worker"?resolve():reject(Error("unexpected")), {once:true});w.addEventListener("error",reject,{once:true});});return {async terminate(){w.terminate();}};}};</script>';
const tag=(name,bytes)=>'<script type="application/octet-stream" data-ocr="'+name+'">'+bytes.toString('base64')+'</script>';
const packed=tag('eng.gz',Buffer.from('synthetic'))+tag('core.js',gzipSync('/* synthetic core */'))+tag('worker.js',gzipSync('postMessage("synthetic-local-worker");'));
const end='<template data-ocr-assets-ready></template>',tails=new Map();
const server=createServer((req,res)=>{if(req.method!=='GET'||!['/ready','/truncated','/incomplete'].includes(req.url)){res.writeHead(404).end();return;}res.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});res.write(prefix);tails.set(req.url,res);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({serviceWorkers:'block'}),outside=[];
 await ctx.route(/^https?:/u,r=>new URL(r.request().url()).origin===origin&&r.request().method()==='GET'?r.continue():(outside.push(r.request().method()),r.abort()));
 const run=async(path,tail,expected,preMarker=false)=>{
  const p=await ctx.newPage();try{
   await p.goto(origin+path,{waitUntil:'commit'});await p.waitForFunction(()=>window.state?.phase==='waiting');
   const before=await p.evaluate(()=>({...state,readyState:document.readyState,frontend:!!globalThis.Tesseract,marker:!!document.querySelector('template[data-ocr-assets-ready]')}));
   assert.equal(before.readyState,'loading');assert.equal(before.opens,0);assert.equal(before.frontend,false);assert.equal(before.marker,false);
   assert.ok(tails.get(path));
   if(preMarker){
    tails.get(path).write(frontend+packed);await p.waitForFunction(()=>!!globalThis.Tesseract&&!!document.querySelector('script[data-ocr="worker.js"]'));
    assert.deepEqual(await p.evaluate(()=>[state.phase,state.opens,!!document.querySelector('template[data-ocr-assets-ready]')]),['waiting',0,false]);
   }
   tails.get(path).end(tail+'</body></html>');
   await p.waitForFunction(()=>['done','failed'].includes(state.phase));
   const result=await p.evaluate(()=>({...state,elapsedMs:state.ended-state.started}));
   assert.equal(result.phase,expected==='done'?'done':'failed');
   assert.equal(result.opens,expected==='done'?1:0);
   if(expected!=='done')assert.equal(result.failure?.stage,expected);
   return {path,before,result};
  }finally{await p.close();}
 };
 const results=[await run('/ready',end,'done',true),await run('/truncated','','frontend-unavailable'),await run('/incomplete',frontend+end,'embedded-package')];
 assert.deepEqual(outside,[]);console.log(JSON.stringify({outside:outside.length,results}));
}finally{await browser?.close();for(const r of tails.values())r.destroy();server.closeAllConnections();server.close();}
