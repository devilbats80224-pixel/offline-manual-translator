import test from 'node:test';
import assert from 'node:assert/strict';
import {readCleaningCaption} from '../src/supply-labels.mjs';
import {renderText, parseGlossary, glossarySeed} from '../src/core.mjs';

test('known wetting caption preserves typed fluid and a synthetic SKU without invoking the model', async()=>{
  const terms=parseGlossary(glossarySeed);
  const noModel=()=>{throw new Error('closed caption must not invoke model');};
  const target=await renderText('Fig 91: Dampening ZZ123-7 UltraSOLV® Sponge with IPA.',terms,noModel);
  assert.match(target.text,/^圖 91：圖示為用異丙醇.*沾濕.*ZZ123-7.*海綿.*UltraSOLV®.*。$/u);
  assert.match(readCleaningCaption('Dampening an UltraSOLV™ Sponge with UPW'),/超純水.*沾濕.*UltraSOLV™/u);
});

test('closed wetting matcher does not reinterpret fluids, quantities, actions, or unknown items',()=>{
  for(const text of [
    'Dampening an UltraSOLV™ Sponge with water',
    'Dampening an UltraSOLV™ Sponge with 5 mL of IPA',
    'Dampening an UltraSOLV™ Sponge with IPA and then cleansing the plate',
    'Saturating an UltraSOLV™ Sponge with IPA',
    'Dampening an unknown brush with IPA',
  ]) assert.equal(readCleaningCaption(text),null,text);
});
