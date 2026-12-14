import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const context=await browser.newContext({offline:true}),p=await context.newPage();
 await p.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 const bmp=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1000;c.height=180;
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,600,135);
  g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);return c.toDataURL('image/png').split(',')[1];
 });
 const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica),img=await d.embedPng(Buffer.from(bmp,'base64'));
 for(let i=1;i<=3;i++){
  const pp=d.addPage([500,500]);
  pp.drawText('Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig '+i+').',{font:f,x:20,y:395,size:8});
  if(i===3){pp.drawText('Chamber Status',{font:f,x:30,y:410,size:14});pp.drawImage(img,{x:30,y:180,width:410,height:74});}
 }
 await p.evaluate(()=>{
   const body=document.querySelector('#results'),figures=document.querySelector('#ocr-results');
   window.previewGeometryProbe={bodyResetsDuringFigureCommit:0, blankedAfterFirstPage:0};
   new MutationObserver(records=>{
    const n=figures.childElementCount;
    if(n===1||n===2)window.previewGeometryProbe.bodyResetsDuringFigureCommit+=records.filter(m=>m.target===body&&m.removedNodes.length===3).length;
   }).observe(document.querySelector('#reading-pane'),{childList:true,subtree:true});
   const stage=document.querySelector('#pdf-compare-stage');
   new MutationObserver(records=>{
    for(const record of records)if(record.oldValue==='true')window.previewGeometryProbe.blankedAfterFirstPage++;
   }).observe(stage,{attributes:true,attributeOldValue:true,attributeFilter:['data-ready']});

 });
 await p.locator('#file').setInputFiles({name:'preview-geometry.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())});
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已辨識 3 / 3')||document.querySelector('#status').dataset.bad==='true',null,{timeout:90000});
 assert.match(await p.locator('#status').textContent(),/已辨識 3 \/ 3/u);
 assert.equal(await p.locator('#results section').count(),3);
 assert.equal(await p.locator('#ocr-results section').count(),3);
 assert.match(await p.locator('#ocr-results section').last().innerText(),/DEGAS HEATER/iu,'The bitmap text must remain in figure review');
 assert.doesNotMatch(await p.locator('#ocr-results section').last().innerText(),/HT1732/u,'The existing PDF text layer is not a bitmap label');
 assert.equal(await p.evaluate(()=>window.previewGeometryProbe.bodyResetsDuringFigureCommit),0,'image commits must not rebuild all already translated body cards');
 await p.waitForFunction(()=>document.querySelector('#pdf-compare-stage[data-ready="true"][data-page="1"][data-images-ready="true"]'),null,{timeout:15000});
 assert.equal(await p.evaluate(()=>window.previewGeometryProbe.blankedAfterFirstPage),0,'the visible text-only page must not be hidden while a different page gets OCR');
 await p.locator('#pdf-compare-page').selectOption('3');
 await p.waitForFunction(()=>{const x=document.querySelector('#pdf-compare-stage');return x.dataset.page==='3'&&x.dataset.ready==='true'&&x.dataset.imagesReady==='true';},null,{timeout:15000});
 assert.equal(await p.locator('#pdf-compare-stage').getAttribute('data-render-path'),'direct');
 console.log('Verified three mixed-PDF previews, original bitmap recognition, and no body DOM rebuild during image commits');
}finally{await browser.close();}
