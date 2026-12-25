import test from 'node:test';
import assert from 'node:assert/strict';
import {publicRasterHeadingDiagnostic,isRasterHeadingWorkerStage} from '../src/native-raster-heading-diagnostic.mjs';
import {createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
import {createHash} from 'node:crypto';
import {MessageChannel} from 'node:worker_threads';
const base={page:6,closed:1,targetMatch:1,candidates:12,matched:1,rawFailed:11,sourceBound:1,retained:1,placed:0,direct:true,enabled:true,fallback:true,pageStage:'display-worker-proof-unavailable',host:'not-attempted',workerStage:'heading-backing-held'};
test('only bounded typed heading diagnostics survive; invalid/malformed fields and accessor do not leak',()=>{
 const p=publicRasterHeadingDiagnostic({...base,ignored:'source material never surfaced'});assert.deepEqual(p,base);
 for(const k of ['placed','targetMatch','rawFailed','sourceBound','retained','candidates'])assert.equal(publicRasterHeadingDiagnostic({...base,[k]:'2'}),null);
 assert.equal(publicRasterHeadingDiagnostic({...base,sourceBound:12}),null);
 assert.equal(publicRasterHeadingDiagnostic({...base,placed:2}),null);
 assert.equal(publicRasterHeadingDiagnostic({...base,page:25}),null);
 const q=publicRasterHeadingDiagnostic({...base,workerStage:'https://private.example'});assert.equal(q.workerStage,'other-held');
 let called=0;const bad={...base};Object.defineProperty(bad,'rawFailed',{get(){called++;return 11;}});assert.equal(publicRasterHeadingDiagnostic(bad),null);assert.equal(called,0);
 assert.ok(isRasterHeadingWorkerStage('heading-omission-foreign'));assert.equal(isRasterHeadingWorkerStage('heading-omission-unknown'),false);
});
test('new heading refusal is identity-bound no-op only, never a receipt or accepted wrong nonce',async()=>{
 const version='a'.repeat(64),source=new TextEncoder().encode('%PDF-1.7\nsynthetic structural no-op test'),sourceSha=createHash('sha256').update(source).digest('hex');
 const row={kind:'display',rowIndex:0,original:'Control',localized:'控制',current:'控制',boxes:[{x:20,y:30,w:40,h:10}]};
 const run=async(mutate,multiple=false)=>{
  const seen=[],client=createNativePdfWorkerClient({version,newChannel:()=>new MessageChannel(),deadline:2000,start:()=>({terminate(){},postMessage(m){
   const d={kind:'scoped-no-op',version,nonce:m.nonce,sourceSha:m.sourceSha,pageNumber:1,stage:'heading-backing-held'};mutate?.(d);m.replyPort.postMessage(d);m.replyPort.close();
  }})});
  assert.equal(await client({source:source.slice(),sourceSha,scopedPage:{pageNumber:1,view:[0,0,100,100],displayRotation:0,rows:multiple?[row,{...row,rowIndex:1,boxes:[{x:20,y:10,w:40,h:10}]}]:[row]},onStage:s=>seen.push(s)}),null);return seen[0];
 };
 assert.equal(await run(),'heading-backing-held');assert.equal(await run(d=>d.nonce='f'.repeat(32)),'worker-reply-admission');
 assert.equal(await run(d=>d.stage='heading-private-text'),'worker-reply-admission');
 assert.equal(await run(d=>d.pageNumber=2),'worker-reply-admission');
 assert.equal(await run(undefined,true),'worker-reply-admission');
});
