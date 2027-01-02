import {assertExactRetiredAuthoredFrame} from './retired-authored-frame-fixture.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {createHash} from 'node:crypto';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage,retainedSearchableFrameMatches} from '../src/retained-searchable-archive.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('six real Fo29/TEL retained pages use exact actual body and graphic ink bounds without native authority or whole-edition claims',async()=>{
 let members=0,groups=0,graphics=0,photos=0,changed=0;
 for(const [id,pages] of [['foamtec-29',[2,7]],['tel-rie-pc',[1,2,6,9]]]){
  const p=packs.find(x=>x.id===id),prior=JSON.stringify([p.body,p.images]),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(r);
  for(let page=1;page<=p.pages;page++){
   const q=readRetainedSearchablePage(p,page);
   if(!pages.includes(page)){
    if(q){if(await assertExactRetiredAuthoredFrame(p,page,r))continue;const f=frames.find(a=>a.edition===p.rawSHA&&a.page===page&&a.retainedSearchableProofSHA===q.proofSHA);assert.ok(f&&retainedSearchableFrameMatches(f,p));assert.ok(validateCompletedVisualFrameRecord(f,p));const v=await readBundledCompletedVisualFrame(r,page,{current:()=>true});assert.ok(v?.current());assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);}
    continue;
   }
   const f=frames.find(a=>a.edition===p.rawSHA&&a.page===page&&a.retainedSearchableProofSHA===q?.proofSHA);assert.ok(q&&f);assert.ok(retainedSearchableFrameMatches(f,p));assert.ok(validateCompletedVisualFrameRecord(f,p));
   const v=await readBundledCompletedVisualFrame(r,page,{current:()=>true});assert.ok(v?.current());assert.equal(v.saveAuthority,false);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);assert.equal(v.saveVerified,false);
   assert.equal(H(v.before),q.record.beforeSHA);assert.equal(H(v.after),q.record.afterSHA);
   const ordinals=v.bodyRows.flatMap(x=>x.memberOrdinals);assert.deepEqual([...ordinals].sort((a,b)=>a-b),p.body[page-1].lines.map((_,i)=>i));
   assert.deepEqual(v.bodyRows.map(x=>[x.source,x.translation,x.boxes]),q.rows.map(x=>[x.source,x.translation,x.boxes]));assert.equal(v.graphicRows.length,q.record.graphics.length);assert.equal(v.rows.length,v.bodyRows.length+v.graphicRows.length);
   for(const photo of q.record.photos){if(photo.changedPixels===0){assert.equal(photo.sourceCropRGBASHA,photo.afterCropRGBASHA);}else{assert.equal(photo.protectedChangedPixels,0);assert.equal(photo.localGraphicRects.reduce((s,g)=>s+g.changedPixels,0),photo.changedPixels);changed+=photo.changedPixels;}}
   members+=ordinals.length;groups+=q.rows.length;graphics+=v.graphicRows.length;photos+=q.record.photos.length;
   const moved=structuredClone(f);moved.rows[0].boxes[0][0]++;assert.equal(validateCompletedVisualFrameRecord(moved,p),null);assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:'0'.repeat(64)},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,saveAuthority:true},p),null);
  }
  assert.equal(JSON.stringify([p.body,p.images]),prior);assert.equal(readRetainedSearchablePage({...p,recipe:'0'.repeat(64)},pages[0]),null);
 }
 assert.equal(members,88);assert.equal(groups,84);assert.equal(graphics,22);assert.equal(photos,40);assert.equal(changed,13644);
});
