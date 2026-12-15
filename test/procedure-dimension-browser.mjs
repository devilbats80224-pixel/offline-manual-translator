import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit',android=profile==='android-chromium';
const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const bytes=statSync(file).size,pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
const page=pdf.addPage([740,350]);
page.drawText('Hold the pump at 40 °C for 15 minutes.',{x:45,y:285,font,size:17});
page.drawText('Transfer the wafers from the cassette into the empty load lock.',{x:45,y:230,font,size:17});
page.drawText('The film is 30 nm thick.',{x:45,y:175,font,size:17});
page.drawText('The flow rate is 2 mL/min.',{x:45,y:120,font,size:17});
const input=Buffer.from(await pdf.save());
const server=createServer((req,res)=>{
 if(req.url!=='/'||req.method!=='GET')return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':bytes});
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const link='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 await c.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===link?r.continue():r.abort());
 await c.addInitScript(()=>{
  const Native=Worker;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const value=m.type==='prepare'?true:m.text==='Safety check'?'安全檢查':
      /hold the pump/i.test(m.text)?'將幫浦維持在 15 °C，共 40 分鐘。':
      /transfer the wafers/i.test(m.text)?'將晶圓從真空裝載室移入晶圓盒。':
      /the flow rate is/i.test(m.text)?'流量為 '+(m.text.match(/QZXMNAB\d+CDXZQ/u)?.[0]??'2 mL/s')+'。':
      /the film is/i.test(m.text)?'薄膜厚度為 '+(m.text.match(/QZXMNAB\d+CDXZQ/u)?.[0]??'30 mm')+'。':m.text;
    queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 });
 const p=await c.newPage();
 await p.goto(link,{timeout:90000});
 await p.locator('#file').setInputFiles({name:'synthetic-pair-test.pdf',mimeType:'application/pdf',buffer:input});
 await p.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
 const zh=await p.locator('#results pre[data-side=translation]').first().textContent();
 assert.match(zh,/40\s*°C.*15\s*分鐘/u,'display must preserve the source value/unit pairs, not the injected wrong translation');
 assert.match(zh,/從晶圓盒移入空的真空裝載室/u,'original source and destination must not be swapped');
 assert.match(zh,/薄膜厚度為 30 nm/u,'exact printed nanometre symbol survives the guarded retry');
 assert.match(zh,/流量為 2 mL\/min/u,'compound flow rate survives the guarded retry and placement');
 assert.doesNotMatch(zh,/15\s*°C|從真空裝載室移入晶圓盒|30 mm/u,'the wrong synthetic outputs must not be displayed');
 await p.waitForFunction(()=>document.querySelector('#pdf-compare-stage').dataset.ready==='true',null,{timeout:20000});
 const image=await p.evaluate(()=>{const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');return a.width===b.width&&a.height===b.height&&a.toDataURL()!==b.toDataURL();});
 assert.equal(image,true,'both original and translated canvases must physically render');
 console.log('The browser kept value/unit and direction bound and painted the corrected output.');
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
