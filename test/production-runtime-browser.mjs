// Real synthetic public fixture: exact staged package, distinct device contexts, no private sources.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,rename,rm} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {stagedSharedPaths,serveStagedShared} from './hosted-shared-assets.mjs';
const site=resolve(process.argv[2]??'private-pages'),manifest=JSON.parse(await readFile(join(site,'build.json'))),paths=stagedSharedPaths(manifest),prefix='/offline-manual-translator/',port=Number(process.env.PAPERFLOW_STAGE_TEST_PORT??48768),base='http://127.0.0.1:'+port;
const server=createServer(async(q,r)=>{if(serveStagedShared(paths,site,q,r))return;const name=q.url===prefix?'index.html':q.url?.slice(prefix.length);if(q.method!=='GET'||!['index.html','offline.html','sop-pdf.html','sop-full.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].includes(name))return r.writeHead(404).end();const file=join(site,name);r.writeHead(200,{'content-type':name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.png')?'image/png':'application/manifest+json','content-length':(await stat(file)).size});createReadStream(file).pipe(r);});
const unknown=process.argv.includes('--unknown');let reconstructedDownload=null;
const H=x=>createHash('sha256').update(x).digest('hex'), receipts=[];
let browser;
try{
 await new Promise(r=>server.listen(port,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']});
 for(const device of unknown?['hosted-unknown','standalone-unknown']:process.argv.includes('--android-only')?['android']:['desktop','android']){
  const c=await browser.newContext({...device!=='android'?{viewport:{width:1200,height:900}}:devices['Pixel 7'],serviceWorkers:'block',acceptDownloads:true});let outside=[],errors=[],all=[],binCount=0,bytes=0,peak=0,active=new Set();
  try{
   await c.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());return q.method()==='GET'&&u.origin===base&&u.pathname.startsWith(prefix)?r.continue():(outside.push(q.method()),r.abort());});
   const page=await c.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{const p=new URL(r.url()).pathname;all.push(p);if(paths.has(p)&&p.endsWith('.bin')){binCount++;bytes+=paths.get(p).bytes;active.add(r);peak=Math.max(peak,active.size);}});for(const ev of ['requestfinished','requestfailed'])page.on(ev,r=>active.delete(r));
   const cdp=await c.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:125,downloadThroughput:12*1024*1024,uploadThroughput:6*1024*1024,connectionType:'cellular4g'});
   let start=performance.now();const local=device==='standalone-unknown';if(local&&manifest.offline_delivery==='assembled-v1'){
    await page.goto(base+prefix,{waitUntil:'load',timeout:120000});
    const got=page.waitForEvent('download',{timeout:180000});await page.locator('#paperflow-offline-download').click();const d=await got;const downloaded=await d.path();reconstructedDownload=downloaded+'.html';await rename(downloaded,reconstructedDownload);
    const h=createHash('sha256');for await(const b of createReadStream(reconstructedDownload))h.update(b);
    assert.equal(h.digest('hex'),manifest.offline_html_sha256);assert.equal((await stat(reconstructedDownload)).size,manifest.offline_html_bytes);
    binCount=0;bytes=0;peak=0;active.clear();all.length=0;
   }
   if(local)await c.setOffline(true);await page.goto(local?pathToFileURL(reconstructedDownload??join(site,'offline.html')).href:base+prefix,{waitUntil:'load',timeout:120000});const startupMs=Math.round(performance.now()-start);assert.equal(binCount,0);assert.ok(await page.locator('#file').isEnabled());
   for(const [id,value]of [['public-auto',false],['public-sentence-enable',false],['auto-start',true]])await page.locator('#'+id).evaluate((e,v)=>{e.checked=v;e.dispatchEvent(new Event('change'));},value);
   const pdf=await PDFDocument.create();pdf.setCreationDate(new Date('2026-01-01T00:00:00Z'));pdf.setModificationDate(new Date('2026-01-01T00:00:00Z'));const font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([500,360]);p.drawText(unknown?'A peculiar instrument traverses the garden beside the station.':'Vacuum pressure gauge',{x:50,y:310,font,size:unknown?11:16});p.drawText('AB-12345',{x:50,y:270,font,size:12});
   const image=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});
   p.drawImage(await pdf.embedPng(Buffer.from(image,'base64')),{x:45,y:100,width:410,height:74});
   const fixture=Buffer.from(await pdf.save());start=performance.now();await page.locator('#file').setInputFiles({name:'known-public-synthetic.pdf',mimeType:'application/pdf',buffer:fixture});
   await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.getElementById('status')?.dataset.bad==='true',null,{timeout:180000});
   assert.equal(await page.locator('#status').evaluate(e=>e.dataset.bad==='true'),false,await page.locator('#status').textContent());
   const body=await page.locator('#results').textContent(),figure=await page.locator('#ocr-results').textContent();
   if(unknown)assert.match(body,/\p{Script=Han}/u);else assert.match(body,/真空壓力計/u);assert.match(figure,/DEGAS HEATER/iu);
   await page.locator('#pdf-compare-stage[data-page="1"][data-ready="true"][data-images-ready="true"]').waitFor({timeout:20000});
   const knownMs=Math.round(performance.now()-start);
   await c.setOffline(true);const save=page.waitForEvent('download',{timeout:30000});await page.locator('#save').click();const dl=await save;const saved=await readFile(await dl.path());assert.equal((await PDFDocument.load(saved)).getPageCount(),1);
   await c.setOffline(false);
   const orig=await page.locator('#results').textContent();assert.equal(orig,body);
   assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);if(local)assert.equal(all.filter(p=>p.startsWith(prefix)).length,0);
   receipts.push({device,startupMs,knownMs,binCount,downloadBytes:bytes,peak,bodySHA:H(body),figureSHA:H(figure),sourceSHA:H(fixture),savedSHA:H(saved),nativeReopenedPages:1,external:outside.length});
   console.log(JSON.stringify(receipts.at(-1)));
  }finally{await c.close();if(reconstructedDownload){await rm(reconstructedDownload,{force:true});reconstructedDownload=null;}}
 }
 if(unknown){assert.equal(receipts[0].sourceSHA,receipts[1].sourceSHA);assert.equal(receipts[0].bodySHA,receipts[1].bodySHA);assert.equal(receipts[0].figureSHA,receipts[1].figureSHA);assert.equal(receipts[0].savedSHA,receipts[1].savedSHA);assert.equal(receipts[1].binCount,0);}
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
