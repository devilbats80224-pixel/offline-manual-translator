import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {PDFDocument,PDFDict,PDFName,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
const mode=process.argv[2]??'desktop',ios=mode==='ios-webkit';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html;charset=utf-8'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(res);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await browser.newContext({...ios?devices['iPhone 13']:mode==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 await c.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():r.abort());
 const p=await c.newPage();await p.goto(url,{timeout:90000});
 const img=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=900;c.height=290;
  const g=c.getContext('2d');g.fillStyle='#fcfcfc';g.fillRect(0,0,900,290);
  g.fillStyle='#242424';g.font='bold 54px Arial';g.fillText('DEGAS HEATER',45,93);
  g.fillStyle='#a3a3a3';g.font='bold 14px Arial';g.fillText('VACUUM CHAMBER',45,140);
  g.strokeStyle='#ae4040';g.lineWidth=4;g.beginPath();g.moveTo(480,162);g.lineTo(550,162);g.lineTo(541,152);g.moveTo(550,162);g.lineTo(541,172);g.stroke();
  return c.toDataURL();
 });
 const doc=await PDFDocument.create(),helvetica=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([500,450]);
 page.drawText('Safety check',{x:54,y:407,size:14,font:helvetica});
 page.drawImage(await doc.embedPng(img),{x:25,y:170,width:450,height:145});
 await p.locator('#file').setInputFiles({name:'synthetic-two-raster-labels.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
 await expect(p.locator('#ocr-count')).toContainText('1 / 1',{timeout:60000});
 const readout=p.locator('#ocr-results');
 await expect(readout).toContainText('DEGAS HEATER',{timeout:5000});
 await expect(readout).toContainText('VACUUM CHAMBER',{timeout:5000});
 await expect(readout).toContainText('真空腔室');
 const stage=p.locator('#pdf-compare-stage');
 await expect(stage).toHaveAttribute('data-images-ready','true',{timeout:18000});
 const {sibling,arrow,note}=await p.evaluate(()=>{
  const [a,b]=['#pdf-compare-before','#pdf-compare-after'].map(x=>document.querySelector(x));
  const k=a.width/500;
  const diff=(x,y,w,h)=>{
   const [pa,pb]=[a,b].map(c=>c.getContext('2d').getImageData(...[x,y,w,h].map(t=>Math.round(t*k))).data);
   return pa.some((v,i)=>v!==pb[i]);
  };
  return {sibling:diff(43,195,75,18),arrow:diff(260,208,44,18),note:diff(190,115,120,16)};
 });
 assert.equal(sibling,false,'uncertain in-place replacement must retain the source pixels');
 assert.equal(arrow,false,'the neighboring red arrow must be unchanged');
 assert.ok(note,'qualified neighboring white space must actually display the Chinese note in preview');
 const next=p.waitForEvent('download',{timeout:25000});
 await p.locator('#save').click();
 const pdf=await PDFDocument.load(await readFile(await (await next).path()));
 const drawings=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
 assert.ok(drawings>=3,'expected source raster plus the two separate recognized overlays');
 const more=p.locator('#result-more');if(!await more.evaluate(x=>x.open))await more.locator('summary').click();
 const ev=p.waitForEvent('download',{timeout:25000});await p.locator('#layout-report').click();
 const report=JSON.parse(await readFile(await (await ev).path(),'utf8'));
 const small=report.filter(x=>x.source==='VACUUM CHAMBER');
 assert.ok(small.some(x=>x.state==='ocr-image-caption'&&x.box&&x.sourceBox),'PDF export must contain a caption anchored to the recovered sibling');
 assert.ok(small.some(x=>x.state==='image-caption-unplaced'),'a caption beside the source must never be counted as an in-place replacement');
 console.log('real OCR recovered a previously unseen sibling, painted a safe Chinese caption in preview/export, preserved the source and distinguished unplaced: '+mode);
}finally{await browser?.close();server.closeAllConnections();server.close();}
