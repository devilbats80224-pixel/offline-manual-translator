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

test('actual authored native paragraph temperature hold takes the exact complete source rule before either native model route',async()=>{
 const context={authoredWholeSource:true,bodyPrintedRole:true,nativePageLines:[hold,transfer,'The film is 30 nm thick.']};
 for(const provider of [async()=>badHold,async()=>{throw Object.assign(Error('source held'),{code:'MOZILLA_NATIVE_SOURCE_HELD'});}]){
  let calls=0;const r=await renderText(hold,new Map(),async(...a)=>{calls++;return provider(...a);},context);
  assert.equal(r.text,goodHold);assert.equal(r.verifiedProcedure,true);assert.equal(calls,0);
 }
 const other='7. Hold the oven at 110 °F for 30 seconds.';
 assert.equal((await renderText(other,new Map(),async()=>{throw Error('already exact');},context)).text,'7. 將烘箱維持在 110 °F，共 30 秒。');
 for(const source of ['Do not hold the pump at 40 °C for 15 minutes.','Hold the pump at 40 °C for 15 minutes unless approved.','Hold the pump at 40 °C for no more than 15 minutes.']){
  const r=await renderText(source,new Map(),async()=>badHold,context);assert.equal(r.untranslated,true,source);assert.notEqual(r.verifiedProcedure,true);
 }
 const terms=new Map([['pump','泵浦']]);terms.userKeys=new Set(['pump']);let calls=0;
 const user=await renderText(hold,terms,async()=>{calls++;return '將泵浦維持在 40 °C，共 15 分鐘。';},context);
 assert.ok(calls>0);assert.notEqual(user.text,goodHold);
});
test('native whole-source thickness observation retains actual printed nm, not a wrong model unit or guessed qualifier',async()=>{
 const context={authoredWholeSource:true,bodyPrintedRole:true};let calls=0;
 const model=async()=>{calls++;return '薄膜厚度為 30 mm。';};
 const result=await renderText('The film is 30 nm thick.',new Map(),model,context);
 assert.equal(result.text,'薄膜厚度為 30 nm。');assert.equal(calls,0);assert.equal(result.verifiedProcedure,false);
 assert.equal((await renderText('The film is 0.25 μm thick.',new Map(),model,context)).text,'薄膜厚度為 0.25 μm。');
 const before=calls;const qualified=await renderText('The film is no more than 30 nm thick.',new Map(),model,context);assert.equal(qualified.untranslated,true);assert.ok(calls>before);
 const terms=new Map([['film','膜層']]);terms.userKeys=new Set(['film']);const n=calls;await renderText('The film is 30 nm thick.',terms,model,context);assert.ok(calls>n);
});
