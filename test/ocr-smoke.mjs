import {openAdvanced,openUtility,setTestWorkflowState} from './open-advanced.mjs';
import {chromium} from '@playwright/test';
import {PDFDocument, PDFName, PDFRawStream, StandardFonts, rgb, pushGraphicsState, concatTransformationMatrix, drawObject, popGraphicsState} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true}),net=[],errors=[];
 ctx.on('request',r=>{if(/^https?:/u.test(r.url()))net.push(r.url());});
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));return p;};
 let pg=await open();
 await pg.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 const bitmap=await pg.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1000;c.height=180;
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
  return c.toDataURL('image/png').split(',')[1];
 });
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),i=await pdf.embedPng(Buffer.from(bitmap,'base64'));
 const first=pdf.addPage([500,500]);
 first.drawText('AMAT ENDURA PVD DEGAS CHAMBER PM PROCEDURE:',{x:30,y:460,size:11,font});
 first.drawText('This is page one.',{x:30,y:420,size:14,font});
 const b=pdf.addPage([500,500]);
 b.drawText('Chamber Status',{x:30,y:410,size:14,font});
 b.drawImage(i,{x:30,y:180,width:410,height:74});
 const secondBitmap=await pg.evaluate(()=>{
  const c=document.createElement('canvas');c.width=640;c.height=120;
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='46px sans-serif';g.fillText('MYSTERY TRIM',24,75);
  return c.toDataURL('image/png').split(',')[1];
 });
 b.drawImage(await pdf.embedPng(Buffer.from(secondBitmap,'base64')),{x:310,y:315,width:150,height:36});
 b.drawLine({start:{x:16,y:224},end:{x:65,y:222},thickness:1.7,color:rgb(.9,.04,.06)});
 const assets=d=>d.context.enumerateIndirectObjects().map(x=>x[1]).filter(p=>p instanceof PDFRawStream&&p.dict.get(PDFName.of('Subtype'))===PDFName.of('Image')).map(p=>createHash('sha256').update(p.getContents()).digest('hex'));
 const originalAssets=assets(await PDFDocument.load(await pdf.save()));
 assert.equal(originalAssets.length,2);
 await setTestWorkflowState(pg,'auto-start',false);
 await pg.locator('#file').setInputFiles({name:'image-manual.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
 await pg.waitForFunction(()=>document.querySelector('#status').textContent.includes('讀到'));
 assert.equal(await pg.locator('#prep').isVisible(),false,'Separate engine check is absent from normal use');
 const until=(s)=>pg.waitForFunction(expected=>document.querySelector('#status').textContent.includes(expected)||document.querySelector('#status').dataset.bad==='true',s,{timeout:120000});
 const state=()=>pg.locator('#status').textContent();
 assert.ok(await pg.locator('#ocr').isEnabled(),'PDF image OCR control should be available');
 await setTestWorkflowState(pg,'page-step',true);
 await (await openAdvanced(pg,'ocr')).click();
 await until('已辨識 1 / 2');
 assert.match(await state(),/已辨識 1 \/ 2/u,await state());
 assert.match(await pg.locator('#ocr-count').textContent({timeout:2500}),/圖片頁面 1 \/ 2/u);
 const save=pg.waitForEvent('download');await (await openAdvanced(pg,'workspace-save')).click();
 const snapshot=await readFile(await (await save).path());
 await pg.close();
 pg=await open();await pg.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await pg.locator('#workspace-open').setInputFiles({name:'ocr.paperflow',mimeType:'application/octet-stream',buffer:snapshot});
 await until('已讀回');
 assert.equal(await pg.locator('#ocr-results section').count(),1);
 assert.equal(await pg.locator('#prep').isVisible(),false,'Reopened workspace also initializes through the actual OCR action');
 await (await openAdvanced(pg,'ocr')).click();
 await until('已辨識 2 / 2');
 assert.match(await state(),/已辨識 2 \/ 2/u,await state());
 const panels=pg.locator('#ocr-results section');
 assert.equal(await panels.count(),2);
 assert.match(await panels.nth(0).textContent(),/無可辨識的點陣圖片/u);
 assert.match(await panels.nth(1).textContent(),/除氣加熱器.*DEGAS HEATER/iu);
 assert.doesNotMatch(await panels.nth(1).textContent(),/Chamber Status/iu,'Do not duplicate the searchable PDF layer');
 const dl=pg.waitForEvent('download');
 await (await openAdvanced(pg,'ocr-save')).click();
 assert.match(await readFile(await (await dl).path(),'utf8'),/除氣加熱器/u);
 // Fresh profile, default controls: a mixed PDF must start OCR without a second click.
 await pg.close();pg=await open();
 await pg.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await pg.locator('#file').setInputFiles({name:'fresh-mixed.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
 await until('已辨識 2 / 2');
 assert.match(await state(),/已辨識 2 \/ 2/u);
 assert.match(await pg.locator('#ocr-count').textContent({timeout:2500}),/圖片頁面 2 \/ 2/u);
 assert.match(await pg.locator('#ocr-results').textContent(),/除氣加熱器/u);
 for(const width of [320,390,430]){
  await pg.setViewportSize({width,height:850});
  assert.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Loaded OCR result overflow at '+width);
 }
 const combined=pg.waitForEvent('download');await (await openAdvanced(pg,'reading')).click();
 const both=await readFile(await (await combined).path(),'utf8');
 assert.match(both,/This is page one[.]/u);
 assert.match(both,/DEGAS HEATER/u);
 // Draw over the bitmap on its original page; the actual bundled OCR reads
 // the crop. A correction is local, retained in the reading download, and
 // does not become an opaque overlay on the source PDF.
 // Completed upload must show a real translated page and expose manual OCR without another click.
 await pg.waitForFunction(()=>!document.getElementById('pdf-compare').hidden&&
   document.getElementById('pdf-compare-stage').dataset.page==='1',null,{timeout:10_000});
 assert.equal(await pg.locator('#pdf-compare-range').inputValue(),'0','Default preview should show the full translated page');
 assert.ok(await (await openAdvanced(pg,'region-mode')).isVisible());
 assert.ok(await pg.locator('#region-mode').isEnabled());
 await pg.locator('#pdf-compare-open').click();
 assert.equal(await pg.locator('#pdf-compare-range').inputValue(),'50');
 await pg.locator('#pdf-compare-page').selectOption('2');
 await pg.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='2',null,{timeout:35000});
 await (await openAdvanced(pg,'region-mode')).click();
 const area=pg.locator('#pdf-compare-stage');
 await area.scrollIntoViewIfNeeded();
 const dims=await area.boundingBox();
 await pg.mouse.move(dims.x+dims.width*.067,dims.y+dims.height*.505);
 await pg.mouse.down();
 await pg.mouse.move(dims.x+dims.width*.55,dims.y+dims.height*.617,{steps:6});
 await pg.mouse.up();
 await pg.locator('#region-ocr').click();
 await pg.waitForFunction(()=>document.getElementById('region-translation').value.includes('除氣加熱器'),null,{timeout:45000});
 assert.match(await pg.locator('#region-source').inputValue(),/DEGAS HEATER/iu);
 await pg.locator('#region-source').fill('Degas Heater');
 await pg.locator('#region-translate').click();
 await pg.waitForFunction(()=>document.getElementById('region-status').textContent.includes('已重翻'));
 assert.match(await pg.locator('#region-translation').inputValue(),/除氣加熱器（Degas Heater）/u);
 await pg.locator('#region-source').fill('Inspect the chamber with a lamp.');
 await pg.locator('#region-translation').fill('用照明燈檢查腔室。');
 await pg.locator('#memory-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 await pg.locator('#region-remember').click();
 assert.match(await pg.locator('#region-status').textContent(),/本次已記住.*未保存到瀏覽器/u);
 assert.equal(await pg.evaluate(()=>localStorage.getItem('paperflow.private-corrections.v1')),null,'Region correction is session-only after explicitly disabling memory');
 await openUtility(pg,'settings');
 const exp=pg.waitForEvent('download');await pg.locator('#memory-export').evaluate(el=>el.click()); // legacy session-only diagnostic
 const memory=await readFile(await (await exp).path());
 const md=pg.waitForEvent('download');await pg.locator('#memory-md').evaluate(el=>el.click()); // legacy format diagnostic
 assert.match(await readFile(await (await md).path(),'utf8'),/用照明燈檢查腔室/u);
 const other=await browser.newContext({offline:true,acceptDownloads:true});
 const migrated=await other.newPage();
 other.on('request',r=>{if(/^https?:/u.test(r.url()))net.push(r.url());});
 await migrated.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 assert.match(await migrated.locator('#memory-count').textContent(),/0 筆/u);
 await migrated.locator('#memory-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 await migrated.locator('#memory-import').setInputFiles({name:'checked.json',mimeType:'application/json',buffer:memory});
 await migrated.waitForFunction(()=>document.getElementById('memory-count').textContent.includes('1 筆'));
 assert.equal(await migrated.evaluate(()=>localStorage.getItem('paperflow.private-corrections.v1')),null,'Imported correction stays in the tab when memory is off');
 const next=await PDFDocument.create(),p=next.addPage([480,260]),f=await next.embedFont(StandardFonts.Helvetica);
 p.drawText('AMAT ENDURA PVD DEGAS CHAMBER PM PROCEDURE:',{x:25,y:220,size:10,font:f});
 p.drawText('Inspect the chamber with a lamp.',{x:35,y:120,size:15,font:f});
 const textAsImage=await migrated.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1200;c.height=160;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
   g.fillStyle='black';g.font='56px sans-serif';g.fillText('Inspect the chamber with a lamp.',35,105);
   return c.toDataURL('image/png').split(',')[1];
 });
 const asImage=await next.embedPng(Buffer.from(textAsImage,'base64'));
 next.addPage([480,260]).drawImage(asImage,{x:22,y:120,width:436,height:58});
 await migrated.locator('#file').setInputFiles({name:'different-document.pdf',mimeType:'application/pdf',buffer:Buffer.from(await next.save())});
 await migrated.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status').dataset.bad==='true',null,{timeout:90000});
 assert.match(await migrated.locator('#results').textContent(),/用照明燈檢查腔室/u);
 await migrated.waitForFunction(()=>document.getElementById('status').textContent.includes('已辨識 2 / 2'),null,{timeout:120000});
 assert.match(await migrated.locator('#ocr-results section').nth(1).textContent(),/用照明燈檢查腔室/u);
 await other.close();
 const beforeRepair=await pg.locator('#pdf-compare-after').evaluate(c=>c.toDataURL());
 await pg.locator('#region-source').fill('Degas Heater');
 await pg.locator('#region-translation').fill('除氣加熱器，人工校正版');
 await pg.locator('#region-save').click();
 await pg.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='2',null,{timeout:20000});
 const afterRepair=await pg.locator('#pdf-compare-after').evaluate(c=>c.toDataURL());
 assert.notEqual(createHash('sha256').update(afterRepair).digest('hex'),createHash('sha256').update(beforeRepair).digest('hex'),
   'Saving a checked crop must replace the warmed PDF preview, not only the reading panel');
 const select=async(x1,y1,x2,y2)=>{
   await (await openAdvanced(pg,'region-mode')).click();
   await area.scrollIntoViewIfNeeded();
   const d=await area.boundingBox();
   await pg.mouse.move(d.x+d.width*x1,d.y+d.height*y1);await pg.mouse.down();
   await pg.mouse.move(d.x+d.width*x2,d.y+d.height*y2,{steps:5});await pg.mouse.up();
   await pg.locator('#region-ocr').click();
   await pg.waitForFunction(()=>!document.getElementById('region-source').disabled&&
    !document.getElementById('region-status').textContent.includes('正在這台裝置辨識'),null,{timeout:50000});
 };
 const saveManual=async(src,tr)=>{
  await pg.locator('#region-source').fill(src);await pg.locator('#region-translation').fill(tr);
  await pg.locator('#region-save').click();
  await pg.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='2',null,{timeout:20000});
 };
 await select(.626,.306,.907,.361);
 await saveManual('Mystery Trim','微調旋鈕');
 await select(.067,.505,.55,.617);
 await saveManual('Degas Heater','除氣加熱器，最後版');
 assert.equal(await pg.locator('#repair-results section').count(),2,'Re-editing an overlapping anchor replaces it, rather than making a duplicate');
 const manualDownload=pg.waitForEvent('download');await pg.locator('#save').click();
 const manualFile=await readFile(await (await manualDownload).path());
 const manualDoc=await PDFDocument.load(manualFile);
 assert.deepEqual(manualDoc.getPages().map(p=>p.getSize()),pdf.getPages().map(p=>p.getSize()));
 assert.ok(originalAssets.every(x=>assets(manualDoc).includes(x)),'Both original raster byte streams must survive');
 const manualLayout=pg.waitForEvent('download');await (await openAdvanced(pg,'layout-report')).click();
 const log=JSON.parse(await readFile(await (await manualLayout).path(),'utf8'));
 const markers=log.filter(q=>q.state==='manual-image-caption');
 const unchanged=await pg.evaluate(()=>{
   const a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
   const s=a.width/500;
   const bounds=[[30,248,410,70],[310,151,150,30],[14,271,56,14]];
   return bounds.map(([x,y,w,h])=>{
     const box=[x,y,w,h].map(v=>Math.round(v*s));
     const aa=a.getContext('2d').getImageData(...box).data,bb=b.getContext('2d').getImageData(...box).data;
     return aa.every((v,i)=>v===bb[i]);
   });
 });
 assert.deepEqual(unchanged,[true,true,true],'Both source figures and the red pointer remain untouched in the rendered export');
 assert.deepEqual(markers.map(x=>[x.source,x.translation,x.anchor]),[
  ['Degas Heater','除氣加熱器，最後版',[30,180,440,254]],
  ['Mystery Trim','微調旋鈕',[310,315,460,351]]
 ]);
 assert.ok(!log.some(x=>x.state==='ocr-image-caption'&&/DEGAS HEATER/iu.test(x.source)),'Do not also print the old automatic label on the repaired region');
 await select(.30,.76,.44,.82);
 await saveManual('No figure here','無法定位的示意');
 assert.match(await pg.locator('#pdf-compare-note').textContent(),/1 處補譯未放入 PDF/u);
 assert.match(await pg.locator('#repair-results').textContent(),/PDF 第 2 頁 · 框選補譯/u);
 const withRepair=pg.waitForEvent('download');await (await openAdvanced(pg,'reading')).click();
 assert.match(await readFile(await (await withRepair).path(),'utf8'),/PDF 第 2 頁 · 框選補譯/u);
 const repairSaved=pg.waitForEvent('download');await (await openAdvanced(pg,'workspace-save')).click();
 const savedRepair=await readFile(await (await repairSaved).path());
 await pg.close();pg=await open();await pg.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await pg.locator('#workspace-open').setInputFiles({name:'fixture-repair.paperflow',mimeType:'application/octet-stream',buffer:savedRepair});
 await until('已讀回');
 assert.match(await pg.locator('#repair-results').textContent(),/除氣加熱器/u);
 // Synthetic Group 4 mask in a JBIG2 region, generated from the words DEGAS HEATER.
 const jbig2=Buffer.from('AAAAATAAAQAAABMAAAMgAAAAoAAAAAAAAAAAAAAAAAAAAiYAAQAAAeUAAAMgAAAAoAAAAAAAAAAAAAEmoEwGr////////////////+QyCQQPDOfIZYQhmCQIpw0zMGsGQ0uIZnEEEiDeZA8xIiKOUgF4INMIP9MhnK+D4enhP/+Hw8InEDtGYr/v4fPBgOeBsCBtUEG/ngV/PBqHgXfg3oJvSb/yGp3hvw3pPdP/f7+G9JtHurf6Pf9v2+m/r//9/fSdK1b/Sv+/vS9//3/f39v////9vS0r/9K////fH/f/9v3+////9K0r/0r///He/9////b//+vb6SuH+lf6/6+wf////7zWDZ/f9L/0rYP9K/0v5AxfsH8gYMfkDD0v/Vww49X/CX/1Yb+r+IX/+GH//C/ngapDPWrg3zwa9+eDUD//qyDTrPBmer+//4wf+P54MP/9MN/p/h/S7IZvYf//b/39v////0eDO3/R4M7/b//////9LvV3/V/3/36v/q//0vXyJ/////t6v/6v/fpetX/9X/+u3+3X///pdqr/+r/v6W2tXa/1f/6W2ji+2l///4S211dtf1f+/BLhhLq2Gl/V//FSJA4YX9hhL5Ei/IkJ+FsQtXYhfq/78Fhrq2v6v++QYZsMLXBhfr/+IgwQ7gwQiO+IjiIiIj//////////////////8AEAEAAAAAMxAAEAAAAA','base64');
 const scanned=await PDFDocument.create(),scanPage=scanned.addPage([500,500]);
 const ix=scanned.context.register(scanned.context.stream(jbig2,{Type:'XObject',Subtype:'Image',Width:800,Height:160,ColorSpace:'DeviceGray',BitsPerComponent:1,Filter:'JBIG2Decode'}));
 const key=scanPage.node.newXObject('Scan',ix);
 scanPage.pushOperators(pushGraphicsState(),concatTransformationMatrix(410,0,0,82,30,180),drawObject(key),popGraphicsState());
 await pg.close();pg=await open();
 await pg.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await pg.locator('#file').setInputFiles({name:'scan-only.pdf',mimeType:'application/pdf',buffer:Buffer.from(await scanned.save())});
 assert.ok(await pg.locator('#save').isDisabled(),'A scan-only OCR review is not a translated PDF');
 await until('已辨識 1 / 1');
 assert.match(await state(),/已辨識 1 \/ 1/u,'Scan should automatically show the first OCR page. '+await state());
 assert.match(await pg.locator('#ocr-results').textContent(),/除氣加熱器/u);
 assert.ok(await pg.locator('#ocr-save').isEnabled());
 assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
 console.log('OCR FULL HTML: 2 mixed pages and a pure JBIG2 scan, real WASM OCR, Taiwan glossary, 0 HTTP requests');
}finally{await browser.close();}
