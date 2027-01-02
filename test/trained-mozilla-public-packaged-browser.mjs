import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {build} from 'esbuild';
import pins from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import exactCases from './fixtures/current-four-native-worker-cases.json' with {type:'json'};
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const bundle=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const code=(await build({entryPoints:['test/trained-mozilla-public-packaged-browser-host.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',target:'chrome138',legalComments:'inline'})).outputFiles[0].text;
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});createReadStream(bundle).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});const context=await browser.newContext({serviceWorkers:'block'});let outbound=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));
 const page=await context.newPage();await page.goto(url,{timeout:90000,waitUntil:'load'});await page.evaluate(code);
 let timer;const proof=await Promise.race([page.evaluate(()=>globalThis.__trainedPublicPackagedModelProof()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Actual trained public model proof did not complete')),150000);})]).finally(()=>clearTimeout(timer));
 // Only invented test strings and approved exact literal; no manual text or
 // raw product corpus. A semantic hold remains a failure, not a positive.
 console.log(JSON.stringify({stage:'actual-trained-public-packed-model',outbound,...proof}));
 assert.equal(outbound,0);assert.equal(proof.oneWorker,true);assert.equal(proof.requests,4+exactCases.length);assert.equal(proof.exactWholes.length,exactCases.length);for(const row of proof.exactWholes){assert.equal(row.exact,true,row.id);assert.equal(row.actual,row.targetSHA,row.id);assert.equal(row.actualSource,row.sourceSHA,row.id);assert.equal(row.pair,row.ordinal,row.id);assert.ok(row.nativeSteps>0,row.id);}assert.equal(proof.foreign.exact,false);
 assert.deepEqual(Object.keys(proof.assets).sort(),Object.keys(pins.assets).sort());assert.equal(proof.assetCount,Object.keys(pins.assets).length);
 for(const times of Object.values(proof.assets))assert.equal(times,1,'actual native owner retrieves each asset once');
 assert.equal(proof.known.exactNativeAction,true);assert.ok(proof.known.nativeSteps>0);assert.equal(proof.known.text,'電漿');
 assert.equal(proof.known.targetRef.sourceSHA,hash('PLASMA'));assert.equal(proof.known.targetSHA,hash('電漿'));assert.equal(proof.known.targetRef.targetSHA,proof.known.targetSHA);
 assert.equal(proof.outcomes.length,2);
 for(const row of proof.outcomes){
  assert.equal(row.hasChinese,true);assert.equal(row.clauses,row.required,'actual unseen technical first-pass role coverage');
  assert.equal(row.exactNativeAction,false,'invented unknown is not an approved exact relation');
  assert.equal(row.provisional,true);assert.equal(printedNumericInvariant(row.source,row.text).exact,true);
 }
}finally{await browser?.close();server.closeAllConnections();server.close();}
