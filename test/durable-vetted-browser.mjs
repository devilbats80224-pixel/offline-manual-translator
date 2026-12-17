import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createServer} from 'node:http';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,expect} from '@playwright/test';
import {readVetted} from './read-vetted-browser.mjs';
const key='paperflow.private-corrections.v1',pass='The transparent cover remains in its original position.';
const zh='透明外蓋保持原位。',legacy=JSON.stringify({schema:'paperflow-corrections-v1',items:[{scope:'fab',source:pass,translation:zh}]});
const loop=createServer((q,r)=>{if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);});
await new Promise(ok=>loop.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+loop.address().port+'/';
const profile=await mkdtemp(resolve('dist/durable-vetted-profile-')),outside=[],errors=[];
let ctx;
const docs=[['routine-one.pdf','Vacuum Chamber PM Technique','真空腔室保養方法'],['routine-two.pdf','Vacuum Chamber Process Residue:','真空腔室製程殘留物'],['routine-three.pdf','AMAT Endura PVD Degas','PVD 除氣'],['routine-four.pdf','Chamber 3rd Generation Heater','腔室第 3 代加熱器'],['routine-five.pdf','New Procedure:','新版流程']];
async function payload([name,title],marker='initial',two=false){
 const doc=await PDFDocument.create();doc.setTitle(marker);const font=await doc.embedFont(StandardFonts.Helvetica);
 doc.addPage([700,320]).drawText(title,{x:45,y:200,font,size:18});
 if(two)doc.addPage([700,320]).drawText('OBJECTIVE:',{x:45,y:200,font,size:18});
 return {name,mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
}
const inputs=await Promise.all(docs.map((doc,i)=>payload(doc,'original '+i,i===4)));
const storeUpdate=async ([key,action])=>await new Promise((ok,no)=>{
 const q=indexedDB.open('paperflow-document-history-v1',1);
 q.onerror=()=>no(q.error);q.onsuccess=()=>{
  const d=q.result,t=d.transaction('docs','readwrite'),s=t.objectStore('docs'),g=s.get(key);
  g.onsuccess=()=>{if(action==='corrupt')s.put({...g.result,body:[null]},key);};
  t.oncomplete=()=>{d.close();ok();};t.onerror=()=>{d.close();no(t.error);};
 };
});
const open=async seed=>{
 ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']});
 await ctx.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===url?r.continue():(outside.push(r.request().method()),r.abort()));
 if(seed)await ctx.addInitScript(({key,legacy})=>{localStorage.setItem(key,legacy);localStorage.setItem('paperflow-unrelated-test-key','keep');},{key,legacy});
 await ctx.addInitScript(()=>{
  const Original=Worker;window.testInferencePosts=0;
  window.Worker=class extends Original{
   constructor(url,options){super(url,options);const post=this.postMessage;
    this.postMessage=(data,...rest)=>{if(options?.name?.startsWith('offline-translation')||data?.action==='recognize')window.testInferencePosts++;return post.call(this,data,...rest);};
   }
  };
 });
 const p=ctx.pages()[0];p.on('pageerror',e=>errors.push(e.message));await p.goto(url,{timeout:80000});
 await expect(p.locator('#memory-status')).toContainText('已讀回瀏覽器的本機詞句記憶',{timeout:8000});
 return p;
};
try{
 let p=await open(true);
 assert.equal(JSON.parse(await p.evaluate(readVetted,'corrections')).items[0].translation,zh);
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),legacy,'Original remains untouched after verified migration');
 await p.locator('#reference-tools > summary').click();
 await p.getByText('進階：指定現場術語',{exact:true}).click();
 const field=p.locator('#terms');
 await field.fill('vacuum chamber = 真空腔室');
 await field.press('Tab');
 await expect(p.locator('#memory-status')).toContainText('自訂術語已在本機保存');
 const g=await p.evaluate(readVetted,'glossary');
 const history=p.locator('#history-options');
 await history.locator(':scope > summary').click();
 await expect(p.locator('#history-enabled')).toBeChecked();
 await p.locator('#file').setInputFiles(inputs);
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(5,{timeout:25000});
 await p.locator('.doc-tab').filter({hasText:'routine-five.pdf'}).click();
 await p.locator('#pdf-compare-page').selectOption('2');
 await expect(p.locator('#pdf-compare-stage')).toHaveAttribute('data-page','2');
 await p.locator('#history-list').getByRole('button',{name:/^routine-five\.pdf/u}).click();
 await expect(p.locator('#history-reading')).toContainText('上次看到第 2 頁');
 await ctx.close();ctx=null;p=await open(false);
 assert.equal(await p.locator('#terms').inputValue(),'vacuum chamber = 真空腔室');
 assert.equal(await p.evaluate(readVetted,'glossary'),g);
 assert.equal(JSON.parse(await p.evaluate(readVetted,'corrections')).items[0].translation,zh);
 await p.locator('#history-options > summary').click();
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(5);
 for(const [name,_english,translation] of docs){
  await p.locator('#history-list').getByRole('button',{name:new RegExp('^'+name)}).click();
  await expect(p.locator('#history-reading')).toContainText(translation);
 }
 await p.locator('#history-list').getByRole('button',{name:/^routine-five\.pdf/u}).click();
 await expect(p.locator('#history-reading')).toContainText('上次看到第 2 頁');
 const noWorker=await p.evaluate(()=>window.testInferencePosts);
 await p.locator('#file').setInputFiles(inputs[4]);
 await expect(p.locator('.doc-tab[data-history-restored=true]')).toHaveCount(1);
 await expect(p.locator('#pdf-compare-stage')).toHaveAttribute('data-page','2');
 assert.equal(await p.evaluate(()=>window.testInferencePosts),noWorker,'exact source reopen must not start OCR or model workers for these native PDFs');
 await p.locator('.remove').click();
 await p.locator('#file').setInputFiles(await payload(docs[4],'changed bytes',true));
 await expect(p.locator('.doc-tab[data-stage=ready]')).toHaveCount(1);
 await expect(p.locator('.doc-tab[data-history-restored=true]')).toHaveCount(0);
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(6);
 await p.locator('.remove').click();
 await p.locator('#reference-tools > summary').click();
 await p.getByText('進階：指定現場術語',{exact:true}).click();
 await p.locator('#terms').fill('vacuum chamber = 真空工作腔');
 await p.locator('#terms').press('Tab');await expect(p.locator('#memory-status')).toContainText('自訂術語已在本機保存');
 await p.locator('#file').setInputFiles(inputs[4]);
 await expect(p.locator('.doc-tab[data-stage=ready]')).toHaveCount(1);
 await expect(p.locator('.doc-tab[data-history-restored=true]')).toHaveCount(0);
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(7);
 const corrupt=await p.locator('#history-list button[data-history-key]').last().getAttribute('data-history-key');await p.evaluate(storeUpdate,[corrupt,'corrupt']);
 await p.reload({timeout:80000});
 await p.locator('#history-options > summary').click();
 await expect(p.locator('#history-count')).toContainText('1 筆損壞');
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(6);
 p.on('dialog',d=>d.accept());await p.locator('#history-clear').click();
 await expect(p.locator('#history-status')).toContainText('已清除文件紀錄');
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(0);
 await p.locator('#memory-clear').evaluate(el=>el.click());await expect(p.locator('#memory-status')).toContainText('已清除本機');
 assert.equal((await p.evaluate(readVetted)).cleared,true);
 assert.equal(await p.evaluate(()=>localStorage.getItem('paperflow-unrelated-test-key')),'keep');
 await p.evaluate(({key,legacy})=>localStorage.setItem(key,legacy),{key,legacy});
 await ctx.close();ctx=null;p=await open(false);
 assert.equal((await p.evaluate(readVetted)).cleared,true);
 assert.equal(await p.evaluate(readVetted,'corrections'),'');
 assert.equal(await p.evaluate(readVetted,'glossary'),'');
 await p.locator('#history-options > summary').click();
 await expect(p.locator('#history-list button[data-history-key]')).toHaveCount(0);
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({browserRestart:true,migratedOriginalPreserved:true,durableGlossary:true,tombstoneNoResurrection:true,unrelatedKeyPreserved:true,distinctHistory:5,exactReuseNoWorkers:true,changedFileAndRecipeDoNotReuse:true,clearAcrossRestart:true,outsideRequests:0}));
}finally{await ctx?.close();loop.closeAllConnections();loop.close();await rm(profile,{recursive:true,force:true});}
