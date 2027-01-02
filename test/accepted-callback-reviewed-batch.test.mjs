import {assertExactRetiredAuthoredFrame} from './retired-authored-frame-fixture.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import localTerminology from '../src/retained-local-terminology-corrections.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import batch from '../src/public-accepted-callback-batch-proof.json' with {type:'json'};
import {readReviewedAcceptedCallbackBatchPage} from '../src/retained-accepted-callback-batch.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
function exactCurrentAfter(p,a){
 const c=localTerminology.find(x=>x.edition===p.rawSHA&&x.page===a.page);if(!c)return a.afterSHA;
 assert.equal(c.priorAfterSHA,a.afterSHA);assert.equal(c.priorBeforeSHA,a.beforeSHA);
 const q=readRetainedSearchablePage(p,a.page);assert.equal(q.record.priorArchiveProofSHA,c.priorArchiveProofSHA);assert.equal(q.record.afterSHA,c.afterSHA);assert.equal(c.productMountedAfterCorrection,false);
 return c.afterSHA;
}
const wanted={'foamtec-01':[2,3,4],'foamtec-05':[5],'foamtec-07':[9,13],'foamtec-34':[5,7],'foamtec-15':[1,4],'foamtec-17':[3,4],'foamtec-18':[2],'foamtec-19':[3],'foamtec-20':[3],'foamtec-22':[3,4,5],'foamtec-23':[4,6,9],'foamtec-24':[3],'foamtec-27':[3],'foamtec-28':[3,4],'foamtec-30':[6],'tel-oxs-sop':[3],'foamtec-32':[6],'asml-cornell-stepper-training':[14],'amat-wxp-wxz-correct':[2],'amat-p5000-rit-teos':[7]};
test('all 31 independently reviewed actual callback pages preserve exact immutable source, actual pixels, reading and search without granting native authority',async()=>{
 let count=0,bodyCount=0,graphics=0,amendments=0;
 for(const d of batch){
  const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
  assert.deepEqual(d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure&&!x.fifthRetainedClosure).map(x=>x.page),wanted[p.id]??[]);
  for(const a of d.pages.filter(x=>!x.localCorrection&&!x.provisionalClosure&&!x.fifthRetainedClosure)){const i=a.page-1,q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q);
   if(await assertExactRetiredAuthoredFrame(p,a.page,prior)){assert.equal(q.record.afterSHA,exactCurrentAfter(p,a));count++;bodyCount+=a.rows.length;graphics+=a.graphics.length;amendments+=a.bodyAmendments.length;continue;}
   assert.ok(prior.completedFramePages.includes(a.page),p.id+':'+a.page);const body=prior.body[i],image=prior.images[i];let live=true;
   const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});
   assert.ok(f?.current(),p.id+':'+a.page);assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
   assert.equal(f.bodyRows.length,a.rows.length);assert.equal(f.rows.length,a.rows.length+a.graphics.length);
   const proof=readVerifiedInstalledVisualArchive(f,{page:a.page,body,image});assert.ok(proof?.current(),p.id+':'+a.page);assert.equal(proof.bodyMembers.length,a.rows.length);assert.equal(proof.graphicRows,a.graphics.length);
   const wrong=structuredClone(p);wrong.body[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,a.page),null);wrong.body[i].result[0]=p.body[i].result[0];wrong.images[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,a.page),null);
   live=false;assert.equal(f.current(),false);assert.equal(proof.current(),false);
   count++;bodyCount+=a.rows.length;graphics+=a.graphics.length;amendments+=a.bodyAmendments.length;
  }
 }
 assert.deepEqual([count,bodyCount,graphics,amendments],[31,427,1,31]);
 for(const [id,page]of[['foamtec-09',3]])assert.equal(readReviewedAcceptedCallbackBatchPage(packs.find(p=>p.id===id),page),null,'held/duplicate excluded '+id+':'+page);
});

test('Fo05 actual local corrected caption reuses exact source and donor only as a never-yet-mounted candidate',async()=>{
 const p=packs.find(p=>p.id==='foamtec-05'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),q=readReviewedAcceptedCallbackBatchPage(p,4);assert.ok(q?.record.localCorrection);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
 assert.equal(q.body.result[6],'清潔前');assert.ok(prior.completedFramePages.includes(4));const body=prior.body[3],image=prior.images[3],f=await readBundledCompletedVisualFrame(prior,4,{body,image,geometry:p.nativeSkeleton[3].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'69ebc2252d6546995341c205d466f3a973c2dd110c9df2f9484d54bfe614164e');assert.equal(f.bodyRows.find(r=>r.rowId===6).translation,'清潔前');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const bad=structuredClone(p);bad.body[3].lines[5]='AFTER?';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,4),null);
});

test('all independently corrected actual retained body candidates preserve old capture and source-qualified target; earlier members must not disappear',async()=>{
 // These previously accepted source members remain required, and every
 // additional candidate is independently inspected. Adding a supported
 // page is not a failure merely because a historical total was smaller.
 const earlier=[['foamtec-01',7,[4,7,8,17]],['foamtec-15',2,[11]],['foamtec-15',3,[4,6,8]],['foamtec-20',2,[4,16]],['foamtec-20',6,[6,7,9,11]],['foamtec-22',6,[12,14]],['foamtec-03',7,[15]],['foamtec-03',8,[14]],['foamtec-06',6,[7]],['foamtec-12',7,[13]],['foamtec-07',3,[11]],['foamtec-07',6,[6]],['foamtec-33',11,[8,10]],['amat-wxp-wxz-correct',5,[11]]];
 const remaining=new Set(earlier.flatMap(([id,page,ordinals])=>ordinals.map(n=>id+':'+page+':'+n)));
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.localCorrection?.kind==='local-corrected-retained-body')){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);assert.equal(a.localCorrection.productMountedAfterCorrection,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],retired=await assertExactRetiredAuthoredFrame(p,a.page,prior),f=retired?null:await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});if(retired){assert.equal(retired.afterSHA,exactCurrentAfter(p,a));assert.notEqual(retired.afterSHA,a.localCorrection.proof.priorAfterSHA);}else{assert.ok(f?.current());assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.notEqual(f.afterSHA,a.localCorrection.proof.priorAfterSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);}
  for(const r of a.localCorrection.changedRows){assert.equal(retired?body.result[r.ordinal]:f.bodyRows.find(x=>x.rowId===r.ordinal).translation,r.target);remaining.delete(p.id+':'+a.page+':'+r.ordinal);members++;}pages++;
 }}assert.deepEqual([...remaining],[],'all earlier exact source members remain admitted');assert.ok(pages>0&&members>=pages);
});

test('prior six provisional captures close only independently reviewed photograph-source uncertainty and are still never new product mounts',async()=>{
 let pages=0,members=0;for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});for(const a of d.pages.filter(q=>q.provisionalClosure&&!q.localCorrection&&!q.provisionalClosure.soleSourceClosure)){
  const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id+':'+a.page);const c=q.record.provisionalClosure;assert.equal(c.priorAccepted,false);assert.equal(c.priorComplete,false);assert.equal(c.productMountedAfterClosure,false);const i=a.page-1,body=prior.body[i],image=prior.images[i],f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);pages++;members+=f.bodyRows.length;
 }}assert.deepEqual([pages,members],[6,104]);
});

test('four prior provisional localized corrections retain both exact old nonaccepted custody and current physical target search',async()=>{
 const expected={'foamtec-06':4,'foamtec-27':6,'amat-p5000-rit-teos':1,'foamtec-07':7};let pages=0,members=0,rows=0;
 for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition);for(const a of d.pages.filter(q=>q.localCorrection?.kind==='local-corrected-provisional-body'&&!q.fifthRetainedClosure)){
  assert.equal(a.page,expected[p.id]);const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);assert.equal(q.record.provisionalClosure.priorAccepted,false);assert.equal(q.record.provisionalClosure.priorComplete,false);assert.equal(q.record.provisionalClosure.productMountedAfterClosure,false);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),i=a.page-1,body=prior.body[i],image=prior.images[i];let current=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>current});assert.ok(f?.current(),p.id);assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.notEqual(f.afterSHA,a.localCorrection.proof.priorAfterSHA);assert.equal(f.beforeSHA,a.localCorrection.proof.priorBeforeSHA);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
  for(const r of a.localCorrection.changedRows){const actual=f.bodyRows.find(x=>x.rowId===r.ordinal);assert.equal(actual.translation,r.target);assert.deepEqual(actual.boxes,r.boxes);members++;}
  if(p.id==='amat-p5000-rit-teos'){const disposition=a.provisionalClosure.priorLayoutDisposition;assert.equal(disposition.old.state,'overflow');assert.equal(disposition.old.source,'n/a');assert.equal(f.bodyRows.find(r=>r.rowId===disposition.ordinal).translation,'不適用');assert.equal(f.overflow.length,0);assert.equal(f.sourceOnly,true);assert.equal(f.saveVerified,false);assert.equal(f.saveAuthority,false);assert.ok(f.bodyRows.some(r=>r.source==='5.1 Hazards to the Operator'&&r.translation==='5.1 對操作人員的危害'));if(f.layout[disposition.index]){assert.equal(f.layout[disposition.index].state,'preview-only');assert.equal(f.layout[disposition.index].saveVerified,false);}}
  const bad=structuredClone(p);bad.body[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);bad.body[i].result[0]=p.body[i].result[0];bad.images[i].result[0]+='改';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,a.page),null);current=false;assert.equal(f.current(),false);pages++;rows+=f.bodyRows.length;
 }}assert.deepEqual([pages,members,rows],[4,13,73]);
});

test('seven actual prior sole-source closure candidates preserve all original PNGs and exact reviewed literal rows',async()=>{
 const wanted={'foamtec-05':[3],'foamtec-20':[7],'foamtec-23':[7],'foamtec-30':[4],'foamtec-24':[4,5],'tel-unity-drm':[4]};let pages=0,rows=0,photos=0;
 for(const d of batch){const p=packs.find(p=>p.rawSHA===d.edition);for(const a of d.pages.filter(q=>q.provisionalClosure?.soleSourceClosure)){
 assert.ok(wanted[p.id]?.includes(a.page));const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);assert.equal(a.provisionalClosure.priorAccepted,false);assert.equal(a.provisionalClosure.priorComplete,false);assert.equal(a.provisionalClosure.productMountedAfterClosure,false);assert.equal(a.localCorrection,undefined);
 const i=a.page-1,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[i],image=prior.images[i];let live=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});assert.ok(f?.current(),p.id+':'+a.page);assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(image.imageReview.graphicSourceUnknown,0);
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
 assert.equal(wanted[p.id],a.page);const q=readReviewedAcceptedCallbackBatchPage(p,a.page);assert.ok(q,p.id);const i=a.page-1,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[i],image=prior.images[i];let live=true;const f=await readBundledCompletedVisualFrame(prior,a.page,{body,image,geometry:p.nativeSkeleton[i].view,current:()=>live});assert.ok(f?.current(),p.id);assert.equal(f.afterSHA,exactCurrentAfter(p,a));assert.equal(f.beforeSHA,a.beforeSHA);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(image.imageReview.graphicSourceUnknown,0);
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

test('ninth actual clean Fo23 p6 and Fo28 p4 source all readable targets and original photos are preserved',async()=>{
 for(const [id,page,n,photos,after]of [['foamtec-23',6,14,3,'581f0121292c10d07cf520f7be05665e5ac3c76fec27f81ebffebabb92dcb3ec'],['foamtec-28',4,17,2,'7b870def215f2528a460d7c10cbacd22d5575d14b0f14677b62e9d87ab98dab6']]){
  const p=packs.find(p=>p.id===id),q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,n);assert.equal(q.record.photos.length,photos);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];let current=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,after);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,n);const stale=structuredClone(p);stale.body[page-1].lines[0]+=' changed';assert.equal(readReviewedAcceptedCallbackBatchPage(stale,page),null);current=false;assert.equal(f.current(),false);
 }
});

test('ninth exact three IPA-only local candidates match the current common source projector, protected actual photos and source-only search',async()=>{
 for(const [id,page,ids,after] of [['foamtec-06',6,[7],'6f37fbfa1c4247aa892b6a6dfa35582df6b05dc10797db8d8aa62e5ca1fba416'],['foamtec-22',6,[12,14],'8828b680d4e422bc4e1e3d2f58a0d87b6569991538c329d0bd512984adfc5ddb'],['foamtec-33',11,[8,10],'b2e0e9fdbc19d2b7fadc569d8421676c4c71221183cab475ac72e0067d561abe']]){
  const p=packs.find(p=>p.id===id),q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);assert.deepEqual(q.record.localCorrection.changedRows.map(r=>r.ordinal),ids);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];let current=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,after);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
  for(const i of ids)assert.ok(f.bodyRows.find(r=>r.rowId===i).translation.includes('異丙醇（IPA）'));
  const stale=structuredClone(p);stale.body[page-1].lines[ids[0]]='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(stale,page),null);current=false;assert.equal(f.current(),false);
 }
 const p=packs.find(p=>p.id==='foamtec-34');assert.equal(readReviewedAcceptedCallbackBatchPage(p,9),null);
});

test('actual WXP p5 exact cleaned cathode caption retires only the proven historic native-OCR contamination and keeps current original photo',async()=>{
 const p=packs.find(p=>p.id==='amat-wxp-wxz-correct'),q=readReviewedAcceptedCallbackBatchPage(p,5);assert.ok(q);assert.equal(q.rows.length,12);assert.equal(q.body.result[11],'圖 10：已清潔的陰極區域');assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);assert.equal(q.record.sourcePhotoKind,'current-native-contamination-source-correction');assert.equal(q.record.photos.length,1);assert.equal(q.record.photos[0].changedPixels,0);assert.equal(p.images[4].imageReview.labels,2);assert.equal(q.images.imageReview.labels,0);assert.deepEqual(q.images.lines,['本頁無可確認的圖中文字。']);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[4],image=prior.images[4];let current=true;const f=await readBundledCompletedVisualFrame(prior,5,{body,image,geometry:p.nativeSkeleton[4].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,'64a71b523d782589caa749e875d0f025808e5e627ba922c836b18fb244d5ec29');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.find(x=>x.rowId===11).translation,q.body.result[11]);
 const wrong=structuredClone(p);wrong.images[4].result[0]+='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,5),null);wrong.images[4].result[0]=p.images[4].result[0];wrong.body[4].lines[11]+='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,5),null);current=false;assert.equal(f.current(),false);
});

test('actual Fo20 p2 retains corrected instruction prefix and cover caption with exact preserved original URL and photos',async()=>{
 const p=packs.find(p=>p.id==='foamtec-20'),q=readReviewedAcceptedCallbackBatchPage(p,2);assert.ok(q);assert.equal(q.rows.length,17);assert.equal(q.body.result[4],'觀看操作教學影片：http://www.foamtecintlwcc.com/flash/');assert.equal(q.body.result[16],'圖 1：在靜電吸盤上加蓋保護蓋，以保護靜電吸盤。');assert.equal(q.record.photos.length,2);assert.ok(q.record.photos.every(x=>x.changedPixels===0));assert.equal(q.record.localCorrection.productMountedAfterCorrection,false);const url=q.record.localCorrection.proof.rows.find(r=>r.ordinals[0]===4);assert.equal(url.priorURLCropSHA,url.currentURLCropSHA);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[1],image=prior.images[1];let current=true;const f=await readBundledCompletedVisualFrame(prior,2,{body,image,geometry:p.nativeSkeleton[1].view,current:()=>current});assert.ok(f?.current());assert.equal(f.afterSHA,'c0c75f4689497841d0dc8a130c614df9a4a20a9faa01eb49ecbe1badf625bf46');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const bad=structuredClone(p);bad.body[1].lines[4]+='changed';assert.equal(readReviewedAcceptedCallbackBatchPage(bad,2),null);current=false;assert.equal(f.current(),false);
});


test('tenth Fo24p3 actual original camera literals and printed Grit remain exact',async()=>{
 const p=packs.find(x=>x.id==='foamtec-24'),page=3,q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,17);assert.equal(q.record.photos.length,3);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
 assert.deepEqual(q.images.lines,['21.08.2007 13:58','21.08.2007 14:00','21.08.2007 13:59']);assert.deepEqual(q.images.lines,q.images.result);assert.equal(q.images.imageReview.graphicSourceUnknown,0);
 assert.ok(q.body.result[12].includes('140 Grit'));assert.ok(q.body.result[14].includes('280 Grit'));assert.ok(q.body.result[16].includes('360 Grit'));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[2],image=prior.images[2];let live=true;
 const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[2].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'2fb64c848bb7ef8e11298655b16bdb5e1e799ef466d272d88a1c1e26e2cb16e8');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,17);
 const wrong=structuredClone(p);wrong.images[2].lines[0]+='0';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);live=false;assert.equal(f.current(),false);
});


test('eleventh Fo07p9 exact original camera literals and printed 360 Grit stay current',async()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),page=9,q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,10);assert.equal(q.record.photos.length,3);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
 assert.deepEqual(q.images.lines,['2007/05/28 16:42','2007/05/28 16:43']);assert.deepEqual(q.images.lines,q.images.result);assert.equal(q.images.imageReview.graphicSourceUnknown,0);assert.ok(q.body.result[6].includes('HT4536D 360 Grit'));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[8],image=prior.images[8];let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[8].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'03f6a8ced3856e9c28b30bdf62b495aef36c4692df43dd71b798ab547d64abfc');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,10);
 const wrong=structuredClone(p);wrong.images[8].lines[0]+='0';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);live=false;assert.equal(f.current(),false);
});

test('twelfth Fo34p7 actual original images, 1350 and 280 Grit, first IPA and possible-unreachable source qualifier stay exact',async()=>{
 const p=packs.find(x=>x.id==='foamtec-34'),page=7,q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,17);assert.equal(q.record.photos.length,3);assert.ok(q.record.photos.every(x=>x.changedPixels===0));
 assert.match(q.body.result[6],/可能無法觸及/);assert.match(q.body.result[12],/異丙醇（IPA）/);assert.ok(q.body.result.some(x=>x.includes('1350 Grit'))&&q.body.result.some(x=>x.includes('280 Grit')));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[6],image=prior.images[6];let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[6].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'1e769e991541bfb51bb9baa534f9f9442efbdaab9da9567add290715856c2cd3');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,17);
 const wrong=structuredClone(p);wrong.body[6].lines[6]+=' changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);live=false;assert.equal(f.current(),false);
});

test('twelfth Fo17p4 preserved original unobstructing rules and WXPp2 visible original source URL are exact retained current frames',async()=>{
 for(const [id,page,count,photos,after] of [['foamtec-17',4,24,0,'26a091a7c830b549d4b3ef100c8409f5dc6f75ef95ff500e2fc42f451857ca83'],['amat-wxp-wxz-correct',2,13,2,'4a15c661ac616b1013ed1db9cb5da0ff1feaf6eb6dfd4d25624e14750ff2e3e4']]){
 const p=packs.find(x=>x.id===id),q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,count);assert.equal(q.record.photos.length,photos);assert.ok(q.record.photos.every(x=>x.changedPixels===0));assert.equal(q.images.imageReview.graphicSourceUnknown,0);
 if(id==='foamtec-17'){assert.equal(q.record.sourcePhotoKind,'zero-raster-catalog-review');assert.match(q.body.result[21],/HT4790 或 HT4794 擦拭片/);assert.match(q.body.result[21],/小心清潔與地面平行的粗糙表面/);assert.match(q.body.result[21],/直到擦拭片上不再沾有可見的污染物/);}
 else {assert.equal(q.record.sourcePhotoKind,'current-native-contamination-source-correction');assert.equal(q.body.lines[0],'www.foamtecintlwcc.com');assert.equal(q.body.result[0],q.body.lines[0]);assert.ok(q.record.sourceSearchSupport.find(x=>x.rowId===0).witnesses.every(x=>x.changedPixels===0));assert.match(q.body.result[11],/360 Grit/);}
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>live});if(await assertExactRetiredAuthoredFrame(p,page,prior)){assert.equal(f,null);continue;}assert.ok(f?.current());assert.equal(f.afterSHA,after);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,count);const wrong=structuredClone(p);wrong.body[page-1].lines[0]+=' changed';assert.equal(readReviewedAcceptedCallbackBatchPage(wrong,page),null);live=false;assert.equal(f.current(),false);
 }
});

test('thirteenth Fo30p6 exact nonzero original view, 1350 Grit and conditional bake actual retained source frame',async()=>{
 const p=packs.find(x=>x.id==='foamtec-30'),page=6,q=readReviewedAcceptedCallbackBatchPage(p,page);assert.ok(q);assert.equal(q.rows.length,11);assert.equal(q.record.photos.length,0);assert.deepEqual(q.record.geometry.viewBox,[0,5807.11,612,6599.11]);assert.match(q.body.result[8],/HT4513PD-10-1 1350 Grit/);assert.match(q.body.result[10],/異丙醇（IPA）/);assert.match(q.body.result[10],/若可以則進行烘烤/);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[5],image=prior.images[5];let live=true;const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[5].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'3b88e90ef97b494c8a483bdbb511014c91755de8fca6dc1daa59f41013272ee5');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(f.bodyRows.length,11);live=false;assert.equal(f.current(),false);
});

test('Fo12 p5 two actual local diamond-grade corrections preserve all current printed identifiers and original photographs',async()=>{
 const p=packs.find(p=>p.id==='foamtec-12'),q=readReviewedAcceptedCallbackBatchPage(p,5);assert.ok(q);
 const l=q.record.localCorrection;assert.equal(l.productMountedAfterCorrection,false);assert.equal(l.proof.priorAfterSHA,'0131c4bb836587c897216af25ad14115f22b0b4715e8aa142c2f69aaefc7c427');assert.deepEqual(l.changedRows.map(r=>r.ordinal),[10,12]);assert.equal(l.proof.exteriorChanged,0);
 assert.ok(q.body.result[10].includes('360 Grit ScrubPAD 鑽石研磨墊'));assert.ok(q.body.result[12].includes('HT4536DW-1 360 Grit ScrubBELT™ 鑽石研磨帶'));assert.ok(q.body.result[12].includes('FTPEN-1'));assert.ok(q.body.result[12].includes('Diamond ScrubPAD 鑽石研磨墊'));assert.equal(q.record.photos.length,4);assert.ok(q.record.photos.every(o=>o.changedPixels===0&&o.sourceCropRGBASHA===o.afterCropRGBASHA));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let live=true;const f=await readBundledCompletedVisualFrame(prior,5,{body:prior.body[4],image:prior.images[4],geometry:p.nativeSkeleton[4].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'cee90394ca0f36dfe7a7c9d511a940fd67b2e1427a9b2cfee4841fe60e114d76');assert.equal(f.bodyRows.length,20);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 for(const r of l.changedRows)assert.equal(f.bodyRows.find(x=>x.rowId===r.ordinal).translation,r.target);
 const bad=structuredClone(p);bad.body[4].lines[10]=bad.body[4].lines[10].replace('360','800');assert.equal(readReviewedAcceptedCallbackBatchPage(bad,5),null);live=false;assert.equal(f.current(),false);
});
