import test from 'node:test';
import assert from 'node:assert/strict';
import {compactPdfHeading,readSupplyLabel} from '../src/supply-labels.mjs';
import {safeLabels} from '../src/core.mjs';

test('narrow bilingual fields keep the known meaning and a printed product mark without duplicating English',()=>{
 assert.equal(compactPdfHeading('Title: ASML Stepper',safeLabels('Title: ASML Stepper')),'名稱：ASML 步進式曝光機');
 assert.equal(compactPdfHeading('UltraSOLV® Sponge',readSupplyLabel('UltraSOLV® Sponge')),'UltraSOLV® 無塵海綿');
 assert.equal(compactPdfHeading('DI water','去離子水（DI water）'),'去離子水');
});

test('narrow markup cannot shorten an uncertain product, different machine, quantity or temperature',()=>{
 for(const [source,candidate] of [
  ['Title: ASML Stepper','名稱：ASML 步進式曝光機（Stepper），禁止啟動'],
  ['Title: TEL Stepper','名稱：ASML 步進式曝光機（Stepper）'],
  ['UltraSOLV® Sponge','無塵清潔海綿（UltraSOLV® Sponge） 2 片'],
  ['UltraSOLV® Sponge 2','無塵清潔海綿（UltraSOLV® Sponge）'],
  ['DI water at 40 °C','去離子水（DI water）'],
 ])assert.equal(compactPdfHeading(source,candidate),null,source);
});

test('compact BOM paint keeps localized function, printed count, exact SKU and trademark without an English generic noun',()=>{
 for(const [source,paint] of [
  ['(1) PEN-27 ScrubWRIGHT™ pen','(1) PEN-27 ScrubWRIGHT™ 研磨筆'],
  ['(2) US203-L UltraSOLV® Sponge','(2) US203-L UltraSOLV® 無塵清潔海綿'],
 ]){
  const resolved=readSupplyLabel(source);
  assert.equal(compactPdfHeading(source,resolved),paint);
  assert.equal(compactPdfHeading(source,resolved+' 3 支'),null);
  assert.equal(compactPdfHeading(source,resolved.replace(/^[^(]*\([12]\)/u,'(9)')),null);
 }
 assert.equal(compactPdfHeading('(1) PEN-27 ScrubWRIGHT™ pen and insert','(1) PEN-27 ScrubWRIGHT™ 研磨筆'),null);
});
