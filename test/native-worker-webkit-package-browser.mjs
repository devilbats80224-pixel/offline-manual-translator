import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {webkit,devices} from '@playwright/test';
import {makeNativeWorkerBrowserFixture,nativeWorkerFixturePlan,localizedA} from './native-worker-browser-fixture.mjs';
const expected=process.env.PAPERFLOW_IOS_REQUIRE_WORKER==='1'?'reviewed':'no-op';
const html=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html','utf8');
const tag=/<script type="application\/octet-stream" data-native-pdf-worker="([0-9a-f]{64})">([\s\S]*?)<\/script>/u.exec(html);
assert.ok(tag,'Require exact emitted local worker reviewer HTML.');
const [,version,worker]=tag,source=await makeNativeWorkerBrowserFixture();
const sha=x=>createHash('sha256').update(x).digest('hex');
const host=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><title>Offline synthetic mobile PDF</title>');});
host.listen(0,'127.0.0.1');await once(host,'listening');
const url='http://127.0.0.1:'+host.address().port+'/';
let browser;
try{
 browser=await webkit.launch({executablePath:process.env.PAPERFLOW_WEBKIT_PATH||undefined});
 const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),traffic=[];
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(traffic.push(true),r.abort()));
 const page=await ctx.newPage();await page.goto(url);
 const result=await page.evaluate(async({worker,version,source,sourceSha,renderMode,...job})=>{
  const workerUrl=URL.createObjectURL(new Blob([worker],{type:'text/javascript'}));
  let w,ch;
  try{
   w=new Worker(workerUrl);ch=new MessageChannel();
   const start=performance.now(),nonce='1'.repeat(32),data=new Uint8Array(source);
   const out=await new Promise(resolve=>{
    const con=ch.port1,timer=setTimeout(()=>resolve({kind:'timeout'}),9000);
    con.onmessage=e=>{clearTimeout(timer);resolve(e.data);};
    w.onerror=()=>{clearTimeout(timer);resolve({kind:'worker-error'});};
    w.postMessage({kind:'review',nonce,version,source:data,sourceSha,renderMode,replyPort:ch.port2,...job},[ch.port2,data.buffer]);
   });
   return {kind:out.kind,elapsed:Math.round(performance.now()-start),fontCjkOffscreen:typeof OffscreenCanvas!=='undefined',
    sourceBound:out.sourceSha===sourceSha&&out.version===version&&out.nonce===nonce&&out.renderMode===renderMode,hash:out.finalSha,pages:out.pageNumber,bytes:out.bytes?Array.from(out.bytes):null};
  }finally{w?.terminate();ch?.port1.close();ch?.port2.close();URL.revokeObjectURL(workerUrl);}
 },{worker,version,source:[...source],sourceSha:sha(source),renderMode:process.env.PAPERFLOW_IOS_OPAQUE_MODE==='1'?'opaque':'standard',...nativeWorkerFixturePlan()});
 assert.deepEqual(traffic,[]);
 const {bytes,...observed}=result;
 console.log(JSON.stringify({profile:'Playwright iPhone WebKit direct exact packaged worker; not physical or normal-only eligibility',...observed,network:traffic.length}));
 assert.equal(result.kind,expected,'Packaged engine must match the scoped mobile expectation within the unchanged 9s budget.');
 if(expected==='no-op'){assert.equal(bytes,null,'Failed mobile review may not expose staged bytes.');}
 else{
 assert.equal(result.sourceBound,true);assert.equal(sha(Uint8Array.from(bytes)),result.hash);
 const doc=getDocument({data:Uint8Array.from(bytes)});
 try{
  const p=await(await doc.promise).getPage(1);
  const text=(await p.getTextContent()).items.map(x=>x.str).join('').replace(/\s+/gu,'');
  assert.ok(text.includes(localizedA.replace(/\s+/gu,'')));
  assert.ok(!text.includes('Wipedowntheaffectedchamberarea'));
  assert.ok(text.includes('Nearbytextremainsuntouched'));
 }finally{await doc.destroy();}
 }
}finally{await browser?.close();host.closeAllConnections();host.close();}
