import test from 'node:test';
import assert from 'node:assert/strict';
import photo from '../src/retrospective-photo-reading-next.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
import {readFileSync} from 'node:fs';
import {clearNativeDecorationOnlyImageReview,noConfirmedImageText} from '../src/image-review.mjs';
test('Fo33 page 8 actual original and mounted photo sources are independently checked, with no output or native authority',async()=>{
 const e=photo.entries.find(x=>x.id==='foamtec-33'&&x.page===8);
 assert.ok(e);assert.equal(e.objects.length,2);assert.ok(e.objects.every(o=>o.actualInteriorChangedPixels===0&&o.actualInteriorComparedPixels>0));
 const inv={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:e.objects.length},raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 const doc={fileDigest:e.edition,graphicInventoryAt:()=>inv,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:e.sourceBytes});
 assert.ok(proof);assert.equal(proof.reviewedCount,2);assert.equal(proof.semanticApproved,false);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 const body=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.rawSHA===e.edition);
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 const before=body.images[7],job={file:{size:e.sourceBytes},doc};
 const after=await actual(job,8,before,new Map());assert.equal(before.imageReview.graphicSourceUnknown,1);assert.equal(after.imageReview.graphicSourceUnknown,0);assert.deepEqual(after.lines,before.lines);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes}),null,'page 5 caption continuity is not silently admitted by the page 8 record');
 named[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,8,{bytes:e.sourceBytes}),null);
});

test('Fo33 page 5 separately reviewed five original photo owners do not reuse page 8 authority after caption repair',async()=>{
 const e=photo.entries.find(x=>x.id==='foamtec-33'&&x.page===5);assert.ok(e);assert.equal(e.objects.length,5);assert.deepEqual(e.semanticHeldBodyOrdinals,[]);
 const inv={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:e.objects.length},raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 const doc={fileDigest:e.edition,graphicInventoryAt:()=>inv,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes});assert.ok(proof);assert.equal(proof.reviewedCount,5);assert.equal(proof.semanticApproved,false);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,8,{bytes:e.sourceBytes}),null);
});
