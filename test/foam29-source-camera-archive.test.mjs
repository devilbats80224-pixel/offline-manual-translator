import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with{type:'json'};
import{readRecoveredReviewedPreviewPage}from '../src/recovered-reviewed-preview.mjs';
import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from '../src/reviewed-results-pack.mjs';
const p=packs.find(x=>x.id==='foamtec-29');
test('actual Fo29 three completed picture pages retain original dates and verified original frame with no fabricated translation',async()=>{
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 for(const[page,count,sha]of [[3,2,'b27173a02ddb3d23d6e118584cbe091b74a2ce5cfad65165961f306227a4fb02'],[4,1,'fd72e4e607be4f90825a99fbc54c8200ef43b50448233dd4636601c5ee74bd79'],[10,1,'613cafad7dbdb0850474c8d0825532c7500fb92651ca64418e39c5ac9f3a53a8']]){
 const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.deepEqual(q.images.lines,Array(count).fill('FEB 28 2007'));assert.deepEqual(q.images.result,q.images.lines);assert.ok(q.record.cameraLiteralClosure.photos.every(x=>x.changedPixels===0));assert.ok(q.record.cameraLiteralClosure.cameraLiteralOriginal.every(x=>x.visibleTarget===false&&x.searchAuthority===false));
 const body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,sha);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 const foreign=structuredClone(p);foreign.images[page-1].lines[0]='fabricated date';assert.equal(readRecoveredReviewedPreviewPage(foreign,page),null);
 }
});
