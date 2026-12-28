import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import seed from '../src/reviewed-public-contextual-seed.json' with {type:'json'};
import backfill from '../src/verified-contextual-backfill.json' with {type:'json'};
import {verifiedPublicSource,verifiedPublicQuerySource,prepareVerifiedPublicExcerpt} from '../src/verified-public-query.mjs';
import {readReviewedPublicContextualSeedPage} from '../src/reviewed-public-contextual-seed.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const heldEdition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc';
test('exact canonical 51 editions and 384 pages admit internal source identity, never broaden original external query scope',async()=>{
 const bytes=await readFile(new URL('../src/public-manual-source-manifest.json',import.meta.url));
 assert.equal(H(bytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(manifest.manifestSHA,'c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168');
 assert.equal(manifest.rows.length,51);assert.equal(manifest.rows.reduce((n,r)=>n+r.pages,0),384);
 assert.equal(new Set(manifest.rows.map(r=>r.sha256)).size,51);
 for(const r of manifest.rows)assert.equal(verifiedPublicSource(r.sha256),r.sourceUrl);
 assert.equal(manifest.rows.filter(r=>verifiedPublicQuerySource(r.sha256)===r.sourceUrl).length,21);
 assert.equal(verifiedPublicSource(heldEdition),manifest.rows.find(r=>r.sha256===heldEdition).sourceUrl);
 assert.equal(verifiedPublicQuerySource(heldEdition),null);
 const sameNameWrongVersion=heldEdition.slice(0,-1)+(heldEdition.endsWith('0')?'1':'0');assert.equal(verifiedPublicSource(sameNameWrongVersion),null);
 const text='Inspect the roller alignment before operation.';
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:heldEdition,sections:[{units:[{text}]}],page:1,text}),null);
 const {researchVerifiedPublicExcerpt}=await import('../src/public-excerpt-research.mjs');
 assert.equal(await researchVerifiedPublicExcerpt({documentDigest:heldEdition,sections:[{units:[{text}]}],page:1,text},()=>assert.fail('new internal source must not send excerpt')),null);
 // Identity alone cannot create an owner/context or target relation.
 assert.equal((await readReviewedPublicContextualSeedPage({doc:{fileDigest:heldEdition,renderComparison(){}},section:{p:1,units:[{text,orig:text,tr:null}]},profile:'fab',scope:'fab:document-'+heldEdition})).size,0);
});
test('only 107 current-ready reviewed target fingerprints enter the bundled candidate',async()=>{
 const bytes=await readFile(new URL('../src/reviewed-public-contextual-seed.json',import.meta.url));
 assert.equal(H(bytes),'6dc797da80b43104c37ee426999e345dbe14745fb7d35c68a977aa3cbf646a56');assert.equal(seed.schema,'reviewed-public-contextual-seed-v1');assert.equal(seed.rows.length,107);
 const fields=['scope','edition','page','unitSha','targetSha','pageSha','reviewSha','translation'].sort();
 const seen=new Set(),prior=new Set(backfill.rows.map(r=>JSON.stringify([r.edition,r.page,r.sourceSHA]))),targets=new Map();
 for(const r of backfill.rows){const a=targets.get(r.sourceSHA)??new Set();a.add(r.targetSHA);targets.set(r.sourceSHA,a);}
 for(const r of seed.rows){assert.deepEqual(Object.keys(r).sort(),fields);assert.equal(H(r.translation),r.targetSha);assert.ok(verifiedPublicSource(r.edition));assert.equal(verifiedPublicQuerySource(r.edition),seed.rows.indexOf(r)<29?verifiedPublicSource(r.edition):null);assert.ok([r.edition,r.unitSha,r.targetSha,r.pageSha,r.reviewSha].every(x=>/^[a-f0-9]{64}$/.test(x)));assert.ok(['fab:document-','litho:document-'].some(prefix=>r.scope===prefix+r.edition));const k=JSON.stringify([r.edition,r.page,r.unitSha]);assert.equal(seen.has(k)||prior.has(k),false);seen.add(k);const a=targets.get(r.unitSha)??new Set();a.add(r.targetSha);targets.set(r.unitSha,a);assert.equal(a.size,1);}
 assert.equal(new Set(seed.rows.map(r=>r.edition)).size,33);
 assert.equal(new Set(seed.rows.map(r=>r.edition+':'+r.page)).size,84);
});
