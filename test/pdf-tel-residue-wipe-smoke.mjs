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
 q.drawText('When loosened deposition begins to accumulate on the chamber walls, use an UltraSOLV® Sponge to wipe the area free of deposition',{x:25,y:220,size:12,font});
 q.drawText('Repeat steps 4 to 9, scrubbing the remaining areas of the chamber wall assembly. Rinse the UltraSOLV® Sponge and unload the 360 Grit Diamond ScrubPAD as needed',{x:25,y:167,size:11,font});
 const file={name:'synthetic-residue-procedure.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 1 / 1',{timeout:50000});
 await expect(p.locator('#results')).toContainText('當已鬆動的沉積物開始堆積在腔室壁時');
 await expect(p.locator('#results')).toContainText('重做步驟 4～9，刷洗腔室內壁總成其餘區域。');
 // Preserve the original printed abrasive grade, not an outdated translated unit.
 await expect(p.locator('#results')).toContainText('清除 360 Grit 鑽石研磨墊（Diamond ScrubPAD）上的沉積物。');
 await expect(p.locator('#results')).toContainText('真空腔室預防保養流程：');
 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 const visual=await p.evaluate((startY)=>{
  const images=['#pdf-compare-before','#pdf-compare-after'].map(x=>{
   const c=document.querySelector(x),g=c.getContext('2d'),k=c.width/950;
   return g.getImageData(Math.round(25*k),Math.round(startY*k),Math.round(800*k),Math.round(20*k)).data;
  });
  return images[0].some((v,i)=>v!==images[1][i]);
 },71);
 const repeatPaint=await p.evaluate(()=>{
  const [a,b]=['#pdf-compare-before','#pdf-compare-after'].map(s=>document.querySelector(s));
  const bytes=c=>{const k=c.width/950;return c.getContext('2d').getImageData(Math.round(23*k),Math.round(130*k),Math.round(800*k),Math.round(20*k)).data;};
  const prior=bytes(b);return bytes(a).some((v,i)=>v!==prior[i]);
 });
 assert.ok(repeatPaint,'expected repeat/scrub and consumable cleaning to paint its own source row');
 assert.ok(visual,'expected verified standalone residue sentence to actually paint at source position');
 const event=p.waitForEvent('download',{timeout:25000});await p.locator('#save').click();
 const pdf=await PDFDocument.load(await readFile(await (await event).path()));
 const drawings=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
 assert.ok(drawings>=2,'expected actual PDF to contain a translated overlay');
 console.log('verified both previously untranslated residue sentences paint their source rows and export overlays');
}finally{await browser?.close();server.closeAllConnections();server.close();}
