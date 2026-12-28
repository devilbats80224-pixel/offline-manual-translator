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
test('only exact prior-reviewed source-context target fingerprints enter the bundled candidate',async()=>{
 const bytes=await readFile(new URL('../src/reviewed-public-contextual-seed.json',import.meta.url));
 assert.equal(H(bytes),'e19445ed4996fcf0f73f06719e16ce7bba39b3ffb6c8d50592a9493b974ce0c9');assert.equal(seed.schema,'reviewed-public-contextual-seed-v1');assert.equal(seed.rows.length,131);
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,127)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'dcb99a996e85cd45ae5ba01f0bbdcf53b521fb45ff945d91926783461eeebd6e');
 const priorQueryEditions=new Set(baseline.rows.slice(0,29).map(r=>r.edition));
 const fields=['scope','edition','page','unitSha','targetSha','pageSha','reviewSha','translation'].sort();
 const seen=new Set(),prior=new Set(backfill.rows.map(r=>JSON.stringify([r.edition,r.page,r.sourceSHA]))),targets=new Map();
 for(const r of backfill.rows){const a=targets.get(r.sourceSHA)??new Set();a.add(r.targetSHA);targets.set(r.sourceSHA,a);}
 for(const r of seed.rows){assert.deepEqual(Object.keys(r).sort(),fields);assert.equal(H(r.translation),r.targetSha);assert.ok(verifiedPublicSource(r.edition));assert.equal(verifiedPublicQuerySource(r.edition),priorQueryEditions.has(r.edition)?verifiedPublicSource(r.edition):null);assert.ok([r.edition,r.unitSha,r.targetSha,r.pageSha,r.reviewSha].every(x=>/^[a-f0-9]{64}$/.test(x)));assert.ok(['fab:document-','litho:document-'].some(prefix=>r.scope===prefix+r.edition));const k=JSON.stringify([r.edition,r.page,r.unitSha]);assert.equal(seen.has(k)||prior.has(k),false);seen.add(k);const a=targets.get(r.unitSha)??new Set();a.add(r.targetSha);targets.set(r.unitSha,a);assert.equal(a.size,1);}
 assert.equal(new Set(seed.rows.map(r=>r.edition)).size,34);
 assert.equal(new Set(seed.rows.map(r=>r.edition+':'+r.page)).size,103);
});

test('nine newly current-source-reproved prior v2 entries append without displacing the original107',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,107)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'6dc797da80b43104c37ee426999e345dbe14745fb7d35c68a977aa3cbf646a56');
 const added=seed.rows.slice(107,116);
 assert.equal(added.length,9);
 assert.deepEqual(added.map(r=>[r.edition.slice(0,12),r.page]),[['1e08aa896827',4],['1e08aa896827',14],['1e08aa896827',17],['6b257c08507a',3],['6b257c08507a',5],['6b257c08507a',6],['6b257c08507a',7],['6b257c08507a',8],['8fa2fec27191',7]]);
 assert.ok(added.every(r=>/^[a-f0-9]{64}$/.test(r.reviewSha)&&H(r.translation)===r.targetSha));
});

test('eleven corrected or unchanged prior targets append only after actual current source and terminology reproof',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,116)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'da17d00a3cb66955aea17099ebbda805c54addafa38ea57114b15559e1bb580b');
 const added=seed.rows.slice(116,127);assert.equal(added.length,11);
 assert.equal(H(JSON.stringify({schema:seed.schema,rows:added})+'\n'),'adb025f6488542a0f548872bfa2513246d294fd70b012a3a6118dfccc1f23c02');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&/^[a-f0-9]{64}$/.test(r.reviewSha)));
});


test('two historically untranslated exact source rows add independently reviewed full Chinese context without expanding query permission',()=>{
 const expected=[["c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3",2,"af3913c4d56ab6358107cf20548572d9b1eb56ebe4fd5e68145b25111e51ca88","75e2312a66a04690f7e6da77c70772e7cc048d186eaaead41f54c6cc8bf468bd","90972f6310cd8a9f97ae6abdcf4a2fc0f458366540a47610f8b5fb38b6e5169a","d6b3d128d211d01ddea15351f80c616dd4cf6e20fa9e8d63c4fe3eca12533fcd"],["59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a",7,"002c936b214c2e6215bbf461b6ef908b47bf007353206957dfc67fde572469a8","af796057c1a479902ceb56b17ff5f6f99201d6b3f5a6e56cb047dce90f3cee2b","8738f7aedd8be20a9f808c8de58a35bcd34c4a4c24c3f915b02a5e7b076d041d","3763d5ab751f06638066f3ea267635f8ff29b691c946de29806c11e1d070214e"]];
 const added=seed.rows.slice(127,129);assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));assert.match(added[0].translation,/WxP 腔室/u);assert.doesNotMatch(added[0].translation,/Chamber/iu);
 assert.match(added[1].translation,/Diamond ScrubPAD/u);assert.doesNotMatch(added[1].translation,/手持/u);
 assert.equal(verifiedPublicQuerySource(added[0].edition),verifiedPublicQuerySource(seed.rows[0].edition));assert.equal(verifiedPublicQuerySource(added[1].edition),null);
});


test('two formerly lexical-held exact prior targets append after actual corrected current policy',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,129)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'889a5fe1b574c82a953d9930bf38e91ba4b627532e5467fc6f8187db59c58a37');
 const added=seed.rows.slice(129,131);
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3",6,"b9ad4a1d5d27054d00cc7f2af450f183d942caf3c1d9725530bdf12d87be88b6","9a6078d3d2b845af6d97f919f2dd9a0ec85e6dfeb977cd19e17d7d96c167ba8b","1d13057b1303e959d21d05055c381bcb6487eb7f2616b9102fd5e9dfd33ffa6e","b8a62e551cf609fc8545e6236f47ad4c797be52bade3677f94ff1376034af774"],["b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3",5,"e3c24ccf15d8d34b15a16dd39c643b85a539b937a898a9eb6f26be3cefb60742","48dc3e0ea30a255244d4d6c25af625efc2eccd78ba1745d949c1f90668583870","cbd3f79049e7b666ac3bad3e5aa933272eb392fa5222c9b50cd52603b1a8171f","ae50b18ab4431d7021bbf7e06d57008438092a0eea30c0cba5403bf64a5ee197"]]);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));
});
