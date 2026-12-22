import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeNativeSaveFailure} from './native-save-custody.mjs';

test('native Save red distinguishes missing reply from reopened original without leaking raw values',()=>{
 const secret='https://example.invalid/private-sentinel';
 const row=summarizeNativeSaveFailure({gate:'translated-text',accept:true,
  observed:{stats:{requests:1,matchedSource:1,reviewed:0,opaque:0,private:secret},
   custody:{loadAt:10,matchedSentAt:100,saveAt:120,closedAt:9070,reply:secret,replyAt:null,matchingPortSeen:true},
   reopenObservedAt:9200},
  output:{downloadMs:9020,pageCount:1,reopened:true,sameAsFixture:true,translated:false,sourceRetained:true,
   neighborRetained:true,partRetained:true,raw:secret}});
 assert.equal(row.gate,'translated-text');
 assert.equal(row.reopened.translated,false);
 assert.equal(row.reopened.sourceRetained,true);
 assert.equal(row.requestToCloseMs,8970);
 assert.equal(row.requestToReplyMs,null);
 assert.equal(row.reply,null);
 assert.equal(row.saveToReopenObservationMs,9080);
 assert.equal(row.staging,'not-observable-at-test-boundary');
 assert.ok(!JSON.stringify(row).includes(secret));
});

test('no observation is neither a no-worker claim nor successful reopen',()=>{
 const row=summarizeNativeSaveFailure({gate:'invalid private value',accept:false,output:{downloadMs:Infinity}});
 assert.equal(row.gate,'unknown');
 assert.equal(row.supported,false);
 assert.equal(row.stats.requests,null);
 assert.equal(row.downloadMs,null);
 assert.equal(row.reopened.translated,null);
 assert.equal(row.saveToReopenObservationMs,null);
});

test('same-run first worker boundary reports only observed timestamps and a classified cause',()=>{
 const secret='untrusted worker exception text';
 const summarize=custody=>summarizeNativeSaveFailure({gate:'translated-text',accept:true,
  observed:{stats:{requests:1,matchedSource:1},custody:{matchedSentAt:100,closedAt:9100,...custody}}});
 assert.equal(summarize({postThrewAt:105}).wire.boundary,'dispatch-threw');
 assert.equal(summarize({postReturnedAt:102,workerErrorAt:210,errorText:secret}).wire.boundary,'worker-error-event');
 assert.equal(summarize({postReturnedAt:102,workerMessageErrorAt:215}).wire.boundary,'worker-default-messageerror');
 assert.equal(summarize({postReturnedAt:102,portMessageErrorAt:220}).wire.boundary,'private-port-messageerror');
 const unknown=summarize({postReturnedAt:102,terminatedAt:9101,errorText:secret});
 assert.equal(unknown.wire.boundary,'dispatched-no-reply');
 assert.equal(unknown.wire.terminatedAt,9101);
 assert.ok(!JSON.stringify(unknown).includes(secret));
 assert.equal(summarize({}).wire.boundary,'dispatch-completion-unobserved');
 assert.equal(summarize({postReturnedAt:102,workerErrorAt:9200}).wire.boundary,'dispatched-no-reply');
 const both=summarize({postReturnedAt:102,replyAt:400,workerErrorAt:350});
 assert.equal(both.wire.boundary,'worker-error-event');
});
