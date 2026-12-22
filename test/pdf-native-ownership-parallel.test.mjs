import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeNativeOwnershipProofs,readNativeOwnershipChildReply,allowParallelNativeOwnership} from '../src/pdf-native-ownership-parallel.mjs';
const hash=n=>n.repeat(64), nonce='a'.repeat(32);
const identity={version:hash('b'),nonce,sourceSha:hash('c'),draftSha:hash('d'),pageNumber:1,groupSha:hash('e')};
const scale=n=>({scale:n,changed:121,retained:32});
const owner=[1.8,2.7,4].map(scale),child=[1,5].map(scale);
test('only exactly two disjoint complete independent native proof partitions can be joined',()=>{
 assert.deepEqual(mergeNativeOwnershipProofs(owner,child).map(r=>r.scale),[1,1.8,2.7,4,5]);
 for(const forged of [[],[scale(1)],[scale(5),scale(1)],[scale(1),scale(1)],[scale(1),scale(4)],[scale(1),{...scale(5),changed:0}]]){
  assert.equal(mergeNativeOwnershipProofs(owner,forged),null);
 }
 assert.equal(mergeNativeOwnershipProofs(owner.slice(1),child),null);
});
test('private child proof must match the one version, nonce, source, draft, page and exact scope',()=>{
 const message={kind:'native-omission-child-reviewed',...identity,proofs:child};
 assert.deepEqual(readNativeOwnershipChildReply(message,identity),child);
 for(const field of Object.keys(identity))assert.equal(readNativeOwnershipChildReply({...message,[field]:'stale'},identity),null);
 assert.equal(readNativeOwnershipChildReply({...message,proofs:[...child,scale(5)]},identity),null);
 assert.equal(readNativeOwnershipChildReply({...message,kind:'scoped-reviewed'},identity),null);
});
test('second ownership renderer needs positive natural capacity, desktop and fine pointer',()=>{
 const good={memory:8,cores:4,pointer:'fine',mobile:false};
 assert.equal(allowParallelNativeOwnership(good),true);
 for(const patch of [{memory:undefined},{memory:4},{cores:2},{cores:4.5},{mobile:true},{mobile:undefined},{pointer:'coarse'}])
  assert.equal(allowParallelNativeOwnership({...good,...patch}),false);
});
