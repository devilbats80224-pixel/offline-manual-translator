import {nativeVisibleReading} from './current-native-visible-reading.mjs';
import {assertTestWorkflowState} from './open-advanced.mjs';
import {localFullSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
// Actual ordinary + authenticated SOP receiver, exact pinned public source,
// no artificial model/worker responses. This proves one original source row
// in the actual current package, not whole-document semantic acceptance.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from '@playwright/test';

import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {readActualDisjointFit} from './native-fit-disjoint-source-fixture.mjs';
import {prepareNativeFitDisjointSource,readNativeFitDisjointOmission} from '../src/native-fit-disjoint-source.mjs';
import {exactPreviewPdfPixels,previewRasterChanges} from './public-technical-preview-geometry.mjs';
// Same independent covering-pixel geometry and bounded Poppler process as
// the existing RIT native proof lanes, but test the complete worker-candidate
// exterior as well as the final app output's exact protected scope/halo.
function raster(bytes,dpi,page=1){
 assert.ok([144,216].includes(dpi)&&[1,2].includes(page));
 const r=spawnSync('pdftoppm',['-f',String(page),'-l',String(page),'-r',String(dpi),'-singlefile','-'],{input:bytes,maxBuffer:16*1024*1024,timeout:20000});
 assert.ok(r.status===0&&Buffer.isBuffer(r.stdout)&&r.stdout.length);
 const m=r.stdout.subarray(0,100).toString('ascii').match(/^P6\s+(\d+)\s+(\d+)\s+255\n/u);assert.ok(m);
 const w=Number(m[1]),h=Number(m[2]),pix=r.stdout.subarray(m[0].length);assert.equal(pix.length,w*h*3);
 return {w,h,pix};
}
const validPixelBox=(q,w,h)=>q?.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3];
function haloOf([l,t,r,b],w,h){
 const out=[[l-1,t-1,r+1,t],[l-1,b,r+1,b+1],[l-1,t,l,b],[r,t,r+1,b]];
 assert.ok(out.every(q=>validPixelBox(q,w,h)));return out;
}
function changes(a,b,box,exterior=false){
 assert.deepEqual([a.w,a.h],[b.w,b.h]);assert.ok(validPixelBox(box,a.w,a.h));
 const [l,t,r,z]=box;let changed=0,removed=0,added=0,examined=0;
 for(let y=exterior?0:t;y<(exterior?a.h:z);y++)for(let x=exterior?0:l;x<(exterior?a.w:r);x++){
  if(exterior&&x>=l&&x<r&&y>=t&&y<z)continue;
  examined++;const k=(y*a.w+x)*3,old=Math.min(...a.pix.subarray(k,k+3)),next=Math.min(...b.pix.subarray(k,k+3));
  if(!a.pix.subarray(k,k+3).equals(b.pix.subarray(k,k+3)))changed++;
  if(old<150&&next>210)removed++;if(old>210&&next<150)added++;
 }
 assert.ok(examined>0);return {changed,removed,added,examined};
}

const mode=process.argv[3];assert.ok(['ordinary','sop'].includes(mode));
const input=await readActualDisjointFit(process.argv[2]),plan=await prepareNativeFitDisjointSource(input);assert.ok(plan);
const H=x=>createHash('sha256').update(x).digest('hex'),html=await readFile('dist/維修手冊_離線翻譯.html'),sha=H(html),manifest=await readFile('dist/SHA256SUMS','utf8');
assert.ok(manifest.split('\n').includes(sha+'  維修手冊_離線翻譯.html'));
const sop=mode==='sop'?localFullSopByteBridge(html,{verifiedHostPreview:true}):null;
const server=createServer((q,r)=>{if(q.method!=='GET')return r.writeHead(405).end();const b=q.url==='/'?html:q.url==='/sop-browser/'&&sop?Buffer.from('<!doctype html><html><body></body></html>'):q.url==='/offline-manual-translator/sop-full.html'?sop:null;return b?sendExactPackageBody(r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}),b):r.writeHead(404).end();});
server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
let browser,context,sourceTask,targetTask,cleanTask,candidateTask,urlTask,stage='launch',outward=0,report={mode,packageSHA:sha,sourceSHA:input.sourceSha,rowSourceSHA:plan.sourceSHA,rowTargetSHA:plan.targetSHA,wholeDocumentSemanticAcceptance:false};
try{
 sourceTask=input.open(input.source.slice());const sourceDoc=await sourceTask.promise,sourcePage=await sourceDoc.getPage(1),viewport=sourcePage.getViewport({scale:1});
 const sourceRaw=(await sourcePage.getTextContent()).items.filter(x=>x.str?.trim()),sourceItems=sourceRaw.filter(x=>x.str.trim()===input.original);assert.equal(sourceItems.length,1);
 browser=await chromium.launch();context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true});
 await context.route(/^https?:/u,r=>{const q=r.request(),url=new URL(q.url());if(q.method()==='GET'&&q.isNavigationRequest()&&url.origin===base&&['/','/sop-browser/','/offline-manual-translator/sop-full.html'].includes(url.pathname))return r.continue();outward++;return r.abort();});
 await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 // Passive private-channel observation only. Never replace a worker
 // response, renderer or model output. Retain only the one requested
 // native-fit response in this test process, not in logs or artifacts.
 await context.addInitScript(edition=>{
  const Native=globalThis.MessageChannel,saveCaptures=[],urlCaptures=[];let beforeSaveWorkerCount=0;
  Object.defineProperty(globalThis,'__fitCapture',{value:()=>({beforeSaveWorkerCount,saveCaptures:saveCaptures.slice(),urlCaptures:urlCaptures.slice()})});
  Object.defineProperty(globalThis,'__fitCaptureSave',{value:false,writable:true});
  globalThis.MessageChannel=class extends Native{
   constructor(){super();this.port1.addEventListener('message',e=>{
    const d=e.data;if(d?.kind!=='scoped-reviewed'||!(d.bytes instanceof Uint8Array)||d.bytes.length<14||!Number.isSafeInteger(d.bytes.length))return;
    if(d.urlProof?.edition===edition&&globalThis.__fitCaptureSave){urlCaptures.push({bytes:d.bytes.slice(),finalSha:d.finalSha,sourceSha:d.sourceSha,scopes:d.scopes,proof:d.urlProof,pageNumber:d.pageNumber});return;}
    if(d.sourceSha!==edition||!d.nativeFitProof)return;
    if(!globalThis.__fitCaptureSave){beforeSaveWorkerCount++;return;}
    saveCaptures.push({bytes:d.bytes.slice(),finalSha:d.finalSha,sourceSha:d.sourceSha,scopes:d.scopes,proof:d.nativeFitProof});
   });}
  };
 },input.sourceSha);
 const p=await context.newPage();let view=p;
 const disable=async v=>{for(const id of ['public-auto','public-sentence-enable','page-step'])await assertTestWorkflowState(v,id,id!=='page-step');};
 if(mode==='ordinary'){
  stage='ordinary-upload';await p.goto(base+'/',{waitUntil:'load',timeout:120000});await disable(p);
  await p.locator('#file').setInputFiles({name:'foamtec-35.pdf',mimeType:'application/pdf',buffer:Buffer.from(input.source)});
 }else{
  stage='authenticated-sop-transfer';await p.goto(base+'/sop-browser/',{waitUntil:'load',timeout:120000});
  await p.evaluate(bytes=>{window.qaTerminal=null;const f=document.createElement('iframe');f.src='/offline-manual-translator/sop-full.html';let sent=false;
   addEventListener('message',e=>{if(sent||e.source!==f.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1'||!(/^[a-f0-9]{32}$/.test(e.data.nonce)))return;sent=true;
    const c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:e.data.nonce,page:1,file:new File([new Uint8Array(bytes)],'foamtec-35.pdf',{type:'application/pdf'})},location.origin,[c.port2]);});document.body.append(f);},Array.from(input.source));
  await p.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:120000});assert.equal(await p.evaluate(()=>window.qaTerminal),'sop:full-accepted:v1');view=p.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(view);await disable(view);await view.locator('#go').click({timeout:15000});
 }
 stage='actual-translation-ready';
 await view.waitForFunction(n=>document.getElementById('status')?.dataset.bad==='true'||document.getElementById('save')?.disabled===false&&document.querySelectorAll('#results > section').length===n,sourceDoc.numPages,{timeout:240000});
 assert.equal(await view.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);
 const card=view.locator('#results > section').first(),src=(await card.locator('pre[data-side=source]').textContent()).split('\n'),target=(await card.locator('pre[data-side=translation]').textContent()).split('\n');
 assert.equal(src.filter(x=>x===input.original).length,1);assert.equal(target[src.indexOf(input.original)],input.target);
 stage='actual-independent-save';await view.evaluate(()=>{window.__fitCaptureSave=true;});const [download]=await Promise.all([p.waitForEvent('download',{timeout:120000}),view.locator('#save').click({timeout:15000})]);
 let output;try{output=await readFile(await download.path());}finally{await download.delete();}
 const {saveCaptures,urlCaptures,beforeSaveWorkerCount}=await view.evaluate(()=>{window.__fitCaptureSave=false;const capture=window.__fitCapture(),pack=r=>({...r,bytes:Array.from(r.bytes)});return {beforeSaveWorkerCount:capture.beforeSaveWorkerCount,saveCaptures:capture.saveCaptures.map(pack),urlCaptures:capture.urlCaptures.map(pack)};});
 report.observedWorkerCount=saveCaptures.length+beforeSaveWorkerCount;report.saveWorkerCount=saveCaptures.length;report.beforeSaveWorkerCount=beforeSaveWorkerCount;report.saveUrlWorkerCount=urlCaptures.length;
 // Read only the existing user-facing diagnostic (no retranslate or renderer).
 // The typed observation must never soften the actual native receipt gate.
 // Before-Save observations count only; never eligible as Save evidence.
 let layout=null;
 {
  try{
   if(!await view.locator('#layout-report').isVisible()){
    const more=view.locator('#result-more');if(await more.getAttribute('open')===null)await more.locator('summary').click({timeout:15000});
   }
   const [diagnosticDown]=await Promise.all([p.waitForEvent('download',{timeout:30000}),view.locator('#layout-report').click({timeout:15000})]);
   let diagnosticRaw;try{diagnosticRaw=JSON.parse(await readFile(await diagnosticDown.path(),'utf8'));}finally{await diagnosticDown.delete();}
   layout=Array.isArray(diagnosticRaw)?diagnosticRaw:diagnosticRaw.layout;
   const boundedStage=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,80}$/u.test(x)?x:'unknown';
   report.saveFitLayout=Array.isArray(layout)?layout.filter(r=>r.kind==='native-disjoint-fit-boundary'&&r.page===1).map(r=>({stage:boundedStage(r.stage),workerStage:boundedStage(r.workerStage),hostStage:boundedStage(r.hostStage),placed:Number.isInteger(r.placed)?r.placed:null,urlCompatible:typeof r.urlCompatible==='boolean'?r.urlCompatible:null,urlPage:Number.isInteger(r.urlPage)?r.urlPage:null,sourceExact:typeof r.sourceExact==='boolean'?r.sourceExact:null,typed:Number.isInteger(r.typed)?r.typed:null,otherCandidates:Number.isInteger(r.otherCandidates)?r.otherCandidates:null,fallback:typeof r.fallback==='boolean'?r.fallback:null})).slice(0,8):null;
   report.saveFitAdmission=Array.isArray(layout)?layout.filter(r=>r.kind==='native-disjoint-fit-admission'&&r.page===1).map(r=>({stage:boundedStage(r.stage),relations:Number.isInteger(r.relations)?r.relations:null,eligibleRows:Number.isInteger(r.eligibleRows)?r.eligibleRows:null,overWidth:Number.isInteger(r.overWidth)?r.overWidth:null,coarseBlocked:Number.isInteger(r.coarseBlocked)?r.coarseBlocked:null,documentCandidates:Number.isInteger(r.documentCandidates)?r.documentCandidates:null,atomicCompeting:typeof r.atomicCompeting==='boolean'?r.atomicCompeting:null,priorCompeting:typeof r.priorCompeting==='boolean'?r.priorCompeting:null})).slice(0,8):null;
   report.saveUrlLayout=Array.isArray(layout)?layout.filter(r=>r.kind==='native-url-boundary'&&r.page===2).map(r=>({stage:boundedStage(r.stage),workerStage:boundedStage(r.workerStage),placed:Number.isInteger(r.placed)?r.placed:null,fitChain:boundedStage(r.fitChain),fallback:typeof r.fallback==='boolean'?r.fallback:null})).slice(0,8):null;
   report.saveFitPlacedRows=Array.isArray(layout)?layout.filter(r=>r.kind==='native-searchable-disjoint-fit'&&r.page===1&&r.source===input.original&&r.translation===input.target).length:null;
  }catch{report.saveFitLayout='diagnostic-unavailable';}
 }
 stage='actual-save-worker-count';assert.equal(saveCaptures.length,1,'one actual native fit Save worker response');
 const candidate=new Uint8Array(saveCaptures[0].bytes);stage='actual-save-worker-candidate-sha';assert.equal(H(candidate),saveCaptures[0].finalSha);
 stage='actual-save-worker-edition-sha';assert.equal(saveCaptures[0].sourceSha,input.sourceSha);
 stage='actual-save-worker-source-sha';assert.equal(saveCaptures[0].proof.sourceSHA,plan.sourceSHA);
 stage='actual-save-worker-target-sha';assert.equal(saveCaptures[0].proof.targetSHA,plan.targetSHA);
 report.workerCandidateSHA=H(candidate);report.urlChainsFitDigest=urlCaptures.length===1&&urlCaptures[0].sourceSha===saveCaptures[0].finalSha;
 stage='actual-reopen-output-sha';report.outputSHA=H(output);assert.notEqual(report.outputSHA,input.sourceSha);
 stage='actual-reopen-page-count';targetTask=input.open(new Uint8Array(output));const saved=await targetTask.promise;report.reopenPageCount={source:sourceDoc.numPages,saved:saved.numPages};assert.equal(saved.numPages,sourceDoc.numPages);
 for(let i=1;i<=saved.numPages;i++){const a=await sourceDoc.getPage(i),b=await saved.getPage(i);stage='actual-reopen-page-geometry';report.reopenGeometryPage=i;report.reopenGeometry={sourceBox:a.view,savedBox:b.view,sourceRotation:a.rotate,savedRotation:b.rotate};assert.deepEqual(b.view,a.view);stage='actual-reopen-page-rotation';assert.equal(b.rotate,a.rotate);}
 stage='actual-reopen-saved-native-read';const items=(await(await saved.getPage(1)).getTextContent()).items.filter(x=>x.str?.trim()),exact=items.filter(x=>x.str===input.target&&Math.abs(x.transform[4]-plan.placement.x)<=.08&&Math.abs(x.transform[5]-plan.placement.y)<=.08);
 const observeNative=rows=>({items:rows.length,sourceSHA:plan.sourceSHA,targetSHA:plan.targetSHA,exactSource:rows.filter(x=>x.str.trim()===input.original).length,exactTarget:rows.filter(x=>x.str===input.target).length,targetAnchors:rows.filter(x=>x.str===input.target).slice(0,8).map(x=>({dx:Number.isFinite(x.transform?.[4])?Math.round((x.transform[4]-plan.placement.x)*1000)/1000:null,dy:Number.isFinite(x.transform?.[5])?Math.round((x.transform[5]-plan.placement.y)*1000)/1000:null,height:Number.isFinite(x.height)?Math.round(x.height*1000)/1000:null}))});
 report.savedNative=observeNative(items);
 // Independently inspect the actual worker candidate before requiring final
 // readback, so a rejected host candidate and a bad worker can be separated.
 stage='actual-reopen-isolated-native-read';candidateTask=input.open(candidate.slice());const candidateDoc=await candidateTask.promise;
 report.candidateNative=observeNative((await(await candidateDoc.getPage(1)).getTextContent()).items.filter(x=>x.str?.trim()));
 stage='actual-reopen-target-anchor-count';assert.equal(nativeVisibleReading(items,input.target,(await saved.getPage(1)).view),1);stage='actual-reopen-target-visible';stage='actual-reopen-source-removal';assert.equal(items.filter(x=>x.str.trim()===input.original).length,0);
 stage='actual-reopen-omission-sha';const omitted=readNativeFitDisjointOmission(plan,input.source);assert.ok(omitted);
 stage='actual-reopen-omission-page-count';cleanTask=input.open(omitted);const cleanDoc=await cleanTask.promise;
 assert.equal(cleanDoc.numPages,sourceDoc.numPages);assert.equal(candidateDoc.numPages,sourceDoc.numPages);
 const tuple=i=>[i.str,i.dir,i.transform,i.width,i.height];
 const native=async doc=>(await(await doc.getPage(1)).getTextContent()).items.filter(i=>i.str?.trim()).map(tuple);
 const cleanItems=await native(cleanDoc);
 for(const [which,actual] of [['isolated',await native(candidateDoc)],['saved',items.map(tuple)]]){
  const extra=[];let cursor=0;
  for(const it of actual){if(cursor<cleanItems.length&&JSON.stringify(it)===JSON.stringify(cleanItems[cursor]))cursor++;else extra.push(it);}
  report[which+'NativeTranscript']={expectedRetained:cleanItems.length,matchedRetained:cursor,extraItems:extra.length,firstMissingOrdinal:cursor===cleanItems.length?null:cursor+1};
  stage='actual-reopen-'+which+'-retained-transcript';assert.equal(cursor,cleanItems.length,'all original nonselected native items preserved');stage='actual-reopen-'+which+'-carrier-count';assert.ok(extra.length);
  const carriers=extra.map(([str,dir,transform,width,height])=>({str,dir,transform,width,height})),flat=s=>String(s).normalize('NFC').replace(/\s/gu,'');stage='actual-reopen-'+which+'-carrier-text';assert.equal(flat(carriers.map(i=>i.str).join('')),flat(input.target));stage='actual-reopen-'+which+'-carrier-visible';assert.equal(nativeVisibleReading(carriers,input.target,(await sourceDoc.getPage(1)).view),1);
 }
 report.independentReopen=true;report.nonselectedNativeTranscript=true;
 stage='actual-save-layout-receipt';
 assert.ok(Array.isArray(layout));
 const diag=layout.filter(r=>r.kind==='native-disjoint-fit-boundary'&&r.page===1),row=layout.filter(r=>r.kind==='native-searchable-disjoint-fit'&&r.page===1&&r.source===input.original&&r.translation===input.target);
 assert.equal(diag.length,1);assert.equal(diag[0].stage,'disjoint-fit-host-proved');assert.equal(diag[0].hostStage,'fit-host-proved');assert.equal(diag[0].placed,1);assert.equal(diag[0].fallback,false);
 const urlDiag=layout.filter(r=>r.kind==='native-url-boundary'&&r.page===2);
 stage='actual-save-disjoint-url-chain';assert.equal(diag[0].urlCompatible,true);assert.equal(diag[0].urlPage,2);
 assert.equal(urlCaptures.length,1);const url=urlCaptures[0],urlCandidate=Uint8Array.from(url.bytes),urlRows=publicTrailingUrlRows(input.sourceSha);
 assert.equal(url.sourceSha,saveCaptures[0].finalSha);assert.equal(H(urlCandidate),url.finalSha);assert.equal(url.pageNumber,2);
 assert.equal(url.proof.edition,input.sourceSha);assert.equal(url.proof.transactionCount,1);assert.equal(url.proof.rows.length,urlRows.length);
 assert.ok(url.proof.rows.every((r,i)=>r.rowIndex===urlRows[i].rowIndex&&r.sourceSHA===urlRows[i].sourceSHA&&r.targetSHA===urlRows[i].targetSHA));
 assert.equal(urlDiag.length,1);assert.equal(urlDiag[0].fitChain,'protected-exact');assert.equal(urlDiag[0].placed,urlRows.length);
 urlTask=input.open(urlCandidate.slice());const urlDoc=await urlTask.promise;
 assert.deepEqual(await native(urlDoc),await native(candidateDoc));
 const p2=await sourceDoc.getPage(2),rows2=async d=>(await(await d.getPage(2)).getTextContent()).items.filter(i=>i.str?.trim()).map(tuple);
 assert.deepEqual(await rows2(saved),await rows2(urlDoc));
 report.saveUrlCandidateSHA=url.finalSha;
 assert.equal(row.length,1);const scope=row[0].scope;assert.ok(Array.isArray(scope)&&scope.length===4&&scope.every(Number.isFinite));
 assert.deepEqual(scope.slice(0,2),plan.placementScope.slice(0,2));assert.equal(scope[3],plan.placementScope[3]);assert.ok(scope[2]>plan.placementScope[2]&&scope[2]<=plan.measuredFenceScope[2]);
 // Independently protect untouched right guard strip, away from source text
 // and all neighboring native rows/raster owners proven by source fence.
 const guard=[scope[2]+.5,scope[1],plan.measuredFenceScope[2]-.5,scope[3]];assert.ok(guard[2]>guard[0]);
 assert.deepEqual(saveCaptures[0].scopes,[scope]);
 report.independentSavedScales=[];
 for(const dpi of [144,216]){
  const original=raster(input.source,dpi),isolated=raster(candidate,dpi),savedRaster=raster(output,dpi),vp=sourcePage.getViewport({scale:dpi/72});
  const chained=raster(urlCandidate,dpi);assert.deepEqual([chained.w,chained.h],[isolated.w,isolated.h]);assert.ok(chained.pix.equals(isolated.pix),'later URL must preserve every pixel of prior fit page');
  const urlPixels=raster(urlCandidate,dpi,2),urlSaved=raster(output,dpi,2),v2=p2.getViewport({scale:dpi/72});
  for(const r of url.proof.rows){
   const q=exactPreviewPdfPixels(r.protectedScope??r.scope,v2,urlPixels.w,urlPixels.h);assert.ok(q);assert.equal(changes(urlPixels,urlSaved,q).changed,0);
   for(const h of haloOf(q,urlPixels.w,urlPixels.h))assert.equal(changes(urlPixels,urlSaved,h).changed,0);
  }

  const mask=exactPreviewPdfPixels(scope,vp,original.w,original.h),right=exactPreviewPdfPixels(guard,vp,original.w,original.h);assert.ok(mask&&right);
  const originalCandidate=changes(original,isolated,mask),originalSaved=changes(original,savedRaster,mask);
  assert.ok(originalCandidate.changed>0&&originalCandidate.removed>0&&originalCandidate.added>0);
  assert.ok(originalSaved.changed>0&&originalSaved.removed>0&&originalSaved.added>0);
  // Entire page exterior of the real application worker candidate, not
  // a source-only generated stand-in. Whole final app output may contain
  // unrelated translations; selected owner plus exact exterior halo may not.
  const exterior=changes(original,isolated,mask,true);assert.equal(exterior.changed,0);
  const protectedHalos=haloOf(mask,original.w,original.h);for(const h of protectedHalos){
   assert.equal(changes(original,savedRaster,h).changed,0);
   assert.equal(changes(isolated,savedRaster,h).changed,0);
  }
  assert.equal(changes(isolated,savedRaster,mask).changed,0);
  assert.equal(changes(original,savedRaster,right).changed,0);
  report.independentSavedScales.push({dpi,originalCandidate,originalSaved,exteriorPixels:exterior.examined,exteriorChanged:0,protectedHaloPixels:protectedHalos.reduce((n,q)=>n+(q[2]-q[0])*(q[3]-q[1]),0),protectedHaloChanged:0,actualCandidateOwnerUnchanged:true,fullFitPageUnchangedAfterUrl:true,urlProtectedFinalExact:true});
 }
 stage='actual-preview';
 if(!await view.locator('#pdf-compare').isVisible())await view.locator('#pdf-compare-open').click({timeout:15000});
 await view.locator('#pdf-compare-page').selectOption('1');await view.waitForFunction(()=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page==='1'&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true';},null,{timeout:120000});
 const dims=await view.evaluate(()=>{const c=document.getElementById('pdf-compare-before');return {width:c.width,height:c.height};}),previewView=[1.5,1].map(scale=>sourcePage.getViewport({scale})).find(v=>Math.ceil(v.width)===dims.width&&Math.ceil(v.height)===dims.height);assert.ok(previewView);const boxes=[scope,guard].map(q=>exactPreviewPdfPixels(q,previewView,dims.width,dims.height));assert.ok(boxes.every(Boolean));const halos=haloOf(boxes[0],dims.width,dims.height);
 const preview=await view.evaluate(previewRasterChanges,{boxes:[...boxes,...halos],...dims,page:1,compactStart:boxes.length+halos.length});assert.equal(preview.length,boxes.length+halos.length);assert.ok(preview[0].changed>0&&preview[0].removed>0&&preview[0].added>0);assert.ok(preview.slice(1).every(x=>x.exactChanged===0));
 report.previewTarget=preview[0];report.protectedRightGuard=true;report.hostScope=scope;assert.equal(outward,0);report.outward=outward;report.actualPackagedProof=true;
 console.log(JSON.stringify(report));
}catch(e){console.error(JSON.stringify({...report,stage,physicalProof:false,failure:e.name,outward}));process.exitCode=1;}
finally{await urlTask?.destroy();await targetTask?.destroy();await cleanTask?.destroy();await candidateTask?.destroy();await sourceTask?.destroy();await context?.close();await browser?.close();server.closeAllConnections();server.close();}
