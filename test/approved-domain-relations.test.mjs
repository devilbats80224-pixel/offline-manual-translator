import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed,verifySavedProcedure} from '../src/core.mjs';
const terms=parseGlossary(glossarySeed);
const noModel=()=>{throw Error('approved relation must use its reusable translation')};
const cases=[
 ['that the cassette is properly seated. The loader and receiver stations will be labeled and may occasionally vary.','晶圓盒已正確就位。裝載站與接收站會標示名稱，位置有時會有所不同。',['6.3.1 Lift the cover to the loader and place the cassette of wafers on the stage. Make sure']],
 ['6.4.5 The Control Mode may be set to W or C. A setting of C will expose all of the wafers in the cassette. A setting of W will only expose the number of wafers that you specify.','6.4.5 控制模式（Control Mode）可設為 W 或 C。設為 C 時，會曝光晶圓盒內的所有晶圓；設為 W 時，只會曝光指定數量的晶圓。'],
 ['19. In Wafer>Control Handler select Return all wafers to cassette.','19. 在 Wafer > Control Handler（晶圓 > 搬送控制）中，選擇 Return all wafers to cassette（將所有晶圓移回晶圓盒）。'],
 ['(#1 is at the bottom of the cassette near the H-Bar) and then Source for Move.','（#1 位於晶圓盒底部靠近 H-Bar 的位置），接著選擇 Source for Move（移動來源）。',['6.11.5 Select Wafer, Monitor Wafers. On the lower left of the screen select your wafer,']],
 ['Ensure to inspect all areas throughout Cleantrack Coater to remove any visible dry photo resist flakes','確實檢查 Cleantrack Coater（塗佈機）的各處，清除所有肉眼可見的乾燥光阻碎屑。'],
 ['LAM 4520 OXIDE ETCHER','LAM 4520 氧化物蝕刻機'],
 ['LAM METAL ETCHER','LAM 金屬蝕刻機'],
 ['Fig 28: Complete initial scrub of Degas Heater and chamber with (1) 360 Grit Diamond ScrubPAD','圖 28：使用 1 片 360 Grit 鑽石研磨墊（Diamond ScrubPAD），完成 Degas Heater 與 Chamber 的初次刷洗。'],
 ['Fig 59: (2+) years of process buildup on lift ring','圖 59：升降環上累積 2+ 年的製程沉積物。'],
 ['THE MICROFIBER CHARACTERISTIC OF THE MiraWIPE® WILL APPEAR NOT TO ABSORB DI WATER. DI WATER MUST BE WORKED INTO THE TIGHT MICROFIBER IN ORDER TO SATURATE IT. THIS CHARACTERISTIC IS WHAT MAKES THE MiraWIPE® MORE EFFECTIVE IN REMOVING PARTICLES','MiraWIPE® 高纖無塵布的超細纖維很密，一開始看起來不太吸去離子水。要讓去離子水滲進纖維，直到整塊布完全浸透。也因為纖維這麼密，MiraWIPE® 高纖無塵布去除微粒的效果較好。']
];
test('approved corpus examples must be reusable whole-sentence results, not a model or stale draft',async()=>{
 for(const [source,expected,neighbors=[]] of cases){
  const opts={maintenanceContext:true,chamberScope:'fab:amat-endura-degas',nativePageLines:[...neighbors,source]};
  assert.equal((await renderText(source,terms,noModel,opts)).text,expected,source);
  assert.equal(await verifySavedProcedure(source,expected,terms,opts),true,source);
 }
});
test('same role accepts new step / numeric values from source, does not hardcode examples',async()=>{
 const examples=[
 ['21. In Wafer > Control Handler select Return all wafers to cassette.','21. 在 Wafer > Control Handler（晶圓 > 搬送控制）中，選擇 Return all wafers to cassette（將所有晶圓移回晶圓盒）。'],
 ['LAM 9400 METAL ETCHER','LAM 9400 金屬蝕刻機'],
 ['Fig 81: (5+) years of process buildup on the lift ring','圖 81：升降環上累積 5+ 年的製程沉積物。'],
 ['Fig 80: Complete initial scrub of Degas Heater and chamber with (2) 400 Grit Diamond ScrubPAD®','圖 80：使用 2 片 400 Grit 鑽石研磨墊（Diamond ScrubPAD®），完成 Degas Heater 與 Chamber 的初次刷洗。'],
 ['Ensure to inspect all areas throughout Cleantrack Coater to remove any visible dry photoresist flakes','確實檢查 Cleantrack Coater（塗佈機）的各處，清除所有肉眼可見的乾燥光阻碎屑。']
 ];
 for(const [source,expected] of examples)assert.equal((await renderText(source,terms,noModel)).text,expected,source);
});

import {readApprovedDomainRelation,refreshApprovedDomainReading,canonicalMiraWipeReading,withApprovedDomainTerms,cassetteRelation} from '../src/approved-domain-relations.mjs';
import {exactVerifiedEquipmentLabel} from '../src/verified-equipment-lexical-labels.mjs';
import {isReviewedCorrection,rememberCorrection} from '../src/translation-memory.mjs';
import {readFile} from 'node:fs/promises';
test('approved term selection is positive and local, not a universal cassette or cloth replacement',()=>{
 const wrong=new Map([['cassette','磁帶'],['mirawipe','紙巾'],['dry photoresist flakes','厚紙片']]);
 const wafer=['Wafer handling and transfer arm','Check cassette seating.'];
 assert.equal(withApprovedDomainTerms('Check cassette seating.',wrong,wafer).get('cassette'),'晶圓盒');
 assert.equal(withApprovedDomainTerms('Inspect the internal cassette in the reticle box.',wrong,wafer).get('cassette'),'光罩匣');
 assert.equal(exactVerifiedEquipmentLabel('Cassette',new Map(),['Reticle box: internal cassette','Cassette']),'光罩匣（Cassette）');
 assert.equal(withApprovedDomainTerms('Use a video cassette.',wrong,wafer).has('cassette'),false);
 assert.equal(cassetteRelation('Use a cassette tape.',wafer),null);
 assert.equal(withApprovedDomainTerms('MiraWIPE and dry photoresist flakes',wrong).get('mirawipe'),'高纖無塵布');
 assert.equal(withApprovedDomainTerms('MiraWIPE and dry photoresist flakes',wrong).get('dry photoresist flakes'),'乾燥光阻碎屑');
 assert.equal(wrong.get('cassette'),'磁帶');
 assert.equal(readApprovedDomainRelation('Ensure to inspect all areas throughout Cleantrack Coater to remove any visible wet photo resist flakes'),null);
 assert.equal(readApprovedDomainRelation('Fig 28: Complete initial scrub of Degas Heater and chamber without (1) 360 Grit Diamond ScrubPAD'),null);
});
test('existing model input pipeline receives only the approved technical role on the first call',async()=>{
 const examples=[
  ['Confirm the cassette has seated correctly.', ['Wafer handling','Confirm the cassette has seated correctly.'],new Map([['cassette','磁帶']]),'確認晶圓盒已正確就位。'],
  ['Inspect dry photoresist flakes.', [],new Map([['dry photoresist flakes','光片']]),'檢查乾燥光阻碎屑。'],
  ['Inspect the MiraWIPE®.', [],new Map([['mirawipe®','紙巾']]),'檢查MiraWIPE® 高纖無塵布。']
 ];
 for(const [source,nativePageLines,poisoned,expected] of examples){
  const calls=[];
  const result=await renderText(source,poisoned,input=>{
   calls.push(input);
   const token=input.match(/QZXMNAB\d{4}CDXZQ/u)?.[0];
   assert.ok(token,source);
   return (source.startsWith('Confirm')?'確認':'檢查')+token+(source.startsWith('Confirm')?'已正確就位':'')+'。';
  },{nativePageLines});
  assert.equal(result.text,expected,source);assert.equal(calls.length,1,source);
  assert.notEqual(result.untranslated,true);
 }
});
test('restored native and OCR readings reuse current relation instead of old English or wrong dictionary entry',async()=>{
 for(const [source,expected,neighbors=[]] of cases){
  assert.equal(refreshApprovedDomainReading(source,source,[...neighbors,source]),expected);
  assert.equal(refreshApprovedDomainReading(source,'舊的錯誤結果',[...neighbors,source]),expected);
 }
 const source='Compare the MiraWIPE® and a standard wiper.';
 const before='比較 MiraWIPE® 無塵擦拭布和一般擦拭布。';
 const expected='比較 MiraWIPE® 高纖無塵布和一般擦拭布。';
 assert.equal(refreshApprovedDomainReading(source,before),expected);
 assert.equal(canonicalMiraWipeReading('Compare the standard wiper.',before),before);
 assert.equal(canonicalMiraWipeReading('View https://example.com/MiraWIPE','https://example.com/MiraWIPE'), 'https://example.com/MiraWIPE');
 assert.equal(canonicalMiraWipeReading('MiraWIPE® large wiper','MiraWIPE® 大型無塵擦拭布'),'MiraWIPE® 大型高纖無塵布');
 const scope='fab:amat-endura-degas';
 const items=rememberCorrection([],{scope,source,translation:before});
 assert.equal(isReviewedCorrection(items,scope,source,expected),true);
 assert.equal(isReviewedCorrection(items,scope,source,expected.replace('一般擦拭布','棉棒')),false);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/async function resolveDraft[\s\S]*?domainReading[\s\S]*?const learned/u);
 assert.match(app,/const restoredContext[\s\S]*?refreshApprovedDomainReading[\s\S]*?u.put/u);
 assert.match(app,/let cached=partial[\s\S]*?revalidateChangedRepeatBody[\s\S]*?refreshApprovedDomainReading[\s\S]*?for\(const put of stagedPuts\)put\(\)[\s\S]*?result:revisedResults/u);
 assert.match(app,/async function translateImages[\s\S]*?domainReading[\s\S]*?await renderText/u);
});

test('split fragments do not borrow a remote, missing, duplicate or mixed source relationship',()=>{
 const prefix='3. For 6-inch wafer processing: simply place the wafers in the cassette, no pre load wafer orientation is';
 assert.equal(readApprovedDomainRelation('required.',[prefix,'required.']),'不需要先對準方向。');
 for(const lines of [[prefix,'Pressure is','required.'],[prefix,'required.','Pressure is','required.'],[prefix],[prefix,'other row']])
  assert.equal(readApprovedDomainRelation('required.',lines),null);
 const detail='that the cassette is properly seated. The loader and receiver stations will be labeled and may occasionally vary.';
 const loading='6.3.1 Lift the cover to the loader and place the cassette of wafers on the stage. Make sure';
 assert.equal(readApprovedDomainRelation(detail,[loading,detail]),'晶圓盒已正確就位。裝載站與接收站會標示名稱，位置有時會有所不同。');
 assert.equal(readApprovedDomainRelation(detail,[loading,'Inspect the reticle box.',detail]),null);
 assert.equal(cassetteRelation('Inspect the cassette.',['wafer handling','Reticle box: internal cassette','Inspect the cassette.']),null);
 assert.equal(cassetteRelation('Inspect the cassette.',['wafer handling']),null);
 assert.equal(refreshApprovedDomainReading('required.','需要。',[prefix,'Pressure is','required.']),'需要。');
});


test('actual raised cleaning temperature role retains printed number and C only with full local maintenance clause',async()=>{
 const before='based ScrubPAD with an UltraSOLV® HT4540S-10 SIC-based, slitted ScrubPAD to clean the lid, lip and walls of the chamber. Since the chamber is normally cleaned at 65',after='then it is best to immediately wipe the recently scrubbed areas with the back of the ScrubPAD or an UltraSOLV® HT4790 Wiper, as to prevent re-adhesion to the chamber.',rows=[before,'o','C,',after];
 for(const [source,expected] of [['o','°'],['C,','C，']]){assert.equal(readApprovedDomainRelation(source,rows),expected);
  assert.equal(readApprovedDomainRelation(source,[...rows,source]),null);assert.equal(readApprovedDomainRelation(source,rows.slice(0,3)),null);assert.equal(readApprovedDomainRelation(source,[before,'o','C,','unrelated']),null);assert.equal(readApprovedDomainRelation(source,[before.replace('normally cleaned at 65','serial number 65'),'o','C,',after]),null);}
 assert.equal(readApprovedDomainRelation('o',rows.map(v=>v===before?before.replace('65','75'):v)),'°');
});
