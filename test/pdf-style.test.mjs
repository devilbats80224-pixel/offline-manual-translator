import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfInk, pdfFontTraits} from '../src/pdf-style.mjs';
const pack=arr=>new Uint8ClampedArray(arr.flatMap(rgb=>[...rgb,255]));
test('blue ink remains blue over its original yellow backing',()=>{
 const yellow=[255,240,27],blue=[0,95,175];
 const before=pack([yellow,blue,blue,[30,111,157],yellow,yellow]);
 const textFree=pack(Array(6).fill(yellow));
 assert.equal(pdfInk(before,textFree),'rgb(0, 95, 175)');
 assert.deepEqual([...textFree], [...pack(Array(6).fill(yellow))]);
});
test('cannot flatten two equally strong text colors or infer text when nothing was seen',()=>{
 const white=[255,255,255],blue=[0,95,175],red=[198,0,13];
 assert.equal(pdfInk(pack([white,blue,blue,red,red]),pack(Array(5).fill(white))),null);
 assert.equal(pdfInk(pack([white,white]),pack([white,white])),null);
});
test('explicit font appearance keeps bold and italic separately',()=>{
 assert.deepEqual(pdfFontTraits({name:'Arial-BoldItalicMT'}),{bold:true,italic:true});
 assert.deepEqual(pdfFontTraits({name:'Humanist-Oblique'}),{bold:false,italic:true});
});
