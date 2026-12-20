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
