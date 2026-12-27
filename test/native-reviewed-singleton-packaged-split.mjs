// Hosted actual packaged worker channel + independent host renderer.
// The probe is a test-only browser bundle; it never replaces a worker reply,
// renderer, model, source text or normal app handler. It consumes the
// original same-mode committed source wire and checks the actual embedded
// worker script with the unchanged 9000 ms native client deadline.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';
import {readGenericUiSaveReport} from './native-reviewed-generic-ui-proof.mjs';
import {openAdvanced} from './open-advanced.mjs';
import {reviewedSingletonWorkerDiagnosticStage,reviewedSingletonPhaseRecipeSHA} from '../src/pdf-native-worker-boundary.mjs';
import {reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonCompositionDiagnostic} from '../src/native-reviewed-singleton-carrier.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
// Only one exact expected recipe per observed phase. The native client has
// already matched its actual private port, nonce, edition and wire revision.
// Drop the transient identity from the final failure summary.
export function projectSingletonPhaseTrace(records,wire,revision=null){
 try{if(!Array.isArray(records)||records.length>8)return [];
 const recipeSHA=reviewedSingletonPhaseRecipeSHA(wire),matches=records.filter(r=>r?.recipeSHA===recipeSHA&&r.pageNumber===wire.pageNumber&&(revision===null||r.revision===revision));
 if(!recipeSHA||matches.length!==1)return [];
 const r=matches[0];if(Object.keys(r).sort().join(',')!=='pageNumber,phases,recipeSHA,revision'||!Number.isSafeInteger(r.revision)||r.revision<1||!Array.isArray(r.phases)||r.phases.length>256)return [];
 const seen=new Set();let prior=-1;const out=[];
 for(const p of r.phases){if(!p||Object.keys(p).sort().join(',')!=='dispatchRelativeMs,stage,workerElapsedMs'||!p.stage?.startsWith('singleton-')||!reviewedSingletonWorkerDiagnosticStage(p.stage)||seen.has(p.stage)||![p.workerElapsedMs,p.dispatchRelativeMs].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=12000)||p.workerElapsedMs<prior)return [];
  seen.add(p.stage);prior=p.workerElapsedMs;out.push({stage:p.stage,workerElapsedMs:p.workerElapsedMs,dispatchRelativeMs:p.dispatchRelativeMs});}
 return out;
 }catch{return [];}
}
const saveBoundaryStages=new Set(['intent-requested','intent-unavailable','intent-context-held','intent-generation-held','intent-source-held','intent-busy-held','intent-acquired','intent-queued','intent-batch-held','intent-handoff-source-held','intent-exception-held','preview-reservation-held','preview-reservation-acquired','preview-drain-wait','preview-drain-held','preview-drain-timeout-held','preview-drain-current-held','preview-drained','native-export-entered','generic-plan-entered','generic-vector-source','generic-document-bind','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held','generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held','generic-stamp-collector-stage-held','generic-stamp-owner-finish-held','generic-stamp-protected-overlap-held','generic-stamp-exception-held','generic-finalize-entered','generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered','native-export-fallback-entered','native-export-returned','native-export-null-held','native-export-null-atomic-current','native-export-null-bom-current','native-export-null-composite-current','native-export-null-display-current','native-export-null-fallback-empty','native-export-null-fallback-stale','native-export-null-fit-current','native-export-null-initial-current','native-export-null-kla-current','native-export-null-legacy-current','native-export-null-pending-current','native-export-null-pending-stale','native-export-null-retry-stale','native-export-null-scoped-current','native-export-null-tel-current','native-export-null-url-current','native-export-rejected-held','native-export-invalid-held','native-export-result-ready','native-output-receipt-entered','native-output-coverage-entered','native-output-layout-entered','native-download-entered','download-issued']);
export function projectUiSaveBoundary({stage,failure,pointerComplete,downloadObserved,domCurrent,trustedClicks,closedCause}={}){
 const phase=domCurrent===false?'dom-unavailable':domCurrent==='replaced'?'control-replaced':trustedClicks===2?'duplicate-trusted-click':saveBoundaryStages.has(stage)?stage:trustedClicks===0?'no-trusted-click':trustedClicks===1?'trusted-click-no-intent':'no-intent';
 const suffix=failure==='stale'||failure==='exception'?'-'+failure:closedCause==='page-crash'||closedCause==='page-closed'||closedCause==='frame-detached'||closedCause==='timeout'?'-'+closedCause:'';
 return 'save-'+(downloadObserved===true?'download-received':pointerComplete===true?'pointer-complete':'pointer-held')+'-'+phase+suffix;
}
export async function createPackagedSingletonSplitProbe(mode,glyphMetrics){
 assert.ok(['ordinary','sop'].includes(mode));
 const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8'),packageSHA=H(html);assert.ok(manifest.split('\n').includes(packageSHA+'  維修手冊_離線翻譯.html'));
 const bytes=mode==='sop'?Buffer.from(localFullSopBundle(html.toString('utf8'),{verifiedHostPreview:true})):html;
 const workerVersion=bytes.toString('utf8').match(/data-native-pdf-worker="([0-9a-f]{64})"/u)?.[1];assert.ok(workerVersion);
 const compiled=(await build({bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__LITE__:'false'},target:'chrome138',minify:true,stdin:{resolveDir:process.cwd(),contents:
 `import {pdfjs} from './src/read.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {pipePDF} from './src/layout.mjs';
 import {embeddedNativePdfWorker} from './src/pdf-native-browser-worker-client.mjs';
 import {prepareReviewedSingletonWorkerSource} from './src/native-reviewed-singleton-worker-source.mjs';
 import {prepareReviewedSingletonCarrierWire} from './src/native-paragraph-physical-runtime.mjs';
 import {beginReviewedSingletonHostDispatch,verifyReviewedSingletonHostCarrier,reviewedSingletonHostCurrent} from './src/native-reviewed-singleton-carrier.mjs';
 import {isNativeWorkerReceipt} from './src/pdf-native-worker-boundary.mjs';
 import {readReviewedSingletonHostPageAtScale} from './src/pdf-native-display-replacement.mjs';
 import {verifyGenericUiVisible} from './test/native-reviewed-generic-ui-visible.mjs';
 globalThis.__reviewedGenericVisibleCheck=x=>verifyGenericUiVisible(x,pdfjs,pipePDF);
 globalThis.__reviewedSingletonVisibleCheck=async ({original,candidate,page,scopes})=>{
  try{
   globalThis.pdfjsWorker={WorkerMessageHandler};
   const createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),open=data=>pdfjs.getDocument({...pipePDF(),disableFontFace:false,fontExtraProperties:true,data});
   const [a,z]=await Promise.all([readReviewedSingletonHostPageAtScale(open,new Uint8Array(original),page,createCanvas,undefined,1),readReviewedSingletonHostPageAtScale(open,new Uint8Array(candidate),page,createCanvas,undefined,1)]),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
   if(!a||!z||!before||!after)return false;const [x]=a.renders,[y]=z.renders;
   if(before.width!==x.w||before.height!==x.h||after.width!==y.w||after.height!==y.h)return false;
   const b=before.getContext('2d').getImageData(0,0,x.w,x.h).data,c=after.getContext('2d').getImageData(0,0,y.w,y.h).data;
   if(!x.pixels.every((v,i)=>v===b[i]))return false;
   for(const q of scopes){const [l,t]=y.point(q[0],q[3]),[r,d]=y.point(q[2],q[1]);for(let row=Math.floor(t);row<Math.ceil(d);row++)for(let col=Math.floor(l);col<Math.ceil(r);col++){const at=(row*y.w+col)*4;if([0,1,2,3].some(k=>c[at+k]!==y.pixels[at+k]))return false;}}
   return true;
  }catch{return false;}
 };
 globalThis.__observeReviewedSingletonWorkerPhases=true;
 globalThis.__reviewedSingletonSplitProbe=async ({sourceBytes,sourceSha,wire,version,metrics})=>{
  globalThis.__takeReviewedSingletonPhaseTrace?.();
  let stage='font',workerInvoked=false,hostInvoked=false;
  const result={workerInvoked:false,hostInvoked:false,hostVerified:false,physicalAcceptance:'held'};
  const source=new Uint8Array(sourceBytes),createCanvas=(w=8,h=8)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  try{
   const c=createCanvas(),ctx=c.getContext('2d');ctx.font='32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
   const exact=metrics.every(([ch,width])=>Number.isFinite(width)&&Math.abs(ctx.measureText(ch).width-32*width)<.03);c.width=c.height=1;
   result.signedMetricParity=exact;if(!exact)return {...result,stage};
   globalThis.pdfjsWorker={WorkerMessageHandler};
   const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,...extra,data});
   stage='host-source';const input=await prepareReviewedSingletonWorkerSource({source,sourceSha,scopedPage:wire,open,OPS:pdfjs.OPS,onStage:s=>{stage='host-source-'+s;}});
   if(!input||JSON.stringify(prepareReviewedSingletonCarrierWire(input,source,wire.nativeSingleton.revision))!==JSON.stringify(wire))return {...result,stage};
   const stale=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision),dispatch=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1);if(!stale||!dispatch||beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1)!==null)return {...result,stage};
   stage='embedded-worker';const native=embeddedNativePdfWorker(version);if(!native)return {...result,stage};
   workerInvoked=true;result.workerInvoked=true;
   const receipt=await native({source,sourceSha,scopedPage:dispatch.wire,directPreview:false,onStage:s=>{stage=s;}});
   result.phaseTrace=globalThis.__takeReviewedSingletonPhaseTrace?.()??[];
   if(!isNativeWorkerReceipt(receipt)||receipt.nativeSingleton?.physicalAcceptance!=='held-until-host-default')return {...result,stage};
   result.workerOutline=receipt.nativeSingleton.proofs.map(p=>[p.mode,p.scale]);
   // Actual branded receipt cannot be borrowed by another current dispatch.
   let wrongCalls=0;const wrongResult=await verifyReviewedSingletonHostCarrier({dispatch:stale,input,source,receipt,open:()=>{wrongCalls++;return open(source);},createCanvas});
   if(wrongResult||wrongCalls)return {...result,stage:'stale-revision-admission'};
   result.staleRevisionRejected=true;stage='host-default';hostInvoked=true;result.hostInvoked=true;
   const host=await verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open,createCanvas,onStage:s=>{stage=s;}});
   if(!host||!reviewedSingletonHostCurrent(host))return {...result,stage};
   const replay=await verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open:()=>{wrongCalls++;return open(source);},createCanvas});
   if(replay||wrongCalls)return {...result,stage:'replay-admission'};
   result.replayRejected=true;result.hostVerified=true;result.hostDefault=host.binding.hostProofs.map(p=>[p.mode,p.scale]);
   result.binding=host.binding;result.bytes=Array.from(host.read());
   return {...result,stage:'host-default-proved'};
  }catch{return {...result,workerInvoked,hostInvoked,stage};}
 };
 `}})).outputFiles[0].text;
 const parent=Buffer.from('<!doctype html><meta charset="utf-8"><script>window.ready=false;addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.origin===location.origin&&e.source===f?.contentWindow&&e.data?.type==="sop:full-ready:v1"&&/^[0-9a-f]{32}$/.test(e.data.nonce)){window.ready=true;window.readyNonce=e.data.nonce;}});</script><iframe src="/offline-manual-translator/sop-full.html"></iframe>');
 const parentPath=mode==='sop'?'/sop-browser/':'/';
 const server=createServer((q,r)=>{const b=q.method!=='GET'?null:q.url===parentPath?(mode==='ordinary'?html:parent):q.url==='/offline-manual-translator/sop-full.html'&&mode==='sop'?bytes:null;return b?r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(b):r.writeHead(404).end();});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;let browser,context,outward=0,bootstrapStage='browser-launch';
 try{
  browser=await chromium.launch();bootstrapStage='browser-context';context=await browser.newContext({serviceWorkers:'block'});
  await context.addInitScript({content:compiled});
  await context.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&q.isNavigationRequest()&&u.origin===base&&[parentPath,'/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
  await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
  bootstrapStage='parent-navigation';const page=await context.newPage();await page.goto(base+parentPath,{waitUntil:'load',timeout:120000});
  let frame=page;
  if(mode==='sop'){bootstrapStage='sop-parent-ready';await page.waitForFunction(()=>window.ready===true,null,{timeout:120000});frame=page.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(frame);}
  bootstrapStage='packed-worker-ready';await frame.waitForFunction(v=>document.querySelector('script[data-native-pdf-worker]')?.dataset.nativePdfWorker===v&&typeof globalThis.__reviewedSingletonSplitProbe==='function',workerVersion,{timeout:120000});
  async function runUi({source,sourceSha,wire,pages}){
   const ui=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});let outward=0,stage='upload',view=null,pointerComplete=false,downloadObserved=false,pageCrashed=false,pageClosed=false,frameDetached=false;const workerPhases={save:[],preview:[]};
   const captureTrace=async phase=>{try{if(view)workerPhases[phase]=projectSingletonPhaseTrace(await view.evaluate(()=>globalThis.__takeReviewedSingletonPhaseTrace?.()??[]),wire);}catch{}};
   try{
    await ui.addInitScript({content:compiled});
    await ui.addInitScript(edition=>{
     const Native=globalThis.MessageChannel,receipts={save:[],preview:[]};let phase='';
     Object.defineProperty(globalThis,'__singletonObservePhase',{value:p=>{phase=p;}});
     Object.defineProperty(globalThis,'__singletonObserved',{value:p=>receipts[p]?.map(r=>({...r,bytes:Array.from(r.bytes),clean:Array.from(r.clean)}))??[]});
     globalThis.MessageChannel=class extends Native{
      constructor(){super();this.port1.addEventListener('message',e=>{const d=e.data;
       if(!receipts[phase]||receipts[phase].length>=5||d?.kind!=='singleton-scoped-reviewed'||d.sourceSha!==edition||!(d.bytes instanceof Uint8Array)||!(d.clean instanceof Uint8Array)||d.bytes.length+d.clean.length>32*1024*1024)return;
       receipts[phase].push({binding:d.binding,bytes:d.bytes.slice(),clean:d.clean.slice()});
      });}
     };
    },sourceSha);
    await ui.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&q.isNavigationRequest()&&u.origin===base&&[parentPath,'/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
    await ui.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
    const p=await ui.newPage();p.on('crash',()=>{pageCrashed=true;});p.on('close',()=>{pageClosed=true;});p.on('framedetached',frame=>{if(frame===view)frameDetached=true;});await p.goto(base+parentPath,{waitUntil:'load',timeout:120000});view=p;
    const disable=async v=>{for(const id of ['#public-auto','#public-sentence-enable','#page-step'])await v.locator(id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});};
    if(mode==='ordinary'){
     await disable(view);await view.locator('#file').setInputFiles({name:'public-reviewed-singleton.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)});
    }else{
     await p.waitForFunction(()=>window.ready===true,null,{timeout:120000});
     view=p.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(view);
     await p.evaluate(bytes=>{const f=document.querySelector('iframe'),c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaTerminal=null;window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:window.readyNonce,page:1,file:new File([new Uint8Array(bytes)],'public-reviewed-singleton.pdf',{type:'application/pdf'})},location.origin,[c.port2]);},Array.from(source));
     await p.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:120000});assert.equal(await p.evaluate(()=>window.qaTerminal),'sop:full-accepted:v1');await disable(view);await view.locator('#go').click({timeout:15000});
    }
    stage='translation';await view.waitForFunction(n=>document.getElementById('status')?.dataset.bad==='true'||document.getElementById('save')?.disabled===false&&document.querySelectorAll('#results > section').length===n,pages,{timeout:240000});assert.equal(await view.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);
    const sourceReading=view.locator('#results > section').nth(wire.pageNumber-1).locator('[data-reviewed-native-singleton-reading=true]');
    const sourceReadingPresent=await sourceReading.count()===1;
    stage='save';await view.evaluate(()=>{
     globalThis.__takeReviewedSingletonPhaseTrace?.();window.__singletonObservePhase('save');
     const control=document.getElementById('save');let clicks=0;
     if(!control)throw Error('Save control unavailable');
     document.addEventListener('click',e=>{if(e.isTrusted&&e.composedPath().includes(control))clicks=Math.min(clicks+1,2);},true);
     Object.defineProperty(globalThis,'__singletonSaveDispatchState',{value:()=>({domCurrent:document.getElementById('save')===control?true:'replaced',trustedClicks:clicks,stage:control.dataset.exportStage,failure:control.dataset.exportFailure})});
    });
    const [down]=await Promise.all([p.waitForEvent('download',{timeout:120000}).then(d=>{downloadObserved=true;return d;}),view.locator('#save').click({timeout:15000}).then(()=>{pointerComplete=true;})]);let output;
    try{output=new Uint8Array(await readFile(await down.path()));}finally{await down.delete();}
    const save=await view.evaluate(()=>{window.__singletonObservePhase('');return window.__singletonObserved('save');});await captureTrace('save');
    stage='save-report';const [reportFile]=await Promise.all([p.waitForEvent('download',{timeout:30000}),(await openAdvanced(view,'layout-report',{timeout:15000})).click({timeout:15000})]);let report;
    try{report=JSON.parse(await readFile(await reportFile.path(),'utf8'));}finally{await reportFile.delete();}
    const saveStage=report.find(r=>r.kind==='native-reviewed-singleton-boundary'&&r.page===wire.pageNumber),rows=report.filter(r=>r.kind==='native-searchable-reviewed-singleton'&&r.page===wire.pageNumber);
    if(saveStage?.stage!=='save-reopen-proved'||saveStage.placed!==wire.nativeSingleton.rows.length||rows.length!==wire.nativeSingleton.rows.length||save.length!==1)return {stage:saveStage?.stage??(sourceReadingPresent?(await sourceReading.count()===1?'save-reading-unregistered':'save-reading-revoked'):'save-reading-not-current'),composition:reviewedSingletonCompositionDiagnostic(saveStage?.stage,saveStage?.composition),reopenStage:saveStage?.stage==='save-reopen-held'?reviewedSingletonReopenDiagnosticStage(saveStage.reopenStage):null,reopenBound:saveStage?.stage==='save-reopen-held'&&saveStage?.reopenStage==='graph-bound'?reviewedSingletonReopenBoundDiagnostic(saveStage.reopenBound):null,workerStage:reviewedSingletonWorkerDiagnosticStage(saveStage?.workerStage),workerPage:Number.isSafeInteger(saveStage?.workerPage)&&saveStage.workerPage>0&&saveStage.workerPage<=pages?saveStage.workerPage:null,saveVerified:false,workerPhases};
    stage='generic-save-receipt';const genericReceipt=readGenericUiSaveReport(report,H(output),wire.pageNumber,pages);
    const genericBodies=genericReceipt?await view.locator('#results > section').evaluateAll((xs,selectedPages)=>{
     const out={};for(const section of xs){const label=section.querySelector('h3')?.textContent?.match(/^PDF 第 (\d+) 頁$/u),page=Number(label?.[1]);if(!selectedPages.includes(page))continue;
      if(Object.hasOwn(out,page))return null;
      out[page]={source:section.querySelector(':scope > pre[data-side=source]')?.textContent?.split('\n'),target:section.querySelector(':scope > pre[data-side=translation]')?.textContent?.split('\n')};
     }return out;
    },genericReceipt.pages.map(p=>p.page)):null;
    if(genericReceipt&&(!genericBodies||genericReceipt.pages.some(p=>!Array.isArray(genericBodies[p.page]?.source)||!Array.isArray(genericBodies[p.page]?.target))))return {stage:'generic-body-held',saveVerified:false,previewVerified:false,workerPhases};
    // Clear a prior progressive preview through the real disclosure and
    // close control; the following click must build a fresh current frame.
    if(await view.locator('#pdf-compare').isVisible())await (await openAdvanced(view,'pdf-compare-close',{timeout:15000})).click({timeout:15000});
    await view.waitForFunction(()=>document.getElementById('pdf-compare')?.hidden===true,null,{timeout:15000});
    stage='preview';await view.evaluate(()=>{globalThis.__takeReviewedSingletonPhaseTrace?.();window.__singletonObservePhase('preview');});await view.locator('#pdf-compare-open').click({timeout:15000});
    const select=view.locator('#pdf-compare-page');if(await select.inputValue()!==String(wire.pageNumber))await select.selectOption(String(wire.pageNumber),{timeout:15000});
    await view.waitForFunction(page=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true';},wire.pageNumber,{timeout:120000});
    const visual=await view.locator('#pdf-compare-stage').evaluate(e=>JSON.parse(e.dataset.reviewedSingletonStage??'null')),preview=await view.evaluate(()=>{window.__singletonObservePhase('');return window.__singletonObserved('preview');});await captureTrace('preview');
    if(visual?.stage!=='preview-proved'||visual.placed!==wire.nativeSingleton.rows.length||preview.length!==1)return {stage:visual?.stage??'preview-no-admission',composition:reviewedSingletonCompositionDiagnostic(visual?.stage,visual?.composition),workerStage:reviewedSingletonWorkerDiagnosticStage(visual?.workerStage),workerPage:Number.isSafeInteger(visual?.workerPage)&&visual.workerPage===wire.pageNumber?visual.workerPage:null,saveVerified:true,previewVerified:false,workerPhases};
    const a=save[0],b=preview[0];
    if(a.binding.finalSha!==b.binding.finalSha||a.binding.cleanSha!==b.binding.cleanSha||a.binding.sourceSha!==sourceSha||b.binding.sourceSha!==sourceSha||H(new Uint8Array(a.bytes))!==a.binding.finalSha||H(new Uint8Array(b.bytes))!==b.binding.finalSha||H(new Uint8Array(a.clean))!==a.binding.cleanSha)return {stage:'same-carrier-held',saveVerified:true,previewVerified:false,workerPhases};
    const actualVisible=await view.evaluate(x=>window.__reviewedSingletonVisibleCheck(x),{original:Array.from(source),candidate:b.bytes,page:wire.pageNumber,scopes:b.binding.scopes});
    if(!actualVisible||outward!==0)return {stage:'visible-independent-held',saveVerified:true,previewVerified:false,workerPhases};
    if(genericReceipt){
     stage='generic-preview';
     for(const r of genericReceipt.pages){
      if(await select.inputValue()!==String(r.page))await select.selectOption(String(r.page),{timeout:15000});
      await view.waitForFunction(page=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true';},r.page,{timeout:120000});
      const actualGeneric=await view.evaluate(x=>window.__reviewedGenericVisibleCheck(x),{original:Buffer.from(source).toString('base64'),output:Buffer.from(output).toString('base64'),page:r.page,reported:r,body:genericBodies[r.page]});
      if(!actualGeneric||outward!==0)return {stage:'generic-visible-independent-held',saveVerified:true,previewVerified:false,workerPhases};
     }
    }
    return {stage:'actual-ui-preview-save',saveVerified:true,previewVerified:true,binding:a.binding,bytes:new Uint8Array(a.bytes),clean:new Uint8Array(a.clean),output,workerPhases,...(genericReceipt?{genericReceipt,genericBodies}: {})};
   }catch(error){if(stage==='save'||stage==='preview')await captureTrace(stage);
    if(stage==='save'){
     let diagnostic={domCurrent:false};try{diagnostic=await view.evaluate(()=>globalThis.__singletonSaveDispatchState?.()??{domCurrent:false});}catch{}
     const closedCause=pageCrashed?'page-crash':pageClosed?'page-closed':frameDetached?'frame-detached':error?.name==='TimeoutError'?'timeout':null;
     stage=projectUiSaveBoundary({...diagnostic,pointerComplete,downloadObserved,closedCause});
    }
    return {stage,saveVerified:false,previewVerified:false,workerPhases};}finally{await ui.close();}
  }
  return {packageSHA,workerVersion,runUi,async run({source,sourceSha,wire}){
   const result=await frame.evaluate(async({sourceBytes,sourceSha,wire,version,metrics})=>globalThis.__reviewedSingletonSplitProbe({sourceBytes,sourceSha,wire,version,metrics}),{sourceBytes:Array.from(source),sourceSha,wire,version:workerVersion,metrics:glyphMetrics});
   assert.equal(outward,0);const {phaseTrace,...safeResult}=result;return {...safeResult,workerPhases:projectSingletonPhaseTrace(phaseTrace,wire,wire.nativeSingleton.revision+1),...(result.bytes?{bytes:new Uint8Array(result.bytes)}:{})};
  },async close(){try{assert.equal(outward,0);}finally{await context.close();await browser.close();await new Promise(r=>server.close(r));}}};
 }catch(e){console.error(JSON.stringify({stage:'reviewed-singleton-bootstrap',mode,firstFailure:bootstrapStage}));try{await context?.close();await browser?.close();await new Promise(r=>server.close(r));}finally{throw e;}}
}
