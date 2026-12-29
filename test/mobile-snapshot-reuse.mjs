import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const ios=process.argv[2]==='ios-webkit', engine=ios?webkit:chromium;
const html='dist/維修手冊_離線翻譯.html';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':statSync(html).size});
 createReadStream(html).pipe(res);
});
server.listen(0,'127.0.0.1'); await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser,phase='啟動瀏覽器';
try{
 browser=await engine.launch({headless:true,...(!ios&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const context=await browser.newContext({...devices[ios?'iPhone 13':'Pixel 7'],serviceWorkers:'block'});
 let external=0;
 await context.route(/^https?:/u,r=>{
  if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
  external++;return r.abort();
 });
 const page=await context.newPage();
 await page.goto(url,{timeout:45000});
 phase='建立不含手冊資料的兩頁測試原件與快照';
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 const png=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=100;c.height=40;
  c.getContext('2d').fillRect(0,0,50,20);return c.toDataURL();
 });
 const art=await doc.embedPng(png);
 const texts=['Coil','Degas Heater'];
 for(const source of texts){
  const p=doc.addPage([400,260]);p.drawText(source,{x:30,y:220,font,size:14});
  p.drawImage(art,{x:30,y:90,width:110,height:45});
 }
 const original=Buffer.from(await doc.save());
 const settings=await page.locator('#terms').inputValue();
 const preset=await page.locator('#profile').inputValue();
 // The scope is automatic in normal use. Set only the isolated legacy fixture
 // profile explicitly to test exact prior snapshot compatibility.
 await page.locator('#profile').evaluate(el=>{el.value='fab';el.dispatchEvent(new Event('change'));});
 const glossary=await page.locator('#terms').inputValue();
 assert.ok(settings.length&&preset);
 const pages=i=>'PDF 第 '+(i+1)+' 頁';
 const body=texts.map((source,i)=>({label:pages(i),lines:[source],result:[['線圈','除氣加熱器'][i]],review:false,caution:false}));
 const images=texts.map((_,i)=>({label:pages(i)+' · 圖片辨識待校（1 段）',lines:['Sample label'],result:['圖字範例 '+(i+1)],review:true,caution:false}));
 const repairs=[{page:2,box:{x:.1,y:.2,w:.2,h:.2},source:'Example',translation:'保留框選補譯'}];
 const header=Buffer.from(JSON.stringify({schema:'paperflow-workspace-v1',preset:'fab',glossary,jobs:[{
  name:'sample.pdf',mime:'application/pdf',bytes:original.length,sections:body,imageSections:images,
  glossary,imageGlossary:glossary,repairs,
 }]}));
 const prefix=Buffer.alloc(4);prefix.writeUInt32BE(header.length);
 const file={name:'sample.paperflow',mimeType:'application/octet-stream',buffer:Buffer.concat([prefix,header,original])};
 phase='確認預設同檔暫存並匯入舊版完整快照';
 assert.equal(await page.locator('#repeat-enabled').isChecked(),true);
 await page.locator('#workspace-open').setInputFiles(file,{timeout:15000});
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('已加入 1 份同檔快速再開'),null,{timeout:15000,polling:200});
 phase='在新分頁上以原 PDF 驗正文、圖字和補譯重用';
 await page.close();
 const fresh=await context.newPage();let workers=0;
 fresh.on('worker',()=>workers++);
 await fresh.goto(url,{timeout:45000});
 await fresh.locator('#profile').evaluate(el=>{el.value='fab';el.dispatchEvent(new Event('change'));});
 await fresh.locator('#file').setInputFiles({name:'renamed-but-identical.pdf',mimeType:'application/pdf',buffer:original},{timeout:15000});
 await fresh.waitForFunction(()=>document.querySelector('#status').textContent.includes('已沿用這份原檔'),null,{timeout:15000,polling:200});
 assert.equal(await fresh.locator('#results section').count(),2);
 assert.match(await fresh.locator('#ocr-results').textContent(),/圖字範例 2/u);
 assert.match(await fresh.locator('#repair-results').textContent(),/保留框選補譯/u);
 assert.equal(workers,0,'快路不應啟動 OCR／翻譯 worker');
 assert.equal(external,0,'不應傳出任何文件資料或查詢');
 console.log('兩頁正文、圖字與框選補譯從原檔重選後讀回；無新 worker 或網路查詢。');
}catch(error){
 throw Error('同檔快照驗收：失敗步驟「'+phase+'」；預期快照完成後原檔可直接讀回；實際原因：'+error.message,{cause:error});
}finally{await browser?.close();server.closeAllConnections();await new Promise(done=>server.close(done));}
