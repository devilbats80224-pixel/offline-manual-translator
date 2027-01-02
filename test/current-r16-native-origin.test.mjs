import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import p from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import pos from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import fixture from './fixtures/current-r16-native-origin-action-proof.json' with {type:'json'};
import workers from './fixtures/current-four-native-worker-cases.json' with {type:'json'};
import a1 from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import a2 from '../src/current-photo-source-reading-a1-second.json' with {type:'json'};
import a3 from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),bits=Buffer.from(pos.eligibleBits,'base64');
test('R16 exact one new approved complete owner and six re-proved original graphic scopes retain all 87 actual worker cases',()=>{
 assert.equal(workers.length>=94,true);assert.equal(H(JSON.stringify(workers.slice(0,87))),fixture.priorWorkerCaseSHA);
 assert.equal(fixture.nativeIndexSHA,'bb424c70e583aac915f2496e3d873c496dbf91ef2d6fefdfcf4192b64879671f');assert.equal(fixture.nativeActionSubset.effectiveCanonicalAuthority.associationFileSHA,pos.associationFileSHA);assert.equal(fixture.nativeActionSubset.effectiveCanonicalAuthority.positiveIndexSHA,'ed299920c259566e51c91b96c47d71bd888059bb572938d029340605b0b27dfe');
 assert.deepEqual(fixture.cases.map(x=>x.pairOrdinal),[3892,3747,2700,2753,2771,2800,3300]);
 for(const [k,c] of fixture.cases.entries()){
  const row=workers[87+k],pair=p.pairs[c.pairOrdinal],scope={edition:c.scope.edition,page:c.scope.page,kind:c.scope.role,source:row.source};assert.equal(H(row.source),c.sourceSHA);assert.deepEqual(row.scope,c.scope);assert.equal(pair.sourceSHA,c.sourceSHA);assert.equal(H(pair.translation),c.targetSHA);assert.equal(row.targetSHA,c.targetSHA);assert.ok(bits[c.pairOrdinal>>3]&(1<<(c.pairOrdinal%8)));
  assert.deepEqual(pair.origins,[{edition:scope.edition,page:scope.page,kind:scope.kind,evidenceSHA:c.scope.evidenceSHA}]);
  assert.equal(readAcceptedPageAssociation(scope)?.translation,pair.translation);const positive=readPositiveApprovedSense(row.source,scope);assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.translation,pair.translation);
  assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope}),pair.translation);assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope,evidenceSHA:'0'.repeat(64)}),null);
  if(scope.kind==='image'){const actual=[...a1.entries,...a2.entries,...a3.entries].filter(x=>x.edition===scope.edition&&x.page===scope.page).flatMap(x=>x.sourceReviewEvidence?.sourceGraphicRows??[]).filter(x=>x.source===row.source&&x.target===pair.translation);assert.ok(actual.length>0);}
  assert.equal(readPositiveApprovedSense(row.source)?.status,'approved-scope-required');
 }
});
test('exact current native actions use original context: same spelling Selection and Start retain distinct scoped targets, never global choices',async()=>{
 const a=createTrainedMozillaProductSelection(fixture.nativeActionSubset);let negatives=0;
 for(const [k,c] of fixture.cases.entries()){
  const source=workers[87+k].source,{scope,native}=c,hit=await a.decide(source,native,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,c.targetSHA);assert.deepEqual(hit.targetTokenIds,c.expectedNativeTargetIds);assert.equal(hit.mayUseUnconstrainedGenerator,false);
  for(const bad of [null,{...scope,page:9999},{...scope,edition:'0'.repeat(64)},{...scope,role:scope.role==='body'?'image':'body'},{...scope,evidenceSHA:'0'.repeat(64)}]){let r=await a.decide(source,native,bad);assert.equal(r.status,'unresolved');assert.equal(r.generatorCalls,0);negatives++;}
  assert.notEqual((await a.decide(source+'!',native,scope)).status,'exact-approved-source');negatives++;
 }
 assert.equal(negatives,42);
 const selections=fixture.cases.filter(c=>[2753,2800].includes(c.pairOrdinal));assert.equal(selections.length,2);assert.notEqual(selections[0].targetSHA,selections[1].targetSHA);
 for(const c of selections)assert.equal((await a.decide('Selection',c.native,c.scope)).targetSHA,c.targetSHA);
 const start=fixture.cases.find(c=>c.pairOrdinal===3300),prior=p.pairs[3606],o=prior.origins[0],scope={kind:'verified-source-origin',profile:'fab',edition:o.edition,page:o.page,role:o.kind,evidenceSHA:o.evidenceSHA};
 assert.equal(prior.translation,'啟動');assert.equal(p.pairs[3300].translation,'起點');assert.notEqual(start.targetSHA,prior.targetSHA);assert.equal((await a.decide('Start',start.native,scope)).targetSHA,prior.targetSHA);
});
