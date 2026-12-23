import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateRegistry,packageIdentity,proofState,makeBatch,fetchExactPublicPdf,sha} from './public-51-batch-gate.mjs';
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url))),rows=validateRegistry(registry);
const pk=packageIdentity({commit:'a'.repeat(40),full:'1'.repeat(64),lite:'2'.repeat(64),nativeSession:'3'.repeat(64),modelPins:'4'.repeat(64),producerSha:'6'.repeat(64)});
const receipt=row=>{const pageRows=Array.from({length:row.pages},(_,i)=>({page:i+1,nativeItems:1,pageSha:sha(String(i)),rotation:0,nativeState:'native-items',visibleCoverage:'unverified'}));return {schema:1,id:row.id,sourceSha:row.sha256,packageSha:pk,pages:row.pages,stage:'current-native-inventory',observations:{nativeItems:row.pages,nativePages:row.pages,imageOrEmptyPages:0,pageIdentitySha:sha(JSON.stringify(pageRows.map(x=>x.pageSha))),pageRows}};};
test('exact source and package binding; historical and visible acceptance remain distinct',()=>{
 assert.equal(rows.length,51);assert.equal(rows.reduce((n,r)=>n+r.pages,0),384);
 const r=rows[0],ok=receipt(r),v=proofState(r,pk,ok);
 assert.equal(v.status,'inventory-exact');assert.equal(v.visibleAcceptance,'unverified');
 for(const alter of [{sourceSha:'0'.repeat(64)},{packageSha:'0'.repeat(64)},{pages:r.pages+1}])assert.equal(proofState(r,pk,{...ok,...alter}).status,'identity-mismatch');
 assert.equal(proofState(r,pk,{...ok,stage:'visible-accepted'}).status,'invalid-inventory');
 assert.equal(makeBatch(registry,pk,rows.map(receipt)).visibleAcceptance,0);
 assert.equal(makeBatch(registry,pk,[ok]).pending.length,50);
 assert.equal(proofState(r,pk,{...ok,observations:{...ok.observations,nativeItems:99999}}).status,'invalid-inventory');
 assert.equal(proofState(r,pk,{...ok,observations:{...ok.observations,pageRows:ok.observations.pageRows.map(x=>({...x,page:99}))}}).status,'invalid-inventory');
 assert.throws(()=>makeBatch(registry,pk,[ok,ok]));
});
test('registry rejects foreign URLs and user secrets',()=>{
 for(const url of ['https://example.com/a.pdf','https://www.foamtecintlwcc.com/a.pdf?secret=1','https://user@www.foamtecintlwcc.com/a.pdf']){
  const r={...rows[0],sourceUrl:url};assert.throws(()=>validateRegistry({schema:1,rows:[r]},{documents:1,pages:r.pages}));
 }
});
test('public fetch rejects redirect, unexpected bytes, and non-PDF content',async()=>{
 const bytes=Buffer.from('%PDF-fixture'),r={...rows[0],sha256:sha(bytes)};
 function response({url=r.sourceUrl,type='application/pdf',body=bytes,status=200}={}){
  return {url,status,headers:new Headers({'content-type':type}),body:new Blob([body]).stream()};
 }
 assert.deepEqual(await fetchExactPublicPdf(r,{fetcher:async()=>response()}),bytes);
 for(const a of [{url:'https://example.com/a.pdf'},{type:'text/html'},{body:Buffer.from('%PDF-other')},{status:202}]){
  await assert.rejects(fetchExactPublicPdf(r,{fetcher:async()=>response(a)}));
 }
 await assert.rejects(fetchExactPublicPdf(r,{fetcher:async()=>response(),maxBytes:5}));
});
test('aggregate rejects stale attempts and receipt mismatches without counting visible acceptance',async()=>{
 const {mkdtemp,mkdir,writeFile,rm}=await import('node:fs/promises');
 const {spawnSync}=await import('node:child_process');
 const {fileURLToPath}=await import('node:url');
 const path=await import('node:path');
 const base=await mkdtemp(fileURLToPath(new URL('./.public-51-aggregate-',import.meta.url)));
 const target=fileURLToPath(new URL('./public-51-batch-aggregate.mjs',import.meta.url));
 const env={...process.env,PUBLIC_BATCH_PACKAGE_SHA:pk,PRODUCER_OUTCOME:'failure',PRODUCER_SHA:'6'.repeat(64),GITHUB_RUN_ID:'1',GITHUB_RUN_ATTEMPT:'2'};
 try{
  const write=async(shard,attempt='2',corrupt=false)=>{
   const dir=path.join(base,'proof-shards',`public-51-${shard}`);await mkdir(dir,{recursive:true});
   const bytes=JSON.stringify({schema:1,run:'1',attempt,packageSha:pk,shard,receipts:rows.filter((_,i)=>i%8===shard).map(receipt),failures:[]});
   await writeFile(path.join(dir,'receipt.json'),bytes);await writeFile(path.join(dir,'receipt.sha256'),corrupt?'0'.repeat(64):sha(bytes));
  };
  for(let i=0;i<8;i++)await write(i);
  const run=()=>spawnSync(process.execPath,[target],{cwd:base,env,encoding:'utf8'});
  let result=run();assert.equal(result.status,0);let summary=JSON.parse(result.stdout);
  assert.equal(summary.exactNativeInventory,51);assert.equal(summary.visibleOrSemanticAcceptance,0);assert.equal(summary.producerOutcome,'failure');assert.equal(summary.releaseAccepted,false);
  await write(3,'1');assert.equal(run().status,1);
  await write(3,'2',true);assert.equal(run().status,1);
 }finally{await rm(base,{recursive:true,force:true});}
});
test('typed acquisition does not follow, bypass, or retry held public sources',async()=>{
 const {publicSourceFailure}=await import('./public-51-batch-gate.mjs');
 const r=rows[0];let calls=0;
 for(const [status,extra,reason] of [[302,{},'redirect-not-followed'],[202,{},'publisher-access-check'],[429,{},'rate-limit'],[403,{},'http-status'],[200,{'x-amzn-waf-action':'challenge'},'publisher-access-check']]){
  calls=0;
  await assert.rejects(fetchExactPublicPdf(r,{fetcher:async(url,opt)=>{calls++;assert.equal(opt.redirect,'manual');return {url,status,headers:new Headers({'content-type':'application/pdf',...extra}),body:new Blob(['%PDF-fixture']).stream()};}}),e=>publicSourceFailure(e).reason===reason&&publicSourceFailure(e).httpStatus===status);
  assert.equal(calls,1);
 }
});
test('recovery registry is the exact disjoint pending subset, no accepted33 re-fetched',async()=>{
 const pins=JSON.parse(await readFile(new URL('./public-51-recovery-pins.json',import.meta.url)));
 assert.equal(pins.pending.length,18);assert.equal(new Set(pins.pending).size,18);
 const pending=new Set(pins.pending),prior=rows.filter(r=>!pending.has(r.id)),selected=rows.filter(r=>pending.has(r.id));
 assert.equal(prior.length,33);assert.equal(selected.reduce((n,r)=>n+r.pages,0),140);
 assert.deepEqual(Array.from({length:6},(_,s)=>selected.filter((_,i)=>i%6===s).length),[3,3,3,3,3,3]);
});
test('final four only canonical direct same publisher/university; original source SHA unchanged',async()=>{
 const {finalSourceRoute,publicSourceFailure}=await import('./public-51-batch-gate.mjs');
 const pins=JSON.parse(await readFile(new URL('./public-51-final-pins.json',import.meta.url)));
 assert.equal(pins.routes.length,4);
 assert.equal(rows.filter(r=>pins.routes.some(x=>x.id===r.id)).reduce((n,r)=>n+r.pages,0),34);
 for(const route of pins.routes){
  const row=rows.find(r=>r.id===route.id),direct=finalSourceRoute(row,route);
  assert.equal(direct.sha256,row.sha256);assert.equal(direct.sourceUrl,route.direct);
  assert.throws(()=>finalSourceRoute(row,{...route,direct:'https://example.com/source.pdf'}));
  assert.throws(()=>finalSourceRoute(row,{...route,runner:route.runner==='windows-latest'?'ubuntu-24.04':'windows-latest'}));
 }
 const route=pins.routes[1],r=rows.find(x=>x.id===route.id);let calls=0;
 await assert.rejects(fetchExactPublicPdf(r,{fetcher:async()=>{calls++;throw Object.assign(Error('private diagnostic forbidden'),{cause:{code:'ENOTFOUND',message:'raw'}});}}),e=>JSON.stringify(publicSourceFailure(e))===JSON.stringify({reason:'network',networkCode:'ENOTFOUND'}));
 assert.equal(calls,1);
});
