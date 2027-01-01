import test from 'node:test';import assert from 'node:assert/strict';import {readFile}from'node:fs/promises';import{createHash}from'node:crypto';import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';import {validateCompletedVisualFrameRecord}from'../src/reviewed-results-pack.mjs';import{retainedZeroRasterSourceReview}from'../src/retained-accepted-callback-batch.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),edition='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const load=async name=>JSON.parse(await readFile(new URL('../src/'+name,import.meta.url),'utf8'));
test('actual TEOS p1 exact historical retained source acquires only verified outline provenance without changing current immutable target',async()=>{
 const packs=await load('public-draft-result-pack.json'),p=packs.find(x=>x.rawSHA===edition),m=await load('public-draft-first-preview-manifest.json'),f=(await load(m.shards.find(x=>x.edition===edition).file)).find(x=>x.page===1&&x.complete===true);
 assert.equal(J(f),'251e0b7bfeab460d75ea3d2c418e2025451efd7149f42ea23965e20a138b57c0');
 const q=readRetainedSearchablePage(p,1);assert.ok(q,'added exact source-only outline provenance must not revoke the same independently proved historical frame');assert.equal(q.proofSHA,'b41da53b7ddee7c5a34af9875971d1fde971583d3c40296b7d43c456bd08cb4b');assert.equal(q.record.afterSHA,f.afterSHA);const v=validateCompletedVisualFrameRecord(f,p);assert.ok(v);assert.equal(H(v.bodyStamp),f.bodySHA);assert.equal(H(v.imageStamp),f.imageSHA);assert.equal(H(v.before),f.beforeSHA);assert.equal(H(v.after),f.afterSHA);
 const current=(await load('current-zero-raster-vector-reading.json')).entries.find(x=>x.edition===edition&&x.page===1),{recoveredOutlineSourceSHA,...historical}=current;assert.deepEqual(retainedZeroRasterSourceReview(current,historical,p,1),historical);
 assert.equal(retainedZeroRasterSourceReview({...current,recoveredOutlineSourceSHA:'0'.repeat(64)},historical,p,1),null);
 assert.equal(retainedZeroRasterSourceReview({...current,pathCount:current.pathCount+1},historical,p,1),null);
 assert.equal(retainedZeroRasterSourceReview(current,{...historical,pathSHA:'0'.repeat(64)},p,1),null);
 assert.equal(retainedZeroRasterSourceReview(current,historical,{...p,rawSHA:'0'.repeat(64)},1),null);
 assert.equal(retainedZeroRasterSourceReview(current,historical,p,2),null);
 const foreign=structuredClone(p);foreign.body[0].lines[0]+=' changed';assert.equal(retainedZeroRasterSourceReview(current,historical,foreign,1),null);
});
