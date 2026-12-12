import test from 'node:test';
import assert from 'node:assert/strict';
import {ocrCropCache} from '../src/ocr-crop-cache.mjs';
const image=(pixels,w=2,h=2)=>({data:new Uint8ClampedArray(pixels),width:w,height:h});
test('pixel-identical crops reuse same-mode OCR without sharing mutable boxes',async()=>{
 const c=ocrCropCache(),a=image([1,2,3,4]),b=image([1,2,3,5]);
 let count=0;
 const read=async()=>[{text:'NAME',bbox:{x0:0},confidence:++count}];
 const first=await c.read(a,11,read);first[0].bbox.x0=99;
 assert.equal((await c.read(a,11,read))[0].bbox.x0,0);
 await c.read(a,7,read);
 await c.read(b,11,read);
 await c.read(image([1,2,3,4],4,1),11,read);
 assert.equal(count,4);
 assert.deepEqual(c.stats(),{hits:1,misses:4});
});
test('cap and missing WebCrypto fall back to real OCR, including empty results',async()=>{
 const a=image([9,2,3,4]);
 let hits=0;
 const safe=ocrCropCache({maxEntries:1}), uncached=ocrCropCache({crypto:null});
 const read=async()=>{hits++;return [];};
 await safe.read(a,11,read);await safe.read(a,11,read);
 await safe.read(a,7,read);await safe.read(a,11,read);
 await uncached.read(a,11,read);await uncached.read(a,11,read);
 assert.equal(hits,4);
});
