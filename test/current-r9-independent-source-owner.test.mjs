import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {verifyCurrentR9SourceOwners} from '../scripts/verify-current-r9-source-owner.mjs';
const read=f=>JSON.parse(readFileSync(new URL('../src/'+f,import.meta.url)));
const p=read('current-r9-independent-source-owner-approval.json'), pack=read('reviewed-accepted-page-associations.json'), raw=read('public-draft-result-pack.json'), docs=raw.documents??raw, idx=read('positive-approved-semantic-reference-index.json');
const active=i=>!!(Buffer.from(idx.eligibleBits,'base64')[i>>3]&(1<<(i%8)));
test('R9 exact independently bound 26 source owners, one heading meaning, semantic-only p8 not physical authority',()=>{
 const rows=verifyCurrentR9SourceOwners(p,pack,docs);assert.equal(rows.length,26);assert.equal(rows.filter(x=>x.r.semanticOnly).length,1);
 assert.equal(rows.find(x=>x.r.semanticOnly).r.page,8);assert.equal(rows.find(x=>x.r.semanticOnly).r.actualCurrentTargetIndependentlyQualified,false);
 assert.equal(active(117),false);assert.equal(active(99),true);assert.equal(pack.pairs[99].origins.length,7);
 for(const {r,source} of rows){assert.equal(active(r.pairOrdinal),true);assert.ok(idx.scopeRequired.includes(createHash('sha256').update(source.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim()).digest('hex')));}
});
test('R9 rejects foreign original owner or evidence, wrong target and invented p8 physical qualification',()=>{
 for(const change of [q=>q.rows[0].nativeSourceRosterSHA='0'.repeat(64),q=>q.rows[0].edition='0'.repeat(64),q=>q.rows[0].targetSHA='0'.repeat(64),q=>q.rows[0].evidenceSHA='0'.repeat(64),q=>q.rows[0].page=18,q=>q.rows.find(x=>x.semanticOnly).actualCurrentTargetIndependentlyQualified=true,q=>q.saveAuthority=true]){
 const q=structuredClone(p);change(q);assert.equal(verifyCurrentR9SourceOwners(q,pack,docs),null);
 }
});
