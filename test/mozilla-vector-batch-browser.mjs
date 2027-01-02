import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {chromium,webkit} from '@playwright/test';
import {build} from 'esbuild';
const packagePath=process.env.PAPERFLOW_TEST_HTML??'dist/mozilla-candidate/維修手冊_離線翻譯.html';
const code=(await build({entryPoints:['test/mozilla-vector-batch-browser-host.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',define:{__MOZILLA_ENGINE__:'true'},target:'chrome138',legalComments:'inline'})).outputFiles[0].text;
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});createReadStream(packagePath).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
const browserType=process.env.MOZILLA_BROWSER==='webkit'?webkit:chromium;let browser;
try{browser=await browserType.launch();const context=await browser.newContext({serviceWorkers:'block'});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));
 await context.routeWebSocket('**/*',ws=>{outbound++;ws.close();});
 const page=await context.newPage();await page.goto(url,{timeout:90000,waitUntil:'load'});await page.evaluate(code);
 let timer;const actual=await Promise.race([page.evaluate(()=>globalThis.__runMozillaVectorCandidate()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('actual Mozilla vector worker timeout')),100000);})]).finally(()=>clearTimeout(timer));
 console.log(JSON.stringify({stage:'actual-mozilla-vector-batch-browser',browser:browserType.name(),outbound,...actual}));
 assert.equal(outbound,0);assert.equal(actual.assetCount,5);assert.equal(actual.oneWorker,true);
 assert.equal(actual.knownModelCalls,0);assert.equal(actual.knownCurrent,true);
 assert.equal(actual.singleTransport,3);assert.equal(actual.vectorTransport,1);assert.equal(actual.vectorMembers,3);assert.equal(actual.maxVectorMembers,3);
 assert.equal(actual.outcomes.length,3);for(const row of actual.outcomes){assert.equal(row.sourceCurrent,true);assert.equal(row.same,true);assert.equal(row.hasChinese,true);assert.equal(row.numeric,true);assert.equal(row.unexpectedWire,0);}
 // QA is a separate actual observed fact, not a vector transport claim.
 assert.ok(actual.outcomes.every(r=>!r.qaHeld),'actual synthetic reading still held by ordinary QA');
}finally{await browser?.close();server.closeAllConnections();server.close();}
