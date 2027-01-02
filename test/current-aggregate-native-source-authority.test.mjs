import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import accepted from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import fo13 from '../src/current-fo13-p4-exact-source-authority-custody.json' with {type:'json'};
import technical from '../src/current-reviewed-technical-native-source-custody.json' with {type:'json'};
import coverage from '../src/current-reviewed-technical-native-coverage.json' with {type:'json'};
import sourcePack from '../src/public-draft-result-pack.json' with {type:'json'};
import {verifyFo13P4AuthorityCustody} from '../scripts/install-fo13-p4-current-source-authority.mjs';
import {verifyCurrentReviewedTechnicalNativeSource} from '../scripts/install-current-reviewed-technical-native-source.mjs';
import {compileCurrentTechnicalNativeCoverage} from '../scripts/compile-current-technical-native-coverage.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('Fo13 exact current independently approved source scoped meanings preserve foreign Before/After meanings',()=>{
 assert.equal(verifyFo13P4AuthorityCustody(fo13),true);
 assert.equal(verifyFo13P4AuthorityCustody({...fo13,edition:'0'.repeat(64)}),false);
 const bad=structuredClone(fo13);bad.rows[1].target='之前';assert.equal(verifyFo13P4AuthorityCustody(bad),false);
 const manual=sourcePack.find(x=>x.rawSHA===fo13.edition);
 for(const [i,r] of fo13.rows.entries()){
  const source=manual.nativeSkeleton[3].units[r.ordinal].orig,scope={edition:fo13.edition,page:fo13.page,kind:'body',source},a=readAcceptedPageAssociation(scope),p=readPositiveApprovedSense(source,scope);
  assert.equal(a.translation,r.target);assert.equal(a.targetSHA,r.targetSHA);assert.equal(a.evidenceSHA,r.evidenceSHA);assert.equal(p.translation,r.target);assert.equal(p.scope,'exact-source-origin');assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);
  assert.equal(readPositiveApprovedSense(source).status,'approved-scope-required');
  const ref={pairOrdinal:[3808,471,3809][i],sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,edition:r.priorOrigin?.edition??fo13.edition,page:4,role:'body',evidenceSHA:r.evidenceSHA};
  assert.equal(readTrainedNativeCanonicalOrigin(ref),r.target);assert.equal(readTrainedNativeCanonicalOrigin({...ref,page:5}),null);
  assert.equal(accepted.seeds.some(s=>s.edition===fo13.edition&&s.page===4&&s.unitSha===r.sourceSHA&&s.targetSha===r.priorTargetSHA),false);
 }
 for(const [i,s,count,target] of [[444,'Before',4,'之前'],[445,'After',1,'之後']]){
  const row=accepted.pairs[i];assert.equal(row.origins.length,count);assert.equal(row.origins.some(o=>o.edition===fo13.edition&&o.page===4),false);
  for(const o of row.origins)assert.equal(readAcceptedPageAssociation({edition:o.edition,page:o.page,kind:o.kind,source:s}).translation,target);
 }
});
test('all 18 independently reviewed whole technical originals are scoped current model relations, not draft storage or physical authority',async()=>{
 assert.equal(technical.rows.length,18);
 for(const [i,r] of technical.rows.entries()){
  const q=await verifyCurrentReviewedTechnicalNativeSource(r);assert.ok(q,r.group);
  const a=readAcceptedPageAssociation({edition:r.edition,page:r.page,kind:'body',source:q.source});assert.equal(a.translation,q.target);assert.equal(a.evidenceSHA,r.evidenceSHA);assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);
  assert.equal(readPositiveApprovedSense(q.source).status,'approved-scope-required');
  assert.equal(readTrainedNativeCanonicalOrigin({pairOrdinal:3810+i,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,edition:r.edition,page:r.page,role:'body',evidenceSHA:r.evidenceSHA}),q.target);
  assert.equal(await verifyCurrentReviewedTechnicalNativeSource({...r,sourceSHA:'0'.repeat(64)}),null);
 }
});
test('all 41 old technical fragments exactly covered by current complete native source scopes; no duplicate fragment relations',()=>{
 assert.equal(coverage.associationFileSHA,positive.associationFileSHA);
 assert.deepEqual(compileCurrentTechnicalNativeCoverage(),coverage);
 assert.equal(coverage.proofs.length,15);
 assert.equal(coverage.proofs.reduce((n,r)=>n+r.witness.members.length,0),41);
 assert.equal(coverage.proofs.filter(r=>r.witness.kind==='reviewed-raised-degree-complete-source').reduce((n,r)=>n+r.witness.members.length,0),15);
 assert.equal(accepted.pairs.length,3892);
 const bits=Buffer.from(positive.eligibleBits,'base64');
 assert.equal([...bits].reduce((n,v)=>n+v.toString(2).replace(/0/g,'').length,0),3844);
});
