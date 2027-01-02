import assert from 'node:assert/strict';
import {openUtility,setTestWorkflowState} from './open-advanced.mjs';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';

const profile=process.argv[2]??'android-chromium';
const short='The inspection surface has a uniform finish.';
const technical=['The cleaning cloth is MiraWIPE.','The sample is made of PFA.','Typical settling time is 15 s'];
const withId='Different label AB-431 appeared during measurement.';
const secret='INTERNAL USE ONLY';
const sourceDoc=async (list,title)=>{
 const d=await PDFDocument.create(),page=d.addPage([640,300]),font=await d.embedFont(StandardFonts.Helvetica);
 if(title)d.setTitle(title);
 list.forEach((text,i)=>page.drawText(text,{font,size:14,x:26,y:260-i*42}));
 return Buffer.from(await d.save());
};
const ordinary=await sourceDoc([short,...technical,withId]),blocked=await sourceDoc([secret,short]),other=await sourceDoc([short]);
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
   if(m?.type==='translate'){const text=m.text==='Safety check'?'安全檢查':'unverified word sequence',value=Object.hasOwn(m,'nativeScope')?{text,exactNativeAction:false}:text;queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value}})));return;}
    if(m?.type==='translate-batch'){const native=Object.hasOwn(m,'nativeScopes'),value=m.sources.map(source=>{const text=source==='Safety check'?'安全檢查':'unverified word sequence';return native?{text,exactNativeAction:false,provisional:true}:{ok:true,target:text};});queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value}})));return;}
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
  if(calls.length===5)await new Promise(r=>release=r);
  await route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},
   body:JSON.stringify({responseStatus:200,responseData:{translatedText:({[technical[0]]:'清潔布為 MiraWIPE。',[technical[1]]:'試片材質為 PFA。',[technical[2]]:'典型穩定時間為 15 ms'})[u.searchParams.get('q')]??'檢查表面的光潔度均勻。'}})}).catch(()=>{});
 });
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(root,{timeout:90000});
 const box=p.locator('#short-network-option'),file=p.locator('#file');
 await setTestWorkflowState(p,'public-auto',false); // legacy consent diagnostic only; the automatic route has its own browser coverage
 await file.setInputFiles([
  {name:'routine-reference.pdf',mimeType:'application/pdf',buffer:ordinary},
  {name:'unmarked-looking.pdf',mimeType:'application/pdf',buffer:blocked},
  {name:'next-reference.pdf',mimeType:'application/pdf',buffer:other},
 ]);
 await expect(p.locator('.doc-tab[data-stage="ready"]')).toHaveCount(3,{timeout:65000});
 assert.equal(calls.length,0,'No automatic sends for unregistered originals');
 const tab=label=>p.getByRole('button',{name:new RegExp('^'+label.replace('.', '\\.'),'u')}).first();
 // The retired manual short-sentence panel is never a user-facing control.
 // Deliberately reveal it only in this isolated legacy capability fixture,
 // so its original trusted-event, privacy and switch-revocation tests survive.
 let legacyPanelFixture=false;
 const reveal=async subject=>{
  await openUtility(p,'tools');
  if(await subject.getAttribute('id')==='short-network-option'){
   if(!legacyPanelFixture){
    await expect(subject).toBeHidden();
    // The official iPhone failed on this intentionally retired summary:
    // scrolling it inside the very tall results disclosure never put it
    // in the viewport. Present the same node in the fixture's normal
    // document flow near the file controls. No production layout changes,
    // synthetic clicks or change to the protected handler.
    await subject.evaluate(e=>document.querySelector('.intake').after(e));
    await p.addStyleTag({content:'#short-network-option[hidden]{display:block!important;max-width:100%;overflow-wrap:anywhere}'});
    legacyPanelFixture=true;
   }
   assert.notEqual(await subject.getAttribute('hidden'),null,'The actual app keeps the retired control hidden');
  }
  await expect(subject).toBeVisible();
  assert.equal(await subject.evaluate(e=>e.localName),'details');
  assert.equal(await subject.evaluate(e=>e.open),false,'switching the current file resets its distinct consent disclosure');
  await subject.locator(':scope > summary').click();
  assert.equal(await subject.evaluate(e=>e.open),true);
 };
 await tab('unmarked-looking.pdf').click();
 await reveal(box);
 await expect(p.locator('#short-network-exclusions')).toContainText('不會送出任何短句');
 await expect(p.locator('#short-network-list li')).toHaveCount(0);
 assert.equal(calls.length,0,'Restricted text anywhere in source blocks manual choice');
 await tab('routine-reference.pdf').click();
 await reveal(box);
 await expect(p.locator('#short-network-list li')).toHaveText([short,...technical]);
 await expect(p.locator('#short-network-exclusions')).toContainText('不符合短句格式 1 句');
 assert.equal(calls.length,0,'Showing the list is not consent to send');
 await p.locator('#short-network-start').click();
 await expect(p.locator('#short-network-drafts')).toContainText('檢查表面的光潔度均勻。');
 await expect(p.locator('#short-network-status')).toContainText('已嘗試 4 句：有待校對草稿 3，沒有可用結果 1');
 await expect(p.locator('#short-network-status')).toContainText('未寫入譯稿');
 await expect(p.locator('#short-network-drafts')).not.toContainText('15 ms');
 await expect(p.locator('#results')).not.toContainText('檢查表面的光潔度均勻。');
 assert.deepEqual(calls.map(q=>q[0][1]),[short,...technical]);
 assert.deepEqual(calls[0],[['q',short],['langpair','en|zh-TW']]);
 await box.evaluate(el=>{el.open=true;});
 await p.locator('#short-network-remove').click();await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 await tab('next-reference.pdf').click();
 await reveal(box);
 await expect(p.locator('#short-network-start')).toBeEnabled();
 assert.equal(calls.length,4,'A different file does not inherit consent');
 await p.locator('#short-network-start').click();
 await expect.poll(()=>calls.length).toBe(5);
 await tab('routine-reference.pdf').click();
 release();
 await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 await tab('next-reference.pdf').click();
 await reveal(box);
 await expect(p.locator('#short-network-start')).toBeDisabled();
 await expect(p.locator('#short-network-drafts li')).toHaveCount(0);
 assert.deepEqual(calls[4],calls[0]);assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
 // The retired manual equipment batch no longer represents a product UI.
 // The automatic-ordinary-lookup packaged suite independently proves the
 // current catalog/Crossref path, and ordinary-equipment-lookup unit tests
 // retain exact plan/identifier exclusion and cancellation coverage.
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.verified-public-catalog.v1')),null);
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.accepted-public-vocabulary.v1')),null);
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.public-reference-candidates.v1')),null);
 assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
 const dimension=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
 assert.ok(dimension.scroll<=dimension.viewport,JSON.stringify(dimension));
 console.log(JSON.stringify({profile,legacyHiddenCapabilityConsentOnly:true,previewedActualQuery:true,confidentialBlocked:true,
  noIdentifiersOrFiles:true,sessionScopedConsent:true,lateDraftDiscarded:true,readingExportUnchanged:true,unexpectedRequests:0,...dimension}));
}finally{await browser?.close();server.closeAllConnections();server.close();}
