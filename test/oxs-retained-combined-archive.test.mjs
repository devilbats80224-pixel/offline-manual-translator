import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.json' with {type:'json'};
import {createHash} from 'node:crypto';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord,completedVisualFrameReadingStamp} from '../src/reviewed-results-pack.mjs';
import {readRetainedOxsCombinedPage,retainedOxsCombinedFrameMatches} from '../src/retained-oxs-combined-archive.mjs';
const p=packs.find(x=>x.id==='tel-oxs-appnote'),H=x=>createHash('sha256').update(x).digest('hex'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
test('OXS seven exact combined retained actual bitmaps and all 73 genuine search positions load cold, preserving old history and withholding native Save authority',async()=>{
 const before=JSON.stringify([p.body,p.images]);const r=readEarlyBundledDraft(args);
 assert.ok(r);assert.deepEqual(r.completedFramePages,[1,2,3,4,5,6,7]);assert.equal(r.frame,null);
 assert.ok(p.body[3].unresolved.some(Boolean)&&p.body[6].unresolved.some(Boolean));assert.equal(p.images[0].imageReview.graphicSourceUnknown,1);assert.equal(r.images[0].imageReview.graphicSourceUnknown,0);
 let current=true;
 let positions=0;for(let page=1;page<=7;page++){
  const q=readRetainedOxsCombinedPage(p,page),f=frames.find(a=>a.edition===p.rawSHA&&a.page===page&&a.complete===true);
  assert.ok(q);assert.ok(f);assert.ok(retainedOxsCombinedFrameMatches(f,p));assert.ok(validateCompletedVisualFrameRecord(f,p));
  assert.equal(f.rows.length,p.body[page-1].lines.length);assert.equal(f.retainedSearchProofSHA,q.searchProofSHA);assert.equal(f.saveAuthority,false);
  const v=await readBundledCompletedVisualFrame(r,page,{current:()=>current});
  assert.ok(v?.current());assert.deepEqual(v.bodyRows,q.searchRows);assert.deepEqual(v.rows,[...v.bodyRows,...v.graphicRows]);positions+=v.bodyRows.length;assert.equal(v.visualOnly,false);assert.equal(v.searchable,true);assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);
  assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.combinedSHA);
  assert.equal(H(completedVisualFrameReadingStamp(r.body[page-1])),f.bodySHA);assert.equal(H(completedVisualFrameReadingStamp(r.images[page-1],{image:true})),f.imageSHA);
  assert.equal(r.body[page-1].unresolved.some(Boolean),false);assert.equal(r.images[page-1].imageReview.unplaced,0);assert.equal(r.images[page-1].imageReview.graphicSourceUnknown,0);
  assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:'0'.repeat(64)},p),null);
  assert.equal(validateCompletedVisualFrameRecord({...f,rows:[]},p),null);const badRows=structuredClone(f.rows);badRows[0].boxes[0][0]+=1;assert.equal(validateCompletedVisualFrameRecord({...f,rows:badRows},p),null);
  assert.equal(validateCompletedVisualFrameRecord({...f,saveAuthority:true},p),null);
  const changed=structuredClone(r.body[page-1]);changed.result[0]+='改動';assert.equal(await readBundledCompletedVisualFrame(r,page,{current:()=>true,body:changed}),null);
 }
 assert.equal(positions,73);assert.equal(await readBundledCompletedVisualFrame(r,8,{current:()=>true}),null);
 current=false;assert.equal(await readBundledCompletedVisualFrame(r,2,{current:()=>current}),null);
 assert.equal(JSON.stringify([p.body,p.images]),before);
 assert.equal(readRetainedOxsCombinedPage({...p,recipe:'0'.repeat(64)},2),null);
 let bad={...p,body:structuredClone(p.body)};bad.body[1].lines[0]+='changed';assert.equal(readRetainedOxsCombinedPage(bad,2),null);
});
