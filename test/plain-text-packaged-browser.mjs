import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openUtility,readTestWorkflowState} from './open-advanced.mjs';

const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit';
const original=Buffer.from('\uFEFF  Wafer\t\r\n\r\n既有中文\nChamber\r\n','utf8');
// Ordinary glossary terms are translated to Chinese without English echoes.
// Preserve the original BOM and exact whitespace/line separators.
const expected=Buffer.from('\uFEFF  晶圓\t\r\n\r\n既有中文\n腔室\r\n','utf8');
const serve=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
serve.listen(0,'127.0.0.1');await once(serve,'listening');
const origin='http://127.0.0.1:'+serve.address().port+'/';
let browser,context;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},acceptDownloads:true,serviceWorkers:'block'});
 const requests=[],errors=[];
 await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===origin?r.continue():(requests.push(r.request().url()),r.abort()));
 await installFixtureTranslationReply(context);
 await context.addInitScript(()=>{
  // Isolated local model boot fixture, not an inference-quality assertion.
  // Actual parser, built-in terminology, auto workflow, preview, download,
  // IndexedDB history, format recreation and errors all remain unmodified.
  Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  window.__txtWorkerCalls=0;
  const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...a){
   const reply=globalThis.fixtureTranslationReply(m,text=>{window.__txtWorkerCalls++;return text==='Safety check'?'安全檢查':text;});
   if(reply.handled){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}
   return send.call(this,m,...a);
  };
 });
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 async function upload(name,buffer){
  await p.locator('#file').setInputFiles({name,mimeType:'text/plain',buffer});
 }
 async function verifyDownload(){
  await expect(p.locator('#save')).toBeEnabled({timeout:15000});
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('#save').click()]);
  try{
   assert.match(download.suggestedFilename(),/\.txt$/iu);
   assert.deepEqual(await readFile(await download.path()),expected,'UTF-8 BOM, blank line, original separators and trailing tab all preserved');
  }finally{await download.delete();}
 }
 await p.goto(origin,{timeout:60000});
 assert.match(await p.locator('#file').getAttribute('accept'),/\.txt/u);
 assert.equal(await readTestWorkflowState(p,'auto-start'),true);
 await upload('synthetic-utf8.txt',original);
 await expect(p.locator('.doc-tab[data-stage="ready"]')).toHaveCount(1,{timeout:30000});
 const rendered=await p.locator('#results pre[data-side=translation]').allTextContents();
 assert.match(rendered.join('\n'),/晶圓/u);assert.match(rendered.join('\n'),/腔室/u);assert.match(rendered.join('\n'),/既有中文/u);
 await expect(p.locator('#pdf-compare-open')).toBeHidden();
 await verifyDownload();
 await openUtility(p,'storage');
 const history=p.locator('#history-list button[data-history-key]').filter({hasText:'synthetic-utf8.txt'});
 await expect(history).toHaveCount(1,{timeout:15000});await history.click();
 await expect(p.locator('#history-reading')).toContainText('晶圓');
 await p.reload({timeout:60000});await openUtility(p,'storage');
 await expect(history).toHaveCount(1,{timeout:15000});await history.click();
 await expect(p.locator('#history-reading')).toContainText('腔室');
 await p.locator('#utility-close').click();await upload('renamed-same-utf8.txt',original);
 await expect(p.locator('.doc-tab[data-stage="ready"]')).toHaveCount(1,{timeout:30000});
 await expect(p.locator('.doc-tab')).toHaveAttribute('data-history-restored','true');
 assert.equal(await p.evaluate(()=>window.__txtWorkerCalls),0,'same original uses stored result, not a new model');
 await verifyDownload();
 await p.locator('button.remove').click();
 await upload('invalid-encoding.txt',Buffer.from([0xc3,0x28]));
 await expect(p.locator('.doc-tab')).toContainText('無法讀取');
 await expect(p.locator('#status')).toContainText('UTF-8');
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({profile,automaticPreview:true,exactBOMAndLineEndings:true,retainedHistory:true,renamedOriginalOfflineReuse:true,invalidEncodingRejected:true,outward:0,modelCallsOnReopen:0,errors:0}));
}finally{await context?.close();await browser?.close();serve.closeAllConnections();await new Promise(r=>serve.close(r));}
