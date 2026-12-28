import test from 'node:test';import assert from 'node:assert/strict';
import {modelInputForOwnedSource} from '../src/source-semantic-group.mjs';
test('native segment engine receives complete owner without old character split or duplicate planning',()=>{
 const source='Before replacing the pump, '+('verify the mounting surface and record the measured value, '.repeat(22))+'then retain the model CEE-200 assembly with a 5 mm gap';
 let old=0;const legacy=()=>{old++;return [source.slice(0,550),source.slice(550)];};
 const packed=modelInputForOwnedSource(source,legacy,true);assert.equal(old,0);assert.deepEqual(packed,[source]);assert.equal(Object.isFrozen(packed),true);assert.ok(source.length>550);
 assert.equal(modelInputForOwnedSource(source,legacy,false).length,2);assert.equal(old,1);
});
