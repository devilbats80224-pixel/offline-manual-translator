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

test('known emphasis follows the corresponding translated words, not their old horizontal position',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const normal={bold:false,italic:false}, bold={bold:true,italic:false};
 const a=pdfEmphasisPlan([{text:'Using proper procedures and ',...normal},{text:'safety guidelines',...bold},{text:' prepare the tool',...normal}],'依正確程序及安全規範，備妥機台。');
 assert.equal(a.base.bold,false);
 assert.deepEqual(a.spans,[{target:'安全規範',bold:true,italic:false}]);
 assert.equal(pdfEmphasisPlan([{text:'Before work ',...normal},{text:'unknown emphasis',...bold}],'作業前確認。'),null);
});

test('figure prefixes and equipment part IDs keep their emphasis without making the whole translated line bold',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const norm={bold:false,italic:false};
 const a=pdfEmphasisPlan([{text:'Fig 1 & 2:',bold:true},{text:' Removing the heater lift ring',...norm}],'圖 1、2：拆下除氣加熱器的升降環。');
 assert.equal(a?.base.bold,false);
 assert.deepEqual(a?.spans,[{target:'圖 1、2：',bold:true,italic:false}]);
 const b=pdfEmphasisPlan([{text:'Use the cleaning supply ',...norm},{text:'HT9423',bold:true}],'使用 HT9423 防護墊。');
 assert.equal(b?.spans[0]?.target,'HT9423');
 assert.equal(pdfEmphasisPlan([{text:'Use the cleaning supply ',...norm},{text:'HT9423',bold:true}],'使用 HT9424 防護墊。'),null);
});
