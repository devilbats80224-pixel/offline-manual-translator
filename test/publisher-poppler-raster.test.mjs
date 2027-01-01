import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {verifyIndependentRasterResult,publicPopplerFailure,rendererExited} from './publisher-poppler-raster.mjs';

const run=(program,options={})=>spawnSync(process.execPath,['-e',program],{encoding:'buffer',...options});
const failure=(result,reason)=>{
 let received;
 assert.throws(()=>verifyIndependentRasterResult(result,20),e=>{
  assert.equal(e.message,'independent Poppler reopen or render failed');
  received=publicPopplerFailure(e);assert.equal(received.rasterFailure,reason);return true;
 });
 assert.equal(received.timeoutMs,20000);assert.equal(received.maxBufferBytes,16*1024*1024);
 assert.equal(received.elapsedMs,20);
 assert.ok(!JSON.stringify(received).includes('private synthetic diagnostic text'));
 return received;
};
test('independent raster preserves actual subprocess timeout, signal, exit and output rejection without printing stderr',()=>{
 const timeout=run('setTimeout(()=>{},1000)',{timeout:20});
 assert.equal(timeout.error?.code,'ETIMEDOUT');
 assert.equal(rendererExited(timeout.pid),true,'the actual spawned timeout process has exited');
 assert.equal(rendererExited(process.pid),false,'a live or reused PID cannot admit a retry');
 assert.equal(failure(timeout,'timeout').processError,'timeout');
 assert.equal(failure({error:{code:'ENOENT'},stdout:Buffer.alloc(0)},'renderer-unavailable').processError,'renderer-unavailable');
 const signaled=run("process.kill(process.pid,'SIGTERM')");
 assert.equal(failure(signaled,'terminated-signal').signal,'SIGTERM');
 const nonzero=run("process.stderr.write('private synthetic diagnostic text');process.exit(7)");
 const witness=failure(nonzero,'nonzero-or-missing-exit');assert.equal(witness.exitStatus,7);assert.equal(witness.stderrBytes,33);
 assert.equal(failure(run(''),'empty-output').stdoutBytes,0);
 failure(run("process.stdout.write('private synthetic diagnostic text')"),'invalid-ppm-header');
 failure(run("process.stdout.write('P6\\n2 1\\n255\\n');process.stdout.write(Buffer.alloc(3))"),'invalid-ppm-length');
 const buffer=run("process.stdout.write(Buffer.alloc(16384))",{maxBuffer:32});
 assert.equal(failure(buffer,'buffer-limit').processError,'buffer-limit');
 assert.equal(failure({error:{code:'not-allowed private synthetic diagnostic text'},stdout:Buffer.alloc(0)},'process-error').processError,'other');
 assert.equal(publicPopplerFailure(new Error('independent Poppler reopen or render failed')),null);
});
test('valid independent renderer bytes still reopen with exactly the old P6 dimensions and pixels',()=>{
 const result=run("process.stdout.write('P6\\n2 1\\n255\\n');process.stdout.write(Buffer.from([0,1,2,3,4,5]))");
 const raster=verifyIndependentRasterResult(result,10);assert.deepEqual(raster,{w:2,h:1,pix:Buffer.from([0,1,2,3,4,5])});
});

test('saved-render timeout retries one reaped process on byte-identical input and only fresh raster output',async()=>{
 const {runIndependentPublisherRaster}=await import('./publisher-poppler-raster.mjs');
 const {createHash}=await import('node:crypto');
 const bytes=Buffer.from('synthetic input only'),sha=createHash('sha256').update(bytes).digest('hex');
 const events=[],inputs=[],closed=[];
 const first={pid:42,error:{code:'ETIMEDOUT'},status:null,signal:'SIGTERM',stdout:Buffer.from('discard even partial output'),stderr:Buffer.alloc(0)};
 const second={pid:43,status:0,signal:null,stdout:Buffer.from('P6\n1 1\n255\nabc'),stderr:Buffer.alloc(0)};
 assert.throws(()=>verifyIndependentRasterResult(first,20000),e=>publicPopplerFailure(e)?.rasterFailure==='timeout');
 const raster=runIndependentPublisherRaster(bytes,1,{phase:'saved',observe:r=>events.push(r),spawnAttempt(input,page){
  assert.equal(page,1);assert.deepEqual(input,bytes);inputs.push(input);return inputs.length===1?first:second;
 },hasExited(pid){closed.push(pid);return true;}});
 assert.deepEqual(raster,{w:1,h:1,pix:Buffer.from('abc')});assert.equal(inputs.length,2);assert.notEqual(inputs[0],inputs[1]);assert.deepEqual(closed,[42]);
 assert.deepEqual(events.map(x=>[x.event,x.attempt]),[['pre-render',1],['render-result',1],['pre-render',2],['render-result',2]]);
 assert.ok(events.every(x=>x.page===1&&x.phase==='saved'&&x.inputSHA===sha&&x.inputBytes===bytes.length));
 assert.equal(events[1].outcome,'retry-timeout');assert.equal(events[3].outcome,'verified');
 assert.ok(!JSON.stringify(events).includes('discard even partial output'));
});
test('saved-render retry fails closed for uncertain exit, other errors, source phase, repeated timeout, stale/no output and byte drift',async()=>{
 const {runIndependentPublisherRaster}=await import('./publisher-poppler-raster.mjs');
 const timeout=()=>({pid:42,error:{code:'ETIMEDOUT'},status:null,signal:'SIGTERM',stdout:Buffer.alloc(0),stderr:Buffer.alloc(0)});
 const success=()=>({pid:43,status:0,signal:null,stdout:Buffer.from('P6\n1 1\n255\nabc'),stderr:Buffer.alloc(0)});
 for(const mode of ['uncertain-exit','exit-probe-error','other-error','source-phase','wrong-signal','wrong-status','missing-pid','repeat-timeout','no-output','input-drift','attempt-mutation','between-attempt-drift']){
  let calls=0;const bytes=Buffer.from('untouched synthetic');const events=[];
  assert.throws(()=>runIndependentPublisherRaster(bytes,1,{phase:mode==='source-phase'?'source':'saved',observe:r=>{events.push(r);if(mode==='between-attempt-drift'&&r.outcome==='retry-timeout')bytes[0]=0;},hasExited:()=>{if(mode==='exit-probe-error')throw Error('private probe content');return mode!=='uncertain-exit';},spawnAttempt(input){
   calls++;const r=calls===1?timeout():success();
   if(mode==='other-error')r.error={code:'EPIPE'};
   if(mode==='wrong-signal')r.signal='SIGKILL';
   if(mode==='wrong-status')r.status=1;
   if(mode==='missing-pid')delete r.pid;
   if(mode==='repeat-timeout'&&calls===2)return timeout();
   if(mode==='no-output'&&calls===1)r.stdout=success().stdout;
   if(mode==='no-output'&&calls===2)r.stdout=Buffer.alloc(0);
   if(mode==='input-drift')bytes[0]=0;
   if(mode==='attempt-mutation')input[0]=0;
   return r;
  }}),e=>publicPopplerFailure(e)!==null,mode);
  assert.equal(calls,['repeat-timeout','no-output'].includes(mode)?2:1,mode);
  assert.ok(!events.some(x=>x.outcome==='verified'),mode);
  assert.equal(events.at(-1).outcome,'terminal-failure',mode);
 }
});
