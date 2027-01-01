import test from 'node:test';import assert from 'node:assert/strict';import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const s='Viewing the wafer resting on the stage, a key on the left side of the die has a negative X Key Offset value, while a key on the right side of the die has a positive X key offset.';
const t='從載台上的晶圓來看，晶粒左側的對準標記具有負 X Key Offset（X 方向 Key 偏移）值，而右側的對準標記則具有正 X Key Offset 值。';
test('left/right GCA key offset contrast preserves opposing signs without imposing simultaneity',()=>{
 assert.equal(conditionScreen(s,t),true);
 for(const v of [t.replace('負 X','正 X'),t.replace('正 X Key Offset 值','負 X Key Offset 值'),t.replace('晶粒左側','晶粒右側'),t.replace('右側的對準標記則具有正 X Key Offset 值','右側的對準標記則具有正 Y Key Offset 值'),t.replace('晶粒左側','晶粒右側').replace('而右側','而左側')])assert.equal(conditionScreen(s,v),false);
});
