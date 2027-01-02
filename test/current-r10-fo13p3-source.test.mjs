import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readAcceptedPageAssociation,readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
import q from '../src/current-r10-fo13p3-source-approval.json' with {type:'json'};
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import fixture from './current-r10-fo13p3-native-fixture.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),target='電源線\n訊號線\n歧管',d=docs.find(x=>x.rawSHA===q.edition),u=d.nativeSkeleton[2].units[q.ordinal],source=u.orig,scope={kind:'verified-source-origin',profile:'fab',edition:q.edition,page:q.page,role:q.kind,evidenceSHA:q.evidenceSHA},pin={pairOrdinal:3847,sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,...scope};
test('Fo13 independently approved original source labels exact; only complete current three-label target active without physical or learning authority',()=>{
 assert.equal(H(source),q.sourceSHA);assert.equal(u.text,source);assert.equal(J(u),q.sourceUnitSHA);assert.equal(J(d.nativeSkeleton[2].units.map(x=>x.orig)),q.sourceRosterSHA);assert.equal(H(d.body[2].result[q.ordinal]),q.priorTargetSHA);assert.equal(H(target),q.targetSHA);
 assert.equal(J(['accepted-native-source-semantic-correction-v1',q.edition,q.page,q.kind,q.sourceSHA,q.priorTargetSHA,q.targetSHA,q.priorEvidenceSHA,q.role]),q.evidenceSHA);
 const a=readAcceptedPageAssociation({edition:q.edition,page:3,kind:'body',source});assert.equal(a.translation,target);assert.equal(a.evidenceSHA,q.evidenceSHA);assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);assert.equal(a.automaticStore,false);
 const bits=Buffer.from(positive.eligibleBits,'base64');assert.equal(pack.pairs.filter((p,i)=>p.sourceSHA===q.sourceSHA&&bits[i>>3]&(1<<(i%8))).length,1);assert.equal(readTrainedNativeCanonicalTarget({pairOrdinal:437,sourceSHA:q.sourceSHA,targetSHA:q.priorTargetSHA}),null);assert.equal(readTrainedNativeCanonicalOrigin(pin),target);
 for(const change of [{page:4},{edition:'f'.repeat(64)},{evidenceSHA:q.priorEvidenceSHA},{targetSHA:q.priorTargetSHA}])assert.equal(readTrainedNativeCanonicalOrigin({...pin,...change}),null);
});
test('R10 exact native source path authorizes one meaning and restores precise multiline target after lossless tokenizer surface, not old or foreign scope',async()=>{
 assert.equal(fixture.fullIndexSHA,'a9be55539749877cd463ee42bc7c11bd6dbd4a2dde3884600c94a9ce96f502bf');assert.equal(J(fixture.native.ids),'10bf11b0e287785eebcb2e0de792e6db300b9e6c9282cc734e5c6ba72bd3bb9d');assert.equal(J(fixture.action.nativeTargetTokenIds),'354bcd871bb52b0209568f8d4b640e5d1069d6a6c4c32fee5e23c723041a4235');
 const a=createTrainedMozillaProductSelection({schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,directExactSourceMap:{},additionalCanonicalPairActions:[fixture.action],canonicalOriginExtensions:[],recoveredCanonicalPairActions:[],standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[],effectiveCanonicalAuthority:{schema:'current-effective-canonical-native-positive-v1',associationFileSHA:positive.associationFileSHA,positiveIndexSHA:release.positiveIndexSHA,usablePairs:1,eligiblePairs:1,heldDamagedPairs:0,priorNativePairPathCount:0,newNativePairPathCount:1,recoveredPairs:0,recoveredOrigins:0,sourceScopeRequiredOrdinals:[3847],heldDamagedSourceHashes:[],retiredOrPendingSourceHashes:[],retiredOrPendingCanonicalHashes:[],retiredSemanticTargetHashes:[]}});
 const hit=await a.decide(source,fixture.native,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,q.targetSHA);const result={exactNativeAction:true,targetSHA:hit.targetSHA,targetRef:hit.targetRef,nativeSteps:1,text:'電源線 訊號線 歧管'};assert.equal(resolveTrainedMozillaResult(source,result,scope),target);assert.throws(()=>resolveTrainedMozillaResult(source,{...result,text:'電源線 訊號線'},scope));
 for(const foreign of [null,{...scope,edition:'f'.repeat(64)},{...scope,page:4},{...scope,evidenceSHA:q.priorEvidenceSHA}])assert.notEqual((await a.decide(source,fixture.native,foreign)).status,'exact-approved-source');
});
