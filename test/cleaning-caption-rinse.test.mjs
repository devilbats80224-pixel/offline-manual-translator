import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';

test('a known consumable caption preserves both the consumable and before/after rinse role without asking a model',async()=>{
 const cases=[['Fig. 42a: HT4754 UltraSOLV® Sponge BEFORE the rinse','圖 42a：沖洗前的 HT4754 無塵清潔海綿（UltraSOLV® Sponge）'],
  ['Figure 9: UltraSOLV® Sponge after rinsing','圖 9：沖洗後的無塵清潔海綿（UltraSOLV® Sponge）']];
 let calls=0;
 for(const [source,target] of cases){
  const result=await renderText(source,parseGlossary(glossarySeed),async()=>{calls++;return '';});
  assert.equal(result.text,target);
  assert.equal(Boolean(result.untranslated),false);
 }
 assert.equal(calls,0);
 for(const text of [
  'unknown solvent after rinse','HT4790-5 UltraSOLV® Sponge after rinse','HT4754 UltraSOLV® Sponge after rinse with acid','HT4754 UltraSOLV® Sponge after rinse for 15 min',
  'HT4754 UltraSOLV® Sponge after cleaning','HT4754 UltraSOLV® Sponge after rinse or wipe','HT4754 UltraSOLV® Sponge not after rinse',
  'Rinse UltraSOLV® Sponge after completing clean','Valve until rinse','chlorinated disinfectant after rinse',
 ])assert.equal(readCleaningCaption(text),null,text);
});
