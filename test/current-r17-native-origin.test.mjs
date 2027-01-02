import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import p from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import pos from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import pin from '../src/current-fo13-p2-top-source-authority.json' with {type:'json'};
import fixture from './fixtures/current-r17-native-origin-action-proof.json' with {type:'json'};
import workers from './fixtures/current-four-native-worker-cases.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
import {restoreCurrentFo13TopSourceAuthority} from '../scripts/restore-current-fo13-top-source-authority.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),bits=Buffer.from(pos.eligibleBits,'base64');
test('only existing original Fo13 native Top arrow source role restores current approved 頂部, previous 94 worker cases remain byte-identical',()=>{
 assert.equal(workers.length,95);assert.equal(H(JSON.stringify(workers.slice(0,94))),fixture.priorWorkerCaseSHA);
 assert.equal(fixture.nativeIndexSHA,release.assets['mozilla-native-index'].sha256);assert.equal(fixture.nativeActionSubset.effectiveCanonicalAuthority.positiveIndexSHA,release.positiveIndexSHA);
 const c=fixture.cases[0],pair=p.pairs[420],row=workers[94],scope={edition:pin.edition,page:pin.page,kind:pin.role,source:'Top'};
 assert.equal(row.ordinal,420);assert.equal(H(row.source),pin.sourceSHA);assert.deepEqual(row.scope,c.scope);assert.equal(pair.sourceSHA,pin.sourceSHA);assert.equal(H(pair.translation),pin.targetSHA);assert.equal(pair.translation,'頂部');
 assert.ok(bits[420>>3]&(1<<(420%8)));assert.deepEqual(pair.origins,[{edition:pin.edition,page:2,kind:'body',evidenceSHA:pin.evidenceSHA}]);
 assert.equal(readAcceptedPageAssociation(scope)?.translation,'頂部');assert.equal(readPositiveApprovedSense('Top',scope)?.scope,'exact-source-origin');assert.equal(readPositiveApprovedSense('Top',scope)?.translation,'頂部');
 assert.equal(readPositiveApprovedSense('Top')?.status,'approved-scope-required');assert.equal(readAcceptedPageAssociation({...scope,kind:'image'}),null);assert.equal(readAcceptedPageAssociation({...scope,page:3}),null);
 assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope}),pair.translation);assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope,targetSHA:H('上衣')}),null);
 assert.deepEqual(restoreCurrentFo13TopSourceAuthority(p,pos),pos);
 const corrupt=structuredClone(p);corrupt.pairs[420].origins[0].page=3;assert.throws(()=>restoreCurrentFo13TopSourceAuthority(corrupt,pos),/source role missing/u);
 const wrongGlobal={...pos,canonicalRefs:{...pos.canonicalRefs,[H('top')]:420}};assert.throws(()=>restoreCurrentFo13TopSourceAuthority(p,wrongGlobal),/source role missing/u);
});
test('actual native token action only exact original RPS body scope; foreign, right image TOP, unrelated source, missing evidence and ambiguous bare role do not receive candidate',async()=>{
 const c=fixture.cases[0],a=createTrainedMozillaProductSelection(fixture.nativeActionSubset);
 const hit=await a.decide(c.source,c.native,c.scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,pin.targetSHA);assert.deepEqual(hit.targetTokenIds,[274,14964]);assert.equal(hit.mayUseUnconstrainedGenerator,false);
 for(const bad of [null,{...c.scope,page:3},{...c.scope,edition:'0'.repeat(64)},{...c.scope,role:'image'},{...c.scope,evidenceSHA:'0'.repeat(64)}]){const r=await a.decide(c.source,c.native,bad);assert.equal(r.status,'unresolved');assert.equal(r.generatorCalls,0);}
 assert.notEqual((await a.decide('TOP',c.native,c.scope)).status,'exact-approved-source');assert.notEqual((await a.decide('Top!',c.native,c.scope)).status,'exact-approved-source');
});
