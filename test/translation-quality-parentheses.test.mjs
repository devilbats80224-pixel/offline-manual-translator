import test from 'node:test';
import assert from 'node:assert/strict';
import {translationIssues} from '../src/translation-quality.mjs';
import {screenReading,tryTargetRepair} from '../src/upload-coverage.mjs';
import {renderText} from '../src/core.mjs';
test('parentheses cannot hide complete English source clauses or conditions',()=>{
 for(const [source,target] of [
  ['Remove the cover and inspect the heater before use.','移除外蓋。（Remove the cover and inspect the heater before use.）'],
  ['Before replacing the filter, turn off the power supply.','更換濾網前 (turn off the power supply)。'],
  ['The chamber is ready after the interlock is confirmed.','腔室已就緒（The chamber is ready after the interlock is confirmed.）。'],
  ['Wipe the chamber before installing the shield.','擦拭腔室（before installing the shield）。'],
  ['Remove the cover.','移除外蓋（Remove the cover）。'],
  ['The note says "Remove the cover" before pressing the button.','按鈕操作前，備註（Remove the cover）。'],
  ['Confirm that the indicator is visible.','請確認（the indicator is visible）。'],
  ['Do not open the door until the interlock is ready.','不可開門（Do not open the door until the interlock is ready.）。'],
  ['Remove the cover and inspect the heater.','移除外蓋（Remove the cover\nand inspect the heater.）。'],
 ])for(const maintenance of [true,false])assert.ok(translationIssues(source,target,maintenance).includes('english-clause-left'),source);
});
test('genuine parenthesized glossary terms, printed IDs, acronym and named controls stay allowed',()=>{
 for(const [source,target] of [
  ['Use the AMAT Centura 5200 and the Point of Use Filter.','使用設備（AMAT Centura 5200）與使用點過濾器（Point of Use Filter）。'],
  ['Check HT174813PD and PVD before inspecting the chamber.','檢查料號（HT174813PD）及物理氣相沉積（PVD），再檢查腔室（Chamber）。'],
  ['Inspect the inlet and outlet of the chamber.','檢查腔室進出口（inlet and outlet of the chamber）。'],
  ['Use the clean room air filter.','使用無塵室空氣濾網（clean room air filter）。'],
  ['Wipe with DI water.','使用去離子水（DI water）擦拭。'],
  ['Press the "Remove the cover" button.','按下移除外蓋按鈕（Remove the cover）。'],
  ['Scope of work and place of use.','作業範圍（scope of work）與使用位置（place of use）。'],
  ['Inspect the Controller CAN Bus.','檢查控制器（Controller CAN Bus）。'],
 ])for(const maintenance of [true,false])assert.ok(!translationIssues(source,target,maintenance).includes('english-clause-left'),source);
});

test('actual upload screen refuses the parenthesized instruction, not the complete Chinese draft',()=>{
 const source='Remove the cover and inspect the heater before use.',bad='移除外蓋。（Remove the cover and inspect the heater before use.）',good='移除外蓋，並在使用前檢查加熱器。';
 for(const maintenance of [true,false]){
  assert.deepEqual(screenReading(source,bad,{maintenance}),{state:'quality-screen',issues:['english-clause-left']});
  assert.deepEqual(screenReading(source,good,{maintenance}),{state:'reading-screen-clear',issues:[]});
 }
});

test('actual core rejects the hidden English clause and existing bounded repair commits complete Chinese',async()=>{
 const source='The panel is visible with the indicator.',bad='面板可見。（The panel is visible with the indicator.）',good='面板與指示器清楚可見。';
 let calls=0,alternates=0;
 const draft=await renderText(source,new Map(),async()=>{calls++;return bad;},{maintenanceContext:true});
 assert.equal(calls,1);assert.equal(draft.untranslated,true);assert.equal(draft.text,source);assert.equal(draft.issue,'english-clause-left');
 const fixed=await tryTargetRepair({source,draft,maintenance:true,eligible:true,current:()=>true,
  alternate:async()=>{alternates++;return {text:good,issue:'native-sentence-draft'};},accept:()=>true});
 assert.equal(alternates,1);assert.equal(fixed.text,good);assert.equal(fixed.verifiedProcedure,false);
 assert.deepEqual(screenReading(source,fixed.text,{maintenance:true}),{state:'reading-screen-clear',issues:[]});
});
