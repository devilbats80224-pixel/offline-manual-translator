import test from 'node:test';
import assert from 'node:assert/strict';
import {readScopedNativePlan} from '../src/pdf-native-scoped-literals.mjs';

test('counted inventory binds exact ID, outer quantity, optional inch length and inner unit count',()=>{
 const source='• (3) HT9120S-5 MiraWIPE® Wipers (15pc)';
 const canonical='• (3) HT9120S-5 高纖無塵布（MiraWIPE®） (15pc)';
 assert.ok(readScopedNativePlan({kind:'material',source,localized:canonical}));
 for(const localized of [
  canonical.replace('HT9120S-5','XHT9120S-5'),
  canonical.replace('HT9120S-5','HT9120S-51'),
  canonical.replace('HT9120S-5','HT9120S-5-1'),
  canonical.replace('(3)','(13)'),
  canonical.replace('15pc','115pc'),
  canonical.replace('15pc','15 mm'),
  canonical+' legacy English',
 ])assert.equal(readScopedNativePlan({kind:'material',source,localized}),null);
});

test('figure ID, grit, liquid and volume are role-bound and cannot be matched by substrings',()=>{
 const source='Fig 6: Dampened 280 grit diamond ScrubPAD®';
 const localized='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD®）。';
 assert.ok(readScopedNativePlan({kind:'caption',source,localized}));
 for(const change of [localized.replace('280','1280'),localized.replace('280','2800'),
  localized.replace('圖 6','圖 16'), localized+' Dampened',localized.replace('ScrubPAD®','ScrubPAD2®')]){
  assert.equal(readScopedNativePlan({kind:'caption',source,localized:change}),null);
 }
 const bath='Fig 6: 360 grit diamond ScrubPAD® and UltraSOLV® sponge in 1 liter DI water';
 const translated='圖 6：1 公升去離子水中的 360 Grit 鑽石研磨墊（ScrubPAD®）和無塵清潔海綿（UltraSOLV®）。';
 assert.ok(readScopedNativePlan({kind:'caption',source:bath,localized:translated}));
 for(const change of [translated.replace('360 Grit','360 號'),translated.replace('1 公升','2 公升'),translated.replace('去離子水','自來水'),translated.replace('1 公升','1 毫升')]){
  assert.equal(readScopedNativePlan({kind:'caption',source:bath,localized:change}),null);
 }
});

test('an angled consumable keeps the printed decimal/inch marker and the angle in compact native material output',()=>{
 const source='• (1) HT9120-6 5.5” UltraSOLV® Swab with angle';
 const localized='• (1) HT9120-6 5.5” 無塵泡棉清潔棉棒（斜角型）';
 const plan=readScopedNativePlan({kind:'material',source,localized});
 assert.deepEqual(plan?.literals,{count:'(1)',sku:'HT9120-6',length:'5.5”',pack:null,angled:true});
 for(const wrong of [localized.replace('5.5','15.5'),localized.replace('”','"'),localized.replace('（斜角型）','')]){
  assert.equal(readScopedNativePlan({kind:'material',source,localized:wrong}),null);
 }
});

test('the painted damp-pad caption is exactly the approved searchable native payload',async()=>{
 const {renderText}=await import('../src/core.mjs');
 const {scopedNativeApprovedReading}=await import('../src/pdf-native-scoped-literals.mjs');
 const originals=['Fig 27: Dampened 720 Grit Diamond ScrubPAD','Figure 28b: Lightly dampened 420 grit Diamond ScrubPAD™.'];
 for(const source of originals){
  const displayed=await renderText(source,new Map(),async()=>assert.fail('approved caption used inference'));
  const reviewed=scopedNativeApprovedReading(source);
  assert.ok(reviewed);
  assert.equal(displayed.text,reviewed.target);
  assert.match(displayed.text,/沾濕的 \d+ [Gg]rit 鑽石研磨墊（Diamond ScrubPAD[™]?）/u);
  assert.ok(readScopedNativePlan({kind:'caption',source,localized:displayed.text}));
  for(const altered of [displayed.text.replace('鑽石研磨墊','普通抹布'),displayed.text.replace(/ [Gg]rit/u,' 號'),
    displayed.text.replace(/(?<=的 )\d+/u,'1720'),displayed.text+' Dampened'])assert.equal(readScopedNativePlan({kind:'caption',source,localized:altered}),null);
 }
});
