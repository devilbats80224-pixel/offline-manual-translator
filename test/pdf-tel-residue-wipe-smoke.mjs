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
 const file={name:'synthetic-residue-procedure.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 1 / 1',{timeout:50000});
 await expect(p.locator('#results')).toContainText('當已鬆動的沉積物開始堆積在腔室壁時');
 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 const visual=await p.evaluate(()=>{
  const images=['#pdf-compare-before','#pdf-compare-after'].map(x=>{
   const c=document.querySelector(x),g=c.getContext('2d'),k=c.width/950;
   return g.getImageData(Math.round(25*k),Math.round(71*k),Math.round(800*k),Math.round(20*k)).data;
  });
  return images[0].some((v,i)=>v!==images[1][i]);
 });
 assert.ok(visual,'expected verified standalone residue sentence to actually paint at source position');
 const event=p.waitForEvent('download',{timeout:25000});await p.locator('#save').click();
 const pdf=await PDFDocument.load(await readFile(await (await event).path()));
 const drawings=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
 assert.ok(drawings>=1,'expected actual PDF to contain a translated overlay');
 console.log('verified untranslated no-period clause paints the source row and exports a real overlay');
}finally{await browser?.close();server.closeAllConnections();server.close();}
