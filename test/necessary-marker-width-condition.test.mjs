import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('natural necessity qualifier binds only the same printed marker-width action',()=>{
 const en='Place one measurement marker above each point, expanding the width of the bar if necessary. The measured height is displayed on the left.';
 const zh='將兩個測量標記分別置於各點上方，必要時加大標記線寬度。測得的高度顯示於左側。';
 assert.equal(conditionScreen(en,zh),true);
 assert.equal(conditionScreen(en,zh.replace('必要時','')),false);
 assert.equal(conditionScreen(en,zh.replace('必要時','不必要時')),false);
 assert.equal(conditionScreen(en,zh.replace('加大','縮小')),false);
 assert.equal(conditionScreen(en,zh.replace('標記線','機台')),false);
 assert.equal(conditionScreen(en.replace('if necessary','if the monitor is off'),zh),false);
 assert.equal(conditionScreen(en.replace('expanding the width','avoiding expanding the width'),zh),false);
 assert.equal(conditionScreen(en.replace('expanding the width','without expanding the width'),zh),false);
 assert.equal(conditionScreen(en.replace('expanding the width','not expanding the width'),zh),false);
 assert.equal(conditionScreen(en,zh.replace('必要時','若有必要時')),true);
 assert.equal(conditionScreen(en,zh.replace('必要時','若有必要時').replace('標記線','機台')),false);
 assert.equal(conditionScreen(en,zh.replace('標記線','游標條')),true);
});
