import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import batch from '../src/public-accepted-callback-batch-proof.json' with {type:'json'};
import {readReviewedAcceptedCallbackBatchPage} from '../src/retained-accepted-callback-batch.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
const wanted={'foamtec-01':[2,3,4],'foamtec-05':[5],'foamtec-07':[13],'foamtec-34':[5],'foamtec-15':[1,4],'foamtec-17':[3],'foamtec-18':[2],'foamtec-19':[3],'foamtec-20':[3],'foamtec-22':[3,4,5],'foamtec-23':[4,9],'foamtec-27':[3],'foamtec-28':[3],'tel-oxs-sop':[3],'foamtec-32':[6],'asml-cornell-stepper-training':[14]};
test('all 22 independently reviewed actual callback pages preserve exact immutable source, actual pixels, reading and search without granting native authority',async()=>{
 let count=0,bodyCount=0,graphics=0,amendments=0;
 for(const d of batch){
  const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
  assert.deepEqual(d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure&&!x.fifthRetainedClosure).map(x=>x.page),wanted[p.id]??[]);
  for(const a of d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure&&!x.fifthRetainedClosure)){const i=a.page-1,q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q);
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
 assert.deepEqual([count,bodyCount,graphics,amendments],[22,278,1,11]);
 for(const [id,page]of[['foamtec-09',3]])assert.equal(readReviewedAcceptedCallbackBatchPage(packs.find(p=>p.id===id),page),null,'held/duplicate excluded '+id+':'+page);
});

test('Fo05 actual local corrected caption reuses exact source and donor only as a never-yet-mounted candidate',async()=>{
 const p=packs.find(p=>p.id==='foamtec-05'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),q=readReviewedAcceptedCallbackBatchPage(p,4);assert.ok(q?.record.localCorrection);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
 assert.equal(q.body.result[6],'清潔前');assert.ok(prior.completedFramePages.includes(4));const body=prior.body[3],image=prior.images[3],f=await readBundledCompletedVisualFrame(prior,4,{body,image,geometry:p.nativeSkeleton[3].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'69ebc2252d6546995341c205d466f3a973c2dd110c9df2f9484d54bfe614164e');assert.equal(f.bodyRows.find(r=>r.rowId===6).translation,'清潔前');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const bad=structuredClone(p);bad.body[3].lines[5]='AFTER?';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,4),null);
});

test('nine independently corrected actual retained body candidates preserve old capture and exact source-qualified current logical target, never claiming current product mount',async()=>{
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.localCorrection?.kind==='local-corrected-retained-body')){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);assert.equal(a.localCorrection.productMountedAfterCorrection,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,a.afterSHA);assert.notEqual(f.afterSHA,a.localCorrection.proof.priorAfterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
  for(const r of a.localCorrection.changedRows){assert.equal(f.bodyRows.find(x=>x.rowId===r.ordinal).translation,r.target);members++;}pages++;
 }}assert.deepEqual([pages,members],[9,17]);
});

test('prior six provisional captures close only independently reviewed photograph-source uncertainty and are still never new product mounts',async()=>{
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.provisionalClosure&&!q.localCorrection&&!q.provisionalClosure.soleSourceClosure)){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);const c=q.record.provisionalClosure;assert.equal(c.priorAccepted,false);assert.equal(c.priorComplete,false);assert.equal(c.productMountedAfterClosure,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,a.afterSHA);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);pages++;members+=f.bodyRows.length;
 }}assert.deepEqual([pages,members],[6,104]);
});

test('three prior provisional localized corrections retain both exact old nonaccepted custody and current physical target search',async()=>{
 const expected={'foamtec-06':4,'foamtec-27':6,'amat-p5000-rit-teos':1};let pages=0,members=0,rows=0;
 for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition);for(const a of d.pages.filter(q=>q.localCorrection?.kind==='local-corrected-provisional-body'&&!q.fifthRetainedClosure)){
  assert.equal(a.page,expected[p.id]);const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);assert.equal(q.record.provisionalClosure.priorAccepted,false);assert.equal(q.record.provisionalClosure.priorComplete,false);assert.equal(q.record.provisionalClosure.productMountedAfterClosure,false);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),i=a.page-1,body=prior.body[i],image=prior.images[i];let current=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>current});assert.ok(f?.current(),p.id);assert.equal(f.afterSHA,a.afterSHA);assert.notEqual(f.afterSHA,a.localCorrection.proof.priorAfterSHA);assert.equal(f.beforeSHA,a.localCorrection.proof.priorBeforeSHA);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
  for(const r of a.localCorrection.changedRows){const actual=f.bodyRows.find(x=>x.rowId===r.ordinal);assert.equal(actual.translation,r.target);assert.deepEqual(actual.boxes,r.boxes);members++;}
  if(p.id==='amat-p5000-rit-teos'){const disposition=a.provisionalClosure.priorLayoutDisposition;assert.equal(disposition.old.state,'overflow');assert.equal(disposition.old.source,'n/a');assert.equal(f.bodyRows.find(r=>r.rowId===disposition.ordinal).translation,'不適用');assert.equal(f.overflow.length,0);assert.equal(f.layout[disposition.index].state,'preview-only');assert.equal(f.layout[disposition.index].saveVerified,false);}
  const bad=structuredClone(p);bad.body[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);bad.body[i].result[0]=p.body[i].result[0];bad.images[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);current=false;assert.equal(f.current(),false);pages++;rows+=f.bodyRows.length;
 }}assert.deepEqual([pages,members,rows],[3,11,61]);
});

test('seven actual prior sole-source closure candidates preserve all original PNGs and exact reviewed literal rows',async()=>{
 const wanted={'foamtec-05':[3],'foamtec-20':[7],'foamtec-23':[7],'foamtec-30':[4],'foamtec-24':[4,5],'tel-unity-drm':[4]};let pages=0,rows=0,photos=0;
 for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition);for(const a of d.pages.filter(q=>q.provisionalClosure?.soleSourceClosure)){
 assert.ok(wanted[p.id]?.includes(a.page));const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);assert.equal(a.provisionalClosure.priorAccepted,false);assert.equal(a.provisionalClosure.priorComplete,false);assert.equal(a.provisionalClosure.productMountedAfterClosure,false);assert.equal(a.localCorrection,undefined);
 const i=a.page-1,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[i],image=prior.images[i];let live=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});assert.ok(f?.current(),p.id+':'+a.page);assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.afterSHA,a.afterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(image.imageReview.graphicSourceUnknown,0);
 if(p.id==='foamtec-05')assert.deepEqual(image.lines,['01.12.2006 16:00']);
 if(p.id==='foamtec-24'&&a.page===4)assert.deepEqual(image.lines,['21.08.2007 14','21.08.2007 14:10']);
 if(p.id==='foamtec-24'&&a.page===5)assert.deepEqual(image.lines,['21.08.2007 14:17']);
 if(p.id==='foamtec-30')assert.ok(body.result[6].includes('360 Grit'));
 if(p.id==='tel-unity-drm'){assert.equal(a.provisionalClosure.priorImageReviewHeld,false);assert.equal(a.provisionalClosure.priorExactFilenameFooterReadingHeld.ordinal,3);assert.equal(f.bodyRows[3].translation,'TEL Unity 2 DRM Chamber PM 110310.docx');}
 const bad=structuredClone(p);bad.images[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);bad.images[i].result[0]=p.images[i].result[0];bad.body[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);live=false;assert.equal(f.current(),false);pages++;rows+=f.bodyRows.length;photos+=a.photos.length;
 }}assert.deepEqual([pages,rows,photos],[7,75,18]);
});

test('actual Arizona accepted and four exact prior local corrected source closure frames retain original custody without native authority',async()=>{
 const wanted={'kla-arizona-p15':2,'foamtec-03':9,'foamtec-19':7,'foamtec-24':2,'foamtec-26':7};let pages=0,rows=0,local=0,members=0,photos=0;
 for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition);for(const a of d.pages.filter(q=>q.fifthRetainedClosure)){
 assert.equal(wanted[p.id],a.page);const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);const i=a.page-1,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[i],image=prior.images[i];let live=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});assert.ok(f?.current(),p.id);assert.equal(f.afterSHA,a.afterSHA);assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(image.imageReview.graphicSourceUnknown,0);
 if(p.id==='kla-arizona-p15'){assert.equal(a.provisionalClosure,undefined);assert.equal(a.localCorrection,undefined);assert.equal(a.sourceLinkReview.linkCount,2);assert.equal(f.afterSHA,'e0dca2b0f024685170e041b5db6299d4fd206b089a110cce9ce426879451d5c5');}
 else{assert.equal(a.provisionalClosure.priorAccepted,false);assert.equal(a.provisionalClosure.priorComplete,false);assert.equal(a.provisionalClosure.productMountedAfterClosure,false);assert.equal(a.localCorrection.productMountedAfterCorrection,false);assert.notEqual(a.localCorrection.proof.priorAfterSHA,f.afterSHA);for(const r of a.localCorrection.changedRows){assert.equal(f.bodyRows.find(x=>x.rowId===r.ordinal).translation,r.target);members++;}local++;}
 if(p.id==='foamtec-19')assert.equal(a.sourceLinkReview.linkCount,2);
 if(p.id==='foamtec-03')assert.ok(body.result[2].includes('豐美國際'));
 if(p.id==='foamtec-24')assert.deepEqual(image.lines,['21.08.2007 13:53','21.08.2007 13:54','21.08.2007 13:54']);
 if(p.id==='foamtec-26')assert.equal(body.result[5],'務必在最終擦拭程序之前，先脫下手套，並更換一雙新手套。');
 const bad=structuredClone(p);bad.body[i].lines[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);live=false;assert.equal(f.current(),false);pages++;rows+=f.bodyRows.length;photos+=a.photos.length;
 }}assert.deepEqual([pages,rows,local,members,photos],[5,48,4,6,4]);
});

test('Fo12 page7 exact locally corrected recovery reading preserves the prior actual callback and protected photograph',async()=>{
 const p=packs.find(p=>p.id==='foamtec-12'),q=readReviewedAcceptedCallbackBatchPage(p,7);assert.ok(q);
 const c=q.record.localCorrection;assert.equal(c.productMountedAfterCorrection,false);assert.equal(c.proof.priorAfterSHA,'212acfd5e75fe349e2feb16e7e8f75308dad6373f1fe1ddd19e81e4de26051df');
 assert.equal(q.body.result[13],'關閉製程腔室，依照 AMAT 建議的復機程序將機台恢復生產。');assert.equal(q.record.photos.length,1);assert.equal(q.record.photos[0].changedPixels,0);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[6],image=prior.images[6];let live=true;
 const f=await readBundledCompletedVisualFrame(prior,7,{body,image,geometry:p.nativeSkeleton[6].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'1164e9d9eb88473e4210579c51d04abdc03b056bb4b506fa52aa8eceb3cfbf8b');assert.equal(f.bodyRows.find(r=>r.rowId===13).translation,q.body.result[13]);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const stale=structuredClone(p);stale.body[6].result[13]='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(stale,7),null);
 live=false;assert.equal(f.current(),false);
});

test('Fo32 p3 exact seventh provisional source closure preserves both original timestamp photo owners without remount claim',async()=>{
 const p=packs.find(p=>p.id==='foamtec-32'),q=readReviewedAcceptedCallbackBatchPage(p,3);assert.ok(q);assert.equal(q.rows.length,14);assert.deepEqual(q.images.result,['9:38','9:47']);assert.equal(q.record.provisionalClosure.priorAccepted,false);assert.equal(q.record.provisionalClosure.priorComplete,false);assert.equal(q.record.provisionalClosure.productMountedAfterClosure,false);assert.equal(q.record.photos.length,2);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[2],image=prior.images[2];let current=true;const f=await readBundledCompletedVisualFrame(prior,3,{body,image,geometry:p.nativeSkeleton[2].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,'9c26abd75ccc8a4ba7e27b883dd50c4b778d2f41bed11a3ce5ddf0679b1c74cb');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const stale=structuredClone(p);stale.images[2].result[0]='9:39';assert.equal(readReviewedAcceptedCallbackBatchPage(stale,3),null);current=false;assert.equal(f.current(),false);
});

test('eighth actual acceptable Fo07 p13 and Fo34 p5 retained source preserve original camera metadata/photos and searchable Chinese; two defective originals remain excluded',async()=>{
 for(const [id,page,n,photos,after] of [['foamtec-07',13,7,4,'f3c88c7448a8eceaddd03c82a1107a03d7373ce15e29e03978592c1277da6dcb'],['foamtec-34',5,17,2,'5fba1d9bb3ca80fadc3b3f71c89f279bfbc12ea1083848461f29b86ff621d358']]){
  const p=packs.find(p=>p.id===id),q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,n);assert.equal(q.record.photos.length,photos);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];let current=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,after);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,n);
  const wrong=structuredClone(p);wrong.body[page-1].lines[0]+='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);current=false;assert.equal(f.current(),false);
 }
 const fo7=packs.find(p=>p.id==='foamtec-07');for(const page of [3,6])assert.equal(readReviewedAcceptedCallbackBatchPage(fo7,page)?.record.localCorrection?.productMountedAfterCorrection,false);
});

test('Fo07 p3 and p6 actual corrected local candidates retain basket and printed grit source without claiming product remount',async()=>{
 const p=packs.find(p=>p.id==='foamtec-07');
 for(const [page,i,targetPart,after] of [[3,11,'籃子內的塑膠袋','4eb4e31d0fb3ecee8c1b036525f40eb50e8f6bda8f8edba4273aba350377dbbd'],[6,6,'360 Grit','d41daac2ddde9998239a01a2f836e4cdd80a05d17b4857ffa1eb882155390856']]){
  const q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);assert.ok(q.body.result[i].includes(targetPart));assert.ok(q.record.photos.every(x=>x.changedPixels===0));
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];let current=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,after);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.find(r=>r.rowId===i).translation,q.body.result[i]);
  const wrong=structuredClone(p);wrong.body[page-1].lines[i]+='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);current=false;assert.equal(f.current(),false);
 }
});
