import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit',android=profile==='android-chromium';
const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const bytes=statSync(file).size;
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const target='蝕刻完成後，將這些晶圓移回晶圓盒。';
const key='paperflow.verified-automatic-sentences.v1';
async function make(title,marker){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([800,255]);
 pdf.setTitle(marker);
 p.drawText(title,{x:42,y:220,size:17,font});
 p.drawText(source,{x:42,y:155,size:15,font});
 return Buffer.from(await pdf.save());
}
const [one,two,foreign]=await Promise.all([
 make('AMAT P5000 PE-CVD SOP','first, uniquely hashed PDF'),
 make('AMAT P5000 PE-CVD operating procedures','second, unrelated PDF bytes'),
 make('AMAT P5000 Chamber A TEOS SOP','third, different equipment context'),
]);
assert.equal(one.equals(two),false);
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});createReadStream(file).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const link='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 const outside=[];
 await c.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===link?r.continue():(outside.push(r.request().method()),r.abort()));
 await c.addInitScript(()=>{
  const Native=Worker;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const value=m.type==='prepare'?true:m.text==='Safety check'?'安全檢查':m.text;
    queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 });
 let page=await c.newPage();
 async function translate(data){
  await page.goto(link,{timeout:90000});
  assert.equal(await page.locator('#memory-enabled').isChecked(),true);
  assert.equal(await page.locator('#repeat-enabled').isChecked(),false);
  await page.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:data});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  await page.waitForFunction(zh=>document.querySelector('#results pre[data-side=translation]')?.textContent.includes(zh),target,{timeout:15000});
 }
 await translate(one);
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)??'{}').rows?.length===1,key,{timeout:10000})
  .catch(cause=>{throw Error('the first finished PDF never wrote a verified reusable sentence',{cause});});
 const initial=await page.evaluate(k=>localStorage.getItem(k),key);
 const original=JSON.parse(initial);assert.equal(original.rows[0].translation,target);
 assert.equal(initial.includes(source),false,'raw source sentence must not be stored');
 assert.equal(initial.includes('fixture.pdf'),false);
 await page.close();page=await c.newPage();
 await translate(two);
 await page.waitForFunction(()=>document.querySelector('#progress').dataset.autoMemoryHits==='1',null,{timeout:10000});
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),initial,'repeat sentence should not add another row');
 await page.close();page=await c.newPage();
 await translate(foreign);
 assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0');
 assert.equal(outside.length,0,'the opted-in local sentence storage does not request the network');
 console.log('A second distinct PDF used the sentence saved after the first; a different module did not.');
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
