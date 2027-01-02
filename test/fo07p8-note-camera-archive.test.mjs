import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createCanvas,loadImage} from '@napi-rs/canvas';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import associations from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('actual Fo07 p8 missing note is visible, four original camera stamps retained without guessing or learning dates',async()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),q=readRecoveredReviewedPreviewPage(p,8);assert.ok(q);assert.equal(q.body.result[7],'此特性使 MiraWIPE® 高纖無塵布更能有效清除微粒。');assert.deepEqual(q.images.lines,['2007/0…/28 16:33','2007/05/28 16:34','2007/05/28 16:35','2007/05/28 16:35']);
 assert.ok(q.record.cameraLiteralClosure.cameraLiteralOriginal.every(x=>x.searchAuthority===false&&x.visibleTarget===false));assert.equal(q.record.localCorrection.proof.pixelsOutsideOwnersChanged,0);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,8,{current:()=>true});assert.ok(f?.current());assert.equal(H(f.after),q.record.afterSHA);assert.ok(f.bodyRows.some(r=>r.rowId===7&&r.translation===q.body.result[7]));
 const contexts=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),c=createCanvas(im.width,im.height),ctx=c.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
 for(const stamp of q.record.cameraLiteralClosure.cameraLiteralOriginal){const [x,y,r,b]=stamp.sourceStampPixelBox;for(const ctx of contexts)assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),stamp.sourceStampRGBASHA);}
 for(const s of q.images.lines)assert.ok(!associations.pairs.some(a=>a.sourceSHA===H(s)&&a.origins.some(o=>o.edition===p.rawSHA&&o.page===8)));
 assert.ok(associations.pairs.some(a=>a.sourceSHA===H(q.body.lines[7])&&a.targetSHA===H(q.body.result[7])&&a.origins.some(o=>o.edition===p.rawSHA&&o.page===8&&o.kind==='body')));
});
