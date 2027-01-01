// Bounded source-level WebKit diagnostic. The full authenticated product
// package/normal Save/CI remain independent mandatory acceptance paths.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {createServer} from 'node:http';import {once} from 'node:events';
import {webkit,devices} from '@playwright/test';import {build} from 'esbuild';
import {nativeWorkerHostGraphicFence} from '../scripts/native-worker-host-graphic-fence.mjs';
import {makeNativeWorkerBrowserFixture} from './native-worker-browser-fixture.mjs';
const source=await makeNativeWorkerBrowserFixture('A',{pageNumber:3,scopeOnly:true});
const version=createHash('sha256').update('source-level-host-phase-fixture').digest('hex');
const config={bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__NATIVE_PDF_WORKER_VERSION__:JSON.stringify(version),__NATIVE_PDF_OPAQUE_REVIEW__:'true'},target:'chrome138',minify:true};
const worker=(await build({...config,entryPoints:['src/pdf-native-worker.mjs'],plugins:[nativeWorkerHostGraphicFence()]})).outputFiles[0].text;
const probe=(await build({...config,stdin:{resolveDir:process.cwd(),contents:`
 import {pdfjs} from './src/read.mjs';import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {openLayout,pipePDF} from './src/layout.mjs';import {getPdfDirectPreview} from './src/pdf-preview-scope.mjs';
 import {embeddedNativePdfWorker} from './src/pdf-native-browser-worker-client.mjs';import {nativePreviewWorkerStartFailed} from './src/pdf-native-worker-boundary.mjs';
 import {readWorkerNativeReplacement} from './src/pdf-native-final-review.mjs';import {createSameHostNativeReproof} from './src/pdf-native-host-reproof.mjs';
 import {hostNativePhaseObserver} from './src/pdf-native-host-observation.mjs';import {readVerifiedCleaningClause} from './src/verified-maintenance-phrases.mjs';
 globalThis.pdfjsWorker={WorkerMessageHandler};
 window.runSourceHostFixture=async bytes=>{
  const canvas=(w=1,h=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const phases=[],started=performance.now(),note=hostNativePhaseObserver(phase=>phases.push({phase,ms:Math.round(performance.now()-started)}));
  const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),...extra,data});
  const native=embeddedNativePdfWorker(__NATIVE_PDF_WORKER_VERSION__,{opaqueMobileReview:true});
  if(!native)return {available:false,phases};
  const review=createSameHostNativeReproof({open,createCanvas:canvas,OPS:pdfjs.OPS,onPhase:note});
  const workerTimes=[];
  let doc,frames,step='open-layout';
  try{
  doc=await openLayout(new File([new Uint8Array(bytes)],'generated-local.pdf'),undefined,{identify:true,allowOcr:true,
   nativeReplacementProducer:async input=>{
    workerTimes.push(['sent',Math.round(performance.now()-started)]);
    const receipt=await native({...input,fractionalPreview:input.directPreview});
    workerTimes.push(['returned',Math.round(performance.now()-started)]);
    return !receipt||receipt===nativePreviewWorkerStartFailed||input.signal?.aborted?receipt:readWorkerNativeReplacement({...input,receipt,version:__NATIVE_PDF_WORKER_VERSION__,open});
   },nativeHostPreview:{open,review,note}});
   step='fixture-row';
   const unit=doc.sections[2].units.find(u=>readVerifiedCleaningClause(u.orig));if(!unit)throw Error('fixture row missing');unit.put(readVerifiedCleaningClause(unit.orig));
   step='direct-preview';
   frames=await getPdfDirectPreview({doc,sections:doc.sections,imageSections:[],repairs:[]},3,()=>[canvas(),null],{shouldStop:()=>false,allocateTarget:()=>canvas()});
   const result={available:true,phases,workerTimes,verified:!!frames?.pdf?.layout.find(x=>x.kind==='native-searchable-review'),detached:frames?.canvases?.[1] instanceof OffscreenCanvas};
   if(result.detached){step='encode-detached';const png=await frames.canvases[1].convertToBlob();result.pngBytes=png.size;}
   return result;
  }catch{return {available:true,phases,workerTimes,verified:false,detached:false,failedStep:step};}
  finally{await doc?.closeComparison();for(const c of frames?.canvases??[])if(c)c.width=c.height=1;}
 };
`}})).outputFiles[0].text;
const guard=s=>s.replace(/<\/script/giu,'<\\/script');
const server=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><meta charset="utf-8"><script type="application/octet-stream" data-native-pdf-worker="'+version+'">'+guard(worker)+'</script><script>'+guard(probe)+'</script>');});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
let browser,stop=false;const close=async()=>{stop=true;await browser?.close().catch(()=>{});server.closeAllConnections();server.close();};
const onSignal=()=>{void close().finally(()=>{process.exitCode=130;});};process.once('SIGINT',onSignal);process.once('SIGTERM',onSignal);
try{
 browser=await webkit.launch();if(stop)throw Error('stopped');
 const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),traffic=[];
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(traffic.push(true),r.abort()));
 const page=await ctx.newPage();await page.goto(url);const result=await page.evaluate(bytes=>window.runSourceHostFixture(bytes),[...source]);
 console.log(JSON.stringify({scope:'source-level synthetic WebKit, not packaged acceptance',...result,network:traffic.length}));assert.deepEqual(traffic,[]);assert.equal(result.available,true);assert.equal(result.verified,true);assert.equal(result.detached,true);assert.ok(result.pngBytes>1000);assert.ok(result.phases.some(p=>p.phase==='host-fractional-reference-bytes-reused'),'exact same-host synthetic source should consume verified reference bytes before fractional proof');assert.ok(result.phases.some(p=>p.phase==='host-fractional-prepared-reference-pages-reused'),'exact tiny source same-host fractional must reopen its independently prepared reference pages and render fresh');
}finally{await close();process.removeListener('SIGINT',onSignal);process.removeListener('SIGTERM',onSignal);}
