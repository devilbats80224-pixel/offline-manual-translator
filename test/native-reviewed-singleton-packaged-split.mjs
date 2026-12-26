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
const H=x=>createHash('sha256').update(x).digest('hex');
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
 globalThis.__reviewedSingletonSplitProbe=async ({sourceBytes,sourceSha,wire,version,metrics})=>{
  let stage='font',workerInvoked=false,hostInvoked=false;
  const result={workerInvoked:false,hostInvoked:false,hostVerified:false,physicalAcceptance:'held'};
  const source=new Uint8Array(sourceBytes),createCanvas=(w=8,h=8)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  try{
   const c=createCanvas(),ctx=c.getContext('2d');ctx.font='32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
   const exact=metrics.every(([ch,width])=>Number.isFinite(width)&&Math.abs(ctx.measureText(ch).width-32*width)<.03);c.width=c.height=1;
   result.signedMetricParity=exact;if(!exact)return {...result,stage};
   globalThis.pdfjsWorker={WorkerMessageHandler};
   const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,...extra,data});
   stage='host-source';const input=await prepareReviewedSingletonWorkerSource({source,sourceSha,scopedPage:wire,open,OPS:pdfjs.OPS});
   if(!input||JSON.stringify(prepareReviewedSingletonCarrierWire(input,source,wire.nativeSingleton.revision))!==JSON.stringify(wire))return {...result,stage};
   const stale=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision),dispatch=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1);if(!stale||!dispatch||beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1)!==null)return {...result,stage};
   stage='embedded-worker';const native=embeddedNativePdfWorker(version);if(!native)return {...result,stage};
   workerInvoked=true;result.workerInvoked=true;
   const receipt=await native({source,sourceSha,scopedPage:dispatch.wire,directPreview:false,onStage:s=>{stage=s;}});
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
 const parent=Buffer.from('<!doctype html><meta charset="utf-8"><script>window.ready=false;addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.origin===location.origin&&e.source===f?.contentWindow&&e.data?.type==="sop:full-ready:v1"&&/^[0-9a-f]{32}$/.test(e.data.nonce))window.ready=true;});</script><iframe src="/offline-manual-translator/sop-full.html"></iframe>');
 const server=createServer((q,r)=>{const b=q.method!=='GET'?null:q.url==='/'?(mode==='ordinary'?html:parent):q.url==='/offline-manual-translator/sop-full.html'&&mode==='sop'?bytes:null;return b?r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(b):r.writeHead(404).end();});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;let browser,context,outward=0;
 try{
  browser=await chromium.launch();context=await browser.newContext({serviceWorkers:'block'});
  await context.addInitScript({content:compiled});
  await context.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&q.isNavigationRequest()&&u.origin===base&&['/','/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
  await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
  const page=await context.newPage();await page.goto(base+'/',{waitUntil:'load',timeout:120000});
  let frame=page;
  if(mode==='sop'){await page.waitForFunction(()=>window.ready===true,null,{timeout:120000});frame=page.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(frame);}
  await frame.waitForFunction(v=>document.querySelector('script[data-native-pdf-worker]')?.dataset.nativePdfWorker===v&&typeof globalThis.__reviewedSingletonSplitProbe==='function',workerVersion,{timeout:120000});
  return {packageSHA,workerVersion,async run({source,sourceSha,wire}){
   const result=await frame.evaluate(async({sourceBytes,sourceSha,wire,version,metrics})=>globalThis.__reviewedSingletonSplitProbe({sourceBytes,sourceSha,wire,version,metrics}),{sourceBytes:Array.from(source),sourceSha,wire,version:workerVersion,metrics:glyphMetrics});
   assert.equal(outward,0);return {...result,...(result.bytes?{bytes:new Uint8Array(result.bytes)}:{})};
  },async close(){try{assert.equal(outward,0);}finally{await context.close();await browser.close();await new Promise(r=>server.close(r));}}};
 }catch(e){await context?.close();await browser?.close();await new Promise(r=>server.close(r));throw e;}
}
