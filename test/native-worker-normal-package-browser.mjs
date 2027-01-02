import {assertTestWorkflowState} from './open-advanced.mjs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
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

import {workerClockSource,workerClockTag,sanitizeWorkerClock} from './native-save-worker-clock.mjs';
import {normalSavePhaseTag,readNormalSavePhase,normalSaveDispatchPhases,normalSaveScaleTag,readNormalSaveScaleTiming} from '../src/pdf-native-normal-witness.mjs';
import {summarizeNativeSaveFailure} from './native-save-custody.mjs';
import {offerNativeReadingWithinBudget,installNativePreReadingWitness} from './native-pre-reading-witness.mjs';

import {shouldProbeNativeSave,preserveNativeSaveFailure} from './native-save-red-probe.mjs';

const ios=process.argv[2]==='ios-webkit';
const ownershipProbe=!ios&&['parallel','serial'].includes(process.env.NATIVE_SAVE_OWNERSHIP_PROBE)?
 process.env.NATIVE_SAVE_OWNERSHIP_PROBE:null;
const workerClock=!ios&&process.env.NATIVE_SAVE_DISPOSABLE_CLOCK==='1';
if(workerClock)console.error('Diagnostic only: worker bytes instrumented; no release acceptance credit.');
const trace=!ios&&(ownershipProbe||process.env.NATIVE_SAVE_CUSTODY==='1'||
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
let browser,phase='launch',shouldProbe=false;
let initialFailure;
function runSyntheticProbe(){
 return new Promise(resolve=>{
  const child=spawn(process.execPath,[fileURLToPath(import.meta.url)],{
   env:{...process.env,NATIVE_SAVE_DISPOSABLE_CLOCK:'1'},stdio:['ignore','ignore','pipe'],detached:true
  });
  let log='',bounded=true,finished=false;
  const finish=(outcome)=>{
   if(finished)return;
   finished=true;
   clearTimeout(timer);
   const match=bounded&&log.split('\n').find(line=>line.startsWith('{"stage":"disposable synthetic worker clocks",'));
   let events=[];
   if(match)try{
    const decoded=JSON.parse(match);
    if(Array.isArray(decoded.events)&&decoded.events.length<=6)events=decoded.events.flatMap(e=>
     sanitizeWorkerClock({stage:e?.stage,at:1700000000000,reviewed:e?.reviewed})&&
     (e.dispatchRelativeMs===null||Number.isSafeInteger(e.dispatchRelativeMs)&&Math.abs(e.dispatchRelativeMs)<=120000)?
      [{stage:e.stage,dispatchRelativeMs:e.dispatchRelativeMs,reviewed:typeof e.reviewed==='boolean'?e.reviewed:null}]:[]);
   }catch{/* Never forward raw child output. */}
   console.error(JSON.stringify({stage:'separate disposable synthetic worker observation',outcome,events,releaseAcceptance:false,
    causalAttribution:'not-the-failed-baseline'}));
   resolve();
  };
  const timer=setTimeout(()=>{
   try{process.kill(-child.pid,'SIGKILL');}catch{/* Child already exited or failed to spawn. */}
   finish('time-limit');
  },45000);
  child.stderr.setEncoding('utf8');
  child.stderr.on('data',chunk=>{if(bounded){log+=chunk;if(log.length>16384){bounded=false;log='';}}});
  child.once('error',()=>finish('launch-error'));
  child.once('close',code=>finish(code===0?'child-passed': 'child-failed'));
 });
}
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const network=[],sockets=[];
 async function testCase(accept){
  const context=await browser.newContext({...(ios?devices['iPhone 13']:{viewport:{width:1120,height:780}}),
   serviceWorkers:'block',acceptDownloads:true});
  let page, output=null, downloaded=null, gate='navigation',preReadingPageErrors=0,preReadingComplete=false;
  const workerClocks=new Map(),normalPhases=new Map(),normalScaleTimings=new Map();
   const reportWorkerClock=observed=>{
    if(workerClock&&accept){
     const {origin,matchedSentAt}=observed?.custody??{};
     const base=Number.isFinite(origin)&&Number.isFinite(matchedSentAt)?origin+matchedSentAt:null;
     console.error(JSON.stringify({stage:'disposable synthetic worker clocks',
      hasWorkerEvidence:workerClocks.size>0,releaseAcceptance:false,
      events:[...workerClocks.values()].map(x=>({stage:x.stage,reviewed:x.reviewed,
       dispatchRelativeMs:base===null?null:Math.round(x.at-base)}))}));
    }
   };
  try{
   await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().method()==='GET'&&r.request().isNavigationRequest()?
    r.continue():(network.push(r.request().method()),r.abort()));
   await context.routeWebSocket('**/*',async s=>{sockets.push(true);await s.close();});
   page=await context.newPage();
   if(trace&&!workerClock&&accept){
    page.on('pageerror',()=>{if(!preReadingComplete)preReadingPageErrors=Math.min(10000,preReadingPageErrors+1);});
    await page.addInitScript(installNativePreReadingWitness);
   }
   if(trace&&!workerClock&&accept)page.on('console',message=>{
    const raw=message.text(),prefix=normalSavePhaseTag+' ',scalePrefix=normalSaveScaleTag+' ';
    if(raw.startsWith(scalePrefix)&&raw.length<=320){try{const metric=readNormalSaveScaleTiming(JSON.parse(raw.slice(scalePrefix.length)));if(metric)normalScaleTimings.set(metric.phase+':'+metric.scale,metric);}catch{}return;}
    if(!raw.startsWith(prefix)||raw.length>120)return;
    try{
     const row=readNormalSavePhase(JSON.parse(raw.slice(prefix.length)));
     if(row&&!normalPhases.has(row.phase))normalPhases.set(row.phase,row);
    }catch{/* Do not include console content in the summary. */}
   });
   if(workerClock&&accept)page.on('console',message=>{
    const raw=message.text(),prefix=workerClockTag+' ';
    if(!raw.startsWith(prefix)||raw.length>200)return;
    try{
     const receipt=sanitizeWorkerClock(JSON.parse(raw.slice(prefix.length)));
     if(receipt&&!workerClocks.has(receipt.stage))workerClocks.set(receipt.stage,receipt);
    }catch{/* Only valid typed records reach the failure summary. */}
   });
   // Count and attest real job and receipt without supplying either. The
   // fallback case emulates a device that lacks the required canvas capability.
   await page.addInitScript(({accept,fixtureSha,trace,clockSource,phaseTrace,ownershipProbe})=>{
    if(clockSource){
     const NativeBlob=Blob;
     window.Blob=class extends NativeBlob{
      constructor(parts,options){
       if(options?.type==='text/javascript'&&parts?.length===1&&typeof parts[0]==='string'&&
          parts[0]===document.querySelector('script[data-native-pdf-worker]')?.textContent){
        super([clockSource.prefix,parts[0],clockSource.suffix],options);
       }else super(parts,options);
      }
     };
    }
    const stats={requests:0,matchedSource:0,reviewed:0,opaque:0};
    Object.defineProperty(window,'__fixtureNativeReceipt',{value:stats});
    if(!accept)Object.defineProperty(navigator,'hardwareConcurrency',{value:2});
    if(ownershipProbe==='serial')Object.defineProperty(navigator,'deviceMemory',{value:undefined}); // capacity variation only; ordinary route remains serial
    if(ownershipProbe==='parallel')Object.defineProperty(navigator,'deviceMemory',{value:8}); // prove natural high capacity cannot select parallel ordinary route
    const custody=trace?{loadAt:null,saveAt:null,matchedSentAt:null,origin:performance.timeOrigin,replyAt:null,reply:null,matchingPortSeen:false,closedAt:null,
     postReturnedAt:null,postThrewAt:null,workerErrorAt:null,workerMessageErrorAt:null,
     portMessageErrorAt:null,terminatedAt:null,ownershipChildStarts:0,matchedWorkerBirthAt:null,fileOfferedAt:null,readingReadyAt:null,childLifetimes:[]}:null;
    const peers=new WeakMap(),nativePorts=new WeakSet(),matchedWorkers=new WeakSet();
    const now=()=>Math.round(performance.now());
    const workerBirth=new WeakMap(),childRecord=new WeakMap();
    if(custody){
     Object.defineProperty(window,'__fixtureNativeCustody',{value:custody});
     document.addEventListener('DOMContentLoaded',()=>{custody.loadAt??=now();},{once:true});
     document.addEventListener('click',e=>{
      if(e.target?.closest?.('#save'))custody.saveAt??=now();
     },{capture:true});
     document.addEventListener('change',e=>{if(e.target?.id==='file')custody.fileOfferedAt??=now();},{capture:true});
     const NativeWorker=window.Worker;
     window.Worker=class extends NativeWorker{
      constructor(...args){super(...args);workerBirth.set(this,now());}
     };
     const NativeChannel=window.MessageChannel;
     window.MessageChannel=class extends NativeChannel{
      constructor(...args){super(...args);peers.set(this.port2,this.port1);}
     };
     const close=MessagePort.prototype.close;
     MessagePort.prototype.close=function(...args){
      if(nativePorts.has(this))custody.closedAt??=now();
      return close.apply(this,args);
     };
     const terminate=Worker.prototype.terminate;
     Worker.prototype.terminate=function(...args){
      if(matchedWorkers.has(this))custody.terminatedAt??=now();
      const entry=childRecord.get(this);if(entry)entry.closedAt??=now();
      return terminate.apply(this,args);
     };
    }
    const post=Worker.prototype.postMessage;
    Worker.prototype.postMessage=function(m,...rest){
     if(custody&&m?.kind==='native-omission-child-channel'){
      custody.ownershipChildStarts++;
      if(custody.childLifetimes.length<8){
       const entry={birthAt:workerBirth.get(this)??null,attachedAt:now(),closedAt:null};
       childRecord.set(this,entry);custody.childLifetimes.push(entry);
      }
     }
     const matched=Boolean(custody&&m?.kind==='review'&&m.sourceSha===fixtureSha&&custody.matchedSentAt===null);
     if(m?.kind==='review'){
      stats.requests++;
      if(m.sourceSha===fixtureSha){
       stats.matchedSource++;
       if(matched){
        custody.matchedSentAt=now();custody.matchedWorkerBirthAt=workerBirth.get(this)??null;
        matchedWorkers.add(this);
        this.addEventListener('error',()=>{custody.workerErrorAt??=now();},{once:true});
        this.addEventListener('messageerror',()=>{custody.workerMessageErrorAt??=now();},{once:true});
        const port=peers.get(m.replyPort);
        if(port){
         custody.matchingPortSeen=true;nativePorts.add(port);
         port.addEventListener('messageerror',()=>{custody.portMessageErrorAt??=now();},{once:true});
        }
       }
      }
      if(m.renderMode==='opaque')stats.opaque++;
     }
     try{
      const message=matched&&phaseTrace?{...m,normalSaveSyntheticPhaseTrace:true}:m;
      const result=post.call(this,message,...rest);
      if(matched)custody.postReturnedAt=now();
      return result;
     }catch(error){
      if(matched)custody.postThrewAt=now();
      throw error;
     }
    };
    const receive=Object.getOwnPropertyDescriptor(MessagePort.prototype,'onmessage');
    Object.defineProperty(MessagePort.prototype,'onmessage',{...receive,set(listener){
     if(typeof listener!=='function')return receive.set.call(this,listener);
     return receive.set.call(this,event=>{
      const reviewed=event.data?.kind==='reviewed'&&event.data.sourceSha===fixtureSha;
      if(reviewed)stats.reviewed++;
      if(event.data?.kind!=='native-review-progress'&&custody?.replyAt===null&&nativePorts.has(this)){
       custody.replyAt=now();custody.reply=reviewed?'reviewed-match':'other';
      }
      return listener.call(this,event);
     });
    }});
   },{accept,fixtureSha,trace:trace||workerClock,phaseTrace:trace&&!workerClock&&accept,clockSource:workerClock&&accept?workerClockSource():null,ownershipProbe});
   phase=accept?'supported packaged UI':'unsupported packaged UI';
   const r=await page.goto(url,{timeout:35000,waitUntil:'domcontentloaded'});
   assert.equal(r.status(),200);
   gate='artifact';
   assert.equal(served.at(-1),manifest.slice(0,64));
   gate='embedded-worker';
   assert.equal(await page.locator('script[data-native-pdf-worker]').count(),1,'required on delivered full package, no test flag');
   gate='file-input';
   await assertTestWorkflowState(page,'public-auto',true);
   await offerNativeReadingWithinBudget({file:page.locator('#file'),results:page.locator('#results'),expect,fixture,localized:localizedA,setGate:value=>{gate=value;}});
   preReadingComplete=true;
   gate='save-ready';
   await expect(page.locator('#save')).toBeEnabled({timeout:20000});
   phase=accept?'supported ordinary Save and native reopen':'unsupported ordinary Save and native reopen';
   gate='download';
   if(trace)await page.evaluate(()=>{const c=window.__fixtureNativeCustody;if(c)c.readingReadyAt=Math.round(performance.now());try{window.__nativePreReadingWitness?.();}catch{}});
   const started=performance.now();
   const [download]=await Promise.all([page.waitForEvent('download',{timeout:25000}),page.locator('#save').click()]);
   gate='download-read';
   const bytes=await readFile(await download.path());
   if(trace||workerClock){downloaded=bytes;output={downloadMs:Math.round(performance.now()-started)};}
   gate='reopen';
   const d=getDocument({data:Uint8Array.from(bytes),isEvalSupported:false});
   try{
    const pdf=await d.promise;
    if(output)output.pageCount=pdf.numPages;
    gate='page-count';
    assert.equal(pdf.numPages,1);
    gate='text-layer';
    const text=compact((await (await pdf.getPage(1)).getTextContent()).items.map(x=>x.str).join(''));
    if(output)Object.assign(output,{reopened:true,translated:text.includes(compact(localizedA)),
     sourceRetained:text.includes('Wipedowntheaffectedchamberarea'),pageCount:pdf.numPages,
     neighborRetained:text.includes('Nearbytextremainsuntouched'),partRetained:text.includes('HT2345')});
    gate='translated-text';
    assert.equal(text.includes(compact(localizedA)),accept);
    gate='source-text';
    assert.equal(text.includes('Wipedowntheaffectedchamberarea'),!accept);
    gate='neighbor';
    assert.ok(text.includes('Nearbytextremainsuntouched'));
    gate='part';
    assert.ok(text.includes('HT2345'));
   }finally{await d.destroy();}
   gate='worker-receipt';
   const stats=await page.evaluate(()=>window.__fixtureNativeReceipt);
   assert.deepEqual(stats,{requests:accept?1:0,matchedSource:accept?1:0,reviewed:accept?1:0,opaque:accept&&ios?1:0});
   if(trace&&!workerClock&&accept){
    const custody=await page.locator('html').evaluate(()=>window.__fixtureNativeCustody??null,null,{timeout:1000}).catch(()=>null);
    const events=normalSaveDispatchPhases(normalPhases.values(),custody??{});
    console.error(JSON.stringify({stage:'same normal packaged worker phases',events,scaleTiming:[...normalScaleTimings.values()],ownershipChildStarts:custody?.ownershipChildStarts??null}));
    // Ordinary Save always retains the cache-local owner on the actual
    // package. The existing isolated paired-renderer test still proves the
    // independent child path. Every authentic stage is a new required check.
    assert.ok(events.some(e=>e.phase==='omission-cache-local-serial'));
    assert.equal(custody?.ownershipChildStarts,0);
    for(const s of ['1','1-8','2-7','4','5'])assert.ok(events.some(e=>e.phase==='omission-serial-scale-'+s));
    assert.ok(events.some(e=>e.phase==='final-source-cache-scale-5'),'large independent original source baseline should remain in this small pinned fixture cache');
    for(const scale of [1,1.8,2.7,4,5]){assert.equal(normalScaleTimings.get('omission:'+scale)?.renderedPlanes,4);assert.ok([2,3].includes(normalScaleTimings.get('final:'+scale)?.renderedPlanes));}
   }
   if(workerClock&&accept){
    const custody=await page.locator('html').evaluate(()=>window.__fixtureNativeCustody??null,null,{timeout:1000}).catch(()=>null);
    reportWorkerClock({custody});
   }
  }catch(error){
   if(trace||workerClock){
    let observed=null;
    try {
     observed=await page?.locator('html').evaluate(()=>({
      stats:window.__fixtureNativeReceipt??null,custody:window.__fixtureNativeCustody??null,
      preReading:(()=>{try{return window.__nativePreReadingWitness?.()??null;}catch{return null;}})(),
      reopenObservedAt:Math.round(performance.now())
     }),null,{timeout:1000});
    } catch { /* Missing observation cannot replace the original failure. */ }
    reportWorkerClock(observed);
    if(downloaded)output.sameAsFixture=sha(downloaded)===fixtureSha;
    const receipt=summarizeNativeSaveFailure({gate,accept,observed,output});
    console.error(JSON.stringify(trace&&!workerClock&&accept?{...receipt,
     cacheTimeline:{fileOfferedAt:observed?.custody?.fileOfferedAt??null,readingReadyAt:observed?.custody?.readingReadyAt??null,matchedWorkerBirthAt:observed?.custody?.matchedWorkerBirthAt??null,childLifetimes:observed?.custody?.childLifetimes??[]},
     sameWorkerPhases:normalSaveDispatchPhases(normalPhases.values(),observed?.custody??{}),scaleTiming:[...normalScaleTimings.values()],
     preReading:{complete:preReadingComplete,pageErrors:preReadingPageErrors,witness:observed?.preReading??null}}:receipt));
    shouldProbe=shouldProbeNativeSave({...receipt,platform:process.platform,arch:process.arch,
     hosted:process.env.GITHUB_ACTIONS==='true'&&process.env.RUNNER_OS==='macOS'&&process.env.RUNNER_ARCH==='X64',
     isProbe:workerClock});
   }
   throw error;
  }finally{await context.close();}
 }
 await testCase(true);
 if(!workerClock)await testCase(false);
 assert.deepEqual(network,[]);assert.deepEqual(sockets,[]);
 if(workerClock)console.log(JSON.stringify({profile:'disposable synthetic desktop probe',ordinarySaveAndNativeReopen:true,
  unsupportedNoWorkerAndNativeSourcePreserved:null,releaseAcceptance:false,network:0,sockets:0}));
 else console.log(JSON.stringify({profile:ios?'iPhone WebKit (emulated)':'desktop Chromium',ordinarySaveAndNativeReopen:true,unsupportedNoWorkerAndNativeSourcePreserved:true,network:0,sockets:0}));
}catch(error){
 console.error(JSON.stringify({phase,expected:'exact artifact, actual source-bound worker and native Save; unsupported profile must retain source without starting a worker',actual:error.name}));
 initialFailure=error;
}finally{
 try{await browser?.close();}catch(error){if(!initialFailure)throw error;shouldProbe=false;}
 finally{server.closeAllConnections();server.close();}
}
if(initialFailure)await preserveNativeSaveFailure(initialFailure,shouldProbe,runSyntheticProbe);
