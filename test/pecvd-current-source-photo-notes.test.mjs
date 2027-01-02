import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {validateCurrentSourceOwnedGraphicNotes} from '../src/reviewed-adjacent-graphic-label.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),p=packs.find(x=>x.id==='amat-p5000-arizona-pecvd');
const expected=[[1,22,2,2],[2,19,1,2],[3,13,4,1],[4,22,1,2]];
test('PECVD current source-bound complete body readings and adjacent photograph notes, not source paint or Save',()=>{
 for(const [page,labels,changed,photos] of expected){
  const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,'current exact PECVD '+page);const r=q.record,pr=r.localCorrection.proof,g=r.localGraphicReview,source=sources.entries.find(s=>s.edition===p.rawSHA&&s.page===page);
  assert.equal(r.graphics.length,labels);assert.equal(pr.changes.length,changed);assert.equal(g.preservedOwners.length,photos);assert.equal(pr.pixelsOutsideOwnersChanged,0);
  assert.equal(r.sourceOnly,true);assert.equal(r.automaticStore,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  for(const [i,s] of q.body.lines.entries())assert.ok(printedNumericInvariant(s,q.body.result[i]).exact&&conditionScreen(s,q.body.result[i]));
  assert.equal(validateCurrentSourceOwnedGraphicNotes({q:r,source,pack:p,photos:g.preservedOwners.map(x=>x.framePhotoBox),regions:pr.changes.map(x=>x.region)}),true);
  for(const m of [x=>x.graphics[0].ownerXref=999,x=>x.localGraphicReview.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64),x=>x.graphics[0].boxes=[g.preservedOwners[0].framePhotoBox]]){const bad=structuredClone(r);m(bad);assert.equal(validateCurrentSourceOwnedGraphicNotes({q:bad,source,pack:p,photos:g.preservedOwners.map(x=>x.framePhotoBox),regions:pr.changes.map(x=>x.region)}),false);}
 }
 const q=readRecoveredReviewedPreviewPage(p,3);assert.match(q.body.result[6],/OUT CLEAN 設為沉積時間的一半，IN CLEAN 設為完整沉積時間/u);
 const pr=readRecoveredReviewedPreviewPage(p,4).record.localCorrection.proof;assert.equal(pr.restoredOriginalPhotoRegions.length,1);assert.equal(pr.restoredOriginalPhotoRegions[0].changedPixels,143);assert.equal(pr.restoredOriginalPhotoRegions[0].originalCropSHA,pr.restoredOriginalPhotoRegions[0].afterCropSHA);
});
test('PECVD installed actual original and corrected frame preserve every source photograph and place exact adjacent target ink',async()=>{
 for(const [page,labels] of expected){
  const q=readRecoveredReviewedPreviewPage(p,page),draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(draft,page,{current:()=>true});
  assert.ok(f?.current(),'current installed PECVD frame '+page);assert.equal(f.saveAuthority,false);assert.equal(f.graphicRows.length,labels);assert.equal(H(f.after),q.record.afterSHA);
  const ctxs=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
  for(const o of q.record.localGraphicReview.preservedOwners){const [x,y,r,b]=o.framePhotoBox;for(const ctx of ctxs)assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),o.sourcePhotoRGBASHA);}
  for(const n of q.record.graphics){const [x,y,r,b]=n.boxes[0];assert.equal(H(ctxs[0].getImageData(x,y,r-x,b-y).data),n.originalCropSHA);assert.equal(H(ctxs[1].getImageData(x,y,r-x,b-y).data),n.afterCropSHA);}
 }
});
