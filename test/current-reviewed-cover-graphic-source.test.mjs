import test from 'node:test';import assert from 'node:assert/strict';
import * as r from '../src/public-embedded-image-draft-reading.mjs';
import known from '../src/current-reviewed-cover-graphic-source.json' with {type:'json'};
import {readGraphicDraftPreview} from '../src/graphic-draft-preview.mjs';
function fixture(e){
 const sections=Array.from({length:e.pageCount},(_,i)=>({p:i+1,view:{rotation:e.rotation}})),raster=e.owners.map(o=>o.box.slice()),named=e.owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inv={...e.inventory};
 const doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inv};
 const args={doc,page:e.page,bytes:e.sourceBytes,current:()=>true};
 const prior=r.readBundledEmbeddedImageDraftPage({...args,allowUnmatched:true});assert.ok(prior);
 const wordmark=r.projectKnownAdjacentWordmarkReading({...args,section:prior.section});
 const section=r.projectKnownAdjacentProductReading({...args,section:wordmark});
 return {...args,section,inv,raster,named};
}
test('complete original cover roster closes source uncertainty but never grants placement or Save',()=>{
 for(const e of known.entries){
  const q=fixture(e);assert.equal(q.section.imageReview.graphicSourceUnknown,1,e.id);
  const v=r.projectReviewedCoverGraphicSource(q);
  assert.equal(v.imageReview.graphicSourceUnknown,0,e.id);
  assert.deepEqual(v.lines,q.section.lines);assert.deepEqual(v.result,q.section.result);
  assert.equal(v.imageReview.unplaced,q.section.imageReview.unplaced);assert.equal(q.section.imageReview.graphicSourceUnknown,1);
  const oldBound=r.bindBundledEmbeddedImagePreview(q);
  assert.equal(r.bindBundledEmbeddedImagePreview({...q,section:v}),oldBound,e.id);
  if(oldBound){assert.ok(readGraphicDraftPreview(v));assert.equal(readGraphicDraftPreview(v).paintAuthority,false);}
  const variant={...q.section,result:q.section.result.map(x=>x+'（不同寫法）')};
  assert.equal(r.projectReviewedCoverGraphicSource({...q,section:variant}).imageReview.graphicSourceUnknown,0,'source coverage is independent of exact target wording');
  for(const bad of [
   {...q,bytes:q.bytes+1},
   {...q,current:()=>false},
   {...q,doc:{...q.doc,fileDigest:'0'.repeat(64)}},
   {...q,doc:{...q.doc,namedRasterOwnersAt:()=>q.named.slice(0,-1)}},
   {...q,doc:{...q.doc,graphicInventoryAt:()=>({...q.inv,unboundRaster:true})}},
   {...q,section:{...q.section,lines:q.section.lines.slice(1)}},
   {...q,section:{...q.section,unresolved:q.section.unresolved.map((x,i)=>i===0)}}
  ])assert.equal(r.projectReviewedCoverGraphicSource(bad).imageReview.graphicSourceUnknown,1,e.id);
 }
});
