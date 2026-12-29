import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const profile=process.argv[2]??'desktop';
const ios=profile==='ios-webkit',direct=process.argv[3]==='direct';
const document=await PDFDocument.create(),page=document.addPage([650,220]);
page.drawText('The cat drinks milk near the window.',{x:54,y:140,size:14,font:await document.embedFont(StandardFonts.Helvetica)});
const pdf=Buffer.from(await document.save());
// Cold failure must be a different source, not a renamed exact translation from
// the positive tab, which the same-origin history should reopen without a worker.
const truncatedDoc=await PDFDocument.create(),truncatedPage=truncatedDoc.addPage([650,220]);
truncatedPage.drawText('The puppy sleeps near the window.',{x:54,y:140,size:14,font:await truncatedDoc.embedFont(StandardFonts.Helvetica)});
const truncated=Buffer.from(await truncatedDoc.save());
assert.notEqual(Buffer.compare(pdf,truncated),0);

const html=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
const encoder=html.indexOf('data-resource="onnx/encoder_model_quantized.onnx"');
const cut=encoder+8*1024*1024;
assert.ok(encoder>0&&cut<html.indexOf('data-resource="onnx/decoder_model_merged_quantized.onnx"'));
let reply;
const server=createServer((q,r)=>{
 if(q.method!=='GET')return r.writeHead(404).end();
 if(q.url==='/frame')return r.writeHead(200,{'content-type':'text/html'}).end('<html><body><iframe id="app" src="/model"></iframe></body></html>');
 if(q.url!=='/model')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});
 r.write(html.subarray(0,cut));reply=r;
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
function readProbe(){
 let rows=0,aliases=0,storageReadable=false;try{const k='paperflow.private-repeat.v1',e=localStorage.getItem('paperflow.private-repeat-cleared.v1'),r=JSON.parse(localStorage.getItem(k+(e?':'+e:''))??'null');rows=r?.rows?.length??0;aliases=(r?.rows??[]).reduce((n,x)=>n+(x.aliases?.length??0),0);storageReadable=true;}catch{}
 const status=document.querySelector('#status'),note=document.querySelector('#repeat-note')?.textContent??'';
 return {readyState:document.readyState,marker:!!document.querySelector('template[data-translation-assets-ready]'),status:status?.textContent,enginePhase:status?.dataset.enginePhase??null,visualProbeEntered:note.includes('正在比對頁面內容'),repeatRows:rows,repeatAliases:aliases,storageReadable,owners:globalThis.offlineOwners,diagnostic:globalThis.streamDiagnostic};
}
let b;
try{
 b=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await b.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 const blocked=[];
 await c.route(/^https?:/u,r=>new URL(r.request().url()).origin===base?r.continue():(blocked.push(r.request().method()),r.abort()));
 await c.addInitScript(()=>{
  const Native=globalThis.Worker;
  globalThis.offlineOwners=0;
  globalThis.streamDiagnostic={rafRequested:0,rafInvoked:0,workerCreated:0};
  const raf=globalThis.requestAnimationFrame.bind(globalThis);
  globalThis.requestAnimationFrame=callback=>{globalThis.streamDiagnostic.rafRequested++;return raf(t=>{globalThis.streamDiagnostic.rafInvoked++;callback(t);});};
  globalThis.Worker=class extends Native{
   constructor(url,options){super(url,options);globalThis.streamDiagnostic.workerCreated++;if(/^offline-translation/u.test(options?.name??''))globalThis.offlineOwners++;}
  };
 });
 const host=await c.newPage();
 await host.goto(base+(direct?'/model':'/frame'),{waitUntil:'commit'});
 const app=direct?host:host.frameLocator('#app');
 await app.locator("#status").waitFor({state:"attached",timeout:18000});

 const frame=host.frames().find(f=>f.url()===base+'/model');
 assert.ok(frame);
 await frame.waitForFunction(()=>document.querySelector('script[data-resource="onnx/encoder_model_quantized.onnx"]')?.textContent.length>1_000_000,null,{timeout:18000});
 await app.locator('#file').setInputFiles({name:'new-local-prose.pdf',mimeType:'application/pdf',buffer:pdf},{timeout:18000});
 // Force the exact failure window: the first ONNX element is present but
 // incomplete, the second is absent, and PDF processing has requested a model.
 await expect.poll(()=>frame.evaluate(()=>globalThis.offlineOwners>0||document.querySelector('#status')?.dataset.enginePhase==='waiting-for-package'),{timeout:18000}).toBe(true);
 assert.equal(await frame.evaluate(()=>!document.querySelector('script[data-resource="onnx/decoder_model_merged_quantized.onnx"]')),true);
 assert.equal(await frame.evaluate(()=>globalThis.offlineOwners),0,'model must not start while the HTTP stream is paused inside embedded ONNX');
 reply.end(html.subarray(cut));
 await expect(app.locator('#results [data-side=translation]').first()).toContainText(/貓.*牛奶/u,{timeout:45000});
 await expect(app.locator('#pdf-compare-stage')).toHaveAttribute('data-ready','true',{timeout:15000});
 assert.equal(await frame.evaluate(()=>globalThis.offlineOwners),1,'one real local worker must infer the recovered translation');
 assert.deepEqual(blocked,[]);
 if(!direct){
  // Both cases are cold page loads, not a two-live-document stress test. The
  // positive real preview/session is fully asserted above. Release its model
  // worker and PDF resources before exercising the truncated stream, while
  // retaining the same browser context and its persisted origin history.
  console.log(JSON.stringify({probe:'positive-before-close',receipt:await frame.evaluate(readProbe)}));
  await host.close();
  assert.equal(c.pages().length,0,'positive page must release resources before the cold negative case');
  const n=await c.newPage();
  await n.goto(base+'/model',{waitUntil:'commit'});
  await n.locator('#status').waitFor({state:'attached',timeout:18000});
  await n.waitForFunction(()=>document.querySelector('script[data-resource="onnx/encoder_model_quantized.onnx"]')?.textContent.length>1_000_000,null,{timeout:18000});
  await n.locator('#file').setInputFiles({name:'truncated-package.pdf',mimeType:'application/pdf',buffer:truncated});
  try{await expect(n.locator('#status')).toHaveAttribute('data-engine-phase','waiting-for-package',{timeout:18000});}
  catch(error){console.log(JSON.stringify({probe:'negative-timeout',receipt:await n.evaluate(readProbe)}));throw error;}
  console.log(JSON.stringify({probe:'negative-ready',receipt:await n.evaluate(readProbe)}));
  reply.end(); // successful HTTP completion with incomplete HTML, no marker
  await expect(n.locator('#status')).toContainText('離線翻譯模型尚未完整讀入',{timeout:15000});
  assert.equal(await n.evaluate(()=>globalThis.offlineOwners),0);
  assert.equal(await n.locator('#results [data-side=translation]').count(),0);
  assert.deepEqual(blocked,[]);
  await n.close();
 }
 console.log('partially received app waits, then performs real model inference and renders Chinese with no network: '+profile);
}finally{reply?.destroy();await b?.close();server.closeAllConnections();server.close();}
