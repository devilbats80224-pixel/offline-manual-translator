import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';

test('figure caption keeps observed light moisture, typed liner and trade name, without inventing liquid',async()=>{
 const source='Figure 42b: Lightly dampened UltraSOLV™ sponge wiping down a chamber liner.';
 const result=await renderText(source,new Map(),async()=>assert.fail('known caption calls no model'));
 assert.equal(result.text,'圖 42b：圖示為用稍微沾濕的無塵清潔海綿（UltraSOLV™）擦拭 Chamber 內襯。');
 assert.equal(result.review,false);
 assert.notEqual(result.untranslated,true);
});
test('damp sponge caption delegates unverified liquids, tools, targets, action and conditions',()=>{
 for(const source of [
  'Water-dampened UltraSOLV Sponge wiping down a chamber liner',
  'Lightly dampened UltraSOLV Wiper wiping down a chamber liner',
  'Lightly dampened UltraSOLV Sponge wiping down a chamber wall',
  'Lightly dampened UltraSOLV Sponge scrubbing a chamber liner',
  'Lightly dampened UltraSOLV Sponge wiping down a chamber liner for 15 s',
  'Lightly dampened UltraSOLV Sponge wiping down a chamber liner with IPA',
 ])assert.equal(readCleaningCaption(source),null);
});
