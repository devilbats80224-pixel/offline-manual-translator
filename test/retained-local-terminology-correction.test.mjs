import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import corrections from '../src/retained-local-terminology-corrections.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage,readRetainedSearchableFrameProof} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('12 exact existing archive pages reuse actual locally corrected Grit/IPA target instead of old image, with immutable old source and no product/native authority',async()=>{
 let rows=0;for(const c of corrections){const p=packs.find(x=>x.rawSHA===c.edition),saved=JSON.stringify(p.body),q=readRetainedSearchablePage(p,c.page);assert.ok(q,p.id+':'+c.page);assert.equal(q.record.priorArchiveProofSHA,c.priorArchiveProofSHA);assert.equal(q.record.afterSHA,c.afterSHA);assert.equal(q.record.localTerminologyCorrection.productMountedAfterCorrection,false);assert.equal(q.record.localTerminologyCorrection.exteriorChanged,0);assert.equal(q.record.localTerminologyCorrection.foreignChanged,0);
 const f=frames.find(x=>x.edition===c.edition&&x.page===c.page&&x.complete);assert.ok(validateCompletedVisualFrameRecord(f,p));assert.ok(readRetainedSearchableFrameProof(f,p));assert.equal(f.beforeSHA,c.priorBeforeSHA);assert.notEqual(f.afterSHA,c.priorAfterSHA);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let current=true;const v=await readBundledCompletedVisualFrame(prior,c.page,{current:()=>current});assert.ok(v?.current());assert.equal(H(v.after),c.afterSHA);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);
 for(const r of c.rows){const a=v.bodyRows.find(x=>x.rowId===r.ordinal);assert.equal(a.source,r.source);assert.equal(a.translation,r.target);assert.deepEqual(a.boxes,r.boxes);assert.notEqual(a.translation,r.oldTarget);rows++;}
 const stale=structuredClone(p);stale.body[c.page-1].lines[c.rows[0].ordinal]+=' changed';assert.equal(readRetainedSearchablePage(stale,c.page),null);assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:c.priorAfterSHA},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,retainedSearchableProofSHA:c.priorArchiveProofSHA},p),null);
 current=false;assert.equal(v.current(),false);assert.equal(JSON.stringify(p.body),saved);
 }
 assert.equal(corrections.length,12);assert.equal(rows,16);
});
