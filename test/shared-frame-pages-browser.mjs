import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,stat,mkdtemp,rm} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,join} from 'node:path';
import {chromium,webkit} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {stagePages} from '../scripts/stage-pages.mjs';
import {launchFiles} from '../scripts/pages-launch-icons.mjs';
import {sharedFrameName} from '../scripts/shared-frame-assets.mjs';
const root=resolve(process.argv[2]),source=await readFile(join(root,'fixtures','foamtec-02.pdf')),edition='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a';
assert.equal(createHash('sha256').update(source).digest('hex'),edition);
const fake=await PDFDocument.create(),pg=fake.addPage(),font=await fake.embedFont(StandardFonts.Helvetica);pg.drawText('Synthetic unrelated inventory example',{x:50,y:700,font,size:12});const unknown=Buffer.from(await fake.save());
const tmp=await mkdtemp(resolve('dist/.shared-frame-browser-')),out=join(tmp,'site'),prefix='/offline-manual-translator/';let manifest,requests=[];
const server=createServer(async(q,r)=>{try{const path=q.url;if(q.method!=='GET')return r.writeHead(405).end();
 if(path==='/sop-browser/')return r.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><body></body>');
 if(!path.startsWith(prefix))return r.writeHead(404).end();const name=path.slice(prefix.length)||'index.html';
 const asset=name.startsWith('assets/core-frames/')&&sharedFrameName.test(name.slice(19))&&Object.hasOwn(manifest?.shared_frame_assets||{},name.slice(19));
 if(!asset&&!['index.html','sop-full.html','sop-pdf.html',...launchFiles].includes(name))return r.writeHead(404).end();
 if(asset)requests.push(name.slice(19));const file=join(out,name);r.writeHead(200,{'content-type':asset?'application/octet-stream':name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8','content-length':(await stat(file)).size});createReadStream(file).pipe(r);
 }catch{r.writeHead(404).end();}});
let browser;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),out,'a'.repeat(40),{assetRoot:base+prefix+'assets/core-frames/'});
 manifest=JSON.parse(await readFile(join(out,'build.json'),'utf8'));const expected=Object.keys(manifest.shared_frame_assets).find(n=>n.startsWith(edition+'-'));assert.ok(expected);
 const engine=process.env.SHARED_FRAME_ENGINE==='webkit'?webkit:chromium;browser=await engine.launch(engine===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 for(const mobile of [false,true]){
  const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1200,height:900},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'}),outward=[];
  try{
   await context.route(/^https?:/u,r=>{const req=r.request();if(req.method()==='GET'&&req.url().startsWith(base+'/'))return r.continue();outward.push(req.method()+' '+new URL(req.url()).origin);return r.abort();});
   const page=await context.newPage();requests=[];await page.goto(base+prefix,{waitUntil:'load',timeout:120000});assert.deepEqual(requests,[]);
   const toggle=async(v,id,value)=>v.locator(id).evaluate((e,value)=>{e.checked=value;e.dispatchEvent(new Event('change'));},value);
   await toggle(page,'#public-auto',false);await toggle(page,'#public-sentence-enable',false);await toggle(page,'#auto-start',false);
   await page.locator('#file').setInputFiles({name:'synthetic-other.pdf',mimeType:'application/pdf',buffer:unknown});await page.waitForFunction(()=>!document.getElementById('go').disabled,null,{timeout:30000});assert.deepEqual(requests,[],'unknown upload must not request any shared data');
   await page.reload({waitUntil:'load',timeout:120000});await toggle(page,'#public-auto',false);await toggle(page,'#public-sentence-enable',false);await toggle(page,'#auto-start',true);
   await page.locator('#file').setInputFiles({name:'renamed-known-public.pdf',mimeType:'application/pdf',buffer:source});
   await page.waitForFunction(()=>document.querySelector('#results > section')&&document.getElementById('pdf-compare-open')?.disabled===false,null,{timeout:90000});assert.deepEqual(requests,[expected],'exact known edition fetches only its pinned shared bytes once');assert.equal(await page.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);
   assert.deepEqual(outward,[]);
   console.log(JSON.stringify({mobile,rootKnownRequests:requests.length,unknownRequests:0,edition,assetBytes:manifest.shared_frame_assets[expected].bytes}));
   // The two SOP entries start with no shared traffic. For a full-document
   // authenticated handoff, only explicit Go may obtain that same asset.
   requests=[];await page.goto(base+'/sop-browser/');await page.evaluate(bytes=>{window.qaTerminal=null;const f=document.createElement('iframe');f.src='/offline-manual-translator/sop-full.html';let sent=false;addEventListener('message',e=>{if(sent||e.source!==f.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;sent=true;const c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:e.data.nonce,page:1,file:new File([new Uint8Array(bytes)],'renamed-known.pdf',{type:'application/pdf'})},location.origin,[c.port2]);});document.body.append(f);},[...source]);await page.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:90000});assert.equal(await page.evaluate(()=>window.qaTerminal),'sop:full-accepted:v1');assert.deepEqual(requests,[]);const view=page.frames().find(x=>x.url()===base+prefix+'sop-full.html');assert.ok(view);await view.locator('#go').click();await view.waitForFunction(()=>document.querySelector('#results > section')||document.getElementById('status')?.dataset.bad==='true',null,{timeout:90000});assert.equal(await view.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);assert.deepEqual(requests,[expected]);assert.deepEqual(outward,[]);console.log(JSON.stringify({mobile,sopExplicitGo:requests.length,sopBeforeGo:0}));
  }finally{await context.close();}
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));await rm(tmp,{recursive:true,force:true});}
