import {openUtility} from './open-advanced.mjs';
import {readVetted,replaceVettedAutomaticForCapacityTest} from './read-vetted-browser.mjs';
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
const key='automatic', slowInit=ios&&process.argv.includes('--slow-vetted-open'), firstOnly=process.argv.includes('--first-and-reopen-only');
const automaticRows=async page=>JSON.parse(await page.evaluate(readVetted,key)||'{}').rows??[];
const countRows=async (page,n)=>{const end=Date.now()+10000;let seen=null;while(Date.now()<end){seen=(await automaticRows(page)).length;if(seen===n)return;await new Promise(r=>setTimeout(r,150));}throw Error('Expected '+n+' durable verified rows; observed '+seen+'. Storage status: '+await page.locator('#memory-status').textContent());};
async function make(title,marker,{phrase=source,later=null}={}){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([800,255]);
 pdf.setTitle(marker);
 p.drawText(title,{x:42,y:220,size:17,font});
 p.drawText(phrase,{x:42,y:155,size:15,font});
 if(later){
  for(let i=2;i<=4;i++){
   const page=pdf.addPage([800,255]);
   page.drawText(i===4?later:'Page '+i+' reference information',{x:42,y:220,size:17,font});
   if(i===4)page.drawText(phrase,{x:42,y:155,size:15,font});
  }
 }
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
 await c.addInitScript(slowInit=>{
  // Exercise the transient first open in independently loaded tabs, including
  // the reopen that must reuse the already-written row.
  if(slowInit){
   const nativeOpen=IDBFactory.prototype.open;let delayed=false;
   IDBFactory.prototype.open=function(name,...args){
    const q=nativeOpen.call(this,name,...args);
    if(name==='paperflow-vetted-memory-v1'&&!delayed){
     delayed=true;
     window.syntheticFirstVettedOpenDelay=true;
     Object.defineProperty(q,'onsuccess',{set(fn){
      q.addEventListener('success',()=>setTimeout(()=>fn.call(q),2900),{once:true});
     }});
    }
    return q;
   };
  }
  const Native=Worker;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const value=m.type==='prepare'?true:m.text==='Safety check'?'安全檢查':m.text==='Prepare the sample for inspection.'?'準備大學進行檢查。':m.text;
    queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 },slowInit);
 let page=await c.newPage();
 let documentLoads=0;
 c.on('request',r=>{if(r.isNavigationRequest()&&r.url()===link)documentLoads++;});
 await page.goto(link,{timeout:90000});
 async function translate(data, expected=target){
  const removed=await page.locator('.remove').count();
  if(removed){
   assert.equal(removed,1,'every test starts with only the preceding fixture');
   await page.locator('.remove').click();
   await page.locator('.doc-tab').waitFor({state:'detached'});
  }
  assert.equal(await page.locator('#memory-enabled').isChecked(),true);
  await openUtility(page,'settings');await page.locator('#saved-results-enabled').uncheck();await page.locator('#settings-open').click();assert.equal(await page.locator('#repeat-enabled').isChecked(),false);
  await page.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:data});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  await page.waitForFunction(zh=>document.querySelector('#results pre[data-side=translation]')?.textContent.includes(zh),expected,{timeout:15000});
 }
 await translate(one);
 if(slowInit)assert.equal(await page.evaluate(()=>window.syntheticFirstVettedOpenDelay),true,'Expected to exercise a transient startup IndexedDB timeout');
 await countRows(page,1)
  .catch(cause=>{throw Error('the first finished PDF never wrote a verified reusable sentence',{cause});});
 const initial=await page.evaluate(readVetted,key);
 const original=JSON.parse(initial);assert.equal(original.rows[0].translation,target);
 // The real app must not add automatic authority for model-only or ambiguous
 // readings, even after the document finishes and durable storage is enabled.
 if(!firstOnly){
  await translate(await make('AMAT P5000 PE-CVD SOP','ambiguous UI operation',{phrase:'Press the Home button.'}),'AMAT');
  assert.equal(await page.evaluate(readVetted,key),initial,'ambiguous source must not promote');
  await translate(await make('AMAT P5000 PE-CVD SOP','wrong model-only sense',{phrase:'Prepare the sample for inspection.'}),'AMAT');
  assert.equal(await page.evaluate(readVetted,key),initial,'model-only or unrelated meaning must not promote');
  assert.doesNotMatch(await page.locator('#results').innerText(),/準備大學/u);
 }

 assert.equal(initial.includes(source),false,'raw source sentence must not be stored');
 assert.equal(initial.includes('fixture.pdf'),false);
 await page.close();page=await c.newPage();
 await page.goto(link,{timeout:90000});
 await translate(two);
 if(slowInit)assert.equal(await page.evaluate(()=>window.syntheticFirstVettedOpenDelay),true,'Expected to exercise a transient IndexedDB timeout after reopening');
 await page.waitForFunction(()=>document.querySelector('#progress').dataset.autoMemoryHits==='1',null,{timeout:10000}).catch(async cause=>{
  const hits=await page.locator('#progress').getAttribute('data-auto-memory-hits');
  throw Error(JSON.stringify({phase:'automatic memory after browser-tab reopen',expectedHits:1,actualHits:hits,durableRows:(await automaticRows(page)).length,memoryStatus:await page.locator('#memory-status').textContent()}),{cause});
 });
 assert.equal(await page.evaluate(readVetted,key),initial,'repeat sentence should not add another row');
 if(firstOnly){assert.equal(outside.length,0);console.log('First durable write and distinct-PDF reuse after close/reopen passed: '+profile);}
 if(!firstOnly){
 await translate(foreign);
 assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0');
 await countRows(page,2);
 const isolated=await page.evaluate(readVetted,key);
 // The enforced PDF goes beyond the old three-page equipment scope scan.
 await translate(await make('AMAT P5000 PE-CVD SOP','late alternate module invalidates reuse',{later:'P5000 Chamber A TEOS SOP'}));
 assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0','mixed manual must not reuse the cover module sentence');
 assert.equal(await page.evaluate(readVetted,key),isolated,'mixed manual must not write either');
 const phrase='Inspection procedure for the lid:', zh='上蓋的檢查步驟：';
 for(const [index,title] of ['TFT-LCD G5 TEL RIE-PC CHAMBER','KLA Tencor P15 Step Profilometer'].entries()){
  await translate(await make(title,'new family '+index,{phrase}),zh);
  assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0','another model must not borrow the exact same phrase');
  await countRows(page,index+3);
  await translate(await make(title,'different PDF with verified heading '+index,{phrase}),zh);
  await page.waitForFunction(()=>document.querySelector('#progress').dataset.autoMemoryHits==='1',null,{timeout:10000});
 }
 const rows=Array.from({length:240},(_,i)=>({key:i.toString(16).padStart(64,'0'),translation:'已驗證的測試譯句。'}));
 await page.evaluate(replaceVettedAutomaticForCapacityTest,JSON.stringify({version:1,rows}));
 await countRows(page,240);
 await page.reload({timeout:90000});
 await page.waitForFunction(()=>document.querySelector('#memory-count').textContent.includes('自動句庫已滿'),null,{timeout:10000}).catch(async cause=>{
  const rendered=await page.evaluate(()=>({
   enabled:document.querySelector('#memory-enabled')?.checked??null,
   ready:document.readyState,
   status:document.querySelector('#memory-status')?.textContent??null,
   count:document.querySelector('#memory-count')?.textContent??null
  }));
  let readTimer;
  try{
   const durable=await Promise.race([automaticRows(page).then(value=>value.length),
    new Promise(resolve=>{readTimer=setTimeout(()=>resolve('read-timed-out'),3000);})]).catch(error=>error.name);
   throw Error(JSON.stringify({phase:'capacity after reload',expectedDurableRows:240,actualDurableRows:durable,rendered}),{cause});
  }finally{clearTimeout(readTimer);}
 });
 assert.equal(documentLoads,3,'only initial load, explicit second-tab persistence proof and final capacity reload use a full HTML load');
 assert.equal(outside.length,0,'the opted-in local sentence storage does not request the network');
 console.log('Two additional equipment scopes saved and reused independent fixtures; mixed page-four modules neither used nor wrote phrases.');
 console.log('A second distinct PDF used the sentence saved after the first; a different module did not.');
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
