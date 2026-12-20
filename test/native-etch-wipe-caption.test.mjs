import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';
test('a typed sponge-wipe photo caption translates an observation without adding liquid or instructions',async()=>{
 const source='Figure 21c: UltraSOLV™ sponge wiping down the Oxide Etch Chamber.';
 const result=await renderText(source,new Map(),async()=>assert.fail('closed caption should not use model'));
 assert.equal(result.text,'圖 21c：圖示為用無塵清潔海綿（UltraSOLV™）擦拭氧化物蝕刻 Chamber。');
});
test('a similar caption does not replace tool, material, location or inferred moisture',()=>{
 for(const source of ['UltraSOLV Sponge wiping the lower chamber wall','UltraSOLV Wiper wiping the Oxide ETCH Chamber',
  'Wet UltraSOLV Sponge wiping the Oxide ETCH Chamber','UltraSOLV Sponge wiping the Plasma Clean Chamber',
  'UltraSOLV Sponge rinsing the Oxide ETCH Chamber','UltraSOLV Sponge wiping the Oxide ETCH Chamber after etching'])
   assert.equal(readCleaningCaption(source),null);
});
