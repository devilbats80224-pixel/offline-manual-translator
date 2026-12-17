import assert from 'node:assert/strict';
import {test} from 'node:test';
import {renderText} from '../src/core.mjs';
import {renderControlSettings} from '../src/control-settings.mjs';
import {printedMeasurementConflict} from '../src/operation-bindings.mjs';
import {translationIssues} from '../src/translation-quality.mjs';

test('compact engineering readings stay literal inside translated instructions',async()=>{
 const input='Wait 5 s before opening the chamber.';
 const expected='等 5 s 再打開腔室。';
 assert.deepEqual(translationIssues(input,expected),[]);
 assert.ok(translationIssues(input,'等 5 秒再打開腔室。').includes('printed-measurement-changed'));
 assert.ok(translationIssues(input,'等 5 ms 再打開腔室。').includes('printed-measurement-changed'));
 assert.ok(translationIssues(input,'等 6 s 再打開腔室。').includes('number-mismatch'));
 for(const [original,modified] of [['24–48 h','24–48 小時'],['800 ms','800 s'],['30 nm','30 mm'],['30 mA','30 A'],['440 µm','440 μm']]){
   assert.equal(printedMeasurementConflict('Maintain '+original+'.','維持 '+original+'。'),false);
   assert.equal(printedMeasurementConflict('Maintain '+original+'.','維持 '+modified+'。'),true);
 }
 const output=await renderText(input,new Map(),async()=>expected);
 assert.equal(output.text,expected);
 assert.ok(!output.untranslated);
});
test('printed control units are unchanged and preserve which control owns each number',()=>{
 assert.equal(renderControlSettings('Set WAIT to 5 s and HOLD to 24 h.'),
  '將 WAIT 設為 5 s，並將 HOLD 設為 24 h。');
});
test('an isolated measurement is intentionally preserved, not sent to the translation model',async()=>{
 let calls=0;
 for(const sample of ['5 s','24–48 h','30 nm','800 ms','5500 TXZ','HT4500-DGAS4','IPA']){
  const out=await renderText(sample,new Map(),async()=>{calls++;return sample;});
  assert.equal(out.text,sample);
 }
 assert.equal(calls,0);
});
