import test from 'node:test';import assert from 'node:assert/strict';
import {ordinaryCommittedPageReady} from '../src/ordinary-visual-completion.mjs';
test('a committed body and image page is ready even when 383 later pages are unfinished',()=>{
 const doc={sections:Array.from({length:384},(_,i)=>({p:i+1})),illustratedPages:[1,2]};
 const job={doc,sections:[{}],imageSections:[{}],autoOcr:true};
 assert.equal(ordinaryCommittedPageReady(job,1),true);assert.equal(ordinaryCommittedPageReady(job,2),false);
 job.sections[1]={};assert.equal(ordinaryCommittedPageReady(job,2),false);
 job.imageSections[1]={};assert.equal(ordinaryCommittedPageReady(job,2),true);
 assert.equal(ordinaryCommittedPageReady(job,384),false);
});

test('a held missing frame is eligible again only when that exact page receives changed source/reading input',async()=>{
 const {captureOrdinaryHeldAttemptInput,reopenChangedOrdinaryHeldAttempts}=await import('../src/ordinary-visual-completion.mjs');
 const doc={sections:[{p:1},{p:2},{p:3}]},job={doc,sections:[{},{},{}],imageSections:[{},{},{}],publicTechnicalImagePending:new Set([1])};
 const q={doc,attempted:new Set([1,2,3]),frames:new Map([[2,{}]]),complete:new Set([2]),pageEvidence:new Map([[1,{}],[2,{}],[3,{}]]),persistence:new Map(),publisher:new Map(),strictPreviewPages:new Map(),attemptInputs:new Map([1,2,3].map(p=>[p,captureOrdinaryHeldAttemptInput(job,p)]))};
 assert.deepEqual(reopenChangedOrdinaryHeldAttempts(q,job),[]);
 job.imageSections[1]={};assert.deepEqual(reopenChangedOrdinaryHeldAttempts(q,job),[]);assert.equal(q.complete.has(2),true);
 job.publicTechnicalImagePending.delete(1);job.imageSections[0]={};
 assert.deepEqual(reopenChangedOrdinaryHeldAttempts(q,job),[1]);
 assert.equal(q.attempted.has(1),false);assert.equal(q.pageEvidence.has(1),false);assert.equal(q.complete.has(2),true);assert.equal(q.attempted.has(3),true);
 assert.deepEqual(reopenChangedOrdinaryHeldAttempts(q,job),[]);
 q.attempted.add(1);q.attemptInputs.set(1,captureOrdinaryHeldAttemptInput(job,1));assert.deepEqual(reopenChangedOrdinaryHeldAttempts(q,job),[]);
});
