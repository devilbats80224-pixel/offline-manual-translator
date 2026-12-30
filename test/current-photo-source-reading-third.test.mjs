import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import review from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
import {clearNativeDecorationOnlyImageReview,noConfirmedImageText} from '../src/image-review.mjs';
test('actual third batched visual source review admits only the exact 43 source photo and vector roles',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));let owners=0;
 for(const e of review.entries){
  const d=pack.find(p=>p.rawSHA===e.edition),before=d.images[e.page-1],inventory=Object.freeze({...e.inventory});
  const job={file:{size:e.sourceBytes},doc:{fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>e.objects.map(o=>o.box.slice()),namedRasterOwnersAt:()=>e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),preparePublicTechnicalImageSource:()=>{throw Error('unnecessary image scan');}}};
  const proof=readRetrospectiveReviewedPhotoDisposition(job.doc,e.page,{bytes:e.sourceBytes});assert.ok(proof);
  assert.equal(proof.currentPhotoSourceOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.automaticStore,false);
  assert.equal(before.imageReview.graphicSourceUnknown,1);const after=await actual(job,e.page,before,new Map());assert.equal(after.imageReview.graphicSourceUnknown,0);assert.equal(before.imageReview.graphicSourceUnknown,1);assert.deepEqual(after.lines,before.lines);
  if(e.printedLiteralRows){assert.deepEqual(proof.printedLiteralRows,before.lines);assert.deepEqual(after.result,before.result);const foreign={...before,result:before.result.map((x,i)=>i?'':x+'1')};assert.equal(await actual(job,e.page,foreign,new Map()),foreign);}
  const altered=job.doc.namedRasterOwnersAt();altered[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition({...job.doc,namedRasterOwnersAt:()=>altered},e.page,{bytes:e.sourceBytes}),null);owners+=e.objects.length;
 }
 assert.equal(review.entries.length,43);assert.ok(!review.entries.some(e=>e.id==='foamtec-03'&&e.page===9),'unbound rotated owner remains held');assert.equal(owners,105);
});
