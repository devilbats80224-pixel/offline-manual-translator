import localCorrections from '../src/retained-local-terminology-corrections.json' with {type:'json'};
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage,retainedSearchableFrameMatches} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('two actual independently reviewed retained pages preserve exact photo content, current warning/figure caption and all real search positions',async()=>{
 for(const [id,page,count,photoCount,afterSHA] of [['foamtec-18',3,15,4,'3decb2b377df7929fea79de5cb26355228d2b5e132673c1c5206ede9b42c1b22'],['foamtec-28',2,16,2,'2e39fafde108d7bc5074b887e0637fc658a5d4e0b53ccd9171171189e67a8ac1']]){
  const p=packs.find(x=>x.id===id),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(r);assert.ok(r.completedFramePages.includes(page));{const cover=readRetainedSearchablePage(p,1),frame=await readBundledCompletedVisualFrame(r,1,{current:()=>true});assert.ok(cover&&frame?.current());assert.equal(H(frame.before),cover.record.beforeSHA);assert.equal(H(frame.after),cover.record.afterSHA);assert.equal(frame.saveAuthority,false);assert.equal(frame.paintAuthority,false);if(id==='foamtec-28'){assert.equal(frame.graphicRows.length,6);assert.ok(cover.record.capturedGraphicReview.photoWitness.every(p=>p.changedPixels===0&&p.sourceCropRGBASHA===p.afterCropRGBASHA));}}
  const q=readRetainedSearchablePage(p,page),f=frames.find(x=>x.edition===p.rawSHA&&x.page===page&&x.complete===true);assert.ok(q&&f&&retainedSearchableFrameMatches(f,p));
  assert.equal(q.record.photoOnly,true);assert.equal(q.record.photos.length,photoCount);assert.ok(q.record.photos.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));assert.equal(q.record.graphics.length,0);
  let live=true;const v=await readBundledCompletedVisualFrame(r,page,{current:()=>live});assert.ok(v?.current());const correction=localCorrections.find(c=>c.edition===p.rawSHA&&c.page===page);if(correction){assert.equal(correction.priorAfterSHA,afterSHA);assert.equal(correction.priorBeforeSHA,q.record.beforeSHA);assert.equal(correction.productMountedAfterCorrection,false);assert.equal(H(v.after),correction.afterSHA);}else assert.equal(H(v.after),afterSHA);assert.equal(H(v.after),q.record.afterSHA);assert.equal(H(v.before),q.record.beforeSHA);assert.equal(v.bodyRows.length,count);assert.equal(v.graphicRows.length,0);assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);
  assert.deepEqual(v.bodyRows.map(x=>x.memberOrdinals[0]),p.body[page-1].lines.map((_,i)=>i));assert.deepEqual(v.bodyRows.map(x=>x.translation),q.body.result);
  if(id==='foamtec-18'){assert.match(q.record.occludedSourceNote,/physically occluded/);assert.equal(q.body.result[6],'此步驟可完全省去深度清潔（SUPER CLEAN）刷洗階段所需使用的擦拭布。');}
  else assert.match(q.body.result[14],/800 Grit.*腔室.*對折/);
  const moved=structuredClone(f);moved.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(moved,p),null);const wrong=structuredClone(f);wrong.rows[0].translation+='錯';assert.equal(validateCompletedVisualFrameRecord(wrong,p),null);assert.equal(readRetainedSearchablePage({...p,recipe:'0'.repeat(64)},page),null);
  live=false;assert.equal(await readBundledCompletedVisualFrame(r,page,{current:()=>live}),null);
 }
});
