import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
const fixtures=[['foamtec-05',2,['Scotchbrite® 清潔用品','ScrubPAD 研磨墊']],['foamtec-06',2,['去離子水']],['foamtec-33',6,['重設（Reset）']],['foamtec-34',2,['FoamTIP 泡棉棉棒']]];
for(const [id,page,want] of fixtures)test(id+': original photo label receives adjacent readable translation',()=>{
 const p=packs.find(v=>v.id===id),q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.deepEqual(q.images.result,want);assert.equal(q.images.imageReview.unplaced,0);assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.equal(q.record.localCorrection.proof.changes.length,id==='foamtec-34'?1:0);if(id==='foamtec-34'){const row=q.rows.find(r=>r.rowId===19);assert.match(row.translation,/不再去除沉積物/u);assert.equal(row.boxes.length,2);assert.equal(q.record.localCorrection.proof.changes[0].ordinal,19);}
 assert.ok(q.record.localGraphicReview.insertedGraphic.preservedOwners.every(x=>x.sourcePhotoRGBASHA===x.afterPhotoRGBASHA));assert.ok(q.record.graphics.every(x=>x.insertedFromBlank&&x.priorCropSHA===x.originalCropSHA&&x.afterCropSHA!==x.priorCropSHA));
 const bad=structuredClone(p);bad.images[page-1].lines[0]='unrelated source image';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
 if(id==='foamtec-06'){assert.equal(q.record.graphics[0].partial,true);assert.match(q.record.graphics[0].source,/…/u);}
});
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {validateReviewedAdjacentGraphicInsertion} from '../src/reviewed-adjacent-graphic-label.mjs';
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import catalog from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
for(const [id,page]of fixtures)test(id+': cold archive and source owner negatives',async()=>{
 const p=packs.find(v=>v.id===id),q=readRecoveredReviewedPreviewPage(p,page).record,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,q.afterSHA);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,q.graphics.length);
 const source=sources.entries.find(v=>v.edition===q.edition&&v.page===page),cat=catalog.pages.find(v=>v.edition===q.edition&&v.page===page),photos=q.localGraphicReview.insertedGraphic.preservedOwners.map(v=>v.framePhotoBox),args={q,source,cat,pack:p,photos,regions:[]};
 assert.equal(validateReviewedAdjacentGraphicInsertion(args),true);
 for(const alter of [v=>v.graphics[0].source='invented text',v=>v.graphics[0].target='其他',v=>v.graphics[0].sourceAssetBox=[0,0,1,1],v=>v.localGraphicReview.insertedGraphic.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64),v=>v.localGraphicReview.insertedGraphic.ownerXref=0]){
  const bad=structuredClone(q);alter(bad);assert.equal(validateReviewedAdjacentGraphicInsertion({...args,q:bad}),false);
 }
 if(id==='foamtec-06'){const bad=structuredClone(q);bad.body.result[7]='其他目的';assert.equal(validateReviewedAdjacentGraphicInsertion({...args,q:bad}),false);}
});
