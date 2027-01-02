import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('exact completed UI actions and downward/back-front maintenance directions admit equivalent natural Chinese only',()=>{
 for(const [source,target] of [
 ['Wipe top-to-bottom, back-to-front.','由上往下、由後往前擦拭。'],
 ['Click Exit when finished.','完成後，點選 Exit（離開）。'],
 ['Rotate MiniMOP Head down.','向下轉動 MiniMOP 拖把頭。']
 ])assert.equal(conditionScreen(source,target),true,source);
 for(const [source,target] of [
 ['Wipe top-to-bottom, back-to-front.','由上往下、由前往後擦拭。'],
 ['Click Exit when finished.','尚未完成時點選 Exit（離開）。'],
 ['Click Exit when finished.','完成前點選 Exit（離開）。'],
 ['Rotate MiniMOP Head down.','向上轉動 MiniMOP 拖把頭。']
 ])assert.equal(conditionScreen(source,target),false,source);
});

test('if-not continuation keeps a required action positive rather than reversing it into a prohibition',()=>{
 const source='Make sure that the water level in the bucket on top of the chiller is close to the line, if not add water with the orange fill knob.';
 assert.equal(conditionScreen(source,'確認冰水機上方水桶內的水位接近標示線；若未達標示線，請使用橘色注水旋鈕加水。'),true);
 assert.equal(conditionScreen(source,'確認冰水機上方水桶內的水位接近標示線；若未達，請勿使用橘色注水旋鈕加水。'),false);
});

test('next-layer navigation is not a physical downward direction',()=>{
 const source='At Layer, click Next for the next Layer. Click Exit when finished.';
 assert.equal(conditionScreen(source,'在圖層（Layer）欄位點選「下一個（Next）」，前往下一個圖層。完成後點選「離開（Exit）」。'),true);
 assert.equal(conditionScreen(source,'在圖層（Layer）欄位點選「下一個（Next）」，往下移動。完成後點選「離開（Exit）」。'),false);
 assert.equal(conditionScreen(source,'在圖層欄位點選 Next（下一個），前往下一個圖層。完成前點選 Exit（離開）。'),false);
 assert.equal(conditionScreen('Rotate MiniMOP Head down.','往下轉動 MiniMOP 拖把頭。'),true);
});
