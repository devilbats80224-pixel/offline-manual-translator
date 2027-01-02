import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import p from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import pos from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import proof from '../src/current-r11-fo03p1-source-approval.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import native from './current-r11-fo03p1-native-fixture.json' with {type:'json'};
import {readAcceptedPageAssociation,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),eligible=i=>!!(Buffer.from(pos.eligibleBits,'base64')[i>>3]&(1<<(i%8)));
test('exact two Fo03 original owners preserve previously visible source meaning and correct independently approved part label only, never physical approval',()=>{
 assert.equal(proof.rows.length,2);const label=p.pairs[899];assert.ok(eligible(899));assert.equal(label.translation,'保養套件料號：');
 for(const [i,r] of proof.rows.entries()){
  const {evidenceSHA,...w}=r,d=docs.find(x=>x.rawSHA===r.edition),units=d.nativeSkeleton[0].units,u=units[r.ordinal],source=u.orig,old=d.body[0].result[r.ordinal],pair=p.pairs[3848+i];
  assert.equal(d.id,'foamtec-03');assert.equal(u.text,source);assert.equal(H(source),r.sourceSHA);assert.equal(H(old),r.priorTargetSHA);assert.equal(J(u),r.nativeSourceUnitSHA);assert.equal(J(units.map(u=>u.orig)),r.nativeSourceRosterSHA);assert.equal(J({schema:'r11-current-source-semantic-only-owner-v1',...w}),evidenceSHA);
  assert.equal(r.semanticOnly,true);assert.equal(r.wholePageIndependentlyQualified,false);assert.equal(r.priorActualOwnerSearchCovered,true);assert.equal(r.priorActualOwnerPlaced,true);
  const target=r.ordinal===22?old:'HDP 圓頂刷洗保養套件，'+label.translation+'HT4500-DOME5P';assert.equal(H(target),r.targetSHA);assert.equal(pair.translation,target);assert.equal(pair.origins.length,1);assert.ok(eligible(3848+i));
  if(r.ordinal===24){assert.equal(H(label.translation),r.approvedLabelTargetSHA);assert.equal(label.sourceSHA,r.approvedLabelSourceSHA);assert.equal(r.approvedLabelWitnesses.length,3);for(const w of r.approvedLabelWitnesses)assert.ok(label.origins.some(o=>o.edition===w.edition&&o.page===w.page&&o.kind===w.kind&&o.evidenceSHA===w.evidenceSHA));assert.ok(!p.pairs.some(x=>x.sourceSHA===r.sourceSHA&&x.targetSHA===r.priorTargetSHA));}
  const a=readAcceptedPageAssociation({edition:r.edition,page:1,kind:'body',source});assert.equal(a.translation,target);assert.equal(a.evidenceSHA,evidenceSHA);assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);assert.equal(a.automaticStore,false);
  assert.equal(readAcceptedPageAssociation({edition:r.edition,page:2,kind:'body',source}),null);
 }
});
test('actual exact native token fixture R11 has two unique scope paths, exact full target and rejects wrong current owner, without new general meaning',async()=>{
 assert.equal(native.nativeIndexSHA,'30b0ce7000608ca038988278f6cea46464c432d5480ac067f3419a92df7d448d');assert.equal(native.rows.length,2);
 const actions=native.rows.map(r=>r.action),a=createTrainedMozillaProductSelection({schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,directExactSourceMap:{},additionalCanonicalPairActions:actions,canonicalOriginExtensions:[],recoveredCanonicalPairActions:[],standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[],effectiveCanonicalAuthority:{schema:'current-effective-canonical-native-positive-v1',associationFileSHA:pos.associationFileSHA,positiveIndexSHA:release.positiveIndexSHA,usablePairs:2,eligiblePairs:2,heldDamagedPairs:0,priorNativePairPathCount:0,newNativePairPathCount:2,recoveredPairs:0,recoveredOrigins:0,sourceScopeRequiredOrdinals:[3848,3849],heldDamagedSourceHashes:[],retiredOrPendingSourceHashes:[],retiredOrPendingCanonicalHashes:[],retiredSemanticTargetHashes:[]}});
 for(const [i,r] of proof.rows.entries()){const source=docs.find(x=>x.rawSHA===r.edition).nativeSkeleton[0].units[r.ordinal].orig,target=p.pairs[3848+i].translation,scope={kind:'verified-source-origin',profile:'fab',edition:r.edition,page:r.page,role:r.kind,evidenceSHA:r.evidenceSHA},n=native.rows[i].native,hit=await a.decide(source,n,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,r.targetSHA);assert.equal(resolveTrainedMozillaResult(source,{exactNativeAction:true,targetSHA:hit.targetSHA,targetRef:hit.targetRef,nativeSteps:1,text:target.normalize('NFKC').replace(/\s+/gu,' ').trim()},scope),target);
 for(const foreign of [null,{...scope,page:2},{...scope,edition:'f'.repeat(64)},{...scope,evidenceSHA:'0'.repeat(64)}])assert.notEqual((await a.decide(source,n,foreign)).status,'exact-approved-source');
 }
});
