import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';

const ios=process.argv[2]==='ios-webkit';
const raw=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html','utf8');
const html=Buffer.from(raw.includes('data-sop-full-bridge="v1"')?raw:localFullSopBundle(raw));
const cut=html.indexOf('<script type="application/octet-stream" data-translation-worker>');
assert.ok(cut>0 && cut<html.indexOf('<script type="application/octet-stream" data-ocr="worker.js">'));
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
doc.addPage([500,500]).drawText('FIRST PAGE NEVER TRANSLATED',{x:60,y:340,size:16,font});
doc.addPage([500,500]).drawText('OBJECTIVE:',{x:60,y:340,size:16,font});
const file=Array.from(await doc.save());
let body;
const server=createServer((q,r)=>{
 if(q.method!=='GET')return r.writeHead(405).end();
 if(q.url==='/sop-browser/')return r.writeHead(200,{'content-type':'text/html'}).end('<iframe title="translation" src="/offline-manual-translator/sop-full.html?sopPageFocus=1"></iframe>');
 if(q.url!=='/offline-manual-translator/sop-full.html?sopPageFocus=1')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});
 r.end(html);body=r;
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const ctx=await browser.newContext({...devices[ios?'iPhone 13':'Pixel 7'],serviceWorkers:'block'});
 const outside=[];
 await ctx.route(/^https?:/u,r=>new URL(r.request().url()).origin===base&&r.request().method()==='GET'?r.continue():(outside.push(r.request().method()),r.abort()));
 await ctx.addInitScript(bytes=>{
  if(location.pathname.startsWith('/offline-manual-translator/')){
   window.processedPages=[];window.persistentWrites=0;
   const put=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...args){window.persistentWrites++;return put.apply(this,args);};
   new MutationObserver(()=>{
    const status=document.querySelector('#status')?.textContent??'';
    for(const m of status.matchAll(/(?:翻譯第 |離線辨識圖片：第 )(\d+) \//gu)){
     const page=Number(m[1]);if(!window.processedPages.includes(page))window.processedPages.push(page);
    }
   }).observe(document,{subtree:true,childList:true,characterData:true});
   return;
  }
  if(!location.pathname.startsWith('/sop-browser/'))return;
  const id='0123456789abcdef0123456789abcdef',page=2;
  window.coldResult={phase:'waiting-handshake'};
  addEventListener('message',e=>{
   const frame=document.querySelector('iframe');
   if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;
   if(e.data.pageFocus!=='whole-page-focus:v1'){window.coldResult={phase:'peer-does-not-support-page-focus'};return;}
   const {port1,port2}=new MessageChannel();
   port1.onmessage=({data})=>{
    if(data.type==='sop:page-focus:v1'){
     window.coldTrace??=[];window.coldTrace.push([data.page,data.phase]);
     window.coldResult={phase:data.phase,page:data.page,incomplete:data.incomplete,tileType:data.blob?.type,tileBytes:data.blob?.size??0};
    }
   };
   const file=new File([new Uint8Array(bytes)],'synthetic-ocr-tail.pdf',{type:'application/pdf'});
   frame.contentWindow.postMessage({type:'sop:full-open:v1',mode:'page-focus',nonce:e.data.nonce,id,file,page},location.origin,[port2]);
  });
 },file);
 const page=await ctx.newPage();
 await page.goto(base+'/sop-browser/',{waitUntil:'commit'});
 await expect.poll(()=>page.evaluate(()=>window.coldResult.phase),{timeout:55000}).toMatch(/^(preview|unavailable|peer-does-not-support-page-focus)$/u);
 const result=await page.evaluate(()=>window.coldResult);
 assert.equal(result.phase,'preview',JSON.stringify(result));
 const frame=page.frames().find(f=>f.url().includes('sop-full.html'));
 assert.deepEqual(await frame.evaluate(()=>window.processedPages),[2],'other pages must not enter translation or image recognition');
 assert.equal(await frame.evaluate(()=>window.persistentWrites),0);
 assert.deepEqual(await page.evaluate(()=>window.coldTrace),[[2,'reading'],[2,'text'],[2,'figures'],[2,'render'],[2,'preview']]);
 assert.equal(result.page,2);
 assert.equal(result.tileType,'image/png');
 assert.ok(result.tileBytes>0);
 assert.deepEqual(outside,[]);
 console.log(JSON.stringify({profile:ios?'ios-webkit':'android-chromium',scope:"selected-page-only",outside:0,result}));
}finally{body?.destroy();await browser?.close();server.closeAllConnections();server.close();}
