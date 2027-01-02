import test from'node:test';import assert from'node:assert/strict';import{conditionScreen}from'../src/whole-source-operational-screen.mjs';
const source='NOTE:Only flat wafers and flat glass are allowed. You may not use dishes or other holders on the stage. Other samples with raised points may damage the stylus.';
const target='注意：僅允許平整晶圓及平板玻璃。不得在載台使用皿盤或其他固定座。表面有凸起的其他樣品可能損壞探針。';
test('explicit allowed-material restriction makes may not use a prohibition, not potential inability',()=>{assert.ok(conditionScreen(source,target));assert.equal(conditionScreen(source,target.replace('不得','可以')),false);assert.equal(conditionScreen(source,target.replace('不得','可能無法')),false);assert.equal(conditionScreen(source,target.replace('平整晶圓及平板玻璃','皿盤')),false);assert.equal(conditionScreen('You may not be able to effectively reach the stage.','不得接觸載台。'),false);});
test('same explicit material restriction with actual Utah stage-first wording remains valid',()=>{
 const t='注意：僅允許使用平整晶圓及平板玻璃。載台上不允許使用皿盤或其他固定座。其他具有凸起的樣品可能損壞探針。';
 assert.ok(conditionScreen(source,t));assert.equal(conditionScreen(source,t.replace('不允許','允許')),false);assert.equal(conditionScreen(source,t.replace('載台','桌面')),false);assert.equal(conditionScreen(source,t.replace('其他固定座','玻璃')),false);
});
