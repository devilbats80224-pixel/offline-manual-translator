import test from 'node:test';
import assert from 'node:assert/strict';
import review from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
test('actual exact source photo disposition holds independent readable timestamp and foreign/changed owner geometry, grants no output authority',()=>{
 let count=0;for(const r of review.entries){
  const inventory=Object.freeze({...r.inventory}),raster=r.objects.map(o=>o.box.slice()),named=r.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:r.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
  const result=readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes});assert.ok(result);assert.equal(result.reviewedCount,r.objects.length);assert.equal(result.currentPhotoSourceOnly,true);assert.equal(result.retrospectiveComplete,undefined);assert.equal(result.semanticApproved,false);assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);assert.equal(result.automaticStore,false);
  assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,fileDigest:'a'.repeat(64)},r.page,{bytes:r.sourceBytes}),null);
  const owners=structuredClone(doc.namedRasterOwnersAt());owners[0].anchor[0]+=0.1;assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,namedRasterOwnersAt:()=>owners},r.page,{bytes:r.sourceBytes}),null);
  assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes+1}),null);
  const bad={...inventory,annotation:true};assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,graphicInventoryAt:()=>bad},r.page,{bytes:r.sourceBytes}),null);
  if(r.id==='foamtec-01')assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,6,{bytes:r.sourceBytes}),null);
  count+=r.objects.length;
 }
 assert.equal(review.entries.length,10);assert.equal(count,27);
});
test('the existing ordinary restore path clears only authenticated old photo-source unknown and preserves unresolved readable figure rows',async()=>{
 const {readFileSync}=await import('node:fs');
 const {clearNativeDecorationOnlyImageReview,noConfirmedImageText}=await import('../src/image-review.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 for(const e of review.entries){
  const d=pack.find(p=>p.rawSHA===e.edition),before=d.images[e.page-1],inventory=Object.freeze({...e.inventory});
  const raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),job={file:{size:e.sourceBytes},doc:{fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,preparePublicTechnicalImageSource:()=>{throw Error('unnecessary image scan');}}};
  assert.equal(before.imageReview.graphicSourceUnknown,1);assert.equal(before.lines[0],noConfirmedImageText);
  const result=await actual(job,e.page,before,new Map());assert.equal(result.imageReview.graphicSourceUnknown,0);assert.equal(before.imageReview.graphicSourceUnknown,1);assert.deepEqual(result.lines,before.lines);assert.deepEqual(result.unresolved,before.unresolved);
  const observed={...before,lines:['Warning'],result:['Warning'],unresolved:[true],imageReview:{...before.imageReview,labels:1,untranslated:1}};
  assert.equal(await actual(job,e.page,observed,new Map()),observed,'readable or unresolved content is not cleared from a photo-only source claim');
 }
});
