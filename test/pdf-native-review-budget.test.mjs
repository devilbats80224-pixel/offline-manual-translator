import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesNativeReviewDeadline,startNativeReviewJob} from '../src/pdf-native-review-budget.mjs';

test('prebind and postbind share an end-to-end deadline; late results never escape even ahead of timer callback',async()=>{
 let now=250,downstream;
 const work=async signal=>{
  assert.equal(signal.aborted,false);
  now+=8500;
  downstream=signal;
  now+=501;
  return {proof:'late'};
 };
 const job=startNativeReviewJob({work,clock:()=>now});
 assert.equal(await job.pending,null);
 assert.equal(downstream.aborted,true);
});
test('document switch aborts outstanding prebind and resolves null before a delayed result can arrive',async()=>{
 let seen,release;
 const held=new Promise(resolve=>{release=resolve;});
 const job=startNativeReviewJob({work:async signal=>{seen=signal;return held;}});
 await Promise.resolve();
 assert.equal(seen.aborted,false);job.cancel();
 assert.equal(await job.pending,null);assert.equal(seen.aborted,true);
 release({proof:'late'});assert.equal(await job.pending,null);
});
test('normal on-time reviewed bytes unaffected and no late cancellation of approved prior result',async()=>{
 const result={proof:'on-time'};let seen;
 const job=startNativeReviewJob({work:async signal=>{seen=signal;return result;}});
 assert.equal(await job.pending,result);job.cancel();
 assert.equal(seen.aborted,false);
});

test('cancel arriving during actual receiving PDF reopen destroys its PDF.js task before any layout result',async()=>{
 const {rereadWorkerNativeTarget}=await import('../src/pdf-native-browser-readback.mjs');
 let entered,release,opens=0,destroys=0;
 const opened=new Promise(resolve=>{entered=resolve;});
 const held=new Promise(resolve=>{release=resolve;});
 const content=new Uint8Array([1,2,3]);
 const job=startNativeReviewJob({work:async signal=>{
  // Covers the same signal crossing prebind/worker and into the actual
  // receiving function, not a second budget or a new AbortController.
  await Promise.resolve();
  return rereadWorkerNativeTarget({sourcePdf:content,draftPdf:content,plan:{pageCount:1,pageNumber:1},
   signal,open(){
    opens++;entered();
    return {promise:held,async destroy(){destroys++;release({numPages:1});}};
   }});
 }});
 // If the real route refuses before open, fail at that boundary rather
 // than awaiting a callback that the refused route can never invoke.
 assert.equal(await Promise.race([opened.then(()=>true),job.pending.then(()=>false)]),true,'receiving PDF must open before the native review settles');job.cancel();
 assert.equal(await job.pending,null);
 assert.equal(job.signal.aborted,true);assert.equal(opens,1);assert.equal(destroys,1);
});

test('opt-in host reproof retains only the original absolute abort after the Worker result settles',async()=>{
 const life=startNativeReviewJob({milliseconds:45,keepSignalForHost:true,work:()=>Object.freeze({ready:true})});
 assert.equal((await life.pending).ready,true);
 assert.equal(life.signal.aborted,false);
 await new Promise(done=>life.signal.addEventListener('abort',done,{once:true}));
 assert.ok(life.signal.aborted);
 assert.equal(matchesNativeReviewDeadline(life.signal,life.remaining),false);
});

test('a capped retry cannot restart or extend its original absolute deadline',async()=>{
 let now=0;
 const initial=startNativeReviewJob({clock:()=>now,work:()=>null});await initial.pending;
 now=8900;
 let dispatched=false;
 const retry=startNativeReviewJob({clock:()=>now,remainingCap:initial.remaining,work:()=>{
  dispatched=true;now=9001;return {mustNotEscape:true};
 }});
 assert.equal(await retry.pending,null);assert.equal(dispatched,true);assert.equal(retry.signal.aborted,true);
 initial.cancel();
 let canceledDispatch=false;
 const canceled=startNativeReviewJob({clock:()=>now,remainingCap:initial.remaining,work:()=>{canceledDispatch=true;}});
 assert.equal(await canceled.pending,null);assert.equal(canceledDispatch,false);
});

test('private progress lease is one-use, silent actual idle watchdog still aborts, no forged external signal',async()=>{
 const {claimNativeReviewProgress}=await import('../src/pdf-native-review-budget.mjs');
 assert.equal(claimNativeReviewProgress(new AbortController().signal),null);
 let seen,release;const held=new Promise(r=>release=r);
 const life=startNativeReviewJob({milliseconds:30,progressCurrent:()=>true,work:signal=>{seen=signal;return held;}});
 await Promise.resolve();const lease=claimNativeReviewProgress(seen);assert.ok(lease);
 assert.equal(claimNativeReviewProgress(seen),null);assert.equal(lease.advance('source-bound'),true);
 assert.equal(lease.advance('source-bound'),false);assert.equal(lease.advance('unknown'),false);
 assert.equal(await life.pending,null);assert.equal(life.signal.aborted,true);
 release({untrustedLate:true});assert.equal(lease.advance('omission-serial-scale-1'),false);
});
test('a live native operation has no clock-only rejection but cancellation and source retirement revoke the exact lease',async()=>{
 let now=0,live=true,finish;const operation=startNativeReviewJob({currentLease:true,progressCurrent:()=>live,clock:()=>now,work:()=>new Promise(r=>{finish=r;})});
 await Promise.resolve();now=999999;assert.equal(operation.remaining(),Infinity);assert.equal(matchesNativeReviewDeadline(operation.signal,operation.remaining),true);
 finish('actual source result');assert.equal(await operation.pending,'actual source result');
 const canceled=startNativeReviewJob({currentLease:true,progressCurrent:()=>live,work:()=>new Promise(()=>{})});await Promise.resolve();canceled.cancel();assert.equal(await canceled.pending,null);assert.equal(canceled.signal.aborted,true);
 const stale=startNativeReviewJob({currentLease:true,progressCurrent:()=>live,work:()=>new Promise(()=>{})});await Promise.resolve();live=false;assert.equal(await stale.pending,null);assert.equal(stale.signal.aborted,true);
});
