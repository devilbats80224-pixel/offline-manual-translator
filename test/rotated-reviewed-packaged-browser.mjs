import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {PDFDocument,StandardFonts,degrees} from 'pdf-lib';
import {chromium,webkit,devices} from '@playwright/test';
import {createCanvas,DOMMatrix,Path2D,ImageData} from '@napi-rs/canvas';
import {localFullSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
import {assertTestWorkflowState} from './open-advanced.mjs';
import {rotatedRasterOcrFrame} from '../src/rotated-raster-ocr-frame.mjs';

Object.assign(globalThis,{DOMMatrix,Path2D,ImageData});
const {getDocument,version}=await import('pdfjs-dist/legacy/build/pdf.mjs');
const sha=x=>createHash('sha256').update(x).digest('hex'), mode=process.argv[2]==='webkit'?'webkit':'chrome';
const pdf=await PDFDocument.create(),page=pdf.addPage([300,400]);
pdf.setCreationDate(new Date('2020-01-01T00:00:00Z'));pdf.setModificationDate(new Date('2020-01-01T00:00:00Z'));page.setRotation(degrees(90));
const cn=createCanvas(400,104),g=cn.getContext('2d');
g.fillStyle='#fff';g.fillRect(0,0,400,104);g.fillStyle='#111';g.font='40px Arial';g.fillText('INSTRUCTIONS',45,66);
page.drawImage(await pdf.embedPng(cn.toBuffer('image/png')),{x:125,y:100,width:200,height:52,rotate:degrees(90)});
const neighboringPrintedID='AB-12345';
page.drawText(neighboringPrintedID,{x:220,y:100,size:9,font:await pdf.embedFont(StandardFonts.Helvetica),rotate:degrees(90)});
const bytes=await pdf.save(),edition=sha(bytes),box=[92,124.4,106,271.6],figure=[73,100,125.00000000000001,300];
const source='INSTRUCTIONS',translation='操作說明';
const fixture={name:'source-reviewed-rotated.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)};
const raw=await readFile('dist/ci-no-model-test-fixture.html'),sop=localFullSopByteBridge(raw);
const server=createServer((q,r)=>{
 const u=new URL(q.url,'http://127.0.0.1');
 if(q.method!=='GET')return r.writeHead(405).end();
 if(u.pathname==='/sop-browser/')return r.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Synthetic same-file owner session</title>');
 const output=new Map([['/translator/',raw],['/offline-manual-translator/sop-full.html',sop]]).get(u.pathname);
 if(!output)return r.writeHead(404).end();
 sendExactPackageBody(r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}),output);
});server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port;
const approved=w=>({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[{scope:'fab:document-'+edition,source,translation,
 association:{version:1,state:'owner-approved',role:'rotated-raster',edition,page:1,rotation:90,unitSha:sha(source),
  approvalSha:sha('synthetic approval only'),cropWitnesses:[{pdfjs:version,canvas:'browser-canvas',cropSha:w}],box,figure}}]});
async function render(data){
 const task=getDocument({data:new Uint8Array(data),useSystemFonts:true});
 try{
  const d=await task.promise,p=await d.getPage(1),v=p.getViewport({scale:2.7}),c=createCanvas(Math.ceil(v.width),Math.ceil(v.height));
  await p.render({canvas:c,canvasContext:c.getContext('2d'),viewport:v,background:'white'}).promise;
  return {pixels:c.getContext('2d').getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height,rotation:p.rotate,v,crop:p.view};
 }finally{await task.destroy();}
}
const baseline=await render(bytes),{pixelRect:[L,T,R,B]}=rotatedRasterOcrFrame({viewport:baseline.v,rotation:90,box,figure});
let browser,stage='browser-launch';const egress=[],errors=[];
async function browserPage(){
 const c=await browser.newContext({...(mode==='webkit'?devices['iPhone 13']:{}),serviceWorkers:'block',acceptDownloads:true});
 await c.route(/^https?:/u,r=>{const u=new URL(r.request().url());if(r.request().isNavigationRequest()&&u.origin===url)return r.continue();
  egress.push(u.origin);return r.abort();});
 await c.routeWebSocket('**/*',async s=>{egress.push('socket');await s.close();});
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));return {p,c};
}
async function openLocal(p,slot,probe=false){
 if(probe)await p.addInitScript(n=>{
  const digest=SubtleCrypto.prototype.digest;window.syntheticReviewEvidence=[];
  SubtleCrypto.prototype.digest=async function(...args){
   const result=await digest.apply(this,args);
   if(args[1]?.byteLength===n)window.syntheticReviewEvidence.push(Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join(''));
   return result;
  };
 },4*(R-L)*(B-T));
 await p.goto(url+'/translator/');
 await assertTestWorkflowState(p,'auto-start',true);
 await assertTestWorkflowState(p,'page-step',false);
 await p.waitForFunction(()=>!document.getElementById('memory-import').disabled);
 // The combined product deliberately keeps its explicit owner approval.
 // Arm before upload: Playwright otherwise auto-dismisses this browser dialog,
 // leaving the approved file unimported and the preview untested.
 async function importSyntheticOwner(approve){
  const confirmation=p.waitForEvent('dialog',{timeout:10000}).then(async request=>{
   const expected=request.type()==='confirm'&&
    request.message().includes('含 1 筆原文件位置修正')&&request.message().includes('不會上傳');
   if(expected&&approve)await request.accept();else await request.dismiss();
   assert.equal(expected,true,'reviewed slot upload must ask exact local-only owner consent');
  });
  await Promise.all([confirmation,p.locator('#memory-import').setInputFiles({
   name:'synthetic-local-owner.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(slot)),
  })]);
 }
 try{
  if(probe){
   const before=await p.locator('#memory-count').textContent();
   assert.ok(await p.locator('#memory-export').isDisabled(),'fresh fixture has no prior corrections');
   await importSyntheticOwner(false);
   assert.equal(await p.locator('#memory-count').textContent(),before,'denied reviewed import must not create a slot');
   assert.ok(await p.locator('#memory-export').isDisabled(),'denied reviewed import must not be exportable');
  }
  await importSyntheticOwner(true);
  await p.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已新增 1 筆'));
 }catch(error){
  const status=await p.locator('#memory-status').textContent();
  throw new Error('Synthetic owner import: expected exact local-only confirmation, refusal leaves no slot, and acceptance adds one slot; actual status='+JSON.stringify(status),{cause:error});
 }
 await p.locator('#file').setInputFiles(fixture);
 // Normal upload must settle its actual automatic body, not recreate
 // a legacy paused state or inject a synthetic translated workspace.
 await p.waitForFunction(()=>{const q=document.querySelector('.doc-tab');return q?.dataset.stage==='ready'&&document.getElementById('stop').disabled;});
 assert.equal(await p.locator('#results pre[data-side=translation]').first().textContent(),neighboringPrintedID);
 if(!await p.locator('#pdf-compare').isVisible())await p.locator('#pdf-compare-open').click();
 await p.waitForFunction(()=>{const s=document.getElementById('pdf-compare-stage').dataset;return s.ready==='true'&&s.page==='1'&&s.imagesReady==='true'&&s.updating!=='true';});
 return p.evaluate(({left,top,right,bottom,frameWidth,frameHeight})=>{
  const stage=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after'),w=a.width,h=a.height;
  const A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;
  let changed=0,outside=0,removed=0,written=0;
  const region=[Math.floor(left*w/frameWidth),Math.floor(top*h/frameHeight),Math.ceil(right*w/frameWidth),Math.ceil(bottom*h/frameHeight)],ink=(z,i)=>Math.max(z[i],z[i+1],z[i+2])<160;
  for(let i=0;i<A.length;i+=4){
   if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2]&&A[i+3]===B[i+3])continue;
   const x=i/4%w,y=Math.floor(i/4/w);
   if(x<region[0]||x>=region[2]||y<region[1]||y>=region[3]){outside++;continue;}
   changed++;if(ink(A,i)&&!ink(B,i))removed++;if(!ink(A,i)&&ink(B,i))written++;
  }
  return {path:stage.dataset.renderPath,changed,outside,removed,written,ownerNote:stage.dataset.pageNote??'',witness:window.syntheticReviewEvidence?.[0]};
 },{left:L,top:T,right:R,bottom:B,frameWidth:baseline.w,frameHeight:baseline.h});
}
try{
 browser=mode==='webkit'?await webkit.launch():await chromium.launch({executablePath:process.env.CHROME_PATH});
 // The synthetic art is test-authored. Capture its renderer's exact source
 // witness without approving it first. Never patch app output or paint data.
 stage='unknown-synthetic-witness-fails-closed';
 let run=await browserPage(), witness;
 try{
  const original=await openLocal(run.p,approved('0'.repeat(64)),true);
  assert.equal(original.changed,0,'unverified owner never changes original raster');assert.equal(original.outside,0,'protected printed identifier survives automatic body');
  assert.match(original.witness??'',/^[a-f0-9]{64}$/u);witness=original.witness;
 }finally{await run.c.close();}
 stage='first-open-and-ordinary-save';
 const record=approved(witness);run=await browserPage();
 let pixels;
 try{
  const ready=await openLocal(run.p,record);assert.ok(ready.changed>0&&ready.removed>0&&ready.written>0);assert.equal(ready.outside,0);
  assert.match(ready.ownerNote,/已將核對過的圖中文字換在原位/u);
  await run.p.waitForFunction(()=>!document.getElementById('save').disabled);
  const download=run.p.waitForEvent('download');await run.p.locator('#save').click();
  const reopened=await render(await readFile(await (await download).path()));
  assert.deepEqual([reopened.rotation,reopened.crop,reopened.w,reopened.h],[90,baseline.crop,baseline.w,baseline.h]);
  let inside=0,outside=0,removed=0,written=0;const ink=(p,i)=>Math.max(p[i],p[i+1],p[i+2])<160;for(let i=0;i<baseline.pixels.length;i+=4){
   if(![0,1,2,3].some(k=>baseline.pixels[i+k]!==reopened.pixels[i+k]))continue;
   const x=i/4%baseline.w,y=Math.floor(i/4/baseline.w);
   if(x<L||x>=R||y<T||y>=B)outside++;else{inside++;if(ink(baseline.pixels,i)&&!ink(reopened.pixels,i))removed++;if(!ink(baseline.pixels,i)&&ink(reopened.pixels,i))written++;}
  }
  assert.ok(inside>0&&removed>0&&written>0);assert.equal(outside,0);pixels={preview:ready.changed,inside,outside,removed,written};
 }finally{await run.c.close();}
 stage='same-origin-sop-explicit-owner-session';
 run=await browserPage();
 try{
  await run.p.goto(url+'/sop-browser/');
  async function request(kind){return run.p.evaluate(({encoded,record,kind})=>new Promise(resolve=>{
   const iframe=document.createElement('iframe');let port,quiet;const phases=[];
   const timeout=setTimeout(()=>finish({phases,timeout:true}),7000);
   function finish(value){clearTimeout(quiet);clearTimeout(timeout);port?.close();window.removeEventListener('message',ready);iframe.remove();resolve(value);}
   function ready(e){
    if(e.source!==iframe.contentWindow||e.origin!==location.origin||e.data.type!=='sop:full-ready:v1')return;
    window.removeEventListener('message',ready);
    const data=structuredClone(record),a=data.reviewedSlots[0].association;
    if(kind==='wrong-doc'){a.edition='d'.repeat(64);data.reviewedSlots[0].scope='fab:document-'+a.edition;}
    if(kind==='wrong-rotation')a.rotation=270;
    if(kind==='wrong-page')a.page=2;
    const channel=new MessageChannel();port=channel.port1;
    port.onmessage=({data})=>{phases.push(data.phase);if(['preview','unavailable'].includes(data.phase))finish({phases,size:data.blob?.size??0,incomplete:data.incomplete});};
    iframe.contentWindow.postMessage({type:'sop:full-open:v1',mode:'page-focus',nonce:kind==='wrong-nonce'?'e'.repeat(32):e.data.nonce,
     id:'a'.repeat(32),page:1,file:new File([Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))],'synthetic.pdf',{type:'application/pdf'}),
     ownerReviewedFile:new File([JSON.stringify(data)],'synthetic-owner.json',{type:'application/json'})},location.origin,[channel.port2]);
    if(kind==='wrong-nonce'||kind==='no-opt-in')quiet=setTimeout(()=>finish({phases,quiet:true}),500);
   }
   window.addEventListener('message',ready);
   iframe.src='/offline-manual-translator/sop-full.html?sopPageFocus=1'+(kind==='no-opt-in'?'':'&sopOwnerReviewedRaster=1');
   document.body.append(iframe);
  }),{encoded:Buffer.from(bytes).toString('base64'),record,kind});}
  const ok=await request('ok');assert.ok(ok.size>0);assert.equal(ok.incomplete,true);
  for(const k of ['wrong-doc','wrong-rotation','wrong-page'])assert.deepEqual((await request(k)).phases,['reading','unavailable']);
  for(const k of ['wrong-nonce','no-opt-in'])assert.deepEqual(await request(k),{phases:[],quiet:true});
  assert.deepEqual(errors,[]);assert.deepEqual(egress,[]);
  console.log(JSON.stringify({mode,packageSha:sha(raw),sopPackageSha:sha(sop),pixels,sopPngBytes:ok.size,noEgress:true}));
 }finally{await run.c.close();}
}catch(error){console.error(JSON.stringify({stage,expected:'verified source-specific output, or safe original on mismatch',actual:error.message.split('\n')[0]}));throw error;}
finally{await browser?.close();await new Promise(r=>server.close(r));}
