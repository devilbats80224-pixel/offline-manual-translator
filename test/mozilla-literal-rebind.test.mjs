import test from 'node:test';import assert from 'node:assert/strict';
import {rebindMozillaPrintedUnits} from '../src/mozilla-literal-rebind.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const source='Before replacing the motor, verify pressure is below 12 kPa and install CEE-200 with a 5 mm gap';
const target='更換馬達之前，確認壓力低於12kPa，並安裝CEE-200，間隙5毫米';
test('only same actual complete quantity vector can restore exact printed wording',()=>{
 const fixed=rebindMozillaPrintedUnits(source,target);assert.equal(fixed,'更換馬達之前，確認壓力低於12 kPa，並安裝CEE-200，間隙5 mm');assert.equal(printedNumericInvariant(source,fixed).exact,true);
 for(const bad of [target.replace('12kPa','12Pa'),target.replace('5毫米','6毫米'),target.replace('5毫米','5厘米'),target.replace('CEE-200','CEE-201'),target.replace('5毫米','5毫米，7毫米'),target.replace('12kPa','5毫米').replace('間隙5毫米','間隙12kPa')])assert.equal(rebindMozillaPrintedUnits(source,bad),bad);
});
