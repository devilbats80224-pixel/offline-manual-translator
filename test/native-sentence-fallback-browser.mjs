import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import {openDocumentActions,setTestWorkflowState,assertTestWorkflowState} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {PDFDocument,PDFDict,PDFName,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
import {makeWorkspace} from '../src/workspace.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const profile=process.argv[2]??'desktop';
const sentence='The layer is 30 nm thick on part AB-995.';
const expected='零件 AB-995 上的薄膜厚度為 30 nm。';
const unknown='The credential check rejected sample F-49.';
const staleSource='The panel is visible with the indicator.',staleTarget='面板可見。 '+staleSource,correctedTarget='面板與指示器清楚可見。';
const storedDoc=await PDFDocument.create(),storedFont=await storedDoc.embedFont(StandardFonts.Helvetica);
storedDoc.addPage([700,300]).drawText(staleSource,{font:storedFont,size:13,x:40,y:240});
const storedOriginal=Buffer.from(await storedDoc.save()),storedGlossary=defaultTerms('auto');
const staleSnapshot=Buffer.from(await (await makeWorkspace([{file:new File([storedOriginal],'stored-private.pdf',{type:'application/pdf'}),sections:[{label:'PDF 第 1 頁',lines:[staleSource],result:[staleTarget],review:false,caution:false}],glossary:storedGlossary}],storedGlossary,'auto')).arrayBuffer());
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([700,300]);
page.drawText(sentence,{font,size:13,x:40,y:240});page.drawText(unknown,{font,size:13,x:40,y:175});
const original=Buffer.from(await doc.save());
// A distinct edition with the same selected source row and a different
// adjacent source. Only synthetic source bytes are used by this CI fixture.
const driftDoc=await PDFDocument.create(),driftFont=await driftDoc.embedFont(StandardFonts.Helvetica),driftPage=driftDoc.addPage([700,300]);
driftPage.drawText(sentence,{font:driftFont,size:13,x:40,y:240});
driftPage.drawText('The credential check rejected sample G-51.',{font:driftFont,size:13,x:40,y:175});
const driftBytes=Buffer.from(await driftDoc.save());
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (profile==='ios-webkit'?webkit:chromium).launch(profile==='ios-webkit'?{}:{executablePath:process.env.CHROME_PATH});
 for(const mode of ['valid','disabled','unavailable','reversed','unbranded']){
  const ctx=await browser.newContext({...profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
  await installFixtureTranslationReply(ctx);
 await ctx.addInitScript(({mode,expected,staleSource,correctedTarget})=>{
   // CI ships Chromium, not Google Chrome. Simulate the supported desktop
   // Chrome brand alongside the native capability; keep an unbranded veto.
   Object.defineProperty(navigator,'userAgentData',{value:{mobile:false,brands:[{brand:mode==='unbranded'?'Chromium':'Google Chrome',version:'138'}]},configurable:true});
   window.nativeCalls=0;window.nativePrepares=0;window.storedRepairCalls=0;let release;const delayed=new Promise(r=>release=r);window.releaseInitialNativeFixture=()=>release();
   window.Translator={
    availability:async()=>mode==='unavailable'?'unavailable':'downloadable',
    create:async()=>{window.nativePrepares++;return {
     translate:async()=>{window.nativeCalls++;return mode==='reversed'?expected.replace(' nm',' mm'):expected;},
     destroy(){}
    };}
   };
   const send=Worker.prototype.postMessage;
   Worker.prototype.postMessage=function(m,...a){
    // This boundary scenario mocks deterministic model failure, not inference
    // health (covered by its own mandatory compiled worker suite). Mock the
    // matching prepare handshake to avoid decoding the full pack per context.
    const reply=globalThis.fixtureTranslationReply(m,text=>{if(text===staleSource){window.storedRepairCalls++;return correctedTarget;}return text==='Safety check'?'安全檢查':'unverified word sequence';});
    if(reply.handled){const dispatch=()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}}));if(m.type==='translate'||m.type==='translate-batch')void delayed.then(dispatch);else queueMicrotask(dispatch);return;}
    return send.call(this,m,...a);
   };
  },{mode,expected,staleSource,correctedTarget});
  let calls=0;
  await ctx.route(/^https?:/u,async r=>{
   const req=r.request(),target=new URL(req.url());
   if(req.isNavigationRequest()&&req.url()===url)return r.continue();
   if(target.origin!=='https://api.mymemory.translated.net')return r.abort();
   calls++;assert.equal(req.method(),'GET');assert.equal(req.postData(),null);assert.equal(target.searchParams.get('q'),sentence);
   const value=mode==='valid'?expected:mode==='reversed'?'零件 AB-995 上的薄膜厚度為 30 mm。':'';
   return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({responseStatus:200,responseData:{translatedText:value}})});
  });
  const p=await ctx.newPage();await p.goto(url,{timeout:90000});
  // Real automatic upload; the injected synthetic model outcome waits until
  // the supported local language-pack activation is exercised by user click.
  await assertTestWorkflowState(p,'auto-start',true);
  await p.locator('#file').setInputFiles({name:'generated-PRIVATE.pdf',mimeType:'application/pdf',buffer:original});
  await p.locator('#document-actions').waitFor({state:'visible'});
  await openDocumentActions(p);
  if(mode==='unbranded')await expect(p.locator('#native-fallback-options')).toBeHidden();
  else await expect(p.locator('#native-fallback-options')).toBeVisible();
  assert.equal(await p.evaluate(()=>window.nativePrepares),0,'opening page or panel never downloads a language pack');
  if(!['disabled','unbranded'].includes(mode)){
   await p.locator('#native-fallback-enable').click();
   await expect(p.locator('#native-fallback-status')).toContainText(mode==='unavailable'?'未啟用':'已啟用');
  }
  await p.evaluate(()=>window.releaseInitialNativeFixture());
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='正文 1 / 1'||document.querySelector('#status').dataset.bad==='true',null,{timeout:65000});assert.equal(await p.locator('#count').textContent(),'正文 1 / 1',await p.locator('#status').textContent());
  await p.locator('#pdf-compare-stage[data-ready="true"]').waitFor({timeout:20000});
  const pixels=await p.evaluate(()=>['pdf-compare-before','pdf-compare-after'].map(id=>document.getElementById(id).toDataURL()));
  const event=p.waitForEvent('download',{timeout:25000});
  await p.locator('#save').click();
  const pdf=await PDFDocument.load(await readFile(await (await event).path()));
  const overlays=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
  assert.equal(pixels[0]!==pixels[1],mode==='valid',mode);
  assert.equal(overlays,mode==='valid'?1:0,mode);
  assert.equal(calls,0,'private document never attempts a public lookup');
  assert.equal(await p.evaluate(()=>window.nativePrepares),['valid','reversed'].includes(mode)?1:0);
  if(mode==='valid'){
   await expect(p.locator('#results')).toContainText(expected);
   const snapshotEvent=p.waitForEvent('download',{timeout:25000});
   await (await openAdvanced(p,'workspace-save')).click();
   const snapshot=await readFile(await (await snapshotEvent).path());
   const priorCalls=await p.evaluate(()=>window.nativeCalls);
   await p.locator('.remove').click();
   await p.locator('#file').setInputFiles({name:'generated-PRIVATE.pdf',mimeType:'application/pdf',buffer:driftBytes});
   await p.waitForFunction(()=>document.querySelector('#count').textContent==='正文 1 / 1'||document.querySelector('#status').dataset.bad==='true',null,{timeout:65000});
   assert.equal(await p.locator('#count').textContent(),'正文 1 / 1');
   await expect(p.locator('#results')).toContainText(expected);
   assert.ok(await p.evaluate(()=>window.nativeCalls)>priorCalls,'changed source edition must acquire its own draft');
   const beforeRestore=await p.evaluate(()=>window.nativeCalls);
   await p.locator('.remove').click();
   await p.locator('#workspace-open').setInputFiles({name:'generated.paperflow',mimeType:'application/octet-stream',buffer:snapshot});
   await expect(p.locator('#status')).toContainText('已讀回本機快照');
   await expect(p.locator('#results')).toContainText(expected);
   assert.equal(await p.evaluate(()=>window.nativeCalls),beforeRestore,'exact snapshot restoration does not infer a new reading');
   await p.locator('#pdf-compare-stage[data-ready="true"]').waitFor({timeout:20000});
   const restoredPixels=await p.evaluate(()=>['pdf-compare-before','pdf-compare-after'].map(id=>document.getElementById(id).toDataURL()));
   assert.notEqual(restoredPixels[0],restoredPixels[1]);
   const restoredEvent=p.waitForEvent('download',{timeout:25000});await p.locator('#save').click();
   const restoredPdf=await PDFDocument.load(await readFile(await (await restoredEvent).path()));
   assert.equal(restoredPdf.getPageCount(),1);
   assert.equal(restoredPdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0,1);
   assert.equal(calls,0,'changed source and restore remain private');
   // Restore an ordinary workspace with a stale quality-flagged body
   // candidate and a live existing local session. Old restore merely put it.
   await p.locator('.remove').click();
   await p.locator('#workspace-open').setInputFiles({name:'stale-quality.paperflow',mimeType:'application/octet-stream',buffer:staleSnapshot});
   await expect(p.locator('#status')).toContainText('已讀回本機快照');
   await expect(p.locator('#results')).toContainText(correctedTarget);
   assert.equal(await p.evaluate(()=>window.storedRepairCalls),1);
   await p.locator('#pdf-compare-stage[data-ready="true"]').waitFor({timeout:20000});
   const staleEvent=p.waitForEvent('download',{timeout:25000});await p.locator('#save').click();
   const fixedPdf=await PDFDocument.load(await readFile(await (await staleEvent).path()));
   assert.equal(fixedPdf.getPageCount(),1);
   assert.equal(fixedPdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0,1);
   assert.equal(calls,0,'stored repair has no outward transport');

  }
  if(mode==='disabled'){
   const held=await ctx.newPage();await held.goto(url,{timeout:90000});
   await held.locator('#workspace-open').setInputFiles({name:'stale-quality.paperflow',mimeType:'application/octet-stream',buffer:staleSnapshot});
   await expect(held.locator('#status')).toContainText('已讀回本機快照');
   assert.equal(await held.evaluate(()=>window.storedRepairCalls),0,'no new session on explicit restore');
   assert.equal(await held.evaluate(()=>window.nativeCalls),0);
   await held.locator('#pdf-compare-stage[data-ready="true"]').waitFor({timeout:20000});
   const heldEvent=held.waitForEvent('download',{timeout:25000});await held.locator('#save').click();
   const heldPdf=await PDFDocument.load(await readFile(await (await heldEvent).path()));
   assert.equal(heldPdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0,0,'untrusted stored candidate does not paint');
   assert.equal(calls,0);
  }
  await ctx.close();
 }
 console.log('mock Chrome-native prepares only on click, private preview/export supported, no public egress');
}finally{await browser?.close();server.closeAllConnections();server.close();}
