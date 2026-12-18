import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readSupplyLabel} from '../src/supply-labels.mjs';
import {printedMeasurementConflict} from '../src/operation-bindings.mjs';

test('the ordinary standalone consumable row paints translated name without normalizing measured dimensions',async()=>{
 for(const dim of ['24” X 24”','9”x 9”','6″×7″']){
  const source='• (1) HT9423 CushionPAD '+dim;
  const expected='• (1) HT9423 泡棉防護墊（CushionPAD） '+dim;
  assert.equal(readSupplyLabel(source,new Map()),expected);
  const actual=await renderText(source,new Map(),()=>assert.fail('verified label must not call model'));
  assert.equal(actual.text,expected);
  assert.equal(printedMeasurementConflict(source,actual.text),false);
  assert.equal(actual.untranslated,undefined);
 }
});
test('common exact-unit guard continues to reject rewritten dimensions',()=>{
 assert.equal(printedMeasurementConflict('Cut 9”x 9”.','剪成 9” × 9”。'),true);
});
