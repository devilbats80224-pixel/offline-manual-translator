import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {webkit,devices,expect} from '@playwright/test';
const sentence='The package lists HT4754 as 120 grit and contains two sheets.';
const expected='包裝標示 HT4754 為 120 號，內含兩片。';
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([700,360]);
for(const [i,text] of ['Foamtec International','HT4754 120 Grit Diamond ScrubPAD',sentence].entries())page.drawText(text,{font,size:13,x:40,y:300-i*90});
const source=Buffer.from(await doc.save());
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html;charset=utf-8'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(res);
});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await webkit.launch();const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 await context.addInitScript(({sentence,expected})=>{
  window.conflictCalls=0;const original=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(m,...args){
   const result=(value)=>queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value}})));
   if(m?.type==='prepare')return result(true);
   if(m?.type==='translate'){if(m.text===sentence){window.conflictCalls++;return result(expected);}return result('未確認內容');}
   return original.call(this,m,...args);
  };
 },{sentence,expected});
 const egress=[];
 await context.route(/^https?:/,r=>r.request().url()===url?r.continue():(egress.push({origin:new URL(r.request().url()).origin,path:new URL(r.request().url()).pathname}),r.abort()));
 const p=await context.newPage();await p.goto(url);
 await p.locator('#public-auto').evaluate(box=>{box.checked=false;box.dispatchEvent(new Event('change',{bubbles:true}));});
 await p.locator('#file').setInputFiles({name:'synthetic-private-conflict.pdf',mimeType:'application/pdf',buffer:source});
 await expect(p.locator('#results [data-side="translation"]').first()).toContainText('〔料號或規格有出入，勿作操作依據〕'+expected,{timeout:18000});
 await expect(p.locator('#results [data-side="translation"]').first()).toContainText('HT4754 120 號鑽石研磨墊');
 assert.ok(await p.evaluate(()=>window.conflictCalls)>0,'local model must receive unseen sentence despite catalog conflict');
 assert.deepEqual(egress,[]);
 console.log('Packaged iPhone WebKit: conflict no longer skips the local engine; exact anchors and review warning; no outbound request.');
}finally{await browser?.close();server.closeAllConnections();server.close();}
