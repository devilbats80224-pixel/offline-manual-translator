import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve} from 'node:path';
const root=resolve(process.argv[2]??'pair-proof');
const served={
 '/sop-browser/':'sop-browser/index.html',
 '/sop-browser/app.js':'sop-browser/app.js',
 '/sop-browser/local-reader.js':'sop-browser/local-reader.js',
 '/sop-browser/style.css':'sop-browser/style.css',
 '/sop-browser/mobile-pdf.mjs':'sop-browser/mobile-pdf.mjs',
 '/sop-browser/pdf.min.mjs':'sop-browser/pdf.min.mjs',
 '/sop-browser/pdf.worker.min.mjs':'sop-browser/pdf.worker.min.mjs',
 '/offline-manual-translator/sop-full.html':'offline-manual-translator/sop-full.html',
};
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 if(req.method!=='GET'||!Object.hasOwn(served,path))return res.writeHead(404).end();
 const file=resolve(root,served[path]),size=(await stat(file)).size;
 const type=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':'text/javascript';
 res.writeHead(200,{'content-type':type,'content-length':size});createReadStream(file).pipe(res);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']});
 const mobile=process.env.ROI_MOBILE==='1';
 const context=await browser.newContext({...(mobile?devices['Pixel 7']:{viewport:{width:1300,height:940}}),serviceWorkers:'block'});
 const network=[],errors=[];
 await context.route(/^https?:/u,r=>{
  const u=new URL(r.request().url());
  if(r.request().method()==='GET'&&u.origin===base&&Object.hasOwn(served,u.pathname))return r.continue();
  network.push([r.request().method(),u.origin,u.pathname]);return r.abort();
 });
 await context.addInitScript(()=>{
  window.regionStorageWrites=0;
  const original=Storage.prototype.setItem;
  if(location.pathname==='/sop-browser/')original.call(localStorage,'paperflow.private-corrections.v1.enabled','on');
  if(location.pathname.endsWith('/sop-full.html')){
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
 await page.locator('#single-files').setInputFiles({name:'synthetic-roi.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
 await page.locator('.card .open').click();
 await page.locator('.pdf-viewer[data-rendered-page="1"]').waitFor({timeout:15000});
 await page.getByRole('button',{name:'下一頁',exact:true}).click();
 await page.locator('.pdf-viewer[data-rendered-page="2"]').waitFor({timeout:15000});
 await page.getByRole('button',{name:'框選翻譯',exact:true}).click();
 const frame=page.frameLocator('iframe[title="離線框選翻譯"]'),area=frame.locator('#pdf-compare-stage[data-ready="true"][data-page="2"][data-region="true"]');
 await area.waitFor({timeout:45000});await area.scrollIntoViewIfNeeded();
 assert.equal(await frame.locator('html').evaluate(()=>priorMemoryWasOn),true);
 assert.equal(await frame.locator('#memory-enabled').isChecked(),false);
 assert.equal(await frame.locator('#region-remember').isVisible(),false);
 const dims=await area.boundingBox();
 const start={x:dims.x+dims.width*.067,y:dims.y+dims.height*.505};
 const finish={x:dims.x+dims.width*.55,y:dims.y+dims.height*.617};
 if(mobile){
  const cdp=await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
  for(let step=1;step<=6;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(finish.x-start.x)*step/6,y:start.y+(finish.y-start.y)*step/6}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{
  await page.mouse.move(start.x,start.y);await page.mouse.down();
  await page.mouse.move(finish.x,finish.y,{steps:6});await page.mouse.up();
 }
 const deadline=Date.now()+70000;
 let source='',zh='';
 do{
  source=await frame.locator('#region-source').inputValue();zh=await frame.locator('#region-translation').inputValue();
  if(/除氣加熱器/u.test(zh))break;
  await new Promise(ok=>setTimeout(ok,250));
 }while(Date.now()<deadline);
 assert.match(source,/DEGAS HEATER/iu);
 assert.doesNotMatch(source,/PAGE ONE|Chamber Status/iu);
 assert.match(zh,/除氣加熱器/u,await frame.locator('#region-status').textContent());
 assert.equal(await area.getAttribute('data-page'),'2');
 assert.equal(await frame.locator('html').evaluate(()=>regionStorageWrites),0);
 await page.getByRole('button',{name:'〈 回到原頁',exact:true}).click();
 await page.locator('.pdf-viewer[data-rendered-page="2"]').waitFor();
 assert.equal(await page.getByRole('spinbutton',{name:'PDF 頁碼'}).inputValue(),'2');
 assert.equal(await page.locator('iframe[title="離線框選翻譯"]').count(),0);
 assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({profile:mobile?'mobile Chromium touch':'Chrome desktop',page:2,source,translation:zh,oneFileSelection:true,returnedPage:2,fullDocumentTranslationStarted:false,outsideRequests:network.length,persistentWrites:0}));
}finally{await browser?.close();server.close();}
