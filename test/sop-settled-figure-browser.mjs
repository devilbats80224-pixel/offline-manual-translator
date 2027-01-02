import {localPdfSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices} from '@playwright/test';

const profile=process.argv[2]??'ios-webkit',ios=profile==='ios-webkit';
const source=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
const html=source.includes('data-sop-pdf-bridge="v1"')?source:localPdfSopByteBridge(source);
const pdf=await PDFDocument.create(), font=await pdf.embedFont(StandardFonts.Helvetica);
for(const text of ['Maintenance instructions','Safety check']){
 const page=pdf.addPage([510,720]);page.drawText(text,{x:40,y:640,size:20,font});
}
pdf.getPage(0).drawText('• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD',{x:48,y:385,size:11,font});
const image=await pdf.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAASwAAABQCAAAAACGgRenAAAAyUlEQVR4nO3ZoQ3AMBAEQVeS/ru0SWgkL7IczcBDr6U/JtvG6QNuIlYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgVvAV63n9e47ECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxAp8pAOxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArGCBRUPiXvBtI5MAAAAAElFTkSuQmCC','base64'));
pdf.getPage(1).drawImage(image,{x:50,y:350,width:300,height:80});
const bytes=Array.from(await pdf.save()),parent='<!doctype html><iframe src="/sop-pdf.html" title="SOP engine"></iframe>';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||!['/','/sop-pdf.html'].includes(req.url))return res.writeHead(404).end();
 sendExactPackageBody(res.writeHead(200,{'content-type':'text/html;charset=utf-8'}),req.url==='/'?parent:html);
});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});const context=await browser.newContext(ios?devices['iPhone 13']:devices['Pixel 7']);
 const outside=[];
 await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url().startsWith(base+'/')?r.continue():(outside.push(r.request().method()),r.abort()));
 await context.addInitScript(()=>{
  const paint=CanvasRenderingContext2D.prototype.fillText;
  window.diamondSupplyPaint=[];
  CanvasRenderingContext2D.prototype.fillText=function(text,...args){
   if(/HT4536D-10-1|鑽石研磨墊/u.test(String(text)))window.diamondSupplyPaint.push(String(text));
   return paint.call(this,text,...args);
  };
  const post=Worker.prototype.postMessage;
  window.heldFigure=null;window.releaseFigure=false; window.figureCount=0;
  Worker.prototype.postMessage=function(msg,...extra){
   if(msg?.action==='recognize'&&!window.releaseFigure){
    window.figureCount++;
    return new Promise(resolve=>{window.heldFigure=()=>{resolve();return post.call(this,msg,...extra);};});
   }
   return post.call(this,msg,...extra);
  };
 });
 const page=await context.newPage();await page.goto(base+'/',{timeout:90000});
 await page.evaluate(bytes=>{
  const frame=document.querySelector('iframe'),channel=new MessageChannel(),nonce='a'.repeat(32);
  window.events=[];window.bridgePort=channel.port1;bridgePort.onmessage=e=>events.push(e.data);
  frame.contentWindow.postMessage({type:'sop:open-pdf:v1',page:2,nonce,file:new Blob([Uint8Array.from(bytes)],{type:'application/pdf'})},location.origin,[channel.port2]);
 },bytes);
 const expectPage=async n=>{
  await page.waitForFunction(n=>events.some(x=>x.type==='sop:preview:v1'&&x.page===n),n,{timeout:70000});
  const b=await page.evaluate(n=>{const x=events.find(x=>x.type==='sop:preview:v1'&&x.page===n);return [x.blob.type,x.blob.size];},n);
  assert.equal(b[0],'image/png');assert.ok(b[1]>1000);
 };
 const peer=page.frames().find(f=>f.url().endsWith('/sop-pdf.html'));
 await peer.waitForFunction(()=>window.heldFigure&&document.querySelector('#pdf-compare-stage')?.dataset.ready==='true'&&document.querySelector('#pdf-compare-stage')?.dataset.imagesReady==='false',null,{timeout:55000});
 await page.waitForTimeout(400); // Separate actual body/figure checkpoints.
 const early=await page.evaluate(()=>events.some(e=>e.type==='sop:preview:v1'&&e.page===2));
 assert.equal(early,false,'SOP must not cache the text-only bitmap while real artwork OCR is pending');
 await peer.evaluate(()=>{window.releaseFigure=true;window.heldFigure();});
 await expectPage(2);
 const iframe=page.frameLocator('iframe');
 assert.match(await iframe.locator('#results pre[data-side=translation]').nth(1).innerText(),/安全檢查/u);
 await page.evaluate(()=>bridgePort.postMessage({type:'sop:page:v1',page:1}));
 await expectPage(1);
 const painted=await peer.evaluate(()=>window.diamondSupplyPaint);
 // Both the concise approved term and the approved Chinese term followed by
 // its exact original product name preserve the actual source meaning. Do
 // not treat the retained product identifier as an untranslated sentence.
 const correctSupply=s=>/^• \(2\) HT4536D-10-1 360 Grit 鑽石研磨墊(?:（Diamond ScrubPAD）)?$/u.test(s);
 assert.equal(correctSupply('• (2) HT4536D-10-1 360 Grit 鑽石研磨墊（Diamond ScrubPAD）'),true);
 assert.equal(correctSupply('• (2) HT4536D-10-1 360 Grit 鑽石研磨墊'),true);
 assert.equal(correctSupply('• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD'),false);
 assert.equal(correctSupply('• (2) HT4536D-10-1 400 Grit 鑽石研磨墊（Diamond ScrubPAD）'),false);
 assert.equal(correctSupply('• (1) HT4536D-10-1 360 Grit 鑽石研磨墊'),false);
 assert.ok(painted.some(correctSupply),
  'expected source-accurate Chinese supply actually painted; saw '+JSON.stringify(painted));
 assert.deepEqual(outside,[]);
 console.log('SOP held the first bitmap during actual image OCR, then returned settled same page; settled native-only p1 still navigates and emits, no HTTP egress.');
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
