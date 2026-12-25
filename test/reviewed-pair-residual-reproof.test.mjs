import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {reproveResidualRelation,reprovePriorityRelation} from '../scripts/reviewed-pair-source-reproof.mjs';
import {bundledResidualSourcePins,bundledResidualSourceReproofSHA,bundledResidualRoleProof} from '../src/reviewed-pair-bulk-residual-pins.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins,bundledReviewedPairRoleProof} from '../src/reviewed-pair-bundled.mjs';
import {safeLabels,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),J=x=>H(JSON.stringify(x));
test('existing closed-label and Step role readers admit exact target without promoting to complete prose',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));let calls=0;
 for(const [source,state,role] of [['This Document For Reference Only','typed-label-verified','document-reference-disclaimer'],['Step 1:','structural-role-verified','printed-step-heading']]){
  const context={profile:'fab',documentScope:null,nativePageLines:[source],maintenanceContext:true},target=safeLabels(source,{maintenanceContext:true});
  const legacy=await reprovePriorityRelation(source,H(target),terms,context,()=>calls++);assert.ok(legacy===null||legacy.state==='context-verified-relation');
  const exact=await reproveResidualRelation(source,H(target),terms,context,()=>calls++);assert.equal(exact?.state,state);assert.equal(exact.role,role);assert.equal(exact.text,target);
  assert.equal(await reproveResidualRelation(source,H('錯誤'),terms,context,()=>calls++),null);
 }
 assert.equal(calls,0);
 assert.equal(await reproveResidualRelation('Use https://example.invalid',H('使用'),terms,{profile:'fab'},()=>calls++),null);
 assert.equal(calls,0);
});
test('residual hash-only records additive with exact prior1462, active role proof only from exact bundled row',async()=>{
 const pins=bundledReviewedPairSourcePins(),ix=await bundledReviewedPairIndex();
 assert.equal(pins.length,1706);assert.equal(J(pins.slice(0,1462)),'c018b33da8561fefb71dfa76b3a1ad2ebd82ca38643510fb0bb9a8e2482324ec');
 assert.equal(J(bundledResidualSourcePins),'3fb0f5963d457106060c3b3c6d37d8c323cb5681e0d4c61d08850423285ead9f');
 assert.equal(bundledResidualSourceReproofSHA,'026256e627d51e6f9a6d8b774376e725a3eaae73da5fb4696fb95dc5318b41d9');
 assert.equal(bundledResidualSourcePins.length,244);assert.deepEqual(Object.fromEntries(['context-verified-relation','typed-role-verified','typed-label-verified','structural-role-verified'].map(state=>[state,bundledResidualSourcePins.filter(r=>r.state===state).length])),{'context-verified-relation':8,'typed-role-verified':12,'typed-label-verified':212,'structural-role-verified':12});
 assert.ok(bundledResidualSourcePins.every(r=>r.target===null&&Object.isFrozen(r)&&r.reviewEvidenceSHA==='97af6af316b30c31ff53055e3d025e53f9d047461ba4dc618a43b13b0585f4c2'));
 const rolePins=bundledResidualSourcePins.filter(r=>['typed-role-verified','typed-label-verified'].includes(r.state));
 assert.ok(rolePins.every(r=>bundledResidualRoleProof(r.contextSHA)&&bundledReviewedPairRoleProof(r)&&bundledReviewedPairRoleProof({...r,targetSHA:H('foreign')})===null));
 assert.equal(new Set(pins.map(r=>r.edition+':'+r.page+':'+r.ordinal)).size,1706);
 assert.deepEqual(ix,{records:1706,held:0,sourceKeys:637,contextKeys:1097,conflicts:0,automaticStore:false,paintAuthority:false});
 assert.equal(pins.filter(r=>r.state==='source-only').length,7);
});
