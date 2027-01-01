import test from'node:test';import assert from'node:assert/strict';import{createHash}from'node:crypto';
import aliases from '../src/reviewed-current-closed-label-aliases.json'with{type:'json'};import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';import{bundledReviewedPairSourcePins}from'../src/reviewed-pair-bundled.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('current exact contextual aliases are bound to archive-confirmed target and reviewed source identity',()=>{
 const fresh=aliases.aliases.slice(63),records=bundledReviewedPairSourcePins();assert.equal(fresh.length,62);
 for(const a of fresh){const r=records.find(r=>r.edition===a.edition&&r.page===a.page&&r.ordinal===a.ordinal&&r.contextSHA===a.priorContextSHA);assert(r);assert.equal(a.state,r.state);assert.equal(a.role,r.role);assert.equal(a.sourceSHA,r.sourceSHA);assert.equal(a.targetSHA,r.targetSHA);assert.notEqual(a.contextSHA,a.priorContextSHA);assert.match(a.ownerGeometrySHA,/^[a-f0-9]{64}$/u);
  const pack=packs.find(p=>p.rawSHA===a.edition),proof=readRetainedSearchablePage(pack,a.page);assert(proof);assert.equal(H(proof.body.lines[a.ordinal-1]),a.sourceSHA);assert.equal(H(proof.body.result[a.ordinal-1]),a.targetSHA);
 }
 assert(fresh.some(a=>a.edition.startsWith('3b4c5d04')&&a.page===4&&a.ordinal===5&&a.role==='native-caption'));
});
