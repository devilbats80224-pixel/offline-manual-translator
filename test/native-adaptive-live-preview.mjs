// Immediate actual packaged web-preview check. No Save, no external calls,
// no source text in output. The caller supplies the authorized original path
// and exact expected edition/target, rather than embedding original files.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const [source,edition,expectedTarget,pageInput,html,executablePath]=process.argv.slice(2);
const targetPage=Number(pageInput),H=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
assert.ok(source&&html&&hex(edition)&&hex(expectedTarget)&&Number.isSafeInteger(targetPage)&&targetPage>0);
async function fileSHA(path){const hash=createHash('sha256');for await(const chunk of createReadStream(path))hash.update(chunk);return hash.digest('hex');}
assert.equal(await fileSHA(source),edition);
const packageSHA=await fileSHA(html);
const server=createServer((q,r)=>{if(q.url==='/'&&q.method==='GET'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});createReadStream(html).pipe(r)}else r.writeHead(404).end()});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser,ctx,stage='launch',outward=0,readyStarted=null,readyElapsed=null;const errors=[];
const observedElapsed=()=>{if(readyStarted===null)return null;const n=Math.round(performance.now()-readyStarted);return Number.isSafeInteger(n)&&n>=0&&n<=300000?n:null;};
try{
 browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--disable-background-networking'],timeout:20000});
 ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 await ctx.route(/^https?:/u,r=>{if(r.request().url()===base+'/')return r.continue();outward++;return r.abort()});
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close()});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.name)));page.on('crash',()=>console.log(JSON.stringify({stage:'browser-page-crash'})));browser.on('disconnected',()=>console.log(JSON.stringify({stage:'browser-disconnected'})));
 stage='load';await page.goto(base+'/',{waitUntil:'load',timeout:45000});
 for(const sel of ['#public-auto','#public-sentence-enable','#auto-start','#page-step'])if(await page.locator(sel).count())await page.locator(sel).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'))});
 stage='upload';await page.locator('#file').setInputFiles(source);await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:30000});
 stage='whole-translation';await page.locator('#go').click();
 await page.waitForFunction(n=>[...document.querySelectorAll('#results > section')].some(el=>new RegExp('^PDF 第 '+n+' 頁','u').test(el.querySelector('h3')?.textContent??'')),targetPage,{timeout:120000});
 const rows=await page.locator('#results > section').evaluateAll((els,n)=>{const p=els.find(el=>new RegExp('^PDF 第 '+n+' 頁','u').test(el.querySelector('h3')?.textContent??''));return {target:p?.querySelector('[data-side=translation]')?.textContent?.split('\n')??[],progress:{...document.getElementById('progress')?.dataset}}},targetPage);
 const knownTarget=rows.target.map(H).includes(expectedTarget);
 stage='target-preview-open';if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
 stage='target-preview-select';await page.locator('#pdf-compare-page').selectOption(String(targetPage));stage='target-preview-ready';readyStarted=performance.now();let ready=false,last='',deadline=Date.now()+75000;
 while(Date.now()<deadline){
  const snap=await page.evaluate(n=>{const d=document.getElementById('pdf-compare-stage')?.dataset,a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');return {trace:d?.adaptivePreviewTrace??'',ready:d?.page===String(n)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&a?.width>1&&a?.height>1&&b?.width>1&&b?.height>1}},targetPage);
  if(snap.trace!==last){last=snap.trace;console.log(JSON.stringify({stage:'preview-live-route',trace:last,elapsedMs:observedElapsed()}));}
  if(snap.ready){ready=true;readyElapsed=observedElapsed();break;}await page.waitForTimeout(750);
 }
 assert.equal(ready,true,'direct preview readiness deadline');
 stage='target-preview-readback';const result=await page.evaluate(async()=>{const s=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after'),h=async c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',d)),x=>x.toString(16).padStart(2,'0')).join('')};return {dataset:{...s.dataset},before:[a.width,a.height,await h(a)],after:[b.width,b.height,await h(b)],pages:[...document.querySelectorAll('#results > section')].length,progress:{...document.getElementById('progress')?.dataset}}});
 const trace=JSON.parse(result.dataset.adaptivePreviewTrace??'[]'),accepted=knownTarget&&result.dataset.renderPath==='direct'&&trace.includes('adaptive-owner-accepted')&&result.before[2]!==result.after[2]&&outward===0&&errors.length===0;
 console.log(JSON.stringify({stage:accepted?'actual-adaptive-preview-accepted':'actual-adaptive-preview-held',packageSHA,edition,targetPage,knownTarget,outward,errors,readyElapsedMs:readyElapsed,...result}));
 assert.equal(accepted,true);
}catch(e){console.log(JSON.stringify({stage:'held-'+stage,error:e.name,detail:/Target page, context or browser has been closed/u.test(e.message)?'target-closed':e.name==='TimeoutError'?'timeout':e.name==='AssertionError'?'assertion-held':'other-held',outward,errors:errors.slice(0,3),packageSHA,edition,targetPage,readyElapsedMs:readyElapsed??observedElapsed()}));process.exitCode=1}
finally{await ctx?.close();await browser?.close();await new Promise(r=>server.close(r))}
