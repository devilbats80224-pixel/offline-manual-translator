import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
const profile=process.argv[2]??'android-chromium',real=process.env.PAPERFLOW_PUBLIC_FIXTURE;
const makeSource=async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.HelveticaBold);
 const p=doc.addPage([612,792]),color=rgb(.17,.30,.52);
 const draw=(text,x,y,size)=>p.drawText(text,{x,y,size,font,color});
 draw('VACUUM CHAMBER PM TECHNIQUE',155,566,18);
 draw('AMAT ENDURA PVD DEGAS',187,545,18);
 const left='CHAMBER 3',start=165,ordinal=start+font.widthOfTextAtSize(left,18)+.15;
 draw(left,start,525,18);draw('RD',ordinal,533,11);
 draw('GENERATION HEATER',ordinal+font.widthOfTextAtSize('RD',11)+4,525,18);
 draw('OBJECTIVE:',270,493,12);
 p.drawRectangle({x:154,y:507,width:270,height:2,color});
 return Buffer.from(await doc.save());
};
const file=real?await readFile(real):await makeSource();
const sha=createHash('sha256').update(file).digest('hex');
if(real)assert.equal(sha,'bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67');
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
 await page.locator('#file').setInputFiles({name:real?'public-endura.pdf':'synthetic-heading.pdf',mimeType:'application/pdf',buffer:file});
 await page.locator('#go').click();
 await expect(page.locator('#count')).toHaveText(real?'正文 1 / 18':'正文 1 / 1',{timeout:45000});
 await page.locator('#pdf-compare-open').click();
 const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"][data-render-path="direct"]');
 await expect(stage).toBeVisible({timeout:25000});
 await page.locator('#preview-more > summary').click();
 regionActive=true;
 await page.locator('#region-mode').click();
 const w0=workers.length;
 const originalData=()=>page.locator('#pdf-compare-before').evaluate(canvas=>canvas.toDataURL());
 const originalBefore=await originalData();
 const drag=async([x,y,w,h])=>{
  await stage.evaluate(e=>e.scrollIntoView({block:'center'}));
  const b=await stage.boundingBox(),left=b.x+x*b.width,top=b.y+y*b.height,right=left+w*b.width,bottom=top+h*b.height;
  if(profile==='android-chromium'){
   const cdp=await context.newCDPSession(page);
   try{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:left,y:top}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:right,y:bottom}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }finally{await cdp.detach();}
  }else{
   await page.mouse.move(left,top);await page.mouse.down();await page.mouse.move(right,bottom,{steps:5});await page.mouse.up();
  }
 };
 // The full title ends above the next glyph. Both tight reference boxes cross
 // the padded ascent of OBJECTIVE but stop short of any of its visible ink.
 const positive=real?[189/928,291/1200,560/928,152/1200]:[.235,.248,.61,438/1200-.248];

 await drag(positive);
 if(real&&process.env.PAPERFLOW_EXPECT_OLD_NEIGHBOR_REFUSAL==='1'){
  const bounds=await page.locator('#region-box').evaluate(el=>[el.style.left,el.style.top,el.style.width,el.style.height]);
  console.log(JSON.stringify({profile,digest:sha,input:positive,bounds,status:await page.locator('#region-status').textContent()}));
  await expect(page.locator('#region-status')).toContainText('框選切到原文的一部分');
  await expect(page.locator('#native-region-paint')).toBeHidden();
 }else{
 await expect(page.locator('#region-source'),await page.locator('#region-status').textContent()).toHaveValue(/CHAMBER 3RD GENERATION HEATER/u,{timeout:14000});
 await expect(page.locator('#region-status')).toContainText('同一頁原位');
 await expect(page.locator('#region-translation')).toHaveValue(/第 3 代加熱器/u);
 assert.doesNotMatch(await page.locator('#region-source').inputValue(),/OBJECTIVE/u);
 const canonicalText=await page.locator('#results pre[data-side=translation]').first().textContent();
 const regionText=await page.locator('#region-translation').inputValue();
 for(const line of regionText.split('\n'))assert.ok(canonicalText.split('\n').includes(line),'Each selected result must byte-match the canonical current-page translation');
 const result=await page.evaluate(([x,y,w,h])=>{
  const tile=document.getElementById('native-region-paint'),original=document.getElementById('pdf-compare-before');
  const a=original.getContext('2d').getImageData(0,0,tile.width,tile.height).data;
  const b=tile.getContext('2d').getImageData(0,0,tile.width,tile.height).data;
  const full=document.getElementById('pdf-compare-after').getContext('2d').getImageData(0,0,tile.width,tile.height).data;
  let delta=0,outside=0,fullParityMismatch=0;
  for(let i=0;i<b.length;i+=4)if(b[i+3]){
   const pixel=i/4,col=pixel%tile.width,row=Math.floor(pixel/tile.width);
   if(col<Math.floor(x*tile.width)||col>=Math.ceil((x+w)*tile.width)||row<Math.floor(y*tile.height)||row>=Math.ceil((y+h)*tile.height))outside++;
   if(b[i]!==full[i]||b[i+1]!==full[i+1]||b[i+2]!==full[i+2]||b[i+3]!==full[i+3])fullParityMismatch++;
   if(b[i]!==a[i]||b[i+1]!==a[i+1]||b[i+2]!==a[i+2])delta++;
  }
  return {delta,outside,fullParityMismatch,stage:document.getElementById('pdf-compare-stage').dataset.page};
 },positive);
 assert.ok(result.delta>50&&result.outside===0&&result.fullParityMismatch===0&&result.stage==='1',JSON.stringify(result));
 assert.equal(workers.length,w0,'Matching aligned preview must not start crop OCR or model');
 await page.locator('#region-undo').click();
 await expect(page.locator('#region-status')).toContainText('已還原框選畫面');
 await expect(page.locator('#native-region-paint')).toBeHidden();
 assert.equal(await originalData(),originalBefore,'undo leaves all original pixels unchanged');
 // Moving the same edge into visible neighbor ink must still refuse and not paint.
 await drag([positive[0],positive[1],positive[2],453/1200-positive[1]]);
 await expect(page.locator('#region-status')).toContainText('框選切到原文的一部分');
 await expect(page.locator('#native-region-paint')).toBeHidden();
 await drag([.275,.28,.12,.04]);
 await expect(page.locator('#region-status')).toContainText('框選切到原文的一部分');
 await expect(page.locator('#native-region-paint')).toBeHidden();
 // A true under-minimum drag must explain why nothing happened, not paint or time out.
 const widthBeforeTiny=(await stage.boundingBox()).width;
 await drag([.33,.30,6/widthBeforeTiny,.025]);
 await expect(page.locator('#region-status')).toContainText('框選範圍太小');
 await expect(page.locator('#native-region-paint')).toBeHidden();
 // The very next gesture must still work after a too-small physical drag.
 // This synthetic title has two pixels of vertically omitted opaque paper
 // in the original source row; it is not a relaxed clipped-character case.
 if(!real){
  const fringe=[.431,436/1200,.151,47/1200];
  await drag(fringe);
  await expect(page.locator('#region-status'),await page.locator('#region-status').textContent()).toContainText('同一頁原位');
  await expect(page.locator('#region-source')).toHaveValue('OBJECTIVE:');
  await expect(page.locator('#region-translation')).toHaveValue('目的：');
  const pixels=await page.evaluate(()=>{
   const layer=document.getElementById('native-region-paint'),box=document.getElementById('region-box'),{width:w,height:h}=layer;
   const [x,y,r,q]=[box.style.left,box.style.top,box.style.width,box.style.height].map(s=>parseFloat(s)/100);
   const scope=[Math.floor(x*w),Math.floor(y*h),Math.ceil((x+r)*w),Math.ceil((y+q)*h)];
   const read=id=>document.getElementById(id).getContext('2d').getImageData(0,0,w,h).data;
   const source=read('pdf-compare-before'),paint=read('native-region-paint'),full=read('pdf-compare-after');
   let changed=0,outside=0,mismatch=0;
   for(let i=0;i<paint.length;i+=4){
    if(paint[i+3]===0)continue;
    const px=i/4%w,py=(i/4/w)|0;
    if(px<scope[0]||px>=scope[2]||py<scope[1]||py>=scope[3])outside++;
    if(!paint.subarray(i,i+4).every((v,k)=>v===full[i+k]))mismatch++;
    if(!paint.subarray(i,i+4).every((v,k)=>v===source[i+k]))changed++;
   }
   return {changed,outside,mismatch};
  });
  assert.ok(pixels.changed>50&&pixels.outside===0&&pixels.mismatch===0,JSON.stringify(pixels));
  await page.locator('#region-undo').click();
  await expect(page.locator('#native-region-paint')).toBeHidden();
  assert.equal(await originalData(),originalBefore);
  assert.equal(workers.length,w0);
  console.log(JSON.stringify({crossFeature:'tiny-drag-then-opaque-fringe',profile,...pixels,undoExact:true}));
 }
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({profile,real:Boolean(real),page:1,digest:sha,ocrOrModelWorkerDelta:workers.length-w0,word:'3RD',samePageUndoExact:true,visibleNeighborRefused:true,clippedTitleRefused:true,...result}));
 }
}finally{await browser?.close();server.closeAllConnections();server.close();}
