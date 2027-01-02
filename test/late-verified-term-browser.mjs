import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit',android=profile==='android-chromium';
const html=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html',len=statSync(html).size;
const fixture=await PDFDocument.create(), font=await fixture.embedFont(StandardFonts.Helvetica);
const first=fixture.addPage([600,380]),second=fixture.addPage([600,380]);
first.drawText('Plasma etch chamber',{x:35,y:340,font,size:16});
first.drawText('Defect reduction',{x:35,y:240,font,size:16});
second.drawText('Quartz holder inspection',{x:35,y:240,font,size:16});
const published=Buffer.from(await fixture.save());
const fixtureDigest=createHash('sha256').update(published).digest('hex');
const allowedDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const key='paperflow.searched-public-references.v1',candidateKey='paperflow.public-reference-candidates.v1',legacyKey='paperflow.accepted-public-vocabulary.v1';
const srv=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':len,'Cache-Control':'no-store'});
 createReadStream(html).pipe(r);
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+srv.address().port+'/';
let browser,resumeRoute;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 await installFixtureTranslationReply(ctx);
 await ctx.addInitScript(({fixtureDigest,allowedDigest})=>{
  const original=crypto.subtle.digest.bind(crypto.subtle);
  crypto.subtle.digest=async(...args)=>{
   const out=await original(...args),hex=[...new Uint8Array(out)].map(x=>x.toString(16).padStart(2,'0')).join('');
   return hex===fixtureDigest?Uint8Array.from(allowedDigest.match(/../g),x=>parseInt(x,16)).buffer:out;
  };
  const Native=Worker;window.fixtureTranslationCalls=[];
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(msg){
    const reply=globalThis.fixtureTranslationReply(msg,text=>{
     window.fixtureTranslationCalls.push(text);
     return text==='Safety check'?'安全檢查':text?.includes('Quartz')?'檢查石英承座。':text?.includes('Plasma')?'電漿蝕刻腔室':text;
    });
    if(reply.handled)queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:msg.id,value:reply.value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 },{fixtureDigest,allowedDigest});
 const requests=[];
 await ctx.route(/^https?:/u,async r=>{
  const request=r.request(),url=new URL(request.url());
  if(request.isNavigationRequest()&&request.url()===origin)return r.continue();
  if(url.origin!=='https://api.crossref.org'||url.pathname!=='/works')return r.abort();
  assert.equal(request.method(),'GET');assert.equal(request.postData(),null);assert.equal((await request.allHeaders()).referer,undefined);
  const query=url.searchParams.get('query.bibliographic');requests.push(query);
  if(query==='defect reduction semiconductor wafer plasma etch')await new Promise(ok=>{resumeRoute=ok;});
  return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({message:{items:[{DOI:'10.1109/asmc64512.2025.11010698',title:['A New and Innovative In situ Plasma Etch Pin-up Clean for Defect Reduction and Process Simplification']}]}})});
 });
 const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin,{timeout:90000});
 await page.locator('#file').setInputFiles({name:'verified-test.pdf',mimeType:'application/pdf',buffer:published});
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000}).catch(async e=>{
  if(!page.isClosed())throw Error('Old draft not ready: '+await page.locator('#status').textContent()+'; '+errors.join('; ')+'; requests='+requests.join('; ')+'; calls='+JSON.stringify(await page.evaluate(()=>window.fixtureTranslationCalls)),{cause:e});
  throw e;
 });
 const field=page.locator('#results section').nth(0).locator('pre[data-side=translation]');
 const unrelated=page.locator('#results section').nth(1).locator('pre[data-side=translation]');
 assert.match(await field.textContent(),/Defect reduction/u);
 const unchanged=await unrelated.textContent(),unapproved=await field.textContent();
 const beforeCalls=await page.evaluate(()=>window.fixtureTranslationCalls.slice());
 const stage=page.locator('#pdf-compare-stage');
 await page.waitForFunction(()=>document.querySelector('#pdf-compare-stage').dataset.ready==='true',null,{timeout:30000});
 const preview=()=>page.locator('#pdf-compare-after').evaluate(c=>c.toDataURL());
 const before=await preview();
 for(let tries=0;tries<40&&!resumeRoute;tries++)await new Promise(r=>setTimeout(r,100));
 assert.ok(resumeRoute,'confirmed-source term request must be held until old preview was painted');
 resumeRoute();resumeRoute=null;
 // A late DOI/title is reference evidence only. The standalone separate
 // label lacks its own approved role: do not create an active relation or
 // repaint the already-visible original. Wait for real candidate persistence,
 // its actual durable reference-only row and next render frames. The shared
 // status may already describe an unrelated queued lookup.
 await page.waitForFunction(({key,candidateKey})=>[key,candidateKey].every(k=>JSON.parse(localStorage.getItem(k)??'[]').some(x=>x.learned?.some(y=>y.en==='defect reduction'))),{key,candidateKey},{timeout:30000});
 await page.locator('#public-excerpt-results li[data-evidence-authority=reference-only]').filter({hasText:/文獻術語線索，非譯法核准：[^）]*defect reduction/u}).waitFor({state:'attached',timeout:25000});
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),legacyKey),null,'citation cannot mint approved vocabulary');
 assert.equal(await field.textContent(),unapproved,'unapproved late title must not repaint the dependent field');
 assert.match(await field.textContent(),/Defect reduction/u,'standalone source must remain available for review');
 assert.equal(await preview(),before,'unapproved late title must not change actual rendered preview pixels');
 assert.deepEqual(errors,[],'compiled browser must not throw unexpected page errors');
 assert.equal(await unrelated.textContent(),unchanged,'the settled unrelated page must stay unchanged');
 const calls=await page.evaluate(()=>window.fixtureTranslationCalls);
 assert.deepEqual(calls,beforeCalls,'unapproved evidence must not restart translation');
 assert.equal(calls.filter(x=>x==='Quartz holder inspection').length,1,'never run unrelated translation again');
 assert.equal(requests.filter(x=>x==='defect reduction semiconductor wafer plasma etch').length,1);
 console.log('Late reference stored as candidate only: no automatic approval, text change, pixel repaint or unrelated rerun.');
}finally{resumeRoute?.();await browser?.close();srv.closeAllConnections();await new Promise(r=>srv.close(r));}
