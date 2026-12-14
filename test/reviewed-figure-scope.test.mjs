import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewedFigureScope} from '../src/reviewed-figure-scope.mjs';
const h=c=>c.repeat(64);
test('only the exact structurally checked edition can skip timestamp-only photographs',async()=>{
 const record={id:'own-doc',edition:h('a'),proof:[h('b'),h('c'),h('d')],reviewedPhotoOnly:[[2,3]]};
 const opts={source:{id:'own-doc',key:h('a')},records:[record],prove:async()=>record.proof};
 assert.deepEqual([...(await reviewedFigureScope(opts))],[[2,3]]);
 let checked=false;
 assert.equal((await reviewedFigureScope({...opts,source:{...opts.source,key:h('b')},prove:async()=>{checked=true;return []}})).size,0);
 assert.equal(checked,false);
 assert.equal((await reviewedFigureScope({...opts,prove:async()=>[h('b'),h('c'),h('f')]})).size,0);
 assert.equal((await reviewedFigureScope({...opts,records:[{...record,reviewedPhotoOnly:[[2,3],[2,3]]}]})).size,0);
});

test('incidental-only pages do not suppress cover or tool-mark scanning',async()=>{
 const {publishedPhotoScopes}=await import('../src/reviewed-figure-scope.mjs');
 const [record]=publishedPhotoScopes;
 const src={id:record.id,key:record.edition};
 const run=proof=>reviewedFigureScope({source:src,prove:async()=>proof});
 const exact=await run(record.proof);
 assert.equal(exact.size,16);
 for(const p of [8,14,15])assert.equal(exact.get(p),5);
 for(const p of [1,11])assert.equal(exact.has(p),false);
 const edited=[...record.proof];edited[7]=h('a');
 assert.equal((await run(edited)).size,0);
});

test('reviewed cover geometry does not bypass OCR after a change or ambiguity',async()=>{
 const {reviewedFigurePlan,publishedPhotoScopes}=await import('../src/reviewed-figure-scope.mjs');
 const [r]=publishedPhotoScopes,source={id:r.id,key:r.edition};
 const asset=r.reviewedWordmarks[0];
 const get=(proof,assetBoxes)=>reviewedFigurePlan({source,prove:async()=>proof,rasterAt:()=>assetBoxes});
 const plan=await get(r.proof,[asset.anchor,[20,10,50,70]]);
 assert.deepEqual(plan.wordmarks.get(1),{anchor:asset.anchor,imageCount:2});
 assert.equal(plan.wordmarks.has(11),false);
 assert.equal((await get(r.proof,[asset.anchor,asset.anchor])).wordmarks.size,0);
 assert.equal((await get(r.proof,[[0,0,60,80]])).wordmarks.size,0);
 assert.equal((await get([h('a'),...r.proof.slice(1)],[asset.anchor])).wordmarks.size,0);
});
