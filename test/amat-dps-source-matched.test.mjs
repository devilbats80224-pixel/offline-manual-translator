import test from 'node:test';
import assert from 'node:assert/strict';
import {lookupReviewedPdfPage} from '../src/reviewed-pdf-reuse.mjs';
const foamtec01='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61';
test('only the exact AMAT DPS edition and matching page and unit heading receive the approved heading translation',async()=>{
 const heading={text:'AMAT DPS®* 200MM CHAMBER SCRUB PM PROCEDURE:'};
 const units=[{text:'any'},{text:'any'},heading];
 assert.match((await lookupReviewedPdfPage(foamtec01,2,units)).get(heading)??'',/200MM.*腔體.*預防保養/u);
 assert.equal((await lookupReviewedPdfPage(foamtec01,1,units)).size,0);
 assert.equal((await lookupReviewedPdfPage(foamtec01,3,units)).get(heading),(await lookupReviewedPdfPage(foamtec01,2,units)).get(heading));
 assert.equal((await lookupReviewedPdfPage('0'.repeat(64),2,units)).size,0);
 assert.equal((await lookupReviewedPdfPage(foamtec01,2,[null,null,{text:heading.text.replace('200MM','300MM')}])).size,0);
});
