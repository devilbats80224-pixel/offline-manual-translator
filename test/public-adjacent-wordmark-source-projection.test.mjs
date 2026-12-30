import test from 'node:test';import assert from 'node:assert/strict';
import * as reading from '../src/public-embedded-image-draft-reading.mjs';
import * as art from '../src/reviewed-adjacent-wordmark.mjs';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
const ids=['foamtec-02','foamtec-03','foamtec-05'],dims=[[518,252],[353,173],[614,154]];
const fixture=id=>{const p=catalogue.pages.find(r=>r.id===id&&r.page===1),m=manifest.rows.find(x=>x.sha256===p.edition),named=p.sourceOwners.map(o=>{const [w,h]=o.key.match(/rgba:(\d+)x(\d+):/u).slice(1).map(Number);return {operatorIndex:o.operatorIndex,width:w,height:h,anchor:o.box.slice()};}),raster=p.sourceOwners.map(o=>o.box.slice());return {doc:{fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),namedRasterOwnersAt:()=>named,rasterAt:()=>raster},page:1,bytes:m.bytes,section:structuredClone(p.section),current:()=>true,named,raster};};
test('exact actual source logo owner routes to canonical three readings without changing other figure rows or unresolved source counts',()=>{
 for(const [i,id] of ids.entries()){const v=fixture(id),old=structuredClone(v.section);assert.equal(art.adjacentWordmarkDimensions(...dims[i]),true);assert.equal(typeof reading.projectKnownAdjacentWordmarkReading,'function');
  const q=reading.projectKnownAdjacentWordmarkReading(v),at=old.lines.indexOf('Foamtec');assert.ok(q&&q!==v.section);assert.deepEqual(q.lines.slice(at,at+3),['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);assert.deepEqual(q.result.slice(at,at+3),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);assert.deepEqual(q.lines.slice(0,at),old.lines.slice(0,at));assert.deepEqual(q.result.slice(0,at),old.result.slice(0,at));assert.deepEqual(q.unresolved.slice(0,at),old.unresolved.slice(0,at));assert.equal(q.imageReview.graphicSourceUnknown,old.imageReview.graphicSourceUnknown);assert.equal(q.imageReview.uncertain,old.imageReview.uncertain);assert.equal(q.imageReview.untranslated,old.imageReview.untranslated);assert.deepEqual(v.section,old);
  assert.equal(reading.projectKnownAdjacentWordmarkReading({...v,section:q}),q,'already projected or different native current reading remains unchanged');
 }
});
test('source edition, occurrence geometry, dimensions, raw original scope, unresolved source and explicit edited target cannot be borrowed',()=>{
 assert.equal(typeof reading.projectKnownAdjacentWordmarkReading,'function');
 for(const mutate of [q=>q.doc.fileDigest='a'.repeat(64),q=>q.bytes++,q=>q.current=()=>false,q=>q.named.at(-1).operatorIndex++,q=>q.raster.at(-1)[0]++,q=>q.section.result[q.section.lines.indexOf('Foamtec')]='自訂品牌',q=>q.section.unresolved[q.section.lines.indexOf('Foamtec')]=true,q=>q.section.labelBoxes=[{i:0}]]){
  const v=fixture('foamtec-05');mutate(v);assert.equal(reading.projectKnownAdjacentWordmarkReading(v),v.section);
 }
});
test('same authenticated existing source artwork propagates to distinct documents without a per-page exception',()=>{
 for(const id of ['foamtec-23','foamtec-28','foamtec-34','foamtec-01','foamtec-06','foamtec-07','foamtec-17','foamtec-19','foamtec-21','foamtec-22']){const v=fixture(id),at=v.section.lines.indexOf('Foamtec'),q=reading.projectKnownAdjacentWordmarkReading(v);assert.notEqual(q,v.section,id);assert.equal(q.result[at],'豐美國際',id);}
});

test('actual restore projects known logo only after current image override reconciliation, before publishing and binding',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const images=await Promise.all(prior.images.map'),end=app.indexOf('publishLazyPreparedDraftRows(j,plans,images,priorPrepared)',start),part=app.slice(start,end);
 assert.ok(start>=0&&end>start);const hooks=part.match(/projectKnownAdjacentWordmarkReading\(/gu)??[];assert.equal(hooks.length,1);assert.ok(part.indexOf('const fresh=await resolveChanged(line,change')<part.indexOf('projectKnownAdjacentWordmarkReading('));assert.ok(part.indexOf('if(!valid())return null;')<part.indexOf('projectKnownAdjacentWordmarkReading('));assert.ok(app.indexOf('bindBundledEmbeddedImagePreview({doc,page:i+1',end)>end);
});
