import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createCanvas,loadImage} from '@napi-rs/canvas';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import associations from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import * as validators from '../src/reviewed-adjacent-graphic-label.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const fixtures=[['foamtec-08',1,5],['foamtec-08',11,2],['foamtec-11',1,3],['foamtec-26',1,11],['foamtec-27',1,11],['foamtec-01',1,8],['foamtec-07',1,6],['foamtec-35',1,3],['tel-lithius-pm',17,2],['foamtec-02',1,11],['uic-kla-p7',6,4]];
test('three actual source-bound notes restore all body and graphic readings without old OCR catalogue membership',async()=>{
 for(const [id,page,graphicCount] of fixtures){
  const p=packs.find(x=>x.id===id),q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,id+':'+page);
  assert.equal(q.body.lines.length,q.rows.length);assert.equal(q.imageReview?.untranslated??q.images.imageReview.untranslated,0);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,graphicCount);assert.equal(f.saveAuthority,false);assert.equal(H(f.after),q.record.afterSHA);
  const g=q.record.localGraphicReview,contexts=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
  for(const owner of g.preservedOwners){const [x,y,r,b]=owner.framePhotoBox;for(const ctx of contexts)assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),owner.sourcePhotoRGBASHA);}
  for(const note of q.record.graphics){const [x,y,r,b]=note.boxes[0];assert.equal(H(contexts[0].getImageData(x,y,r-x,b-y).data),note.originalCropSHA);assert.equal(H(contexts[1].getImageData(x,y,r-x,b-y).data),note.afterCropSHA);}
  if(id==='foamtec-02'){assert.equal(q.body.lines.length,27);assert.deepEqual(q.body.lines.filter(v=>/HT4754|HT4536D|HT4513PD|HT5790S/.test(v)),['• (1) HT4754 UltraSOLV® Sponge','• (1) HT4536D-10-1 360 Grit Diamond ScrubPAD','• (1) HT4513PD-10-1 1350 Grit Diamond ScrubPAD','• (1) HT5790S-25 MiraWIPES®']);assert.ok(q.body.result.every(v=>!/HT4754UH|HT4536DUH|HHT4513|HHT5790/.test(v)));}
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
test('current capture can retain an exact already-painted photo label absent from the historical OCR pack',async()=>{
 const p=packs.find(x=>x.id==='foamtec-22'),page=2,source=sources.entries.find(s=>s.edition===p.rawSHA&&s.page===page);
 assert.equal(p.images[page-1].imageReview.labels,0);
 const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,'exact actual current-capture Wiper note');
 assert.deepEqual(q.images.lines,['Wiper']);assert.deepEqual(q.images.result,['擦拭布']);assert.equal(q.record.graphics[0].ownerXref,5);
 const g=q.record.localGraphicReview,photos=g.preservedOwners.map(o=>o.framePhotoBox),regions=q.record.localCorrection.proof.changes.map(v=>v.region);
 assert.equal(validators.validateCurrentSourceOwnedGraphicNotes({q:q.record,source,pack:p,photos,regions}),true);
 for(const mutate of [r=>r.localGraphicReview.capturedImageReading.captureSHA='0'.repeat(64),r=>r.localGraphicReview.capturedImageReading.rows[0].target='不同字',r=>r.graphics[0].priorReadingAuthority='unknown',r=>r.graphics[0].originalIndex=1]){const bad=structuredClone(q.record);mutate(bad);assert.equal(validators.validateCurrentSourceOwnedGraphicNotes({q:bad,source,pack:p,photos,regions}),false);}
 const draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(draft,page,{current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,1);assert.equal(H(f.after),q.record.afterSHA);
});
test('actual Lithius caption preserves original photographs and renders complete Fig 32 in Traditional Chinese',async()=>{
 const p=packs.find(x=>x.id==='tel-lithius-pm'),page=10,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 assert.equal(q.body.lines.slice(12,14).join(' '),'Fig 32: FT812C MiniMOP Handle');assert.equal(q.body.result.slice(12,14).join(' '),'圖 32：FT812C MiniMOP 握柄');
 const draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(draft,page,{current:()=>true});assert.ok(f?.current());assert.equal(H(f.after),q.record.afterSHA);
 for(const {framePhotoBox:[x,y,r,b],sourcePhotoRGBASHA} of q.record.localGraphicReview.preservedOwners){for(const bytes of [f.before,f.after]){const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),sourcePhotoRGBASHA);}}
});
test('previously unavailable Lithius page four is exact current-source photo closure, not a new OCR guess',async()=>{
 const p=packs.find(x=>x.id==='tel-lithius-pm'),q=readRecoveredReviewedPreviewPage(p,4);assert.ok(q);assert.equal(q.record.cameraLiteralClosure.sourcePhotoReview.length,5);assert.equal(q.record.cameraLiteralClosure.cameraLiteralOriginal.length,0);assert.equal(q.images.imageReview.graphicSourceUnknown,0);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,4,{current:()=>true});assert.ok(f?.current());assert.equal(f.saveAuthority,false);assert.equal(H(f.after),q.record.afterSHA);assert.equal(q.body.lines.length,15);
 for(const bytes of [f.before,f.after]){const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);for(const o of q.record.cameraLiteralClosure.photos){const [x,y,r,b]=o.rect;assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),o.sourceCropRGBASHA);}}
});
test('actual Cornell UI localization restores 584 known screenshot fields without repainting controls, data or nontext pixels',async()=>{
 const p=packs.find(x=>x.id==='asml-cornell-job-programming');
 for(const [page,count] of [[1,20],[2,23],[3,41],[4,49],[5,34],[6,52],[7,44],[8,40],[9,30],[10,41],[11,44],[12,33],[13,36],[14,46],[15,51]]){
  const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,'actual localized Cornell UI '+page);assert.equal(q.record.photoOnly,false);assert.equal(q.images.imageReview.labels,count);assert.equal(q.images.imageReview.unplaced,0);
  const source=sources.entries.find(s=>s.edition===p.rawSHA&&s.page===page),g=q.record.localGraphicReview,photos=g.screenOwners.map(o=>o.sourceFrameBox),regions=[...q.record.localCorrection.proof.changes.map(r=>r.region),...(q.record.localCorrection.proof.groupChanges??[]).map(r=>r.region)];
  assert.equal(validators.validateCurrentSourceUILocalization({q:q.record,source,pack:p,photos,regions}),true);
  for(const mutate of [r=>r.localGraphicReview.screenOwners[0].afterNontextRGBA='0'.repeat(64),r=>r.graphics[0].ownerXref=999,r=>r.graphics[0].sourceAssetBox=[0,0,99999,99999],r=>r.graphics[0].boxes=[[0,0,2,2]],r=>r.graphics[0].target='未核結果']){const bad=structuredClone(q.record);mutate(bad);assert.equal(validators.validateCurrentSourceUILocalization({q:bad,source,pack:p,photos,regions}),false);}
  const draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(draft,page,{current:()=>true});assert.ok(f?.current());assert.equal(f.graphicRows.length,count);assert.equal(f.saveAuthority,false);assert.equal(H(f.after),q.record.afterSHA);
  for(const own of g.screenOwners){const [x,y,rx,by]=own.sourceFrameBox,w=rx-x,h=by-y,mask=new Uint8Array(w*h);
  for(const v of q.record.graphics.filter(v=>v.ownerXref===own.ownerXref)){const [a,b,c,d]=v.boxes[0];for(let j=b-y;j<d-y;j++)mask.fill(1,j*w+a-x,j*w+c-x);}
  for(const [i,bytes] of [f.before,f.after].entries()){const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);const rgba=ctx.getImageData(x,y,w,h).data,kept=Buffer.alloc((w*h-own.regionPixelCount)*4);let out=0;for(let k=0;k<mask.length;k++)if(!mask[k]){kept.set(rgba.subarray(k*4,k*4+4),out);out+=4;}assert.equal(out,kept.length);assert.equal(H(kept),i?own.afterNontextRGBA:own.sourceNontextRGBA);}}
  if(page===3||page===15){assert.equal(g.screenOwners.length,2);const bad=structuredClone(q.record);bad.localGraphicReview.screenOwners.reverse();assert.equal(validators.validateCurrentSourceUILocalization({q:bad,source,pack:p,photos,regions}),false);}
  if(page===8){const preserved=[875,406,920,434],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];assert.ok(q.record.graphics.every(v=>!overlap(v.sourceAssetBox,preserved)),'LL/LR legend labels and swatches must stay unchanged');}
  if(page===12)assert.equal(q.images.lines.filter(x=>x==='None').length,5);
 }
});
