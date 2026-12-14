import assert from 'node:assert/strict';
import test from 'node:test';
import * as renderer from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const terms=renderer.parseGlossary(defaultTerms('fab'));
test('an invalid masked retry can be omitted without changing the draft or hiding its review flag',async()=>{
 const source='Please retain sensor AB-042 during this comparison.';
 const raw='比較時請保留感測器。';
 const mask=renderer.protect(source,terms).text;
 const calls=[];
 const request=async t=>{calls.push(t);return t===mask?'沒有保留原文標記。':raw;};
 const normal=await renderer.renderText(source,terms,request);
 assert.equal(calls.length,2);
 calls.length=0;
 const fast=await renderer.renderText(source,terms,request,{verifiedFailedAnchorRetry:t=>t===mask});
 assert.deepEqual(fast,normal);
 assert.equal(fast.review,true);
 assert.deepEqual(calls,[source],'once the exact masked attempt is confirmed ineffective it need not run twice');
 calls.length=0;
 const safe=await renderer.renderText(source,terms,request,{verifiedFailedAnchorRetry:()=>{throw Error('proof unavailable');}});
 assert.deepEqual(safe,normal);
 assert.equal(calls.length,2);
});

test('a different edition, engine, or masked request takes the normal inference path',async()=>{
 const {knownFailedAnchorRetry,reviewedAnchorProofEngine}=await import('../src/anchor-retry-proof.mjs');
 const edition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const query='A new source term QZXMNAB0000CDXZQ is unrelated to the proved work.';
 assert.equal(await knownFailedAnchorRetry({documentDigest:'0'.repeat(64),engine:reviewedAnchorProofEngine,query}),false);
 assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:'0'.repeat(64),query}),false);
 assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:reviewedAnchorProofEngine,query}),false);
});
