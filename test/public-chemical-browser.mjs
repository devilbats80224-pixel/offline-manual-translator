import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {once} from 'node:events';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {installChemicalLocalBlobWitness} from './chemical-local-blob-witness.mjs';
const profile=process.argv[2]??'desktop';
const live=process.env.CHEMISTRY_LIVE==='1';
const mobile=profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{};
const browser=profile==='ios-webkit'?await webkit.launch():await chromium.launch({executablePath:process.env.CHROME_PATH});
const html='dist/維修手冊_離線翻譯.html',size=statSync(html).size;
const server=createServer((q,r)=>{if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':size});createReadStream(html).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port+'/';
const chemistry='https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/141-43-5/property/Title,MolecularFormula/JSON';
const body=JSON.stringify({PropertyTable:{Properties:[{CID:700,MolecularFormula:'C2H7NO',Title:'Ethanolamine'}]}});
const ctx=await browser.newContext({...mobile,serviceWorkers:'block'});
const requests=[],bad=[],exceptions=[];
let mode='verified',queued,started;
const held=new Promise(r=>{queued=r;}),seen=new Promise(r=>{started=r;});
await ctx.route(/^https?:/u,async route=>{
 const req=route.request(),url=req.url();
 if(url===base&&req.isNavigationRequest())return route.continue();
 if(!url.startsWith('https://pubchem.ncbi.nlm.nih.gov/')){bad.push(url);return route.abort();}
 requests.push({url,method:req.method(),body:req.postData(),headers:await req.allHeaders()});
 if(url!==chemistry){bad.push(url);return route.abort();}
 if(mode==='verified'){started();if(live)return route.continue();await held;return route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body});}
 return route.fulfill({status:404,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'});
});
const key='paperflow.verified-public-chemical-identity.v1';
await ctx.addInitScript(installChemicalLocalBlobWitness);
let phase='initial-page';
const p=await ctx.newPage();p.on('pageerror',e=>{
 const at=phase;exceptions.push(p.evaluate(message=>window.__qaChemicalBlobFailure?.(message)??{kind:'page-error',localBlob:false},e.message).then(e=>({phase:at,...e}),()=>({phase:at,kind:'page-error',localBlob:false})));
});
const ready=()=>p.locator('.doc-tab[data-stage="ready"]').waitFor({timeout:60000});
const fixture=async lines=>{
 const pdf=await PDFDocument.create(),f=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage([480,350]);
 lines.forEach((text,i)=>page.drawText(text,{x:30,y:280-i*40,size:12,font:f}));
 return Buffer.from(await pdf.save());
};
const choose=async lines=>p.locator('#file').setInputFiles({name:'PRIVATE-715149-SOP.pdf',mimeType:'application/pdf',buffer:await fixture(lines)});
try{
 await p.goto(base,{timeout:90000});
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
 phase='lookup-first-source';const first=choose(['Degas Heater','CAS 141-43-5','PRIVATE CONTROL CAS 887766-24-1']);
 try{
  let deadline;
  try{
   await Promise.race([seen,new Promise((_,reject)=>{deadline=setTimeout(()=>reject(Error('背景查證：預期發出一筆公開 CAS 查詢，但未發出。')),15000);})]);
  }finally{clearTimeout(deadline);}
  // Wait for translation to start, not for heavy WebKit model initialization
  // to finish while deliberately withholding the response: the real fetch
  // is designed to abort at 6 s and must not be held beyond that in this test.
  if(!live){
   await p.waitForFunction(()=>{
    const status=document.querySelector('#status');
    return /翻譯第/u.test(status?.textContent??'')||Boolean(status?.dataset.enginePhase)||document.querySelector('#results').textContent.includes('除氣加熱器');
   },null,{polling:50,timeout:4000});
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null,'translation started before the public response was returned');
  }
 }finally{queued();}
 await first;
 await p.waitForFunction(k=>Boolean(localStorage.getItem(k)),key,{timeout:15000});
 await ready();
 assert.match(await p.locator('#results').textContent(),/除氣加熱器/u,'chemical lookup preserves the maintenance-language route');
 assert.equal(requests.length,1);
 assert.ok(await p.locator('#public-catalog-results').textContent().then(t=>t.includes('單乙醇胺')));
 phase='reload';await p.reload({timeout:90000});
 assert.ok(await p.locator('#public-catalog-results').textContent().then(t=>t.includes('單乙醇胺')));
 phase='cached-source';await choose(['CAS 141-43-5','Monoethanolamine']);
 await ready();
 assert.match(await p.locator('#results').textContent(),/單乙醇胺/u,'a new document reuses the verified Taiwan term');
 assert.equal(requests.length,1,'Known chemistry must not query again after reload');
 await p.locator('#public-catalog-clear').evaluate(el=>el.click());
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
 await p.locator('.remove').first().click();
 phase='lookup-miss';mode='unavailable';
 await choose(['Degas Heater','CAS 141-43-5']);
 await p.waitForFunction(()=>document.querySelector('#public-lookup-status').textContent.includes('翻譯照常'),null,{timeout:20000});
 await ready();
 assert.match(await p.locator('#results').textContent(),/除氣加熱器/u,'a lookup miss still uses semiconductor maintenance translation');
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null,'lookup miss must not populate the terminology store');
 assert.equal(requests.length,2);
 for(const req of requests){
  assert.equal(req.url,chemistry);assert.equal(req.method,'GET');assert.equal(req.body,null);assert.equal(req.headers.cookie,undefined);assert.equal(req.headers.referer,undefined);
 }
 await p.locator('.remove').first().click();
 const title='Filmetrics Profilm3D White Light Interferometer';
 for(const [tool,want] of [['(MET-05)','19'],['(MET-06)','0']]){
  phase=want==='19'?'profile-matching-source':'profile-other-source';
  assert.equal(await p.locator('#auto-start').count(),0,'automatic intake is no longer an optional control');
  const manual=await PDFDocument.create(),f=await manual.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<10;i++){
   const page=manual.addPage([480,350]);
   for(const [j,t] of (i===0?[title,tool,'Version 1.0.0, Updated 4/19/2023']:['Synthetic UI fixture '+i]).entries())page.drawText(t,{x:20,y:300-j*35,font:f,size:11});
  }
  await p.locator('#file').setInputFiles({name:'same-named-manual.pdf',mimeType:'application/pdf',buffer:Buffer.from(await manual.save())});
  await p.waitForFunction(()=>!document.querySelector('#file').disabled&&document.querySelector('.doc-tab')?.hasAttribute('data-reviewed-terms'),null,{timeout:30000});
  assert.equal(await p.locator('.doc-tab').getAttribute('data-reviewed-terms'),want,tool+' compiled scope match');
  await p.locator('.remove').first().click();
 }
 assert.deepEqual(bad,[]);assert.deepEqual(await Promise.all(exceptions),[]);
 console.log(profile+(live?' (live NIH)':' (fixture)')+': auto public CAS lookup in background, known identity reused after reload, private source blocked, lookup miss leaves no record; Penn UI 19 exact / 0 different tool id');
}finally{
 queued();await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));
}
