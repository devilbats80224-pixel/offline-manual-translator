import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {isStandalonePrintedNotation,printedMeasurementConflict} from '../src/operation-bindings.mjs';

test('standalone symmetric engineering tolerances are literal data, not prose',async()=>{
 for(const source of ['± 0.870 μm','±0.120 µm','± 3.2 nm','± 1.5 mPa','−1.2 V']){
  const r=await renderText(source,new Map(),()=>assert.fail('literal must not reach the model'));
  assert.equal(r.text,source);
  assert.equal(r.untranslated,undefined);
 }
});

test('a different sign, value, unit, or ambiguous missing field cannot discharge a tolerance',()=>{
 const source='Travel ± 0.250 μm and offset ± 5 nm';
 assert.equal(printedMeasurementConflict(source,'行程 ± 0.250 μm，偏移 ± 5 nm'),false);
 for(const candidate of ['行程 +0.250 μm，偏移 ±5 nm','行程 0.250 μm，偏移 ±5 nm','行程 ±0.250 mm，偏移 ±5 nm','行程 ±0.25 μm，偏移 ±5 nm','行程 ±0.250 μm，偏移 ±6 nm'])
  assert.equal(printedMeasurementConflict(source,candidate),true,candidate);
 for(const unverified of ['± 3.2 nm before cleaning','± 5','± ± 5 nm','± -5 nm','±\n5 nm','5±'])assert.equal(isStandalonePrintedNotation(unverified),false,unverified);
});
