import test from 'node:test';import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const source='c. Show position: Determine if the origin in the XY screen is the start, center, or end of a scan.';
test('actual native scanner Show position if is an exhaustive origin-choice role, not a missing safety condition',()=>{
 assert.equal(conditionScreen(source,'c. 顯示位置（Show position）：決定 XY 畫面中的原點是掃描的起點、中心點或終點。'),true);
 for(const bad of ['c. 顯示位置：決定 XY 畫面中的原點是掃描的終點、中心點或起點。','c. 顯示位置：決定 XY 畫面中的原點是掃描的起點或終點。','c. 顯示位置：決定 XY 畫面中的原點是掃描的起點、中心點。','c. 顯示位置：決定 X 畫面中的原點是掃描的起點、中心點或終點。','c. 顯示位置：不得決定 XY 畫面中的原點是掃描的起點、中心點或終點。'])assert.equal(conditionScreen(source,bad),false);
 assert.equal(conditionScreen('If the stage is not in the loading position, press MAN LOAD.','載台位於裝載位置，按下 MAN LOAD。'),false);
 assert.equal(conditionScreen('Do not open the door until this motion is completed.','請勿開啟門，直到此動作完成為止。'),true);
 assert.equal(conditionScreen('Do not open the door until this motion is completed.','此動作尚未完成時開啟門。'),false);
});
