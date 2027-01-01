import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createCanvas,loadImage} from '@napi-rs/canvas';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import associations from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import * as validators from '../src/reviewed-adjacent-graphic-label.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const fixtures=[['foamtec-08',1,5],['foamtec-08',11,2],['foamtec-11',1,3]];
test('three actual source-bound notes restore all body and graphic readings without old OCR catalogue membership',async()=>{
 for(const [id,page,graphicCount] of fixtures){
  const p=packs.find(x=>x.id===id),q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,id+':'+page);
  assert.equal(q.body.lines.length,q.rows.length);assert.equal(q.imageReview?.untranslated??q.images.imageReview.untranslated,0);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,graphicCount);assert.equal(f.saveAuthority,false);assert.equal(H(f.after),q.record.afterSHA);
  const g=q.record.localGraphicReview,contexts=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
  for(const owner of g.preservedOwners){const [x,y,r,b]=owner.framePhotoBox;for(const ctx of contexts)assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),owner.sourcePhotoRGBASHA);}
  for(const note of q.record.graphics){const [x,y,r,b]=note.boxes[0];assert.equal(H(contexts[0].getImageData(x,y,r-x,b-y).data),note.originalCropSHA);assert.equal(H(contexts[1].getImageData(x,y,r-x,b-y).data),note.afterCropSHA);}
  assert.ok(g.partialOriginalMarks.every(v=>v.automaticStore===false));
  for(const mark of g.partialOriginalMarks)assert.ok(!associations.pairs.some(a=>a.sourceSHA===H(mark.visibleFragment)&&a.origins.some(o=>o.edition===p.rawSHA&&o.page===page)));
  if(id==='foamtec-08'&&page===1){for(const [first,last] of [[2,3],[4,5]]){const source=q.body.lines.slice(first,last+1).join(' '),target=q.body.result.slice(first,last+1).join('');assert.ok(associations.pairs.some(a=>a.sourceSHA===H(source)&&a.targetSHA===H(target)&&a.origins.some(o=>o.edition===p.rawSHA&&o.page===page&&o.kind==='body-group')));}}
  if(id==='foamtec-11'){const source=q.body.lines.slice(3,7).join(' '),target=q.body.result.slice(3,7).join('');assert.ok(associations.pairs.some(a=>a.sourceSHA===H(source)&&a.targetSHA===H(target)&&a.origins.some(o=>o.edition===p.rawSHA&&o.page===page&&o.kind==='body-group')));}
  const source=sources.entries.find(s=>s.edition===p.rawSHA&&s.page===page),photos=g.preservedOwners.map(o=>o.framePhotoBox),regions=[...q.record.localCorrection.proof.changes.map(v=>v.region),...(q.record.localCorrection.proof.groupChanges??[]).map(v=>v.region)];
  assert.equal(validators.validateCurrentSourceOwnedGraphicNotes({q:q.record,source,pack:p,photos,regions}),true);
  for(const mutate of [r=>r.localGraphicReview.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64),r=>r.graphics[0].ownerXref=999,r=>r.graphics[0].sourceAssetBox=[0,0,99999,99999],r=>r.localGraphicReview.priorImageReadingSHA='0'.repeat(64)]){
   const bad=structuredClone(q.record);mutate(bad);assert.equal(validators.validateCurrentSourceOwnedGraphicNotes({q:bad,source,pack:p,photos,regions}),false);
  }
 }
});
