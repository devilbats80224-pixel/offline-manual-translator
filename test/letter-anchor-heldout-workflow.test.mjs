import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {loadLetterAnchorSources} from './letter-anchor-ab-source.mjs';
import old from './letter-anchor-ab-pins.json' with {type:'json'};
import held from './letter-anchor-heldout-pins.json' with {type:'json'};
const workflow=readFileSync(new URL('../.github/workflows/letter-anchor-heldout-e7de.yml',import.meta.url),'utf8'),prior=readFileSync(new URL('../.github/workflows/letter-anchor-ab-d223.yml',import.meta.url),'utf8');
const exact=[
 'branches: [test/letter-anchor-heldout-e7de]','refs/heads/test/letter-anchor-heldout-e7de',
 'test "$(git rev-parse HEAD^)" = e7de9fdb0a5c1d7891f9d3577bc4163127ca2f81',
 '.github/workflows/letter-anchor-heldout-e7de.yml test/letter-anchor-ab-hosted.mjs test/letter-anchor-ab-source.mjs test/letter-anchor-heldout-pins.json test/letter-anchor-heldout-workflow.test.mjs',
 'run: node test/letter-anchor-ab-hosted.mjs fixed-public-fixtures heldout',
 '/manifest.json\n            /fixtures/asml-cornell-job-programming.pdf\n            /fixtures/asml-cornell-stepper-training.pdf\n            /fixtures/foamtec-14.pdf',
 'ref: 6716439664290cd205ae47d219b0c349fd14972f','ref: 3ff534631ccfef82e0e0dff36a51c94fcd037530',
 "artifact-ids: '17853384902'","run-id: '51801377091'",'digest-mismatch: error','node scripts/verify-dist.mjs',
 '5b2a7263aabbdb53b7a1ae107f1ec5cebb6d005a1f626b94260249adeb5dc8ce',
 '3afbabe79001fe3b65c2f79117f682a490c2a12c80758c35eba11b75518b4280',
 'sha256:e4ff9f78c1e9c312c4c92d29b1e0247607b9c268a689f3d29e971120f9ee4eee',
 '160145159475','timeout-minutes: 12'
];
function valid(s){return exact.every(x=>s.includes(x))&&(s.match(/uses: actions\/download-artifact@/gu)||[]).length===1&&!/npm run build|fetch-model|upload-artifact|workflow_dispatch|pull_request|continue-on-error:|branches:\s*\[main|\/fixtures\/foamtec-(?:10|12)\.pdf/u.test(s);}
test('one separate branch and same immutable actual artifact, exact three cached source originals only',()=>{
 assert.equal(valid(workflow),true);assert.ok(prior.includes('branches: [test/letter-anchor-ab-d223]'));assert.ok(!prior.includes('test/letter-anchor-heldout-e7de'));
 for(const key of ['gh api','actions/download-artifact@70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3','digest-mismatch: error'])assert.ok(workflow.includes(key));
 for(const m of [workflow.replace('test/letter-anchor-heldout-e7de','main'),workflow.replace("artifact-ids: '17853384902'","artifact-ids: '17853384903'"),workflow.replace('fixed-public-fixtures heldout','fixed-public-fixtures'),workflow+'\n      - run: npm run build',workflow.replace('digest-mismatch: error','digest-mismatch: warn')])assert.equal(valid(m),false);
});
test('nine exact disjoint held-out source identities; prior and duplicate records rejected before original open',async()=>{
 assert.equal(held.rows.length,9);assert.equal(new Set(held.rows.map(r=>r.sourceSHA)).size,9);assert.deepEqual(held.previousSourceSHAs,old.rows.map(r=>r.sourceSHA));assert.ok(held.rows.every(r=>!held.previousSourceSHAs.includes(r.sourceSHA)));
 for(const bad of [{...held,rows:held.rows.slice(1)},{...held,rows:[old.rows[0],...held.rows.slice(1)]},{...held,rows:[held.rows[1],...held.rows.slice(1)]},{...held,previousSourceSHAs:[]},{...held,manifestSHA:'0'.repeat(64)}])await assert.rejects(loadLetterAnchorSources('/not-opened',bad),{name:'AssertionError'});
});
