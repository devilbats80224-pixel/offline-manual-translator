// Hosted-only independent actual model receipt. No local run, no raw text
// artifacts, no runtime authority, no mutation of the reviewed allowlist.
import {readFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {recoverHistoricalAnchorInputs,classifyAnchorReplayObservation} from './historical-anchor-inputs.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),need=(v,c)=>{if(!v)throw Error(c);};
let stage='hosted-authorization',browser,server,outward=0,pageErrors=0;
try{
 need(process.env.CI==='true'&&process.env.GITHUB_ACTIONS==='true'&&/^[a-f0-9]{40}$/u.test(process.env.GITHUB_SHA??'')&&
  execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()===process.env.GITHUB_SHA,'exact-hosted-checkout');
 stage='source-inputs';const fixture=process.argv[2];need(fixture==='fixed-public-fixtures/fixtures/foamtec-08.pdf','fixed-source-path');
 const recovered=await recoverHistoricalAnchorInputs(await readFile(fixture));
 stage='candidate-package';
 const bundle='dist/維修手冊_離線翻譯.html',asset=await readFile(bundle),assetSHA=H(asset),sums=await readFile('dist/SHA256SUMS','utf8');
 need(sums.split('\n').includes(assetSHA+'  維修手冊_離線翻譯.html'),'candidate-package-sha');
 const files=['package-lock.json','assets.sha256.json','src/engine-wasm-core.mjs','src/engine-worker.mjs','src/engine.mjs','src/packed-resource.mjs'];
 const engineStamp=H(JSON.stringify(await Promise.all(files.map(async p=>[p,H(await readFile(p))]))));
 need(asset.includes(engineStamp),'candidate-engine-stamp');
 const observerSHA=H(await readFile('src/local-model-request-observation.mjs'));
 const control='Please check QZXMNAB0000CDXZQ.';
 const controlSHA=H(control);need(!recovered.inputs.some(x=>x.sha===controlSHA),'positive-control-distinct');
 stage='local-browser';
 // Compile the same exact candidate owner, not an alternate model engine.
 // All actual worker code and weights are read from the verified candidate
 // package's embedded resource tags. Expose only this temporary test entry.
 const owner=await build({stdin:{contents:"import {openEngine} from './src/engine.mjs';globalThis.__anchorReplayOpen=()=>openEngine();globalThis.__observeLocalModelRequests=true;",resolveDir:process.cwd()},bundle:true,write:false,format:'iife',platform:'browser',target:'chrome138',define:{'import.meta.url':'location.href'},legalComments:'inline'});
 server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});createReadStream(bundle).pipe(r);});
 server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();const context=await browser.newContext({serviceWorkers:'block'});
 await context.route(/^https?:/u,r=>{if(r.request().isNavigationRequest()&&r.request().method()==='GET'&&r.request().url()===base)return r.continue();outward++;return r.abort();});
 await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});await context.addInitScript({content:owner.outputFiles[0].text});
 const page=await context.newPage();page.on('pageerror',()=>pageErrors++);await page.goto(base,{timeout:90000});
 stage='exact-model-replay';
 const result=await page.evaluate(async ({inputs,control,controlSHA})=>{
  const known=Array.from(inputs),rows=[],hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(n=>n.toString(16).padStart(2,'0')).join('');
  try{
   const model=await globalThis.__anchorReplayOpen(),all=[...known,{sha:controlSHA,query:control,markers:['QZXMNAB0000CDXZQ'],control:true}];
   for(const item of all){
    if(await hash(item.query)!==item.sha)return {state:'input-mismatch'};
    let raw;try{raw=await model.translate(item.query,{provenance:{area:'body',reason:'anchor-retry'}});}catch{return {state:'model-error',completed:rows.length};}
    if(typeof raw!=='string'||raw.length>2200)return {state:'invalid-model-reply',completed:rows.length};
    const seen=[...raw.matchAll(/QZXMNAB\d{4,}CDXZQ/giu)].map(m=>m[0].toUpperCase()),set=new Set(item.markers);
    const extraMarker=/QZXMN|CDXZQ/iu.test(raw.replace(/QZXMNAB\d{4,}CDXZQ/giu,''));
    const recoverable=/\p{Script=Han}/u.test(raw)&&seen.length===set.size&&new Set(seen).size===set.size&&seen.every(m=>set.has(m))&&!extraMarker;
    const positiveReading=item.control===true?recoverable&&/(?:檢查|查看)/u.test(raw)&&!/\p{Script=Latin}/u.test(raw.replace(/QZXMNAB\d{4,}CDXZQ/giu,'')):null;
    rows.push({inputSHA:item.sha,outputSHA:await hash(raw),markerCount:item.markers.length,seen:seen.length,recoverable,positiveReading,control:!!item.control});
   }
   const stats=globalThis.__readLocalModelRequests?.();
   return {state:'completed',rows,workerRequests:stats?.workerRequests??null,localFallbackRequests:stats?.localFallbackRequests??null};
  }catch{return {state:'model-owner-error'};}
 },{inputs:recovered.inputs,control,controlSHA});
 await context.close();
 stage='validate-model-receipt';
 const evidence=classifyAnchorReplayObservation(result,recovered.inputs,controlSHA,{outward,pageErrors});need(evidence,'actual-model-identity');
 const receipt={stage:'actual-anchor-engine-replay',checkout:process.env.GITHUB_SHA,sourceSHA:recovered.sourceSHA,sourceRevision:recovered.revision,assetSHA,engineStamp,observerSHA,requests:26,knownRequests:25,outward,pageErrors,...evidence};
 console.log(JSON.stringify(receipt));need(evidence.complete,'real-model-proof-held');
}catch{console.error(JSON.stringify({stage:'actual-anchor-engine-replay-held',firstFailedStage:stage,outward,pageErrors,activation:false}));process.exitCode=1;}
finally{await browser?.close();if(server){server.closeAllConnections();server.close();}}
