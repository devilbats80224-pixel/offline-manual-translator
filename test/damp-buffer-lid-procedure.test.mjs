import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readProcedureZh} from '../src/procedure-zh.mjs';

test('distinct damp-media actions preserve role, measured extent, grade and reference',()=>{
 for(const [source,target] of [
  ['Using the dampened UltraSOLV® Sponge wipe down all areas throughout buffer lid','用沾濕的 UltraSOLV® 無塵清潔海綿擦拭緩衝區上蓋的所有區域。'],
  ['Continue to re-soak and dampen the UltraSOLV Sponge as needed','視需要再次浸泡並沾濕 UltraSOLV 無塵清潔海綿。'],
  ['With a dampened UltraSOLV® Sponge, wipe a 4” to 7” scrubbing area on the buffer lid','用沾濕的 UltraSOLV® 無塵清潔海綿擦拭緩衝區上蓋 4” 到 7” 刷洗區。'],
  ['Using a dampened 700 Grit Diamond ScrubPAD, scrub deposition from the moistened area on the buffer lid (See Fig 3a)','用沾濕的 700 Grit 鑽石研磨墊（Diamond ScrubPAD）刷除緩衝區上蓋已沾濕區域的沉積物（見圖 3a）。']
 ])assert.equal(readProcedureZh(source),target);
});
test('does not borrow liquid, dimensions, roles or instructions across clauses',()=>{
 for(const source of [
  'Using the dampened UltraSOLV Sponge, wipe down all areas throughout buffer base',
  'Continue to re-soak and dampen the UltraSOLV Sponge with IPA as necessary',
  'With a dampened UltraSOLV Sponge wipe a 7” to 4” scrubbing area on the buffer lid',
  'With a dampened UltraSOLV Sponge wipe a 4” to 7 cm scrubbing area on the buffer lid',
  'Using the dry 700 Grit Diamond ScrubPAD, scrub deposition from a dry area on buffer lid (See Fig 3a)',
  'Using the dampened 700 Grit Diamond ScrubPAD, scrub deposition from moistened area on buffer lid (See Fig 3a) before drying',
  'Do not use the dampened UltraSOLV Sponge to wipe down all areas throughout buffer lid'
 ])assert.equal(readProcedureZh(source),null);
});
