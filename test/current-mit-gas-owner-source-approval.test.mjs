import test from 'node:test';import assert from 'node:assert/strict';
import approval from '../src/current-mit-gas-owner-source-approval.json' with {type:'json'};
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import {verifyCurrentMitGasOwnerSource} from '../scripts/verify-current-mit-gas-owner-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
test('MIT independently qualified actual p1 gas-list owner20 enters canonical current source once, preserving complete source and exact verified seed',async()=>{
 const q=await verifyCurrentMitGasOwnerSource(approval,pack,docs);assert.ok(q);const scope={edition:approval.edition,page:1,kind:'body',source:q.source},a=readAcceptedPageAssociation(scope),p=readPositiveApprovedSense(q.source,scope);assert.equal(a.targetSHA,approval.targetSHA);assert.equal(a.evidenceSHA,approval.evidenceSHA);assert.equal(p.translation,q.target);assert.equal(p.candidateCount,1);assert.equal(readTrainedNativeCanonicalOrigin({pairOrdinal:approval.canonicalPairOrdinal,sourceSHA:approval.sourceSHA,targetSHA:approval.targetSHA,edition:approval.edition,page:1,role:'body',evidenceSHA:approval.evidenceSHA}),q.target);
 assert.equal(readAcceptedPageAssociation({...scope,page:2}),null);assert.equal(readPositiveApprovedSense(q.source).status,'approved-scope-required');assert.equal(acceptedReviewedContextualSeedsForPage(approval.edition,1).filter(s=>s.unitSha===approval.sourceSHA).length,1);
 for(const bad of [{...approval,page:2},{...approval,targetSHA:'a'.repeat(64)},{...approval,actualSearchable:false}])assert.equal(await verifyCurrentMitGasOwnerSource(bad,pack,docs),null);
});
