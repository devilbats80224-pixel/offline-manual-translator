import compact from '../src/compact-wordmark-original-role.json' with {type:'json'};
import {readCompactReviewedWordmarkOriginalSource} from '../src/public-embedded-image-draft-reading.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import catalog from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import {projectKnownAdjacentWordmarkReading} from '../src/public-embedded-image-draft-reading.mjs';
import {adjacentWordmarkRows} from '../src/reviewed-adjacent-wordmark.mjs';
const pages=['foamtec-05','foamtec-17','foamtec-20','foamtec-24','foamtec-33'];
test('complete exact current original source roles clear only historic wordmark unknown, not placement or neighboring source',()=>{
 for(const id of pages){
  const p=packs.find(x=>x.id===id),r=catalog.pages.find(x=>x.id===id&&x.page===1),e=r.wordmarkFullSourceReview;
  assert.ok(e);const source=p.images[0],sections=Array.from({length:p.pages},(_,i)=>({p:i+1,view:{rotation:0}}));
  const named=e.owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box})),raster=e.owners.map(o=>o.box),inv={...e.inventory};
  const doc={fileDigest:p.rawSHA,sections,graphicInventoryAt:()=>inv,namedRasterOwnersAt:()=>named,rasterAt:()=>raster},args={doc,page:1,bytes:p.rawBytes,section:source,current:()=>true};
  const result=projectKnownAdjacentWordmarkReading(args);
  assert.deepEqual(result.lines,adjacentWordmarkRows.map(x=>x.source));assert.deepEqual(result.result,adjacentWordmarkRows.map(x=>x.translation));
  assert.equal(result.imageReview.graphicSourceUnknown,0);assert.equal(result.imageReview.unplaced,3);assert.equal(source.imageReview.graphicSourceUnknown,1);
  const foreign={...doc,namedRasterOwnersAt:()=>named.map((o,i)=>i===0?{...o,operatorIndex:o.operatorIndex+1}:o)};
  const missing={...doc,rasterAt:()=>raster.slice(1)};
  for(const d of [foreign,missing,{...doc,graphicInventoryAt:()=>({...inv,rasterCount:inv.rasterCount+1})},{...doc,graphicInventoryAt:()=>({...inv,annotationUnknown:true})}]){
   assert.equal(projectKnownAdjacentWordmarkReading({...args,doc:d}).imageReview.graphicSourceUnknown,1);
  }
  const changed=structuredClone(source);changed.result[0]='wrong';assert.equal(projectKnownAdjacentWordmarkReading({...args,section:changed}).imageReview.graphicSourceUnknown,1);
  const unknown=structuredClone(source);unknown.imageReview.graphicSourceUnknown=2;assert.equal(projectKnownAdjacentWordmarkReading({...args,section:unknown}).imageReview.graphicSourceUnknown,2);
  assert.equal(projectKnownAdjacentWordmarkReading({...args,current:()=>false}).imageReview.graphicSourceUnknown,1);
 }
});

test('derived compact source role contains only verified owner metadata and approved references, independent of old OCR/draft/history',()=>{
 assert.deepEqual(compact.entries.map(e=>packs.find(p=>p.rawSHA===e.edition).id+':'+e.page),['foamtec-17:1','foamtec-33:1','foamtec-25:1','amat-wxp-wxz-correct:1','foamtec-31:1','foamtec-32:1']);
 for(const e of compact.entries){
  assert.ok(e.sourceOnly&&e.paintAuthority===false&&e.saveAuthority===false&&e.automaticStore===false);
  assert.equal(e.approved.length,3);assert.ok(e.approved.every(r=>Object.keys(r).sort().join(',')==='evidenceSHA,sourceSHA,targetSHA'));
  for(const key of ['oldSection','nativeSource','oldRowDisposition','body','images','beforePNG','afterPNG','actualReviewRows'])assert.ok(!Object.hasOwn(e,key));
  const sections=Array.from({length:e.pageCount},(_,i)=>({p:i+1,view:{rotation:0}})),raster=e.owners.map(o=>o.box.slice()),named=e.owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inv={...e.inventory};
  const doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inv},args={doc,page:e.page,bytes:e.sourceBytes,current:()=>true,overridden:()=>false};
  const q=readCompactReviewedWordmarkOriginalSource(args);assert.ok(q?.current());const literal=e.edition===packs.find(p=>p.id==='foamtec-32').rawSHA?['9:16','10:19']:[];assert.equal(e.originalClockRows?.length??0,literal.length);assert.deepEqual(q.section.lines,[...literal,...adjacentWordmarkRows.map(x=>x.source)]);assert.deepEqual(q.section.result,[...literal,...adjacentWordmarkRows.map(x=>x.translation)]);assert.equal(q.section.imageReview.unplaced,3);
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,overridden:()=>true}),null);
  named[0].operatorIndex++;assert.equal(q.current(),false);assert.equal(readCompactReviewedWordmarkOriginalSource(args),null);named[0].operatorIndex--;assert.equal(q.current(),false);
 }
});
