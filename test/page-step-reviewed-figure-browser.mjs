import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
const profile=process.argv[2]??'android-chromium',real=process.env.PAPERFLOW_PUBLIC_FIXTURE;
if(!real)throw Error('Set PAPERFLOW_PUBLIC_FIXTURE to the approved public PDF');
const file=await readFile(real);
const sha=createHash('sha256').update(file).digest('hex');
assert.equal(sha,'bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67');
const preview=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const server=createServer((q,s)=>{
 if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();
 s.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(preview).pipe(s);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 const ios=profile==='ios-webkit';
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{viewport:{width:1180,height:740}},serviceWorkers:'block'});
 const requests=[],workers=[],errors=[];let regionActive=false;
 await context.route(/^https?:/u,r=>{
  if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
  requests.push({phase:regionActive?'ROI':'page-preparation',method:r.request().method(),origin:new URL(r.request().url()).origin});return r.abort();
 });
 const page=await context.newPage();page.on('worker',x=>workers.push(x.url()));page.on('pageerror',x=>errors.push(x.message));
 await page.goto(url,{timeout:90000});
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 await (await openAdvanced(page,'page-step')).check();
 await page.locator('#file').setInputFiles({name:'public-endura.pdf',mimeType:'application/pdf',buffer:file});
 await page.locator('#go').click();
 await expect(page.locator('#count')).toHaveText('正文 1 / 18',{timeout:45000});
 await page.locator('#pdf-compare-open').click();
 const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"][data-render-path="direct"]');
 await expect(stage).toBeVisible({timeout:25000});

 const diff=await page.evaluate(()=>{
   const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after'),w=a.width,h=a.height;
   const p=a.getContext('2d').getImageData(0,0,w,h).data,q=b.getContext('2d').getImageData(0,0,w,h).data;
   const bounds=[333,188,591,237],anchor=[333,111,591,237];let figure=0,description=0,brandSymbol=0,artSlices=0;
   for(let i=0;i<p.length;i+=4){
    if(p[i]===q[i]&&p[i+1]===q[i+1]&&p[i+2]===q[i+2]&&p[i+3]===q[i+3])continue;
    const x=(i/4)%w,y=Math.floor(i/4/w);
    if(x>=anchor[0]&&x<anchor[2]&&y>=anchor[1]&&y<anchor[3])figure++;
    if(x>=bounds[0]&&x<bounds[2]&&y>=bounds[1]&&y<bounds[3])description++;
    if(x>=334&&x<408&&y>=113&&y<186)brandSymbol++;
    if(y>=80&&y<286&&((x>=248&&x<305)||(x>=622&&x<683)))artSlices++;
   }
   return {w,h,figure,description,brandSymbol,artSlices};
 });
 console.log(JSON.stringify({profile,sha,diff,requests,errors}));
 assert.equal(diff.brandSymbol,0);
 assert.equal(diff.artSlices,0);
 assert.equal(requests.length,0);
 assert.equal(errors.length,0);
 if(process.env.EXPECT_ORIGINAL_NO_FIGURE)assert.equal(diff.description,0);
 else assert.ok(diff.description>5000,'canonical page-step after-canvas must paint approved figure caption');
}finally{await browser?.close();server.close();}
