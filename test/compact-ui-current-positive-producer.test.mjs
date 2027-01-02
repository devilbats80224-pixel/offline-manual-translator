import test from 'node:test';import assert from 'node:assert/strict';
import {compileCompactReviewedUIOriginalSource}from '../scripts/compile-compact-reviewed-ui-original-source.mjs';
import source1 from '../src/current-photo-source-reading-a1.json' with{type:'json'};
import source2 from '../src/current-photo-source-reading-a1-second.json' with{type:'json'};
import source3 from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense}from '../src/reviewed-accepted-page-associations.mjs';
const all=[...source1.entries,...source2.entries,...source3.entries];
test('compact original UI producer does not copy any historical-only target; exact positive owner admission unlocks the complete reviewed source roster',()=>{
 const {data,added,held}=compileCompactReviewedUIOriginalSource(),entries=data.entries;
 const scopes=[['asml-cornell-job-programming',2,16,23],['asml-cornell-job-programming',5,13,34],['asml-cornell-job-programming',14,9,46],['asml-cornell-job-programming',13,13,36],['yale-kla-p7',3,23,38],['kla-arizona-p15',7,66,77]];
 for(const [id,page,ordinal,count]of scopes){
  const e=all.find(e=>e.id===id&&e.page===page),rows=e.sourceReviewEvidence.sourceGraphicRows,record=entries.find(r=>r.edition===e.edition&&r.page===page),pending=held.find(r=>r.edition===e.edition&&r.page===page);
  assert.equal(rows.length,count);
  const missing=rows.flatMap((r,i)=>{const a=readAcceptedPageAssociation({edition:e.edition,page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition:e.edition,page,kind:'image'});return a?.translation===r.target&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA?[]:[i];});
  if(missing.length){assert.deepEqual(missing,[ordinal]);assert.equal(record,undefined);assert.equal(pending?.reason,'current-positive-exact-owner-not-admitted');assert.deepEqual(pending.ordinals,missing);continue;}
  assert.equal(record?.cells.length,count);assert.equal(pending,undefined);for(const [i,c]of record.cells.entries()){const r=rows[i],a=readAcceptedPageAssociation({edition:e.edition,page,kind:'image',source:r.source});assert.equal(c.ownerXref,r.ownerXref);assert.equal(c.ownerRGBA,r.ownerRGBA);assert.equal(c.targetSHA,a.targetSHA);assert.equal(c.evidenceSHA,a.evidenceSHA);assert.equal(c.sourceAssetCropSHA.length,64);}
 }
 assert.equal(new Set(entries.map(r=>r.edition+':'+r.page)).size,entries.length);
});
