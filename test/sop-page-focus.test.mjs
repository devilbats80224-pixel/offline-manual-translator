import test from 'node:test';
import assert from 'node:assert/strict';
import {sopFocusPageSpan} from '../src/sop-page-focus.mjs';
test('cold focus starts and ends on the exact requested ordinal',()=>{
 assert.deepEqual(sopFocusPageSpan(2,18),{start:1,stop:2});
 assert.deepEqual(sopFocusPageSpan(18,18),{start:17,stop:18});
 for(const invalid of [0,1.5,19,'2',NaN])assert.equal(sopFocusPageSpan(invalid,18),null);
});
