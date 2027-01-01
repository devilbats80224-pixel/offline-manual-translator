import test from'node:test';import assert from'node:assert/strict';import{createHash}from'node:crypto';
import aliases from '../src/reviewed-current-closed-label-aliases.json'with{type:'json'};import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';import{bundledReviewedPairSourcePins}from'../src/reviewed-pair-bundled.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('current exact contextual aliases are bound to archive-confirmed target and reviewed source identity',()=>{
 const fresh=aliases.aliases.slice(63,125),records=bundledReviewedPairSourcePins();assert.equal(fresh.length,62);
 for(const a of fresh){const r=records.find(r=>r.edition===a.edition&&r.page===a.page&&r.ordinal===a.ordinal&&r.contextSHA===a.priorContextSHA);assert(r);assert.equal(a.state,r.state);assert.equal(a.role,r.role);assert.equal(a.sourceSHA,r.sourceSHA);assert.equal(a.targetSHA,r.targetSHA);assert.notEqual(a.contextSHA,a.priorContextSHA);assert.match(a.ownerGeometrySHA,/^[a-f0-9]{64}$/u);
  const pack=packs.find(p=>p.rawSHA===a.edition),proof=readRetainedSearchablePage(pack,a.page);assert(proof);assert.equal(H(proof.body.lines[a.ordinal-1]),a.sourceSHA);assert.equal(H(proof.body.result[a.ordinal-1]),a.targetSHA);
 }
 assert(fresh.some(a=>a.edition.startsWith('3b4c5d04')&&a.page===4&&a.ordinal===5&&a.role==='native-caption'));
});

test('five current context successors preserve separately accepted corrected target; three uninstalled pages are reading-only',async()=>{
 const {default:successors}=await import('../src/reviewed-current-context-successors.json',{with:{type:'json'}});const rows=aliases.aliases.slice(125),records=bundledReviewedPairSourcePins();assert.equal(rows.length,8);assert.equal(successors.length,6);
 for(const a of rows){const r=records.find(r=>r.edition===a.edition&&r.page===a.page&&r.ordinal===a.ordinal&&r.contextSHA===a.priorContextSHA),pack=packs.find(p=>p.rawSHA===a.edition),successor=successors.find(x=>x.recordSHA===H(JSON.stringify(r))),proof=readRetainedSearchablePage(pack,a.page),body=proof?.body??pack.body[a.page-1];assert.equal(H(body.lines[a.ordinal-1]),a.sourceSHA);assert.equal(H(body.result[a.ordinal-1]),successor?.targetSHA??a.targetSHA);if(successor){assert.equal(proof.proofSHA,successor.archiveProofSHA);assert.equal(H(successor.target),successor.targetSHA);assert.notEqual(successor.targetSHA,a.targetSHA);}}
});

test('unchanged source context lexical drift preserves confirmed current chamber terminology',async()=>{const {default:successors}=await import('../src/reviewed-current-context-successors.json',{with:{type:'json'}}),r=bundledReviewedPairSourcePins().find(r=>r.edition.startsWith('dc6fb998')&&r.page===5&&r.ordinal===8),a=successors.find(x=>x.recordSHA===H(JSON.stringify(r))),pack=packs.find(p=>p.rawSHA===r.edition),q=readRetainedSearchablePage(pack,5);assert.equal(a.contextSHA,r.contextSHA);assert.equal(a.archiveProofSHA,q.proofSHA);assert.equal(H(q.body.result[7]),a.targetSHA);assert.match(a.target,/金屬蝕刻腔室/u);assert.notEqual(a.readingSHA,a.targetSHA);});
