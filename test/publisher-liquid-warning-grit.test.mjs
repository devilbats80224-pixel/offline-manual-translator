import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readPublisherLiquidWarningRelation} from '../src/publisher-liquid-warning-relations.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';

test('closed liquid-warning abrasive roles preserve printed grit grade without changing any printed numbers or identities',()=>{
 const samples=[
  ['When entire chamber scrub is completed with 360 Grit Diamond ScrubPAD, moisten 1350 Grit Diamond ScrubPAD',['360 Grit','1350 Grit']],
  ['Using a DI water dampened HT4536D-10, 360 Grit Diamond ScrubPAD scrub an approximately 6”x6” area within the lid. Scrub this area until deposition is effectively removed',['HT4536D-10','360 Grit','6”x6”']],
  ['Lightly dampen the HT4580D-10-1 800 Grit Diamond ScrubPAD with IPA and scrub an approximate 9”x 9” area within the TxZ® Chamber (See Fig 2 & 3)',['HT4580D-10-1','800 Grit','9”x 9”','TxZ®']],
  ['Lightly dampen the HT4536D 360 Grit Diamond ScrubPAD with DI water and proceed to gently scrub off the buildup on top of the hot plate (See Fig 5 & 6)',['HT4536D','360 Grit']],
  ['You may need to use 400 Grit Diamond ScrubPAD to remove excess clean-room tape from the edges of the process chamber.',['400 Grit']]
 ];
 for(const [source,expected] of samples){
  const target=readPublisherLiquidWarningRelation(source,{});
  assert.ok(target);assert.match(target,/\bGrit\b/u);assert.equal(printedNumericInvariant(source,target.replace(/\bGrit\b/gu,'號')).exact,false);assert.ok(target.includes('Diamond ScrubPAD 鑽石研磨墊'));
  expected.forEach(value=>assert.ok(target.includes(value),value));
  assert.equal(printedNumericInvariant(source,target).exact,true);
 }
 assert.equal(readPublisherLiquidWarningRelation('May need to use 400 Grit Gold ScrubPAD to remove excess clean room tape from the edge of the process chamber.',{}),null);
 assert.equal(readPublisherLiquidWarningRelation('May need to use 400 Grit Diamond ScrubPAD to remove excess clean room tape from the edge of the process chamber.',null),null);
 assert.equal(readPublisherLiquidWarningRelation('Standard cleanroom polyester wipers and Scotch-Brite™',{}),'標準無塵室聚酯纖維擦拭布及 Scotch-Brite™');
});
