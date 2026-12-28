import assert from 'node:assert/strict';
import {openUtility} from './open-advanced.mjs';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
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
const equipment=['Model: AMAT 5500 TXZ','Vendor P/N: HT179080D','Serial number: HT888888',
 'Password: HT667788','Technical term: vacuum chamber calibration','Manufacturer: Synthetic Fabrication Tools',
 'Vendor P/N: TEST-212'];
const registered=await sourceDoc(equipment,'Registered synthetic fixture'),unlisted=await sourceDoc(equipment,'Unlisted synthetic fixture');
const canceled=await sourceDoc(equipment,'Canceled batch synthetic fixture');
const registeredHash=createHash('sha256').update(registered).digest('hex');
assert.notEqual(createHash('sha256').update(unlisted).digest('hex'),registeredHash);
const publicFixtureDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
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
 await ctx.addInitScript(({registeredHash,publicFixtureDigest})=>{
  globalThis.__registeredDigests=0;
  const nativeDigest=crypto.subtle.digest.bind(crypto.subtle);
  crypto.subtle.digest=async(...args)=>{const data=await nativeDigest(...args),digest=Array.from(new Uint8Array(data),v=>v.toString(16).padStart(2,'0')).join('');
   if(digest===registeredHash)globalThis.__registeredDigests++;
   return digest===registeredHash?Uint8Array.from(publicFixtureDigest.match(/.{2}/g),h=>parseInt(h,16)).buffer:data;};
  const send=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(m,...a){
   if(m?.type==='prepare'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:true}})));return;}
   if(m?.type==='translate'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:m.text==='Safety check'?'安全檢查':'unverified word sequence'}})));return;}
   return send.call(this,m,...a);
  };
 },{registeredHash,publicFixtureDigest});
 const calls=[],catalogCalls=[],unexpected=[];let release,releaseCatalog,holdCatalog=false;
 await ctx.route(/^https?:/u,async route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===root)return route.continue();
  if(['https://www.foamtecintlwcc.com','https://api.crossref.org'].includes(u.origin)){
   assert.equal(req.method(),'GET');assert.equal(req.postData(),null);assert.equal(req.headers().referer,undefined);
   const prefix='/wp-json/wp/v2/';
   let payload;
   if(u.origin==='https://api.crossref.org'){
    assert.equal(u.pathname,'/works');
    assert.ok(['vacuum chamber','vacuum chamber calibration'].includes(u.searchParams.get('query.bibliographic')));
    payload={message:{items:[{DOI:'10.1234/public-example',title:['Vacuum chamber calibration']}] }};
   }else if(u.pathname===prefix+'search'){
    assert.equal(u.searchParams.get('search'),'HT179080D');
    payload=[{title:'HT179080D',subtype:'product',url:'https://www.foamtecintlwcc.com/product/ht179080d/',id:7}];
   }else if(u.pathname===prefix+'product/7'){
    payload={id:7,link:'https://www.foamtecintlwcc.com/product/ht179080d/',title:{rendered:'HT179080D'},content:{protected:false,rendered:'<p>800 Diamond Grit</p>'}};
   }else{
    assert.equal(u.pathname,prefix+'media');assert.equal(u.searchParams.get('search'),'amat-5500-txz');
    payload=[];
   }
   catalogCalls.push({origin:u.origin,path:u.pathname,query:[...u.searchParams]});
   if(holdCatalog)await new Promise(r=>releaseCatalog=r);
   return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(payload)}).catch(()=>{});
  }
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
 await p.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 await file.setInputFiles([
  {name:'routine-reference.pdf',mimeType:'application/pdf',buffer:ordinary},
  {name:'unmarked-looking.pdf',mimeType:'application/pdf',buffer:blocked},
  {name:'next-reference.pdf',mimeType:'application/pdf',buffer:other},
  {name:'registered-equipment.pdf',mimeType:'application/pdf',buffer:registered},
  {name:'unlisted-equipment.pdf',mimeType:'application/pdf',buffer:unlisted},
  {name:'cancel-equipment.pdf',mimeType:'application/pdf',buffer:canceled},
 ]);
 await expect(p.locator('.doc-tab[data-stage="ready"]')).toHaveCount(6,{timeout:65000});
 assert.equal(calls.length,0,'No automatic sends for unregistered originals');
 assert.ok(await p.evaluate(()=>globalThis.__registeredDigests)>=1,'Registered fixture exercised its hash route');
 const tab=label=>p.getByRole('button',{name:new RegExp('^'+label.replace('.', '\\.'),'u')}).first();
 // Use the genuine single optional toolbar pane before its per-file consent disclosure.
 const reveal=async subject=>{
  await openUtility(p,'tools');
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
 const equipmentBox=p.locator('#ordinary-network-option'),plan=p.locator('#ordinary-network-plan li');
 for(const fileName of ['registered-equipment.pdf','unlisted-equipment.pdf']){
  await tab(fileName).click();
  await reveal(equipmentBox);
  const options=await plan.allTextContents();
  assert.deepEqual(options,['HT179080D · Foamtec 公開型錄','AMAT 5500 TXZ · Foamtec 公開型錄','vacuum chamber calibration · Crossref 公開文獻']);
  const links=p.locator('#ordinary-network-links a');
  assert.deepEqual(await links.allTextContents(),['用 Google 搜尋 TEST-212','用 Google 搜尋 Synthetic Fabrication Tools']);
  for(const forbidden of ['HT888888','HT667788'])assert.ok(!(await equipmentBox.textContent()).includes(forbidden));
  const before=catalogCalls.length;
  await expect(p.locator('#ordinary-network-start')).toContainText('3 項');
  await p.locator('#ordinary-network-start').click();
  await expect(p.locator('#ordinary-network-status')).toContainText('已處理 3／3 項：有線索 2，無資料 1，暫不可用 0');
  await expect(p.locator('#ordinary-network-results')).toContainText('HT179080D');
  await expect(p.locator('#ordinary-network-results')).toContainText('Vacuum chamber calibration');
  const link=new URL(await links.first().getAttribute('href'));
  assert.equal(link.origin,'https://www.google.com');assert.equal(link.searchParams.get('q'),'TEST-212');
  assert.equal(catalogCalls.length,before+4,'One action completes three supported terms; Google link never opens automatically');
  await expect(p.locator('#ordinary-network-start')).toBeDisabled();
 }
 await tab('cancel-equipment.pdf').click();
 await reveal(equipmentBox);
 holdCatalog=true;const catalogBefore=catalogCalls.length;
 await p.locator('#ordinary-network-start').click();
 await expect.poll(()=>catalogCalls.length).toBe(catalogBefore+1);
 await tab('registered-equipment.pdf').click();holdCatalog=false;releaseCatalog();
 await tab('cancel-equipment.pdf').click();
 await reveal(equipmentBox);
 await expect(plan).toHaveCount(2);
 await expect(p.locator('#ordinary-network-results li')).toHaveCount(0);
 assert.equal(catalogCalls.length,catalogBefore+1,'File switch must abandon the other terms in the consented batch');
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.verified-public-catalog.v1')),null);
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.accepted-public-vocabulary.v1')),null);
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow.public-reference-candidates.v1')),null);
 assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
 const dimension=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
 assert.ok(dimension.scroll<=dimension.viewport,JSON.stringify(dimension));
 console.log(JSON.stringify({profile,unregisteredDocumentConsentOnly:true,previewedActualQuery:true,confidentialBlocked:true,
  noIdentifiersOrFiles:true,sessionScopedConsent:true,lateDraftDiscarded:true,readingExportUnchanged:true,ordinaryRegisteredAndUnlisted:true,exactModelAndVendorPart:true,serialAndPasswordExcluded:true,oneActionBatch:true,catalogSwitchAborts:true,catalogCalls:catalogCalls.length,unexpectedRequests:0,...dimension}));
}finally{await browser?.close();server.closeAllConnections();server.close();}
