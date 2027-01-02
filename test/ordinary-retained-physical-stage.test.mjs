import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareOrdinaryExactRecoveredVisual,sealRetainedOrdinaryMountedLogical} from '../src/ordinary-exact-recovered-visual.mjs';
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
 assert.match(layout,/adaptiveNote\('retained-physical-enter'\);\s*adaptiveNote\('retained-physical-final-route-'\+\(ordinarySharedAdaptiveSource\?'shared-session':retainedPageScene\?'retained-page-scene':retainedRawScene\?'retained-raw-scene':'no-retained-scene'\)\);\s*const recovered=await prepareOrdinaryExactRecoveredVisual/);
});

test('a newly admitted leased ordinary scene does not invalidate already proven mounted pixels when the parser intentionally closes',()=>{
 let scene=true,logical=true,reading=true;const units=[],section={p:1,units},doc={fileDigest:'a'.repeat(64),sections:[section]},args={sourceCurrent:()=>scene,current:()=>logical,doc,section,readings:[{current:()=>reading}]};
 const seal=sealRetainedOrdinaryMountedLogical(args);assert.ok(seal?.());
 scene=false;assert.equal(seal(),true,'actual authenticated source was checked at successful commit, not after intentional lease cleanup');
 assert.equal(sealRetainedOrdinaryMountedLogical(args),null,'a closed or stale source cannot issue a new mounted proof');
 doc.fileDigest='b'.repeat(64);assert.equal(seal(),false);doc.fileDigest='a'.repeat(64);assert.equal(seal(),false);
 scene=true;const changed=sealRetainedOrdinaryMountedLogical(args);assert.ok(changed?.());reading=false;assert.equal(changed(),false);
});

test('complete source selected crop first foreign-pixel rejection is closed and retained without private coordinates or content',()=>{
 for(const r of ['unowned','protected','host-current','alpha','fallback-delta','fallback-role','fallback-current']){
  const stage='complete-supplement-foreign-source-'+r+'-held';
  assert.deepEqual(ordinaryVisualStageEvidence({stage,raw:'private',pixel:[1,2,3]},8),{stage,elapsedMs:8});
 }
 assert.equal(ordinaryVisualStageEvidence({stage:'complete-supplement-foreign-source-private-pixel-123-held'},8),null);
});
