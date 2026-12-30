import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import * as source from '../src/ordinary-reviewed-group-source-plan.mjs';
import {retainedPreviewPagePlan} from '../src/ordinary-retained-preview-plan.mjs';
test('exact Fo18 p5 targeted resume must not preflight unrelated p1 or release full native Save',()=>{
 const p=packs.find(x=>x.id==='foamtec-18'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.ok(prior);assert.deepEqual(prior.completedFramePages,[2,3]);
 const pending=new Set(source.pendingOrdinaryReconstructedPrimaryPages({doc:{fileDigest:p.rawSHA,sections:p.nativeSkeleton,lazyNativeGeometry:true},prior,archiveCurrent:page=>prior.completedFramePages.includes(page)}));
 assert.deepEqual([...pending],[1],'actual current installed source group p1, not requested p5');
 const resume=pages=>retainedPreviewPagePlan({sha:p.rawSHA,bytes:p.rawBytes,documentPages:p.pages,pages,verifyOrigin:()=>true});
 const select=source.selectedOrdinaryReconstructedPending??(j=>j.ordinaryReconstructedReadingPending);
 const j={ordinaryReconstructedReadingPending:pending,retainedPreviewPlan:resume([5])};
 assert.deepEqual([...select(j)],[],'no offscope preflight');
 assert.deepEqual([...pending],[1],'whole document Save stays blocked');
 assert.deepEqual([...select({...j,retainedPreviewPlan:resume([1,5])})],[1]);
 assert.deepEqual([...select({ordinaryReconstructedReadingPending:pending})],[1]);
});
