import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
import seed from '../src/reviewed-public-contextual-seed.json' with {type:'json'};
import backfill from '../src/verified-contextual-backfill.json' with {type:'json'};
import {compileCurrentActiveContextualSources} from '../scripts/compile-current-active-contextual-sources.mjs';
import {hasCurrentApprovedAssociationBinding} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('active contextual seed and automatic bundle contain only current exact positive authority; old historical proofs remain separate',()=>{
 const historicalSeed=JSON.parse(execFileSync('git',['cat-file','blob','d7941058d4e4af00ecba85b471c60af6a50065c8'])),historicalBackfill=JSON.parse(execFileSync('git',['cat-file','blob','54e4aa1111dae62038bc94b4136d5dc12a6b8774']));
 assert.equal(historicalSeed.rows.length,362);assert.equal(historicalBackfill.rows.length,421);
 const current=compileCurrentActiveContextualSources(historicalSeed,historicalBackfill);
 assert.deepEqual(seed,current.seed);assert.deepEqual(backfill,current.backfill);assert.equal(new Set(seed.rows.map(r=>[r.edition,r.page,r.unitSha].join(':'))).size,seed.rows.length);assert.equal(current.backfill.rows.length,287);assert.equal(current.retired.rows.length,134);
 for(const r of seed.rows)assert.ok(hasCurrentApprovedAssociationBinding({edition:r.edition,page:r.page,kind:'body',sourceSHA:r.unitSha,targetSHA:r.targetSha}));
 for(const r of backfill.rows)assert.equal(H(r.translation),r.targetSHA);
});
