import test from 'node:test';
import assert from 'node:assert/strict';
import {captureOrdinaryAdaptiveSourceBytes,prepareOrdinaryPrimaryAdaptiveSource} from '../src/native-ordinary-primary-adaptive-source.mjs';

test('ordinary adaptive source byte lease rejects own accessor without dispatch',()=>{
 const source=new Uint8Array(20);let calls=0;
 Object.defineProperty(source,'length',{get(){calls++;return 20;}});
 assert.equal(captureOrdinaryAdaptiveSourceBytes(source),null);assert.equal(calls,0);
});
test('ordinary adaptive source byte lease rejects observed source mutation permanently',()=>{
 const source=new Uint8Array(20).fill(3),lease=captureOrdinaryAdaptiveSourceBytes(source);
 assert.ok(lease?.current());const copy=lease.read();assert.deepEqual(copy,source);
 copy[1]=7;assert.ok(lease.current());assert.equal(lease.read()[1],3);
 source[2]=4;assert.equal(lease.current(),false);source[2]=3;
 assert.equal(lease.current(),false);assert.equal(lease.read(),null);
});
test('ordinary adaptive source byte lease rejects late own aliases without dispatch or ABA',()=>{
 const source=new Uint8Array(new ArrayBuffer(33),1,20).fill(3),lease=captureOrdinaryAdaptiveSourceBytes(source);
 assert.ok(lease?.current());assert.equal(lease.read()[0],3);let calls=0;
 Object.defineProperty(source,'slice',{configurable:true,get(){calls++;return Uint8Array.prototype.slice;}});
 assert.equal(lease.current(),false);delete source.slice;
 assert.equal(lease.current(),false);assert.equal(lease.read(),null);assert.equal(calls,0);
});

test('ordinary adaptive source snapshots before first caller current or document read',async()=>{
 const source=new Uint8Array(20).fill(3);source[0]=4;let currentCalls=0,docReads=0,opens=0;
 const section={p:1,view:{rotation:0}},doc={get sections(){docReads++;return [section];}};
 const result=await prepareOrdinaryPrimaryAdaptiveSource({source,doc,section,ordinal:0,OPS:{},open(){opens++;throw Error('unexpected open');},current(){currentCalls++;source[0]=3;return true;}});
 assert.equal(result,null);assert.equal(currentCalls,1);assert.equal(docReads,0);assert.equal(opens,0);
});
