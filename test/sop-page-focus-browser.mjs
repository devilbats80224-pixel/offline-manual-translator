import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {performance} from 'node:perf_hooks';
import {open} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {createHash} from 'node:crypto';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';

const ios=process.argv[2]==='ios-webkit';
const holdHeader=process.env.SOP_TEST_STALL_HEADER==='1';
const badMagic=process.env.SOP_TEST_BAD_COLD_MAGIC==='1';
// Diagnostics can isolate stimulus; existing CI invocations retain both delays.
const bundleDelayOverride=process.env.SOP_TEST_SLOW_COLD_BUNDLE;
assert.ok(bundleDelayOverride===undefined||['0','1'].includes(bundleDelayOverride),'Invalid cold bundle delay override.');
const slowColdBundle=bundleDelayOverride===undefined?holdHeader:bundleDelayOverride==='1';
const htmlPath=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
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
 header=Buffer.from(head.includes('data-sop-full-bridge="v1"')?head:localFullSopBundle(head));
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
 }
 assert.ok(cut>headerEnd&&cut<ocrAt);
}finally{await fileHandle.close();}
const encodedBytes=size-headerEnd+header.length;
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
doc.addPage([500,500]).drawText('FIRST PAGE NEVER TRANSLATED',{x:60,y:340,size:16,font});
doc.addPage([500,500]).drawText('OBJECTIVE:',{x:60,y:340,size:16,font});
const file=Array.from(await doc.save());
let body;
const http={parent:false,child:false,childFinished:false,encodedBytes};
const nodeEpoch=()=>Math.round(performance.timeOrigin+performance.now());
const nodeLoopStart=performance.eventLoopUtilization();
const externalAtStart=process.memoryUsage().external;
const server=createServer((q,r)=>{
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
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({...devices[ios?'iPhone 13':'Pixel 7'],serviceWorkers:'block'});
 const outside=[];
 // The two loopback GETs are served only by this fixture. Keep them out of
 // the interception callback; any external HTTP(S) is still blocked.
 const isFixture=url=>url.origin===base&&['/sop-browser/','/offline-manual-translator/sop-full.html?sopPageFocus=1'].includes(url.pathname+url.search);
 ctx.on('request',request=>{
  const url=new URL(request.url());
  if(/^https?:$/u.test(url.protocol)&&(!isFixture(url)||request.method()!=='GET'))outside.push(request.method());
 });
 await ctx.route(url=>/^https?:$/u.test(url.protocol)&&!isFixture(url),r=>r.abort());
 await ctx.addInitScript(({bytes,holdHeader,badMagic})=>{
  if(location.pathname.startsWith('/offline-manual-translator/')){
   window.processedPages=[];window.persistentWrites=0;
   window.coldNavigationEvents={init:Math.round(performance.timeOrigin+performance.now())};
   const mark=name=>{window.coldNavigationEvents[name]??=Math.round(performance.timeOrigin+performance.now());};
   document.addEventListener('readystatechange',()=>mark(document.readyState));
   document.addEventListener('DOMContentLoaded',()=>mark('domContentLoaded'),{once:true});
   window.addEventListener('load',()=>mark('load'),{once:true});
   const boundary=window.pageFocusBoundary={arrivals:[],headerReads:[],binaryHeaderReads:[],stalledHeaderTimers:0,out:[],postErrors:[],paintMarkCalls:[]};
   // Native User Timing entries may share startTime and sort ties differently.
   // Observe successful calls in their real order without altering either mark.
   const nativeMark=Performance.prototype.mark;
   Performance.prototype.mark=function(name,...args){
    const marked=nativeMark.call(this,name,...args);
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
    try{
     const result=post.call(this,packet,...rest);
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
  const id='0123456789abcdef0123456789abcdef',page=2;
  window.coldResult={phase:'waiting-handshake'};
  window.coldDiagnostic={mounted:false,loaded:false,events:[],rawPort:[]};
  window.coldTerminal=new Promise(resolve=>{window.resolveColdTerminal=resolve;});
  addEventListener('message',e=>{
   const frame=document.querySelector('iframe');
   if(window.coldDiagnostic.events.length<8)window.coldDiagnostic.events.push({
    frameMatch:e.source===frame?.contentWindow,originMatch:e.origin===location.origin,
    ready:e.data?.type==='sop:full-ready:v1',pageFocus:e.data?.pageFocus==='whole-page-focus:v1'
   });
   if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;
   if(e.data.pageFocus!=='whole-page-focus:v1'){window.coldResult={phase:'peer-does-not-support-page-focus'};window.resolveColdTerminal(window.coldResult.phase);return;}
   const {port1,port2}=new MessageChannel();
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
   port1.onmessage=({data})=>{
    if(data.type==='sop:page-focus:v1'){
     window.coldTrace??=[];window.coldTrace.push([data.page,data.phase]);
     if(data.phase==='reading')window.coldDiagnostic.firstReadingMs=Math.round(performance.now()-started);
     if(data.phase==='preview')window.coldDiagnostic.previewMs=Math.round(performance.now()-started);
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
 },{bytes:file,holdHeader,badMagic});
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
 assert.deepEqual(await frame.evaluate(()=>window.processedPages),badMagic?[]:[2],'other pages must not enter translation or image recognition');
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
 assert.deepEqual(await page.evaluate(()=>window.coldTrace),badMagic?[[2,'unavailable']]:[[2,'reading'],[2,'text'],[2,'figures'],[2,'render'],[2,'preview']]);
 assert.equal(result.page,2);
 assert.equal(result.tileType,badMagic?undefined:'image/png');
 assert.ok(badMagic?result.tileBytes===0:result.tileBytes>0);
 assert.deepEqual(outside,[]);
 assert.equal(http.sentBytes,encodedBytes,'Serve every original byte after the SOP header.');
 assert.match(http.servedSha256,/^[a-f0-9]{64}$/u,'Record the exact response, not a smaller fixture.');
 assert.ok(externalAtStart<32*1048576,'Do not buffer the complete 119 MiB package in Node before exercising WebKit.');

 console.log(JSON.stringify({profile:ios?'ios-webkit':'android-chromium',scope:"selected-page-only",outside:0,startup:await startupTiming(),result}));
}finally{body?.destroy();await browser?.close();server.closeAllConnections();server.close();}
