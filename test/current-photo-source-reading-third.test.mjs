import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import review from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading,reconcileReviewedNativeContamination,hasCurrentReviewedCameraLiteralReading} from '../src/retrospective-photo-reading.mjs';
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage} from '../src/fresh-reviewed-graphic-source.mjs';
import {clearNativeDecorationOnlyImageReview,noConfirmedImageText} from '../src/image-review.mjs';
test('actual third batched visual source review admits only the reviewed source photo and vector roles',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading,reconcileReviewedNativeContamination,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));let owners=0;
 for(const e of review.entries){
  const d=pack.find(p=>p.rawSHA===e.edition),before=d.images[e.page-1],inventory=Object.freeze({...e.inventory});
  const raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
  const job={file:{size:e.sourceBytes},doc:{fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,preparePublicTechnicalImageSource:()=>{throw Error('unnecessary image scan');}}};
  const proof=readRetrospectiveReviewedPhotoDisposition(job.doc,e.page,{bytes:e.sourceBytes});
  if(!proof){
   // The exact old source roster is superseded by independently reviewed current
   // full frames only for the re-bound source pages. Stale roster must not clear.
   const current=readRecoveredReviewedPreviewPage(d,e.page);assert.ok(current,e.id+':'+e.page+' must have a current independently source-bound visual proof when the historical photo-only roster no longer applies');assert.equal(current.images.imageReview.graphicSourceUnknown,0);assert.equal(current.record.paintAuthority,false);assert.equal(current.record.saveAuthority,false);
   assert.equal(await actual(job,e.page,before,new Map()),before);owners+=e.objects.length;continue;
  }
  assert.ok(proof,e.id+':'+e.page);
  assert.ok(proof.currentPhotoSourceOnly===true||(proof.retrospectiveComplete===true&&proof.reviewedCount===e.objects.length&&readRecoveredReviewedPreviewPage(d,e.page)?.record.sourceOnly===true),e.id+':'+e.page);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.automaticStore,false);
  assert.ok(proof.currentExactCameraClosure||before.imageReview.graphicSourceUnknown===1,e.id+':'+e.page);const after=await actual(job,e.page,before,new Map());
  if(proof.currentExactEquipmentPhotoClosure){
   assert.equal(e.id,'amat-p5000-rit-teos');assert.equal(e.page,3);assert.deepEqual(before.lines,['coolflow','SYSTEM IY']);assert.deepEqual(before.unresolved,[false,true]);assert.deepEqual(after.lines,['coolflow','SYSTEM IV']);assert.deepEqual(after.result,after.lines);assert.deepEqual(after.unresolved,[false,false]);assert.equal(after.imageReview.graphicSourceUnknown,0);
   const role={edition:e.edition,page:e.page,index:0,source:'coolflow',target:'coolflow'};assert.ok(hasCurrentReviewedCameraLiteralReading(after,role));assert.ok(!hasCurrentReviewedCameraLiteralReading({...after},role));assert.ok(!hasCurrentReviewedCameraLiteralReading(after,{...role,target:'冷卻流量'}));
   const wrong={...before,lines:['other brand',before.lines[1]]};assert.equal(await actual(job,e.page,wrong,new Map()),wrong);
   const revision=['current-source','current-terms'],doc={...job.doc,sections:structuredClone(d.nativeSkeleton)},args={doc,page:e.page,bytes:e.sourceBytes,revision,current:()=>true,overridden:()=>false},fresh=readFreshReviewedGraphicSource(args);assert.ok(fresh?.current());assert.deepEqual(fresh.section.lines,after.lines);assert.deepEqual(readFreshReviewedGraphicSourceCoverage(fresh.section,{doc,page:e.page,revision}).rows,[{source:'coolflow',target:'coolflow',literal:true},{source:'SYSTEM IV',target:'SYSTEM IV',literal:true}]);
   named[0].operatorIndex++;assert.equal(proof.current(),false);assert.equal(fresh.current(),false);assert.ok(!hasCurrentReviewedCameraLiteralReading(after,role));owners+=e.objects.length;continue;
  }
  if(e.sourceReviewEvidence?.retainedOriginalLiterals){
   const current=readRecoveredReviewedPreviewPage(d,e.page);assert.ok(current);assert.equal(current.images.imageReview.graphicSourceUnknown,0);
   assert.deepEqual(e.sourceReviewEvidence.retainedOriginalLiterals,['Yale','✓']);assert.equal(after,before,'read-only legacy photo proof cannot rewrite the old school brand OCR');assert.equal(current.record.saveAuthority,false);owners+=e.objects.length;continue;
  }
  if(e.id==='foamtec-07'&&e.page===2&&!proof.printedLiteralRows){assert.equal(after,before,'plain photo proof cannot authenticate incomplete camera timestamp');owners+=e.objects.length;continue;}
  if(proof.currentExactCameraClosure){
   const current=readRecoveredReviewedPreviewPage(d,e.page);assert.ok(current);assert.equal(current.images.imageReview.graphicSourceUnknown,0);
   const literals=proof.printedLiteralRows??[];
   if(after!==before){
    assert.equal(after.imageReview.graphicSourceUnknown,0);
    if(literals.length){assert.deepEqual(after.lines,literals);assert.deepEqual(after.result,literals);
     const args={edition:e.edition,page:e.page,index:0,source:literals[0],target:literals[0]};assert.ok(hasCurrentReviewedCameraLiteralReading(after,args));assert.ok(!hasCurrentReviewedCameraLiteralReading({...after},args));
    }
   }else{assert.equal(after,before);}
   const altered=job.doc.namedRasterOwnersAt();altered[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition({...job.doc,namedRasterOwnersAt:()=>altered},e.page,{bytes:e.sourceBytes}),null);owners+=e.objects.length;continue;
  }
  if(e.sourceReviewEvidence?.retainedPhotoOcrDispositionsSHA&&proof.printedLiteralRows?.length){
   // The exact reviewed source is not "no text": it contains the actual
   // original printed IPA, while the legacy OCR contains arrow/noise and
   // a corrupted literal target. The old saved section cannot be blessed.
   assert.equal(after,before);assert.equal(after.imageReview.graphicSourceUnknown,1);
   const retained=readRecoveredReviewedPreviewPage(d,e.page);assert.ok(retained);assert.equal(retained.record.paintAuthority,false);assert.equal(retained.record.saveAuthority,false);
   const revision=['current-source','current-terms'],doc={...job.doc,sections:structuredClone(d.nativeSkeleton)},args={doc,page:e.page,bytes:e.sourceBytes,revision,current:()=>true,overridden:()=>false};
   const fresh=readFreshReviewedGraphicSource(args);assert.ok(fresh?.current());assert.deepEqual(fresh.section.lines,proof.printedLiteralRows);assert.deepEqual(fresh.section.result,proof.printedLiteralRows);assert.ok(fresh.section.unresolved.every(x=>!x));assert.equal(fresh.section.imageReview.graphicSourceUnknown,0);assert.equal(fresh.paintAuthority,false);assert.equal(fresh.saveAuthority,false);
   const exact=readFreshReviewedGraphicSourceCoverage(fresh.section,{doc,page:e.page,revision});assert.deepEqual(exact.rows,proof.printedLiteralRows.map(source=>({source,target:source,literal:true})));
   assert.equal(readFreshReviewedGraphicSource({...args,overridden:()=>true}),null);assert.equal(readFreshReviewedGraphicSource({...args,bytes:e.sourceBytes+1}),null);
   named[0].operatorIndex++;assert.equal(fresh.current(),false);assert.equal(readFreshReviewedGraphicSource(args),null);owners+=e.objects.length;continue;
  }
  assert.equal(after.imageReview.graphicSourceUnknown,0,e.id+':'+e.page+' must clear proven no-text reading only');assert.equal(before.imageReview.graphicSourceUnknown,1);if(proof.cameraCorrection){assert.notDeepEqual(after.lines,before.lines);assert.deepEqual(after.lines,after.result);}else assert.deepEqual(after.lines,before.lines);
  if(e.printedLiteralRows){assert.deepEqual(proof.printedLiteralRows,before.lines);assert.deepEqual(after.result,before.result);const foreign={...before,result:before.result.map((x,i)=>i?'':x+'1')};assert.equal(await actual(job,e.page,foreign,new Map()),foreign);}
  const altered=job.doc.namedRasterOwnersAt();altered[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition({...job.doc,namedRasterOwnersAt:()=>altered},e.page,{bytes:e.sourceBytes}),null);owners+=e.objects.length;
 }
 assert.equal(new Set(review.entries.map(e=>e.edition+":"+e.page)).size,review.entries.length);assert.ok(!review.entries.some(e=>e.id==='foamtec-03'&&e.page===9),'unbound rotated owner remains held');assert.equal(owners,review.entries.reduce((n,e)=>n+e.objects.length,0));
});
test('Fo32 page 5 exact previously reviewed hands/wipe photo and 35 original vector roles have no independent image text',()=>{
 const e=review.entries.find(r=>r.id==='foamtec-32'&&r.page===5);assert.ok(e);
 assert.equal(e.objects.length,1);assert.equal(e.objects[0].operatorIndex,112);assert.equal(e.objects[0].rgbaSHA,'b459291a29a119240e79edf8caf3e7f81529a5872446766b327b3cd946c3de04');assert.equal(e.vectorReview.count,35);
 const inventory={...e.inventory},raster=e.objects.map(x=>x.box.slice()),named=e.objects.map(x=>({operatorIndex:x.operatorIndex,width:x.width,height:x.height,anchor:x.box.slice()}));
 const doc={fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes});
 assert.ok(proof?.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.reviewedCount,1);
 named[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes}),null);
});
