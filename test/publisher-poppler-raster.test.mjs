import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {verifyIndependentRasterResult,publicPopplerFailure} from './publisher-poppler-raster.mjs';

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
 assert.equal(failure(timeout,'timeout').processError,'timeout');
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
