import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';

test('descriptive wet sponge wiping preserves the typed etch target and moisture only',async()=>{
 const result=await renderText('Figure 36b: Lightly dampened UltraSOLV™ sponge wiping down the oxide etch Chamber.',new Map(),async()=>assert.fail('typed figure should not call model'));
 assert.equal(result.text,'圖 36b：圖示為用稍微沾濕的無塵清潔海綿（UltraSOLV™）擦拭氧化物蝕刻 Chamber。');
 assert.equal(result.review,false);
});
test('descriptive initial chamber wipe retains sequence without assigning liquid or etch type',async()=>{
 const result=await renderText('Figure 64: Lightly dampened UltraSOLV™ sponge initial wipe of the Chamber.',new Map(),async()=>assert.fail('typed figure should not call model'));
 assert.equal(result.text,'圖 64：圖示為用稍微沾濕的無塵清潔海綿（UltraSOLV™）第一次擦拭 Chamber。');
 assert.equal(result.review,false);
});
test('unbound liquids, materials, objects, actions and timing remain outside typed equipment grammar',()=>{
 for(const source of [
  'Water-dampened UltraSOLV Sponge wiping the metal etch Chamber',
  'Dampened UltraSOLV Wiper wiping the metal etch Chamber',
  'Dampened UltraSOLV Sponge wiping the metal etch Chamber cover',
  'Dampened UltraSOLV Sponge scrubbing the metal etch Chamber',
  'Dampened UltraSOLV Sponge initial wipe of the Chamber with IPA',
  'Dampened UltraSOLV Sponge final wipe of the Chamber',
  'Dampened UltraSOLV Sponge initial wipe of the Chamber for 30 s',
 ])assert.equal(readCleaningCaption(source),null);
});
