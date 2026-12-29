import {chromium,expect} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const W=1200,H=330;
const src='A.4 After the measurement recipe and measurement position are configured, verify that the measurement path must not cross any vertical steps taller than 125.5 nm.';
const excluded=src.replace('taller than','at least');
const expected='A.4 設定好量測配方及位置後，請確認量測路徑不得越過任何高度超過 125.5 nm 的垂直階差。';
const document=await PDFDocument.create();
const font=await document.embedFont(StandardFonts.Helvetica);
for(const row of [src,excluded]){
 const page=document.addPage([W,H]);
 page.drawText(row,{x:61,y:260,font,size:13});
 page.drawRectangle({x:70,y:96,width:110,height:50,color:rgb(.11,.39,.68)});
 page.drawLine({start:{x:197,y:91},end:{x:310,y:107},thickness:2,color:rgb(.18,.4,.28)});
}
const fixture=Buffer.from(await document.save());
const original={name:'scan-step-height-fixture.pdf',mimeType:'application/pdf',buffer:fixture};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const context=await browser.newContext({offline:true,acceptDownloads:true,serviceWorkers:'block'});
 const request=[];await context.route(/^https?:/u,r=>{request.push(r.request().method());return r.abort();});
 const page=await context.newPage();
 await page.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await page.locator('#file').setInputFiles(original);
 await expect(page.locator('#count')).toHaveText('正文 2 / 2',{timeout:80000});
 console.log('closed scan source recognized during actual embedded model translation');
 await expect(page.locator('#results section').first()).toContainText(expected);
 // Compare the actual draw operations' RGB outputs; the unrelated art must be
 // unchanged even after exporting and opening the exact PDF from the download.
 const pixels=ids=>page.evaluate(ids=>{
   const [bef,aft]=ids.map(id=>document.getElementById(id));
   if(bef.width!==aft.width||bef.height!==aft.height)return null;
   const x=bef.getContext('2d').getImageData(0,0,bef.width,bef.height).data;
   const y=aft.getContext('2d').getImageData(0,0,aft.width,aft.height).data;
   let changed=0,changedText=0,art=0;
   for(let i=0;i<x.length;i+=4){
    if(x[i]===y[i]&&x[i+1]===y[i+1]&&x[i+2]===y[i+2]&&x[i+3]===y[i+3])continue;
    changed++;const xx=(i/4)%bef.width/bef.width,yy=Math.floor(i/4/bef.width)/bef.height;
    if(xx>.04&&xx<.92&&yy>.14&&yy<.34)changedText++;
    if(xx<.30&&yy>.52&&yy<.78)art++;
   }
   return {changed,changedText,art};
 },ids);
 const verifyView=async(ids,n,label)=>{
  const r=await pixels(ids);assert.ok(r,label+' identical canvas dimensions');
  if(n===1){
   assert.ok(r.changedText>100,label+' actual translated text must paint in original band: '+JSON.stringify(r));
   assert.equal(r.art,0,label+' unrelated figure pixels must be preserved');
  }else assert.equal(r.changed,0,label+' unsupported inclusive bound retains every original pixel');
  return r;
 };
 const imageReady=(group,n)=>page.waitForFunction(([id,page])=>{
  const s=document.getElementById(id);
  return s.dataset.ready==='true'&&s.dataset.page===String(page)&&
     (id==='pair-stage'||s.dataset.imagesReady==='true');
 },[group,n],{timeout:45000});
 await imageReady('pdf-compare-stage',1);
 const preview1=await verifyView(['pdf-compare-before','pdf-compare-after'],1,'cold preview');
 await page.locator('#pdf-compare-page').selectOption('2');await imageReady('pdf-compare-stage',2);
 const preview2=await verifyView(['pdf-compare-before','pdf-compare-after'],2,'cold preview');
 console.log('actual preview:',JSON.stringify({preview1,preview2}));
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:55000}),page.locator('#save').click()]);
 const bytes=await readFile(await download.path());
 assert.equal((await PDFDocument.load(bytes)).getPageCount(),2);
 // The pair reader independently reopens original and export bytes; direct
 // preview caches or reading text cannot discharge this assertion.
 assert.equal(await page.locator('#finished-pair').isVisible(),false,'two-file comparison stays closed until requested');await page.locator('#compare-existing').click();assert.equal(await page.locator('#finished-pair').isVisible(),true,'two-file comparison is reachable through the actual chooser action');
 await page.locator('#pair-source').setInputFiles(original);
 await page.locator('#pair-translation').setInputFiles({name:'candidate-output.pdf',mimeType:'application/pdf',buffer:bytes});
 await page.locator('#pair-open').click();
 await expect(page.locator('#pair-stage')).toHaveAttribute('data-ready','true',{timeout:25000});
 const export1=await verifyView(['pair-before','pair-after'],1,'export readback');
 await page.locator('#pair-page').selectOption('2');
 await expect(page.locator('#pair-status')).toContainText('第 2 頁，共 2 頁');
 const export2=await verifyView(['pair-before','pair-after'],2,'export readback');
 assert.deepEqual(request,[]);
 console.log(JSON.stringify({scope:'actual packaged offline app with two synthetic PDFs pages, exact preview and independent export readback',preview1,preview2,export1,export2,externalRequests:request.length}));
}finally{await browser.close();}
