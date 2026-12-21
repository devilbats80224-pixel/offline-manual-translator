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

// Disposable diagnostic only: observe public synthetic Worker lifecycle and
// actual renderer calls, without importing private files or emitting bytes.
function installWorkerPhaseObserver(){
 const start=performance.now(),trace='native-worker-subphase';
 let count=0,admitted=false,serial=0;
 const note=(stage,fields={})=>{
  if(count++<96||stage==='worker-posting-private-reply')console.info(trace,JSON.stringify({stage,ms:Math.round(performance.now()-start),...fields}));
 };
 const ports=new WeakSet(), canvases=new WeakMap();
 self.addEventListener('message',event=>{
  if(!admitted&&event.data?.kind==='review'&&event.ports?.length===1){
   admitted=true;ports.add(event.ports[0]);note('review-dispatched-to-worker');
  }
 });
 const reply=MessagePort.prototype.postMessage;
 MessagePort.prototype.postMessage=function(message,...rest){
  if(ports.has(this))note('worker-posting-private-reply',{reviewed:message?.kind==='reviewed'});
  return reply.call(this,message,...rest);
 };
 const context=OffscreenCanvas.prototype.getContext;
 OffscreenCanvas.prototype.getContext=function(kind,...options){
  const output=context.call(this,kind,...options);
  if(admitted&&kind==='2d'&&this.width>=100&&this.height>=100&&!canvases.has(this)){
   const id=++serial;
   canvases.set(this,id);note('raster-context',{id,w:this.width,h:this.height});
  }
  return output;
 };
 const read=OffscreenCanvasRenderingContext2D.prototype.getImageData;
 const readPlanes=new WeakSet();
 OffscreenCanvasRenderingContext2D.prototype.getImageData=function(...args){
  const id=canvases.get(this.canvas);
  if(id&&!readPlanes.has(this.canvas)){
   readPlanes.add(this.canvas);note('raster-first-readback',{id});
  }
  return read.apply(this,args);
 };
 note('worker-observer-installed');
}
const ios=process.argv[2]==='ios-webkit';
// Enable automatically only on the named disposable PR's x64 desktop leg.
const traceWorker=process.env.PDF_NATIVE_WORKER_TRACE==='1'||!ios&&
 process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_EVENT_NAME==='pull_request'&&
 process.env.GITHUB_HEAD_REF==='test/native-export-first-boundary'&&
 process.env.RUNNER_OS==='macOS'&&process.env.RUNNER_ARCH==='X64';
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
  try{
   await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().method()==='GET'&&r.request().isNavigationRequest()?
    r.continue():(network.push(r.request().method()),r.abort()));
   await context.routeWebSocket('**/*',async s=>{sockets.push(true);await s.close();});
   const page=await context.newPage();
   const traceStages=new Set();
   if(traceWorker)page.on('console',message=>{
    const [kind,text]=message.text().split(/ (?=\{)/u,2);
    if(kind==='native-worker-subphase'&&text){
     try{
      const entry=JSON.parse(text);traceStages.add(entry.stage);console.log(JSON.stringify({syntheticWorkerTrace:entry}));
     }catch{traceStages.add('observer-output-invalid');}
    }
   });
   // Count and attest real job and receipt without supplying either. The
   // fallback case emulates a device that lacks the required canvas capability.
   await page.addInitScript(({accept,fixtureSha,fixtureSize,workerObserver})=>{
    const stats={requests:0,matchedSource:0,reviewed:0,opaque:0};
    const timeline={save:null,requestsAt:null,reviewAt:null,portClosedAt:null,replyKind:null,
     constructor:[],digest:[],downloadCreatedAt:null,capabilities:null};
    const stamp=()=>Math.round(performance.now());
    Object.defineProperty(window,'__fixtureNativeReceipt',{value:stats});
    Object.defineProperty(window,'__fixtureNativeTimeline',{value:timeline});
    document.addEventListener('click',event=>{
     if(timeline.save===null&&event.target?.closest?.('#save')){
      timeline.save={tMs:Math.round(performance.now()),counts:{...stats}};
     }
    },true);
    if(!accept)Object.defineProperty(navigator,'hardwareConcurrency',{value:2});
    const RealBlob=Blob, RealWorker=Worker, nativeBlobs=new WeakSet(), nativeUrls=new Set();
    const create=URL.createObjectURL;
    const nativePorts=new WeakSet(), peers=new WeakMap();
    let finalSize=null;
    window.Blob=class extends RealBlob{
     constructor(parts,options){
      super(parts,options);
      if(options?.type==='text/javascript'&&parts?.length===1&&typeof parts[0]==='string'&&
         parts[0]===document.querySelector('script[data-native-pdf-worker]')?.textContent){
       if(workerObserver){
        const traced=new RealBlob([workerObserver,parts[0]],options);nativeBlobs.add(traced);return traced;
       }
       nativeBlobs.add(this);
      }
     }
    };
    URL.createObjectURL=function(blob){
     const url=create.call(this,blob);
     if(nativeBlobs.has(blob))nativeUrls.add(url);
     if(blob?.type==='application/pdf'&&timeline.save)timeline.downloadCreatedAt??=stamp();
     return url;
    };
    window.Worker=class extends RealWorker{
     constructor(url,...args){
      const native=nativeUrls.has(url);
      if(native&&timeline.constructor.length<4)timeline.constructor.push(['start',stamp()]);
      try{super(url,...args);}
      catch(e){if(native&&timeline.constructor.length<4)timeline.constructor.push(['throw',stamp()]);throw e;}
      if(native&&timeline.constructor.length<4)timeline.constructor.push(['ready',stamp()]);
     }
    };
    const RealChannel=MessageChannel;
    window.MessageChannel=class extends RealChannel{
     constructor(...args){super(...args);peers.set(this.port2,this.port1);}
    };
    const close=MessagePort.prototype.close;
    MessagePort.prototype.close=function(...args){
     if(nativePorts.has(this))timeline.portClosedAt??=stamp();
     return close.call(this,...args);
    };
    const digest=SubtleCrypto.prototype.digest;
    SubtleCrypto.prototype.digest=function(algorithm,data){
     if(timeline.reviewAt!==null&&timeline.digest.length<8&&typeof algorithm==='string'&&algorithm==='SHA-256'&&
        (data?.byteLength===fixtureSize||data?.byteLength===finalSize)){
      const b=data instanceof ArrayBuffer?new Uint8Array(data,0,Math.min(data.byteLength,4)):
       new Uint8Array(data.buffer,data.byteOffset,Math.min(data.byteLength,4));
      if(b[0]===37&&b[1]===80&&b[2]===68&&b[3]===70)
       timeline.digest.push({role:data.byteLength===fixtureSize?'source-sized PDF':'reply-sized PDF',tMs:stamp()});
     }
     return digest.call(this,algorithm,data);
    };
    const post=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(m,...rest){
     if(m?.kind==='review'){
      stats.requests++;
      timeline.requestsAt??=Math.round(performance.now());
      if(m.sourceSha===fixtureSha){
       stats.matchedSource++;
       const receiver=peers.get(m.replyPort);
       if(receiver)nativePorts.add(receiver);
      }
      if(m.renderMode==='opaque')stats.opaque++;
     }
     return post.call(this,m,...rest);
    };
    const receive=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
    Object.defineProperty(MessagePort.prototype,'onmessage',{...receive,set(listener){
     if(typeof listener!=='function')return receive.set.call(this,listener);
     return receive.set.call(this,event=>{
      if(nativePorts.has(this))timeline.replyKind=event.data?.kind==='reviewed'?'reviewed':'refused-or-unrecognized';
      if(event.data?.kind==='reviewed'&&event.data.sourceSha===fixtureSha){
       stats.reviewed++;
       timeline.reviewAt??=stamp();finalSize=event.data.bytes?.byteLength??null;
      }
      return listener.call(this,event);
     });
    }});
   },{accept,fixtureSha,fixtureSize:fixture.byteLength,
    workerObserver:traceWorker?`try{(${installWorkerPhaseObserver.toString()})()}catch{console.info('native-worker-subphase','{"stage":"observer-install-failed"}')}\n`:null});
   phase=accept?'supported packaged UI':'unsupported packaged UI';
   const r=await page.goto(url,{timeout:35000,waitUntil:'domcontentloaded'});
   assert.equal(r.status(),200); assert.equal(served.at(-1),manifest.slice(0,64));
   assert.equal(await page.locator('script[data-native-pdf-worker]').count(),1,'required on delivered full package, no test flag');
   await page.evaluate(()=>{
    window.__fixtureNativeTimeline.capabilities={secure:isSecureContext,worker:typeof Worker==='function',
     offscreen:typeof OffscreenCanvas==='function',concurrency:navigator.hardwareConcurrency,memory:navigator.deviceMemory??null};
   });
   await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
   await page.locator('#file').setInputFiles({name:'Native-PDF-Synthetic.pdf',mimeType:'application/pdf',buffer:fixture});
   await expect(page.locator('#results')).toContainText(localizedA,{timeout:35000});
   await expect(page.locator('#save')).toBeEnabled({timeout:20000});
   phase=accept?'supported ordinary Save and native reopen':'unsupported ordinary Save and native reopen';
   const saveStarted=performance.now();
   const [download]=await Promise.all([page.waitForEvent('download',{timeout:25000}),page.locator('#save').click()]);
   const bytes=await readFile(await download.path());
   const d=getDocument({data:Uint8Array.from(bytes),isEvalSupported:false});
   try{
    const pdf=await d.promise;
    const text=compact((await (await pdf.getPage(1)).getTextContent()).items.map(x=>x.str).join(''));
    const predicates={
     translated:text.includes(compact(localizedA)),
     sourceRetained:text.includes('Wipedowntheaffectedchamberarea'),
     neighborRetained:text.includes('Nearbytextremainsuntouched'),
     partRetained:text.includes('HT2345'),
    };
    const {stats,timeline}=await page.evaluate(()=>({
     stats:window.__fixtureNativeReceipt,timeline:window.__fixtureNativeTimeline,
    }));
    const firstObservedGap=!accept||predicates.translated?null:
     !stats.requests?(timeline.constructor.some(([stage])=>stage==='throw')?'worker-constructor-threw-before-dispatch':
      timeline.constructor.length?'constructor-observed-but-no-request':'no-native-worker-constructor-observed'):
     !stats.matchedSource?'request-did-not-match-synthetic-source':
     !stats.reviewed?(timeline.replyKind==='refused-or-unrecognized'?'private-reply-not-reviewed':'no-reviewed-private-reply'):
     timeline.digest.length===0?'reviewed-reply-but-no-receiver-PDF-digest':
     timeline.digest.length<3?'receiver-digest-observed-but-host-reproof-not-observed':
     'host-reproof-digests-observed-but-ordinary-export-missing-localized-native-text';
    const diagnosticState=!traceWorker?'disabled':!accept?'unsupported-control':
     traceStages.has('observer-install-failed')||traceStages.has('observer-output-invalid')?'observer-error':
     traceStages.has('worker-observer-installed')?'boot-observed':'worker-boot-not-observed-or-probe-missing';
    console.log(JSON.stringify({phase,firstObservedGap,diagnosticState,expectTranslated:accept,servedSha256:served.at(-1),
     downloadSha256:sha(bytes),numPages:pdf.numPages,saveThroughReopenMs:Math.round(performance.now()-saveStarted),
     predicates,afterSaveCounts:stats,timeline}));
    assert.equal(pdf.numPages,1);
    assert.equal(predicates.translated,accept);
    assert.equal(predicates.sourceRetained,!accept);
    assert.ok(predicates.neighborRetained);
    assert.ok(predicates.partRetained);
   }finally{await d.destroy();}
   const stats=await page.evaluate(()=>window.__fixtureNativeReceipt);
   assert.deepEqual(stats,{requests:accept?1:0,matchedSource:accept?1:0,reviewed:accept?1:0,opaque:accept&&ios?1:0});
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
