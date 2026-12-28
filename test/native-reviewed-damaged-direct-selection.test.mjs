import test from 'node:test';import assert from 'node:assert/strict';
import {closedTelDirectSelection} from './native-reviewed-damaged-current-source-core.mjs';
test('closed TEL multi Preview uses all six reviewed non-dark-fill pages, allows only selected p2 Save when explicitly opted in',()=>{
 assert.deepEqual(closedTelDirectSelection(null,true,false),[2,4,6,3,5,7]);assert.deepEqual(closedTelDirectSelection(null,true,true),[2,4,6,3,5,7]);assert.deepEqual(closedTelDirectSelection(2,false,true),[2]);assert.deepEqual(closedTelDirectSelection(2,false,false),[2]);assert.equal(closedTelDirectSelection(null,false,false),null);
 for(const args of [[1,false,false],[7,false,false],[2,true,false],[null,false,true],[null,'true',false],[2,false,'1']])assert.throws(()=>closedTelDirectSelection(...args));
});
test('held-five scope skips previously verified p4 and does not widen selected Save',()=>{
 assert.deepEqual(closedTelDirectSelection(null,true,false,true),[2,6,3,5,7]);assert.deepEqual(closedTelDirectSelection(null,true,true,true),[2,6,3,5,7]);
 for(const args of [[null,false,false,true],[2,false,true,true],[null,true,false,"true"],[4,true,true,true]])assert.throws(()=>closedTelDirectSelection(...args));
});
test('fresh p5-only direct proof cannot trigger Save or revisit other reviewed pages',()=>{
 assert.deepEqual(closedTelDirectSelection(null,true,false,false,true),[5]);
 for(const args of [[null,true,true,false,true],[null,true,false,true,true],[2,false,false,false,true],[null,true,false,false,"true"]])assert.throws(()=>closedTelDirectSelection(...args));
});
test('fresh p1-only source current colored owner proof is isolated from previous passed pages and Save',()=>{
 assert.deepEqual(closedTelDirectSelection(null,true,false,false,false,true),[1]);for(const args of [[null,true,true,false,false,true],[null,true,false,true,false,true],[null,true,false,false,true,true],[2,false,false,false,false,true]])assert.throws(()=>closedTelDirectSelection(...args));
});
