import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decodePackedResource,packedResources,splitPackedBytes} from '../src/packed-resource.mjs';
const decode=s=>Uint8Array.from(Buffer.from(s,'base64'));
const legacy=s=>({dataset:{resource:'legacy'},textContent:Buffer.from(s).toString('base64')});
const bytes=Buffer.alloc(1536*1024+7,189);
bytes[0]=79;bytes[bytes.length-1]=23;
const nodes=splitPackedBytes(bytes).map((chunk,i)=>({dataset:{resource:'model',resourceIndex:String(i),resourceBytes:String(bytes.length)},textContent:chunk.toString('base64')}));
test('exact two-part bytes and legacy resources work in the same DOM order',()=>{
 const groups=packedResources([nodes[0],legacy('abc'),nodes[1]]);
 assert.equal(nodes[0].textContent.length,2*1024*1024);
 assert.deepEqual(Buffer.from(decodePackedResource(groups.get('model'),decode)),bytes);
 assert.equal(Buffer.from(decodePackedResource(groups.get('legacy'),decode)).toString(),'abc');
});
test('missing, duplicated, reordered or malformed chunks reject instead of decoding silently',()=>{
 for(const wrong of [[],nodes.slice(1),[nodes[0]],[nodes[0],nodes[0]],nodes.toReversed(),
 [nodes[0],{...nodes[1],textContent:nodes[1].textContent.slice(1)}],[legacy('abc'),legacy('def')]]){
  assert.throws(()=>decodePackedResource(wrong,decode));
 }
});
test('complete installed packed resource beyond old 160MiB has exact ordered chunks, not a guessed allocation size',()=>{
 const chunk=1536*1024,total=161*1024*1024,count=Math.ceil(total/chunk),full='A'.repeat(4*chunk/3),tail=total%chunk||chunk;
 const parts=Array.from({length:count},(_,i)=>({dataset:{resource:'large',resourceIndex:String(i),resourceBytes:String(total)},textContent:i===count-1?'A'.repeat(4*Math.ceil(tail/3)):full}));
 const materialized=decodePackedResource(parts,s=>new Uint8Array(s===full?chunk:tail));assert.equal(materialized.byteLength,total);assert.equal(materialized[total-1],0);
 // A claimed size/ordering disagreement is rejected before decoding any
 // chunk; the native allocator is not called to test unproved input.
 let calls=0;const invalid=[...parts];
 invalid[invalid.length-1]={...invalid.at(-1),dataset:{...invalid.at(-1).dataset,resourceIndex:'0'}};
 assert.throws(()=>decodePackedResource(invalid,()=>{calls++;return new Uint8Array()}));assert.equal(calls,0);
});
