import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {PDFDict,PDFName,PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const mode=process.argv[2]??'desktop', isIos=mode==='ios-webkit';
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try {
 browser=await (isIos?webkit:chromium).launch(isIos?{}:{executablePath:process.env.CHROME_PATH});
 const profile=isIos?devices['iPhone 13']:mode==='android-chromium'?devices['Pixel 7']:{};
 const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():r.abort());
 const p=await ctx.newPage();
 await p.goto(url,{timeout:60000});

 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 const q=doc.addPage([950,310]);
 q.drawText('VACUUM CHAMBER PM PROCEDURE:',{x:25,y:265,size:12,font});
 q.drawText('Place the UltraSOLV™ Sponge into a container of UPW to moisten the sponge',{x:25,y:220,size:12,font});
 q.drawText('Put UltraSOLV Sponge and ZX3142 140 Grit Diamond ScrubPAD in the container of deionized water to moisten both products (See Fig 4 & 5)',{x:25,y:167,size:11,font});
 const file={name:'synthetic-consumable-preparation.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 1 / 1',{timeout:50000});
 await expect(p.locator('#results')).toContainText('裝有超純水的容器裡，將海綿沾濕');
 await expect(p.locator('#results')).toContainText('ZX3142 140 號鑽石研磨墊');
 await expect(p.locator('#results')).toContainText('將兩樣耗材沾濕（見圖 4、5）。');
 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 const visual=await p.evaluate((startY)=>{
  const images=['#pdf-compare-before','#pdf-compare-after'].map(x=>{
   const c=document.querySelector(x),g=c.getContext('2d'),k=c.width/950;
   return g.getImageData(Math.round(25*k),Math.round(startY*k),Math.round(800*k),Math.round(20*k)).data;
  });
  return images[0].some((v,i)=>v!==images[1][i]);
 },71);
 const pairedPaint=await p.evaluate(()=>{
  const [a,b]=['#pdf-compare-before','#pdf-compare-after'].map(s=>document.querySelector(s));
  const bytes=c=>{const k=c.width/950;return c.getContext('2d').getImageData(Math.round(23*k),Math.round(130*k),Math.round(800*k),Math.round(20*k)).data;};
  const prior=bytes(b);return bytes(a).some((v,i)=>v!==prior[i]);
 });
 assert.ok(pairedPaint,'expected paired consumable preparation to paint its own source row');
 assert.ok(visual,'expected verified standalone consumable preparation to actually paint at source position');
 const event=p.waitForEvent('download',{timeout:25000});await p.locator('#save').click();
 const pdf=await PDFDocument.load(await readFile(await (await event).path()));
 const drawings=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
 assert.ok(drawings>=2,'expected actual PDF to contain a translated overlay');
 console.log('verified both previously untranslated consumable preparation instructions paint their source rows and export overlays');
}finally{await browser?.close();server.closeAllConnections();server.close();}
