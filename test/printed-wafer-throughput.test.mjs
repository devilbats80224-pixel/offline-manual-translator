import test from 'node:test';import assert from 'node:assert/strict';
import {explicitNumberUnitPairs} from '../src/operation-bindings.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const source='The test station processes over 275 wafers per hour at 40 nm.';
const target='測試機台的處理量超過 275 片晶圓/小時，規格為 40 nm。';
test('explicit nonconverted wafer throughput is one measured count rate, with exact order and printed values',()=>{
 assert.deepEqual(explicitNumberUnitPairs(source),[['275','wafer/h'],['40','nm']]);assert.deepEqual(explicitNumberUnitPairs(target),[['275','wafer/h'],['40','nm']]);
 assert.equal(printedNumericInvariant(source,target).exact,true);assert.equal(printedNumericInvariant(source,target).rawOrderMatch,true);assert.deepEqual(translationIssues(source,target),[]);
 assert.equal(printedNumericInvariant('Throughput is 1 wafer/hour.','處理量為 1 片晶圓／小時。').exact,true);
});
test('wafer rate cannot excuse changed numbers, time bases, bare counts, foreign nouns or compound chains',()=>{
 for(const candidate of [target.replace('275','276'),target.replace('小時','分鐘'),target.replace('片晶圓/小時','片晶圓'),target.replace('晶圓','玻璃'),target.replace('小時','小時/分鐘'),target.replace('275 片晶圓/小時，規格為 40 nm','40 nm，處理量為 275 片晶圓/小時')])assert.equal(printedNumericInvariant(source,candidate).exact,false);
 for(const text of ['275 wafers per minute','275 wafers per hour per chamber','275 wafers per hourly shift','275 chips per hour','275 片晶圓/小時/分鐘'])assert.notEqual(explicitNumberUnitPairs(text)[0]?.[1],'wafer/h');
 assert.deepEqual(explicitNumberUnitPairs('275 wafers'),[]);assert.deepEqual(explicitNumberUnitPairs('275 片晶圓'),[]);
});
