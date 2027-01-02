import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readReviewedUnreadableRetainedPhotoOwners} from '../src/retained-source-dispositions.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const p=packs.find(x=>x.id==='foamtec-16'),H=x=>createHash('sha256').update(x).digest('hex');
test('five exact current Fo16 retained full native target placements preserve original photo and unreadable owner evidence',async()=>{
 const r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(r);assert.deepEqual(r.completedFramePages,[1,2,3,4,5,6,7]);
 let members=0,rows=0,photos=0,unknown=0;
 for(const n of [2,4,5,6,7]){
  const q=readRetainedSearchablePage(p,n),f=frames.find(x=>x.edition===p.rawSHA&&x.page===n),v=await readBundledCompletedVisualFrame(r,n,{current:()=>true});assert.ok(q&&f&&v?.current()&&validateCompletedVisualFrameRecord(f,p));
  assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.afterSHA);
  assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);
  assert.deepEqual(v.bodyRows.map(x=>[x.source,x.translation,x.boxes]),q.rows.map(x=>[x.source,x.translation,x.boxes]));
  const ids=v.bodyRows.flatMap(x=>x.memberOrdinals);assert.deepEqual([...ids].sort((a,b)=>a-b),p.body[n-1].lines.map((_,i)=>i));assert.equal(v.graphicRows.length,0);
  assert.ok(v.bodyRows.every(x=>printedNumericInvariant(x.source,x.translation).exact));assert.equal(v.bodyRows.at(-1).translation,'*Quantum® 為應用材料公司的註冊商標。');
  assert.ok(q.record.photos.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));const rawUnknown=p.images[n-1].imageReview.graphicSourceUnknown;
  assert.equal(q.unreadableFinePrint.length,rawUnknown);assert.equal(q.images.imageReview.graphicSourceUnknown,0);
  if(rawUnknown)assert.match(r.images[n-1].label,/原圖極小字無法可靠辨讀/u);
  members+=ids.length;rows+=v.bodyRows.length;photos+=q.record.photos.length;unknown+=rawUnknown;
  const changed=structuredClone(f);changed.rows[0].translation+='錯';assert.equal(validateCompletedVisualFrameRecord(changed,p),null);
  const moved=structuredClone(f);moved.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(moved,p),null);
 }
 assert.deepEqual([members,rows,photos,unknown],[72,66,18,4]);for(const [n,graphicCount] of [[1,3],[3,0]]){const q=readRetainedSearchablePage(p,n),f=frames.find(x=>x.edition===p.rawSHA&&x.page===n&&x.complete),v=await readBundledCompletedVisualFrame(r,n,{current:()=>true});assert.ok(q&&f&&validateCompletedVisualFrameRecord(f,p)&&v?.current());assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.afterSHA);assert.deepEqual(v.bodyRows.map(x=>[x.source,x.translation,x.boxes]),q.rows.map(x=>[x.source,x.translation,x.boxes]));assert.equal(v.graphicRows.length,graphicCount);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);assert.deepEqual(v.bodyRows.flatMap(x=>x.memberOrdinals).sort((a,b)=>a-b),q.body.lines.map((_,i)=>i));}
});
test('reviewed unreadable original photo owners require exact old image placeholder, every genuine source owner and unchanged pixels',()=>{
 const n=4,q=readRetainedSearchablePage(p,n),actual={q:q.record,oldImage:p.images[n-1],native:p.nativeSkeleton[n-1],visualReview:p.sourceVisualReviewAmendment,page:n,edition:p.rawSHA,captureSHA:p.captureSHA};
 assert.deepEqual(readReviewedUnreadableRetainedPhotoOwners(actual).map(x=>x.xref),[16,17]);
 for(const mutate of [x=>delete x.q.unreadableRetainedPhotoOwners,x=>x.q.unreadableRetainedPhotoOwners.pop(),x=>x.q.unreadableRetainedPhotoOwners[1].xref=16,x=>x.q.unreadableRetainedPhotoOwners[0].assetSHA='0'.repeat(64),x=>x.oldImage.result[0]+='偽造',x=>x.q.photos[0].afterCropRGBASHA='0'.repeat(64),x=>x.visualReview.pages[3].remainingUncertain[0].reason='inferred',x=>x.visualReview.sourceEvidenceSHA='0'.repeat(64),x=>x.q.unreadableRetainedPhotoOwners[0].literalUnknownNotInferred=false,x=>x.q.unreadableRetainedPhotoOwners[0].rawImageStreamSHA='invalid']){
  const y=structuredClone(actual);mutate(y);assert.equal(readReviewedUnreadableRetainedPhotoOwners(y),null);
 }
});
