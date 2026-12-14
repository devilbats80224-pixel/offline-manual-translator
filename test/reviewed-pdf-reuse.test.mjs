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

test('UIC P7 force specification retains all source values and never becomes a generic Pressure alias',async()=>{
 const digest='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51';
 const line='• Sampling Rate: 1 – 2000 Hz • Speed: 2 – 25000 μm/sec • Pressure: 0.5 – 2 mg';
 const make=text=>[{}, {}, {}, {}, {text}];
 const units=make(line);
 const proof=await lookupReviewedPdfPage(digest,1,units);
 assert.equal(proof.get(units[4]),'• 取樣率：1 – 2000 Hz • 掃描速度：2 – 25000 μm/sec • 觸針施力：0.5 – 2 mg（原文標為 Pressure）');
 for(const [hash,page,text] of [[digest,2,line],['a'.repeat(64),1,line],[digest,1,line.replace('2 mg','3 mg')],[digest,1,line.replace('mg','Pa')]]){
  assert.equal((await lookupReviewedPdfPage(hash,page,make(text))).size,0);
 }
});
