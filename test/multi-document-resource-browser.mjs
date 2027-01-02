// Five real independent documents, one model transport and a measured shared
// visual pool. Strong-device concurrency is observed, not assumed by device UA.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const [packagePath,expectedSHA,outDir]=process.argv.slice(2);
const H=x=>createHash('sha256').update(x).digest('hex');assert.equal(H(await readFile(packagePath)),expectedSHA);
const synthetic=async marker=>{const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);for(let n=1;n<=4;n++){const page=pdf.addPage([420,550]);for(let i=0;i<3;i++)page.drawText([`Inspect the equipment before maintenance. Reference ${marker}-${n}.`,'Make sure the chamber is clean and dry.','Record the equipment temperature and inspection result.'][i],{x:20,y:510-i*55,size:11,font});}return Buffer.from(await pdf.save());};
const docs=[{name:'Reference-516.txt',marker:'516',mimeType:'text/plain',buffer:Buffer.from('Inspect the equipment before maintenance. Reference 516.\nKeep the chamber clean and dry.')}];
for(const marker of ['731','849','652','974'])docs.push({name:'Reference-'+marker+'.pdf',marker,mimeType:'application/pdf',buffer:await synthetic(marker)});
assert.equal(new Set(docs.map(d=>H(d.buffer))).size,5);
await mkdir(outDir,{recursive:true});const receipt={packageSHA:expectedSHA,source:docs.map(d=>({marker:d.marker,sha:H(d.buffer)})),external:[],errors:[],documents:[]};let browser,page;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});await context.route(/^https?:/u,r=>{receipt.external.push({method:r.request().method(),blocked:true});return r.abort();});
 page=await context.newPage();page.on('pageerror',e=>receipt.errors.push(e.message));
 await page.addInitScript(()=>{
  window.__resourceStates=[];window.__modelTraffic={workers:0,requests:0,peak:0,pending:0};const originals=Worker.prototype.postMessage,seen=new WeakMap(),handler=Object.getOwnPropertyDescriptor(Worker.prototype,'onmessage');
  Object.defineProperty(Worker.prototype,'onmessage',{...handler,set(fn){handler.set.call(this,typeof fn==='function'?function(event){const p=seen.get(this);if(event.data?.type==='result'&&p?.delete(event.data.id))window.__modelTraffic.pending--;return fn.call(this,event);}:fn);}});
  Worker.prototype.postMessage=function(message,...args){if(['translate','translate-batch'].includes(message?.type)&&message.id!=null){let p=seen.get(this);if(!p){p=new Set();seen.set(this,p);window.__modelTraffic.workers++;}p.add(message.id);window.__modelTraffic.requests++;window.__modelTraffic.pending++;window.__modelTraffic.peak=Math.max(window.__modelTraffic.peak,window.__modelTraffic.pending);}return originals.call(this,message,...args);};
  new MutationObserver(()=>{const rows=[...document.querySelectorAll('#queue .doc-tab')].map(x=>({job:x.dataset.job,processing:x.dataset.processing,stage:x.dataset.stage,ready:x.dataset.visualReady,total:x.dataset.visualTotal,complete:x.dataset.visualComplete,peak:x.dataset.visualPeak,text:x.textContent,selected:x.getAttribute('aria-pressed')}));const last=window.__resourceStates.at(-1);if(rows.length&&JSON.stringify(last?.rows)!==JSON.stringify(rows))window.__resourceStates.push({at:performance.now(),rows});}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-visual-ready','data-visual-total','data-stage','data-processing']});
 });
 await page.goto(pathToFileURL(resolve(packagePath)).href,{timeout:60000});
 receipt.resources=await page.evaluate(()=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory}));console.log('DEVICE_RESOURCES',JSON.stringify(receipt.resources));
 await page.locator('#file').setInputFiles(docs.map(({name,mimeType,buffer})=>({name,mimeType,buffer})));
 await page.waitForFunction(()=>{const rows=[...document.querySelectorAll('#queue .doc-tab')];return rows.length===5&&rows.every(x=>x.dataset.stage==='ready');},null,{timeout:240000});
 console.log('FIVE_DOCUMENTS_READING_READY');
 await page.waitForFunction(()=>{const rows=[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.includes('.pdf'));return rows.length===4&&rows.every(x=>x.dataset.visualTotal==='4'&&x.dataset.visualReady==='4');},null,{timeout:240000});
 receipt.visualDocuments=await page.evaluate(()=>[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.includes('.pdf')).map(x=>({job:x.dataset.job,ready:+x.dataset.visualReady,complete:+x.dataset.visualComplete,total:+x.dataset.visualTotal,peak:+x.dataset.visualPeak,selected:x.getAttribute('aria-pressed')})));
 assert.ok(receipt.visualDocuments.every(x=>x.ready===4&&x.selected==='false'));console.log('SIXTEEN_INDEPENDENT_VISUAL_PAGES',JSON.stringify(receipt.visualDocuments));
 for(const d of docs){const tab=page.locator('#queue .doc-tab').filter({hasText:d.name});await tab.click();if(d.name.endsWith('.pdf'))await page.waitForFunction(()=>document.querySelector('#pdf-compare-stage')?.dataset.visualDraftSnapshot==='true'&&document.querySelector('#pdf-compare-stage')?.dataset.ready==='true',null,{timeout:30000});const reading=await page.locator('#results').innerText();assert.ok(/\p{Script=Han}/u.test(reading)&&reading.includes(d.marker));assert.ok(!docs.some(x=>x!==d&&reading.includes(x.marker)));const evidence=await page.evaluate(()=>{try{return JSON.parse(document.getElementById('count').dataset.ordinaryVisualPageEvidence??'[]');}catch{return []}});receipt.documents.push({marker:d.marker,targetSHA:H(Buffer.from(reading)),evidence:d.name.endsWith('.pdf')?evidence:[]});}
 receipt.states=await page.evaluate(()=>window.__resourceStates);receipt.modelTraffic=await page.evaluate(()=>window.__modelTraffic);
 receipt.bodyPeak=Math.max(...receipt.states.map(s=>s.rows.filter(x=>x.processing==='working').length));receipt.visualPeak=Math.max(...receipt.visualDocuments.map(x=>x.peak));assert.ok(receipt.bodyPeak>=2);assert.equal(receipt.modelTraffic.workers,1);assert.equal(receipt.modelTraffic.peak,1);assert.ok(receipt.modelTraffic.requests>0);assert.equal(receipt.errors.length,0);assert.ok(receipt.external.every(x=>x.method==='GET'&&x.blocked));
 receipt.success=true;console.log('FIVE_DOCUMENT_ACTUAL_PASS',JSON.stringify({bodyPeak:receipt.bodyPeak,visualPeak:receipt.visualPeak,resources:receipt.resources,model:receipt.modelTraffic}));await context.close();
}catch(e){receipt.failure=e.message;if(page&&!page.isClosed())receipt.states=await page.evaluate(()=>window.__resourceStates).catch(()=>[]);throw e;}finally{await writeFile(resolve(outDir,'receipt.json'),JSON.stringify(receipt,null,2));await browser?.close();}
