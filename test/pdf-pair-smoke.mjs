import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
import {PDFDocument,rgb} from 'pdf-lib';

const file=process.env.PAIR_TEST_HTML??'dist/維修手冊_離線翻譯.html',size=(await stat(file)).size;
const appPath='/offline-manual-translator/';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!==appPath){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+appPath;
let browser;
const requests=[],errors=[];
async function fixture(name, colors, size=[320,480]){
 const pdf=await PDFDocument.create();
 for(const c of colors){
  const p=pdf.addPage(size);p.drawRectangle({x:0,y:0,width:size[0],height:size[1],color:rgb(...c)});
 }
 return {name,mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.route(/^https?:/u,r=>{
  if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
  requests.push(r.request().method()+' '+r.request().url());return r.abort();
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{timeout:90000});
 const root=page.locator('#finished-pair');
 assert.equal(await root.count(),1,'legacy PDF-pair reader retained for compatibility only');assert.equal(await root.isVisible(),false);
 assert.equal(await root.evaluate(x=>!x.open&&Boolean(document.querySelector('#file').compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING)),true,'automatic upload must come first, and the existing-file comparison stays collapsed');
 await page.locator('#compare-existing').click();assert.equal(await root.isVisible(),true);
 await expect(root.locator('summary')).toContainText('不翻譯');
 if(!await root.evaluate(e=>e.open))await root.locator('summary').click();
 const src=await fixture('原文.pdf',[[1,0,0],[0,1,0]]),zh=await fixture('譯文.pdf',[[0,0,1],[1,1,0]]);
 await ctx.setOffline(true);
 await page.locator('#pair-source').setInputFiles(src);
 await page.locator('#pair-translation').setInputFiles(zh);
 await page.locator('#pair-open').click();
 const stage=page.locator('#pair-stage');
 await expect(stage).toHaveAttribute('data-ready','true',{timeout:20000});
 const sample=()=>page.evaluate(()=>['pair-before','pair-after'].map(id=>Array.from(document.getElementById(id).getContext('2d').getImageData(8,8,1,1).data)));
 assert.deepEqual(await sample(),[[255,0,0,255],[0,0,255,255]]);
 await page.locator('#pair-page').selectOption('2');
 await expect(page.locator('#pair-status')).toContainText('第 2 頁，共 2 頁');
 assert.deepEqual(await sample(),[[0,255,0,255],[255,255,0,255]]);
 await page.locator('#pair-range').focus();
 await page.keyboard.press('Home');
 await expect(stage).toHaveCSS('--pair-split','0%');
 // A real user scrolls to the rendered stage before dragging or clicking.
 // Focusing the range can leave the click point offscreen on taller mobile layouts.
 await stage.evaluate(el=>el.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'}));
 const bounds=await stage.boundingBox();
 assert.ok(bounds,'the rendered PDF pair stage must have geometry');
 const click={x:bounds.x+Math.round(bounds.width*0.75),y:bounds.y+30};
 assert.equal(await stage.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),click),true,
  'the native pointer must hit the visible PDF pair stage');
 await page.mouse.click(click.x,click.y);
 await expect(stage).toHaveCSS('--pair-split','75%');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.locator('#queue li').count(),0,'pair must not enter translation queue');

 await page.locator('#pair-translation').setInputFiles(await fixture('頁數不同.pdf',[[1,1,0]]));
 await page.locator('#pair-open').click();
 await expect(page.locator('#pair-status')).toContainText('頁數不同');
 await expect(stage).toHaveAttribute('data-ready','false');
 await page.locator('#pair-translation').setInputFiles(await fixture('尺寸不同.pdf',[[1,1,0],[0,0,0]],[480,320]));
 await page.locator('#pair-open').click();
 await expect(page.locator('#pair-status')).toContainText('尺寸或方向不同');
 await expect(stage).toHaveAttribute('data-ready','false');
 await page.locator('#pair-translation').setInputFiles({name:'壞檔.pdf',mimeType:'application/pdf',buffer:Buffer.from('not PDF')});
 await page.locator('#pair-open').click();
 await expect(page.locator('#pair-status')).toContainText('無法開啟 PDF');
 await expect(stage).toHaveAttribute('data-ready','false');
 await page.locator('#pair-translation').setInputFiles(zh);
 await page.locator('#pair-open').click();
 await expect(stage).toHaveAttribute('data-ready','true');
 await page.locator('#compare-existing').click();
 await expect(root).toBeHidden();
 await expect(stage).toHaveAttribute('data-ready','false');
 assert.equal(await page.locator('#pair-source').evaluate(e=>e.files.length),0);
 assert.equal(await page.locator('#pair-translation').evaluate(e=>e.files.length),0);
 assert.deepEqual(requests,[],'offline PDFs must not transfer');
 assert.deepEqual(errors,[]);
 console.log('Finished PDF pair: mobile synchronized view, actual PDF pixels, mismatch refusal, zero requests');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

// The same clean Chromium run also verifies source-positioned PDF underlines.
await import("./pdf-inplace-style-smoke.mjs");
