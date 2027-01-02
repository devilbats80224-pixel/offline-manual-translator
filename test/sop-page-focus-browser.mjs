import {stagedSharedPaths,serveStagedShared} from './hosted-shared-assets.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {performance} from 'node:perf_hooks';
import {dirname,join} from 'node:path';
import {open,readFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {createHash} from 'node:crypto';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';
import {makeNativeWorkerBrowserFixture} from './native-worker-browser-fixture.mjs';

const ios=process.argv[2]==='ios-webkit';
const nativeScope=process.argv.includes('--native-worker');
const legacyNative=nativeScope&&process.argv.includes('--native-legacy-negative');
const candidateNative=nativeScope&&!legacyNative;
const custodySource=(await readFile(new URL('./native-sop-custody-fixture.mjs',import.meta.url),'utf8')).replace('export function','function');
const targetPage=nativeScope?3:2;
const holdHeader=process.env.SOP_TEST_STALL_HEADER==='1';
const badMagic=process.env.SOP_TEST_BAD_COLD_MAGIC==='1';
// Diagnostics can isolate stimulus; existing CI invocations retain both delays.
const bundleDelayOverride=process.env.SOP_TEST_SLOW_COLD_BUNDLE;
assert.ok(bundleDelayOverride===undefined||['0','1'].includes(bundleDelayOverride),'Invalid cold bundle delay override.');
const slowColdBundle=bundleDelayOverride===undefined?holdHeader:bundleDelayOverride==='1';
const htmlPath=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const staged=(candidateNative||process.env.PAPERFLOW_TEST_HTML)?JSON.parse(await readFile(join(dirname(htmlPath),'build.json'),'utf8')):null;
if(staged){
 assert.match(staged.sop_full_sha256,/^[a-f0-9]{64}$/u);
 assert.match(staged.commit,/^[a-f0-9]{40}$/u);
 if(process.env.GITHUB_SHA)assert.equal(staged.commit,process.env.GITHUB_SHA);
}
const stagedShared=staged?.shared_runtime_assets?stagedSharedPaths(staged):new Map();
const translationMarker=Buffer.from('<script type="application/octet-stream" data-translation-worker>');
const ocrMarker=Buffer.from('<script type="application/octet-stream" data-ocr="worker.js">');
const headEndMarker=Buffer.from('">');
const fileHandle=await open(htmlPath,'r');
const {size}=await fileHandle.stat();
let header,headerEnd,cut=-1,ocrAt=-1;
try{
 const leading=Buffer.alloc(2048);
 const {bytesRead}=await fileHandle.read(leading,0,leading.length,0);
 const cspLabel=leading.indexOf('http-equiv="Content-Security-Policy"');
 assert.ok(cspLabel>=0);
 headerEnd=leading.indexOf(headEndMarker,cspLabel)+headEndMarker.length;
 assert.ok(headerEnd>cspLabel && headerEnd<bytesRead,'fixture CSP must stay in the bounded HTML prefix');
 const head=leading.subarray(0,headerEnd).toString('utf8');
 if(candidateNative)assert.ok(head.includes('data-sop-native-host-preview="verified-v1"'),'Expected exact staged release receiver.');
 if(legacyNative)assert.ok(!head.includes('data-sop-native-host-preview'),'Legacy renderer must remain off.');
 header=Buffer.from(head.includes('data-sop-full-bridge="v1"')?head:localFullSopBundle(head));
 if(stagedShared.size){const content=await readFile(htmlPath,'utf8'),matches=[...content.matchAll(/<script referrerpolicy="no-referrer" src="http:\/\/127\.0\.0\.1:[0-9]+\/offline-manual-translator\/assets\/runtime\/[a-f0-9]{64}\.js" integrity="sha256-[^"]+"><\/script>/gu)];assert.equal(matches.length,2);cut=Buffer.byteLength(content.slice(0,matches[1].index));ocrAt=size;}else{
 const scratch=Buffer.alloc(65536+128);
 let carried=0;
 for(let filePos=0;filePos<size&&ocrAt===-1;){
  const {bytesRead:n}=await fileHandle.read(scratch,carried,65536,filePos);
  assert.ok(n>0,'fixture file ended during marker scan');
  const search=scratch.subarray(0,carried+n);
  const t=cut<0?search.indexOf(translationMarker):-1;
  if(t>=0)cut=filePos-carried+t;
  const o=search.indexOf(ocrMarker);
  if(o>=0)ocrAt=filePos-carried+o;
  carried=Math.min(search.length,128);
  search.copy(scratch,0,search.length-carried);
  filePos+=n;
 }}
 assert.ok(cut>headerEnd&&cut<ocrAt);
}finally{await fileHandle.close();}
const encodedBytes=size-headerEnd+header.length;
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
doc.addPage([500,500]).drawText('FIRST PAGE NEVER TRANSLATED',{x:60,y:340,size:16,font});
doc.addPage([500,500]).drawText('OBJECTIVE:',{x:60,y:340,size:16,font});
const sourceBytes=nativeScope?await makeNativeWorkerBrowserFixture('A',{pageNumber:targetPage,scopeOnly:true}):await doc.save();
const file=Array.from(sourceBytes),sourceSha=createHash('sha256').update(sourceBytes).digest('hex');
let body;
const http={parent:false,child:false,childFinished:false,encodedBytes};
const nodeEpoch=()=>Math.round(performance.timeOrigin+performance.now());
const nodeLoopStart=performance.eventLoopUtilization();
const externalAtStart=process.memoryUsage().external;
const server=createServer((q,r)=>{
 if(serveStagedShared(stagedShared,dirname(htmlPath),q,r))return;
 if(q.method!=='GET')return r.writeHead(405).end();
 if(q.url==='/sop-browser/'){http.parent=true;return r.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><html><body></body></html>');}
 if(q.url!=='/offline-manual-translator/sop-full.html?sopPageFocus=1'||http.child)return r.writeHead(404).end();
 http.child=true;http.childRequestAtMs=nodeEpoch();
 r.once('finish',()=>{http.childFinished=true;http.childFinishedAtMs=nodeEpoch();});
 r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-length':encodedBytes});
 body=r;
 const abort=new AbortController();
 r.once('close',()=>abort.abort());
 const hash=createHash('sha256');
 const pump=async(start,end)=>{
  const data=createReadStream(htmlPath,{start,end,highWaterMark:65536});
  data.on('data',chunk=>{hash.update(chunk);http.sentBytes+=chunk.length;});
  await pipeline(data,r,{end:false,signal:abort.signal});
 };
 void (async()=>{
  http.firstWriteAtMs=nodeEpoch();http.sentBytes=header.length;hash.update(header);r.write(header);
  if(slowColdBundle){
   await pump(headerEnd,cut-1);
   await sleep(9000,undefined,{signal:abort.signal});
   http.tailWriteAtMs=nodeEpoch();
   await pump(cut,size-1);
  }else await pump(headerEnd,size-1);
  http.servedSha256=hash.digest('hex');
  r.end();
 })().catch(e=>{if(!abort.signal.aborted){http.failure=e.code??e.name;r.destroy();}});
});
await new Promise(r=>server.listen(stagedShared.size?Number(process.env.PAPERFLOW_STAGE_TEST_PORT):0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({...devices[ios?'iPhone 13':'Pixel 7'],serviceWorkers:'block'});
 const outside=[];
 // The two loopback GETs are served only by this fixture. Keep them out of
 // the interception callback; any external HTTP(S) is still blocked.
 const isFixture=url=>url.origin===base&&(['/sop-browser/','/offline-manual-translator/sop-full.html?sopPageFocus=1'].includes(url.pathname+url.search)||stagedShared.has(url.pathname)&&!url.search);
 ctx.on('request',request=>{
  const url=new URL(request.url());
  if(/^https?:$/u.test(url.protocol)&&(!isFixture(url)||request.method()!=='GET'))outside.push(request.method());
 });
 await ctx.route(url=>/^https?:$/u.test(url.protocol)&&!isFixture(url),r=>r.abort());
 const sockets=[];
 await ctx.routeWebSocket('**/*',async s=>{sockets.push(true);await s.close();});
 await ctx.addInitScript(({bytes,holdHeader,badMagic,targetPage,nativeScope,candidateNative,sourceSha,custodySource})=>{
  if(location.pathname.startsWith('/offline-manual-translator/')){
   window.processedPages=[];window.persistentWrites=0;
   window.coldNavigationEvents={init:Math.round(performance.timeOrigin+performance.now())};
   const mark=name=>{window.coldNavigationEvents[name]??=Math.round(performance.timeOrigin+performance.now());};
   document.addEventListener('readystatechange',()=>mark(document.readyState));
   document.addEventListener('DOMContentLoaded',()=>mark('domContentLoaded'),{once:true});
   window.addEventListener('load',()=>mark('load'),{once:true});
   const boundary=window.pageFocusBoundary={arrivals:[],headerReads:[],binaryHeaderReads:[],stalledHeaderTimers:0,out:[],postErrors:[],paintMarkCalls:[]};
   if(nativeScope){
    boundary.hostNativePhases=[];
    boundary.nativeWorker={requests:0,matchedInput:0,reviewed:0,dirtyWrites:0};
    const native={stageBlobs:new WeakSet(),dirty:0,opened:null};
    const timing=boundary.nativeTiming={workerSent:null,workerReviewed:null,workerClosed:null,
     hostReadback:null,stageFirstWrite:null,stageEncodeStart:null,stageEncodeEnd:null,previewSent:null};
    const now=()=>Math.round(performance.timeOrigin+performance.now()), workers=new WeakSet();
    window.nativeFixture=native;
    if(candidateNative&&typeof OffscreenCanvas==='function'){
     const canvasGet=OffscreenCanvas.prototype.getContext,convert=OffscreenCanvas.prototype.convertToBlob,wrapped=new WeakSet();
     OffscreenCanvas.prototype.getContext=function(...args){
      const result=canvasGet.apply(this,args);
      if(result&&!wrapped.has(result)){
       wrapped.add(result);const write=result.putImageData;
       result.putImageData=function(...args){
        if(boundary.renderArmed&&boundary.nativeWorker.reviewed&&this.canvas.width===928&&this.canvas.height===1200&&
           args.length===7&&args[6]===1&&args[5]>0){
         native.dirty++;
         timing.stageFirstWrite??=now();
        }
        return write.apply(this,args);
       };
      }
      return result;
     };
     OffscreenCanvas.prototype.convertToBlob=function(...args){
      const result=convert.apply(this,args);
      if(native.dirty&&this.width===928&&this.height===1200){
       timing.stageEncodeStart??=now();
       void result.then(blob=>{timing.stageEncodeEnd??=now();native.stageBlobs.add(blob);},()=>{});
      }
      return result;
     };
    }
    const put=CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData=function(...args){
     if(boundary.renderArmed&&boundary.nativeWorker.reviewed&&this.canvas.width===928&&this.canvas.height===1200&&
        args.length===7&&args[6]===1&&args[5]>0)boundary.nativeWorker.dirtyWrites++;
     return put.apply(this,args);
    };
    // The actual host read can batch aligned rows within the existing scratch cap.
    function firstNativeHostStripe(x,y,w,h,width,height){
     return width===928&&height===1200&&x===0&&y===0&&w===width&&
      Number.isSafeInteger(h)&&h>=32&&h<=128&&h%32===0&&w*h<=4096*32;
    }
    const read=CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData=function(x,y,w,h,...opts){
     if(boundary.renderArmed&&boundary.nativeWorker.reviewed&&this.canvas.width===928&&this.canvas.height===1200)
      timing.hostReadback??=now();
     if(boundary.renderArmed&&boundary.nativeWorker.reviewed&&!window.originalScopeRaster&&
        firstNativeHostStripe(x,y,w,h,this.canvas.width,this.canvas.height))
       {window.originalScopeRaster=this.canvas.toDataURL('image/png');native.canvas=this.canvas;}
     if((native.dirty||boundary.nativeWorker.dirtyWrites)&&this.canvas===native.canvas&&!native.post&&firstNativeHostStripe(x,y,w,h,this.canvas.width,this.canvas.height))
       native.post=this.canvas.toDataURL('image/png');
     return read.call(this,x,y,w,h,...opts);
    };
    const nativePost=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(packet,...rest){
     if(packet?.kind==='review'){
      workers.add(this);
      timing.workerSent??=now();
      boundary.nativeWorker.requests++;
      if(packet.sourceSha===sourceSha&&packet.plan?.pageNumber===targetPage&&packet.renderMode==='opaque'&&packet.fractionalPreview===true)
       boundary.nativeWorker.matchedInput++;
     }
     return nativePost.call(this,packet,...rest);
    };
    const terminate=Worker.prototype.terminate;
    Worker.prototype.terminate=function(...args){
     if(workers.has(this))timing.workerClosed??=now();
     return terminate.apply(this,args);
    };
    const onmessage=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
    Object.defineProperty(MessagePort.prototype,'onmessage',{...onmessage,set(listener){
     if(typeof listener!=='function')return onmessage.set.call(this,listener);
     return onmessage.set.call(this,e=>{
      if(e.data?.kind==='reviewed'&&e.data.sourceSha===sourceSha&&e.data.pageNumber===targetPage&&
         e.data.proofs?.length===5&&e.data.fractional?.view?.sourceSha===sourceSha&&e.data.fractional.view.page===targetPage)
       {timing.workerReviewed??=now();boundary.nativeWorker.reviewed++;}
      return listener.call(this,e);
     });
    }});
   }
   // Native User Timing entries may share startTime and sort ties differently.
   // Observe successful calls in their real order without altering either mark.
   const nativeMark=Performance.prototype.mark;
   Performance.prototype.mark=function(name,...args){
    const marked=nativeMark.call(this,name,...args);
    if(nativeScope&&typeof name==='string'&&/^sop-native-host:host-[a-z-]+$/u.test(name)&&boundary.hostNativePhases.length<20)
     boundary.hostNativePhases.push({phase:name.slice(16),at:Math.round(performance.timeOrigin+performance.now())});
    if(typeof name==='string'&&/^sop-page-focus:(?:paint-settled|encoder-invoked|encoder-settled)$/u.test(name)&&
       boundary.paintMarkCalls.length<8)boundary.paintMarkCalls.push(name);
    return marked;
   };
   if(holdHeader){
    boundary.headerFaultArmed=true;
    const schedule=window.setTimeout;
    window.setTimeout=function(fn,interval,...args){
     if(interval===450&&boundary.headerReads[0]?.state==='fixture-stalled'){
      boundary.stalledHeaderTimers++;return 0;
     }
     // The old code scheduled its recovery before starting the text read.
     if(interval===450&&boundary.binaryHeaderReads.length===0){
      boundary.stalledHeaderTimers++;return 0;
     }
     return schedule.call(this,fn,interval,...args);
    };
   }
   addEventListener('message',e=>{
    if(e.data?.type!=='sop:full-open:v1'||boundary.arrivals.length>=3)return;
    if(nativeScope&&e.source===parent&&e.origin===location.origin&&e.data.mode==='page-focus'&&e.data.page===targetPage&&
       e.data.nonce===parent.coldReadyNonce&&e.ports.length===1)
       window.nativeFixture.opened={id:e.data.id,nonce:e.data.nonce,page:e.data.page,port:e.ports[0]};
    const file=e.data.file;
    boundary.arrivals.push({atMs:Math.round(performance.timeOrigin+performance.now()),parentMatch:e.source===window.parent,originMatch:e.origin===location.origin,
     modeMatch:e.data.mode==='page-focus',nonceMatch:window.parent.coldReadyNonce===e.data.nonce,portCount:e.ports.length,fileBrand:file instanceof File,
     mimeMatch:file?.type==='application/pdf',bounded:typeof file?.size==='number'&&file.size>=5&&file.size<125*1024*1024});
   });
   const originalText=Blob.prototype.text;
   Blob.prototype.text=function(...args){
    // Synthetic unit fixture only: reproduce a blocked five-byte validation.
    if(holdHeader&&this.size===5&&boundary.headerReads.length===0){
     boundary.headerReads.push({state:'fixture-stalled'});
     return new Promise(()=>{});
    }
    const result=originalText.apply(this,args);
    if(this.size===5&&boundary.headerReads.length<3){
     const record={state:'started'};boundary.headerReads.push(record);
     result.then(value=>{record.state=value==='%PDF-'?'accepted':'unexpected';},()=>{record.state='rejected';});
    }
    return result;
   };
   const originalBytes=Blob.prototype.arrayBuffer;
   Blob.prototype.arrayBuffer=function(...args){
    const result=originalBytes.apply(this,args);
    if(this.size===5&&boundary.binaryHeaderReads.length<3){
     const entry={state:'started'};boundary.binaryHeaderReads.push(entry);
     result.then(bytes=>{entry.state=bytes.byteLength===5?'read':'unexpected-size';},()=>{entry.state='rejected';});
    }
    return result;
   };
   const post=MessagePort.prototype.postMessage;
   MessagePort.prototype.postMessage=function(packet,...rest){
    if(packet?.type!=='sop:page-focus:v1')return post.call(this,packet,...rest);
    if(nativeScope&&packet.phase==='render')boundary.renderArmed=true;
    try{
     const result=post.call(this,packet,...rest);
     const native=window.nativeFixture,opening=native?.opened;
     if(nativeScope&&packet.phase==='preview')boundary.nativeTiming.previewSent??=Math.round(performance.timeOrigin+performance.now());
     if(candidateNative&&packet.phase==='preview'&&native?.stageBlobs.has(packet.blob)&&opening?.port===this&&
        opening.id===packet.id&&opening.page===packet.page)
      parent.postMessage({kind:'test-stage-custody',enrolled:true,id:packet.id,nonce:opening.nonce,page:packet.page,
       dirty:native.dirty,blob:packet.blob},location.origin);
     if(boundary.out.length<8)boundary.out.push({phase:packet.phase,ready:document.readyState,atMs:Math.round(performance.timeOrigin+performance.now())});
     return result;
    }catch(e){if(boundary.postErrors.length<4)boundary.postErrors.push(e.name);throw e;}
   };
   const put=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...args){window.persistentWrites++;return put.apply(this,args);};
   new MutationObserver(()=>{
    const status=document.querySelector('#status')?.textContent??'';
    for(const m of status.matchAll(/(?:翻譯第 |離線辨識圖片：第 )(\d+) \//gu)){
     const page=Number(m[1]);if(!window.processedPages.includes(page))window.processedPages.push(page);
    }
   }).observe(document,{subtree:true,childList:true,characterData:true});
   return;
  }
  if(!location.pathname.startsWith('/sop-browser/'))return;
  const id='0123456789abcdef0123456789abcdef',page=targetPage;
  window.coldResult={phase:'waiting-handshake'};
  window.coldDiagnostic={mounted:false,loaded:false,events:[],rawPort:[]};
  window.coldTerminal=new Promise(resolve=>{window.resolveColdTerminal=resolve;});
  const makeCustody=candidateNative?(0,eval)('('+custodySource+'\n)'):null;
  let generation;
  addEventListener('message',e=>{
   const frame=document.querySelector('iframe');
   if(e.data?.kind==='test-stage-custody'){
    if(generation?.frame===e.source&&e.origin===location.origin){
     window.coldDiagnostic.stageMessageAtMs??=Math.round(performance.timeOrigin+performance.now());
     void generation.custody.stage(e);
    }
    return;
   }
   if(window.coldDiagnostic.events.length<8)window.coldDiagnostic.events.push({
    frameMatch:e.source===frame?.contentWindow,originMatch:e.origin===location.origin,
    ready:e.data?.type==='sop:full-ready:v1',pageFocus:e.data?.pageFocus==='whole-page-focus:v1'
   });
   if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;
   if(e.data.pageFocus!=='whole-page-focus:v1'){window.coldResult={phase:'peer-does-not-support-page-focus'};window.resolveColdTerminal(window.coldResult.phase);return;}
   const {port1,port2}=new MessageChannel();
   if(candidateNative){
    const token={frame:e.source};
    token.custody=makeCustody({origin:location.origin,receiver:token.frame,port:port1,id,nonce:e.data.nonce,page,
     generation:token,current:()=>generation,signal:new AbortController().signal,clock:()=>performance.now(),
     deadline:performance.now()+25000,digest:globalThis.crypto?.subtle?b=>crypto.subtle.digest('SHA-256',b):null,
     diagnostic:code=>{window.coldCustodyFailure=code;},onMatch:r=>{
      window.coldCustody={dirty:r.dirty,url:r.url};
     }});
    generation=token;
   }
   // The actual SOP reader retains this channel in its in-flight rectangle
   // state until terminal response. Keep the synthetic parent equivalent.
   window.coldRequestPort?.close();window.coldRequestPort=port1;
   window.coldReadyNonce=e.data.nonce;
   window.coldDiagnostic.parentSend='open';
   window.coldDiagnostic.loadedBeforeSend=window.coldDiagnostic.loaded;
   window.coldDiagnostic.childReadyAtDispatch=frame.contentDocument?.readyState;
   const started=performance.now();
   window.coldDiagnostic.dispatchedAtMs=Math.round(performance.timeOrigin+started);
   port1.addEventListener('message',({data})=>{
    const stages=['reading','text','figures','render','preview','unavailable'];
    if(window.coldDiagnostic.rawPort.length<8)window.coldDiagnostic.rawPort.push(
     data?.type==='sop:page-focus:v1'&&stages.includes(data.phase)?data.phase:'other');
   });
   port1.onmessageerror=()=>{window.coldDiagnostic.parentPortMessageError=true;};
   port1.onmessage=event=>{
    const {data}=event;
    if(window.coldRequestPort!==port1||event.currentTarget!==port1||data?.id!==id||data.page!==page)return;
    if(data.type==='sop:page-focus:v1'){
     window.coldTrace??=[];window.coldTrace.push([data.page,data.phase]);
     if(data.phase==='reading')window.coldDiagnostic.firstReadingMs=Math.round(performance.now()-started);
     if(data.phase==='preview'){
      window.coldDiagnostic.previewMs=Math.round(performance.now()-started);
      if(nativeScope){
       window.focusNativePlate=data.blob;
       if(candidateNative&&data.blob instanceof Blob&&data.blob.type==='image/png'){
        const state=generation;
        void state.custody.reply(event,port1);
        const image=document.createElement('img');image.id='native-focal-crop';
        image.style.clipPath='inset(15.851602% 13.128492% 79.399663% 8.938547%)';
        image.src=URL.createObjectURL(data.blob);
        document.body.append(image);
        void state.custody.displayed(data.blob,image.src);
       }
      }
     }
     window.coldResult={phase:data.phase,page:data.page,incomplete:data.incomplete,tileType:data.blob?.type,tileBytes:data.blob?.size??0};
     if(data.phase==='preview'||data.phase==='unavailable'){
      window.coldDiagnostic.terminalAtMs=Math.round(performance.timeOrigin+performance.now());
      window.resolveColdTerminal(data.phase);
      window.coldRequestPort?.close();window.coldRequestPort=null;
     }
    }
   };
   port1.start();
   window.coldDiagnostic.parentPortStarted=true;
   const payload=new Uint8Array(bytes);
   if(badMagic)payload[4]=0x21;
   const file=new File([payload],'synthetic-ocr-tail.pdf',{type:'application/pdf'});
   try{
    const packet={type:'sop:full-open:v1',mode:'page-focus',nonce:e.data.nonce,id,file,page};
    frame.contentWindow.postMessage(packet,location.origin,[port2]);
    window.coldDiagnostic.parentSend='posted';

   }catch(e){window.coldDiagnostic.parentSend=e.name;}
  });
 },{bytes:file,holdHeader,badMagic,targetPage,nativeScope,candidateNative,sourceSha,custodySource});
 const page=await ctx.newPage();
 const errors=[];
 page.on('pageerror',e=>{if(errors.length<8)errors.push(e.name);});
 await page.goto(base+'/sop-browser/',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{
  if(window.coldDiagnostic?.mounted!==false)throw Error('SOP parent probe was not installed');
  const iframe=document.createElement('iframe');
  iframe.title='translation';iframe.src='/offline-manual-translator/sop-full.html?sopPageFocus=1';
  iframe.addEventListener('load',()=>{window.coldDiagnostic.loaded=true;},{once:true});
  window.coldDiagnostic.mountedAtMs=Math.round(performance.timeOrigin+performance.now());
  window.coldDiagnostic.mounted=true;document.body.append(iframe);
  setTimeout(()=>window.resolveColdTerminal('absolute-timeout'),55000);
 });
 async function startupTiming(){
  const child=page.frames().find(x=>x.url().includes('/sop-full.html'));
  const navigation=await child?.evaluate(()=>{
   const n=performance.getEntriesByType('navigation')[0];
   const fields=['startTime','requestStart','responseStart','responseEnd','domInteractive','domContentLoadedEventEnd','loadEventEnd','encodedBodySize','decodedBodySize'];
   return {timeOrigin:Math.round(performance.timeOrigin),events:window.coldNavigationEvents??null,relative:n?Object.fromEntries(fields.map(k=>[k,n[k]])):null};
  }).catch(()=>null);
  const loop=performance.eventLoopUtilization(nodeLoopStart);
  const memory=process.memoryUsage();
  return {http,navigation,node:{activeMs:Math.round(loop.active),idleMs:Math.round(loop.idle),rssMiB:Math.round(memory.rss/1048576),externalMiB:Math.round(memory.external/1048576)}};
 }
 try{
  // Keep the full cold scenario bounded from mounting the frame. The separate
  // eight-second response budget starts when the parent posts the File.
  const phase=await page.evaluate(()=>window.coldTerminal);
  assert.match(phase,/^(preview|unavailable|peer-does-not-support-page-focus)$/u);
  const clocks=await page.evaluate(()=>window.coldDiagnostic);
  assert.equal(clocks.childReadyAtDispatch,'complete','Never dispatch a File into a still-streaming receiver.');
  assert.ok(Number.isInteger(clocks.terminalAtMs)&&clocks.terminalAtMs-clocks.mountedAtMs<=55000,'SOP preview absolute budget: '+JSON.stringify(clocks));
  if(!badMagic)assert.ok(Number.isInteger(clocks.firstReadingMs)&&clocks.firstReadingMs<=8000,'SOP first reading from actual File post: '+JSON.stringify(clocks));
 }catch(e){
  const parent=await page.evaluate(()=>JSON.stringify({...window.coldDiagnostic,observedAtMs:Math.round(performance.timeOrigin+performance.now())})).then(JSON.parse).catch(()=>null);
  const f=page.frames().find(x=>x.url().includes('/sop-full.html'));
  const child=await f?.evaluate(()=>({ready:document.readyState,full:document.documentElement.dataset.sopFullBridge==='v1',
    statusNode:!!document.querySelector('#status'),observer:typeof window.persistentWrites==='number',
    modelMarker:!!document.querySelector('[data-translation-assets-ready]'),boundary:window.pageFocusBoundary,
    paintStages:performance.getEntriesByType('mark').filter(m=>m.name.startsWith('sop-page-focus:')).map(m=>m.name),ocrMarker:!!document.querySelector('[data-ocr-assets-ready]')})).catch(()=>null);
  console.error(JSON.stringify({stage:'SOP page-focus handshake',startup:await startupTiming(),parent,child,errors}));
  throw e;
 }
 const result=await page.evaluate(()=>window.coldResult);
 if(slowColdBundle&&!badMagic){
  const timing=await page.evaluate(()=>({
   mountedAtMs:window.coldDiagnostic.mountedAtMs,
   dispatchedAtMs:window.coldDiagnostic.dispatchedAtMs,
   firstReadingMs:window.coldDiagnostic.firstReadingMs,
  }));
  assert.ok(timing.dispatchedAtMs-timing.mountedAtMs>=8000,
   'Regression must exercise a bundle that takes longer than the response budget to become ready: '+JSON.stringify(timing));
  assert.ok(Number.isInteger(timing.firstReadingMs)&&timing.firstReadingMs>=0&&timing.firstReadingMs<=8000,
   'SOP must receive reading within eight seconds of posting the real File: '+JSON.stringify(timing));
  console.log(JSON.stringify({stage:'SOP slow-bundle and request budgets',...timing}));
 }
 if(process.env.SOP_TEST_BOUNDARY_PROBE==='1')console.log(JSON.stringify({stage:'SOP boundary success',parent:await page.evaluate(()=>window.coldDiagnostic),child:await page.frames().find(f=>f.url().includes('/sop-full.html')).evaluate(()=>window.pageFocusBoundary)}));
 assert.equal(result.phase,badMagic?'unavailable':'preview',JSON.stringify(result));
 const frame=page.frames().find(f=>f.url().includes('sop-full.html'));
 assert.deepEqual(await frame.evaluate(()=>window.processedPages),badMagic?[]:[targetPage],'other pages must not enter translation or image recognition');
 assert.equal(await frame.evaluate(()=>window.persistentWrites),0);
 const boundary=await frame.evaluate(()=>window.pageFocusBoundary);
 assert.equal(boundary.arrivals.length,1,'Exercise one transfer as in the deployed SOP, not three competing transfers.');
 assert.deepEqual(boundary.arrivals.map(x=>x.portCount),[1]);
 assert.equal(boundary.headerFaultArmed===true,holdHeader);
 assert.deepEqual(boundary.headerReads,[],'the cold path must not wait on the text decoder');
 assert.deepEqual(boundary.binaryHeaderReads,[{state:'read'}]);
 assert.equal(boundary.stalledHeaderTimers,0,'there should be no timer-triggered fallback dependency');
 assert.deepEqual(boundary.postErrors,[]);
 assert.deepEqual(await page.evaluate(()=>window.coldDiagnostic.rawPort),
  badMagic?['unavailable']:['reading','text','figures','render','preview']);
 assert.deepEqual(boundary.paintMarkCalls,
  badMagic?[]:['sop-page-focus:paint-settled','sop-page-focus:encoder-invoked','sop-page-focus:encoder-settled']);
 assert.deepEqual(await page.evaluate(()=>window.coldTrace),(badMagic?['unavailable']:['reading','text','figures','render','preview']).map(step=>[targetPage,step]));
 assert.equal(result.page,targetPage);
 assert.equal(result.tileType,badMagic?undefined:'image/png');
 assert.ok(badMagic?result.tileBytes===0:result.tileBytes>0);
 assert.deepEqual(outside,[]);assert.deepEqual(sockets,[]);
 if(nativeScope){
  const {dirtyWrites,...route}=boundary.nativeWorker;
  assert.deepEqual(route,{requests:1,matchedInput:1,reviewed:1},'Cold p3 must run the actual source-bound five-scale packaged worker');
  if(candidateNative){
   await page.waitForFunction(()=>window.coldCustody||window.coldCustodyFailure,null,{timeout:4000}).catch(()=>{});
   const proof=await page.evaluate(()=>({count:window.coldCustody?.dirty??0,
    image:window.coldCustody?.url===document.querySelector('#native-focal-crop')?.src,
    reason:window.coldCustodyFailure??(window.coldCustody?null:'missing'),scoped:document.querySelector('#native-focal-crop')?.style.clipPath?.startsWith('inset(')}));
   const accepted=proof.image&&proof.scoped&&proof.count>0&&proof.count<=8192;
   if(!accepted||process.env.SOP_TEST_BOUNDARY_PROBE==='1'){
    const parent=await page.evaluate(()=>({postFileAt:window.coldDiagnostic.dispatchedAtMs,
     stageMessageAt:window.coldDiagnostic.stageMessageAtMs??null,previewFromFileMs:window.coldDiagnostic.previewMs}));
    console.log(JSON.stringify({stage:'cold native fractional custody',accepted,proof,parent,nativeTiming:boundary.nativeTiming,hostNativePhases:boundary.hostNativePhases}));
   }
   assert.ok(accepted,'Stage→accepted Blob→clipped image missing: '+JSON.stringify(proof));
  }else assert.equal(dirtyWrites,0,'Legacy fixed fault must not commit incompatible Worker paint');
  const original=await frame.evaluate(()=>window.originalScopeRaster??null);
  assert.match(original??'',/^data:image\/png;base64,/u,'Capture actual pre-translation PDF page canvas, not a fixture-generated reference.');
  {
   const unchanged=await frame.evaluate(verified=>verified?window.nativeFixture.post===window.originalScopeRaster:
    window.nativeFixture.canvas?.toDataURL('image/png')===window.originalScopeRaster,candidateNative);
   assert.ok(unchanged,'Receiver source changed during approved replacement.');
  }
  const ink=await page.evaluate(async ({original,candidateNative})=>{
   const emitted=candidateNative?document.querySelector('#native-focal-crop').src:URL.createObjectURL(window.focusNativePlate);
   try{
    async function pixels(src){
     const image=new Image();image.src=src;await image.decode();
     const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
     const g=c.getContext('2d');g.drawImage(image,0,0);
     return {data:g.getImageData(0,0,c.width,c.height).data,width:c.width,height:c.height};
    }
    const base=await pixels(original),actual=await pixels(emitted),w=base.width,h=base.height;
    if(w!==928||h!==1200||actual.width!==w||actual.height!==h)throw Error('wrong selected-page native raster');
    const s=1200/792,px=([l,b,r,t])=>[Math.floor(l*s),Math.floor((792-t)*s),Math.ceil(r*s),Math.ceil((792-b)*s)];
    const scope=px([57,631.88,531,664]),oldSecond=px([60,637,170,645]),protectedNeighbor=px([60,593,110,605]);
    const inBox=(x,y,[l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b;
    let inside=0,outside=0,oldBefore=0,oldAfter=0,neighbor=0;
    for(let i=0;i<base.data.length;i+=4){
     const x=(i/4)%w,y=Math.floor(i/(4*w));
     const before=base.data[i]!==255||base.data[i+1]!==255||base.data[i+2]!==255;
     if(inBox(x,y,oldSecond)){
      if(before)oldBefore++;
      if(actual.data[i]!==255||actual.data[i+1]!==255||actual.data[i+2]!==255)oldAfter++;
     }
     if(before&&inBox(x,y,protectedNeighbor))neighbor++;
     if([0,1,2,3].every(n=>base.data[i+n]===actual.data[i+n]))continue;
     if(inBox(x,y,scope))inside++;else outside++;
    }
    return {inside,outside,oldBefore,oldAfter,neighbor};
   }finally{URL.revokeObjectURL(emitted);}
  },{original,candidateNative});
  console.log(JSON.stringify({stage:'actual cold p3 emitted plate vs source RGBA',...ink}));
  if(candidateNative)assert.ok(ink.inside>50&&ink.outside===0&&ink.oldBefore>30&&ink.oldAfter===0&&ink.neighbor>20,
   'Actual emitted PNG must change only translated native rows, erase old second-line ink, and preserve the neighboring source.');
  else assert.ok(ink.oldBefore>30&&ink.neighbor>20,'Legacy negative must use the exact nonblank known source and neighbor.');
 }
 assert.equal(http.sentBytes,encodedBytes,'Serve every original byte after the SOP header.');
 assert.match(http.servedSha256,/^[a-f0-9]{64}$/u,'Record the exact response, not a smaller fixture.');
 if(staged)assert.equal(http.servedSha256,staged.sop_full_sha256,'Actual receiver bytes must exactly match staged Pages manifest.');
 console.log(JSON.stringify({stage:'exact receiver streamed resource observation',nodeExternalBytesAtStart:externalAtStart,exactServedBytes:http.sentBytes}));

 console.log(JSON.stringify({profile:ios?'ios-webkit':'android-chromium',scope:"selected-page-only",outside:0,startup:await startupTiming(),result}));
}finally{body?.destroy();await browser?.close();server.closeAllConnections();server.close();}
