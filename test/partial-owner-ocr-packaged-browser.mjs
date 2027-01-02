import {assertTestWorkflowState} from './open-advanced.mjs';
import {localFullSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
// Actual offline embedded OCR and changed-path gate; no OCR response injection.
// The generated source is wholly synthetic. A real first-pass miss followed by
// a real owner crop recovery is mandatory; an unsuitable fixture fails closed.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';

import {imageTextCandidates,planImageCrops,prepareMaskedOwnerGap,maskedOwnerGapFrame,acceptMaskedOwnerGapRows,projectOcrRows,distinctPartialOwnerRows,planHeldImageLabelConfirmation,takeConfirmedImageLabel} from '../src/ocr-coverage.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {independentPublisherRaster} from './publisher-poppler-raster.mjs';
import {exactPreviewPdfPixels,previewRasterChanges} from './public-technical-preview-geometry.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {exactVerifiedEquipmentLabel,compactVerifiedEquipmentLabel} from '../src/verified-equipment-lexical-labels.mjs';

const mode=process.argv[2],fixture=process.argv[3];assert.ok(['ordinary','sop'].includes(mode));assert.ok(['numeric','partial','gap'].includes(fixture),'explicit mandatory fixture lane');
const H=x=>createHash('sha256').update(x).digest('hex'),html=await readFile('dist/維修手冊_離線翻譯.html'),packageSHA=H(html);
assert.ok((await readFile('dist/SHA256SUMS','utf8')).split('\n').includes(packageSHA+'  維修手冊_離線翻譯.html'));
const sop=localFullSopByteBridge(html,{verifiedHostPreview:true});
const server=createServer((q,r)=>{
 if(q.method!=='GET')return r.writeHead(405).end();
 const bytes=q.url==='/'?html:q.url==='/sop-browser/'?Buffer.from('<!doctype html><html><body></body></html>'):q.url==='/offline-manual-translator/sop-full.html'?sop:null;
 return bytes?sendExactPackageBody(r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}),bytes):r.writeHead(404).end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
const numericSpecs=[
 {x:70,y:630,w:160,h:110,A:'DEGAS HEATER',B:'FOCUS',bsize:17},
 {x:320,y:630,w:136,h:100,A:'CHAMBER',B:'WAFER',bsize:22},
 {x:610,y:630,w:100,h:80,A:null,B:null,bsize:0}
];
// Separate candidate, not a replacement for the original numeric PDF.
// The last actual full-page first pass recognized neither A; stagger
// owners vertically and materially enlarge A while keeping B small but
// bold enough that a 3x independently witnessed owner crop can read it.
// These are hypotheses until real embedded recognition proves the gate.
const partialSpecs=[
 {x:70,y:650,w:210,h:140,A:'CHAMBER',B:'FOCUS',asize:102,ay:155,bsize:15,boldB:true},
 {x:360,y:440,w:190,h:130,A:'DEGAS HEATER',B:'WAFER',asize:85,ay:135,bsize:20,boldB:true},
 {x:625,y:250,w:100,h:80,A:null,B:null,bsize:0}
];
// Separate invented gap fixture: two legible initial labels surround a
// much smaller word. The actual embedded recognizer, not a seeded reply,
// must prove the first-pass miss and independent masked owner recovery.
const gapSpecs=[
 {x:70,y:550,w:260,h:180,A:'CHAMBER',C:'WAFER',B:'FOCUS',asize:80,ay:110,bsize:14,boldB:true},
 {x:420,y:480,w:100,h:80,A:null,B:null,bsize:0},
 {x:625,y:250,w:100,h:80,A:null,B:null,bsize:0}
];
const specs=fixture==='numeric'?numericSpecs:fixture==='gap'?gapSpecs:partialSpecs;
// The existing reading UI explicitly retains the source term in full-width
// parentheses. These two invented labels have deterministic current terms,
// not model guesses; visual placement is proved separately below.
const reviewedReading=Object.freeze({
 FOCUS:Object.freeze({target:'對焦（FOCUS）',sha:'29060b0010f90087f8a4d541dc0045fe723d061e16ceef313e2807baa817760e'}),
 WAFER:Object.freeze({target:'晶圓（WAFER）',sha:'3689501305eec4e762043d615225ec7fa0774a87e0fa1cd4cffd4dcf4cb1ffe7'})
});


const count=(lines,text)=>lines.filter(x=>x.trim().toUpperCase()===text).length;
const open=bytes=>getDocument({data:Uint8Array.from(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
let browser,context,sourceTask,targetTask,view,stage='launch',outward=0;
const receipt={mode,fixture,packageSHA,acceptance:false};
// Observe only fixed typed counters if an actual gate fails. A closed frame
// or diagnostic timeout cannot mask the original assertion or extend its wait.
async function failureState(view,edition){
 if(!view)return {observation:'unavailable'};
 let timer;
 try{
  const pending=view.evaluate(edition=>{
   const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000?n:null;
   const disabled=id=>{const e=document.getElementById(id);return typeof e?.disabled==='boolean'?e.disabled:null;};
   const parsed=key=>{try{return JSON.parse(document.getElementById('count')?.dataset[key]??'null');}catch{return null;}};
   const q=parsed('liveReaderCoverage'),own=q?.edition===edition&&/^[a-f0-9]{64}$/u.test(edition??'');
   const lifecycle=window.fixtureOcrLifecycle??{};
   return {observation:'observed',bad:document.getElementById('status')?.dataset.bad==='true',
    nativePages:count(document.querySelectorAll('#results > section').length),
    imagePages:count(document.querySelectorAll('#ocr-results > section').length),
    readyTabs:count(document.querySelectorAll('.doc-tab[data-stage=ready]').length),
    saveDisabled:disabled('save'),goDisabled:disabled('go'),stopDisabled:disabled('stop'),
    realOcrCalls:count(window.fixtureRealOcr?.length),workerCreateStarted:count(lifecycle.created),
    workerCreateReady:count(lifecycle.ready),recognizeStarted:count(lifecycle.started),recognizeReturned:count(lifecycle.completed),
    ledger:own?{editionMatches:true,total:count(q.total),processed:count(q.processed),graphicPending:count(q.graphicPending),
     processState:['processing','processed-incomplete','processed-reading-screen-clear'].includes(q.processState)?q.processState:null,
     semanticAccepted:q.semanticAccepted===true,visualAccepted:q.visualAccepted===true}:null,
    initialLedgerObserved:!!(Array.isArray(window.fixtureLiveReader)&&window.fixtureLiveReader.some(x=>x.edition===edition&&x.total===0&&x.processed===0&&x.graphicPending>0))};
  },edition);
  return await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(()=>resolve({observation:'timeout'}),500);})]);
 }catch{return {observation:'unavailable'};}finally{clearTimeout(timer);}
}
try{
 stage='source-canonical-terms';
 const actualProfile=detectDocumentProfile([{units:[]}]);assert.equal(actualProfile,'fab');
 const actualTerms=parseGlossary(defaultTerms(actualProfile));
 for(const [source,expected] of Object.entries(reviewedReading)){
  assert.equal(H(expected.target),expected.sha);
  assert.equal(readApprovedDomainRelation(source,[]),null,'no foreign procedure role');
  const lexical=exactVerifiedEquipmentLabel(source,actualTerms,[]);
  assert.equal(lexical,source==='WAFER'?expected.target:null);
  const draft=await renderText(source,actualTerms,()=>{throw Error('fixture target must not call a model');},{nativePageLines:[]});
  assert.equal(draft.text,expected.target);assert.equal(draft.review,false);assert.ok(!draft.untranslated);
 }
 stage='launch';
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--disable-background-networking','--disable-component-update']});
 context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true});
 // Observe the actual initial source inventory even if the first native row
 // is processed before Playwright can inspect it. Keep bounded metadata only.
 await context.addInitScript(()=>{
  window.fixtureLiveReader=[];
  const record=value=>{try{const q=JSON.parse(value);if(q&&window.fixtureLiveReader.length<128)window.fixtureLiveReader.push({edition:q.edition,total:q.total,processed:q.processed,graphicPending:q.graphicPending,processState:q.processState});}catch{}};
  new MutationObserver(events=>{for(const e of events)record(e.oldValue);record(document.querySelector('#count')?.dataset.liveReaderCoverage);}).observe(document,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-live-reader-coverage']});
 });

 await context.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());return q.method()==='GET'&&q.isNavigationRequest()&&u.origin===base&&['/','/sop-browser/','/offline-manual-translator/sop-full.html'].includes(u.pathname)?r.continue():(outward++,r.abort());});
 await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 const page=await context.newPage();view=page;await page.goto(base+'/sop-browser/');
 const bitmaps=await page.evaluate(specs=>specs.map(s=>{
  const c=document.createElement('canvas');c.width=720;c.height=Math.floor(720*s.h/s.w);const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';g.font='64px sans-serif';const glyphs=[];
  const text=(value,x,y,size,bold=false)=>{g.font=(bold?'bold ':'')+size+'px sans-serif';const m=g.measureText(value);g.fillText(value,x,y);glyphs.push({text:value,box:[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]});};
  if(s.A){text(s.A,36,s.ay??105,s.asize??64);if(s.C){text(s.C,460,c.height-82,66,true);text(s.B,310,c.height/2,s.bsize,true);}else text(s.B,430,c.height-68,s.bsize,s.boldB===true);}
  g.fillStyle='#0055aa';g.fillRect(35,c.height-38,24,20); // immutable protected artwork
  return {w:c.width,h:c.height,glyphs,b64:c.toDataURL('image/png').split(',')[1]};
 }),specs);
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),p=doc.addPage([1000,1000]);
 p.drawText('123456789',{x:70,y:900,size:16,font});
 for(const [i,s] of specs.entries())p.drawImage(await doc.embedPng(Buffer.from(bitmaps[i].b64,'base64')),{x:s.x,y:s.y,width:s.w,height:s.h});
 const input=Buffer.from(await doc.save());receipt.sourceSHA=H(input);
 sourceTask=open(input);const sourcePdf=await sourceTask.promise,src=await sourcePdf.getPage(1),v=src.getViewport({scale:2.2}),previewView=src.getViewport({scale:1.2});
 assert.equal(sourcePdf.numPages,1);
 const sourceOps=await src.getOperatorList(),sourcePaintReceipts=[],sourceUprightNamed=[];
 const sourceRaster=rasterBounds(sourceOps,OPS,{onRasterPaint:q=>sourcePaintReceipts.push(q),onUprightNamed:q=>sourceUprightNamed.push(q)});assert.deepEqual(sourceRaster,specs.map(s=>[s.x,s.y,s.x+s.w,s.y+s.h]));
 const vp=([l,b,r,t])=>{const a=v.convertToViewportPoint(l,b),z=v.convertToViewportPoint(r,t);return {x:Math.min(a[0],z[0]),y:Math.min(a[1],z[1]),w:Math.abs(a[0]-z[0]),h:Math.abs(a[1]-z[1])};};
 const native=(await src.getTextContent()).items.filter(x=>x.str?.trim());assert.deepEqual(native.map(x=>x.str),['123456789']);
 const sourceBoxes=specs.flatMap((s,i)=>bitmaps[i].glyphs.map(g=>{const [l,t,r,b]=g.box;return {i,text:g.text,box:[s.x+l/bitmaps[i].w*s.w-2,s.y+(1-b/bitmaps[i].h)*s.h-2,s.x+r/bitmaps[i].w*s.w+2,s.y+(1-t/bitmaps[i].h)*s.h+2]};}));
 const regions=sourceRaster.map(vp),textRegions=native.map(x=>vp([x.transform[4],x.transform[5],x.transform[4]+x.width,x.transform[5]+x.height]));
 // Observe returned recognizer rows without altering them, capture source
 // raster dimensions and hash for independent trace (synthetic data only).
 const install=async view=>{
  await view.waitForFunction(()=>typeof globalThis.Tesseract?.createWorker==='function',null,{timeout:90000});
  await view.evaluate(()=>{
   const t=globalThis.Tesseract,create=t.createWorker,receipts=[];window.fixtureRealOcr=receipts;
   const lifecycle={created:0,ready:0,started:0,completed:0};window.fixtureOcrLifecycle=lifecycle;
   let original=null;
   const sha=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
   window.fixtureCropHash=async q=>{
    if(!original)return null;
    const c=document.createElement('canvas');c.width=Math.ceil(q.w*q.zoom);c.height=Math.ceil(q.h*q.zoom);
    try{const g=c.getContext('2d');g.drawImage(original,q.x,q.y,q.w,q.h,0,0,q.w*q.zoom,q.h*q.zoom);return await sha(g.getImageData(0,0,c.width,c.height).data);}
    finally{c.width=c.height=0;}
   };
   window.fixtureReleaseOriginal=()=>{if(original){original.width=original.height=0;original=null;}};
   t.createWorker=async function(...args){
    lifecycle.created++;const worker=await create.apply(this,args),recognize=worker.recognize;lifecycle.ready++;
    worker.recognize=async function(canvas,...other){
     lifecycle.started++;const dim=[canvas.width,canvas.height],image=canvas.getContext('2d').getImageData(0,0,...dim);
     if(!original){original=document.createElement('canvas');[original.width,original.height]=dim;original.getContext('2d').putImageData(image,0,0);}
     const hash=await sha(image.data);
     const result=await recognize.call(this,canvas,...other);lifecycle.completed++;
     const rows=(result.data.blocks??[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
     receipts.push({dim,hash,rows:rows.map(q=>({text:q.text,confidence:q.confidence,bbox:q.bbox,words:q.words?.map(w=>({text:w.text,confidence:w.confidence,bbox:w.bbox}))}))});
     return result;
    };
    return worker;
   };
  });
 };
 const disable=async view=>{for(const id of ['public-auto','public-sentence-enable','page-step'])await assertTestWorkflowState(view,id,id!=='page-step');};
 stage='open-actual-package';
 if(mode==='ordinary'){
  await page.goto(base+'/',{waitUntil:'load',timeout:120000});await install(page);await disable(page);await page.locator('#file').setInputFiles({name:'synthetic-partially-read-owner.pdf',mimeType:'application/pdf',buffer:input});
 }else{
  await page.evaluate(bytes=>{
   window.fixtureTerminal=null;let sent=false;const frame=document.createElement('iframe');frame.src='/offline-manual-translator/sop-full.html';frame.style.cssText='width:100%;height:900px';
   addEventListener('message',e=>{if(sent||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1'||!(/^[a-f0-9]{32}$/.test(e.data.nonce)))return;sent=true;
    const channel=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.fixturePort=channel.port1;
    channel.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.fixtureTerminal=data.type;};channel.port1.start();
    frame.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:e.data.nonce,page:1,file:new File([new Uint8Array(bytes)],'synthetic-partially-read-owner.pdf',{type:'application/pdf'})},location.origin,[channel.port2]);});document.body.append(frame);
  },[...input]);
  await page.waitForFunction(()=>window.fixtureTerminal!==null,null,{timeout:120000});
  const admission=await page.evaluate(()=>window.fixtureTerminal);receipt.sopAdmission=admission;
  assert.equal(admission,'sop:full-accepted:v1');
  view=page.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(view);await install(view);await disable(view);await view.locator('#go').click({timeout:15000});
 }
 stage='actual-embedded-ocr';
 await view.waitForFunction(()=>document.getElementById('status')?.dataset.bad==='true'||document.querySelectorAll('#ocr-results > section').length===1&&document.getElementById('save')?.disabled===false,null,{timeout:180000});
 receipt.admission=await view.evaluate(()=>({
  error:document.getElementById('status')?.dataset.bad==='true',
  nativePages:document.querySelectorAll('#results > section').length,
  imagePages:document.querySelectorAll('#ocr-results > section').length,
  saveReady:document.getElementById('save')?.disabled===false,
  realOcrCalls:window.fixtureRealOcr?.length??0,
 }));
 assert.equal(receipt.admission.error,false,'actual import or OCR failed before ready');
 assert.equal(receipt.admission.imagePages,1);assert.equal(receipt.admission.saveReady,true);
 const live=await view.locator('#count').evaluate(e=>JSON.parse(e.dataset.liveReaderCoverage??'null'));
 const liveHistory=await view.evaluate(()=>window.fixtureLiveReader);
 assert.ok(liveHistory.some(x=>x.edition===receipt.sourceSHA&&x.total===0&&x.processed===0&&x.graphicPending>0),'source must be known before first translation');
 assert.ok(liveHistory.filter(x=>x.edition===receipt.sourceSHA).every(x=>x.total===live.total),'immutable source denominator across all live mutations');
 assert.equal(live.edition,receipt.sourceSHA);assert.equal(live.total,0,'native numeric text is protected, not manufactured into a translatable row');assert.equal(live.processed,live.total);assert.equal(live.processState,'processed-incomplete');
 assert.equal(live.semanticAccepted,false);assert.equal(live.visualAccepted,false);assert.ok(live.graphicPending>0,'OCR observation is not source closure');
 assert.ok(live.sections[0].regions?.length>0,'actual owner crop census attached to live receipt');
 assert.ok(live.sections[0].imageRows?.length>0);
 const trace=await view.evaluate(()=>window.fixtureRealOcr);
 assert.ok(trace.length>=2&&trace.every(q=>/^[a-f0-9]{64}$/.test(q.hash)));
 const first=trace[0];assert.deepEqual(first.dim,[2200,2200]);
 const settings={imageRegions:regions,textRegions},initial=imageTextCandidates(first.rows,settings);
 const plans=planImageCrops(regions,initial.labels,2200,2200);
 const blank=plans.find(q=>!q.partialOwner&&q.x<=regions[2].x&&q.x+q.w>=regions[2].x+regions[2].w);
 assert.ok(blank,'prior uncovered owner must remain scheduled');
 // Independent browser instance, same pinned PDF.js release, same exact
 // original PDF bytes. Fresh crops must match its original render, not a
 // resample of the first-pass canvas. No raw pixels leave either page.
 const directPlans=plans.filter(q=>q.partialOwner===true);
 const directHashes=new Map();
 const freshHashes=async requested=>{
  if(!requested.length)return [];
  const [pdfModule,workerModule]=await Promise.all(['pdf.mjs','pdf.worker.mjs'].map(name=>readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/'+name)),'utf8')));
  const independent=await context.newPage();
  try{
   await independent.goto(base+'/sop-browser/');
   const hashes=await independent.evaluate(async({source,edition,pdfModule,workerModule,plans})=>{
    const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
    const bytes=Uint8Array.from(atob(source),c=>c.charCodeAt(0)),urls=[],canvases=[];let task;
    const moduleURL=code=>{const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));urls.push(u);return u;};
    try{
     if(await sha(bytes)!==edition||!Array.isArray(plans))throw Error('source crop custody');
     const workerURL=moduleURL(workerModule),worker=await import(workerURL),pdfjs=await import(moduleURL(pdfModule));
     globalThis.pdfjsWorker={WorkerMessageHandler:worker.WorkerMessageHandler};
     pdfjs.GlobalWorkerOptions.workerSrc=workerURL;
     class BinaryDataFactory{async fetch(){throw Error('unavailable synthetic codec');}}
     task=pdfjs.getDocument({data:bytes,isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory,useSystemFonts:true,stopAtErrors:true});
     const doc=await task.promise;if(doc.numPages!==1)throw Error('source crop page count');
     const pg=await doc.getPage(1),base=pg.getViewport({scale:1}),scale=Math.min(2.5,2200/Math.max(base.width,base.height)),first=pg.getViewport({scale});
     if(pg.rotate!==0||first.width!==2200||first.height!==2200)throw Error('source crop viewport');
     const result=[];
     for(const q of plans){
      const width=Math.ceil(q.w*q.zoom),height=Math.ceil(q.h*q.zoom);
      if(![q.x,q.y,q.w,q.h].every(Number.isSafeInteger)||q.x<0||q.y<0||q.x+q.w>first.width||q.y+q.h>first.height||!Number.isFinite(q.zoom)||q.zoom<=0||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||!Number.isSafeInteger(width*height*4))throw Error('source crop bounds');
      const c=document.createElement('canvas');canvases.push(c);c.width=width;c.height=height;
      await pg.render({canvas:c,viewport:pg.getViewport({scale:scale*q.zoom}),transform:[1,0,0,1,-q.x*q.zoom,-q.y*q.zoom],background:'white'}).promise;
      if(q.testMasks){
       if(!Array.isArray(q.testMasks)||q.testMasks.some(r=>![r.x,r.y,r.w,r.h].every(Number.isSafeInteger)||r.x<0||r.y<0||r.w<=0||r.h<=0||r.x+r.w>width||r.y+r.h>height))throw Error('masked owner exact bounds');
       const g=c.getContext('2d');g.save();try{g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';for(const r of q.testMasks)g.fillRect(r.x,r.y,r.w,r.h);}finally{g.restore();}
      }
      result.push(await sha(c.getContext('2d').getImageData(0,0,width,height).data));c.width=c.height=0;
     }
     return result;
    }finally{await task?.destroy();for(const c of canvases)c.width=c.height=0;for(const u of urls)URL.revokeObjectURL(u);}
   },{source:input.toString('base64'),edition:receipt.sourceSHA,pdfModule,workerModule,plans:requested});
   assert.equal(hashes.length,requested.length);
   for(const h of hashes)assert.match(h,/^[a-f0-9]{64}$/u);
   return hashes;
  }finally{await independent.close();}
 };
 if(fixture==='gap'){
  stage='actual-masked-owner-gap-first-pass';
  const normalized=s=>s.trim().toUpperCase(),A=gapSpecs[0].A,B=gapSpecs[0].B,C=gapSpecs[0].C;
  const countInitial=text=>initial.labels.filter(q=>normalized(q.text)===text).length;
  assert.equal(countInitial(A),1);assert.equal(countInitial(C),1);assert.equal(countInitial(B),0,'gap fixture must prove real initial miss');
  assert.equal(directPlans.length,1);const old=directPlans[0],missing=vp(sourceBoxes.find(q=>q.i===0&&q.text===B).box),contains=(a,b)=>a.x<=b.x&&a.y<=b.y&&a.x+a.w>=b.x+b.w&&a.y+a.h>=b.y+b.h;
  assert.ok(contains(old.excludedKnownBounds,missing)&&!contains(old,missing),'unobserved source is inside the old enclosing exclusion');
  const oldHash=(await freshHashes([old]))[0],oldCalls=trace.slice(1).filter(r=>r.hash===oldHash);assert.equal(oldCalls.length,1);
  const oldRows=distinctPartialOwnerRows(projectOcrRows(oldCalls[0].rows,old),initial.labels,old.ownerBounds,old.residualBounds),latest=imageTextCandidates([...first.rows,...oldRows.rows],settings).labels;
  assert.equal(latest.filter(q=>normalized(q.text)===B).length,0,'ordinary partial crop cannot substitute');
  const inventory=sourceGraphicInventory(sourceOps,OPS,sourceRaster,sourcePaintReceipts,0),gapRegions=regions.map((r,i)=>({...r,ownerFigure:sourceRaster[i]})),gapContext={regions:gapRegions,paintReceipts:sourcePaintReceipts,uprightNamed:sourceUprightNamed,textRegions,width:2200,height:2200,rotation:0,inventory,reviewedGroups:[]};
  stage='actual-masked-owner-gap-exact-crop';
  const plan=prepareMaskedOwnerGap(gapContext,{initialImagePlans:plans,completedPlans:plans.slice(),labels:latest,view:v,current:()=>true});assert.ok(plan);
  const frame=maskedOwnerGapFrame(plan,v,latest);assert.ok(frame);
  const expected=(await freshHashes([{...plan,testMasks:frame.masks}]))[0],calls=trace.slice(1).filter(r=>r.hash===expected&&r.dim[0]===frame.width&&r.dim[1]===frame.height);assert.equal(calls.length,1,'genuine packaged OCR must consume exact independent masked source crop');
  const accepted=acceptMaskedOwnerGapRows(plan,calls[0].rows,latest);assert.ok(accepted);
  const recovered=imageTextCandidates(accepted.rows,settings).labels.filter(q=>normalized(q.text)===B&&contains(missing,q.rect));assert.equal(recovered.length,1,'actual exact complete unseen source in its own original crop');
  const lines=(await view.locator('#ocr-results > section pre[data-side=source]').textContent()).split('\n'),targets=(await view.locator('#ocr-results > section pre[data-side=translation]').textContent()).split('\n');assert.equal(lines.length,targets.length);
  const indexes=lines.flatMap((x,i)=>normalized(x)===B?[i]:[]);assert.equal(indexes.length,1);assert.equal(targets[indexes[0]],reviewedReading[B].target);
  assert.equal(live.sections[0].regions[0].sourceWork,'uncovered-source-crop-pending');assert.equal(live.semanticAccepted,false);assert.equal(live.visualAccepted,false);
  stage='actual-masked-owner-gap-original-preserved';
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:90000}),view.locator('#save').click({timeout:15000})]);let output;try{output=await readFile(await download.path());}finally{await download.delete();}
  targetTask=open(output);const saved=await targetTask.promise;assert.equal(saved.numPages,1);const pg=await saved.getPage(1);assert.deepEqual(pg.view,src.view);assert.equal(pg.rotate,src.rotate);
  const ar=independentPublisherRaster(input,1,{phase:'source'}),br=independentPublisherRaster(output,1,{phase:'saved'});assert.deepEqual([ar.w,ar.h],[br.w,br.h]);assert.deepEqual([ar.w,ar.h],[1000,1000]);
  const [l,b,r,t]=sourceBoxes.find(q=>q.i===0&&q.text===B).box;let pixels=0,changed=0;
  for(let y=Math.floor(1000-t);y<Math.ceil(1000-b);y++)for(let x=Math.floor(l);x<Math.ceil(r);x++){pixels++;const i=(y*1000+x)*3;if(!ar.pix.subarray(i,i+3).equals(br.pix.subarray(i,i+3)))changed++;}
  assert.ok(pixels>0);assert.equal(changed,0,'reading-only source remains original after Save');assert.equal(outward,0);
  receipt.maskedGapProof={initialMiss:true,oldPartialMiss:true,actualMaskedCropCalls:1,sourceSHA:H(B),targetSHA:H(reviewedReading[B].target),readingOnly:true,sourceOwnerRemainderHeld:true,originalPixels:pixels,changedPixels:changed};receipt.affectedPathObserved=true;console.log(JSON.stringify(receipt));
 }else{
 for(const [i,h] of (await freshHashes(directPlans)).entries())directHashes.set(directPlans[i],h);
 const exactCall=async q=>{
  const prior=await view.evaluate(plan=>window.fixtureCropHash(plan),q);assert.match(prior,/^[a-f0-9]{64}$/u);
  const expected=q.partialOwner===true?directHashes.get(q):prior;
  assert.match(expected,/^[a-f0-9]{64}$/u);
  if(q.partialOwner===true)assert.notEqual(expected,prior,'fresh original crop must differ from the lossy whole-page resample');
  return trace.slice(1).filter(r=>r.dim[0]===Math.ceil(q.w*q.zoom)&&r.dim[1]===Math.ceil(q.h*q.zoom)&&r.hash===expected);
 };
 assert.equal((await exactCall(blank)).length,1,'actual prior uncovered crop exact original pixels');
 const source=await view.locator('#ocr-results > section pre[data-side=source]').textContent(),target=await view.locator('#ocr-results > section pre[data-side=translation]').textContent();
 const lines=source.split('\n'),targets=target.split('\n');
 assert.equal(lines.length,targets.length);
 assert.equal(count(lines,'123456789'),0,'native-only text must not duplicate as OCR');
 const recovered=[],ownerDiagnostics=[],recoveryFailures=[];
 receipt.ownerDiagnostics=ownerDiagnostics; // typed partial evidence survives a later gate failure
 const ownedReading=(label,i,text)=>{
  const source=sourceBoxes.find(q=>q.i===i&&q.text===text);if(!source||!label?.rect)return false;
  const r=label.rect,box=vp(source.box);
  return r.x>=box.x&&r.y>=box.y&&r.x+r.w<=box.x+box.w&&r.y+r.h<=box.y+box.h;
 };
 const countOwned=(rows,i,text)=>rows.filter(x=>x.text?.trim().toUpperCase()===text&&ownedReading(x,i,text)).length;
 const oldSingleLabelSkip=(r,labels)=>labels.some(({rect:x})=>x&&x.w>0&&x.h>0&&
  Math.max(0,Math.min(x.x+x.w,r.x+r.w)-Math.max(x.x,r.x))*Math.max(0,Math.min(x.y+x.h,r.y+r.h)-Math.max(x.y,r.y))>=x.w*x.h*.75);
 for(const [i,s] of specs.entries())if(s.A){
  const r=regions[i],plan=plans.find(q=>q.partialOwner&&q.ownerBounds.x===r.x&&q.ownerBounds.y===r.y);
  const ownerPlan=plan??plans.find(q=>!q.partialOwner&&q.x<=r.x&&q.y<=r.y&&q.x+q.w>=r.x+r.w&&q.y+q.h>=r.y+r.h);
  // Typed, synthetic-only counts, never recognize() text or a raw crop.
  const d={owner:i,initialRawA:count(first.rows.map(x=>x.text??''),s.A),initialRawB:count(first.rows.map(x=>x.text??''),s.B),
   initialA:count(initial.labels.map(x=>x.text),s.A),initialAOwned:countOwned(initial.labels,i,s.A),initialB:count(initial.labels.map(x=>x.text),s.B),initialBOwned:countOwned(initial.labels,i,s.B),
   oldSingleLabelSkip:oldSingleLabelSkip(r,initial.labels),scheduled:plan?'partial':ownerPlan?'ordinary':'none',exactCropCalls:0,cropRawB:null,cropProjectedB:null,cropProjectedBOwned:null,finalA:count(lines,s.A),finalB:count(lines,s.B),state:'unexamined'};
  ownerDiagnostics.push(d);
  let calls=[];
  if(ownerPlan){
   calls=await exactCall(ownerPlan);d.exactCropCalls=calls.length;
   if(calls.length===1){
    d.cropHash=calls[0].hash;d.freshSourceCrop=ownerPlan.partialOwner===true;d.cropRawB=count(calls[0].rows.map(x=>x.text??''),s.B);
    const recognized=imageTextCandidates(projectOcrRows(calls[0].rows,ownerPlan),settings);
    d.cropProjectedB=count(recognized.labels.map(x=>x.text),s.B);d.cropProjectedBOwned=countOwned(recognized.labels,i,s.B);
    const b=recognized.labels.filter(x=>x.text.trim().toUpperCase()===s.B&&ownedReading(x,i,s.B));
    if(b.length===1){d.cropBConfidence=Number.isFinite(b[0].confidence)?b[0].confidence:null;d.cropBSourceBoxPoints=[b[0].rect.w/2.2,b[0].rect.h/2.2];d.cropBRelativeOwnerPoints=[(b[0].rect.x-r.x)/2.2,(b[0].rect.y-r.y)/2.2];}

   }
   if(ownerPlan.partialOwner===true){
    // Exact current source ledger must admit this bounded residual only,
    // not imply that the remaining owner source was resampled or cleared.
    const residual=ownerPlan.residualBounds,known=ownerPlan.excludedKnownBounds;
    const intersects=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
    assert.ok(!intersects(residual,known));
    const expectedB=vp(sourceBoxes.find(q=>q.i===i&&q.text===s.B).box),expectedA=vp(sourceBoxes.find(q=>q.i===i&&q.text===s.A).box);
    const overlapArea=(a,b)=>Math.ceil(Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)));
    const size=q=>[Math.ceil(q.w),Math.ceil(q.h)];
    d.residualGeometry={scan:size(residual),excluded:size(known),originalA:size(expectedA),originalB:size(expectedB),originalAOverlap:overlapArea(residual,expectedA),originalBOverlap:overlapArea(residual,expectedB),originalBArea:Math.ceil(expectedB.w*expectedB.h)};
    assert.ok(!intersects(residual,expectedA),'known original label excluded');
    assert.ok(residual.x<=expectedB.x&&residual.y<=expectedB.y&&residual.x+residual.w>=expectedB.x+expectedB.w&&residual.y+residual.h>=expectedB.y+expectedB.h,'missing original label inside residual source');
    const ledger=live.sections[0].regions[i]?.partialResidual;
    assert.deepEqual(ledger,{planned:true,completed:true,unscannedBands:ownerPlan.unscannedResidualBounds.length,ownerRemainderHeld:true});
    d.residualBandsHeld=ledger.unscannedBands;d.ownerRemainderHeld=true;
   }
  }
  if(d.initialA!==1||d.initialAOwned!==1){d.state='initial-A-not-exact-owned';continue;}
  if(d.initialB!==0){d.state='initial-B-already-read';continue;}
  if(!plan){d.state='no-partial-owner-plan';continue;}
  if(!d.oldSingleLabelSkip){d.state='old-skip-not-proved';recoveryFailures.push({owner:i,state:d.state});continue;}
  if(calls.length!==1||calls[0].hash===first.hash){d.state='exact-partial-crop-unproved';recoveryFailures.push({owner:i,state:d.state});continue;}
  if(d.cropProjectedB!==1||d.cropProjectedBOwned!==1){d.state='partial-crop-B-not-exact-owned';continue;}
  if(d.finalA!==1||d.finalB!==1){d.state='final-A-or-B-cardinality';recoveryFailures.push({owner:i,state:d.state});continue;}
  const text=targets[lines.findIndex(x=>x.trim().toUpperCase()===s.B)]?.trim(),expected=reviewedReading[s.B];
  d.expectedTargetSHA=expected.sha;d.targetSHA=typeof text==='string'?H(text):null;
  if(text!==expected.target||d.targetSHA!==expected.sha){d.state='final-target-mismatch';recoveryFailures.push({owner:i,state:d.state});continue;}
  d.state='recovered';recovered.push({i,source:s.B,targetSHA:d.targetSHA,translated:true,cropHash:calls[0].hash});
 }
 if(fixture==='partial'){
  // Independently reconstruct the exact preceding source rows and one
  // additional bounded plan. The originally accepted residual rows stay
  // immutable; compare independent original PDF crop bytes, not a replay
  // of the same earlier OCR input.
  const priorRows=[...first.rows];
  for(const p of plans){
   const calls=await exactCall(p);assert.equal(calls.length,1);
   const projected=projectOcrRows(calls[0].rows,p);
   if(p.partialOwner===true)priorRows.push(...distinctPartialOwnerRows(projected,imageTextCandidates(priorRows,settings).labels,p.ownerBounds,p.residualBounds).rows);
   else priorRows.push(...projected);
  }
  const labels=imageTextCandidates(priorRows,settings).labels;
  const candidate=labels.find(q=>q.text==='FOCUS'&&q.confidence===81);
  const annotations=await src.getAnnotations({intent:'any'});assert.deepEqual(annotations,[]);
  const inventory=sourceGraphicInventory(sourceOps,OPS,sourceRaster,sourcePaintReceipts,annotations.length);
  const confirmationContext={...settings,labels,width:2200,height:2200,plannedCrops:plans.length,completedCrops:plans.length,suspectCrops:0,inventory,protectedRegions:[]};
  const confirmationPlan=planHeldImageLabelConfirmation(candidate,confirmationContext);
  assert.ok(confirmationPlan,'known actual low-confidence source label must have one bounded independent candidate');
  const [sourceHash]=await freshHashes([confirmationPlan]);
  const independent=trace.filter(q=>q.hash===sourceHash&&q.dim[0]===confirmationPlan.w*4&&q.dim[1]===confirmationPlan.h*4);
  assert.equal(independent.length,1,'one actual independent source crop, never previous OCR output replay');
  assert.notEqual(sourceHash,first.hash);assert.ok(![...directHashes.values()].includes(sourceHash));
  const result=takeConfirmedImageLabel(confirmationPlan,independent[0].rows,confirmationContext,()=>true);
  const observed=await view.locator('#progress').evaluate(e=>JSON.parse(e.dataset.ocrLabelConfirmation??'null'));
  receipt.independentConfirmation={observed,sourceHash,state:result.state,confirmedConfidence:result.row?.confidence??null};
  assert.deepEqual(observed,{page:1,attempted:1,state:result.state,priorConfidence:81,confirmedConfidence:result.row?.confidence??null});
  assert.equal(trace.length,1+plans.length+1,'one extra request within existing budget');
 }
 await view.evaluate(()=>window.fixtureReleaseOriginal());
 receipt.trace={calls:trace.length,wholeHash:first.hash,crops:plans.length,actualRecovered:recovered.length,oldSingleLabelSkipWouldExclude:ownerDiagnostics.filter(x=>x.oldSingleLabelSkip).length,owners:ownerDiagnostics,recoveryFailures};
 // A failed mechanism witness must not prevent the independent numeric-only
 // PDF admission/Preview/Save regression from executing. Its own terminal
 // failure stays mandatory AFTER that distinct proof, never reported green.
 const work=await view.locator('#progress').evaluate(e=>JSON.parse(e.dataset.ocrWork??'null'));
 assert.ok(work&&work.wholeImage===1&&Number.isSafeInteger(work.imageCrop)&&work.imageCrop>=0&&Number.isSafeInteger(work.suspectCrop)&&work.suspectCrop>=0&&work.imageCrop+work.suspectCrop===trace.length-work.wholeImage&&work.other===0&&work.completed===trace.length);
 receipt.work=work;
 stage='actual-preview';
 if(!await view.locator('#pdf-compare').isVisible())await view.locator('#pdf-compare-open').click({timeout:15000});
 await view.waitForFunction(()=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page==='1'&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true';},null,{timeout:90000});
 const dims=await view.evaluate(()=>{const c=document.getElementById('pdf-compare-before');return {width:c.width,height:c.height};});

 const protectedBoxes=specs.map(s=>[s.x,s.y,s.x+s.w*.16,s.y+s.h*.10]).concat([[68,895,170,920]]);
 const boxes=[...sourceBoxes.map(x=>x.box),...protectedBoxes].map(b=>exactPreviewPdfPixels(b,previewView,dims.width,dims.height));assert.ok(boxes.every(Boolean));
 const preview=await view.evaluate(previewRasterChanges,{boxes,...dims,page:1,compactStart:boxes.length});assert.equal(preview.length,boxes.length);assert.ok(preview.slice(sourceBoxes.length).every(x=>x.exactChanged===0));
 stage='actual-save-reopen';
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:90000}),view.locator('#save').click({timeout:15000})]);let output;
 try{output=await readFile(await download.path());}finally{await download.delete();}
 targetTask=open(output);const saved=await targetTask.promise;assert.equal(saved.numPages,1);const pg=await saved.getPage(1);assert.deepEqual(pg.view,src.view);assert.equal(pg.rotate,src.rotate);
 const savedNative=(await pg.getTextContent()).items.filter(x=>x.str?.trim());assert.equal(count(savedNative.map(x=>x.str),'123456789'),1);
 const ar=independentPublisherRaster(input,1,{phase:'source'}),br=independentPublisherRaster(output,1,{phase:'saved'});assert.deepEqual([ar.w,ar.h],[br.w,br.h]);assert.deepEqual([ar.w,ar.h],[1000,1000]);
 const savedChanges=([l,b,r,t])=>{let changed=0,removed=0,added=0;for(let y=Math.floor(1000-t);y<Math.ceil(1000-b);y++)for(let x=Math.floor(l);x<Math.ceil(r);x++){const k=(y*1000+x)*3,a=Math.min(...ar.pix.subarray(k,k+3)),b=Math.min(...br.pix.subarray(k,k+3));if(!ar.pix.subarray(k,k+3).equals(br.pix.subarray(k,k+3)))changed++;if(a<150&&b>210)removed++;if(a>210&&b<150)added++;}return {changed,removed,added};};
 assert.ok(protectedBoxes.every(b=>savedChanges(b).changed===0));
 // Compare every pixel of all original image owners outside their exact
 // generated label ROIs; no background or neighboring owner may change.
 const outside=await view.evaluate(({owners,masks,width,height})=>{
  const a=document.getElementById('pdf-compare-before').getContext('2d').getImageData(0,0,width,height).data,b=document.getElementById('pdf-compare-after').getContext('2d').getImageData(0,0,width,height).data;
  let changed=0,examined=0;
  for(const [l,t,r,bot] of owners)for(let y=t;y<bot;y++)for(let x=l;x<r;x++){
   if(masks.some(([L,T,R,B])=>x>=L&&x<R&&y>=T&&y<B))continue;examined++;const k=(y*width+x)*4;
   if([0,1,2,3].some(j=>a[k+j]!==b[k+j]))changed++;
  }return {changed,examined};
 },{owners:sourceRaster.map(b=>exactPreviewPdfPixels(b,previewView,dims.width,dims.height)),masks:boxes.slice(0,sourceBoxes.length),...dims});
 assert.ok(outside.examined>0);assert.equal(outside.changed,0);
 let savedOutside=0,savedExamined=0;
 for(const [l,b,r,t] of sourceRaster)for(let y=Math.floor(1000-t);y<Math.ceil(1000-b);y++)for(let x=Math.floor(l);x<Math.ceil(r);x++){
  if(sourceBoxes.some(({box:[L,B,R,T]})=>x>=Math.floor(L)&&x<Math.ceil(R)&&y>=Math.floor(1000-T)&&y<Math.ceil(1000-B)))continue;
  savedExamined++;const k=(y*1000+x)*3;if(!ar.pix.subarray(k,k+3).equals(br.pix.subarray(k,k+3)))savedOutside++;
 }
 assert.ok(savedExamined>0);assert.equal(savedOutside,0);receipt.exterior={preview:outside,saved:{changed:savedOutside,examined:savedExamined}};
 await view.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#count')?.dataset.liveReaderCoverage??'null');return Number.isInteger(q?.actualOutput?.overflow);});
 const savedLive=await view.locator('#count').evaluate(e=>JSON.parse(e.dataset.liveReaderCoverage));
 assert.equal(savedLive.edition,live.edition);assert.equal(savedLive.total,live.total);assert.equal(savedLive.semanticAccepted,false);assert.equal(savedLive.visualAccepted,false);
 const layout=await view.locator('#layout-summary').textContent(),coverage=await view.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage??'null'));
 // The real report is intentionally under the ordinary collapsed
 // download disclosure. Open it through the visible user control first.
 stage='actual-layout-report';
 const reportDisclosure=view.locator('#result-more');
 if(!await reportDisclosure.evaluate(e=>e.open===true))await reportDisclosure.locator('summary').click({timeout:15000});
 assert.equal(await reportDisclosure.evaluate(e=>e.open===true),true);
 const reportButton=view.locator('#layout-report');
 assert.equal(await reportButton.isVisible(),true,'actual layout report must be available after disclosure');
 assert.equal(await reportButton.isEnabled(),true);
 const [reportDownload]=await Promise.all([page.waitForEvent('download',{timeout:30000}),reportButton.click({timeout:15000})]);
 let layoutReport;
 try{layoutReport=JSON.parse(await readFile(await reportDownload.path(),'utf8'));}finally{await reportDownload.delete();}
 assert.ok(Array.isArray(layoutReport));
 const review=layoutReport.filter(x=>x.page===1&&x.state==='image-ocr-review');assert.equal(review.length,1);
 assert.ok(coverage&&coverage.semanticAccepted===false&&coverage.visualAccepted===false&&coverage.graphicSourceUnknown>=1);
 assert.equal(outward,0);receipt.outward=outward;receipt.outputSHA=H(output);
 receipt.numericImageOnlySaveProof=true;
 receipt.partialOwnerRecoveryProof=false;
 stage='actual-partial-owner-placement';
 receipt.recovered=recovered.map(r=>{
  const j=sourceBoxes.findIndex(b=>b.i===r.i&&b.text===r.source);assert.ok(j>=0);
  const pixels=savedChanges(sourceBoxes[j].box),before=preview[j];
  // If both original-position views differ, require visible removed and new
  // ink in both and an exact Chinese reading. Otherwise both retain source
  // pixels and the actual app must explicitly retain a pending image state.
  const targetText=targets[lines.findIndex(x=>x.trim().toUpperCase()===r.source)].trim();
  const exact=layoutReport.filter(x=>x.page===1&&x.source===r.source&&x.translation===targetText&&['ocr-image-text-replaced','image-caption-unplaced'].includes(x.state));
  const sourceBox=sourceBoxes[j].box;
  const matchesSource=record=>Array.isArray(record.sourceBox)&&record.sourceBox.length===4&&record.sourceBox.every(Number.isFinite)&&
   record.sourceBox[0]>=sourceBox[0]&&record.sourceBox[1]>=sourceBox[1]&&record.sourceBox[2]<=sourceBox[2]&&record.sourceBox[3]<=sourceBox[3]&&record.sourceBox[2]>record.sourceBox[0]&&record.sourceBox[3]>record.sourceBox[1];
  const exactPlaced=exact.length===1&&exact[0].state==='ocr-image-text-replaced'&&matchesSource(exact[0]);
  const compact=exactPlaced&&exact[0].compactImageLabel===true;
  if(compact){
   const approved=compactVerifiedEquipmentLabel(r.source,targetText,[]);
   assert.ok(approved&&exact[0].renderedLines?.length===1&&exact[0].renderedLines[0]===approved,'compact artwork must equal the existing canonical lexical proof');
  }
  const smallWhiteExpansion=exactPlaced&&exact[0].smallWhiteExpansion===true;
  if(smallWhiteExpansion){
   const {box,sourceBox,originalFootprint,anchor,fontPoints}=exact[0];
   assert.ok([box,sourceBox,originalFootprint,anchor].every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)));
   const expected=[sourceBox[0]-1.6,sourceBox[1]-1.6,sourceBox[2]+1.6,sourceBox[3]+1.6];
   assert.ok(expected.every((v,i)=>Math.abs(v-originalFootprint[i])<1e-8));
   const witness=exact[0].sourceScaleWitness;
   assert.deepEqual(witness.scales,[4,5.4,8.1]);assert.ok(witness.relativeInk.length===3&&witness.relativeInk.every(q=>q.length===4&&q.every(Number.isFinite)));
   assert.deepEqual(witness.sampleOutcomes?.map(q=>q.scale),[4,5.4,8.1]);
   assert.ok(['proved','edge','ink-density-or-contrast'].includes(witness.sampleOutcomes[0].reason));
   assert.deepEqual(witness.sampleOutcomes.slice(1).map(q=>q.reason),['proved','proved']);
   const ink=witness.relativeInk.map(q=>q.map((v,i)=>v+originalFootprint[i%2])),tolerance=1/4+1/5.4,margin=3/2.7+tolerance,middle=(sourceBox[1]+sourceBox[3])/2;
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)assert.ok(ink[i].every((v,k)=>Math.abs(v-ink[j][k])<=1/witness.scales[i]+1/witness.scales[j]));
   assert.ok(ink.every(q=>q.every((v,i)=>i<2?v>=originalFootprint[i]:v<=originalFootprint[i])));
   const initial=[originalFootprint[0],middle-4,originalFootprint[2],middle+4];
   const independentlyRefined=initial.map((v,i)=>i<2?Math.min(v,Math.min(...ink.map(q=>q[i]))-margin):Math.max(v,Math.max(...ink.map(q=>q[i]))+margin));
   assert.ok(box.every((v,i)=>Math.abs(v-independentlyRefined[i])<1e-8));
   assert.ok(box[3]-box[1]>=8-1e-8&&originalFootprint[3]-originalFootprint[1]<8&&fontPoints>=6);
   assert.ok(box.every((v,i)=>i<2?v<=originalFootprint[i]:v>=originalFootprint[i]));

   assert.ok(box.every((v,i)=>i<2?v>=anchor[i]:v<=anchor[i]));
  }


  const exactHeld=exact.length===1&&exact[0].state==='image-caption-unplaced'&&matchesSource(exact[0])&&typeof exact[0].reason==='string'&&exact[0].reason.trim().length>0;
  const placed=exactPlaced&&r.translated&&before.removed>0&&before.added>0&&pixels.removed>0&&pixels.added>0;
  const ordinal=lines.findIndex(x=>x.trim().toUpperCase()===r.source);
  const imageRow=savedLive.sections?.[0]?.imageRows?.find(x=>x.page===1&&x.edition===receipt.sourceSHA&&x.ordinal===ordinal);
  assert.equal(H(targetText),r.targetSHA);
  const exactImageHeld=ordinal>=0&&lines[ordinal].trim().toUpperCase()===r.source&&targets[ordinal].trim()===targetText&&
   imageRow?.ownerBound===true&&imageRow.state==='reading-screen-clear'&&['reading-only','unverified','anchor-blocked','budget-deferred'].includes(imageRow.placement)&&
   (review[0].unplaced??0)+(review[0].deferred??0)>0&&typeof review[0].reason==='string'&&review[0].reason.trim().length>0;
  const held=(exactHeld||exactImageHeld)&&before.exactChanged===0&&pixels.changed===0&&/尚未確認|未放回|原圖/u.test(layout);
  const placementReason=placed?'exact-layout-and-ink':exactHeld?'exact-layout-held':exactImageHeld?imageRow.placement:'unproved';
  const blockers=['flat-source-size','flat-small-owner-held','flat-small-white-held','flat-small-target-held','flat-small-ink-geometry-held','flat-small-ink-color-held','flat-small-proof-budget-held','flat-small-normalized-dimensions','flat-small-normalized-dark-background','flat-small-normalized-alpha','flat-small-normalized-edge','flat-small-normalized-lighter-pigment','flat-small-normalized-ink-density-or-contrast','flat-small-normalized-mixed-pigment','flat-small-normalized-detached-ink','flat-small-normalized-white-held','flat-owner-boundary','flat-protected-overlap','flat-source-proof','flat-pixel-size','flat-backdrop','flat-font-fit','flat-stamp-held','flat-render-error','flat-protected-owner-held','reviewed-control-preserve-original','budget-deferred','figure-mismatch','rotated-page','text-unverified','box-outside-figure'];
  const blocker=exactHeld&&blockers.includes(exact[0].blocker)?exact[0].blocker:null;
  const rawWitness=exact.length===1?exact[0].sourceScaleWitness:null;
  const witness=rawWitness&&['proved','edge','ink-density-or-contrast','ink-unresolved','dark-background','alpha','dimensions','mixed-pigment','lighter-pigment','detached-ink'].includes(rawWitness.low)&&Array.isArray(rawWitness.scales)&&rawWitness.scales.length<=3&&rawWitness.scales.every((v,i)=>v===[4,5.4,8.1][i])&&
   [rawWitness.sourceSize,rawWitness.sourceRelativeOwner].every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))&&Array.isArray(rawWitness.relativeInk)&&rawWitness.relativeInk.length===rawWitness.scales.length&&rawWitness.relativeInk.every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite))?
   {low:rawWitness.low,scales:rawWitness.scales,sourceSize:rawWitness.sourceSize,sourceRelativeOwner:rawWitness.sourceRelativeOwner,relativeInk:rawWitness.relativeInk,sampleOutcomes:Array.isArray(rawWitness.sampleOutcomes)?rawWitness.sampleOutcomes.slice(0,3).map(q=>({scale:[4,5.4,8.1].includes(q?.scale)?q.scale:null,reason:['proved','edge','ink-density-or-contrast','ink-unresolved','dark-background','alpha','dimensions','mixed-pigment','lighter-pigment','detached-ink','unknown'].includes(q?.reason)?q.reason:'unknown'})):[]}:null;
  receipt.placementDiagnostics??=[];receipt.placementDiagnostics.push({owner:r.i,targetSHA:r.targetSHA,placementReason,blocker,smallWhiteExpansion,sourceScaleWitness:witness,compactArtworkSHA:compact?H(exact[0].renderedLines[0]):null,preview:before,saved:pixels});
  assert.ok(placed||held,'partial owner source neither safely placed nor explicitly held');
  return {owner:r.i,sourceSHA:H(r.source),targetSHA:r.targetSHA,cropHash:r.cropHash,readingRecovered:true,placement:placed?'pixel-change-observed':'held-original',placementReason,preview:before,saved:pixels};
 });
 assert.equal(outward,0);receipt.partialOwnerRecoveryProof=receipt.recovered.length>=1&&recoveryFailures.length===0;
 receipt.affectedPathObserved=receipt.partialOwnerRecoveryProof;
 receipt.smallLabelPlacementProof=receipt.placementDiagnostics?.some(q=>q.owner===1&&q.smallWhiteExpansion&&q.placementReason==='exact-layout-and-ink'&&q.compactArtworkSHA===H('晶圓'))===true;
 console.log(JSON.stringify(receipt));
 if(fixture==='partial'){
  stage='actual-partial-owner-recovery';
  assert.ok(receipt.partialOwnerRecoveryProof,'fixture does not prove a real first-pass miss recovered by partial-owner crop');
  stage='actual-small-owned-label-placement';
  assert.ok(receipt.smallLabelPlacementProof,'fixture does not prove actual verified small label placed in its source-owned white frame');
 }else assert.ok(receipt.numericImageOnlySaveProof,'original numeric-image-only source proof absent');
 }
}catch(error){const observed=await failureState(view,receipt.sourceSHA);console.error(JSON.stringify({...receipt,stage,failure:error.name,outward,observed}));throw error;}
finally{await targetTask?.destroy();await sourceTask?.destroy();await context?.close();await browser?.close();server.closeAllConnections();server.close();}
