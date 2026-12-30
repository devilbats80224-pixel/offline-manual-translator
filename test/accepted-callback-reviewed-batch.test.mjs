import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import batch from '../src/public-accepted-callback-batch-proof.json' with {type:'json'};
import {readReviewedAcceptedCallbackBatchPage} from '../src/retained-accepted-callback-batch.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
const wanted={'foamtec-01':[2,3,4],'foamtec-05':[5],'foamtec-15':[1,4],'foamtec-17':[3],'foamtec-18':[2],'foamtec-19':[3],'foamtec-20':[3],'foamtec-22':[3,4,5],'foamtec-23':[4,9],'foamtec-27':[3],'foamtec-28':[3],'tel-oxs-sop':[3]};
test('all 18 independently reviewed actual callback pages preserve exact immutable source, actual pixels, reading and search without granting native authority',async()=>{
 let count=0,bodyCount=0,graphics=0,amendments=0;
 for(const d of batch){
  const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
  assert.deepEqual(d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure).map(x=>x.page),wanted[p.id]??[]);
  for(const a of d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure)){const i=a.page-1,q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q);
   assert.ok(prior.completedFramePages.includes(a.page),p.id+':'+a.page);const body=prior.body[i],image=prior.images[i];let live=true;
   const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});
   assert.ok(f?.current(),p.id+':'+a.page);assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.afterSHA,a.afterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
   assert.equal(f.bodyRows.length,a.rows.length);assert.equal(f.rows.length,a.rows.length+a.graphics.length);
   const proof=readVerifiedInstalledVisualArchive(f,{page:a.page,body,image});assert.ok(proof?.current(),p.id+':'+a.page);assert.equal(proof.bodyMembers.length,a.rows.length);assert.equal(proof.graphicRows,a.graphics.length);
   const wrong=structuredClone(p);wrong.body[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,a.page),null);wrong.body[i].result[0]=p.body[i].result[0];wrong.images[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,a.page),null);
   live=false;assert.equal(f.current(),false);assert.equal(proof.current(),false);
   count++;bodyCount+=a.rows.length;graphics+=a.graphics.length;amendments+=a.bodyAmendments.length;
  }
 }
 assert.deepEqual([count,bodyCount,graphics,amendments],[18,247,1,6]);
 for(const [id,page]of[['foamtec-09',3]])assert.equal(readReviewedAcceptedCallbackBatchPage(packs.find(p=>p.id===id),page),null,'held/duplicate excluded '+id+':'+page);
});

test('Fo05 actual local corrected caption reuses exact source and donor only as a never-yet-mounted candidate',async()=>{
 const p=packs.find(p=>p.id==='foamtec-05'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),q=readReviewedAcceptedCallbackBatchPage(p,4);assert.ok(q?.record.localCorrection);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
 assert.equal(q.body.result[6],'清潔前');assert.ok(prior.completedFramePages.includes(4));const body=prior.body[3],image=prior.images[3],f=await readBundledCompletedVisualFrame(prior,4,{body,image,geometry:p.nativeSkeleton[3].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'69ebc2252d6546995341c205d466f3a973c2dd110c9df2f9484d54bfe614164e');assert.equal(f.bodyRows.find(r=>r.rowId===6).translation,'清潔前');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const bad=structuredClone(p);bad.body[3].lines[5]='AFTER?';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,4),null);
});

test('six independently corrected actual retained body candidates preserve old capture and exact source-qualified current logical target, never claiming current product mount',async()=>{
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.localCorrection?.kind==='local-corrected-retained-body')){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);assert.equal(a.localCorrection.productMountedAfterCorrection,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,a.afterSHA);assert.notEqual(f.afterSHA,a.localCorrection.proof.priorAfterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
  for(const r of a.localCorrection.changedRows){assert.equal(f.bodyRows.find(x=>x.rowId===r.ordinal).translation,r.target);members++;}pages++;
 }}assert.deepEqual([pages,members],[6,14]);
});

test('prior five provisional captures close only independently reviewed photograph-source uncertainty and are still never new product mounts',async()=>{
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.provisionalClosure)){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);const c=q.record.provisionalClosure;assert.equal(c.priorAccepted,false);assert.equal(c.priorComplete,false);assert.equal(c.productMountedAfterClosure,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,a.afterSHA);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);pages++;members+=f.bodyRows.length;
 }}assert.deepEqual([pages,members],[5,90]);
});
