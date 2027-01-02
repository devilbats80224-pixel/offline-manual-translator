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

test('exact retained Fo08 raw manifest reuses already proved 18-page drawing graph without new OCR or decoding',async()=>{
 const {publishedPhotoScopes,exactReviewedRawPhotoProof,reviewedFigurePlan,reviewedWordmarkPageMaySkipScan}=await import('../src/reviewed-figure-scope.mjs');const r=publishedPhotoScopes.find(x=>x.id==='foamtec-08'),source={id:r.id,key:r.edition},origin=(await import('../src/verified-public-query.mjs')).verifiedCanonicalPublicSourceOrigin(r.rawSHA,r.rawBytes,18);const proof=exactReviewedRawPhotoProof({source,origin});assert.deepEqual(proof,r.proof);assert.ok(Object.isFrozen(proof));for(const bad of [{...origin,sha256:'f'.repeat(64)},{...origin,bytes:origin.bytes+1},{...origin,pages:17},{...origin,id:'other'}])assert.equal(exactReviewedRawPhotoProof({source,origin:bad}),null);assert.equal(exactReviewedRawPhotoProof({source:{...source,key:'a'.repeat(64)},origin}),null);
 const plan=await reviewedFigurePlan({source,prove:()=>proof,rasterAt:()=>[r.reviewedWordmarks[0].anchor,[0,0,10,10]]});assert.equal(plan.photos.size,16);assert.equal(plan.photos.has(1),false);assert.equal(plan.photos.has(11),false);assert.equal(plan.wordmarks.size,1);assert.equal(reviewedWordmarkPageMaySkipScan(plan.wordmarks.get(1),{rasterCount:2}),false,'extra image must remain discoverable');
});

test('only exact same reviewed wordmark owner removes the second Wilshire paint box',async()=>{
 const {dedupeReviewedWordmarkPaint}=await import('../src/reviewed-figure-scope.mjs'),{vendorWordmarkCaption}=await import('../src/supply-labels.mjs');
 const anchor=[220.0800018,636.1199951,389.7340088,718.6199951],box=[220.1333333,658.2666666,388.2666666,665.4666666];
 const part={i:1,box,figure:anchor},other={i:2,box:[400,650,410,660],figure:[400,640,450,690]},section={imageAnchor:anchor,lines:[vendorWordmarkCaption.source,'Wilshire Contamination Control Division','Wilshire Contamination Control Division','unknown'],result:['previous caption','Wilshire 污染管制部','Wilshire 污染管制部','unknown'],labelBoxes:[part,other],publicImageOcrObservations:[3]};
 const out=dedupeReviewedWordmarkPaint(section,{anchor},vendorWordmarkCaption);
 assert.deepEqual(out.labelBoxes,[other]);assert.equal(out.result[0],vendorWordmarkCaption.translation);assert.deepEqual(out.lines,section.lines);assert.deepEqual(out.publicImageOcrObservations,[3]);
 assert.equal(dedupeReviewedWordmarkPaint(section,{anchor:[0,0,1,1]},vendorWordmarkCaption),section);
 assert.equal(dedupeReviewedWordmarkPaint({...section,imageAnchor:[0,0,1,1]},{anchor},vendorWordmarkCaption).labelBoxes.length,2);
});
