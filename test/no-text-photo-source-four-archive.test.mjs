import test from 'node:test';import assert from 'node:assert/strict';import packs from '../src/public-draft-result-pack.json' with{type:'json'};
import{readRecoveredReviewedPreviewPage}from '../src/recovered-reviewed-preview.mjs';import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from '../src/reviewed-results-pack.mjs';
test('four actual complete pages reuse untranslated original equipment photos with no independent readable label',async()=>{
 for(const[id,page,count,sha]of [['foamtec-34',3,2,'3381fbf1aadd331ff66c2499af83b3dddeb3696202de175de81a3604fc20c1f7'],['foamtec-19',2,2,'0a9bae311ae502bfd34bd8604980b5002a3351e0e940da64495b5271b7901f32'],['foamtec-19',5,1,'39c9d24f0683b4e74ed8d999a89b4787263a6d878279f81fa7a27191d7dfc2fa'],['tel-rie-pc',3,3,'d1ad166e7d55a49c9ae96a7f9824bbed95582de5977a286c4bafe060479aa98e']]){
 const p=packs.find(x=>x.id===id),q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.equal(q.images.imageReview.labels,0);assert.equal(q.record.cameraLiteralClosure.photos.length,count);assert.ok(q.record.cameraLiteralClosure.photos.every(x=>x.changedPixels===0));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,sha);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 const bad=structuredClone(p);bad.images[page-1].lines[0]='FAKE';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
 }
});
