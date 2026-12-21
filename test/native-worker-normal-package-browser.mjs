import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {resolve} from 'node:path';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {makeNativeWorkerBrowserFixture,localizedA} from './native-worker-browser-fixture.mjs';

const ios=process.argv[2]==='ios-webkit';
const trace=!ios&&(process.env.NATIVE_SAVE_CUSTODY==='1'||
 (process.env.GITHUB_ACTIONS==='true'&&process.env.RUNNER_OS==='macOS'&&process.env.RUNNER_ARCH==='X64'));
const name='維修手冊_離線翻譯.html',html=resolve('dist',name);
const manifest=(await readFile('dist/SHA256SUMS','utf8')).split(/\r?\n/u).find(line=>line.endsWith('  '+name));
assert.match(manifest??'',/^[a-f0-9]{64}  /u,'exact candidate build manifest required');
const fixture=await makeNativeWorkerBrowserFixture();
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const fixtureSha=sha(fixture),compact=s=>s.trim().replace(/\s+/gu,'');
const served=[];
const server=createServer((q,s)=>{
 if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();
 s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 const body=createReadStream(html),seal=createHash('sha256');
 body.on('data',b=>seal.update(b));
 s.on('finish',()=>served.push(seal.digest('hex')));
 body.on('error',e=>s.destroy(e));body.pipe(s);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser,phase='launch';
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const network=[],sockets=[];
 async function testCase(accept){
  const context=await browser.newContext({...(ios?devices['iPhone 13']:{viewport:{width:1120,height:780}}),
   serviceWorkers:'block',acceptDownloads:true});
  let page, output=null, reported=false;
  const report=async passed=>{
   if(!trace||reported)return;
   reported=true;
   const observed=await page?.evaluate(()=>({stats:window.__fixtureNativeReceipt??null,
    custody:window.__fixtureNativeCustody??null,reopenObservedAt:Math.round(performance.now())})).catch(()=>null);
   const c=observed?.custody;
   const elapsed=(end,start)=>Number.isFinite(end)&&Number.isFinite(start)?end-start:null;
   const durations=c?{
    requestToCloseMs:elapsed(c.closedAt,c.matchedSentAt),
    requestToReplyMs:elapsed(c.replyAt,c.matchedSentAt),
    saveToReplyMs:elapsed(c.replyAt,c.saveAt),
    saveToReopenObservationMs:output?elapsed(observed.reopenObservedAt,c.saveAt):null,
   }:null;
   console[passed?'log':'error'](JSON.stringify({stage:'synthetic native Save custody',
    passed,accept,observed:observed??null,output,durations}));
  };
  try{
   await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().method()==='GET'&&r.request().isNavigationRequest()?
    r.continue():(network.push(r.request().method()),r.abort()));
   await context.routeWebSocket('**/*',async s=>{sockets.push(true);await s.close();});
   page=await context.newPage();
   // Count and attest real job and receipt without supplying either. The
   // fallback case emulates a device that lacks the required canvas capability.
   await page.addInitScript(({accept,fixtureSha,trace})=>{
    const stats={requests:0,matchedSource:0,reviewed:0,opaque:0};
    Object.defineProperty(window,'__fixtureNativeReceipt',{value:stats});
    if(!accept)Object.defineProperty(navigator,'hardwareConcurrency',{value:2});
    const custody=trace?{saveAt:null,matchedSentAt:null,replyAt:null,reply:null,matchingPortSeen:false,closedAt:null}:null;
    const peers=new WeakMap(),nativePorts=new WeakSet();
    const now=()=>Math.round(performance.now());
    if(custody){
     Object.defineProperty(window,'__fixtureNativeCustody',{value:custody});
     document.addEventListener('click',e=>{
      if(e.target?.closest?.('#save'))custody.saveAt??=now();
     },{capture:true});
     const NativeChannel=window.MessageChannel;
     window.MessageChannel=class extends NativeChannel{
      constructor(...args){super(...args);peers.set(this.port2,this.port1);}
     };
     const close=MessagePort.prototype.close;
     MessagePort.prototype.close=function(...args){
      if(nativePorts.has(this))custody.closedAt??=now();
      return close.apply(this,args);
     };
    }
    const post=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(m,...rest){
     if(m?.kind==='review'){
      stats.requests++;
      if(m.sourceSha===fixtureSha){
       stats.matchedSource++;
       if(custody){
        custody.matchedSentAt??=now();
        const port=peers.get(m.replyPort);
        if(port){custody.matchingPortSeen=true;nativePorts.add(port);}
       }
      }
      if(m.renderMode==='opaque')stats.opaque++;
     }
     return post.call(this,m,...rest);
    };
    const receive=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
    Object.defineProperty(MessagePort.prototype,'onmessage',{...receive,set(listener){
     if(typeof listener!=='function')return receive.set.call(this,listener);
     return receive.set.call(this,event=>{
      const reviewed=event.data?.kind==='reviewed'&&event.data.sourceSha===fixtureSha;
      if(reviewed)stats.reviewed++;
      if(custody?.replyAt===null&&nativePorts.has(this)){
       custody.replyAt=now();custody.reply=reviewed?'reviewed-match':'other';
      }
      return listener.call(this,event);
     });
    }});
   },{accept,fixtureSha,trace});
   phase=accept?'supported packaged UI':'unsupported packaged UI';
   const r=await page.goto(url,{timeout:35000,waitUntil:'domcontentloaded'});
   assert.equal(r.status(),200); assert.equal(served.at(-1),manifest.slice(0,64));
   assert.equal(await page.locator('script[data-native-pdf-worker]').count(),1,'required on delivered full package, no test flag');
   await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
   await page.locator('#file').setInputFiles({name:'Native-PDF-Synthetic.pdf',mimeType:'application/pdf',buffer:fixture});
   await expect(page.locator('#results')).toContainText(localizedA,{timeout:35000});
   await expect(page.locator('#save')).toBeEnabled({timeout:20000});
   phase=accept?'supported ordinary Save and native reopen':'unsupported ordinary Save and native reopen';
   const started=performance.now();
   const [download]=await Promise.all([page.waitForEvent('download',{timeout:25000}),page.locator('#save').click()]);
   const bytes=await readFile(await download.path());
   if(trace)output={downloadMs:Math.round(performance.now()-started),sameAsFixture:sha(bytes)===fixtureSha};
   const d=getDocument({data:Uint8Array.from(bytes),isEvalSupported:false});
   try{
    const pdf=await d.promise;
    assert.equal(pdf.numPages,1);
    const text=compact((await (await pdf.getPage(1)).getTextContent()).items.map(x=>x.str).join(''));
    if(output)Object.assign(output,{translated:text.includes(compact(localizedA)),
     sourceRetained:text.includes('Wipedowntheaffectedchamberarea'),pageCount:pdf.numPages,
     neighborRetained:text.includes('Nearbytextremainsuntouched'),partRetained:text.includes('HT2345')});
    assert.equal(text.includes(compact(localizedA)),accept);
    assert.equal(text.includes('Wipedowntheaffectedchamberarea'),!accept);
    assert.ok(text.includes('Nearbytextremainsuntouched'));
    assert.ok(text.includes('HT2345'));
   }finally{await d.destroy();}
   const stats=await page.evaluate(()=>window.__fixtureNativeReceipt);
   assert.deepEqual(stats,{requests:accept?1:0,matchedSource:accept?1:0,reviewed:accept?1:0,opaque:accept&&ios?1:0});
   await report(true);
  }catch(error){
   await report(false);
   throw error;
  }finally{await context.close();}
 }
 await testCase(true);
 await testCase(false);
 assert.deepEqual(network,[]);assert.deepEqual(sockets,[]);
 console.log(JSON.stringify({profile:ios?'iPhone WebKit (emulated)':'desktop Chromium',ordinarySaveAndNativeReopen:true,unsupportedNoWorkerAndNativeSourcePreserved:true,network:0,sockets:0}));
}catch(error){
 console.error(JSON.stringify({phase,expected:'exact artifact, actual source-bound worker and native Save; unsupported profile must retain source without starting a worker',actual:error.name}));
 throw error;
}finally{await browser?.close();server.closeAllConnections();server.close();}
