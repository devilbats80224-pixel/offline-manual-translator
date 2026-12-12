import test from 'node:test';
import assert from 'node:assert/strict';
import {rememberCorrection,findCorrection,readCorrections,serializeCorrections,mergeCorrections} from '../src/translation-memory.mjs';
const en='Check the film on the cover.';
const zh='確認外蓋上的薄膜。';
test('confirmed corrections are exact, domain bound, and portable',()=>{
 const a=rememberCorrection([],{scope:'fab',source:en,translation:zh});
 assert.equal(findCorrection(a,'fab','  Check the film  on the cover.  '),zh);
 assert.equal(findCorrection(a,'litho',en),null);
 assert.equal(findCorrection(a,'fab','Check the film under the cover.'),null);
 assert.deepEqual(readCorrections(serializeCorrections(a)),a);
});
test('fresh imports cannot silently replace prior choices or accept reversed or partial operations',()=>{
 const local=rememberCorrection([],{scope:'fab',source:en,translation:zh});
 const incoming=rememberCorrection([],{scope:'fab',source:en,translation:'檢查蓋上的薄膜。'});
 assert.equal(findCorrection(mergeCorrections(local,incoming),'fab',en),zh);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Load the wafer into the chamber.',translation:'把晶圓從腔室卸載。'}),/核對/u);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Wait 5 minutes before opening the shield.',translation:'等 50 分鐘再打開遮罩。'}),/核對/u);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Target',translation:'標靶'}),/詞庫/u);
});
test('cannot remember a reversed cleaner/cloth action as approved',()=>{
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Apply the cleaner to the cloth.',translation:'把擦拭布塗在清潔劑上。'}),/核對/u);
});
