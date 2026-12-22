import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';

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
 return {attempts,pauses,run:(inputSha=sha)=>publisherSourcePdf(path,inputSha,{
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
