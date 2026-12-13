import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const selected=process.argv[2]??'desktop',ios=selected==='ios-webkit';
assert.ok(['desktop','ios-webkit','android-chromium'].includes(selected),'Expected an explicit supported profile, received '+JSON.stringify(selected));
const file='dist/維修手冊_離線翻譯.html',size=(await stat(file)).size;
const endpoint='/offline-manual-translator/';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!==endpoint){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+endpoint;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const profile=ios?devices['iPhone 13']:selected==='android-chromium'?devices['Pixel 7']:{};
 const c=await browser.newContext({...profile,serviceWorkers:'block'});
 const requests=[],errors=[],modelStarts=[];
 await c.route(/^https?:/u,r=>{
  if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
  requests.push(r.request().method());return r.abort();
 });
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 p.on('worker',w=>modelStarts.push(w.url()));
 await p.goto(url,{timeout:90000});
 // After app load, the route above denies every HTTP(S) request other than navigation.
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(const text of [
  'Place a hazardous waste bag beside the chamber so the HT4754 UltraSOLV® sponge and Diamond ScrubPAD can be rinsed with DI water.',
  'Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig 9).',
  'Using DI water, lightly dampen UltraSOLV® sponge and HT4536D 360 grit diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6).',
 ]){
  const page=doc.addPage([1100,420]);page.drawText(text,{x:40,y:340,size:10,font});
 }
 const t=performance.now();
 await p.locator('#file').setInputFiles({name:'unseen-degas-maintenance-example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())},{timeout:20000});
 const terminal=await p.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true',null,{polling:250,timeout:45000});
 assert.equal(await terminal.jsonValue(),true);
 assert.equal(await p.locator('.doc-tab').getAttribute('data-stage'),'ready',await p.locator('#status').textContent());
 await expect(p.locator('#count')).toHaveText('正文 3 / 3');
 for(const text of ['危害廢棄物袋','HT1732 UltraSOLV® 拭子','不可滴水'])
   await expect(p.locator('#results pre[data-side=translation]').filter({hasText:text})).toHaveCount(1);
 await expect(p.locator('#progress')).toHaveAttribute('data-procedure-hits','3');
 await expect(p.locator('#progress')).toHaveAttribute('data-memory-hits','0');
 assert.deepEqual(modelStarts,[],'known reusable text should bypass model startup for an unseen exact input');
 // No workbook or glossary import: the fresh document identifies its own scope.
 for(const [head,source,expected] of [
  ['AMAT P5000 CVD CHAMBER',['HT4536D-10','HT4536DS-10','HT4540S-10'],[/360 號鑽石研磨墊.*HT4536D-10/u,/360 號開槽式鑽石研磨墊.*HT4536DS-10/u,/400 號開槽式碳化矽研磨墊.*HT4540S-10/u]],
  ['TEL OXS ETCH',['HT5723B-1','HT5291K-5'],[/MiraWIPE® 大型無塵擦拭布.*HT5723B-1/u,/黑色 PolyCHECK® 檢查用擦拭布.*HT5291K-5/u]],
  ['Lam Rainbow 9600 Metal Etch System',['Exit Load Lock'],[/出口裝載室/u]],
  ['AMAT PVD TxZ Chamber',['HT5790S-EHS','HT4580DC3-1'],[/預浸超純水.*HT5790S-EHS/u,/800 號鑽石研磨盤.*HT4580DC3-1/u]],
 ]){
  await p.locator('.remove').first().click();
  const single=await PDFDocument.create(),f=await single.embedFont(StandardFonts.Helvetica),pg=single.addPage([520,360]);
  for(const [i,line] of [head,...source].entries())pg.drawText(line,{x:40,y:315-i*38,size:13,font:f});
  await p.locator('#file').setInputFiles({name:'fresh-scope-example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await single.save())},{timeout:20000});
  await p.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true',null,{polling:250,timeout:45000});
  assert.equal(await p.locator('.doc-tab').getAttribute('data-stage'),'ready',await p.locator('#status').textContent());
  const text=await p.locator('#results pre[data-side=translation]').innerText();
  expected.forEach(re=>assert.match(text,re,head));
  if(head.startsWith('TEL'))assert.doesNotMatch(text,/2[24]\s*[×x]\s*44/u,'Never invent or resolve conflicting cloth sizes');
 }
 assert.deepEqual(requests,[]);
 assert.deepEqual(errors,[]);
 console.log('Verified cleaning phrases: '+selected+', new PDF, all 3 translations reused, '+Math.round(performance.now()-t)+' ms, zero model initialization and network requests');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

// Both existing required mobile jobs also exercise the packaged private exact-file path.
// Run it after closing the known-text browser so the two never overlap on mobile CI.
if(selected!=='desktop')await import('./mobile-snapshot-reuse.mjs');
