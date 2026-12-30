import test from 'node:test';import assert from 'node:assert/strict';
import review from '../src/retrospective-photo-reading-tel-lithius.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
test('exact TEL source photo evidence never declares prior semantic mismatches complete or unreviewed package print covered',()=>{
 const complete=[];
 for(const e of review.entries){const inv={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:e.objects.length},doc={fileDigest:e.edition,graphicInventoryAt:()=>inv,rasterAt:()=>e.objects.map(q=>q.box.slice()),namedRasterOwnersAt:()=>e.objects.map(q=>({anchor:q.box.slice(),operatorIndex:q.operatorIndex,width:q.width,height:q.height}))};
 const v=readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes});assert.ok(v);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.semanticApproved,false);assert.deepEqual(v.retrospectiveBodySemanticHold,e.semanticHeldBodyOrdinals);if(v.retrospectiveComplete)complete.push(e.page);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,2,{bytes:e.sourceBytes}),null);assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,namedRasterOwnersAt:()=>[]},e.page,{bytes:e.sourceBytes}),null);assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes+1}),null);
 }
 assert.deepEqual(complete,[4,14,15]);assert.equal(review.entries.reduce((a,e)=>a+e.objects.length,0),33);
});
