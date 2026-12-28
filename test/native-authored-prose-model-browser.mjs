import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {build} from 'esbuild';
const bundle=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const allowed=Object.keys(JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url))));
const compile=async entry=>(await build({entryPoints:[entry],bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'})).outputFiles[0].text;
const [worker,host]=await Promise.all([compile('test/native-authored-prose-model-worker.mjs'),compile('test/marian-first-pass-browser-host.mjs')]);
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});createReadStream(bundle).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';let b;
try{
 b=await chromium.launch({executablePath:process.env.CHROME_PATH});const context=await b.newContext({serviceWorkers:'block'});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));
 const page=await context.newPage();await page.goto(url,{timeout:90000,waitUntil:'load'});
 await page.evaluate(host);
 const outcomes=await page.evaluate(({worker,allowed})=>globalThis.__marianFirstPassProof(worker,allowed),{worker,allowed});
 assert.equal(outcomes.length,1);assert.equal(outbound,0);
 const proof=outcomes[0];
 console.log(JSON.stringify({stage:'actual-native-authored-prose-whole-model',oneModelOwner:true,provider:'packed-wasm-q8',outbound,...proof}));
 assert.equal(proof.whole.allDraftsResolved,true);
 assert.equal(proof.whole.han,true);assert.equal(proof.whole.numeric,true);assert.deepEqual(proof.whole.qa,[]);
 assert.equal(proof.whole.domain,true);assert.equal(proof.whole.conditions,true);assert.equal(proof.whole.brandOrder,true);
 assert.ok(Object.values(proof.whole.roles).every(Boolean),'complete actual technical meaning and conditions');
 assert.equal(proof.whole.requests,1,'one complete independent whole owner model request');assert.equal(proof.whole.wireDrafts[0].natural,true,'actual complete owner wire has no invented markers');
 assert.equal(proof.priorRun,'52313998279');assert.equal(proof.priorLegacyRequests,4);assert.ok(proof.priorLegacyRequests>proof.whole.requests,'previous actual fragmented rows required more model requests');

}finally{await b?.close();server.closeAllConnections();server.close();}
