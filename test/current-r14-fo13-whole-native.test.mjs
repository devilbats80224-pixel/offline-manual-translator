import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import pos from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import extent from '../src/approved-native-group-source-extent.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import fixture from './current-r14-fo13-whole-native-fixture.json' with {type:'json'};
import workerCases from './fixtures/current-four-native-worker-cases.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
import {currentFo13FigureWholeSource} from '../src/current-fo13-figure-source.mjs';
import {matchApprovedGroupExtents} from '../src/approved-native-group-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),eligible=n=>!!(Buffer.from(pos.eligibleBits,'base64')[n>>3]&(1<<(n%8)));
const {proof:q,action,native,evidenceSHA}=fixture,doc=docs.find(x=>x.rawSHA===q.edition),body=doc.body[q.page-1],units=doc.nativeSkeleton[q.page-1].units,source=q.memberOrdinals.map(n=>units[n].orig).join(' '),p=pack.pairs[action.ordinal],target=p.translation;
const scope={kind:'verified-source-origin',profile:'fab',edition:q.edition,page:q.page,role:q.kind,evidenceSHA};
test('qualified Fo13 full Fig6 current source becomes one exact scoped canonical relation; historical fragments remain audit only',()=>{
 assert.equal(doc.id,q.id);assert.equal(J(q),evidenceSHA);assert.equal(q.sourceSHA,H(source));assert.equal(q.targetSHA,H(target));assert.equal(target,currentFo13FigureWholeSource(source,q.edition,q.page));assert.equal(target,body.result[11]);
 assert.deepEqual(q.memberOrdinals,[11,12]);assert.deepEqual(q.memberSourceSHA,q.memberOrdinals.map(n=>H(units[n].orig)));assert.equal(J(q.memberOrdinals.map(n=>units[n])),q.nativeMemberRosterSHA);assert.equal(J(units),q.nativePageRosterSHA);
 assert.equal(action.ordinal,3859);assert.ok(eligible(action.ordinal));assert.equal(pack.pairs.filter(x=>x.sourceSHA===q.sourceSHA).length,1);assert.deepEqual(p.origins,action.sourceEvidenceRefs);
 assert.ok(q.sourceOnly&&q.semanticOnly&&!q.paintAuthority&&!q.saveAuthority&&!q.automaticStore);
 const g=extent.rows.filter(r=>r.sourceSHA===q.sourceSHA&&r.edition===q.edition&&r.page===q.page);assert.equal(g.length,1);assert.deepEqual(matchApprovedGroupExtents(body.lines,g).map(x=>x.ordinals),[[11,12]]);
 assert.equal(g[0].evidenceSHA,evidenceSHA);assert.equal(g[0].targetSHA,q.targetSHA);
 const hit=readAcceptedPageAssociation({source,edition:q.edition,page:q.page,kind:q.kind});assert.equal(hit.translation,target);assert.equal(hit.evidenceSHA,evidenceSHA);assert.equal(hit.paintAuthority,false);assert.equal(hit.saveAuthority,false);
 const sense=readPositiveApprovedSense(source,{edition:q.edition,page:q.page,kind:q.kind});assert.equal(sense.translation,target);assert.equal(sense.candidateCount,1);assert.equal(readPositiveApprovedSense(source).status,'approved-scope-required');
 for(const n of [434,435,437])assert.equal(eligible(n),false);
 for(const n of q.memberOrdinals){const partial=units[n].orig;assert.equal(readAcceptedPageAssociation({source:partial,edition:q.edition,page:q.page,kind:'body'}),null);assert.equal(readPositiveApprovedSense(partial,{edition:q.edition,page:q.page,kind:'body'}).candidateCount,0);}
 assert.equal(readTrainedNativeCanonicalOrigin({...action.targetRef,...scope}),target);assert.equal(readTrainedNativeCanonicalOrigin({...action.targetRef,...scope,page:4}),null);
});
test('current immutable native token action admits only full verified source group and the genuine worker roster includes it',async()=>{
 assert.equal(fixture.nativeIndexSHA,'30b0ce7000608ca038988278f6cea46464c432d5480ac067f3419a92df7d448d');assert.deepEqual(native.ids,action.sourceTokenIds);assert.equal(J(native.ids),fixture.nativeSourceTokenSHA);assert.equal(J(action.nativeTargetTokenIds),fixture.nativeTargetTokenSHA);
 const selector=createTrainedMozillaProductSelection({schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,directExactSourceMap:{},additionalCanonicalPairActions:[action],canonicalOriginExtensions:[],recoveredCanonicalPairActions:[],standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[],effectiveCanonicalAuthority:{schema:'current-effective-canonical-native-positive-v1',associationFileSHA:pos.associationFileSHA,positiveIndexSHA:release.positiveIndexSHA,usablePairs:1,eligiblePairs:1,heldDamagedPairs:0,priorNativePairPathCount:0,newNativePairPathCount:1,recoveredPairs:0,recoveredOrigins:0,sourceScopeRequiredOrdinals:[action.ordinal],heldDamagedSourceHashes:[],retiredOrPendingSourceHashes:q.memberSourceSHA,retiredOrPendingCanonicalHashes:[],retiredSemanticTargetHashes:[]}});
 const hit=await selector.decide(source,native,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,q.targetSHA);assert.deepEqual(hit.targetTokenIds,action.nativeTargetTokenIds);assert.equal(hit.mayUseUnconstrainedGenerator,false);
 assert.equal(resolveTrainedMozillaResult(source,{exactNativeAction:true,targetSHA:hit.targetSHA,targetRef:hit.targetRef,nativeSteps:action.nativeTargetTokenIds.length,text:target.normalize('NFKC').replace(/\s+/gu,' ').trim()},scope),target);
 for(const foreign of [null,{...scope,page:4},{...scope,role:'body'},{...scope,edition:'f'.repeat(64)},{...scope,evidenceSHA:'0'.repeat(64)}]){const r=await selector.decide(source,native,foreign);assert.equal(r.status,'unresolved');assert.equal(r.generatorCalls,0);assert.equal(r.mayUseUnconstrainedGenerator,false);}
 assert.ok(workerCases.length>=52);const row=workerCases[51];assert.deepEqual(row,{id:'foamtec-13-p3-fig6-whole-r14',ordinal:action.ordinal,source,sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,scope});
});
