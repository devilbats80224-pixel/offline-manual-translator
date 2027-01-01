import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with{type:'json'};import proofs from '../src/public-accepted-callback-archive-proof.json' with{type:'json'};import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';import {validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';import {shardName} from '../scripts/source-preview-shards.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('independent historical callback custody restores original verified frame and real complete search rows only',()=>{
 const records=proofs.filter(r=>r.schema==='reviewed-existing-complete-preview-v1'&&r.custodyKind);assert.ok(records.length>=19);assert.ok(records.some(r=>r.priorAccepted===false));const parsed=new Map();
 for(const r of records){const p=packs.find(x=>x.rawSHA===r.edition),q=readRetainedSearchablePage(p,r.page);assert.ok(q,p.id+':'+r.page);assert.equal(H(JSON.stringify(r)),q.proofSHA);assert.deepEqual(q.body.lines,p.nativeSkeleton[r.page-1].units.map(u=>u.orig));assert.equal(q.rows.length,q.body.lines.length);
  const file=shardName(r.edition);if(!parsed.has(file))parsed.set(file,JSON.parse(fs.readFileSync(new URL('../src/'+file,import.meta.url))));const f=parsed.get(file).find(x=>x.page===r.page&&x.retainedSearchableProofSHA===q.proofSHA);assert.ok(f);const v=validateCompletedVisualFrameRecord(f,p);assert.ok(v&&v.sourcePhotoOnly&&v.rows.length===q.rows.length);assert.equal(H(v.before),r.beforeSHA);assert.equal(H(v.after),r.afterSHA);
  assert.equal(validateCompletedVisualFrameRecord({...f,afterCaptureSHA:'0'.repeat(64)},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,rows:f.rows.map((row,i)=>i===0?{...row,translation:'偽造譯文'}:row)},p),null);
  assert.equal(readRetainedSearchablePage({...p,nativeSkeletonSHA:'0'.repeat(64)},r.page),null);
 }
});
