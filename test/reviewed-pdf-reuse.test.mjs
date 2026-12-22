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

test('publishes current controlled material labels from verified legacy receipts with the same source and roles',async()=>{
 const rows=[
  ['• (2) ZZ5790S-5 MiraWIPE Wipers (10pc)','• (2) ZZ5790S-5 MiraWIPE® 擦拭布 (10pc)','高纖無塵布'],
  ['• (4) ZZ1501FC-7 MiraSWAB Swabs (20pc)','• (4) ZZ1501FC-7 MiraSWAB® 擦拭棒 (20pc)','超細纖維無塵清潔棉棒'],
 ];
 const units=rows.map(([text])=>({text,orig:text,tr:text,boxes:[{x:50,y:40,w:180,h:8}],put(value){this.tr=value;}}));
 const entries=await Promise.all(rows.map(async ([source,old],i)=>[i,await reviewedUnitDigest(source),old]));
 const proof=await matchReviewedGroups(units,[entries]);
 for(const [i,unit] of units.entries()){
   const reading=proof.get(unit);
   assert.ok(reading.includes(rows[i][2]));
   unit.put(reading);
 }
 const {planScopedSavePages}=await import('../src/pdf-native-scoped-layout.mjs');
 assert.equal(planScopedSavePages([{p:1,view:{rotation:0,viewBox:[0,0,612,792]},units}])[0]?.rows.length,2);
 for(const mutate of [
   x=>x.replace('(2)','(12)'),x=>x.replace('ZZ5790S-5','ZZ5790S-55'),x=>x.replace('(10pc)','(100pc)'),
   x=>x.replace('MiraWIPE','MiraSWAB'),x=>x.replace('擦拭布','擦拭棒'),x=>x+' 另一部位',
 ]){
  const corrupted=mutate(entries[0][2]);
  const incompatible=await matchReviewedGroups(units,[[[0,entries[0][1],corrupted]]]);
  assert.equal(incompatible.get(units[0]),undefined,'known incompatible legacy receipt may not bypass fresh translation');
 }
});
