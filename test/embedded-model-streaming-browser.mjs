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
// Same visible page with different metadata must still reuse the genuine pixel
// alias after the normal package tail arrives (not bypass the existing proof).
const repackedDoc=await PDFDocument.load(pdf);repackedDoc.setTitle('Alternate PDF metadata only');
const repacked=Buffer.from(await repackedDoc.save());assert.notEqual(Buffer.compare(pdf,repacked),0);

const html=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
// Derive the interrupted transport from the actual selected package's
// model resource, not the retired Marian/ONNX-only resource names.
const marker=name=>'<script type="application/octet-stream" data-resource="'+name+'"',modelName=html.indexOf(marker('mozilla-model'))>=0?'mozilla-model':'onnx/encoder_model_quantized.onnx',nextName=modelName==='mozilla-model'?'mozilla-lex':'onnx/decoder_model_merged_quantized.onnx';
const modelAt=html.indexOf(marker(modelName)),contentAt=html.indexOf('>',modelAt)+1,chunkEnd=html.indexOf('</script>',contentAt),nextAt=html.indexOf(marker(nextName));
assert.ok(modelAt>0&&contentAt>modelAt&&chunkEnd>contentAt&&nextAt>chunkEnd,'current packaged model and later required asset');
const cut=contentAt+Math.floor((chunkEnd-contentAt)/2);
assert.ok(cut>contentAt&&cut<chunkEnd&&cut<nextAt,'actual partial model chunk, later asset not yet received');
const modelSelector='script[data-resource="'+modelName+'"]',nextSelector='script[data-resource="'+nextName+'"]';
function aliasCount(){
 const k='paperflow.private-repeat.v1',e=localStorage.getItem('paperflow.private-repeat-cleared.v1'),r=JSON.parse(localStorage.getItem(k+(e?':'+e:''))??'null');
 return (r?.rows??[]).reduce((n,x)=>n+(x.aliases?.length??0),0);
}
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
let b;
try{
 b=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await b.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 const blocked=[];
 await c.route(/^https?:/u,r=>new URL(r.request().url()).origin===base?r.continue():(blocked.push(r.request().method()),r.abort()));
 await c.addInitScript(()=>{
  const Native=globalThis.Worker;
  globalThis.offlineOwners=0;
  globalThis.Worker=class extends Native{
   constructor(url,options){super(url,options);if(/^offline-translation/u.test(options?.name??''))globalThis.offlineOwners++;}
  };
 });
 const host=await c.newPage();
 await host.goto(base+(direct?'/model':'/frame'),{waitUntil:'commit'});
 const app=direct?host:host.frameLocator('#app');
 await app.locator("#status").waitFor({state:"attached",timeout:18000});

 const frame=host.frames().find(f=>f.url()===base+'/model');
 assert.ok(frame);
 await frame.waitForFunction(selector=>document.querySelector(selector)?.textContent.length>0,modelSelector,{timeout:18000});
 await app.locator('#file').setInputFiles({name:'new-local-prose.pdf',mimeType:'application/pdf',buffer:pdf},{timeout:18000});
 // Force the exact failure window: the first model element is present but
 // incomplete, the second is absent, and PDF processing has requested a model.
 await expect.poll(()=>frame.evaluate(()=>globalThis.offlineOwners>0||document.querySelector('#status')?.dataset.enginePhase==='waiting-for-package'),{timeout:18000}).toBe(true);
 assert.equal(await frame.evaluate(selector=>!document.querySelector(selector),nextSelector),true);
 assert.equal(await frame.evaluate(()=>globalThis.offlineOwners),0,'model must not start while the HTTP stream is paused inside embedded model bytes');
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
  // Wait for the real previous visual alias, making this regression
  // deterministic instead of racing the asynchronous post-preview save.
  await expect.poll(()=>frame.evaluate(aliasCount),{timeout:18000}).toBeGreaterThan(0);
  await host.close();
  assert.equal(c.pages().length,0,'positive page must release resources before the cold negative case');
  const n=await c.newPage();
  await n.goto(base+'/model',{waitUntil:'commit'});
  await n.locator('#status').waitFor({state:'attached',timeout:18000});
  await n.waitForFunction(selector=>document.querySelector(selector)?.textContent.length>0,modelSelector,{timeout:18000});
  await n.locator('#file').setInputFiles({name:'truncated-package.pdf',mimeType:'application/pdf',buffer:truncated});
  await expect(n.locator('#status')).toHaveAttribute('data-repeat-visual-gate','waiting',{timeout:18000});
  await expect(n.locator('#status')).toHaveAttribute('data-engine-phase','waiting-for-package',{timeout:18000});
  assert.equal(await n.evaluate(()=>document.readyState==='loading'&&!document.querySelector('template[data-translation-assets-ready]')),true);
  assert.equal(await n.evaluate(()=>globalThis.offlineOwners),0);
  reply.end(); // successful HTTP completion with incomplete HTML, no marker
  try{await expect(n.locator('#status')).toContainText('離線翻譯模型尚未完整讀入',{timeout:15000});}
  catch(error){
   // Closed state-only diagnostics: distinguish parser closure from
   // incomplete network receipt, without logging document/model contents.
   console.log(JSON.stringify({stage:'truncated-package-state',...await n.evaluate(selector=>({readyState:document.readyState,marker:!!document.querySelector('template[data-translation-assets-ready]'),laterRequiredModelAssetPresent:!!document.querySelector(selector),workers:globalThis.offlineOwners}),nextSelector)}));
   throw error;
  }
  assert.equal(await n.evaluate(()=>globalThis.offlineOwners),0);
  assert.equal(await n.locator('#results [data-side=translation]').count(),0);
  assert.deepEqual(blocked,[]);
  await n.close();
  const valid=await c.newPage();
  await valid.goto(base+'/model',{waitUntil:'commit'});
  await valid.locator('#status').waitFor({state:'attached',timeout:18000});
  await valid.waitForFunction(selector=>document.querySelector(selector)?.textContent.length>0,modelSelector,{timeout:18000});
  await valid.locator('#file').setInputFiles({name:'metadata-only-variant.pdf',mimeType:'application/pdf',buffer:repacked});
  await expect(valid.locator('#status')).toHaveAttribute('data-repeat-visual-gate','waiting',{timeout:18000});
  assert.equal(await valid.evaluate(()=>globalThis.offlineOwners),0);
  reply.end(html.subarray(cut));
  await expect(valid.locator('#status')).toHaveAttribute('data-repeat-visual-gate','ready',{timeout:18000});
  await expect(valid.locator('#results [data-side=translation]').first()).toContainText(/貓.*牛奶/u,{timeout:45000});
  await expect(valid.locator('#status')).toContainText('已沿用',{timeout:15000});
  assert.equal(await valid.evaluate(()=>globalThis.offlineOwners),0,'same visible page uses the original validated pixel alias without model');
  assert.deepEqual(blocked,[]);
  await valid.close();
 }
 console.log('partially received app waits, then performs real model inference and renders Chinese with no network: '+profile);
}finally{reply?.destroy();await b?.close();server.closeAllConnections();server.close();}
