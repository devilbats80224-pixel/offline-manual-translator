import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const [device='desktop',live='fixture']=process.argv.slice(2);
const browserType=device==='ios-webkit'?webkit:chromium;
const profile=device==='ios-webkit'?devices['iPhone 13']:device==='android-chromium'?devices['Pixel 7']:{};
const html='dist/維修手冊_離線翻譯.html';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/offline-manual-translator/')return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':statSync(html).size});
 createReadStream(html).pipe(res);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const pageUrl='http://127.0.0.1:'+server.address().port+'/offline-manual-translator/';
const foam='https://www.foamtecintlwcc.com';
const product=foam+'/product/ht4580d/', source=foam+'/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf';
let browser;
try{
 browser=await browserType.launch({headless:true,...(browserType===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
 const seen=[];
 await ctx.route(/^https?:/u,async route=>{
  const r=route.request(), u=new URL(r.url());
  if(r.method()==='GET'&&r.url()===pageUrl&&r.isNavigationRequest())return route.continue();
  const request={method:r.method(),url:r.url(),body:r.postData(),cookie:(await r.allHeaders()).cookie,referrer:(await r.allHeaders()).referer};
  seen.push(request);
  if(r.method()!=='GET'||u.origin!==foam||r.postData()||!u.pathname.startsWith('/wp-json/wp/v2/'))return route.abort();
  if(live==='live')return route.continue();
  let reply;
  switch(u.pathname){
   case '/wp-json/wp/v2/search':reply=[{id:3220,title:'HT4580D-10',url:product.replace('80d/','80d-10/'),subtype:'product'},{id:3219,title:'HT4580D',url:product,subtype:'product'}];break;
   case '/wp-json/wp/v2/product/3219':reply={id:3219,link:product,title:{rendered:'HT4580D'},content:{protected:false,rendered:'<p>800 Diamond Grit</p>'}};break;
   case '/wp-json/wp/v2/media':reply=[{slug:'lam-4520-oxide-etch',source_url:source,mime_type:'application/pdf'},{slug:'lam-4520xle',source_url:source,mime_type:'application/pdf'}];break;
   default:return route.abort();
  }
  return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(reply)});
 });
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pageUrl,{timeout:90000});
 await page.locator('#public-research summary').click();
 const file=await PDFDocument.create(),font=await file.embedFont(StandardFonts.Helvetica);
 const sheet=file.addPage([500,360]);
 sheet.drawText('Foamtec International: PRIVATE MARKER 715149',{font,size:10,x:40,y:250});
 sheet.drawText('Vacuum Chamber: LAM 4520 oxide etch',{font,size:10,x:40,y:220});
 sheet.drawText('HT4580D 800 Grit Diamond ScrubPAD',{font,size:10,x:40,y:190});
 await page.evaluate(()=>{document.querySelector('#auto-start').checked=false;});
 await page.locator('#file').setInputFiles({name:'private-715149.pdf',mimeType:'application/pdf',buffer:Buffer.from(await file.save())});
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='pending'&&!document.querySelector('#file').disabled&&document.querySelector('#status').textContent.includes('讀到 1 份'),null,{timeout:30000});
 assert.equal(seen.length,0,'Selecting a private PDF with real-looking SKU must be offline');
 assert.deepEqual(await page.locator('#public-suggestions button').allTextContents(),['HT4580D','LAM 4520']);
 await page.locator('#public-suggestions button',{hasText:'HT4580D'}).click();
 await page.locator('#public-suggestions button',{hasText:'LAM 4520'}).click();
 assert.equal(await page.locator('#public-sku').inputValue(),'HT4580D');
 assert.equal(await page.locator('#public-model').inputValue(),'LAM 4520');
 assert.equal(await page.locator('#public-approved').isChecked(),false);
 assert.equal(seen.length,0,'Accepting a local suggestion does not permit egress');
 await page.locator('#public-lookup').click();
 assert.match(await page.locator('#public-lookup-status').textContent(),/先輸入並確認/u);
 assert.equal(seen.length,0,'Typing/lookup without consent must never connect');
 await page.locator('#public-approved').check();
 await page.locator('button.remove').first().click();
 assert.equal(await page.locator('#public-approved').isChecked(),false,'Changing document revokes pending approval');
 assert.equal(await page.locator('#public-sku').inputValue(),'');
 assert.equal(seen.length,0);
 await page.locator('#public-sku').fill('HT4580D');
 await page.locator('#public-model').fill('LAM 4520');
 await page.locator('#public-approved').check();
 await page.locator('#public-lookup').click();
 await page.waitForFunction(()=>document.querySelector('#public-lookup').disabled===false,null,{timeout:35000});
 assert.match(await page.locator('#public-lookup-status').textContent(),/已補入本機型錄.*尚未證明料號適用/u);
 assert.equal(await page.locator('#public-catalog-results a').getAttribute('href'),product);
 assert.equal(await page.locator('#public-manual-results a').count(),1);
 assert.equal(await page.locator('#public-manual-results a').getAttribute('href'),source);
 assert.equal(seen.length,3);
 for(const req of seen){
  const u=new URL(req.url);
  assert.equal(u.origin,foam);assert.equal(req.method,'GET');assert.equal(req.body,null);
  assert.equal(req.cookie,undefined);assert.equal(req.referrer,undefined);
  const q=u.searchParams.get('search');
  assert.equal(q,u.pathname.endsWith('/media')?'lam-4520':u.pathname.endsWith('/search')?'HT4580D':null);
  assert.doesNotMatch(req.url,/715149|private/i);
 }
 await page.reload({timeout:90000});
 await page.locator('#public-research summary').click();
 assert.match(await page.locator('#public-catalog-results').textContent(),/800 號鑽石研磨墊.*HT4580D/u);
 assert.equal(await page.locator('#public-approved').isChecked(),false);
 assert.equal(seen.length,3,'Reload and saved result must cause no requests');
 await page.locator('#public-catalog-clear').click();
 assert.equal(await page.locator('#public-catalog-results li').count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('paperflow.verified-public-catalog.v1')),null);
 if(process.env.PUBLIC_SOURCE_PDF){
  await page.evaluate(()=>{document.querySelector('#auto-start').checked=false;});
  await page.locator('#file').setInputFiles(process.env.PUBLIC_SOURCE_PDF);
  await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='pending'&&!document.querySelector('#file').disabled&&document.querySelector('#status').textContent.includes('讀到 1 份'),null,{timeout:30000});
  const original=await page.locator('#public-suggestions button').allTextContents();
  assert.ok(original.includes('LAM 4520')&&original.includes('HT4580D'),JSON.stringify(original));
  assert.equal(seen.length,3,'Actual public source remains offline unless separately approved');
 }
 if(process.env.TEST_CATALOG_RESUME==='1'){
  const resume=await PDFDocument.create(),ff=await resume.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<2;i++){
   const page=resume.addPage([600,400]);
   page.drawText('Foamtec International',{font:ff,size:12,x:35,y:290});
   page.drawText('• (1) HT4580D ScrubPAD',{font:ff,size:14,x:35,y:210});
  }
  console.log('catalog resume: start resume scenario');
  const pg=await ctx.newPage();
  await pg.goto(pageUrl,{timeout:90000});
  await pg.locator('#public-research summary').click();
  console.log('catalog resume: prepare offline engine');
  await pg.getByText('進階設定',{exact:true}).click();
  await pg.locator('#prep').click();
  await pg.waitForFunction(()=>document.querySelector('#status').textContent.includes('啟用'),null,{timeout:90000});
  console.log('catalog resume: offline engine ready');
  await pg.locator('#page-step').check();
  await pg.locator('#file').setInputFiles({name:'resume-private.pdf',mimeType:'application/pdf',buffer:Buffer.from(await resume.save())});
  await pg.locator('#go').click();
  await pg.waitForFunction(()=>document.querySelector('#count').textContent.includes('1 / 2'),null,{timeout:60000});
  console.log('catalog resume: page one translated');
  const before=await pg.locator('#results pre[data-side=translation]').first().textContent();
  assert.doesNotMatch(before,/800 號/);
  await pg.locator('#public-suggestions button',{hasText:'HT4580D'}).click();
  console.log('catalog resume: local candidate selected');
  await pg.locator('#public-approved').check();
  await pg.locator('#public-lookup').click();
  await pg.waitForFunction(()=>document.querySelector('#public-lookup-status').textContent.includes('已補入本機型錄'),null,{timeout:30000});
  await pg.locator('#go').click();
  await pg.waitForFunction(()=>document.querySelector('#count').textContent.includes('2 / 2'),null,{timeout:60000});
  console.log('catalog resume: page two translated');
  assert.equal(await pg.locator('#results pre[data-side=translation]').first().textContent(),before,'Already rendered page unchanged');
  assert.match(await pg.locator('#results pre[data-side=translation]').nth(1).textContent(),/800 號鑽石研磨墊/);
  await pg.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS packaged '+device+' '+live+': private file zero egress, explicit catalog and manual retrieval, exact match, saved only verified public product, re-open/clear');
}finally{await browser?.close();server.close();}
