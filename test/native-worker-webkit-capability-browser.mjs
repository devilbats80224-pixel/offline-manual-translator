import assert from 'node:assert/strict';
import {webkit,devices} from '@playwright/test';
import {createServer} from 'node:http';
import {once} from 'node:events';

const text='<!doctype html><meta charset="utf-8"><title>Local PDF worker capability</title>';
const server=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end(text);});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await webkit.launch({executablePath:process.env.PAPERFLOW_WEBKIT_PATH||undefined});
 const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 const blocked=[];
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(blocked.push(true),r.abort()));
 const page=await context.newPage();await page.goto(url);
 const observed=await page.evaluate(async()=>{
  const support={secure:isSecureContext,mobile:/iPhone|Mobile/iu.test(navigator.userAgent),threads:navigator.hardwareConcurrency,
   memoryReported:typeof navigator.deviceMemory==='number',worker:typeof Worker==='function',offscreen:typeof OffscreenCanvas==='function'};
  if(!support.worker||!support.offscreen)return {...support,ran:false};
  const src=`onmessage=async ({data,ports:[port]})=>{
   try{
    const c=new OffscreenCanvas(128,64),g=c.getContext('2d',{alpha:false});
    g.fillStyle='#fff';g.fillRect(0,0,128,64);g.fillStyle='#000';g.font='16px sans-serif';g.fillText('新頁',4,36);
    const px=g.getImageData(0,0,128,64).data,b=await c.convertToBlob({type:'image/png'});
    port.postMessage({ran:true,tag:data.tag,opaque:px.every((v,i)=>i%4!==3||v===255),
      black:px.some((v,i)=>i%4===0&&v===0),png:b.type==='image/png'&&b.size>64});
   }catch(e){port.postMessage({ran:false,error:e.name});}finally{port.close();}
  }`;
  const workerUrl=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(workerUrl),p=new MessageChannel();
  try{
   const result=await new Promise(resolve=>{
    const timer=setTimeout(()=>resolve({ran:false,timeout:true}),2000);
    p.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data);};
    w.onerror=e=>{clearTimeout(timer);resolve({ran:false,workerError:true});};
    w.postMessage({tag:'portable-worker'},[p.port2]);
   });
   return {...support,...result};
  }finally{w.terminate();p.port1.close();p.port2.close();URL.revokeObjectURL(workerUrl);}
 });
 assert.deepEqual(blocked,[]);
 assert.equal(observed.mobile,true);
 console.log(JSON.stringify({profile:'Playwright iPhone WebKit (not physical iPhone)',...observed}));
}finally{await browser?.close();server.closeAllConnections();server.close();}
