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
const [worker,host]=await Promise.all([compile('test/marian-batch-proof-worker.mjs'),compile('test/marian-first-pass-browser-host.mjs')]);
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
 console.log(JSON.stringify({stage:'actual-marian-independent-batch',oneModelOwner:true,provider:'packed-wasm-q8',outbound,...proof}));
 assert.equal(proof.rows.length,4);
 for(const row of proof.rows){assert.equal(row.naturalEOS,true);assert.equal(row.exact,true,'independent batch must match old single row output');assert.equal(row.hasChinese,true);}
 assert.equal(proof.singleGenerations,4);assert.equal(proof.batchGenerations,1);

}finally{await b?.close();server.closeAllConnections();server.close();}
