import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareOrdinaryExactRecoveredVisual} from '../src/ordinary-exact-recovered-visual.mjs';
import {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence} from '../src/ordinary-visual-completion.mjs';
test('actual recovered scene refusal crosses passive closed background stage boundary, retained through subsequent owner observations',async()=>{
 const stages=[];assert.equal(await prepareOrdinaryExactRecoveredVisual({current:()=>false,onStage:stage=>stages.push(stage)}),null);
 assert.ok(stages.includes('retained-physical-scene-held'));
 const evidence=[];for(const stage of ['retained-physical-enter',...stages,'retained-physical-source-transcript-held','retained-physical-no-source-owners-held','retained-physical-show-hash-held','retained-physical-selected-render-held','retained-physical-raw-owner-held','retained-physical-source-raw-graph-held','retained-physical-source-token-held','retained-physical-source-role-held','retained-physical-source-membership-held','retained-physical-show-owner-held','retained-physical-target-current-held','retained-physical-commit-held']){
  if(stage==='scene')continue;const e=ordinaryVisualStageEvidence({stage,raw:'private ignored'},8);assert.deepEqual(e,{stage,elapsedMs:8});appendOrdinaryVisualStageEvidence(evidence,e);
 }
 for(let i=0;i<90;i++)appendOrdinaryVisualStageEvidence(evidence,ordinaryVisualStageEvidence({stage:'ordinary-owner-'+i+'-attempted'},i));
 assert.ok(evidence.some(x=>x.stage==='retained-physical-scene-held'));assert.ok(evidence.some(x=>x.stage==='retained-physical-selected-render-held'));assert.equal(ordinaryVisualStageEvidence({stage:'retained-physical-unrecognized-secret-123'},5),null);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.match(layout,/nativeOrdinaryAdaptiveCover\|\|isOrdinaryAdjacentArtworkStage\(phase\)\|\|isRetainedPhysicalStage\(phase\)/);
 assert.match(layout,/adaptiveNote\('retained-physical-enter'\);\s*const recovered=await prepareOrdinaryExactRecoveredVisual/);
});
