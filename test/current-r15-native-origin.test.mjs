import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import manifest from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import fixture from './fixtures/current-r15-native-origin-action-proof.json' with {type:'json'};
import workerCases from './fixtures/current-four-native-worker-cases.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
test('R15 adds only independently reviewed current canonical origin scopes and preserves all 52 prior actual worker cases',()=>{
 assert.equal(H(JSON.stringify(workerCases.slice(0,52))),fixture.priorWorkerCaseSHA);
 assert.ok(workerCases.length>=87);
 assert.equal(fixture.nativeIndexSHA,'684a7cb487617bda6269fa2d4c4c882506c3751cf27bf8e919f26a6d0e991ebf');
 assert.equal(fixture.nativeActionSubset.effectiveCanonicalAuthority.associationFileSHA,'f76e7d1b6e6429380b3b2b24211f86b6a58d3932ffc48dbef6f8ee74a4215aa4');
 assert.equal(fixture.nativeActionSubset.effectiveCanonicalAuthority.positiveIndexSHA,'5e4cecac1c0f168d2350d1227f16ebc6bdc0c78b94edd88d64183f7dc8994fda');
 assert.equal(fixture.cases.length,35);assert.equal(new Set(fixture.cases.map(x=>x.pairOrdinal)).size,34);
 assert.deepEqual(fixture.cases.slice(0,32).map(x=>x.pairOrdinal),Array.from({length:32},(_,i)=>3860+i));
 for(const [k,c] of fixture.cases.entries()){
  const p=pack.pairs[c.pairOrdinal],w=workerCases[52+k],scope={edition:c.scope.edition,page:c.scope.page,kind:c.scope.role,source:w.source};
  assert.equal(p.sourceSHA,c.sourceSHA);assert.equal(H(w.source),c.sourceSHA);assert.equal(w.ordinal,c.pairOrdinal);assert.deepEqual(w.scope,c.scope);
  assert.equal(H(p.translation),c.targetSHA);assert.equal(w.targetSHA,c.targetSHA);
  assert.ok(p.origins.some(o=>o.edition===c.scope.edition&&o.page===c.scope.page&&o.kind===c.scope.role&&o.evidenceSHA===c.scope.evidenceSHA));
  const hit=readAcceptedPageAssociation(scope);assert.equal(hit.translation,p.translation);assert.equal(hit.evidenceSHA,c.scope.evidenceSHA);
  assert.equal(hit.paintAuthority,false);assert.equal(hit.saveAuthority,false);assert.equal(hit.automaticStore,false);
  assert.equal(readPositiveApprovedSense(w.source,scope)?.translation,p.translation);
  assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope}),p.translation);
  assert.equal(readTrainedNativeCanonicalOrigin({...c,...c.scope,evidenceSHA:'0'.repeat(64)}),null);
  if(c.sourceScopeRequired){assert.equal(pack.pairs.filter(x=>x.sourceSHA===c.sourceSHA).length,1);assert.equal(readPositiveApprovedSense(w.source).status,'approved-scope-required');}
 }
});
test('actual staged tokenizer actions reject altered source and foreign scope before generation',async()=>{
 const a=createTrainedMozillaProductSelection(fixture.nativeActionSubset);let negatives=0;
 for(const [k,c] of fixture.cases.entries()){
  const {source}=workerCases[52+k],{scope,native}=c;
  const hit=await a.decide(source,native,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,c.targetSHA);assert.deepEqual(hit.targetTokenIds,c.expectedNativeTargetIds);assert.equal(hit.mayUseUnconstrainedGenerator,false);
  for(const foreign of [{...scope,edition:'0'.repeat(64)},{...scope,page:9999},{...scope,role:scope.role==='body'?'body-group':'body'},{...scope,evidenceSHA:'0'.repeat(64)},...(c.sourceScopeRequired?[null]:[])]){
   const miss=await a.decide(source,native,foreign);assert.equal(miss.status,'unresolved');assert.equal(miss.generatorCalls,0);assert.equal(miss.mayUseUnconstrainedGenerator,false);negatives++;
  }
  assert.notEqual((await a.decide(source+'!',native,scope)).status,'exact-approved-source');negatives++;
 }
 assert.equal(negatives,207);
});
