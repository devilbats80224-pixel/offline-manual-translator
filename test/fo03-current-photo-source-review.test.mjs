import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
test('Fo03 p5 original packaging background and native callout do not create invented image text',()=>{
 const e=catalog.entries.find(r=>r.id==='foamtec-03'&&r.page===5);
 assert.ok(e,'missing reviewed original image owners');
 assert.equal(e.edition,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451');
 assert.deepEqual(e.objects.map(o=>o.xref),[23,24]);
 assert.deepEqual(e.objects.map(o=>o.rgbaSHA),['bb79ff301a8a65d819e74e4c17d31445c82b23e939ec7e4e3d8ba08f687ab00e','e47c6066cfdc6a22e60ee808c697ea6c543e2053b1352365352e3275f17e4255']);
 const inventory={...e.inventory},raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 const doc={fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const p=readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes});assert.ok(p?.current());assert.equal(p.reviewedCount,2);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
 assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,fileDigest:'0'.repeat(64)},5,{bytes:e.sourceBytes}),null);
 named[0].operatorIndex++;assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,5,{bytes:e.sourceBytes}),null);assert.equal(p.current(),false);
});

test('two actual reference pages preserve their source photo packaging and retain independent native captions',()=>{
 for(const [id,page,refs] of [['foamtec-03',3,[9,10]],['foamtec-23',2,[4,5,6,7]]]){
  const e=catalog.entries.find(r=>r.id===id&&r.page===page);assert.ok(e,id+':'+page);assert.deepEqual(e.objects.map(o=>o.xref),refs);
  const inventory={...e.inventory},raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
  const doc={fileDigest:e.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};const p=readRetrospectiveReviewedPhotoDisposition(doc,page,{bytes:e.sourceBytes});
  assert.ok(p?.current());assert.equal(p.reviewedCount,refs.length);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);
  assert.equal(readRetrospectiveReviewedPhotoDisposition({...doc,graphicInventoryAt:()=>({...inventory,rasterCount:refs.length+1})},page,{bytes:e.sourceBytes}),null);
  named[0].width++;assert.equal(p.current(),false);
 }
});
