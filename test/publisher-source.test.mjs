import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fetchPublisherSourcePdf,readPinnedPublisherCache,readExactTrustedLocalSource,publicAcquisitionFailure} from './publisher-source.mjs';

const path='2026/01/test-source.pdf', bytes=Buffer.from('%PDF-public-synthetic');
const sha=createHash('sha256').update(bytes).digest('hex');
const url='https://www.foamtecintlwcc.com/wp-content/uploads/'+path;
const response=(status,type='application/pdf',content=bytes,extra={})=>({
 status,ok:status>=200&&status<300,url,headers:new Headers({'content-type':type,...extra}),
 body:new ReadableStream({start(c){c.enqueue(content);c.close();}}),
});
function setup(events){
 const attempts=[],pauses=[];
 const fetcher=async(address,options)=>{
  attempts.push([address,options?.redirect,options?.method,options?.signal instanceof AbortSignal]);
  const e=events.shift(); if(e instanceof Error)throw e; return e;
 };
 return {attempts,pauses,run:(inputSha=sha)=>fetchPublisherSourcePdf(path,inputSha,{
  fetcher,pause:ms=>pauses.push(ms),now:()=>0,
 })};
}
test('retry transient HTTP once on the exact public URL, then require bytes and digest',async()=>{
 const x=setup([response(503,'text/html'),response(200)]);
 assert.deepEqual(await x.run(),bytes);
 assert.deepEqual(x.attempts,[[url,'error','GET',true],[url,'error','GET',true]]);
 assert.deepEqual(x.pauses,[750]);
 const y=setup([response(504),response(200)]);
 await assert.rejects(y.run('0'.repeat(64)),e=>publicAcquisitionFailure(e)?.sourceFailure==='digest');
 assert.equal(y.attempts.length,2);
});
test('rate limits require a bounded explicit wait; denied, redirect, wrong MIME and pin mismatches cannot retry',async()=>{
 for(const [single,reason] of [
  [response(403,'text/html'),'http-status'],
  [response(429,'text/html',bytes,{'retry-after':'25'}),'http-status'],
  [response(429,'text/html'),'http-status'],
  [{...response(200),url:url+'/changed'},'response-origin'],
  [response(200,'text/html'),'mime'],
  [response(200,'application/pdf',Buffer.from('not PDF')),'digest'],
 ]){
  const x=setup([single,response(200)]);
  await assert.rejects(x.run(),e=>publicAcquisitionFailure(e)?.sourceFailure===reason);
  assert.equal(x.attempts.length,1);
 }
 const x=setup([response(429,'text/html',bytes,{'retry-after':'2'}),response(200)]);
 await x.run();assert.deepEqual(x.pauses,[2000]);
});
test('one genuine timeout may retry; unrelated exception and TLS/redirect errors remain rejected',async()=>{
 const x=setup([new DOMException('test','TimeoutError'),response(200)]);
 assert.deepEqual(await x.run(),bytes);
 assert.equal(x.attempts.length,2);
 const unknown=new TypeError('untrusted URL or response text',{cause:{code:'CERT_HAS_EXPIRED'}});
 const no=setup([unknown,response(200)]);
 await assert.rejects(no.run(),e=>JSON.stringify(publicAcquisitionFailure(e))==='{"sourceFailure":"network"}');
 assert.equal(no.attempts.length,1);
 assert.equal(publicAcquisitionFailure(Error('secret')),null);
});

test('status 202 or a publisher challenge never reaches PDF parsing or retries, with a redacted boundary', async()=>{
 for(const [res,expected] of [
  [response(202,'text/html',bytes,{'x-amzn-waf-action':'challenge','retry-after':'2'}),
   {sourceFailure:'publisher-access-check',httpStatus:202,accessCheck:'challenge',retryAfter:'bounded'}],
  [response(202,'application/pdf',bytes,{'retry-after':'2'}),
   {sourceFailure:'publisher-incomplete',httpStatus:202,retryAfter:'bounded'}],
  [response(503,'text/html',bytes,{'x-amzn-waf-action':'captcha','retry-after':'300'}),
   {sourceFailure:'publisher-access-check',httpStatus:503,accessCheck:'captcha',retryAfter:'out-of-budget'}],
  [response(202,'text/html',bytes,{'x-amzn-waf-action':'private-token','retry-after':'unknown'}),
   {sourceFailure:'publisher-incomplete',httpStatus:202,retryAfter:'unusable'}],
 ]){
  const x=setup([res,response(200)]);
  await assert.rejects(x.run(),e=>{
   assert.deepEqual(publicAcquisitionFailure(e),expected);return true;
  });
  assert.equal(x.attempts.length,1);
  assert.deepEqual(x.pauses,[]);
 }
});

import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
test('already approved fixed source resolves exact SHA locally; known missing, wrong pin or foreign origin never fetch',async()=>{
 const root=await mkdtemp(join(tmpdir(),'publisher-source-cache-'));
 try{
  await mkdir(join(root,'fixtures'));await mkdir(join(root,'supplemental'));
  const manifest=Buffer.from(JSON.stringify({rows:[{id:'known',sha256:sha,bytes:bytes.length,sourceUrl:url}]}));
  await writeFile(join(root,'manifest.json'),manifest);await writeFile(join(root,'fixtures','known.pdf'),bytes);
  const options={fixedRoot:root,manifestSHA:createHash('sha256').update(manifest).digest('hex'),supplementalRoot:join(root,'supplemental')};
  const rejected=reason=>e=>publicAcquisitionFailure(e)?.sourceFailure===reason;
  assert.deepEqual(await readPinnedPublisherCache(path,sha,options),bytes);
  const unknownPath='2026/01/other-source.pdf',unknown=Buffer.from('%PDF-existing-novel'),unknownSHA=createHash('sha256').update(unknown).digest('hex');
  await writeFile(join(root,'supplemental',unknownSHA+'.pdf'),unknown);
  assert.deepEqual(await readPinnedPublisherCache(unknownPath,unknownSHA,options),unknown);
  await assert.rejects(readPinnedPublisherCache(unknownPath,unknownSHA,{...options,supplementalRoot:undefined}),rejected('cache-source-unbound'));
  await assert.rejects(readPinnedPublisherCache(path,unknownSHA,options),rejected('cache-source-digest'));
  await assert.rejects(readPinnedPublisherCache(unknownPath,sha,options),rejected('cache-source-origin'));
  await assert.rejects(readPinnedPublisherCache(path,sha,{...options,manifestSHA:'0'.repeat(64)}),rejected('cache-manifest-digest'));
  await writeFile(join(root,'fixtures','known.pdf'),Buffer.from('%PDF-drift'));
  await assert.rejects(readPinnedPublisherCache(path,sha,options),rejected('cache-source-digest'));
  await rm(join(root,'fixtures','known.pdf'));await writeFile(join(root,'supplemental',sha+'.pdf'),bytes);
  await assert.rejects(readPinnedPublisherCache(path,sha,options),rejected('cache-source-missing'));
  await symlink(join(root,'supplemental',sha+'.pdf'),join(root,'fixtures','known.pdf'));
  await assert.rejects(readPinnedPublisherCache(path,sha,options),rejected('cache-source-invalid'));
 }finally{await rm(root,{recursive:true,force:true});}
});

import {chmod,realpath,link} from 'node:fs/promises';
test('explicit trusted local source requires exact identity and private owned bytes, never falls back',async()=>{
 const root=await mkdtemp(join(process.cwd(),'test-trusted-local-'));
 const originalFetch=globalThis.fetch;let calls=0;globalThis.fetch=()=>{calls++;throw Error('network held')};
 try{
  const privateDir=join(await realpath(root),'private-drive-novellus');await mkdir(privateDir,{mode:0o700});
  const exact=join(privateDir,'exact-source.pdf');await writeFile(exact,bytes,{mode:0o600});
  assert.deepEqual(await readExactTrustedLocalSource(exact,sha,bytes.length),bytes);
  await assert.rejects(readExactTrustedLocalSource(exact,'0'.repeat(64),bytes.length));
  await assert.rejects(readExactTrustedLocalSource(exact,sha,bytes.length-1));
  await chmod(exact,0o644);await assert.rejects(readExactTrustedLocalSource(exact,sha,bytes.length));await chmod(exact,0o600);
  const alias=join(privateDir,'foreign.pdf');await link(exact,alias);
  await assert.rejects(readExactTrustedLocalSource(exact,sha,bytes.length));await rm(alias);
  await rm(exact);await writeFile(alias,bytes,{mode:0o600});await symlink(alias,exact);
  await assert.rejects(readExactTrustedLocalSource(exact,sha,bytes.length));
  assert.equal(calls,0);
 }finally{globalThis.fetch=originalFetch;await rm(root,{recursive:true,force:true});}
});
