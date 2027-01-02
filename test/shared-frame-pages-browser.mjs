import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,stat,mkdtemp,rm} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {exerciseHostedNativeLazy} from './hosted-native-lazy-browser.mjs';
import {runTestWithCleanup} from './test-primary-failure-cleanup.mjs';
import {exerciseHostedStartup} from './hosted-app-startup-browser.mjs';
import {chromium,webkit} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {stagePages} from '../scripts/stage-pages.mjs';
import {launchFiles} from '../scripts/pages-launch-icons.mjs';
import {sharedRuntimeName} from '../scripts/shared-runtime-assets.mjs';
import {sharedFrameName} from '../scripts/shared-frame-assets.mjs';
const root=resolve(process.argv[2]),source=await readFile(join(root,'fixtures','foamtec-02.pdf')),edition='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a';
assert.equal(createHash('sha256').update(source).digest('hex'),edition);
const fake=await PDFDocument.create(),pg=fake.addPage(),font=await fake.embedFont(StandardFonts.Helvetica);pg.drawText('Synthetic unrelated inventory example',{x:50,y:700,font,size:12});const unknown=Buffer.from(await fake.save());
const tmp=await mkdtemp(resolve('dist/.shared-frame-browser-')),out=join(tmp,'site'),prefix='/offline-manual-translator/';let manifest,requests=[],runtimeRequests=[];
const server=createServer(async(q,r)=>{try{const path=q.url;if(q.method!=='GET')return r.writeHead(405).end();
 if(path==='/sop-browser/')return r.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><body></body>');
 if(!path.startsWith(prefix))return r.writeHead(404).end();const name=path.slice(prefix.length)||'index.html';
 const common=name.startsWith('assets/runtime/')&&sharedRuntimeName.test(name.slice(15))&&Object.hasOwn(manifest?.shared_runtime_assets||{},name.slice(15));const asset=name.startsWith('assets/core-frames/')&&sharedFrameName.test(name.slice(19))&&Object.hasOwn(manifest?.shared_frame_assets||{},name.slice(19));
 if(!asset&&!common&&!['index.html','sop-full.html','sop-pdf.html',...launchFiles].includes(name))return r.writeHead(404).end();
 if(asset)requests.push(name.slice(19));if(common)runtimeRequests.push(name.slice(15));const file=join(out,name);r.writeHead(200,{'content-type':asset||name.endsWith('.bin')?'application/octet-stream':name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8','content-length':(await stat(file)).size});createReadStream(file).pipe(r);
 }catch{r.writeHead(404).end();}});
let browser,hostedPort,stage='shared-frame-stage';
await runTestWithCleanup({stage:()=>stage,cleanups:[
 ['shared-frame-browser-cleanup',()=>browser?.close()],
 ['shared-frame-server-cleanup',()=>{if(server.listening){server.closeAllConnections();return new Promise(r=>server.close(r));}}],
 ['shared-frame-temp-cleanup',()=>rm(tmp,{recursive:true,force:true})]
],run:async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));hostedPort=server.address().port;const base='http://127.0.0.1:'+hostedPort;
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),out,process.env.GITHUB_SHA??'a'.repeat(40),{assetRoot:base+prefix+'assets/core-frames/'});
 manifest=JSON.parse(await readFile(join(out,'build.json'),'utf8'));const localSourceOnly=!manifest.shared_frame_assets,expected=Object.keys(manifest.shared_frame_assets??{}).find(n=>n.startsWith(edition+'-'));assert.ok(expected||localSourceOnly&&manifest.offline_delivery==='assembled-v1');const shell=await readFile(join(out,'index.html'),'utf8'),runtimes=JSON.parse(/<script type="application\/json" id="paperflow-runtime-manifest">([^<]+)<\/script>/u.exec(shell)[1]),modelNames=new Set(runtimes.translation.filter(x=>'data-resource'in x.attrs).map(x=>x.name));
 const engine=process.env.SHARED_FRAME_ENGINE==='webkit'?webkit:chromium;browser=await engine.launch(engine===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 for(const mobile of process.argv.includes('--native-only')?[]:[false,true]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1200,height:900},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'}),outward=[];
  stage=mobile?'shared-frame-mobile':'shared-frame-desktop';
  await runTestWithCleanup({stage:()=>stage,cleanups:[['shared-frame-context-cleanup',()=>context.close()]],run:async()=>{
   await context.route(/^https?:/u,r=>{const req=r.request();if(req.method()==='GET'&&req.url().startsWith(base+'/'))return r.continue();outward.push(req.method()+' '+new URL(req.url()).origin);return r.abort();});
   const page=await context.newPage();requests=[];runtimeRequests=[];const start=performance.now();await page.goto(base+prefix,{waitUntil:'load',timeout:120000});assert.equal(await page.locator('script[data-native-pdf-worker],script[data-native-serif-font]').count(),0,'native PDF assets must not be resident in a fresh homepage');assert.deepEqual(requests,[]);assert.equal(runtimeRequests.filter(n=>n.endsWith('.js')).length,1,'initial ordinary UI loads only the small launcher; app acquisition is deferred');assert.equal(await page.locator('html').getAttribute('data-paperflow-hosted-app-state'),'idle');assert.equal(runtimeRequests.filter(n=>n.endsWith('.bin')).length,0);
   await page.locator('#relation-open').click();await page.locator('#relation-panel').waitFor({state:'visible'});assert.equal(await page.locator('html').getAttribute('data-paperflow-hosted-app-state'),'ready');assert.equal(runtimeRequests.filter(n=>n.endsWith('.js')).length,2,'first meaningful interaction acquires one app script');await page.locator('#relation-search').fill('Wafer');assert.match(await page.locator('#relation-list').textContent(),/wafer/iu);await page.locator('#utility-close').click();
   const startupMs=Math.round(performance.now()-start);console.log(JSON.stringify({mobile,startupMs,startupRuntimeBytes:runtimeRequests.reduce((sum,n)=>sum+manifest.shared_runtime_assets[n].bytes,0),startupNativeAssets:0}));
   const toggle=async(v,id,value)=>v.locator(id).evaluate((e,value)=>{e.checked=value;e.dispatchEvent(new Event('change'));},value);
   await toggle(page,'#public-auto',false);await toggle(page,'#public-sentence-enable',false);await toggle(page,'#auto-start',false);
   await page.locator('#file').setInputFiles({name:'synthetic-other.pdf',mimeType:'application/pdf',buffer:unknown});await page.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:30000});assert.deepEqual(requests,[],'unknown upload must not request any shared data');
   if(!mobile){const bmp=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});const p=await PDFDocument.create(),f=await p.embedFont(StandardFonts.Helvetica),im=await p.embedPng(Buffer.from(bmp,'base64')),g=p.addPage([500,360]);g.drawText('A peculiar instrument traverses the garden beside the station.',{x:35,y:320,font:f,size:11});g.drawImage(im,{x:45,y:100,width:410,height:74});await page.reload({waitUntil:'load',timeout:120000});await toggle(page,'#public-auto',false);await toggle(page,'#public-sentence-enable',false);await toggle(page,'#auto-start',true);runtimeRequests=[];await page.locator('#file').setInputFiles({name:'synthetic-actual-ocr-and-model.pdf',mimeType:'application/pdf',buffer:Buffer.from(await p.save())});await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.getElementById('status')?.dataset.bad==='true',null,{timeout:120000});assert.equal(await page.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);assert.match(await page.locator('#ocr-results').textContent(),/DEGAS HEATER/iu);assert.ok(await page.locator('#results').textContent().then(t=>/[\p{Script=Han}]/u.test(t)));assert.deepEqual(requests,[],'unknown original only uses shared engine assets, not public document snapshots');assert.ok(runtimeRequests.filter(n=>n.endsWith('.bin')).length>0);assert.deepEqual(outward,[]);console.log(JSON.stringify({runtimeActualUses:runtimeRequests.filter(n=>n.endsWith('.bin')).length,declaredBytes:runtimeRequests.filter(n=>n.endsWith('.bin')).reduce((n,k)=>n+manifest.shared_runtime_assets[k].bytes,0),actualOCR:true,actualTranslation:true,sourceRequests:0}));}
   runtimeRequests=[];
   await page.reload({waitUntil:'load',timeout:120000});
   const appURL=await page.locator('#paperflow-hosted-app').evaluate(t=>t.content.querySelector('script').src);
   // Prior actual startup installed the exact verified public app cache.
   // Intentionally remove only that one entry in this isolated fixture to
   // prove a genuine cold transfer interruption, rather than expecting an
   // HTTP abort while the product correctly reuses an offline cached app.
   const cleared=await page.evaluate(async url=>{const cache=await caches.open('paperflow.public-app.v1'),existing=await cache.match(url);if(!existing)return false;const bytes=await existing.arrayBuffer(),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');return url.endsWith(sha+'.js')&&await cache.delete(url)&&!await cache.match(url);},appURL);assert.equal(cleared,true,'known warm app was exact, then only its cache entry was removed for the explicit cold retry fixture');let firstAppFailure=true;
   const failFirstApp=route=>{if(firstAppFailure){firstAppFailure=false;return route.abort();}return route.fallback();};
   await page.route(appURL,failFirstApp);await page.locator('#file').setInputFiles({name:'renamed-known-public.pdf',mimeType:'application/pdf',buffer:source});
   await page.waitForFunction(()=>document.documentElement.dataset.paperflowHostedAppState==='retry');assert.equal(await page.locator('#file').evaluate(e=>e.files.length),1,'interrupted app transfer preserves selected source file');await page.unroute(appURL,failFirstApp);await page.getByRole('button',{name:'重試載入'}).click();await page.waitForFunction(()=>document.documentElement.dataset.paperflowHostedAppState==='ready');if(!await page.locator('#auto-start').isChecked()){await toggle(page,'#auto-start',true);if(!await page.locator('#go').isDisabled())await page.locator('#go').click();}
   await page.waitForFunction(()=>document.querySelector('#results > section')&&document.getElementById('pdf-compare-open')?.disabled===false,null,{timeout:90000});assert.deepEqual(requests,localSourceOnly?[]:[expected],'exact known edition fetches only its pinned shared bytes once');assert.equal(await page.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);
   assert.deepEqual(outward,[]);
   assert.equal(runtimeRequests.filter(n=>localSourceOnly?modelNames.has(n):n.endsWith('.bin')).length,0,'known exact source does not fetch model; local source native/OCR engines may read independent geometry');console.log(JSON.stringify({mobile,rootKnownRequests:requests.length,unknownRequests:0,edition,assetBytes:localSourceOnly?0:manifest.shared_frame_assets[expected].bytes}));
   // The two SOP entries start with no shared traffic. For a full-document
   // authenticated handoff, only explicit Go may obtain that same asset.
   requests=[];await page.goto(base+'/sop-browser/');await page.evaluate(bytes=>{window.qaTerminal=null;const f=document.createElement('iframe');f.src='/offline-manual-translator/sop-full.html';let sent=false;addEventListener('message',e=>{if(sent||e.source!==f.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;sent=true;const c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:e.data.nonce,page:1,file:new File([new Uint8Array(bytes)],'renamed-known.pdf',{type:'application/pdf'})},location.origin,[c.port2]);});document.body.append(f);},[...source]);await page.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:90000});assert.equal(await page.evaluate(()=>window.qaTerminal),'sop:full-accepted:v1');assert.deepEqual(requests,[]);const view=page.frames().find(x=>x.url()===base+prefix+'sop-full.html');assert.ok(view);await view.locator('#go').click();await view.waitForFunction(()=>document.querySelector('#results > section')||document.getElementById('status')?.dataset.bad==='true',null,{timeout:90000});assert.equal(await view.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);assert.deepEqual(requests,localSourceOnly?[]:[expected]);assert.deepEqual(outward,[]);console.log(JSON.stringify({mobile,sopExplicitGo:requests.length,sopBeforeGo:0}));
  }});
 }
 stage='shared-frame-native-lazy';if(engine===chromium)await exerciseHostedNativeLazy({browser,url:base+prefix,base,manifest,runtimeRequests:()=>runtimeRequests,resetRequests:()=>{runtimeRequests=[];},offlineUrl:pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href});
 // Reuse the exact staged package and its bound URL; the focused HTTP 503 /
 // immutable warm-cache test needs real cache semantics, unlike route-based
 // privacy interception above. No second build, stage, or asset copies.
 stage='shared-frame-hosted-startup';if(engine===chromium&&!process.argv.includes('--native-only')){
  await browser.close();browser=null;server.closeAllConnections();await new Promise(r=>server.close(r));
  await exerciseHostedStartup({stage:out,original:join(root,'fixtures','foamtec-02.pdf'),port:hostedPort,focusedOnly:true,skipEager:true});
 }
}});
