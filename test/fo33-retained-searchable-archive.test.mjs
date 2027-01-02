import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {createHash} from 'node:crypto';
const p=packs.find(p=>p.id==='foamtec-33'),H=x=>createHash('sha256').update(x).digest('hex');
test('three confirmed Fo33 real prior pages reuse exact body search and preserved photographic sources, without native or learning authority',async()=>{
 const old=JSON.stringify([p.body,p.images]),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok([3,4,9,10].every(page=>prior.completedFramePages.includes(page)));let count=0;
 for(const page of [4,9,10]){
  const q=readRetainedSearchablePage(p,page),record=frames.find(f=>f.edition===p.rawSHA&&f.page===page&&f.complete);
  assert.ok(q&&record);assert.ok(validateCompletedVisualFrameRecord(record,p));const f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(H(f.before),q.record.beforeSHA);assert.equal(H(f.after),q.record.afterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.automaticStore,false);assert.equal(f.graphicRows.length,0);assert.equal(q.record.photos.every(x=>x.changedPixels===0),true);assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.deepEqual(f.bodyRows.map(r=>r.translation),p.body[page-1].result);count+=f.rows.length;
  const bad=structuredClone(record);bad.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(bad,p),null);
  if(page===10){assert.equal(f.rows.find(r=>r.rowId===5).translation,'啟動擺動式閥門步進馬達，將導引銷縮回（見圖 27）。');assert.equal(f.rows.find(r=>r.rowId===8).translation,'圖 27：擺動式閥門導引銷已縮回。');}
 }
 assert.equal(count,36);const first=readRetainedSearchablePage(p,3);assert.ok(first);assert.equal(first.rows.length,17);assert.equal(JSON.stringify([p.body,p.images]),old);
});
