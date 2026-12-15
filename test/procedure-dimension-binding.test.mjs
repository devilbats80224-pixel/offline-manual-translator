import test from 'node:test';
import assert from 'node:assert/strict';
import {translationIssues} from '../src/translation-quality.mjs';
import {renderText} from '../src/core.mjs';
const hold='Hold the pump at 40 °C for 15 minutes.';
const badHold='將幫浦維持在 15 °C，共 40 分鐘。';
const goodHold='將幫浦維持在 40 °C，共 15 分鐘。';
const transfer='Transfer the wafers from the cassette into the empty load lock.';
test('the same figures are not interchangeable across temperature and duration units',()=>{
 assert.ok(translationIssues(hold,badHold).includes('number-unit-binding'));
 assert.deepEqual(translationIssues(hold,goodHold),[]);
 const fahrenheit='Maintain the oven at 110 °F for 30 seconds.';
 assert.ok(translationIssues(fahrenheit,'將烘箱維持在華氏 110 度，共 30 秒。').includes('printed-measurement-changed'));
 assert.deepEqual(translationIssues(fahrenheit,'將烘箱維持在 110 °F，共 30 秒。'),[]);
 assert.ok(translationIssues('Keep the fixture at 3 kPa for 5 seconds.','將治具保持在 5 kPa，共 3 秒。').includes('number-unit-binding'));
 assert.ok(translationIssues(hold,goodHold.replace('40','39')).includes('number-mismatch'));
});
test('do not accept an explicit wafer transfer with the original source and target swapped',()=>{
 assert.ok(translationIssues(transfer,'將晶圓從空的真空裝載室移入晶圓盒。').includes('transfer-role-reversal'));
 assert.deepEqual(translationIssues(transfer,'把晶圓從晶圓盒（cassette）移到空的真空裝載室（load lock）。'),[]);
 assert.deepEqual(translationIssues('Clean the cassette and the load lock.','清潔真空裝載室與晶圓盒。'),[]);
});
test('correct a bad model hold without reusing swapped units or ignoring a safety qualifier',async()=>{
 const translate=async()=>badHold;
 const correct=await renderText(hold,new Map(),translate,true);
 assert.equal(correct.text,goodHold);
 const conditioned=await renderText('Do not hold the pump at 40 °C for 15 minutes unless approved.',new Map(),translate,true);
 assert.equal(conditioned.untranslated,true);
});

test('explicit interface names stay attached to the wafer source and empty destination in that order',async()=>{
 const source='8. Select the wafer and click Source for Move. Click an empty slot in the load lock and choose Destination for Move.';
 const hit=await renderText(source,new Map(),async input=>input);
 assert.equal(hit.text,'8. 點選晶圓，再選「移動來源（Source for Move）」。接著點選真空裝載室的空槽，再選「移動目的地（Destination for Move）」。');
 const qualifier='8. Select the wafer and click Source for Move. Click an empty slot in the load lock and choose Destination for Move only after release.';
 const other=await renderText(qualifier,new Map(),async input=>input);
 assert.notEqual(other.verifiedProcedure,true);
});
