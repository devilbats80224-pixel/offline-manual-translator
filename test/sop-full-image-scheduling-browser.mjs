import {localFullSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
// Generated two-page native text + image document, actual authenticated full
// SOP handoff and actual offline OCR. No original/customer files or mock OCR.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8');
const sha=createHash('sha256').update(html).digest('hex');
assert.equal(manifest.split('\n').find(x=>x.endsWith('  維修手冊_離線翻譯.html'))?.split(' ')[0],sha);
const sop=localFullSopByteBridge(html,{verifiedHostPreview:true});
const server=createServer((q,r)=>{
 if(q.method!=='GET')return r.writeHead(405).end();
 if(q.url==='/sop-browser/')return r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end('<!doctype html><html><body></body></html>');
 if(q.url==='/offline-manual-translator/sop-full.html')return sendExactPackageBody(r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}),sop);
 r.writeHead(404).end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
let browser,stage='launch',outward=0,last=null;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']});
 const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true});
 try{
  await context.route(/^https?:/u,r=>{const u=new URL(r.request().url());if(r.request().method()==='GET'&&r.request().isNavigationRequest()&&u.origin===base&&['/sop-browser/','/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
  await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
  await context.addInitScript(()=>{
   if(!location.pathname.endsWith('/sop-full.html'))return;
   window.fixtureStorageWrites=0;window.fixtureIdbOpens=0;
   const originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){window.fixtureStorageWrites++;return originalSet.apply(this,args);};
   const originalOpen=indexedDB.open.bind(indexedDB);indexedDB.open=(...args)=>{window.fixtureIdbOpens++;return originalOpen(...args);};
  });
  const page=await context.newPage();await page.goto(base+'/sop-browser/');
  const bitmap=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1000;c.height=180;const g=c.getContext('2d');
   g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
   return c.toDataURL('image/png').split(',')[1];
  });
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([500,500]).drawText('Chamber',{x:30,y:440,size:14,font});
  const second=doc.addPage([500,500]);second.drawText('Wafer',{x:30,y:420,size:14,font});
  second.drawImage(await doc.embedPng(Buffer.from(bitmap,'base64')),{x:30,y:180,width:410,height:74});
  stage='authenticated-full-handoff';
  await page.evaluate(bytes=>{
   window.fixtureTerminal=null;const frame=document.createElement('iframe');frame.src='/offline-manual-translator/sop-full.html';frame.style.cssText='width:100%;height:900px;';let sent=false;
   addEventListener('message',e=>{
    if(sent||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1'||!(/^[a-f0-9]{32}$/.test(e.data.nonce)))return;
    sent=true;const channel=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.fixturePort=channel.port1;
    channel.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.fixtureTerminal=data.type;};
    channel.port1.start();frame.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:e.data.nonce,page:2,file:new File([new Uint8Array(bytes)],'synthetic-full-sop.pdf',{type:'application/pdf'})},location.origin,[channel.port2]);
   });document.body.append(frame);
  },[...await doc.save()]);
  await page.waitForFunction(()=>window.fixtureTerminal!==null,null,{timeout:90000});
  assert.equal(await page.evaluate(()=>window.fixtureTerminal),'sop:full-accepted:v1');
  const view=page.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(view);
  const state=()=>view.evaluate(()=>({bodyPages:document.querySelectorAll('#results > section').length,imagePages:document.querySelectorAll('#ocr-results > section').length,
   saveReady:document.getElementById('save')?.disabled===false,error:document.getElementById('status')?.dataset.bad==='true',storageWrites:window.fixtureStorageWrites,idbOpens:window.fixtureIdbOpens}));
  const before=await state();assert.deepEqual(before,{bodyPages:0,imagePages:0,saveReady:false,error:false,storageWrites:0,idbOpens:0});
  await view.evaluate(()=>{
   window.fixtureEarlyReady=false;window.fixtureBodyBeforeImages=false;
   const check=()=>{const body=document.querySelectorAll('#results > section').length,images=document.querySelectorAll('#ocr-results > section').length;
    if(body===2&&images<2)window.fixtureBodyBeforeImages=true;
    if(document.getElementById('save')?.disabled===false&&images<2)window.fixtureEarlyReady=true;};
   new MutationObserver(check).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});check();
  });
  stage='explicit-Go';await view.locator('#go').click({timeout:15000});
  stage='required-image-reading';
  await view.waitForFunction(()=>document.getElementById('save')?.disabled===false||document.getElementById('status')?.dataset.bad==='true',null,{timeout:120000});
  last=await state();assert.deepEqual(last,{bodyPages:2,imagePages:2,saveReady:true,error:false,storageWrites:0,idbOpens:0});
  const observation=await view.evaluate(()=>({earlyReady:window.fixtureEarlyReady,bodyBeforeImages:window.fixtureBodyBeforeImages}));
  assert.deepEqual(observation,{earlyReady:false,bodyBeforeImages:true});
  const images=await view.locator('#ocr-results > section').evaluateAll(xs=>xs.map(x=>({source:x.querySelector('[data-side=source]')?.textContent??'',target:x.querySelector('[data-side=translation]')?.textContent??''})));
  assert.match(images[1].source,/DEGAS HEATER/iu);assert.match(images[1].target,/除氣加熱器/u);
  assert.doesNotMatch(images[0].source,/DEGAS HEATER/iu);
  stage='actual-save';const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),view.locator('#save').click({timeout:15000})]);
  let savedPages;try{savedPages=(await PDFDocument.load(await readFile(await download.path()))).getPageCount();}finally{await download.delete();}
  assert.equal(savedPages,2);assert.equal(outward,0);
  assert.deepEqual(await state(),last);
  console.log(JSON.stringify({case:'actual-authenticated-full-sop-local-image-reading',packageSHA:sha,before,last,observation,savedPages,outward}));
 }finally{await context.close();}
}catch(error){console.error(JSON.stringify({case:'actual-authenticated-full-sop-local-image-reading',stage,actual:error.name,last,outward}));throw error;}
finally{await browser?.close();server.closeAllConnections();server.close();await once(server,'close');}
