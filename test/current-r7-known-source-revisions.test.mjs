import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {currentFo22GritRevision as grit,currentUtahFullTitleRecovery as utah} from '../src/current-r7-known-source-revisions.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=x=>String(x).normalize('NFC').replace(/\s/gu,'');
test('Fo22 current printed 280 Grit exact source action matches actual normalized visible current projection',()=>{
 const p=pack.pairs[grit.pairOrdinal],u=docs.find(x=>x.rawSHA===grit.edition).nativeSkeleton[grit.page-1].units[grit.ordinal],source=u.orig;
 assert.equal(u.text,source);assert.equal(H(source),grit.sourceSHA);assert.equal(p.targetSHA,grit.priorTargetSHA);assert.equal(projectRequiredTerminology(source,p.translation),grit.translation);assert.equal(H(grit.translation),grit.targetSHA);assert.equal(H(N(grit.translation)),grit.actualNormalizedTargetSHA);
 const a=readAcceptedPageAssociation({edition:grit.edition,page:grit.page,kind:grit.kind,source});assert.equal(a?.targetSHA,grit.targetSHA);assert.equal(a?.evidenceSHA,grit.evidenceSHA);
 const ref={pairOrdinal:grit.pairOrdinal,sourceSHA:grit.sourceSHA,targetSHA:grit.targetSHA,edition:grit.edition,page:grit.page,role:grit.kind,evidenceSHA:grit.evidenceSHA};assert.equal(readTrainedNativeCanonicalOrigin(ref),grit.translation);assert.equal(readTrainedNativeCanonicalOrigin({...ref,page:grit.page+1}),null);assert.equal(readTrainedNativeCanonicalTarget({...ref,targetSHA:grit.priorTargetSHA}),null);
});
test('Utah exact full title recovered for seven distinct verified original pages; duplicate shortened title and unknown context offer no alternative',()=>{
 const a=pack.pairs[utah.canonicalPairOrdinal],old=pack.pairs[utah.retiredDuplicatePairOrdinal],raw=docs.find(x=>x.rawSHA===utah.edition);assert.equal(a.sourceSHA,old.sourceSHA);assert.deepEqual(old.origins,[utah.retiredOrigin]);assert.deepEqual(a.origins,utah.origins);
 const source='Tencor Profilometer SOP';assert.equal(H(source),utah.sourceSHA);assert.equal(H(N(a.translation)),utah.actualNormalizedTargetSHA);
 for(const o of utah.origins){const p=raw.nativeSkeleton[o.page-1],b=raw.body[o.page-1],members=p.units.map((u,i)=>u.orig===source?i:-1).filter(i=>i>=0);assert.equal(members.length,o.page===1?2:1);assert.ok(members.every(i=>p.units[i].text===source&&b.result[i]===a.translation));
  const current=readAcceptedPageAssociation({edition:o.edition,page:o.page,kind:o.kind,source}),sense=readPositiveApprovedSense(source,{edition:o.edition,page:o.page,kind:o.kind});assert.equal(current?.targetSHA,a.targetSHA);assert.equal(sense?.translation,a.translation);assert.equal(sense?.candidateCount,1);
  const ref={pairOrdinal:utah.canonicalPairOrdinal,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,edition:o.edition,page:o.page,role:o.kind,evidenceSHA:o.evidenceSHA};assert.equal(readTrainedNativeCanonicalOrigin(ref),a.translation);assert.equal(readTrainedNativeCanonicalOrigin({...ref,page:8}),null);
 }
 assert.equal(readTrainedNativeCanonicalTarget({pairOrdinal:utah.retiredDuplicatePairOrdinal,sourceSHA:old.sourceSHA,targetSHA:old.targetSHA}),null);assert.equal(readPositiveApprovedSense(source).status,'approved-scope-required');assert.equal(readPositiveApprovedSense(source,{edition:'0'.repeat(64),page:1,kind:'body'}).status,'approved-scope-required');
 const bits=Buffer.from(positive.eligibleBits,'base64');assert.ok(bits[2183>>3]&(1<<(2183%8)));assert.equal(bits[3619>>3]&(1<<(3619%8)),0);
});
