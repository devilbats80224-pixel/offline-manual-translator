import assert from 'node:assert/strict';import {createServer} from 'node:http';import {createReadStream} from 'node:fs';import {once} from 'node:events';import {chromium,webkit} from '@playwright/test';import {build} from 'esbuild';
const packagePath=process.env.PAPERFLOW_TEST_HTML??'dist/mozilla-candidate/維修手冊_離線翻譯.html';
const code=(await build({entryPoints:['test/mozilla-candidate-browser-host.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',define:{__MOZILLA_ENGINE__:'true'},target:'chrome138',legalComments:'inline'})).outputFiles[0].text;
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});createReadStream(packagePath).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
const browserType=process.env.MOZILLA_BROWSER==='webkit'?webkit:chromium;let b;
try{b=await browserType.launch();const context=await b.newContext({serviceWorkers:'block'});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));
 const page=await context.newPage();await page.goto(url,{timeout:90000,waitUntil:'load'});await page.evaluate(code);
 let timer;const actual=await Promise.race([page.evaluate(()=>globalThis.__runMozillaCandidate()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('actual Mozilla worker timeout')),100000);})]).finally(()=>clearTimeout(timer));
 console.log(JSON.stringify({stage:'actual-mozilla-packed-browser',browser:browserType.name(),outbound,...actual}));
 assert.equal(outbound,0);assert.equal(actual.assetCount,5);assert.equal(actual.requests,2);assert.equal(actual.oneWorker,true);
 for(const [i,r] of actual.outcomes.entries()){assert.equal(r.consumed,i===0?0:1);assert.equal(r.numeric,true);assert.ok(r.roles.every(Boolean));assert.deepEqual(r.negativeValues,[true,true]);}
 // Model-dependent semantic screens remain genuine. Do not disguise a held
 // draft as a pass: the independent physical/manual lane is not reached if
 // either actual complete meaning is still held by product QA.
 assert.ok(actual.outcomes.every(r=>!r.draftHeld),'actual complete technical draft still held by ordinary quality gate');
}finally{await b?.close();server.closeAllConnections();server.close();}
