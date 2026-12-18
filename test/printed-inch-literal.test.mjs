import test from 'node:test';import assert from 'node:assert/strict';import {renderText} from '../src/core.mjs';
import {printedMeasurementConflict} from '../src/operation-bindings.mjs';
test('closed cleaning procedure carries the original two inch marks and original operator',async()=>{
 for(const area of ['4” x 4”','3.5" X 5"','6″×7″']){
  const s='Using lightly dampened 360 Grit Diamond ScrubPAD scrub an approximate '+area+' portion of Degas Heater (See Fig 8 & 9)';
  const z=await renderText(s,new Map(),async()=>{throw Error('verified known role should not call model');},{maintenanceContext:true});
  assert.ok(z.text.includes(area));assert.ok(z.text.includes('見圖 8、9'));assert.equal(z.untranslated,undefined);
 }
});
test('technical literal inches reject wrong scales and dimensions, no width inference from ordinary numbers',()=>{
 let s='Protect the access cover with a 4” x 5” sheet.';
 for(const changed of ['4 × 5 英吋','4” x 5 mm','4” x 6”','4” x 5″'])assert(printedMeasurementConflict(s,'覆蓋 '+changed+'。'));
 assert.equal(printedMeasurementConflict(s,'覆蓋 4” x 5”。'),false);
 assert.equal(printedMeasurementConflict('Open bays 4 and 5.','打開第 4、5 號區。'),false);
 assert.equal(printedMeasurementConflict('Keep 5 s and 30 nm.','維持 5秒 與 30 mm。'),true);
});
