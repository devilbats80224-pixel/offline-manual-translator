import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import evidence from './fixtures/current-r15-observed-terminology-projection.json' with {type:'json'};
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {compareCurrentApprovedOwnerProjection} from '../scripts/current-approved-owner-comparison.mjs';
const terms=new Map();
test('26 actual fresh R15 owner differences are exact deterministic current terms, not stale untranslated or made-up synonym',()=>{
 assert.equal(evidence.length,26);
 for(const q of evidence){
  const pack=packs.find(p=>p.rawSHA===q.edition),row=pack[q.kind==='image'?'images':'body'][q.page-1],matches=row.lines.filter(s=>sha(s.normalize('NFC').replace(/\s+/gu,' ').trim())===q.sourceSHA);
  assert.equal(new Set(matches).size,1);const source=matches[0];assert.equal(sha(source.normalize('NFC').replace(/\s+/gu,' ').trim()),q.sourceSHA);const scope={edition:q.edition,page:q.page,kind:q.kind,source},r=readAcceptedPageAssociation(scope);assert.equal(r.targetSHA,q.approvedTargetSHA);assert.equal(r.evidenceSHA,q.evidenceSHA);
  if(!terms.has(q.profile))terms.set(q.profile,parseGlossary(defaultTerms(q.profile)));const t=terms.get(q.profile),canonical=canonicalMiraWipeReading(source,r.translation),alternatives=[canonical,projectRequiredTerminology(source,r.translation,t),projectRequiredTerminology(source,canonical,t)],target=alternatives.find(v=>sha(v.normalize('NFC').replace(/\s+/gu,' ').trim())===q.targetSHA);
  assert.ok(target);assert.notEqual(sha(r.translation),q.targetSHA);
  const args={...scope,target,profile:q.profile,ownerBound:true,state:'reading-screen-clear',unresolved:false,evidenceSHA:q.evidenceSHA};
  const result=compareCurrentApprovedOwnerProjection(args);assert.equal(result?.state,'same-current-approved-terminology-projection');assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);
  for(const wrong of [{ownerBound:false},{unresolved:true},{edition:'0'.repeat(64)},{page:9999},{evidenceSHA:'0'.repeat(64)},{source:source+'!'}, {target:source},{target:target+'錯'}])assert.equal(compareCurrentApprovedOwnerProjection({...args,...wrong}),null);
 }
});
import reviewed from '../scripts/current-reviewed-owner-semantic-equivalence.json' with {type:'json'};
test('actual R15 observed five same-role UI, product, figure and warning readings are scoped comparison evidence only',()=>{
 const exact=new Map([
 ['LEVEL','調平（LEVEL）'],['STATS','統計（STATS）'],
 ['Figure 2.16 Contact Scan Stylus Tip','圖 2.16 接觸式掃描觸針尖端'],
 ['Damage can occur with steps higher than the bevel height.','階高超過倒角高度時，可能造成損壞。'],
 ['UltraSOLV® ScrubPAD','UltraSOLV® 清潔研磨墊（ScrubPAD）']
 ]);
 assert.equal(reviewed.length,5);
 for(const r of reviewed){
  const source=[...exact.keys()].find(s=>sha(s)===r.sourceSHA),target=exact.get(source);assert.equal(sha(target),r.observedTargetSHA);
  const scope={edition:r.edition,page:r.page,kind:r.kind,source};
  const current=readAcceptedPageAssociation(scope);assert.equal(current.targetSHA,r.approvedTargetSHA);assert.equal(current.evidenceSHA,r.approvedEvidenceSHA);
  const input={...scope,target,profile:'fab',evidenceSHA:r.approvedEvidenceSHA,ownerBound:true,unresolved:false,state:'reading-screen-clear'};
  assert.equal(compareCurrentApprovedOwnerProjection(input)?.state,'same-current-source-reviewed-equivalent-reading');
  for(const bad of [{page:r.page+20},{edition:'0'.repeat(64)},{target:target+'錯'},{source:'different source'},{ownerBound:false},{unresolved:true}])assert.equal(compareCurrentApprovedOwnerProjection({...input,...bad}),null);
 }
});
