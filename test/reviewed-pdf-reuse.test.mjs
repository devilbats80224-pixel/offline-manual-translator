import test from 'node:test';
import assert from 'node:assert/strict';
import {lookupReviewedPdfPage,matchReviewedGroups,reviewedUnitDigest} from '../src/reviewed-pdf-reuse.mjs';

test('renders a reviewed multi-line action only when every term and qualifier matches',async()=>{
 const args=['Hold sample A.','Wait until dry before unloading.'];
 const fixture=args.map(value=>({text:value}));
 const hashes=await Promise.all(args.map(reviewedUnitDigest));
 const group=[[0,hashes[0],'托住樣品 A。'],[1,hashes[1],'等到乾了再取下。']];
 assert.deepEqual([...await matchReviewedGroups(fixture,[group])].map(([,zh])=>zh),['托住樣品 A。','等到乾了再取下。']);
 fixture[1].text='Unload before it is dry.';
 assert.equal((await matchReviewedGroups(fixture,[group])).size,0,'a changed condition rejects the whole group');
 assert.equal((await matchReviewedGroups(fixture.slice(0,1),[group])).size,0);
 assert.notEqual(await reviewedUnitDigest('500 Hz'),await reviewedUnitDigest('500 ms'));
 assert.notEqual(await reviewedUnitDigest('ScrubPAD®'),await reviewedUnitDigest('ScrubPAD™'));
 assert.equal(await reviewedUnitDigest('a\nb'),await reviewedUnitDigest('a  b'));
});
test('rejects unknown file identities and wrong page/paragraph structure',async()=>{
 assert.equal((await lookupReviewedPdfPage('0'.repeat(64),2,[])).size,0);
 assert.equal((await lookupReviewedPdfPage('1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',2,[])).size,0);
 assert.equal((await lookupReviewedPdfPage('1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',5,Array.from({length:9},()=>({text:'wrong unit'})))).size,0);
});
