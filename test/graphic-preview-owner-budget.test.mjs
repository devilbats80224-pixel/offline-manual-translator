import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Execute the actual layout budget predicate, not a copy of its desired
// behavior. A private bound preview is still checked by the unchanged
// source/target protected transaction; this test grants no paint.
test('13th exact current direct graphic Preview owner is attempted, legacy and bounded resource gates unchanged',async()=>{
 const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const match=source.match(/if\((\+\+triedImageLabels>maxOcrPlacementCandidates\|\|paintedImageLabels>=maxOcrPaintedLabels[\s\S]*?)\)\{\s*const record=\{page:s\.p,state:'image-caption-unplaced',blocker:'budget-deferred'/u);
 assert.ok(match,'actual page image owner budget branch');
 const {maxOcrPlacementCandidates,maxOcrPaintedLabels}=await import('../src/image-review.mjs');
 assert.equal(maxOcrPlacementCandidates,24);assert.equal(maxOcrPaintedLabels,12);
 const run=new Function('triedImageLabels','paintedImageLabels','maxOcrPlacementCandidates','maxOcrPaintedLabels','previewDraft','direct','previewPage','s','explicitSave','draftCurrent','return Boolean('+match[1]+');');
 const check=({tried=12,painted=12,preview=true,direct=true,page=1,save=false,current=()=>true}={})=>run(tried,painted,maxOcrPlacementCandidates,maxOcrPaintedLabels,preview,direct,page,{p:1},save,current);
 let checks=0;
 assert.equal(check({current:()=>{checks++;return true;}}),false,'13th current actual draft must reach independent transaction');assert.equal(checks,1);
 assert.equal(check({preview:false}),true,'legacy cap unchanged');assert.equal(check({direct:false}),true);assert.equal(check({page:2}),true);assert.equal(check({save:true}),true);assert.equal(check({current:()=>false}),true);
 assert.equal(check({tried:24}),true,'existing finite 24-candidate resource bound');assert.equal(check({tried:11,painted:11,preview:false}),false);
 assert.equal(check({tried:12,painted:12,current:null}),true,'missing current lease denied');
});
