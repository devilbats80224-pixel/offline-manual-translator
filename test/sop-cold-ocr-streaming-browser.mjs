import {localFullSopByteBridge} from './local-sop-byte-bridge.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';


const ios=process.argv[2]==='ios-webkit';
const raw=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
const bridge=raw.includes('data-sop-full-bridge="v1"')?null:localFullSopByteBridge(raw),html=bridge?Buffer.concat([bridge.prefix,bridge.tail]):raw;
const cut=html.indexOf('<script type="application/octet-stream" data-translation-worker>');
assert.ok(cut>0 && cut<html.indexOf('<script type="application/octet-stream" data-ocr="worker.js">'));
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
doc.addPage([500,500]).drawText('OBJECTIVE:',{x:60,y:340,size:16,font});
const file=Array.from(await doc.save());
let body,timer;
const server=createServer((q,r)=>{
 if(q.method!=='GET')return r.writeHead(405).end();
 if(q.url==='/sop-browser/')return r.writeHead(200,{'content-type':'text/html'}).end('<iframe title="translation" src="/offline-manual-translator/sop-full.html?sopRegion=1"></iframe>');
 if(q.url!=='/offline-manual-translator/sop-full.html?sopRegion=1')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});
 r.write(html.subarray(0,cut));body=r;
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
  if(!location.pathname.startsWith('/sop-browser/'))return;
  const id='0123456789abcdef0123456789abcdef',page=1;
  window.coldResult={phase:'waiting-handshake'};
  addEventListener('message',e=>{
   const frame=document.querySelector('iframe');
   if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='sop:full-ready:v1')return;
   const {port1,port2}=new MessageChannel();
   port1.onmessage=({data})=>{
    if(data.type==='sop:full-accepted:v1'){
     port1.postMessage({type:'sop:region-render:v1',id,page,request:'late-ocr',rect:{x:.105,y:.282,w:.226,h:.066}});
     window.coldResult={phase:'crop-request'};
    }
    if(data.type==='sop:region-render-result:v1')
     window.coldResult={phase:'terminal',state:data.state,reason:data.reason??null,page:data.page,tileType:data.tile?.type,tileBytes:data.tile?.size??0};
   };
   const file=new File([new Uint8Array(bytes)],'synthetic-ocr-tail.pdf',{type:'application/pdf'});
   frame.contentWindow.postMessage({type:'sop:full-open:v1',mode:'region-only',nonce:e.data.nonce,id,file,page},location.origin,[port2]);
  });
 },file);
 const page=await ctx.newPage();
 await page.goto(base+'/sop-browser/',{waitUntil:'commit'});
 await page.waitForFunction(()=>window.coldResult?.phase==='crop-request',null,{timeout:20000});
 const frame=page.frames().find(f=>f.url().includes('sop-full.html'));
 assert.equal(await frame.evaluate(()=>Boolean(globalThis.Tesseract?.createWorker)),false);
 timer=setTimeout(()=>body.end(html.subarray(cut)),8000);
 await expect.poll(()=>page.evaluate(()=>window.coldResult.phase),{timeout:50000}).toBe('terminal');
 const result=await page.evaluate(()=>window.coldResult);
 assert.equal(result.state,'verified-region-render',JSON.stringify(result));
 assert.equal(result.page,1);
 assert.equal(result.tileType,'image/png');
 assert.ok(result.tileBytes>0);
 assert.deepEqual(outside,[]);
 console.log(JSON.stringify({profile:ios?'ios-webkit':'android-chromium',forcedTailDelayMs:8000,outside:0,result}));
}finally{clearTimeout(timer);body?.destroy();await browser?.close();server.closeAllConnections();server.close();}
