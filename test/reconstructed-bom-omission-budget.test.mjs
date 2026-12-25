import test from 'node:test';
import assert from 'node:assert/strict';
import {admitsExactDualBomBudget,exactDualBomSelection} from '../src/reconstructed-bom-omission-budget.mjs';

const scopeA=[419.760009765625,234.90010009765626,471.542409765625,248.10010009765625];
const scopeB=[419.760009765625,220.4400018310547,471.542409765625,233.6400018310547];
const atom='3304fcd1d069dd432abefac7f9e463e72cfc9163512cf139491c92167b98fa44';
const exact={
 edition:'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',
 decodedSha:'90a6d8ffc041ff44fc982b9f7bd03de23da5ee600e4d41b4b1f8a5f6aec07a80',
 pageNumber:1,rotation:0,slotCount:332,
 targets:[scopeA,scopeB].map(scope=>({scope,original:'ScrubPAD'})),atomHashes:[atom,atom]
};
test('raw atom budget is narrowly bound to exact dual descriptor page and scope',()=>{
 assert.equal(admitsExactDualBomBudget(exact),true);
 for(const mutation of [
  {edition:'0'.repeat(64)},{decodedSha:'0'.repeat(64)},{pageNumber:2},{rotation:90},
  {slotCount:331},{slotCount:333},{slotCount:192},
  {targets:[exact.targets[0]]},{targets:[...exact.targets,exact.targets[0]]},
  {targets:exact.targets.toReversed()},
  {targets:[{scope:[scopeA[0]-1,...scopeA.slice(1)],original:'ScrubPAD'},exact.targets[1]]},
  {targets:[{scope:scopeA,original:'UltraSOLV'},exact.targets[1]]},
  {atomHashes:[atom,'0'.repeat(64)]},{atomHashes:[atom]},{atomHashes:Array(2)},
  {targets:Array(2)},{targets:[{scope:Array(4),original:'ScrubPAD'},exact.targets[1]]}
 ])assert.equal(admitsExactDualBomBudget({...exact,...mutation}),false);
});
test('expanded budget still requires exact two selected atoms and entire native transcript',()=>{
 const proof={selected:[298,304],operatorIndices:[1079,1113],renderedCount:332};
 assert.equal(exactDualBomSelection(proof),true);
 for(const mutation of [{selected:[298]},{selected:[298,305]},{selected:[298,304,305]},
  {operatorIndices:[1079,1114]},{selected:Array(2)},{operatorIndices:Array(2)},{renderedCount:331},{renderedCount:333}])
  assert.equal(exactDualBomSelection({...proof,...mutation}),false);
});
