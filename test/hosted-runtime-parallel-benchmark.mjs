// Opt-in empirical cold-download test. Exact synthetic source and constrained
// Chromium network conditions are shared by the two separately built versions.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdtemp,rm,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {join,resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {stagePages} from '../scripts/stage-pages.mjs';
import {sharedRuntimeName} from '../scripts/shared-runtime-assets.mjs';
import {sharedFrameName} from '../scripts/shared-frame-assets.mjs';
const mode=process.argv[2];assert.ok(['serial','parallel'].includes(mode));
const sha=x=>createHash('sha256').update(x).digest('hex'),tmp=await mkdtemp(resolve('dist/.runtime-network-benchmark-')),out=join(tmp,'site'),prefix='/offline-manual-translator/';let manifest;
const fixturePath=resolve('dist/runtime-network-synthetic-source.pdf'),receiptPath=resolve('dist/runtime-network-'+mode+'.json');
const latency=125,downloadThroughput=12*1024*1024,uploadThroughput=6*1024*1024;
const server=createServer(async(q,r)=>{try{const name=q.url?.startsWith(prefix)?q.url.slice(prefix.length)||'index.html':'';if(q.method!=='GET')return r.writeHead(405).end();const common=name.startsWith('assets/runtime/')&&sharedRuntimeName.test(name.slice(15))&&Object.hasOwn(manifest?.shared_runtime_assets??{},name.slice(15)),frame=name.startsWith('assets/core-frames/')&&sharedFrameName.test(name.slice(19))&&Object.hasOwn(manifest?.shared_frame_assets??{},name.slice(19));if(!common&&!frame&&!['index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'].includes(name))return r.writeHead(404).end();const file=join(out,name);r.writeHead(200,{'content-type':name.endsWith('.js')?'text/javascript':name.endsWith('.bin')?'application/octet-stream':name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8','content-length':(await stat(file)).size,'cache-control':'no-store'});createReadStream(file).pipe(r);}catch{r.writeHead(404).end();}});
let browser,context;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),out,'a'.repeat(40),{assetRoot:base+prefix+'assets/core-frames/'});
 manifest=JSON.parse(await readFile(join(out,'build.json'),'utf8'));browser=await chromium.launch({executablePath:process.env.CHROME_PATH});context=await browser.newContext({viewport:{width:1200,height:900},serviceWorkers:'block'});let outside=[],requests=[],active=new Set(),peak=0,bytes=0,frames=0,start;
 await context.route(/^https?:/u,r=>r.request().method()==='GET'&&r.request().url().startsWith(base+'/')?r.continue():(outside.push(r.request().method()),r.abort()));
 const page=await context.newPage();
 const client=await context.newCDPSession(page);await client.send('Network.enable');
 // Apply controlled latency and limited aggregate transfer throughput to all
 // real browser requests, not a mocked Promise delay or estimated timing.
 await client.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput,uploadThroughput,connectionType:'cellular4g'});
 function key(r){return r.url().replace(base+prefix+'assets/runtime/','');}
 page.on('request',r=>{if(r.url().startsWith(base+prefix+'assets/core-frames/'))frames++;const name=key(r);if(!name.endsWith('.bin')||!manifest.shared_runtime_assets[name])return;active.add(r);peak=Math.max(peak,active.size);requests.push({name,at:Math.round(performance.now()-(start??performance.now()))});bytes+=manifest.shared_runtime_assets[name].bytes;});
 for(const event of ['requestfinished','requestfailed'])page.on(event,r=>active.delete(r));
 await page.goto(base+prefix,{waitUntil:'load',timeout:120000});assert.equal(requests.length,0);assert.equal(frames,0);
 const hints=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory??null,connection:{effectiveType:navigator.connection?.effectiveType??null,downlink:navigator.connection?.downlink??null,rtt:navigator.connection?.rtt??null}}));
 let fixture;
 if(mode==='serial'){
  const bmp=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];});
  const p=await PDFDocument.create();p.setCreationDate(new Date('2026-01-01T00:00:00Z'));p.setModificationDate(new Date('2026-01-01T00:00:00Z'));const f=await p.embedFont(StandardFonts.Helvetica),im=await p.embedPng(Buffer.from(bmp,'base64')),g=p.addPage([500,360]);g.drawText('A peculiar instrument traverses the garden beside the station.',{x:35,y:320,font:f,size:11});g.drawImage(im,{x:45,y:100,width:410,height:74});fixture=Buffer.from(await p.save({useObjectStreams:false}));await writeFile(fixturePath,fixture,{flag:'wx'});
 }else fixture=await readFile(fixturePath);
 for(const [id,value]of [['public-auto',false],['public-sentence-enable',false],['auto-start',true]])await page.locator('#'+id).evaluate((e,v)=>{e.checked=v;e.dispatchEvent(new Event('change'));},value);
 start=performance.now();await page.locator('#file').setInputFiles({name:'runtime-network-synthetic.pdf',mimeType:'application/pdf',buffer:fixture});
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.getElementById('status')?.dataset.bad==='true',null,{timeout:180000});
 const ms=Math.round(performance.now()-start);assert.equal(await page.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);const body=(await page.locator('#results').textContent()).trim(),figure=(await page.locator('#ocr-results').textContent()).trim();assert.match(body,/[\p{Script=Han}]/u);assert.match(figure,/DEGAS HEATER/iu);assert.equal(frames,0);assert.deepEqual(outside,[]);
 const receipt={mode,latency,downloadThroughput,uploadThroughput,hints,sourceSHA:sha(fixture),bodySHA:sha(body),figureSHA:sha(figure),body,figure,ms,downloadCount:requests.length,bytes,peak,frames,externalRequests:0};
 if(mode==='parallel'){const prior=JSON.parse(await readFile(resolve('dist/runtime-network-serial.json'),'utf8'));assert.equal(receipt.sourceSHA,prior.sourceSHA);assert.equal(receipt.bodySHA,prior.bodySHA);assert.equal(receipt.figureSHA,prior.figureSHA);assert.equal(receipt.bytes,prior.bytes);assert.equal(receipt.downloadCount,prior.downloadCount);assert.ok(receipt.peak>prior.peak,'browser must demonstrate increased genuine request concurrency');receipt.speedup=prior.ms/ms;}
 await writeFile(receiptPath,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({...receipt,body:undefined,figure:undefined}));
}finally{await context?.close();await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));await rm(tmp,{recursive:true,force:true});}
