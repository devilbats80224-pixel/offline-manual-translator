import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const source='1. Check if the stage is in the inspection position. If the stage is not in the inspection position, press "VERIFY SLOT" to move the stage to the inspection position.';
const target='1. 確認載台是否位於檢查位置。若載台不在檢查位置，請按下「VERIFY SLOT（確認槽位）」按鈕，將載台移至檢查位置。';
test('an initial exact verification inquiry is not a second operational if condition',()=>{
 assert.equal(printedNumericInvariant(source,target).exact,true);
 assert.deepEqual(translationIssues(source,target,true),[]);
 assert.equal(conditionScreen(source,target),true);
 assert.equal(conditionScreen(source.replace('Check if','Verify if'),target.replace('確認','檢查')),true);
 assert.equal(conditionScreen(source.replace('Check if','Determine if'),target.replace('確認','判斷')),true);
});
test('genuine condition, polarity, query action and literal numbers retain independent checks',()=>{
 for(const bad of [target.replace('若載台','載台'),target.replace('若載台不在','若載台位於'),target.replace('確認','移動'),target.replace('是否','已'),target.replace('確認載台是否','確認載台不'),target.replace('1.','2.')])assert.equal(conditionScreen(source,bad),false);
 assert.equal(conditionScreen(source.replace('Check if','If'),target),false);
 assert.equal(conditionScreen(source.replace('If the stage is not','If the stage is'),target),false);
 assert.equal(conditionScreen(source.replace('Check if','Do not check if'),target),false);
});
