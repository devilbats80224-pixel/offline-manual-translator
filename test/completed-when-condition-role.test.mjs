import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('completed When conditions accept faithful first-clause 後 but not loss, reversal, or an unrelated condition',()=>{
 const valid=[
  ['When finished with turbo pump chamber, inspect the area.','完成渦輪泵腔室作業後，檢查該區域。'],
  ['When roughing up XGEN Chamber is complete, inspect the surface.','完成 XGEN 腔室表面粗化後，檢查表面。'],
  ['When deposition has been sufficiently removed throughout the entire chamber assembly, inspect the area.','整個腔室組件的沉積物已充分去除後，檢查該區域。']
 ];
 for(const [source,target] of valid)assert.equal(conditionScreen(source,target),true);
 assert.equal(conditionScreen(valid[0][0],'完成渦輪泵腔室作業前，檢查該區域。'),false);
 assert.equal(conditionScreen(valid[0][0],'檢查該區域，完成渦輪泵腔室作業後。'),false);
 assert.equal(conditionScreen(valid[0][0],'完成腔室作業後，檢查該區域。'),false);
 assert.equal(conditionScreen(valid[0][0],'完成渦輪泵腔室校正後，檢查該區域。'),false);
 assert.equal(conditionScreen('When finished with chamber, inspect the area.','完成腔室校正後，檢查該區域。'),false);
 assert.equal(conditionScreen('When finished with chamber, inspect the area.','完成腔室作業後，檢查該區域。'),true);
 assert.equal(conditionScreen('When finished with cleaning the chamber, inspect the area.','完成腔室清潔後，檢查該區域。'),true);
 assert.equal(conditionScreen(valid[1][0],'完成 XGEN 腔室作業後，檢查表面。'),false);
 assert.equal(conditionScreen(valid[1][0],'完成腔室表面粗化後，檢查表面。'),false);
 assert.equal(conditionScreen(valid[1][0],'完成 XGEN2 腔室表面粗化後，檢查表面。'),false);
 assert.equal(conditionScreen('When cleaning XGEN Chamber is complete, inspect the area.','完成 XGEN 腔室表面粗化後，檢查該區域。'),false);
 assert.equal(conditionScreen('When calibration is complete, inspect the area.','完成清潔後，檢查該區域。'),false);
 assert.equal(conditionScreen(valid[1][0],'XGEN 腔室表面尚未完成粗化後，檢查表面。'),false);
 assert.equal(conditionScreen(valid[2][0],'整個腔室組件的沉積物已去除後，檢查該區域。'),false);
 assert.equal(conditionScreen(valid[2][0],'沉積物已充分去除後，檢查該區域。'),false);
 assert.equal(conditionScreen(valid[2][0],'整個腔室的沉積物已充分去除後，檢查該區域。'),false);
 assert.equal(conditionScreen('When the temperature rises, inspect the area.','完成腔室作業後，檢查該區域。'),false);
 assert.equal(conditionScreen('While the light is blinking, inspect it.','完成檢查後，確認燈號。'),false);
 assert.equal(conditionScreen('When the temperature rises, inspect the area.','當溫度升高時，檢查該區域。'),true);
 assert.equal(conditionScreen('Before inspecting, close the lid.','檢查前關閉上蓋。'),true);
});
