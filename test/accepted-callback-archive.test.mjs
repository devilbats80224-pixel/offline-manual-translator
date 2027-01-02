import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
test('three actual accepted callback frames reuse exact current source, reading and selectable ink without accepting the historical Fo09 p3 semantic defect',async()=>{
 for(const [id,page,count] of [['foamtec-02',3,19],['foamtec-03',4,14],['foamtec-09',2,18]]){
  const pack=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),q=readRetainedSearchablePage(pack,page);assert.ok(q);
  assert.ok(prior.completedFramePages.includes(page));const body=prior.body[page-1],image=prior.images[page-1];let live=true;
  const r=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:pack.nativeSkeleton[page-1].view,current:()=>live});assert.ok(r?.current());assert.equal(r.rows.length,count);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  const proven=readVerifiedInstalledVisualArchive(r,{page,body,image});assert.ok(proven?.current());assert.equal(proven.bodyMembers.length,count);assert.equal(proven.graphicRows,0);assert.equal(image.imageReview.graphicSourceUnknown,0);
  // Independently reviewed current records are pinned to exact actual
  // native source and current target, not a stale historical target draft.
  const independentlyRecovered=q.record.schema==='reviewed-existing-complete-preview-v1';
  const altered=structuredClone(pack);altered.body[page-1].result[0]+=' altered';
  const changed=structuredClone(pack);changed.images[page-1].result[0]+=' altered';
  for(const changedPack of [altered,changed]){const v=readRetainedSearchablePage(changedPack,page);if(independentlyRecovered){assert.equal(v?.proofSHA,q.proofSHA);assert.deepEqual(v.body,q.body);assert.deepEqual(v.images,q.images);}else assert.equal(v,null);}
  const foreign=structuredClone(pack);foreign.nativeSkeleton[page-1].units[0].orig+=' changed';foreign.nativeSkeleton[page-1].units[0].text=foreign.nativeSkeleton[page-1].units[0].orig;assert.equal(readRetainedSearchablePage(foreign,page),null);
  live=false;assert.equal(r.current(),false);assert.equal(proven.current(),false);
 }
 const p=packs.find(x=>x.id==='foamtec-09'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});const q=readRetainedSearchablePage(p,3);assert.ok(q?.record.localCorrection);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
 assert.ok(prior.completedFramePages.includes(3));const body=prior.body[2],image=prior.images[2],frame=await readBundledCompletedVisualFrame(prior,3,{body,image,geometry:p.nativeSkeleton[2].view,current:()=>true});assert.ok(frame?.current());assert.equal(frame.afterSHA,'a75084a0c0159a82de469e964aa6933cf98d57f17cc95a38c3c0e89068f91089');assert.equal(frame.rows.length,21);assert.equal(frame.bodyRows.find(r=>r.rowId===14).translation,q.record.localCorrection.proof.currentTarget);assert.equal(body.result[14],q.record.localCorrection.proof.currentTarget);assert.ok(!body.result[14].includes('腔室（腔室）'));assert.notEqual(frame.afterSHA,q.record.localCorrection.proof.oldAfterSHA);assert.equal(frame.paintAuthority,false);assert.equal(frame.saveAuthority,false);
 const altered=structuredClone(p);altered.body[2].lines[14]+=' altered';assert.equal(readRetainedSearchablePage(altered,3),null);
});
