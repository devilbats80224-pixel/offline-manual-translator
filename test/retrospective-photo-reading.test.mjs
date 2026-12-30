import test from 'node:test';import assert from 'node:assert/strict';
import review from '../src/retrospective-photo-reading-fo25-33.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
const actual=e=>{const inv={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:e.objects.length,needsQuickScan:true};return {doc:{fileDigest:e.edition,graphicInventoryAt:()=>inv,rasterAt:()=>e.objects.map(q=>q.box.slice()),namedRasterOwnersAt:()=>e.objects.map(q=>({anchor:q.box.slice(),operatorIndex:q.operatorIndex,width:q.width,height:q.height}))},inv};};
test('exact Fo25/Fo33 actual photo-only/bilingual artwork disposition keeps two semantic failures held',()=>{
 assert.equal(review.schema,'exact-ordinary-retrospective-photo-reading-v1');assert.equal(review.entries.length,8);
 let complete=0,objects=0,pixels=0;
 for(const e of review.entries){const {doc,inv}=actual(e),v=readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes});assert.ok(v,e.id+' '+e.page);assert.equal(v.reviewedCount,e.objects.length);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.semanticApproved,false);assert.deepEqual(v.retrospectiveBodySemanticHold,e.semanticHeldBodyOrdinals);complete+=Number(v.retrospectiveComplete);objects+=e.objects.length;pixels+=e.objects.reduce((n,q)=>n+q.actualInteriorComparedPixels,0);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes+1}),null);assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,fileDigest:'1'.repeat(64)},e.page,{bytes:e.sourceBytes}),null);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes,inventory:{...inv}}),null);
 assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,rasterAt:()=>doc.rasterAt().slice(1)},e.page,{bytes:e.sourceBytes}),null);
 const replaced=doc.namedRasterOwnersAt();replaced[0].operatorIndex+=1;assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,namedRasterOwnersAt:()=>replaced},e.page,{bytes:e.sourceBytes}),null);
 const changed=doc.rasterAt();changed[0][0]+=.01;assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,rasterAt:()=>changed},e.page,{bytes:e.sourceBytes}),null);
 }
 assert.equal(complete,6);assert.equal(objects,28);assert.ok(pixels>1500000);
 assert.equal(review.entries.find(e=>e.id==='foamtec-25'&&e.page===6).objects.find(o=>o.ref==='30R').disposition,'equipment-photo-bilingual-chemical-identity-preserve');
});
