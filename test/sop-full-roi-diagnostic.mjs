import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve} from 'node:path';
const root=resolve(process.argv[2]??'pages-output'),asset=resolve(root,'sop-full.html');
const parent=`<!doctype html><title>Synthetic SOP</title><script>
 let child, count=0;
 addEventListener('message', e=>{
  if(e.origin!==location.origin||e.source!==child?.contentWindow||e.data?.type!=='sop:full-ready:v1'||++count!==1)return;
  const c=new MessageChannel(); window.port=c.port1;
  c.port1.onmessage=({data})=>document.documentElement.dataset.reply=data.type;
  child.contentWindow.postMessage({type:'sop:full-open:v1',id:'1'.repeat(32),nonce:e.data.nonce,file:window.original,page:2},location.origin,[c.port2]);
 });
 function start(file){window.original=file;child=document.createElement('iframe');child.src='/offline-manual-translator/sop-full.html';child.title='Region translator';child.style='width:100%;height:880px;border:0';document.body.append(child);}
 </script><body></body>`;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method!=='GET')return res.writeHead(405).end();
 if(url.pathname==='/sop-browser/')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(parent);
 if(url.pathname!=='/offline-manual-translator/sop-full.html')return res.writeHead(404).end();
 const size=(await stat(asset)).size;
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});createReadStream(asset).pipe(res);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']});
 const context=await browser.newContext({viewport:{width:1300,height:940},serviceWorkers:'block'});
 const network=[],errors=[];
 await context.route(/^https?:/u,r=>{
  const u=new URL(r.request().url());
  if(r.request().method()==='GET'&&u.origin===base&&['/sop-browser/','/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();
  network.push([r.request().method(),u.origin,u.pathname]);return r.abort();
 });
 await context.addInitScript(()=>{
  window.regionStorageWrites=0;
  const original=Storage.prototype.setItem;
  if(location.pathname==='/sop-browser/')original.call(localStorage,'paperflow.private-corrections.v1.enabled','on');
  if(location.pathname.endsWith('/sop-full.html')){
   window.sopIndexedDbOpens=0;
   const nativeOpen=indexedDB.open.bind(indexedDB);
   indexedDB.open=(...args)=>{window.sopIndexedDbOpens++;return nativeOpen(...args);};
   window.priorMemoryWasOn=localStorage.getItem('paperflow.private-corrections.v1.enabled')==='on';
   Storage.prototype.setItem=function(...args){window.regionStorageWrites++;return original.apply(this,args);};
  }
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/sop-browser/');
 const bitmap=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1000;c.height=180;
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
  return c.toDataURL('image/png').split(',')[1];
 });
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 doc.addPage([500,500]).drawText('PAGE ONE MUST NOT DRIVE THE CROP',{x:30,y:440,size:14,font});
 const second=doc.addPage([500,500]);second.drawText('Chamber Status',{x:30,y:420,size:14,font});
 second.drawImage(await doc.embedPng(Buffer.from(bitmap,'base64')),{x:30,y:180,width:410,height:74});
 await page.evaluate(data=>start(new File([Uint8Array.from(data)],'synthetic-roi.pdf',{type:'application/pdf'})),[...await doc.save()]);
 await page.waitForFunction(()=>document.documentElement.dataset.reply==='sop:full-accepted:v1',null,{timeout:70000});
 const frame=page.frameLocator('iframe[title="Region translator"]'),area=frame.locator('#pdf-compare-stage[data-ready="true"][data-page="2"][data-region="true"]');
 await area.waitFor({timeout:45000});await area.scrollIntoViewIfNeeded();
 assert.equal(await frame.locator('html').evaluate(()=>priorMemoryWasOn),true);
 assert.equal(await frame.locator('#memory-enabled').isChecked(),false);
 assert.equal(await frame.locator('#region-remember').isVisible(),false);
 await area.evaluate(el=>{window.__roiEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>window.__roiEvents.push({type:e.type,x:e.clientX,y:e.clientY}),true);});
 const hit=async()=>area.evaluate(el=>{const r=el.getBoundingClientRect(),points=[[.067,.505],[.55,.617]].map(([x,y])=>{const p=[r.x+r.width*x,r.y+r.height*y],h=document.elementFromPoint(...p);return {p,hit:el.contains(h),id:h?.id??null};});return {r:{x:r.x,y:r.y,w:r.width,h:r.height},viewport:[innerWidth,innerHeight],points,events:window.__roiEvents};});
 const before=await hit();console.log('ROI_BEFORE',JSON.stringify(before));
 if(!before.points.every(p=>p.hit)){
  await area.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
  console.log('ROI_AFTER_SCROLL',JSON.stringify(await hit()));
 }
 const dims=await area.boundingBox();assert.ok(dims);console.log('ROI_ROOT_BOX',JSON.stringify(dims));
 assert.ok((await hit()).points.every(p=>p.hit),'both exact ROI points must hit the actual page');
 await page.mouse.move(dims.x+dims.width*.067,dims.y+dims.height*.505);await page.mouse.down();
 await page.mouse.move(dims.x+dims.width*.55,dims.y+dims.height*.617,{steps:6});await page.mouse.up();
 console.log('ROI_EVENTS',JSON.stringify(await hit()));
 const deadline=Date.now()+70000;
 let source='',zh='';
 do{
  // Sample both fields in the same browser turn: OCR and its translation
  // can complete between separate protocol reads, yielding a torn result.
  [source,zh]=await frame.locator('html').evaluate(()=>[
   document.querySelector('#region-source').value,document.querySelector('#region-translation').value,
  ]);
  if(/除氣加熱器/u.test(zh))break;
  await new Promise(ok=>setTimeout(ok,250));
 }while(Date.now()<deadline);
 assert.match(source,/DEGAS HEATER/iu,JSON.stringify({phase:'staged SOP image source',expected:'selected image source',actualHasText:Boolean(source),status:await frame.locator('#region-status').textContent(),errors}));
 assert.doesNotMatch(source,/PAGE ONE|Chamber Status/iu);
 assert.match(zh,/除氣加熱器/u,await frame.locator('#region-status').textContent());
 assert.equal(await area.getAttribute('data-page'),'2');
 assert.equal(await frame.locator('html').evaluate(()=>regionStorageWrites),0);
 assert.equal(await frame.locator('html').evaluate(()=>sopIndexedDbOpens),0,'The offline SOP helper must not open standalone app storage');
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({page:2,source,translation:zh,fullDocumentTranslationStarted:false,outsideRequests:network.length,persistentWrites:0,indexedDbOpens:0}));
}finally{await browser?.close();server.close();}
