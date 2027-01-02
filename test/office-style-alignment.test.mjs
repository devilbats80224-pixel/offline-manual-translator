import test from 'node:test';
import assert from 'node:assert/strict';
import {alignOfficeGlossaryRuns,prepareOfficeStyleMarkerPlan,restoreOfficeStyleMarkers} from '../src/office-style-alignment.mjs';
const runs=(...xs)=>xs.map(([text,style])=>({text,style}));
const target='這是重要的測試。',source=runs(['This is ','normal'],['important','bold'],[' test.','normal']);
test('whole marked local variant gives exact full target and translated emphasis; never slices Chinese by source length',()=>{
 const plan=prepareOfficeStyleMarkerPlan(source,target,new Map());assert.ok(plan);assert.equal(plan.seq.length,2);
 const [a,b]=plan.seq.map(x=>x.id);
 assert.deepEqual(restoreOfficeStyleMarkers(plan,'這是'+a+'重要的'+b+'測試。'),['這是','重要的','測試。']);
 for(const bad of ['這是'+b+'重要的'+a+'測試。','這是'+a+'重要的測試。','這是'+a+a+'重要的'+b+'測試。','這是'+a+'不同的'+b+'測試。','這是'+a+'important'+b+'測試。','這是'+a+'重要的'+b+'測試。QZXMNAB9999CDXZQ'])assert.equal(restoreOfficeStyleMarkers(plan,bad),null);
});
test('current glossary term independently maps a translated distinct style without an extra request',()=>{
 const terms=new Map([['important','重要']]),text='這是重要的測試。';
 assert.deepEqual(alignOfficeGlossaryRuns(source,text,terms),['這是','重要','的測試。']);
 assert.equal(alignOfficeGlossaryRuns(source,'這是重要重要的測試。',terms),null);
 const bilingual=new Map([['important','重要（important）']]);
 assert.deepEqual(alignOfficeGlossaryRuns(source,'這是重要（important）的測試。',bilingual),['這是','重要（important）','的測試。']);
 assert.equal(alignOfficeGlossaryRuns(source,'這是重要（important）重要（important）的測試。',bilingual),null);
 assert.equal(prepareOfficeStyleMarkerPlan(runs(['This is im','normal'],['portant','bold'],[' test.','normal']),target,terms),null);
});
test('same numeric value and protected current term reappear exactly; missing or moved token held',()=>{
 const s=runs(['This is ','normal'],['important','bold'],[' at 25 mm.','normal']),t='這是重要的，於25 mm。';
 const p=prepareOfficeStyleMarkerPlan(s,t,new Map());assert.ok(p);const [a,b,c]=p.seq.map(x=>x.id);
 assert.deepEqual(restoreOfficeStyleMarkers(p,'這是'+a+'重要的'+b+'，於'+c+'。'),['這是','重要的','，於25 mm。']);
 assert.equal(restoreOfficeStyleMarkers(p,'這是'+a+'重要的'+c+b+'，於。'),null);
 assert.equal(prepareOfficeStyleMarkerPlan(s,'這是重要的，於25 nm。',new Map()),null);
});
test('complete exact Office styling can be located across every current native run and >24 exact markers without truncating',()=>{
 const count=130,source=Array.from({length:count},(_,i)=>({text:'Check the bracket. ',style:i%2?'bold':'plain'})),part='檢查支架。',target=part.repeat(count);
 const plan=prepareOfficeStyleMarkerPlan(source,target,new Map());assert.ok(plan);assert.equal(plan.groups.length,count);assert.equal(plan.seq.length,count-1);
 const exact=source.map((_,i)=>part+(plan.seq[i]?.id??'')).join('');assert.ok(exact.length>2200);
 assert.deepEqual(restoreOfficeStyleMarkers(plan,exact),Array(count).fill(part));assert.equal(restoreOfficeStyleMarkers(plan,exact.replace(plan.seq[5].id,plan.seq[4].id)),null);
});
