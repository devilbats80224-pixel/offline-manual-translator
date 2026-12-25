import test from 'node:test';
import assert from 'node:assert/strict';
import {disjointFitWireRequest,disjointFitWireProof} from '../src/pdf-native-disjoint-fit-wire.mjs';
import {boundedScopedSaveWorkerRequest,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {boundedSourceSHA256 as hash} from '../src/bounded-source-sha.mjs';
const edition='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f';
// Shape-only synthetic packet tied to a real catalog edition; no claim that
// it matches original source. The independent real-source gate must reject.
const box={x:10,y:20,w:60,h:11.2898},row={rowIndex:25,original:'Generic source',localized:'通用內容',boxes:[box]};
const packet={pageNumber:1,view:[0,0,612,792],displayRotation:0,nativeFit:{revision:1},rows:[row]};
const sourceScope=[9,17,71,29],placementScope=[9,17,95,29],proof={revision:1,rowIndex:25,sourceSHA:hash(row.original),targetSHA:hash(row.localized),sourceScope,placementScope,placement:{x:10,y:20,size:8},advances:[1000,1000,1000,1000],requiredPx:128,measuredFenceUsed:true,sourceOnly:true,hostAdmitted:false,paintAuthority:false};
const scopes=[placementScope],proofs=[1,1.5].map(scale=>({scale,removed:[20],written:[20],finalDelta:[20]}));
test('one exact native fit wire shape and immutable proof, no host or paint grants',()=>{
 assert.deepEqual(disjointFitWireRequest(edition,packet),packet);
 assert.deepEqual(disjointFitWireProof(packet,edition,scopes,proofs,proof),proof);
 const safe=boundedScopedSaveWorkerRequest({source:new TextEncoder().encode('%PDF-1.7\nsynthetic'),sourceSha:edition,scopedPage:packet},'a'.repeat(64));
 assert.ok(safe);assert.deepEqual(safe.scopedPage,packet);assert.equal(isNativeWorkerReceipt({...proof,read:()=>new Uint8Array()}),false);
});
test('foreign revision, source/target, accessor, multiple rows, smaller size or authority rejected',()=>{
 for(const bad of [{...packet,nativeFit:{revision:0}},{...packet,rows:[row,row]},{...packet,displayRotation:90},{...packet,rows:[{...row,boxes:[{...box,get x(){throw Error('not invoked');}}]}]},{...packet,atomicPrimary:{}}])assert.equal(disjointFitWireRequest(edition,bad),null);
 assert.equal(disjointFitWireRequest('0'.repeat(64),packet),null);
 for(const bad of [{...proof,hostAdmitted:true},{...proof,paintAuthority:true},{...proof,revision:2},{...proof,targetSHA:'0'.repeat(64)},{...proof,sourceScope:[0,0,100,100]},{...proof,placement:{...proof.placement,size:7.99}},{...proof,placement:{...proof.placement,x:10.1}},{...proof,advances:[1000]}])assert.equal(disjointFitWireProof(packet,edition,scopes,proofs,bad),null);
 assert.equal(disjointFitWireProof(packet,edition,scopes,[proofs[0]],proof),null);
});
