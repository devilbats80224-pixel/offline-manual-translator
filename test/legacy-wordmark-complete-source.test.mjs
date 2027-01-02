import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import {projectKnownAdjacentWordmarkReading as project} from '../src/public-embedded-image-draft-reading.mjs';
import {adjacentWordmarkRows} from '../src/reviewed-adjacent-wordmark.mjs';
const ids=['foamtec-25','foamtec-31','amat-wxp-wxz-correct'];
const fixture=id=>{
 const p=packs.find(x=>x.id===id),e=catalogue.legacyWordmarkFullSourceReviews?.find(x=>x.id===id);
 assert.ok(e,'exact source review missing '+id);
 const inventory={...e.inventory},raster=e.owners.map(x=>x.box.slice()),named=e.owners.map(x=>({operatorIndex:x.operatorIndex,width:x.width,height:x.height,anchor:x.box.slice()})),sections=Array.from({length:p.pages},(_,i)=>({p:i+1,view:{rotation:0},units:p.nativeSkeleton[i].units.map(x=>({orig:x.orig,text:x.text}))}));
 return {doc:{fileDigest:p.rawSHA,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},page:1,bytes:p.rawBytes,section:structuredClone(p.images[0]),current:()=>true,inventory,raster,named};
};
test('exact independent whole source reconciles native and wordmark OCR duplicates into three current readings without paint authority',()=>{
 for(const id of ids){const q=fixture(id),before=structuredClone(q.section),r=project(q);
  assert.deepEqual(r.lines,adjacentWordmarkRows.map(x=>x.source),id);assert.deepEqual(r.result,adjacentWordmarkRows.map(x=>x.translation),id);
  assert.deepEqual(r.unresolved,[false,false,false]);assert.equal(r.imageReview.graphicSourceUnknown,0);assert.equal(r.imageReview.unplaced,3);
  assert.equal(r.labelBoxes,undefined);assert.equal(r.publicImageOcrObservations,undefined);assert.deepEqual(q.section,before);
 }
});
test('edited OCR and changed current context or owner never close the full source scene',()=>{
 for(const id of ids)for(const mutate of [q=>q.section.lines[0]+=' changed',q=>q.section.result[0]+=' changed',q=>q.section.unresolved[0]=!q.section.unresolved[0],q=>q.section.imageReview.uncertain++,q=>q.doc.sections[0].units[0].orig+=' changed',q=>q.named[0].operatorIndex++,q=>q.raster[0][0]++,q=>q.inventory.annotation=true,q=>q.bytes++,q=>q.current=()=>false]){
  const q=fixture(id);mutate(q);const r=project(q);assert.notEqual(r.imageReview.graphicSourceUnknown,0,id);if(q.section.lines[0].endsWith(' changed')||q.section.result[0].endsWith(' changed'))assert.equal(r,q.section,id);
 }
});
test('exact Fo32 source two camera clocks remain original and all three wordmark readings stay independently pending placement',()=>{
 const q=fixture('foamtec-32'),r=project(q);
 assert.deepEqual(r.lines,['9:16','10:19',...adjacentWordmarkRows.map(x=>x.source)]);assert.deepEqual(r.result,['9:16','10:19',...adjacentWordmarkRows.map(x=>x.translation)]);assert.equal(r.imageReview.labels,5);assert.equal(r.imageReview.graphicSourceUnknown,0);assert.equal(r.imageReview.unplaced,3);
 for(const mutate of [x=>x.section.lines[0]='9:17',x=>x.section.result[1]='10:18',x=>x.named[0].operatorIndex++,x=>x.raster[1][1]++]){const z=fixture('foamtec-32');mutate(z);assert.notEqual(project(z).imageReview.graphicSourceUnknown,0);}
});
