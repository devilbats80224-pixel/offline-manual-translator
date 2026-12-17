import {openAdvanced} from './open-advanced.mjs';
import {chromium} from '@playwright/test';
import {PDFDocument, PDFName, PDFRawStream, StandardFonts, rgb, pushGraphicsState, concatTransformationMatrix, drawObject, popGraphicsState} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true}),net=[],errors=[];
 ctx.on('request',r=>{if(/^https?:/u.test(r.url()))net.push(r.url());});
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));return p;};
 let pg=await open();
 await pg.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 const bitmap=await pg.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1000;c.height=180;
  const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
  return c.toDataURL('image/png').split(',')[1];
 });
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),i=await pdf.embedPng(Buffer.from(bitmap,'base64'));

 const first=pdf.addPage([500,500]);
 first.drawText('DEGAS HEATER',{x:30,y:460,size:11,font});first.drawImage(i,{x:55,y:180,width:410,height:74});
 const bytes=Buffer.from(await pdf.save());
 await pg.locator('#auto-start').evaluate(el=>el.checked=false);
 await (await openAdvanced(pg,'page-step')).check();
 await pg.locator('#file').setInputFiles({name:'image-check.pdf',mimeType:'application/pdf',buffer:bytes});
 await pg.waitForFunction(()=>document.querySelector('#status').textContent.includes('讀到'));
 await pg.locator('#go').click();
 await pg.waitForFunction(()=>!document.querySelector('#save').disabled,null,{timeout:120000});
 const button=await pg.locator('#save').textContent(),firstStatus=await pg.locator('#layout-summary').textContent();
 if(!process.env.EXPECT_OLD_EXPORT){assert.match(button,/先辨識圖字/u);assert.match(firstStatus,/圖字尚未辨識：第 1 頁/u);}
 let downloads=[];
 pg.on('download',d=>downloads.push(d));
 await pg.locator('#save').click();
 if(process.env.EXPECT_OLD_EXPORT){
  await pg.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('已匯出'),null,{timeout:120000});
  assert.equal(downloads.length,1);assert.equal(await pg.locator('#ocr-results section').count(),0);
 }else{
  await pg.waitForFunction(()=>document.querySelector('#status').textContent.includes('已辨識 1 / 1'),null,{timeout:120000});
  assert.equal(downloads.length,0);
  assert.match(await pg.locator('#ocr-results').textContent(),/除氣加熱器/u);
  await pg.locator('#save').click();
  await pg.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('已匯出'),null,{timeout:120000});
  assert.equal(downloads.length,1);
 }
 const file=await readFile(await downloads[0].path());
 const asPdf=await PDFDocument.load(file);
 const assets=d=>d.context.enumerateIndirectObjects().map(x=>x[1]).filter(p=>p instanceof PDFRawStream&&p.dict.get(PDFName.of('Subtype'))===PDFName.of('Image')).map(p=>createHash('sha256').update(p.getContents()).digest('hex'));
 const original=assets(await PDFDocument.load(bytes));const saved=assets(asPdf);
 assert.ok(original.every(a=>saved.includes(a)));
 assert.equal(asPdf.getPageCount(),1);assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
 const script=await build({stdin:{resolveDir:resolve('.'),contents:`
  import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
  import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
  globalThis.pdfjsWorker={WorkerMessageHandler};
  const raster=async bytes=>{
   const task=pdfjs.getDocument({data:new Uint8Array(bytes),disableFontFace:true});
   try{const p=await (await task.promise).getPage(1),v=p.getViewport({scale:1});
    const c=document.createElement('canvas');c.width=v.width;c.height=v.height;
    await p.render({canvas:c,viewport:v,background:'white'}).promise;
    return c.getContext('2d').getImageData(0,0,c.width,c.height);
   }finally{await task.destroy();}
  };
  window.compareImageExport=async (A,B)=>{
   const a=await raster(A),b=await raster(B);let imageChanged=0,outsideCaption=0;
   for(let k=0;k<a.data.length;k+=4){
    const x=k/4%a.width,y=Math.floor(k/4/a.width);
    if(x<55||x>=465||y<246||y>=320)continue;
    if([0,1,2,3].some(i=>a.data[k+i]!==b.data[k+i])){
     imageChanged++;if(x<65||x>310||y<265||y>300)outsideCaption++;
    }
   }
   return {imageChanged,outsideCaption};
  };
 `},bundle:true,format:'iife',platform:'browser',write:false,define:{'import.meta.url':'location.href'}});
 const reopen=await ctx.newPage();
 await reopen.addScriptTag({content:script.outputFiles[0].text});
 const pixelProof=await reopen.evaluate(([a,b])=>window.compareImageExport(a,b),[Array.from(bytes),Array.from(file)]);
 assert.equal(pixelProof.outsideCaption,0);
 if(process.env.EXPECT_OLD_EXPORT)assert.equal(pixelProof.imageChanged,0);
 else assert.match(downloads[0].suggestedFilename(),/待排版|待校對/u);
 console.log(JSON.stringify({pixelProof,button,firstStatus,filename:downloads[0].suggestedFilename(),sections:await pg.locator('#ocr-results section').count(),ocrOutput:await pg.locator('#ocr-results').textContent(),originalImages:original.length,exportImages:saved.length,status:await pg.locator('#status').textContent()}));
}finally{await browser.close();}
