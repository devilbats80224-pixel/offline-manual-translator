import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canRetryBlankRaster} from '../src/pdf-blank-raster-retry.mjs';
const source='7. Check valve VX-120 at 17.5 °C; maintain ≥ 2 PSI.';
const translation='7. 在 17.5 °C 檢查閥門 VX-120；維持 ≥ 2 PSI。';
const frame=[12,4,32,9];
const blank=()=>new Uint8ClampedArray(20*5*4).fill(255);
const text=()=>{const a=blank();for(let i=6;i<17;i++)a.set([5,20,10,255],4*i);return a;};
const options=(extra={})=>({source,translation,sourceUnit:'6:4',candidateUnit:'6:4',sourceBox:frame,candidateBox:[...frame],before:text(),background:blank(),verifiedSpan:true,isolated:true,attempt:0,...extra});
test('one same-region retry is safe only when raster under original glyphs is proven fully white',()=>{
 assert.equal(canRetryBlankRaster(options()),true);
 const photo=blank();photo[130]=254;
 const alpha=blank();alpha[71]=254;
 for(const malformed of [{background:photo},{background:alpha},{before:blank()},{background:new Uint8Array(4)},{isolated:false},{verifiedSpan:false},{verifiedSpan:undefined},{candidateBox:[12,5,32,10]},{candidateUnit:'6:5'},{attempt:1}])
  assert.equal(canRetryBlankRaster(options(malformed)),false);
});
test('retry never invents or changes a SKU, number, measurement unit, or comparison symbol',()=>{
 for(const changed of [translation.replace('VX-120','VX-1200'),translation.replace('17.5','117.5'),translation.replace('°C','°F'),translation.replace('≥','≤'),translation.replace('PSI','MPa'),translation+' 3',translation.replace('7.','7、')])
  assert.equal(canRetryBlankRaster(options({translation:changed})),false,changed);
 assert.equal(canRetryBlankRaster(options({translation:source})),false);
});
