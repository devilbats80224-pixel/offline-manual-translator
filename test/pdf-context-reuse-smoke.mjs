import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced,setTestWorkflowState} from './open-advanced.mjs';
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
 await setTestWorkflowState(p,'repeat-enabled',true);
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<4;i++){
  const page=doc.addPage([580,300]);
  if(i===0){
   page.drawText('LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:',{x:25,y:255,size:10,font});
   page.drawText('Vacuum chamber door cleaning procedure:',{x:25,y:215,size:10,font});
  }else page.drawText('Rinse the '+['shield','shield','lift ring','shield'][i]+' with '+(i===1?'UPW':'DI water')+'.',{x:25,y:230,size:14,font});
 }
 const file={name:'original-maintenance.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 const ready=async()=>p.locator('#pdf-compare-stage[data-ready="true"][data-page="4"]').waitFor({timeout:15000});
 const paint=async()=>p.evaluate(()=>['#pdf-compare-before','#pdf-compare-after'].map(id=>document.querySelector(id).toDataURL()));
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 4 / 4',{timeout:65000});
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await p.waitForFunction(()=>!!JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows?.find(r=>r.pageProof?.keys?.length===4),null,{timeout:15000});
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const cold=await paint();
 assert.notEqual(cold[0],cold[1],'fresh known context paints Chinese in-place');
 await p.locator('.remove').first().click();
 doc.setSubject('different metadata and name; identical visible maintenance document');
 await p.locator('#file').setInputFiles({...file,name:'renamed-maintenance.pdf',buffer:Buffer.from(await doc.save())});
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已沿用'),null,{timeout:20000});
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const warm=await paint();
 assert.equal(warm[0],cold[0],'same visible source page');
 assert.ok(warm[1]===cold[1]&&warm[1]!==warm[0],'verified restored context must paint the same Chinese, not revert to source (expected fresh/warm equal, warm/source different; got warm=fresh '+(warm[1]===cold[1])+', warm=source '+(warm[1]===warm[0])+')');
 console.log('verified same-context cold and full-reuse PDF previews retain identical Chinese pixels');
}finally{await browser?.close();server.closeAllConnections();server.close();}
