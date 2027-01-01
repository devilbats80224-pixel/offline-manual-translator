import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicReviewedNativeGroupPages} from '../src/public-reconstructed-body-reading.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import * as policy from '../src/ordinary-reviewed-group-source-plan.mjs';
test('real Fo07 source group page completes independently without hydrating other native pages; strict full source retries only deferred groups',async()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),known=new Set(publicReviewedNativeGroupPages.filter(x=>x.edition===p.rawSHA).map(x=>x.page)),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(known.has(4));const hydrated=new Set([4]),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton.map((s,i)=>({...s,p:i+1})),lazyNativeGeometry:true,nativePageHydrated:p=>hydrated.has(p),hydrateAllNativePages(){throw Error('ordinary page must not hydrate full source');}};
 const prepared=new Set([4,5]),deferred=new Set([4]),plan=policy.planOrdinaryReviewedGroupSource({doc,knownPages:known,prepared,deferred,explicitNativeAll:false});assert.equal(plan.wholeReady,false);assert.equal(plan.deferWholeSource(4),true);assert.equal(plan.canPrepareNativeGroup(4),false);assert.equal(plan.deferWholeSource(5),false);assert.equal(plan.prepared,prepared);
 const f=await readBundledCompletedVisualFrame(prior,4,{current:()=>hydrated.size===1});assert.ok(f?.current());assert.ok(readVerifiedInstalledVisualArchive(f,{page:4,body:prior.body[3],image:prior.images[3]})?.current());assert.deepEqual([...hydrated],[4]);
 // Explicit true native Save's real hydration is external to this planner.
 for(let i=1;i<=p.pages;i++)hydrated.add(i);
 const ordinary=policy.planOrdinaryReviewedGroupSource({doc,knownPages:known,prepared,deferred,explicitNativeAll:false});assert.equal(ordinary.canPrepareNativeGroup(4),true);assert.equal(ordinary.prepared,prepared);
 const full=policy.planOrdinaryReviewedGroupSource({doc,knownPages:known,prepared,deferred,explicitNativeAll:true});assert.equal(full.wholeReady,true);assert.equal(full.canPrepareNativeGroup(4),true);assert.equal(full.prepared.has(4),false);assert.equal(full.prepared.has(5),true);assert.equal(prepared.has(4),true);
});

test('actual Fo10 pending exact reconstructed body claims select only their current source pages before Save readiness',async()=>{
 const p=packs.find(x=>x.id==='foamtec-10'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton),lazyNativeGeometry:true};
 const {pendingOrdinaryReconstructedPrimaryPages}=policy;
 assert.ok(prior.completedFramePages.includes(2));assert.ok(prior.completedFramePages.includes(5));assert.equal(prior.paintAuthority,false);
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior}),[],'the actual current source-derived p5 no longer needs redundant primary proof');
 // Exercise the same genuine installed source with its former exact target
 // rather than demanding that a completed page remain pending forever.
 const current=prior.body[4].result.slice();prior.body[4].result=p.body[4].result.slice();
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior}),[5]);
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent:page=>page===5}),[]);
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent:()=>true}),[]);
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc:{...doc,fileDigest:'f'.repeat(64)},prior}),[]);
 assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior:{...prior}}),[],'copied prior cannot trigger exact known source route');
 const source=doc.sections[1].units[12];source.orig+=' changed';source.text=source.orig;assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior}),[5]);prior.body[4].result=current;
});
