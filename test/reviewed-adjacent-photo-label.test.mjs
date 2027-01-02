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
test('Fo25 original package labels may be added while preserving the already readable CushionPAD annotation and native caption',async()=>{
 const p=packs.find(v=>v.id==='foamtec-25'),page=2,review=readRecoveredReviewedPreviewPage(p,page);assert.ok(review);
 assert.deepEqual(review.images.result,['DGAS 套件','UltraSOLV 研磨墊','泡棉防護墊（CushionPAD）']);assert.match(review.rows.find(x=>x.rowId===22).translation,/平坦作業區域/u);
 const q=review.record,old=q.graphics[2];assert.equal(old.priorCropSHA,old.afterCropSHA);assert.notEqual(old.priorCropSHA,old.originalCropSHA);
 assert.ok(q.graphics.slice(0,2).every(x=>x.insertedFromBlank&&x.priorCropSHA===x.originalCropSHA&&x.afterCropSHA!==x.priorCropSHA));assert.ok(q.localGraphicReview.insertedGraphic.preservedOwners.every(x=>x.sourcePhotoRGBASHA===x.afterPhotoRGBASHA));
 const source=sources.entries.find(v=>v.edition===q.edition&&v.page===page),cat=catalog.pages.find(v=>v.edition===q.edition&&v.page===page),photos=q.localGraphicReview.insertedGraphic.preservedOwners.map(v=>v.framePhotoBox),args={q,source,cat,pack:p,photos,regions:q.localCorrection.proof.changes.map(x=>x.region)};
 assert.equal(validateReviewedAdjacentGraphicInsertion(args),true);
 for(const alter of [v=>v.graphics[2].ownerXref=4,v=>v.graphics[2].afterCropSHA='0'.repeat(64),v=>v.graphics[2].target='錯誤',v=>v.graphics[2].insertedFromBlank=true,v=>v.graphics[0].source='unreadable mark']){
  const bad=structuredClone(q);alter(bad);assert.equal(validateReviewedAdjacentGraphicInsertion({...args,q:bad}),false);
 }
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,q.afterSHA);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
});

test('Fo10 package: readable original labels get adjacent targets; clipped words stay explicit and all native and photo owners remain intact',async()=>{
 const p=packs.find(v=>v.id==='foamtec-10'),page=5,v=readRecoveredReviewedPreviewPage(p,page);assert.ok(v);const q=v.record;assert.equal(q.afterSHA,'f54f431df2e10d49d78f2208866fee82fd6fc2fd586fdd321dcd5e0f352ec5ee');
 assert.equal(q.localCorrection.proof.changes.length,0);assert.equal(q.localCorrection.proof.pixelsOutsideOwnersChanged,0);assert.equal(q.graphics.filter(x=>x.partial).length,3);
 assert.ok(q.graphics.filter(x=>x.partial).every(x=>x.source.includes('…')&&x.target.includes('遮蔽')));
 assert.deepEqual(v.images.result.slice(4),['UltraSOLV® 無塵擦拭布','料號','說明','尺寸','數量','批號']);
 assert.ok(q.localGraphicReview.insertedGraphic.preservedOwners.every(x=>x.sourcePhotoRGBASHA===x.afterPhotoRGBASHA));
 const source=sources.entries.find(x=>x.edition===q.edition&&x.page===page),cat=catalog.pages.find(x=>x.edition===q.edition&&x.page===page),photos=q.localGraphicReview.insertedGraphic.preservedOwners.map(x=>x.framePhotoBox),args={q,source,cat,pack:p,photos,regions:[]};assert.equal(validateReviewedAdjacentGraphicInsertion(args),true);
 for(const alter of [x=>x.graphics[0].partial=false,x=>x.graphics[1].source='invented continuation',x=>x.graphics[4].sourceAssetCropSHA='0'.repeat(64),x=>x.localGraphicReview.insertedGraphic.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64)]){const bad=structuredClone(q);alter(bad);assert.equal(validateReviewedAdjacentGraphicInsertion({...args,q:bad}),false);}
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,10);assert.equal(f.afterSHA,q.afterSHA);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
});
