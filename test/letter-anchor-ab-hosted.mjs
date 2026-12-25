// Standalone supplementary experiment; intentionally NOT a runtime retry,
// CI bypass, placement proof or approval. Must be run on the exact hosted
// full package with an independently reviewed semantic readback afterwards.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {loadLetterAnchorSources,restoreCompared} from './letter-anchor-ab-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const expectedPackage=process.env.LETTER_ANCHOR_PACKAGE_SHA,expectedHead=process.env.LETTER_ANCHOR_PRODUCT_SHA;
assert.match(expectedPackage??'',/^[a-f0-9]{64}$/u);assert.match(expectedHead??'',/^[a-f0-9]{40}$/u);
assert.equal(process.env.CI,'true');assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_SHA,expectedHead);
assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),expectedHead);
const packageSourceSHA='3ff534631ccfef82e0e0dff36a51c94fcd037530',expectedEngine='9a0d20c1fc66ff9802f152e36c12787ab94fc431d7c01056e067aa08ec4a849a';
assert.equal(process.env.LETTER_ANCHOR_PACKAGE_SOURCE_SHA,packageSourceSHA);
assert.equal(expectedPackage,'5b2a7263aabbdb53b7a1ae107f1ec5cebb6d005a1f626b94260249adeb5dc8ce');
const packageSource=await realpath(process.env.LETTER_ANCHOR_PACKAGE_SOURCE_DIR);
assert.equal(execFileSync('git',['-C',packageSource,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),packageSourceSHA);
const exactSource=async f=>{
 const bytes=await readFile(path.join(packageSource,f));
 assert.equal(H(bytes),H(execFileSync('git',['-C',packageSource,'show',packageSourceSHA+':'+f])));
 return bytes;
};
const engineFiles=['package-lock.json','assets.sha256.json','src/engine-wasm-core.mjs','src/engine-worker.mjs','src/engine.mjs','src/packed-resource.mjs'];
const engineStamp=H(JSON.stringify(await Promise.all(engineFiles.map(async f=>[f,H(await exactSource(f))]))));
assert.equal(engineStamp,expectedEngine);
assert.equal(H(await exactSource('src/local-model-request-observation.mjs')),'3afbabe79001fe3b65c2f79117f682a490c2a12c80758c35eba11b75518b4280');
const html=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');assert.equal(H(html),expectedPackage);
assert.ok(html.includes(Buffer.from('data-translation-worker'))&&html.includes(Buffer.from('onnx/encoder_model_quantized.onnx'))&&html.includes(Buffer.from(expectedEngine)));
const heldout=process.argv[3]==='heldout'?JSON.parse(await readFile(new URL('./letter-anchor-heldout-pins.json',import.meta.url))):null;
assert.ok(process.argv[3]===undefined||heldout);
const rows=await loadLetterAnchorSources(process.argv[2]??'fixed-public-fixtures',heldout),requestCount=heldout?18:10;
// Match the already-proven hosted replay pattern: bundle the exact source
// owner in memory and use Playwright's init script. The unchanged package CSP
// forbids self module imports; never bypass or rewrite it. The actual Worker
// and assets still come exclusively from the exact package's embedded tags.
assert.equal(H(await readFile('package-lock.json')),H(await exactSource('package-lock.json')));
const ownerFiles=new Map(await Promise.all(['engine.mjs','packed-resource.mjs','local-model-request-observation.mjs','engine-wasm-core.mjs'].map(async n=>[n,await exactSource('src/'+n)])));
const {build}=await import('esbuild');
const owner=await build({stdin:{contents:"import {createAuxiliaryEngine} from 'letter-owner:engine.mjs';globalThis.__letterABOpen=()=>createAuxiliaryEngine();",resolveDir:process.cwd()},
 bundle:true,write:false,format:'iife',platform:'browser',target:'chrome138',define:{'import.meta.url':'location.href'},legalComments:'inline',
 plugins:[{name:'verified-package-source-owner',setup(api){
  api.onResolve({filter:/^letter-owner:/},args=>{const name=args.path.slice('letter-owner:'.length);assert.ok(ownerFiles.has(name));return {path:name,namespace:'exact-package-owner'};});
  api.onResolve({filter:/^\.\//,namespace:'exact-package-owner'},args=>{const name=args.path.slice(2);assert.ok(ownerFiles.has(name));return {path:name,namespace:'exact-package-owner'};});
  api.onLoad({filter:/.*/,namespace:'exact-package-owner'},args=>{assert.ok(ownerFiles.has(args.path));return {contents:ownerFiles.get(args.path),loader:'js',resolveDir:process.cwd()};});
 }}]});
assert.equal(owner.outputFiles.length,1);
const server=createServer((req,res)=>{
 if(req.method!=='GET')return res.writeHead(404).end();
 if(req.url==='/')return res.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}).end(html);
 return res.writeHead(404).end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const {chromium}=await import('@playwright/test');let browser,context,outward=0,stage='start';
const receipt={schema:'letter-anchor-hosted-ab-v1',head:expectedHead,packageSourceSHA,engineStamp,packageSHA:expectedPackage,cohort:heldout?'heldout9':'initial5',rows:[],semanticAcceptance:false,placementAcceptance:false,automaticPromotion:false};
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 context=await browser.newContext({serviceWorkers:'block'});
 await context.route(/^https?:/u,r=>{const url=new URL(r.request().url());if(r.request().isNavigationRequest()&&r.request().method()==='GET'&&url.href===origin+'/')return r.continue();outward++;return r.abort();});
 await context.routeWebSocket(/.*/,socket=>{outward++;socket.close();});
 await context.addInitScript(()=>{
  const Native=globalThis.Worker;globalThis.__letterWorkerCounts={owners:0,prepare:0,translate:0};
  globalThis.Worker=class extends Native{
   constructor(url,options){super(url,options);if(options?.name==='offline-translation-aux'){this.__letterAB=true;globalThis.__letterWorkerCounts.owners++;}}
   postMessage(message,...rest){super.postMessage(message,...rest);if(this.__letterAB&&['prepare','translate'].includes(message?.type))globalThis.__letterWorkerCounts[message.type]++;}
  };
 });
 await context.addInitScript({content:owner.outputFiles[0].text});
 const view=await context.newPage();await view.goto(origin+'/',{timeout:90000});
 stage='actual-packed-worker';
 await view.evaluate(async()=>{const owner=globalThis.__letterABOpen();globalThis.__letterABOwner=owner;globalThis.__letterABSession=await owner.open();});
 // Exactly one same-engine call per encoding per source, alternated order.
 // No raw queries/output in logs, files, browser console or artifacts.
 for(const [i,row] of rows.entries()){
  const result={sourceSHA:row.pin.sourceSHA,oldTargetSHA:row.pin.oldTargetSHA,legacyQuerySHA:H(row.plan.legacy),letterQuerySHA:H(row.plan.letter),anchors:row.plan.seq.length};
  for(const mode of i%2===0?['legacy','letter']:['letter','legacy']){
   stage='actual-'+mode+'-inference';
   const raw=await view.evaluate(q=>globalThis.__letterABSession.translate(q),row.plan[mode]);
   const checked=restoreCompared(row.source,row.plan,raw,mode);
   result[mode]={outputSHA:H(raw),strictQA:checked!==null,targetSHA:checked===null?null:H(checked)};
  }
  receipt.rows.push(result);
 }
 assert.equal(receipt.rows.length,requestCount/2);assert.equal(outward,0);const counts=await view.evaluate(()=>globalThis.__letterWorkerCounts);assert.deepEqual(counts,{owners:1,prepare:1,translate:requestCount});receipt.workerCounts=counts;receipt.requests=requestCount;receipt.status='actual-comparator-complete-no-semantic-approval';
 console.log(JSON.stringify(receipt));
}catch(e){console.log(JSON.stringify({...receipt,stage,status:'held',failure:e?.name==='TimeoutError'?'timeout':'stage-failure',outward}));process.exitCode=1;}
finally{if(context)await context.close();await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
