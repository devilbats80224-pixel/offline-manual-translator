import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {stat,readFile,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {resolve,join} from 'node:path';
import {stagePages} from '../scripts/stage-pages.mjs';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const tmp=await mkdtemp(resolve('dist/.hosted-'));
const output=join(tmp,'pages');
await stagePages(resolve('dist/維修手冊_離線翻譯.html'),output,process.env.GITHUB_SHA??'0'.repeat(40));
const full=join(output,'index.html'), bytes=(await stat(full)).size;
const pdf=await PDFDocument.create(), font=await pdf.embedFont(StandardFonts.Helvetica);
pdf.addPage([500,280]).drawText('Degas Heater',{x:50,y:160,size:18,font});
const input=await pdf.save();
const paths=[];
const server=createServer((req,res)=>{
  paths.push({method:req.method,path:req.url});
  if(req.method!=='GET'||req.url!=='/offline-manual-translator/'){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});
  const stream=createReadStream(full);stream.on('error',()=>res.destroy());stream.pipe(res);
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/offline-manual-translator/';
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});
 const ctx=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
 const page=await ctx.newPage(),unexpected=[],errors=[];
 await ctx.route(/^https?:/u,r=>{
   const req=r.request();
   if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest())return r.continue();
   unexpected.push(req.method()+' '+new URL(req.url()).origin);return r.abort();
 });
 page.on('pageerror',e=>errors.push(e.message));
 assert.ok((await page.goto(url,{timeout:90000})).ok());
 assert.equal(await page.evaluate(()=>isSecureContext),true,'Loopback test must run in a trustworthy web origin');
 await ctx.setOffline(true);
 await page.locator('#file').setInputFiles({name:'fresh-computer.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status').dataset.bad==='true',null,{timeout:90000});
 assert.equal(await page.locator('.doc-tab').getAttribute('data-stage'),'ready',await page.locator('#status').textContent());
 assert.match(await page.locator('#results').textContent(),/除氣加熱器/u);
 await page.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='1',null,{timeout:12000});
 assert.ok(await page.locator('#pdf-compare').isVisible(),'The hosted entry must open the result preview without a click');
 assert.ok(await page.locator('#region-mode').isEnabled(),'The hosted preview must expose crop translation');
 const event=page.waitForEvent('download',{timeout:30000});await page.locator('#save').click();const download=await event;
 const out=await PDFDocument.load(await readFile(await download.path()));
 assert.deepEqual(out.getPages().map(p=>p.getSize()),[{width:500,height:280}]);
 await page.waitForFunction(()=>Boolean(localStorage.getItem('paperflow.private-repeat.v1')),null,{timeout:8000});
 await ctx.setOffline(false);
 const again=await ctx.newPage();
 again.on('pageerror',e=>errors.push(e.message));
 assert.ok((await again.goto(url,{timeout:90000})).ok());
 await ctx.setOffline(true);
 await again.locator('#file').setInputFiles({name:'renamed-same-original.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
 await again.waitForFunction(()=>document.getElementById('status').textContent.includes('已沿用這份原檔'),null,{timeout:9000});
 assert.ok(await again.locator('#prep').isEnabled(),'No attempt to initialize the language model for identical bytes');
 await again.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='1',null,{timeout:12000});
 assert.ok(await again.locator('#save').isEnabled());
 assert.match(await again.locator('#results').textContent(),/除氣加熱器/u);
 assert.deepEqual(paths,[{method:'GET',path:'/offline-manual-translator/'},{method:'GET',path:'/offline-manual-translator/'}]);
 assert.deepEqual(unexpected,[],'No file, model, telemetry or OCR requests after importing a document');
 assert.deepEqual(errors,[]);
 console.log(process.platform+' hosted subpath: cold browser, one GET per navigation, offline PDF translation, download and identical-file reuse passed');
}finally{
 try{await browser?.close();}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(tmp,{recursive:true,force:true});}
}
