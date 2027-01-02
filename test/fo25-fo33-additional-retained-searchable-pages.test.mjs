import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
test('four Fo25 and additional Fo33 source-qualified retained photo pages have exact real target search positions, including local corrected caption',async()=>{
 let count=0;
 for(const [id,pages,expectedArchive]of [['foamtec-25',[3,4,6,7],[3,4,6,7]],['foamtec-33',[3],[3,4,9,10]]]){
  const p=packs.find(x=>x.id===id),raw=JSON.stringify([p.body,p.images]),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(expectedArchive.every(page=>prior.completedFramePages.includes(page)));
  for(const page of pages){
   const q=readRetainedSearchablePage(p,page),record=frames.find(f=>f.edition===p.rawSHA&&f.page===page&&f.complete);assert.ok(q&&record);assert.ok(validateCompletedVisualFrameRecord(record,p));const f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(H(f.before),q.record.beforeSHA);assert.equal(H(f.after),q.record.afterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.automaticStore,false);assert.equal(f.graphicRows.length,0);assert.ok(q.record.photos.every(x=>x.changedPixels===0));assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.deepEqual(f.rows.map(r=>r.rowId),p.body[page-1].lines.map((_,i)=>i));assert.deepEqual(f.bodyRows.map(r=>r.translation),prior.body[page-1].result);assert.equal(prior.body[page-1].unresolved.some(Boolean),false);count+=f.rows.length;
   const forged=structuredClone(record);forged.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(forged,p),null);
   if(id==='foamtec-25'&&page===6){assert.ok(p.body[5].result[9].includes('腔室（腔室）'));assert.equal(f.bodyRows[9].translation,'圖 14a：擦拭整個腔室後的廠內既有擦拭布。');assert.equal(q.record.localCaptionRevision.outsideChanged,0);}
   if(id==='foamtec-25'&&page===7){assert.equal(p.body[6].unresolved[7],true);assert.equal(prior.body[6].unresolved[7],false);}
  }
  assert.equal(JSON.stringify([p.body,p.images]),raw);
 }
 assert.equal(count,76);
});
