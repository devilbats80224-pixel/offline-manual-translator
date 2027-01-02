import {openUtility} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFDict,PDFName,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
const profile=process.argv[2]??'desktop';
const sentence='The layer is 30 nm thick on part AB-995.';
const expected='零件 AB-995 上的薄膜厚度為 30 nm。';
const unknown='The credential check rejected sample F-49.';
const makePdf=async mixed=>{const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([700,300]);page.drawText(sentence,{font,size:13,x:40,y:240});if(mixed)page.drawText(unknown,{font,size:13,x:40,y:175});return Buffer.from(await doc.save());};
const original=await makePdf(true),complete=await makePdf(false),altered=Buffer.concat([original,Buffer.from('\n% different\n')]);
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
 for(const mode of ['valid','mixed-valid','changed','no-hit','reversed','opt-out','legacy-off']){
  const accepted=['valid','legacy-off'].includes(mode),mixedAccepted=mode==='mixed-valid',qualified=accepted||mixedAccepted,input=accepted?complete:mode==='changed'?altered:original,sha=createHash('sha256').update(accepted?complete:original).digest('hex');
  const ctx=await browser.newContext({...profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
  await ctx.addInitScript(({d,profile})=>{
   if(profile!=='desktop')window.Translator={availability(){throw Error('mobile cannot activate native pack');}};
   const hash=crypto.subtle.digest.bind(crypto.subtle);
   crypto.subtle.digest=async(...args)=>{
    const result=await hash(...args),hex=Array.from(new Uint8Array(result),b=>b.toString(16).padStart(2,'0')).join('');
    return hex===d?Uint8Array.from('5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630'.match(/.{2}/g),h=>parseInt(h,16)).buffer:result;
   };
   const send=Worker.prototype.postMessage;
   Worker.prototype.postMessage=function(m,...a){
    // This boundary scenario mocks deterministic model failure, not inference
    // health (covered by its own mandatory compiled worker suite). Mock the
    // matching prepare handshake to avoid decoding the full pack per context.
    if(m?.type==='prepare'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:true}})));return;}
    if(m?.type==='translate'){const text=m.text==='Safety check'?'安全檢查':'unverified word sequence',value=Object.hasOwn(m,'nativeScope')?{text,exactNativeAction:false}:text;queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value}})));return;}
    if(m?.type==='translate-batch'){const native=Object.hasOwn(m,'nativeScopes'),value=m.sources.map(source=>{const text=source==='Safety check'?'安全檢查':'unverified word sequence';return native?{text,exactNativeAction:false,provisional:true}:{ok:true,target:text};});queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value}})));return;}
    return send.call(this,m,...a);
   };
  },{d:sha,profile});
  let calls=0;
  await ctx.route(/^https?:/u,async r=>{
   const req=r.request(),target=new URL(req.url());
   if(req.isNavigationRequest()&&req.url()===url)return r.continue();
   if(target.origin!=='https://api.mymemory.translated.net')return r.abort();
   calls++;assert.equal(req.method(),'GET');assert.equal(req.postData(),null);assert.equal(target.searchParams.get('q'),sentence);
   const value=qualified?expected:mode==='reversed'?'零件 AB-995 上的薄膜厚度為 30 mm。':'';
   return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({responseStatus:200,responseData:{translatedText:value}})});
  });
  if(mode==='legacy-off')await ctx.addInitScript(()=>{localStorage.setItem('paperflow.public-sentence-translation.v1.enabled','off');localStorage.setItem('paperflow.verified-public-catalog.v1.auto.enabled','off');});
  const p=await ctx.newPage();await p.goto(url,{timeout:90000});
  const backup=p.locator('#public-sentence-enable');
  await expect(backup).toBeChecked();
  await expect(backup).toBeHidden();
  assert.equal(await p.locator('#public-auto').isChecked(),true,'Automatic lookup is a basic workflow');
  if(mode==='legacy-off'){await p.reload({timeout:90000});await expect(backup).toBeChecked();assert.equal(await p.locator('#public-auto').isChecked(),true);}
  if(mode==='opt-out')await p.locator('#public-auto').evaluate(x=>x.checked=false);
  if(profile!=='desktop')await expect(p.locator('#native-fallback-options')).toBeHidden();
  await p.locator('#file').setInputFiles({name:'generated-fallback.pdf',mimeType:'application/pdf',buffer:input});
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='正文 1 / 1'||document.querySelector('#status').dataset.bad==='true',null,{timeout:65000});assert.equal(await p.locator('#count').textContent(),'正文 1 / 1',await p.locator('#status').textContent());
  await p.locator('#pdf-compare-stage[data-ready="true"]').waitFor({timeout:20000});
  const pixels=await p.evaluate(()=>['pdf-compare-before','pdf-compare-after'].map(id=>document.getElementById(id).toDataURL()));
  if(mixedAccepted)await p.waitForFunction(()=>{try{const e=JSON.parse(document.getElementById('count')?.dataset.ordinaryVisualPageEvidence??'null');return Array.isArray(e)&&e.some(x=>x.page===1&&x.rendered===true&&x.partial!==true&&x.bodyTranslationMissing?.length===1&&x.bodyUnresolved?.length===1);}catch{return false;}},null,{timeout:25000});
  const event=p.waitForEvent('download',{timeout:25000}).then(download=>({download}),cause=>({cause}));
  await p.locator('#save').click();
  const held=p.waitForFunction(()=>document.querySelector('#save')?.dataset.exportStage==='visual-draft-frame-held'&&document.querySelector('#status')?.dataset.bad==='true',null,{timeout:25000}).then(()=>({held:true}),cause=>({cause}));
  const outcome=await Promise.race([event,held]);
  if(!outcome.download){
   const state=await p.locator('#save').evaluate(e=>{
    const closed=x=>typeof x==='string'&&/^[a-z0-9-]{1,90}$/u.test(x)?x:null;
    const result={stage:closed(e.dataset.exportStage),failure:closed(e.dataset.exportFailure),disabled:e.disabled,previewReady:document.querySelector('#pdf-compare-stage')?.dataset.ready==='true',bad:document.querySelector('#status')?.dataset.bad==='true'};
    try{const evidence=JSON.parse(document.getElementById('count')?.dataset.ordinaryVisualPageEvidence??'null'),fields=['bodyTranslationMissing','bodyReadingHeld','bodyRequiredReadingCorrections','imageReadingHeld','imageRequiredReadingCorrections','bodyUnresolved','imageUnresolved','bodyPlacementMissing','imagePlacementMissing'];if(Array.isArray(evidence))result.pageHolds=evidence.map(e=>({page:e.page,rendered:e.rendered===true,partial:e.partial===true,imagesHeld:e.imageReviewHeld===true,counts:Object.fromEntries(fields.filter(k=>Array.isArray(e[k])&&e[k].length).map(k=>[k,e[k].length]))}));}catch{}
    return result;
   });
   // A refusal has no qualified translated rows. It need not manufacture
   // a 'translation' download of an unchanged original to pass CI. The
   // actual held status must identify missing/unresolved content; accepted
   // sentences still require a real downloaded preview with its overlay.
   if(accepted||!outcome.held||!state.pageHolds?.some(e=>e.counts.bodyTranslationMissing>0&&e.counts.bodyUnresolved>0))throw Error('Public sentence actual Save download missing: '+JSON.stringify({mode,profile,...state}),{cause:outcome.cause});
  }else{
   assert.equal(mixedAccepted,false,'not a complete document: a single approved public sentence must not bypass the explicit source hold');
   const pdf=await PDFDocument.load(await readFile(await outcome.download.path()));
   const overlays=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
   assert.equal(overlays,accepted?1:0,mode);
  }
  assert.equal(pixels[0]!==pixels[1],qualified,mode);
  assert.equal(calls,['changed','opt-out'].includes(mode)?0:1,mode);
  if(qualified)await expect(p.locator('#results')).toContainText(expected);
  await ctx.close();
 }
 console.log('mock public GET is limited to exact eligible sentence; accepted preview/export, refusal stays original');
}finally{await browser?.close();server.closeAllConnections();server.close();}
