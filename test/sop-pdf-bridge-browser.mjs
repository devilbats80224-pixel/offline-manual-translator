import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices} from '@playwright/test';
import {offlineSopStreamFixture} from './offline-sop-stream-fixture.mjs';
const profile=process.argv[2]??'ios-webkit',ios=profile==='ios-webkit';
const serveBundle=await offlineSopStreamFixture(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
const pdf=await PDFDocument.create(), font=await pdf.embedFont(StandardFonts.Helvetica);
for(const text of ['Maintenance instructions','Safety check']){
 const page=pdf.addPage([510,720]);page.drawText(text,{x:40,y:640,size:20,font});
}
const bytes=Array.from(await pdf.save()),parent='<!doctype html><iframe src="/sop-pdf.html" title="SOP engine"></iframe>';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||!['/','/sop-pdf.html'].includes(req.url))return res.writeHead(404).end();
 if(req.url==='/')return res.writeHead(200,{'content-type':'text/html;charset=utf-8'}).end(parent);
 void serveBundle(res).catch(e=>res.destroy(e));
});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});const context=await browser.newContext(ios?devices['iPhone 13']:devices['Pixel 7']);
 const outside=[];
 await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url().startsWith(base+'/')?r.continue():(outside.push(r.request().method()),r.abort()));
 const page=await context.newPage(),pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));await page.goto(base+'/',{timeout:90000});
 await page.evaluate(bytes=>{
  const frame=document.querySelector('iframe'),channel=new MessageChannel(),nonce='a'.repeat(32);
  window.events=[];window.bridgePort=channel.port1;bridgePort.onmessage=e=>events.push(e.data);
  frame.contentWindow.postMessage({type:'sop:open-pdf:v1',page:2,nonce,file:new Blob([Uint8Array.from(bytes)],{type:'application/pdf'})},location.origin,[channel.port2]);
 },bytes);
 const expectPage=async n=>{
  try{
   await page.waitForFunction(n=>events.some(x=>x.type==='sop:error:v1'||(x.type==='sop:preview:v1'&&x.page===n)),n,{timeout:70000});
   const failure=await page.evaluate(()=>events.find(x=>x.type==='sop:error:v1')?.message);
   assert.equal(failure,undefined,'Synthetic SOP bridge returned an error');
  }catch(error){
   const frame=page.frames()[1];
   const observed=await frame?.evaluate(()=>({status:document.querySelector('#status')?.textContent,stage:{...document.querySelector('#pdf-compare-stage')?.dataset},selected:document.querySelector('#pdf-compare-page')?.value,ready:document.readyState})).catch(()=>null);
   const types=await page.evaluate(()=>events.map(x=>({type:x.type,page:x.page}))).catch(()=>[]);
   console.error('SOP bridge expected page',n,'observed',JSON.stringify({types,observed,pageErrors}));throw error;
  }
  const b=await page.evaluate(n=>{const x=events.find(x=>x.type==='sop:preview:v1'&&x.page===n);return [x.blob.type,x.blob.size];},n);
  assert.equal(b[0],'image/png');assert.ok(b[1]>1000);
 };
 await expectPage(2);
 const iframe=page.frameLocator('iframe');
 assert.match(await iframe.locator('#results pre[data-side=translation]').nth(1).innerText(),/安全檢查/u);
 await page.evaluate(()=>bridgePort.postMessage({type:'sop:page:v1',page:1}));
 await expectPage(1);
 assert.deepEqual(outside,[]);
 console.log('SOP bridge returned the translated same page, supported navigation, and made no file/network request.');
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
