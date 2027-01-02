import {openAdvanced,openUtility,readTestWorkflowState,assertTestWorkflowState,armRealStopAfterBody} from './open-advanced.mjs';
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
async function bounded(phase,ms,operation){
 let timer;
 try{
  return await Promise.race([operation(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(device+': '+phase+' exceeded '+ms+' ms')),ms);})]);
 }finally{clearTimeout(timer);}
}
// Current upload always starts the real reading. Wait for its actual
// completed document/body and released controls, not the former manual
// pending status or a fabricated automatic-start switch.
async function waitAutomaticCatalogSource(pg){
 await pg.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&!document.querySelector('#file').disabled&&!!document.querySelector('#results pre[data-side=translation]'),null,{timeout:65000});
}
// Current catalog ownership is in Settings > local memory, not the hidden
// legacy catalog-only action. Exercise the actual confirmed user operation.
async function clearPublicCatalog(pg){
 await openUtility(pg,'storage');
 await pg.locator('input[name="storage-category"][value="memory"]').check();
 pg.once('dialog',d=>d.accept());
 await pg.locator('#storage-clear-selected').click();
 await pg.waitForFunction(()=>document.querySelector('#storage-result').textContent.includes('已清除本機查證型錄資料。')&&!document.querySelector('#storage-clear-selected').disabled);
 assert.equal(await pg.evaluate(()=>localStorage.getItem('paperflow.verified-public-catalog.v1')),null);
 await pg.locator('#utility-close').click();
}
async function verifyCatalogReuse(pg,seen,{rememberedManual=false}={}){
  const tracePrefix='CATALOG_REUSE_STAGE:';
  const phase=name=>console.log(device+': '+name);
  pg.on('console',m=>{const t=m.text();if(t.startsWith(tracePrefix)&&/^CATALOG_REUSE_STAGE:[a-z0-9.-]+$/u.test(t))phase(t.slice(tracePrefix.length));});
  pg.once('crash',()=>phase('page-crash'));

  console.log('catalog coverage: three exact lookup candidates; full known source reuse across two files');
  await clearPublicCatalog(pg);
  const priorFile=pg.locator('button.remove').first();
  if(await priorFile.count())await priorFile.click();
  const newPdf=async(lines)=>{
   const d=await PDFDocument.create(),ff=await d.embedFont(StandardFonts.Helvetica),p=d.addPage([500,400]);
   lines.forEach((t,i)=>p.drawText(t,{font:ff,size:12,x:35,y:330-i*30}));
   return Buffer.from(await d.save());
  };
  const before=seen.length;
  await pg.locator('#file').setInputFiles({name:'third-candidate-private-19017.pdf',mimeType:'application/pdf',buffer:await newPdf([
   'Foamtec International private 19017','LAM 4520 Oxide Etch',
   'HT99911111 ScrubPAD','HT99922222 ScrubPAD','HT4580D ScrubPAD'])});
  await pg.waitForFunction(()=>document.querySelector('#public-catalog-results').textContent.includes('HT4580D'),null,{timeout:40000});
  await pg.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready',null,{timeout:65000});
  console.log(device+': first-translation-complete');
  // Ready text and ready PDF are independent. Verify the first product all the
  // way to its actual first preview before exercising a normal cold reload.
  // This avoids reopening while both heavy package owners are still in flight.
  await bounded('first-pdf-preview',25000,()=>pg.waitForFunction(
   ()=>document.querySelector('#pdf-compare-stage')?.dataset.ready==='true',null,{polling:250,timeout:20000}));
  phase('first-pdf-preview-complete');
  assert.ok(seen.slice(before).every(r=>new URL(r.url).pathname!=='/wp-json/wp/v2/media'),
   'Known translated model must not trigger another remote manual lookup');
  const queries=seen.slice(before).map(r=>new URL(r.url).searchParams.get('search')).filter(Boolean).sort();
  assert.deepEqual(queries,['HT4580D','HT99911111','HT99922222'].sort(),'Every failed SKU including the third must be queried; known translated model must not trigger preflight');
  for(const x of seen.slice(before)){
   assert.doesNotMatch(x.url,/19017|private/i);
   assert.equal(x.method,'GET');
   assert.equal(x.body,null);
   assert.equal(x.cookie,undefined);
   assert.equal(x.referrer,undefined);
  }
  assert.deepEqual(await pg.locator('#public-manual-results a').evaluateAll(links=>links.map(a=>a.href)),rememberedManual?[source]:[],
   'Only the exact previously retrieved manual may remain visible');
  const after=seen.length;
  if(process.env.TEST_FORCE_RETRY==='1'||process.env.TEST_FORCE_INFERENCE_RETRY==='1')await pg.evaluate(()=>sessionStorage.setItem('test-catalog-next-page','true'));
  await pg.reload({timeout:90000});
  await openUtility(pg,'tools');

  console.log(device+': reload-complete');
  if(process.env.TEST_FORCE_RETRY==='1'||process.env.TEST_FORCE_INFERENCE_RETRY==='1')await pg.evaluate(()=>sessionStorage.removeItem('paperflow.webkit-engine-owner.v1'));
  phase('second-translation-start');
  const secondPdf=await bounded('second-fixture-build',10000,()=>newPdf([
   'Foamtec International private 19018','LAM 4520 Oxide Etch','HT4580D ScrubPAD']));
  phase('second-fixture-ready');
  await bounded('second-marker-install',10000,()=>pg.evaluate(prefix=>{
   const seen=new Set(), emit=name=>{if(!seen.has(name)){seen.add(name);console.info(prefix+name);}};
   document.addEventListener('change',event=>{if(event.target?.id==='file')emit('second-file-change');},{capture:true,once:true});
   const sample=()=>{
    const status=document.querySelector('#status');
    if(document.querySelector('.doc-tab')&&/讀到 [0-9]+ 份|正在讀本檔案內嵌|本機翻譯已啟用/u.test(status?.textContent??''))emit('second-import-ready');
    if(document.querySelector('#public-catalog-results')?.textContent.includes('HT4580D'))emit('second-catalog-readback');
    if(status?.textContent.includes('本機翻譯已啟用'))emit('second-wasm-ready');
    if(status?.textContent.includes('未回傳譯文，切換本機備援'))emit('second-inference-fallback');
    if(status?.textContent.includes('使用本機背景翻譯引擎')){sessionStorage.setItem('test-reopened-worker-observed','yes');emit('second-reopened-worker');}
    if(document.querySelector('#results pre[data-side=translation]'))emit('second-first-result');
    if(status?.dataset.bad==='true')emit('second-app-error');
    const phase=status?.dataset.enginePhase;
    if(/^(?:module-import|runtime-module-ready|reopened-worker|inference-retry|asset-[a-z0-9.-]{1,55}|unpacked-[a-z0-9.-]{1,55})$/u.test(phase??''))emit('second-engine-'+phase);
   };
   new MutationObserver(sample).observe(document.body,{childList:true,subtree:true,attributes:true,characterData:true,attributeFilter:['data-bad','data-stage','data-engine-phase']});
   for(const seconds of [5,15,30,50])setTimeout(()=>emit('second-heartbeat-'+seconds),1000*seconds);
  },tracePrefix));
  await bounded('second-file-set',25000,()=>pg.locator('#file').setInputFiles({name:'second-private-19018.pdf',mimeType:'application/pdf',buffer:secondPdf},{timeout:20000}));
  phase('second-file-accepted');
  await bounded('second-translation-ready',72000,()=>pg.waitForFunction(()=>{
   return document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true';
  },null,{polling:250,timeout:65000}));
  const terminal=await pg.locator('#status').evaluate(el=>{
   if(el.dataset.bad!=='true')return null;
   const t=el.textContent??'';
   return t.includes('啟動未回應')?'embedded-model-start-timeout:'+(/（([a-z0-9.-]{1,75})）/u.exec(t)?.[1]??'unknown'):
      t.includes('備援未回應')?'embedded-local-fallback-timeout:'+(/（([a-z0-9.-]{1,75})）/u.exec(t)?.[1]??'unknown'):
      t.includes('Importing a module script failed')?'embedded-runtime-import-failure':
      t.includes('試譯未回傳中文')?'engine-probe-did-not-return-chinese':
      t.includes('已啟動，但譯文未回傳')?'embedded-worker-inference-no-reply':
      t.includes('執行緒無法啟動')?'translation-worker-start-failure':
      t.includes('The I/O read operation failed')?'local-file-io':'unclassified-app-error';
  });
  assert.equal(terminal,null,'重開後的本機翻譯應完成；第一個可確認的失敗階段：'+terminal);
  if(device==='ios-webkit'&&process.env.TEST_FORCE_RETRY!=='1'&&process.env.TEST_FORCE_INFERENCE_RETRY!=='1')
   assert.equal(await pg.evaluate(()=>sessionStorage.getItem('test-reopened-worker-observed')),'yes','The iPhone same-tab reopen must start translation off the UI thread');
  if(process.env.TEST_FORCE_INFERENCE_RETRY==='1')assert.equal(await pg.evaluate(()=>sessionStorage.getItem('test-inference-silenced')),'yes','the candidate really had to recover the first lost post-probe inference');
 if(process.env.TEST_FORCE_RETRY==='1')assert.ok(await pg.evaluate(()=>sessionStorage.getItem('test-catalog-next-page')==='true'));
  assert.match(await pg.locator('#results').textContent(),/800 Grit 鑽石研磨墊/,'Second file uses prior verified term rather than a fresh guess');
  assert.deepEqual(await pg.locator('#public-manual-results a').evaluateAll(links=>links.map(a=>a.href)),rememberedManual?[source]:[],
   'Only the exact previously retrieved manual may remain visible');
  assert.equal(seen.length,after,'Cached official manual link and exact verified spec reused after reload without requesting again');
  await pg.locator('button.remove').first().click();
  await assertTestWorkflowState(pg,'public-auto',true);await openUtility(pg,'tools');
  const beforeTip=seen.length;
  await pg.locator('#file').setInputFiles({name:'typed-tip-offline-fixture.pdf',mimeType:'application/pdf',buffer:await newPdf([
   'Foamtec International','HT179080 800 Grit Diamond ScrubTIP','HT179080D 800 Grit Diamond ScrubTIP'])});
  await pg.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready',null,{timeout:55000});
  const tip=await pg.locator('#results pre[data-side=translation]').first().textContent();
  assert.match(tip,/HT179080 800 Grit 鑽石研磨頭（Diamond ScrubTIP）/u,'Translate the exact printed diamond tip role while retaining disputed SKU and grade: '+tip);
  assert.match(tip,/HT179080D 800 Grit 鑽石研磨頭（Diamond ScrubTIP）/u,'Supported SKU uses the same source-bound role and printed grade: '+tip);
  assert.equal((tip.match(/800 Grit/gu)??[]).length,2,'One printed grade per original line, no duplicate or changed value');
  assert.doesNotMatch(tip,/灌木|碳化矽研磨頭/u,'No generic wood/tool sense or catalog material substitution for the printed diamond tip');
  assert.equal(seen.length,beforeTip,'Bundled verified tips protect the first page without a network request');
  console.log(device+': compiled abrasive tip distinction and exact printed conflicting description translated offline');

  console.log(device+': second-translation-complete');
}
let browser;
try{
 browser=await browserType.launch({headless:true,...(browserType===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
 // Optional deterministic recovery injection: only the second fixture's
 // initial worker ignores prepare; the production retry and model run unmodified.
 if(process.env.TEST_FORCE_RETRY==='1')await ctx.addInitScript(()=>{
  if(sessionStorage.getItem('test-catalog-next-page')!=='true')return;
  const NativeWorker=window.Worker, nativeTimeout=window.setTimeout;
  let injected=false, shortened=false;
  window.Worker=class extends NativeWorker{
   postMessage(message,...rest){
    if(!injected&&message?.type==='prepare'){
     injected=true;console.info('CATALOG_REUSE_STAGE:forced-silent-first-start');return;
    }
    super.postMessage(message,...rest);
   }
  };
  window.setTimeout=(fn,ms,...args)=>{
   if(ms===20000&&!shortened){shortened=true;return nativeTimeout(fn,100,...args);}
   return nativeTimeout(fn,ms,...args);
  };
 });
 if(process.env.TEST_FORCE_INFERENCE_RETRY==='1')await ctx.addInitScript(()=>{
  if(sessionStorage.getItem('test-catalog-next-page')!=='true')return;
  const NativeWorker=window.Worker, nativeTimeout=window.setTimeout;
  let injected=false, shortened=false;
  window.Worker=class extends NativeWorker{
   postMessage(message,...rest){
    if(!injected&&message?.type==='translate'&&message?.text!=='Safety check'){
     injected=true;sessionStorage.setItem('test-inference-silenced','yes');
     console.info('CATALOG_REUSE_STAGE:forced-silent-after-wasm-ready');return;
    }
    super.postMessage(message,...rest);
   }
  };
  window.setTimeout=(fn,ms,...args)=>{
   if(!shortened&&ms>12500&&ms<14000){shortened=true;return nativeTimeout(()=>{console.info('CATALOG_REUSE_STAGE:forced-inference-timer-fired');fn(...args);},150);}
   return nativeTimeout(fn,ms,...args);
  };
 });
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
   case '/wp-json/wp/v2/search':reply=u.searchParams.get('search')!=='HT4580D'?[]:[{id:3220,title:'HT4580D-10',url:product.replace('80d/','80d-10/'),subtype:'product'},{id:3219,title:'HT4580D',url:product,subtype:'product'}];break;
   case '/wp-json/wp/v2/product/3219':reply={id:3219,link:product,title:{rendered:'HT4580D'},content:{protected:false,rendered:'<p>800 Diamond Grit</p>'}};break;
   case '/wp-json/wp/v2/media':reply=[{slug:'lam-4520-oxide-etch',source_url:source,mime_type:'application/pdf'},{slug:'lam-4520xle',source_url:source,mime_type:'application/pdf'}];break;
   default:return route.abort();
  }
  return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(reply)});
 });
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pageUrl,{timeout:90000});
 await openUtility(page,'tools');

 if(process.env.TEST_CATALOG_REUSE_ONLY==='1'){
  await verifyCatalogReuse(page,seen);
  assert.deepEqual(errors,[]);
  console.log('PASS '+device+' '+live+': verified third candidate, persisted same-browser reuse, no document data sent');
 }else{
 const file=await PDFDocument.create(),font=await file.embedFont(StandardFonts.Helvetica);
 const sheet=file.addPage([500,360]);
 sheet.drawText('CONFIDENTIAL - PRIVATE MARKER 715149',{font,size:10,x:40,y:280});
 sheet.drawText('Foamtec International',{font,size:10,x:40,y:250});
 sheet.drawText('Vacuum Chamber: LAM 4520 oxide etch',{font,size:10,x:40,y:220});
 sheet.drawText('HT4580D 800 Grit Diamond ScrubPAD',{font,size:10,x:40,y:190});
 await assertTestWorkflowState(page,'public-auto',true);
 await page.locator('#file').setInputFiles({name:'private-715149.pdf',mimeType:'application/pdf',buffer:Buffer.from(await file.save())});
 await waitAutomaticCatalogSource(page);
 assert.equal(seen.length,0,'Automatic reading of the explicitly confidential PDF with public-looking SKU must remain offline');
 await openAdvanced(page,'public-sku');
 assert.deepEqual(await page.locator('#public-suggestions button').allTextContents(),['HT4580D','LAM 4520']);
 await page.locator('#public-suggestions button',{hasText:'HT4580D'}).click();
 await page.locator('#public-suggestions button',{hasText:'LAM 4520'}).click();
 assert.equal(await page.locator('#public-sku').inputValue(),'HT4580D');
 assert.equal(await page.locator('#public-model').inputValue(),'LAM 4520');
 assert.equal(await readTestWorkflowState(page,'public-auto'),true);
 assert.equal(await page.locator('#public-approved').count(),0);
 assert.equal(seen.length,0,'Prefilling verified public query fields is not a network request');
 await page.locator('button.remove').first().click();
 assert.equal(await page.locator('#public-sku').inputValue(),'');
 assert.equal(seen.length,0);
 assert.equal(await page.locator('#document-actions').isVisible(),false,'Removing last source removes its optional actions');
 await page.locator('#file').setInputFiles({name:'private-715149.pdf',mimeType:'application/pdf',buffer:Buffer.from(await file.save())});
 await waitAutomaticCatalogSource(page);
 await openAdvanced(page,'public-sku');
 assert.equal(seen.length,0,'Reopening the source still makes no request');
 await page.locator('#public-sku').fill('HT4580D');
 await page.locator('#public-model').fill('LAM 4520');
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
 await openUtility(page,'tools');

 assert.match(await page.locator('#public-catalog-results').textContent(),/800 Grit 鑽石研磨墊.*HT4580D/u);
 assert.equal(await readTestWorkflowState(page,'public-auto'),true);
 assert.equal(seen.length,3,'Reload and saved result must cause no requests');
 await page.locator('#file').setInputFiles({name:'reopened-confidential-715149.pdf',mimeType:'application/pdf',buffer:Buffer.from(await file.save())});
 await waitAutomaticCatalogSource(page);
 assert.equal(seen.length,3,'Reopening the same confidential source cannot send its data');
 await openAdvanced(page,'public-sku');
 await clearPublicCatalog(page);
 assert.equal(await page.locator('#public-catalog-results li').count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('paperflow.verified-public-catalog.v1')),null);
 if(process.env.PUBLIC_SOURCE_PDF){
  await page.locator('button.remove').first().click();
  await page.locator('#file').setInputFiles(process.env.PUBLIC_SOURCE_PDF);
  await waitAutomaticCatalogSource(page);
  await openAdvanced(page,'public-sku');
  const original=await page.locator('#public-suggestions button').allTextContents();
  assert.ok(original.includes('LAM 4520')&&original.includes('HT4580D'),JSON.stringify(original));
  assert.ok(seen.slice(3).every(r=>r.method==='GET'&&r.body===null&&r.cookie===undefined&&r.referrer===undefined&&!/715149|private/i.test(r.url)),'Automatic lookup of the independently supplied public source cannot send the prior confidential document');
 }
 if(process.env.TEST_CATALOG_RESUME==='1'){
  const resume=await PDFDocument.create(),ff=await resume.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<2;i++){
   const page=resume.addPage([600,400]);
   page.drawText('CONFIDENTIAL - PRIVATE RESUME SOURCE',{font:ff,size:12,x:35,y:290});
   page.drawText('Foamtec International',{font:ff,size:12,x:35,y:265});
   page.drawText('• (1) HT4580D ScrubPAD',{font:ff,size:14,x:35,y:210});
  }
  console.log('catalog resume: start resume scenario');
  const beforeResume=seen.length;
  await page.close();
  const pg=await ctx.newPage();
  await pg.goto(pageUrl,{timeout:90000});
  await openUtility(pg,'tools');

  await assertTestWorkflowState(pg,'public-auto',true);await openUtility(pg,'tools');
  await armRealStopAfterBody(pg);
  await pg.locator('#file').setInputFiles({name:'resume-private.pdf',mimeType:'application/pdf',buffer:Buffer.from(await resume.save())});

  await pg.waitForFunction(()=>document.querySelector('#count').textContent.includes('1 / 2')&&!document.querySelector('#file').disabled&&document.querySelector('#go').disabled===false,null,{timeout:60000});
  console.log('catalog resume: page one translated');
  const before=await pg.locator('#results pre[data-side=translation]').first().textContent();
  const beforeResumeLookup=seen.length;
  assert.equal(beforeResumeLookup,beforeResume,'Real Stop after the first confidential page still sends no document data');
  assert.doesNotMatch(before,/800 (?:號|Grit)/);
  await openAdvanced(pg,'public-sku');
  await pg.locator('#public-suggestions button',{hasText:'HT4580D'}).click();
  console.log('catalog resume: local candidate selected');
  await pg.locator('#public-lookup').click();
  await pg.waitForFunction(()=>document.querySelector('#public-lookup-status').textContent.includes('已補入本機型錄'),null,{timeout:30000});
  await pg.locator('#go').click();
  await pg.waitForFunction(()=>document.querySelector('#count').textContent.includes('2 / 2'),null,{timeout:60000});
  console.log('catalog resume: page two translated');
  assert.equal(await pg.locator('#results pre[data-side=translation]').first().textContent(),before,'Already rendered page unchanged');
  assert.match(await pg.locator('#results pre[data-side=translation]').nth(1).textContent(),/800 Grit 鑽石研磨墊/);
  assert.equal(seen.length,beforeResumeLookup+2,'One explicitly typed public SKU lookup and detail; automatic confidential continuation sends no document data');
  await openAdvanced(pg,'public-sku');
  await clearPublicCatalog(pg);
  await pg.locator('button.remove').first().click();
  await assertTestWorkflowState(pg,'public-auto',true);await openUtility(pg,'tools');
  await assertTestWorkflowState(pg,'page-step',false);
  // Separate ordinary synthetic source: genuine unresolved public SKU
  // (no preprinted grade), with an already-known equipment model. Automatic
  // current lookup should send only the typed public SKU search and detail.
  const autoDoc=await PDFDocument.create(),autoFont=await autoDoc.embedFont(StandardFonts.Helvetica),autoPage=autoDoc.addPage([500,360]);
  autoPage.drawText('Foamtec International PRIVATE MARKER 715149',{font:autoFont,size:10,x:40,y:250});
  autoPage.drawText('LAM 4520 oxide etch',{font:autoFont,size:10,x:40,y:220});
  autoPage.drawText('HT4580D ScrubPAD',{font:autoFont,size:12,x:40,y:190});
  const autoBefore=seen.length;
  await pg.locator('#file').setInputFiles({name:'ordinary-private-marker-715149.pdf',mimeType:'application/pdf',buffer:Buffer.from(await autoDoc.save())});
  await pg.waitForFunction(()=>document.querySelector('#public-lookup-status').textContent.includes('已補入本機型錄'),null,{timeout:35000});
  await waitAutomaticCatalogSource(pg);
  const autoRequests=seen.slice(autoBefore);
  assert.deepEqual(autoRequests.map(r=>new URL(r.url).pathname).sort(),['/wp-json/wp/v2/product/3219','/wp-json/wp/v2/search'].sort(),'Automatic unknown public SKU queries its exact search/detail; known model needs no remote discovery');
  assert.equal(await pg.locator('#public-approved').count(),0);
  assert.match(await pg.locator('#public-catalog-results').textContent(),/800 Grit 鑽石研磨墊.*HT4580D/u);
  for(const req of autoRequests){
   assert.doesNotMatch(req.url,/715149|private/i);
   assert.equal(req.method,'GET');assert.equal(req.body,null);assert.equal(req.cookie,undefined);assert.equal(req.referrer,undefined);assert.equal(new URL(req.url).searchParams.get('search'),new URL(req.url).pathname.endsWith('/search')?'HT4580D':null);
  }
  const nohit=await PDFDocument.create(),nf=await nohit.embedFont(StandardFonts.Helvetica),sh=nohit.addPage([550,370]);
  sh.drawText('Foamtec International',{font:nf,x:40,y:270,size:11});
  sh.drawText('HT999000999 ScrubPAD',{font:nf,x:40,y:210,size:11});
  sh.drawText('Degas Heater',{font:nf,x:40,y:150,size:14});
  if(live!=='live'){
   await pg.locator('button.remove').first().click();
   await pg.locator('#file').setInputFiles({name:'fallback-private.pdf',mimeType:'application/pdf',buffer:Buffer.from(await nohit.save())});
   await pg.waitForFunction(()=>document.querySelector('#public-lookup-status').textContent.includes('沒有可精確核對'),null,{timeout:35000});
   await pg.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready',null,{timeout:65000});
   assert.match(await pg.locator('#results').textContent(),/除氣加熱器/u,'Catalog miss still uses semiconductor maintenance glossary');
   assert.doesNotMatch(await pg.locator('#public-catalog-results').textContent(),/HT999000999/);
  }
  if(live!=='live'){
   await verifyCatalogReuse(pg,seen,{rememberedManual:true});
  }
  await pg.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS packaged '+device+' '+live+': private file zero egress, explicit catalog and manual retrieval, exact match, saved only verified public product, re-open/clear');
 }
}finally{
  server.close();
  console.log(device+': browser-cleanup-start');
  try{await bounded('browser-cleanup',12000,async()=>{await browser?.close();});}
  catch(e){console.error(e.message);process.exit(1);}
  console.log(device+': browser-cleanup-complete');
}

// The existing required cross-platform catalog job must also prove that an
// independently verified public identity is added, used, and never uploaded.
if(process.env.TEST_CATALOG_REUSE_ONLY==='1'&&live==='fixture'){
 const {execFileSync}=await import('node:child_process');
 execFileSync(process.execPath,['test/public-chemical-browser.mjs',device],{stdio:'inherit',timeout:110000});
 execFileSync(process.execPath,['test/public-excerpt-browser.mjs',device],{stdio:'inherit',timeout:190000});
 execFileSync(process.execPath,['test/public-research-queue-browser.mjs',device],{stdio:'inherit',timeout:35000});
 // Same browser profile and exact tested artifact; merely use the other
 // required mobile step's time budget without dropping any assertions.
 if(device==='ios-webkit'||device==='android-chromium'){
  console.log(device+': run mandatory packaged model, cross-page, and anchor-proof regressions');
  execFileSync(process.execPath,['test/parallel-inference-smoke.mjs',device],{stdio:'inherit',timeout:120000});
 }

}
