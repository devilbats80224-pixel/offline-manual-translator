import test from'node:test';import assert from'node:assert/strict';import{createHash}from'node:crypto';import{createCanvas,loadImage}from'@napi-rs/canvas';
import packs from'../src/public-draft-result-pack.json'with{type:'json'};import sources from'../src/current-photo-source-reading-a1-third.json'with{type:'json'};
import{readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';import{readEarlyBundledDraft,readBundledCompletedVisualFrame}from'../src/reviewed-results-pack.mjs';import{validateCurrentSourceOwnedGraphicNotes}from'../src/reviewed-adjacent-graphic-label.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),p=packs.find(x=>x.id==='kla-tencor-utah'),cases=[[3,1,5],[5,10,10],[6,32,10],[7,8,5]];
test('Utah exact current source photographs and complete reading notes, no native paint or Save authority',()=>{
 for(const [page,labels,owners]of cases){const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,'current exact Utah '+page);const r=q.record,g=r.localGraphicReview,proof=r.localCorrection.proof,s=sources.entries.find(x=>x.edition===p.rawSHA&&x.page===page),photos=g.preservedOwners.map(x=>x.framePhotoBox),regions=[...proof.changes.map(x=>x.region),...(proof.groupChanges??[]).map(x=>x.region)];
  assert.equal(r.graphics.length,labels);assert.equal(g.preservedOwners.length,owners);assert.equal(proof.pixelsOutsideOwnersChanged,0);assert.equal(r.sourceOnly,true);assert.equal(r.automaticStore,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(validateCurrentSourceOwnedGraphicNotes({q:r,source:s,pack:p,photos,regions}),true);
  for(const mutate of [x=>x.graphics[0].ownerXref=999,x=>x.localGraphicReview.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64),x=>x.graphics[0].sourceAssetBox=[0,0,9999,9999]]){const bad=structuredClone(r);mutate(bad);assert.equal(validateCurrentSourceOwnedGraphicNotes({q:bad,source:s,pack:p,photos,regions}),false);}
 }
 const a=readRecoveredReviewedPreviewPage(p,3);assert.match(a.body.result[17],/不允許使用皿盤或其他固定座/);assert.match(a.body.result[17],/可能損壞探針/);
 const b=readRecoveredReviewedPreviewPage(p,5);assert.match(b.body.result[4],/未先選擇 MAN LOAD.*不得取下樣品/);
 const c=readRecoveredReviewedPreviewPage(p,6);assert.equal(c.record.localCorrection.proof.restoredOriginalPhotoRegions[0].changedPixels,178);assert.equal(c.record.localCorrection.proof.restoredOriginalPhotoRegions[0].originalCropSHA,c.record.localCorrection.proof.restoredOriginalPhotoRegions[0].afterCropSHA);
});
test('Utah installed actual original and corrected frames retain every source photograph',async()=>{
 for(const [page,labels]of cases){const q=readRecoveredReviewedPreviewPage(p,page),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current(),'actual installed Utah frame '+page);assert.equal(f.saveAuthority,false);assert.equal(f.graphicRows.length,labels);assert.equal(H(f.after),q.record.afterSHA);
 const contexts=await Promise.all([f.before,f.after].map(async bytes=>{const i=await loadImage(Buffer.from(bytes)),c=createCanvas(i.width,i.height),ctx=c.getContext('2d');ctx.drawImage(i,0,0);return ctx;}));
 for(const o of q.record.localGraphicReview.preservedOwners){const [x,y,r,b]=o.framePhotoBox;for(const ctx of contexts)assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),o.sourcePhotoRGBASHA);}
 for(const g of q.record.graphics){const [x,y,r,b]=g.boxes[0];assert.equal(H(contexts[0].getImageData(x,y,r-x,b-y).data),g.originalCropSHA);assert.equal(H(contexts[1].getImageData(x,y,r-x,b-y).data),g.afterCropSHA);}
 }
});
