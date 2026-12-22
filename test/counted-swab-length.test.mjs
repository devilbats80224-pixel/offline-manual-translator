import test from 'node:test';
import assert from 'node:assert/strict';
import {readSupplyLabel} from '../src/supply-labels.mjs';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
test('counted foam cleaning swabs retain length notation, SKU and angle without inference',async()=>{
  const parts=parseGlossary(glossarySeed);
  const model=()=>{throw Error('unexpected model');};
  assert.equal((await renderText('• (2) XY1234-9 7\u2033 UltraSOLV™ Swabs',parts,model)).text,'• (2) XY1234-9 7\u2033 無塵泡棉清潔棉棒（UltraSOLV™ Swabs）');
  assert.equal(readSupplyLabel('● (3) ZZ9876-4 6.5” UltraSOLV® Swab with angle'),'● (3) ZZ9876-4 6.5” 無塵泡棉清潔棉棒（UltraSOLV® Swab，斜角型）');
});
test('counted swab rule does not infer different products, units or shapes',()=>{
  for(const row of ['• (2) XY1234-9 7 mm UltraSOLV™ Swabs','• (2) XY1234-9 7" UltraSOLV™ Sponge with angle','• (2) XY1234-9 7" UltraSOLV™ Swabs with 45 degree angle','• (2) XY1234-9 7" UltraSOLV™ Swabs or reuse'])assert.equal(readSupplyLabel(row),null);
});
test('counted wipe and swab packages preserve independent quantity and package size',async()=>{
 const model=()=>{throw Error('unexpected model');};
 const parts=parseGlossary(glossarySeed);
 assert.equal((await renderText('• (2) AB2345-6 MiraWIPE® Wipers (15pc)',parts,model)).text,'• (2) AB2345-6 高纖無塵布（MiraWIPE®） (15pc)');
 assert.equal(readSupplyLabel('• (3) XY4321-7 7” MiraSWAB™ (20pc)'),'• (3) XY4321-7 7” 超細纖維無塵清潔棉棒（MiraSWAB™） (20pc)');
 assert.equal(readSupplyLabel('• (4) AB2345-6 MiraSWABS® Swabs (8pc)'),'• (4) AB2345-6 超細纖維無塵清潔棉棒（MiraSWABS®） (8pc)');
});
test('package labels refuse mixed roles, substituted units, and operational instructions',()=>{
 for(const row of ['• (1) AB2345-6 MiraWIPE® Swabs (15pc)','• (2) AB2345-6 MiraSWAB™ Wipers (15pc)','• (2) AB2345-6 MiraWIPE® (15mm)','• (2) AB2345-6 MiraWIPE® (15pc) use with IPA','• (2) AB2345-6 7 mm MiraSWAB™ (15pc)'])assert.equal(readSupplyLabel(row),null);
});
