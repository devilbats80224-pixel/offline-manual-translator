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
 assert.equal(calls.length,3);
 const compact=calls[2];
 assert.deepEqual(calls,[source,mask,compact]);
 assert.match(compact,/QZXMN\d{4}XZQ/u);
 assert.equal(compact.replace(/QZXMN\d{4}XZQ/u,'AB-042'),source);
 calls.length=0;
 const fast=await renderer.renderText(source,terms,request,{verifiedFailedAnchorRetry:t=>t===mask});
 assert.deepEqual(fast,normal);
 assert.equal(fast.review,true);
 assert.deepEqual(calls,[source,compact],'only the proved ineffective request is omitted; the distinct compact alternative remains eligible');
 calls.length=0;
 const both=await renderer.renderText(source,terms,request,{verifiedFailedAnchorRetry:t=>t===mask||t===compact});
 assert.deepEqual(both,normal);
 assert.deepEqual(calls,[source],'each exact failed encoding is independently omitted');
 calls.length=0;
 const safe=await renderer.renderText(source,terms,request,{verifiedFailedAnchorRetry:()=>{throw Error('proof unavailable');}});
 assert.deepEqual(safe,normal);
 assert.deepEqual(calls,[source,mask,compact]);
});

test('a different edition, engine, or masked request takes the normal inference path',async()=>{
 const {knownFailedAnchorRetry,reviewedAnchorProofEngine}=await import('../src/anchor-retry-proof.mjs');
 const edition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const query='A new source term QZXMNAB0000CDXZQ is unrelated to the proved work.';
 assert.equal(await knownFailedAnchorRetry({documentDigest:'0'.repeat(64),engine:reviewedAnchorProofEngine,query}),false);
 assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:'0'.repeat(64),query}),false);
 assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:reviewedAnchorProofEngine,query}),false);
});

test('only the two independently reviewed engines may omit an exact known masked retry',async()=>{
 const {knownFailedAnchorRetry,reviewedAnchorProofEngine}=await import('../src/anchor-retry-proof.mjs');
 const originalCrypto=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 const literal=s=>Uint8Array.from(s.match(/../g),h=>parseInt(h,16)).buffer;
 const edition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const known='12c496a584148bdf19dafd6dd48f4edb89ecd211bb06f85ba5546cc0e6a7f639';
 const engine='fd375803eb9b0ebe89ecb9abf9d894f1054a4d951ea0ffb76d9da93ea907a81a';
 const query='Synthetic fixture QZXMNAB0000CDXZQ';
 let calls=0;
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:{digest:async()=>{calls++;return literal(known);}}}});
 try{
  for(const candidate of [reviewedAnchorProofEngine,engine]){
   assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:candidate,query}),true);
  }
  assert.equal(await knownFailedAnchorRetry({documentDigest:edition,engine:engine.slice(0,-1)+'b',query}),false);
  assert.equal(await knownFailedAnchorRetry({documentDigest:'0'.repeat(64),engine,query}),false);
  assert.equal(calls,2,'unverified identity or source must not reach the digest check');
 }finally{if(originalCrypto)Object.defineProperty(globalThis,'crypto',originalCrypto);else delete globalThis.crypto;}
});
