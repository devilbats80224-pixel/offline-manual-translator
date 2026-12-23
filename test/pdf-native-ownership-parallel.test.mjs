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
 const good={scope:'isolated-paired-proof',memory:8,cores:4,pointer:'fine',mobile:false};
 assert.equal(allowParallelNativeOwnership(good),true);
 for(const patch of [{scope:'ordinary-save',cores:256,memory:64},{scope:undefined},{scope:'unrecognized'},{memory:undefined},{memory:4},{cores:2},{cores:4.5},{mobile:true},{mobile:undefined},{pointer:'coarse'}])
  assert.equal(allowParallelNativeOwnership({...good,...patch}),false);
});

test('ready and child telemetry require exact private identity; only reviewed scale pair settles',async()=>{
 const {nativeOwnershipChildReady,readNativeOwnershipChildProgress,createNativeOwnershipChild,serveNativeOwnershipChild}=await import('../src/pdf-native-ownership-parallel.mjs');
 const {createHash}=await import('node:crypto');
 const ready={kind:'native-omission-child-ready',version:identity.version};
 assert.equal(nativeOwnershipChildReady(ready,identity.version),true);
 for(const r of [{...ready,nonce},{...ready,version:hash('f')},{...ready,kind:'other'}])assert.equal(nativeOwnershipChildReady(r,identity.version),false);
 const progress={kind:'native-omission-child-progress',...identity,phase:'omission-child-scale-5'};
 assert.equal(readNativeOwnershipChildProgress(progress,identity),progress.phase);
 for(const r of [{...progress,nonce:'b'.repeat(32)},{...progress,phase:'reviewed'},{...progress,proofs:child}])assert.equal(readNativeOwnershipChildProgress(r,identity),null);
 const input=Object.fromEntries(['source','owned','omitted','retained'].map((k,i)=>[k,new TextEncoder().encode('%PDF-1.7 test '+i)]));
 const digest=b=>createHash('sha256').update(b).digest('hex');input.binding={sourceSha:digest(input.source),draftSha:digest(input.omitted),groupSha:identity.groupSha,pageNumber:1};input.sourceRect=[1,2,3,4];
 const channel=new MessageChannel(),phases=[],local=createNativeOwnershipChild(channel.port1,identity.version,{onPhase:p=>phases.push(p)});
 assert.ok(serveNativeOwnershipChild(channel.port2,identity.version,async(value,note)=>{
  assert.deepEqual(value.sourceRect,input.sourceRect);note('omission-child-start');note('omission-child-scale-1');note('omission-child-scale-5');return child;
 }));
 assert.deepEqual(await local.run(input),child);assert.deepEqual(phases,['omission-child-dispatched','omission-child-start','omission-child-scale-1','omission-child-scale-5']);assert.equal(await local.run(input),null);
 const cancelled=new MessageChannel(),pending=createNativeOwnershipChild(cancelled.port1,identity.version);const running=pending.run(input);pending.close();cancelled.port2.close();assert.equal(await running,null);
 const spoof=new MessageChannel(),client=createNativeOwnershipChild(spoof.port1,identity.version,{onPhase:()=>assert.fail('stale progress accepted')});
 spoof.port2.onmessage=({data})=>{spoof.port2.postMessage({kind:'native-omission-child-progress',...Object.fromEntries(Object.keys(identity).map(k=>[k,data[k]])),nonce:'0'.repeat(32),phase:'omission-child-start'});spoof.port2.close();};
 assert.equal(await client.run(input),null);
});
