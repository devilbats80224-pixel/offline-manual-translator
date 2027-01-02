import {assertTestWorkflowState} from './open-advanced.mjs';
import {packagedNativeWorker} from './local-sop-byte-bridge.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PDFDocument,PDFName} from 'pdf-lib';
import {chromium,expect} from '@playwright/test';
import {makeNativeWorkerBrowserFixture,markerB,localizedA} from './native-worker-browser-fixture.mjs';
import {normalSavePhaseTag,readNormalSavePhase,normalSaveDispatchPhases,normalSaveScaleTag,readNormalSaveScaleTiming} from '../src/pdf-native-normal-witness.mjs';

const html=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const blob=await readFile(html);
assert.ok(packagedNativeWorker(blob).version,'Require the exact normal full package with the bounded native reviewer.');
const files=await Promise.all(['A','B'].map(makeNativeWorkerBrowserFixture));
const temp=await mkdtemp(join(tmpdir(),'paperflow-worker-switch-'));
const server=createServer((q,s)=>{
 if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();
 s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});createReadStream(html).pipe(s);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser,page,phase='launch';
const phaseRows=new Map(),scaleRows=new Map();
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const context=await browser.newContext({viewport:{width:1180,height:790},serviceWorkers:'block',acceptDownloads:true});
 let network=0,sockets=0;
 await context.route(/^https?:/u,r=>{
  if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
  network++;return r.abort();
 });
 await context.routeWebSocket('**/*',async s=>{sockets++;await s.close();});
 page=await context.newPage();
 page.on('console',message=>{
  const raw=message.text(),prefix=normalSavePhaseTag+' ',scalePrefix=normalSaveScaleTag+' ';
  if(raw.startsWith(scalePrefix)&&raw.length<=320){try{const metric=readNormalSaveScaleTiming(JSON.parse(raw.slice(scalePrefix.length)));if(metric)scaleRows.set(metric.phase+':'+metric.scale,metric);}catch{}return;}
  if(!raw.startsWith(prefix)||raw.length>120)return;
  try{const row=readNormalSavePhase(JSON.parse(raw.slice(prefix.length)));if(row&&!phaseRows.has(row.phase))phaseRows.set(row.phase,row);}catch{}
 });
 // Browser fixture only: preserve the actual worker and transport. Hold the
 // genuine response at the private receiver after standard evidence production.
 await page.addInitScript(expectedSourceSha=>{
  const d=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
  const w=Worker.prototype.terminate;
  const state={armed:false,requests:new Set(),held:null,terminations:0,released:0,receipt:null,
   origin:performance.timeOrigin,matchedSentAt:null,postReturnedAt:null,postThrewAt:null,matchedTerminatedAt:null,
   receiverClosedAt:null,matchedReplyAt:null,matchedReplyKind:null,workerErrorAt:null,workerMessageErrorAt:null,portMessageErrorAt:null,matchingPortSeen:false};
  const now=()=>Math.round(performance.now());
  const peers=new WeakMap(),matchedWorkers=new WeakSet(),matchedPorts=new WeakSet();
  const NativeChannel=window.MessageChannel;
  window.MessageChannel=class extends NativeChannel{
   constructor(...args){super(...args);peers.set(this.port2,this.port1);}
  };
  const close=MessagePort.prototype.close;
  MessagePort.prototype.close=function(...args){if(matchedPorts.has(this))state.receiverClosedAt??=now();return close.apply(this,args);};
  Object.defineProperty(window,'__paperflowFixtureTransport',{value:state});
  Object.defineProperty(MessagePort.prototype,'onmessage',{...d,set(listener){
   if(typeof listener!=='function')return d.set.call(this,listener);
   return d.set.call(this,event=>{
    const m=event.data;
    if(m?.kind!=='native-review-progress'&&matchedPorts.has(this)&&state.matchedReplyAt===null){
     state.matchedReplyAt=now();
     state.matchedReplyKind=m?.kind==='reviewed'?'reviewed':m?.kind==='no-op'?'no-op':'other';
    }
    if((m?.kind==='reviewed'||m?.kind==='no-op')&&state.armed&&state.requests.has(m.nonce)&&(m.kind==='no-op'||m.sourceSha===expectedSourceSha)&&!state.receipt){
     state.receipt=m.kind;
     state.held=()=>{state.released++;listener.call(this,event);};
    } else listener.call(this,event);
   });
  }});
  const post=Worker.prototype.postMessage;
  Worker.prototype.postMessage=function(m,...other){
   const matched=state.armed&&m?.kind==='review'&&m.sourceSha===expectedSourceSha&&typeof m.nonce==='string';
   if(!matched)return post.call(this,m,...other);
   state.requests.add(m.nonce);
   const first=state.matchedSentAt===null;
   if(first){
    state.matchedSentAt=now();matchedWorkers.add(this);
    this.addEventListener('error',()=>{state.workerErrorAt??=now();},{once:true});
    this.addEventListener('messageerror',()=>{state.workerMessageErrorAt??=now();},{once:true});
    const port=peers.get(m.replyPort);
    if(port){state.matchingPortSeen=true;matchedPorts.add(port);port.addEventListener('messageerror',()=>{state.portMessageErrorAt??=now();},{once:true});}
   }
   try{const result=post.call(this,first?{...m,normalSaveSyntheticPhaseTrace:true}:m,...other);if(first)state.postReturnedAt=now();return result;}
   catch(error){if(first)state.postThrewAt=now();throw error;}
  };
  Worker.prototype.terminate=function(...a){state.terminations++;if(matchedWorkers.has(this))state.matchedTerminatedAt??=now();return w.apply(this,a);};
 },sha(files[0]));
 phase='starting page';await page.goto(url,{timeout:40_000,waitUntil:'domcontentloaded'});
 await assertTestWorkflowState(page,'public-auto',true);
 const count=page.locator('#count'),save=page.locator('#save');
 async function add(name,buffer){
  await page.locator('#file').setInputFiles({name,mimeType:'application/pdf',buffer});
  await expect(page.locator('#filename')).toHaveText(name,{timeout:25_000});
  if(!await page.locator('#go').isDisabled())await page.locator('#go').click();
  await expect(count).toHaveText('正文 1 / 1',{timeout:35_000});
  await expect(save).toBeEnabled({timeout:30_000});
 }
 async function download(label){
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:25_000}),save.click()]);
  const path=join(temp,label);await download.saveAs(path);return readFile(path);
 }
 async function showWidget(){
  await page.locator('#pdf-compare-open').click();
  await expect(page.locator('#pdf-compare-stage')).toHaveAttribute('data-ready','true',{timeout:20_000});
  await page.locator('#pdf-compare-range').fill('72');
  return page.locator('#pdf-compare-after').evaluate(el=>el.toDataURL());
 }
 phase='baseline document B readiness';
 await add('Synthetic-B.pdf',files[1]);
 const before=await download('before.pdf');
 const beforeCanvas=await showWidget();
 phase='normal document A eligible translation';
 await page.evaluate(()=>{window.__paperflowFixtureTransport.armed=true;});
 await add('Synthetic-A.pdf',files[0]);
 await expect(page.locator('#results')).toContainText(localizedA);
 // Automatic preview might already have issued the worker request. If it
 // has not, use the ordinary preview widget (not a product callback/test API).
 const asked=await page.evaluate(()=>window.__paperflowFixtureTransport.requests.size);
 if(!asked&&await page.locator('#pdf-compare').isHidden())await page.locator('#pdf-compare-open').click();
 phase='private genuine worker response held';
 await page.waitForFunction(()=>window.__paperflowFixtureTransport.held!==null,null,{timeout:14_000});
 const reply=await page.evaluate(()=>{
  const state=window.__paperflowFixtureTransport;
  state.armed=false;
  return state.receipt;
 });
 assert.equal(reply,'reviewed','Synthetic worker must finish the real scoped replacement before stale-reply test.');
 const old=await page.evaluate(()=>window.__paperflowFixtureTransport.terminations);
 phase='switch to B and release stale worker reply';
 await page.getByRole('button',{name:'Synthetic-B.pdf',exact:false}).first().click();
 await expect(page.locator('#filename')).toHaveText('Synthetic-B.pdf');
 await page.waitForFunction(n=>window.__paperflowFixtureTransport.terminations>n,old,{timeout:4500});
 await page.evaluate(()=>window.__paperflowFixtureTransport.held());
 const afterCanvas=await showWidget();
 assert.equal(afterCanvas,beforeCanvas,'Identical B translated canvas before and after stale A reply');
 const after=await download('after.pdf');
 assert.equal(sha(after),sha(before),'Exact B normal export unaffected by delayed A result');
 const b=await PDFDocument.load(after);
 assert.equal(b.getPageCount(),1);
 assert.equal(network,0);assert.equal(sockets,0);
 assert.equal(await page.evaluate(()=>window.__paperflowFixtureTransport.released),1);
 assert.equal(await page.locator('#results').evaluate((e,text)=>e.textContent.includes(text),markerB),true);
 console.log(JSON.stringify({normalDocumentSwitch:true,delayedPrivateResult:true,widgetAndSaveBExact:true,network,sockets,scaleTiming:[...scaleRows.values()]}));
}catch(error){
 let custody=null;
 try{custody=await page?.evaluate(()=>{
  const s=window.__paperflowFixtureTransport;if(!s)return null;
  const relative=key=>Number.isSafeInteger(s[key])&&Number.isSafeInteger(s.matchedSentAt)?s[key]-s.matchedSentAt:null;
  return {origin:s.origin,matchedSentAt:s.matchedSentAt,requestCount:s.requests.size,matchingPortSeen:s.matchingPortSeen,
   receipt:s.receipt,matchedReplyKind:s.matchedReplyKind,held:typeof s.held==='function',
   postReturnedMs:relative('postReturnedAt'),postThrewMs:relative('postThrewAt'),
   matchedReplyMs:relative('matchedReplyAt'),receiverClosedMs:relative('receiverClosedAt'),
   workerTerminatedMs:relative('matchedTerminatedAt'),workerErrorMs:relative('workerErrorAt'),
   workerMessageErrorMs:relative('workerMessageErrorAt'),portMessageErrorMs:relative('portMessageErrorAt')};
 });}catch{}
 const events=normalSaveDispatchPhases([...phaseRows.values()],custody??{});
 if(custody){delete custody.origin;delete custody.matchedSentAt;}
 // Observational fields are typed counts, phase names and relative milliseconds;
 // no source bytes, nonce, arbitrary worker message or translated text.
 console.error(JSON.stringify({phase,error:error.name,custody,events,scaleTiming:[...scaleRows.values()]}));throw error;
}
finally{await browser?.close();server.closeAllConnections();server.close();await rm(temp,{recursive:true,force:true});}
