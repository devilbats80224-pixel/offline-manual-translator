import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import p from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import pos from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import proof from '../src/current-r12-exact-body-owner-proof.json' with {type:'json'};
import release from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import native from './current-r12-native-owner-fixture.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {createTrainedMozillaProductSelection} from '../src/trained-mozilla-action-selection.mjs';import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';import {translationIssues} from '../src/translation-quality.mjs';import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),norm=x=>x.normalize('NFC').replace(/\s/gu,''),eligible=i=>!!(Buffer.from(pos.eligibleBits,'base64')[i>>3]&(1<<(i%8)));
test('five exact independently qualified current owners are canonical without an archived recipe, never paint or Save authority',()=>{
 assert.equal(proof.rows.length,5);assert.equal(native.rows.length,5);
 for(const [i,r] of proof.rows.entries()){
  const {evidenceSHA,...w}=r,d=docs.find(x=>x.rawSHA===r.edition),units=d.nativeSkeleton[r.page-1].units,u=units[r.ordinal],source=u.orig,target=d.body[r.page-1].result[r.ordinal],pair=p.pairs[3850+i];
  assert.equal(d.id,r.id);assert.equal(u.text,source);assert.equal(H(source),r.sourceSHA);assert.equal(H(target),r.targetSHA);assert.equal(H(norm(source)),r.normalizedOfficialSourceSHA);assert.equal(H(norm(target)),r.normalizedOfficialTargetSHA);assert.equal(J(u),r.nativeSourceUnitSHA);assert.equal(J(units.map(u=>u.orig)),r.nativeSourceRosterSHA);assert.equal(J({schema:'r12-current-approved-exact-body-owner-v1',...w}),evidenceSHA);assert.ok(r.priorActualOwnerPlaced&&r.priorActualOwnerSearchCovered&&r.sourceOnly&&r.semanticOnly&&!r.paintAuthority&&!r.saveAuthority&&!r.automaticStore);
  assert.equal(pair.translation,target);assert.equal(pair.origins.length,1);assert.ok(eligible(3850+i));assert.equal(p.pairs.filter(x=>x.sourceSHA===r.sourceSHA).length,1);
  assert.ok(printedNumericInvariant(source,target).exact&&admitsDomainSentence(source,target)&&acceptsApprovedBrandText(source,target)&&acceptsApprovedEtchText(source,target)&&conditionScreen(source,target)&&exactBrandOrder(source,target));assert.deepEqual(translationIssues(source,target,true),[]);
  const scope={edition:r.edition,page:r.page,kind:'body',source},a=readAcceptedPageAssociation(scope),b=readPositiveApprovedSense(source,scope);assert.equal(a.translation,target);assert.equal(a.evidenceSHA,evidenceSHA);assert.equal(b.targetSHA,r.targetSHA);assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);assert.equal(a.automaticStore,false);
  assert.equal(readAcceptedPageAssociation({...scope,page:r.page+1}),null);assert.equal(readAcceptedPageAssociation({...scope,edition:'f'.repeat(64)}),null);assert.equal(readAcceptedPageAssociation({...scope,source:source+' changed'}),null);
 }
});
test('exact R12 native token paths select only their five true current scope meanings, no old recipe or foreign owner required',async()=>{
 assert.equal(native.nativeIndexSHA,'30b0ce7000608ca038988278f6cea46464c432d5480ac067f3419a92df7d448d');
 const actions=native.rows.map(r=>r.action),a=createTrainedMozillaProductSelection({schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,directExactSourceMap:{},additionalCanonicalPairActions:actions,canonicalOriginExtensions:[],recoveredCanonicalPairActions:[],standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[],effectiveCanonicalAuthority:{schema:'current-effective-canonical-native-positive-v1',associationFileSHA:pos.associationFileSHA,positiveIndexSHA:release.positiveIndexSHA,usablePairs:5,eligiblePairs:5,heldDamagedPairs:0,priorNativePairPathCount:0,newNativePairPathCount:5,recoveredPairs:0,recoveredOrigins:0,sourceScopeRequiredOrdinals:[3850,3851,3852,3853,3854],heldDamagedSourceHashes:[],retiredOrPendingSourceHashes:[],retiredOrPendingCanonicalHashes:[],retiredSemanticTargetHashes:[]}});
 for(const [i,r] of proof.rows.entries()){const source=docs.find(x=>x.rawSHA===r.edition).nativeSkeleton[r.page-1].units[r.ordinal].orig,target=p.pairs[3850+i].translation,scope={kind:'verified-source-origin',profile:'fab',edition:r.edition,page:r.page,role:r.kind,evidenceSHA:r.evidenceSHA},n=native.rows[i].native,hit=await a.decide(source,n,scope);assert.equal(hit.status,'exact-approved-source');assert.equal(hit.allowedMeaningCount,1);assert.equal(hit.targetSHA,r.targetSHA);assert.equal(resolveTrainedMozillaResult(source,{exactNativeAction:true,targetSHA:hit.targetSHA,targetRef:hit.targetRef,nativeSteps:1,text:target.normalize('NFKC').replace(/\s+/gu,' ').trim()},scope),target);
 for(const foreign of [null,{...scope,page:r.page+1},{...scope,edition:'f'.repeat(64)},{...scope,evidenceSHA:'0'.repeat(64)}])assert.notEqual((await a.decide(source,n,foreign)).status,'exact-approved-source');
 }
});
