import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';

test('caption preserves numbered address, moisture, tool, removal object and original chamber identity',async()=>{
 const r=await renderText('Fig 2 & 3: Dampened UltraSOLV® Sponge wiping off deposition from DPS® Chamber',new Map(),()=>assert.fail('verified closed caption needs no model'));
 assert.match(r.text,/^圖 2、3：圖示為用沾濕的.*UltraSOLV®.*擦去 DPS® 腔室上的沉積物。$/u);
 assert.doesNotMatch(r.text,/異丙醇|去離子水/u);
});
test('generalizes known tool and loose residue; refuses incomplete, reversed and novel qualifiers',()=>{
 assert.match(readCleaningCaption('HT4754 UltraSOLV® Sponge wiping away loose residue from the lift ring'),/HT4754 .*升降環.*鬆動的殘留物/u);
 for(const s of ['UltraSOLV® Sponge wiping off deposition from','UltraSOLV® Sponge not removing deposition from DPS® Chamber','UltraSOLV® Sponge removing deposition from DPS® Chamber before isolation','DPS® Chamber removing loose deposition from UltraSOLV® Sponge','UltraSOLV® Sponge wiping off deposition into DPS® Chamber']){
  assert.equal(readCleaningCaption(s),null,s);
 }
});
