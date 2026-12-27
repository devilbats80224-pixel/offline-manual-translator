import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile,mkdir,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced} from './open-advanced.mjs';
import {join} from 'node:path';
const html=process.env.PAPERFLOW_TEST_HTML,out=process.env.SOP_CAPTURE_DIR,expected=process.env.PAPERFLOW_TEST_SHA;
if(!html||!out||!/^[a-f0-9]{64}$/.test(expected??''))throw Error('Require exact current deployed package SHA and hosted capture directory');
const H=b=>createHash('sha256').update(b).digest('hex'),hash=createHash('sha256');
for await(const b of createReadStream(html))hash.update(b);assert.equal(hash.digest('hex'),expected);
await mkdir(out,{recursive:true});assert.deepEqual(await readdir(out),[]);
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.HelveticaBold);
const p=doc.addPage([612,792]),color=rgb(.17,.30,.52),draw=(text,x,y,size)=>p.drawText(text,{x,y,size,font,color});
draw('VACUUM CHAMBER PM TECHNIQUE',155,566,18);draw('AMAT ENDURA PVD DEGAS',187,545,18);
const left='CHAMBER 3',start=165,ordinal=start+font.widthOfTextAtSize(left,18)+.15;
draw(left,start,525,18);draw('RD',ordinal,533,11);draw('GENERATION HEATER',ordinal+font.widthOfTextAtSize('RD',11)+4,525,18);
draw('OBJECTIVE:',270,493,12);p.drawRectangle({x:154,y:507,width:270,height:2,color});
const original=Buffer.from(await doc.save()),captures=[];
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(html).pipe(s);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
try{for(const mobile of [false,true]){
 const mode=mobile?'mobile':'desktop',browser=await(mobile?webkit:chromium).launch();let context;
 try{context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1280,height:840}},serviceWorkers:'block',acceptDownloads:true});
 let outward=0;const errors=[];await context.route(/^https?:/,r=>{if(r.request().url()===origin&&r.request().isNavigationRequest())return r.continue();outward++;return r.abort();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));await page.goto(origin,{timeout:90000});
 async function shot(file,target,label){
  await target.scrollIntoViewIfNeeded();let b=await target.boundingBox();const v=page.viewportSize();assert.ok(b&&v);
  if(b.y<25||b.y+b.height>v.height-5){await target.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));b=await target.boundingBox();}
  if(await target.evaluate(el=>el.tagName==='LABEL')){b=await target.evaluate(el=>{const boxes=[...el.querySelectorAll('input')].map(n=>n.getBoundingClientRect()),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);for(let n=walker.nextNode();n;n=walker.nextNode()){if(!n.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(n);boxes.push(...r.getClientRects());}const a=boxes.filter(q=>q.width>0&&q.height>0);const x=Math.min(...a.map(q=>q.left)),y=Math.min(...a.map(q=>q.top));return{x,y,width:Math.max(...a.map(q=>q.right))-x,height:Math.max(...a.map(q=>q.bottom))-y};});assert.ok(b.width>25&&b.width<350,'exact input and actual text rectangles '+JSON.stringify(b));}
  assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=v.width+2&&b.y+b.height<=v.height+2,'visible callout '+file);
  await page.evaluate(({b,label})=>{const box=document.createElement('div');box.id='guide-callout';Object.assign(box.style,{position:'fixed',zIndex:'2147483647',pointerEvents:'none',boxSizing:'border-box',border:'3px solid #c92026',borderRadius:'6px',left:Math.max(0,b.x-2)+'px',top:Math.max(0,b.y-2)+'px',width:(b.width+4)+'px',height:(b.height+4)+'px'});const tag=document.createElement('span');Object.assign(tag.style,{position:'absolute',left:'0',top:b.y<28?'calc(100% + 2px)':'-22px',background:'#c92026',color:'#fff',font:'bold 12px sans-serif',padding:'2px 4px',whiteSpace:'nowrap'});tag.textContent=label;box.append(tag);document.body.append(box);},{b,label});
  const name=file+'-'+mode+'.png',png=await page.screenshot({scale:'css',animations:'disabled'});await page.evaluate(()=>document.getElementById('guide-callout')?.remove());assert.ok(png.length>9000);await writeFile(join(out,name),png,{flag:'wx'});
  captures.push({name,sha256:H(png),bytes:png.length,dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)],mode,control:{x:b.x,y:b.y,width:b.width,height:b.height}});
 }
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});await (await openAdvanced(page,'page-step')).check();
 await shot('05-page-step',page.locator('#page-step').locator('..'),'設定：逐頁翻譯');
 await openAdvanced(page,'auto-start');await shot('05-auto-start',page.locator('#auto-start').locator('..'),'設定：自動開始');
 await openAdvanced(page,'memory-enabled');await shot('06-memory',page.locator('#memory-enabled').locator('..'),'記憶：跨次保留');
 await openAdvanced(page,'public-auto');await shot('06-public',page.locator('#public-auto').locator('..'),'設定：公開查詢');assert.equal(outward,0);assert.deepEqual(errors,[]);continue;
 await page.locator('#file').setInputFiles({name:'synthetic-guide.pdf',mimeType:'application/pdf',buffer:original});await shot('01-start',page.locator('#go'),'① 開始翻譯');await page.locator('#go').click();await expect(page.locator('#count')).toHaveText('正文 1 / 1',{timeout:45000});
 await expect(page.locator('#results pre[data-side=translation]').first()).toContainText(/第 3 代加熱器/u);await shot('05-completion',page.locator('#count'),'核對：正文進度');await page.locator('#pdf-compare-open').click();const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"][data-render-path="direct"]');await expect(stage).toBeVisible({timeout:25000});
 await shot('02-preview',page.locator('#pdf-compare-range'),'② 原譯文對照');await shot('05-page',page.locator('#pdf-compare-page'),'核對：頁碼');await page.locator('#preview-more > summary').click();await shot('03-region',page.locator('#region-mode'),'③ 框選翻譯');await page.locator('#region-mode').click();
 await stage.evaluate(e=>e.scrollIntoView({block:'center'}));let b=await stage.boundingBox();let l=b.x+.20*b.width,t=b.y+.27*b.height,r=b.x+.80*b.width,d=b.y+.42*b.height;
 if(t<0||d>=await page.evaluate(()=>innerHeight)){await page.evaluate(v=>window.scrollBy(0,v-innerHeight*.5),(t+d)/2);b=await stage.boundingBox();l=b.x+.2*b.width;t=b.y+.27*b.height;r=b.x+.8*b.width;d=b.y+.42*b.height;}
 await page.mouse.move(l,t);await page.mouse.down();await page.mouse.move(r,d,{steps:4});await page.mouse.up();await expect(stage).toHaveAttribute('data-region-mask','true');await expect(page.locator('#region-status')).toContainText('框內顯示整份譯稿的同一畫面');
 await shot('03-region-result',page.locator('#region-undo'),'③ 還原原文');await page.locator('#region-undo').click();await page.locator('#pdf-compare-close').click();
 // Show the genuine export control and history setting, not a fabricated
 // successful PDF download. Product-specific physical acceptance remains separate.
 await shot('04-export',page.locator('#save'),'④ 下載譯稿');await page.locator('#history-options > summary').click();await shot('04-history',page.locator('#history-enabled'),'④ 本機紀錄');await openAdvanced(page,'reading');await shot('06-reading',page.locator('#reading'),'下載：中英對照');await shot('06-workspace',page.locator('#workspace-save'),'工作快照');await page.locator('#ocr-count').waitFor({state:'visible'});await shot('05-image-check',page.locator('#ocr-count'),'核對：圖片頁面進度');
 assert.equal(outward,0);assert.deepEqual(errors,[]);
 }finally{await context?.close();await browser.close();}
}}finally{await new Promise(r=>server.close(r));}
await writeFile(join(out,'capture.json'),JSON.stringify({schema:'translator-setup-actual-controls-v1',htmlSHA:expected,originalSHA:H(original),syntheticOnly:true,physicalPhone:false,outwardRequests:0,errors:0,verifiedTranslation:false,regionPreviewOnly:false,downloadNotClaimed:true,captures},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({captures:captures.length,htmlSHA:expected,syntheticOnly:true}));
