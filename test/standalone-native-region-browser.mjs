import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced,setTestWorkflowState} from './open-advanced.mjs';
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
 await setTestWorkflowState(page,'page-step',true);
 await page.locator('#file').setInputFiles({name:real?'public-endura.pdf':'synthetic-heading.pdf',mimeType:'application/pdf',buffer:file});
 await page.locator('#go').click();
 await expect(page.locator('#count')).toHaveText(real?'正文 1 / 18':'正文 1 / 1',{timeout:45000});
 await page.locator('#pdf-compare-open').click();
 const first=page.locator('#results pre[data-side=translation]').first();
 await expect(first).toContainText(/第 3 代加熱器/u);
 await expect(page.locator('#results pre[data-side=source]').first()).toContainText(/CHAMBER 3RD GENERATION HEATER/u,{useInnerText:false});
 const stage=page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"][data-render-path="direct"]');
 await expect(stage).toBeVisible({timeout:25000});
 await stage.evaluate(e=>e.scrollIntoView({block:'center'}));
 const snap=()=>stage.screenshot({scale:'css',animations:'disabled'});
 const canvasBytes=()=>stage.evaluate(e=>Array.from(e.querySelectorAll('canvas'),c=>c.toDataURL()));
 const sourceBytes=await canvasBytes();
 // Hold viewport, stage and raster sampling constant. Turn only the trusted
 // already rendered comparison canvas on or off to get independent references.
 const after=page.locator('#pdf-compare-after');
 async function reference(whole){
  const previous=await after.evaluate((el,show)=>{
   const state=[el.style.visibility,el.style.clipPath];
   el.style.visibility=show?'visible':'hidden';el.style.clipPath='inset(0)';
   return state;
  },whole);
  try{return await snap();}
  finally{await after.evaluate((el,[v,c])=>{el.style.visibility=v;el.style.clipPath=c;},previous);}
 }
 
 regionActive=true;
 const w0=workers.length;
 let downloads=0;page.on('download',()=>downloads++);
 const openMode=()=>page.locator('#region-mode').click();await openMode();
 async function drag([x,y,w,h],reverse=false){
  await stage.evaluate(e=>e.scrollIntoView({block:'center'}));
  const b=await stage.boundingBox();
  const l=b.x+x*b.width,t=b.y+y*b.height,r=l+w*b.width,d=t+h*b.height;
  if(!(t>=0&&d<await page.evaluate(()=>innerHeight))){
   await page.evaluate(v=>window.scrollBy(0,v-innerHeight*.5),(t+d)/2);
  }
  const now=await stage.boundingBox();
  const p=[now.x+x*now.width,now.y+y*now.height],q=[p[0]+w*now.width,p[1]+h*now.height];
  const [a,z]=reverse?[q,p]:[p,q],pto=xy=>({x:xy[0],y:xy[1]});
  if(profile==='android-chromium'){
   const cdp=await context.newCDPSession(page);
   try{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pto(a)]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pto(z)]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }finally{await cdp.detach();}
  }else{await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(...z,{steps:4});await page.mouse.up();}
 }
 async function proof(rendered,coordinates,sourceImage,wholeImage){
  return page.evaluate(async({frames,coordinates})=>{
   async function pixels(base64){
    const bytes=Uint8Array.from(atob(base64),q=>q.charCodeAt(0));
    const im=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const c=new OffscreenCanvas(im.width,im.height),g=c.getContext('2d');
    g.drawImage(im,0,0);const pixels=g.getImageData(0,0,im.width,im.height);im.close();return pixels;
   }
   const [a,b,m]=await Promise.all(frames.map(pixels));
   const {width,height}=a;
   if(width!==b.width||height!==b.height||width!==m.width||height!==m.height)throw Error('stage dimensions changed');
   const [left,top,right,bottom]=coordinates;
   let inside=0,outside=0,diff=0,skipped=0,insideMismatch=0,outsideMismatch=0;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const s=(y*width+x)*4,p=(x+.5)/width,q=(y+.5)/height;
    // CSS clips in compositor screen coordinates. Exclude its two antialias
    // boundary pixels so the comparison uses only provably inside/outside bytes.
    if(Math.min(Math.abs(p-left),Math.abs(p-right))*width<2||
       Math.min(Math.abs(q-top),Math.abs(q-bottom))*height<2){skipped++;continue;}
    const within=p>left&&p<right&&q>top&&q<bottom;
    const mismatch=e=>[0,1,2,3].some(k=>e.data[s+k]!==m.data[s+k]);
    if(within){inside++;if(mismatch(b))insideMismatch++;if(mismatch(a))diff++;}
    else{outside++;if(mismatch(a))outsideMismatch++;}
   }
   return {width,height,inside,outside,insideMismatch,outsideMismatch,skipped,diff};
  },{frames:[sourceImage,wholeImage,rendered].map(x=>x.toString('base64')),coordinates});
 }
 const broad=real?[8/928,562/1200,917/928,635/1200]:[.17,.23,.73,.70];
 const x0=real?.275:.26,x1=real?.86:.86;
 let seed=2747;
 const random=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
 const gestures=[
  [broad,false,'broad'],
  [[.325,.28,.16,.045],false,'visible-clipped-glyph'],
  [broad,true,'reverse'],
  [real?[.65,.76,.23,.17]:[.90,.73,.06,.09],false,'unchanged'],
  ...Array.from({length:5},(_,i)=>{
   const x=x0+random()*.13,y=.22+random()*.063;
   return [[x,y,x1-x-random()*.07,.093+random()*.16],i%2===0,'varied-'+i];
  })
 ];
 const checks=[];
 for(const [rect,reverse,label] of gestures){
  await drag(rect,reverse);
  await expect(stage).toHaveAttribute('data-region-mask','true');
  await expect(page.locator('#region-status')).toContainText('框內顯示整份譯稿的同一畫面');
  await expect(page.locator('#region-repair-tools')).toBeHidden();
  const region=await stage.evaluate(e=>{
   const n=k=>parseFloat(e.style.getPropertyValue('--roi-'+k))/100;
   return [n('left'),n('top'),1-n('right'),1-n('bottom')];
  });
  const rendered=await snap(),sourceImage=await reference(false),wholeImage=await reference(true);
  const check=await proof(rendered,region,sourceImage,wholeImage);checks.push({label,region,...check});
  assert.ok(check.inside>0&&check.outside>0&&!check.insideMismatch&&!check.outsideMismatch,JSON.stringify(checks.at(-1)));
  if(label==='broad'||label==='reverse'||label==='visible-clipped-glyph')assert.ok(check.diff>0,JSON.stringify(checks.at(-1)));
  if(label==='unchanged')assert.equal(check.diff,0,'an unchanged canonical area is not newly translated');
  assert.equal(await page.locator('#region-source').inputValue(),'');
  assert.equal(await page.locator('#region-translation').inputValue(),'');
  assert.equal(await stage.getAttribute('data-page'),'1');
  assert.equal(page.url(),url);
  assert.deepEqual(await canvasBytes(),sourceBytes,'rectangle does not change either source or canonical canvas');
  await page.locator('#region-undo').click();
  assert.equal(await stage.getAttribute('data-region-mask'),null);
  const restored=await snap();
  assert.deepEqual(restored,await reference(false),'undo must exactly restore the full original screenshot');
 }
 // A genuine tiny positive selection remains a valid mask. The visual
 // witness excludes compositor antialias boundaries; tiny interiors may
 // have no individually provable pixel, but exterior and source custody
 // must still hold. A truly zero-area gesture remains invalid.
 await drag([.32,.29,.008,.018]);await expect(stage).toHaveAttribute('data-region-mask','true');
 const tinyRegion=await stage.evaluate(e=>{const n=k=>parseFloat(e.style.getPropertyValue('--roi-'+k))/100;return [n('left'),n('top'),1-n('right'),1-n('bottom')];});
 assert.ok(tinyRegion[2]>tinyRegion[0]&&tinyRegion[3]>tinyRegion[1]);const tinyBounds=await stage.boundingBox();assert.ok(Math.abs(tinyRegion[2]-tinyRegion[0]-.008)<=2/tinyBounds.width&&Math.abs(tinyRegion[3]-tinyRegion[1]-.018)<=2/tinyBounds.height,'gesture geometry agrees with the requested tiny region within actual compositor coordinate rounding');
 const tinyCheck=await proof(await snap(),tinyRegion,await reference(false),await reference(true));assert.ok(tinyCheck.outside>0&&!tinyCheck.outsideMismatch&&!tinyCheck.insideMismatch,JSON.stringify(tinyCheck));assert.deepEqual(await canvasBytes(),sourceBytes);
 checks.push({label:'tiny-positive',region:tinyRegion,...tinyCheck});await page.locator('#region-undo').click();assert.equal(await stage.getAttribute('data-region-mask'),null);assert.deepEqual(await snap(),await reference(false));
 await drag([.32,.29,0,0]);assert.equal(await stage.getAttribute('data-region-mask'),null);await expect(page.locator('#region-status')).toContainText('框選的長寬必須大於零');assert.deepEqual(await snap(),await reference(false));
 assert.equal(workers.length,w0,'the visual mask does not start OCR or model');
 assert.equal(downloads,0,'a visual comparison does not create or modify exports');
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({profile,real:Boolean(real),page:1,digest:sha,ocrOrModelWorkerDelta:workers.length-w0,
   samePageUndoExact:true,originalAndCanonicalCanvasesUnchanged:true,downloadDelta:downloads,checks}));
}finally{await browser?.close();server.closeAllConnections();server.close();}
