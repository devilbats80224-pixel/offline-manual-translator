import test from 'node:test';import assert from 'node:assert/strict';
import {hostNativePhaseObserver} from '../src/pdf-native-host-observation.mjs';
test('same-host phase observations are bounded fixed names, never text or data',()=>{
 const observed=[],note=hostNativePhaseObserver(x=>observed.push(x));
 for(const phase of ['host-observed-mismatch','source text','host-admitted','host-admitted','host-original-reopened','host-original-mismatch','host-source-bound','host-omission-proved','host-candidate-composed','host-final-readback-proved','host-scales-proved','host-fractional-proved','host-candidate-matched','host-stage-painted','host-stage-adopted'])note(phase);
 assert.equal(observed.length,13);assert.equal(observed.at(-1),'host-stage-adopted');assert.ok(!observed.includes('source text'));
 assert.doesNotThrow(()=>hostNativePhaseObserver(()=>{throw new Error('observer unavailable')})('host-admitted'));
});
