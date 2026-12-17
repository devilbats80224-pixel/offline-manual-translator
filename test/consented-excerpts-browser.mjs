import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';

const profile=process.argv[2]??'android-chromium';
const short='The inspection surface has a uniform finish.';
const withId='Different label AB-431 appeared during measurement.';
const secret='INTERNAL USE ONLY';
const sourceDoc=async list=>{
 const d=await PDFDocument.create(),page=d.addPage([640,300]),font=await d.embedFont(StandardFonts.Helvetica);
 list.forEach((text,i)=>page.drawText(text,{font,size:14,x:26,y:260-i*42}));
 return Buffer.from(await d.save());
};
const ordinary=await sourceDoc([short,withId]),blocked=await sourceDoc([secret,short]),other=await sourceDoc([short]);
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html; charset=utf-8'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const root='http://127.0.0.1:'+server.address().port+'/';
const isIos=profile==='ios-webkit';
let browser;
try{
 browser=await (isIos?webkit:chromium).launch(isIos?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({...isIos?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{viewport:{width:1180,height:700}},serviceWorkers:'block'});
 await ctx.addInitScript(()=>{
  const send=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(m,...a){
   if(m?.type==='prepare'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:true}})));return;}
   if(m?.type==='translate'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:m.text==='Safety check'?'安全檢查':'unverified word sequence'}})));return;}
   return send.call(this,m,...a);
  };
 });
 const calls=[],unexpected=[];let release;
 await ctx.route(/^https?:/u,async route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===root)return route.continue();
  if(u.origin!=='https://api.mymemory.translated.net'||u.pathname!=='/get'){
   unexpected.push([req.method(),u.origin,u.pathname]);return route.abort();
  }
  calls.push([...u.searchParams]);assert.equal(req.method(),'GET');assert.equal(req.postData(),null);
  assert.equal(req.headers().referer,undefined);assert.equal(req.headers().cookie,undefined);
  if(calls.length===2)await new Promise(r=>release=r);
  await route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},
   body:JSON.stringify({responseStatus:200,responseData:{translatedText:'檢查表面的光潔度均勻。'}})}).catch(()=>{});
 });
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(root,{timeout:90000});
 const box=p.locator('#short-network-option'),file=p.locator('#file');
 await file.setInputFiles([
  {name:'routine-reference.pdf',mimeType:'application/pdf',buffer:ordinary},
  {name:'unmarked-looking.pdf',mimeType:'application/pdf',buffer:blocked},
  {name:'next-reference.pdf',mimeType:'application/pdf',buffer:other},
 ]);
 await expect(p.locator('.doc-tab[data-stage="ready"]')).toHaveCount(3,{timeout:65000});
 assert.equal(calls.length,0,'No automatic sends for unregistered originals');
 const tab=label=>p.getByRole('button',{name:new RegExp('^'+label.replace('.', '\\.'),'u')}).first();
 await tab('unmarked-looking.pdf').click();
 await expect(box).toBeHidden();
 assert.equal(calls.length,0,'Restricted text anywhere in source blocks manual choice');
 await tab('routine-reference.pdf').click();
 await box.locator('summary').click();
 await expect(p.locator('#short-network-list li')).toHaveCount(1);
 await expect(p.locator('#short-network-list')).toHaveText(short);
 assert.equal(calls.length,0,'Showing the list is not consent to send');
 await p.locator('#short-network-start').click();
 await expect(p.locator('#short-network-drafts')).toContainText('檢查表面的光潔度均勻。');
 await expect(p.locator('#short-network-status')).toContainText('未寫入譯稿');
 await expect(p.locator('#results')).not.toContainText('檢查表面的光潔度均勻。');
 assert.deepEqual(calls[0],[['q',short],['langpair','en|zh-TW']]);
 await p.locator('#short-network-remove').click();await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 await tab('next-reference.pdf').click();
 await box.locator('summary').click();
 await expect(p.locator('#short-network-start')).toBeEnabled();
 assert.equal(calls.length,1,'A different file does not inherit consent');
 await p.locator('#short-network-start').click();
 await expect.poll(()=>calls.length).toBe(2);
 await tab('routine-reference.pdf').click();
 release();
 await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 await tab('next-reference.pdf').click();
 await box.locator('summary').click();
 await expect(p.locator('#short-network-start')).toBeDisabled();
 await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 assert.deepEqual(calls[1],calls[0]);assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
 const dimension=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
 assert.ok(dimension.scroll<=dimension.viewport,JSON.stringify(dimension));
 console.log(JSON.stringify({profile,unregisteredDocumentConsentOnly:true,previewedActualQuery:true,confidentialBlocked:true,
  noIdentifiersOrFiles:true,sessionScopedConsent:true,lateDraftDiscarded:true,readingExportUnchanged:true,unexpectedRequests:0,...dimension}));
}finally{await browser?.close();server.closeAllConnections();server.close();}
