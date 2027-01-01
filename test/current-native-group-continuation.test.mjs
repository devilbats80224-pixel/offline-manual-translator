import test from 'node:test';import assert from'node:assert/strict';import {createHash}from'node:crypto';import{createCanvas,loadImage}from'@napi-rs/canvas';
import packs from'../src/public-draft-result-pack.json' with{type:'json'};import associations from'../src/reviewed-accepted-page-associations.json' with{type:'json'};
import{readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';import{readEarlyBundledDraft,readBundledCompletedVisualFrame}from'../src/reviewed-results-pack.mjs';import{conditionScreen}from'../src/whole-source-operational-screen.mjs';import{printedNumericInvariant}from'../src/printed-literal-policy.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('actual RIT and WxP source snapshots retain omitted authored paragraphs and original numbering, not duplicate raster OCR',async()=>{
 for(const [id,page,groups] of [['rit-asml',3,[[10,11],[19,20]]],['rit-asml',7,[[7,8],[9,10],[16,17],[18,19],[20,21],[26,27]]],['amat-wxp-wxz-correct',7,[]]]){
  const p=packs.find(x=>x.id===id),q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.images.imageReview.images,0);assert.equal(q.images.imageReview.labels,0);assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert(!q.body.unresolved.some(Boolean));
  assert.deepEqual(q.rows.flatMap(r=>r.memberOrdinals),q.body.lines.map((_,i)=>i));assert.deepEqual(q.rows.filter(r=>r.memberOrdinals.length>1).map(r=>r.memberOrdinals),groups);
  for(const r of q.rows){assert(printedNumericInvariant(r.source,r.translation).exact);assert(conditionScreen(r.source,r.translation));}
  for(const ids of groups){const r=q.rows.find(v=>v.rowId===ids[0]);assert.ok(associations.pairs.some(v=>v.sourceSHA===H(r.source)&&v.targetSHA===H(r.translation)&&v.origins.some(o=>o.edition===p.rawSHA&&o.page===page&&o.kind==='body-group')));assert.ok(!associations.pairs.some(v=>v.sourceSHA===H(q.body.lines[ids[0]])&&v.origins.some(o=>o.edition===p.rawSHA&&o.page===page&&o.kind==='body')));}
  const draft=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),frame=await readBundledCompletedVisualFrame(draft,page,{current:()=>true});assert.ok(frame?.current());assert.equal(H(frame.after),q.record.afterSHA);assert.equal(frame.saveAuthority,false);
  if(id==='rit-asml'&&page===3){const marks=q.record.localCorrection.proof.preservedNativeNumberMarks;assert.deepEqual(marks.map(v=>[v.literal,v.rawIndex]),[['4.7',17],['5',28]]);
   for(const bytes of [frame.before,frame.after]){const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);for(const m of marks){const[x,y,r,b]=m.rect;assert.equal(H(ctx.getImageData(x,y,r-x,b-y).data),m.sourceCropSHA);}}
   const r=q.rows.find(v=>v.rowId===18);assert(conditionScreen(r.source,r.translation));assert(!conditionScreen(r.source,r.translation.replace('避免觸碰','觸碰')));assert(!conditionScreen(r.source,r.translation.replace('無法找到','可以找到')));
  }
  if(id==='rit-asml'&&page===7){const r=q.rows.find(v=>v.rowId===9);assert.match(r.translation,/增量設為零/);assert(!conditionScreen(r.source,r.translation.replace('不希望有任何變異','希望有任何變異')));assert(!conditionScreen(r.source,r.translation.replace('增量設為零','增量設定為一')));}
  if(id==='amat-wxp-wxz-correct'){const r=q.rows.find(v=>v.rowId===4);assert(conditionScreen(r.source,'Buffer 上蓋受 PM 影響的區域，直到所有 MiraWIPES® 高纖無塵布都不再去除任何沉積物。'));assert(!conditionScreen(r.source,r.translation.replace('無法再擦除','仍能擦除')));assert(!associations.pairs.some(v=>v.sourceSHA===H(r.source)&&v.origins.some(o=>o.edition===p.rawSHA&&o.page===page&&o.kind==='body')));}
 }
});
