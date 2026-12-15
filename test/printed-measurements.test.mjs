import test from 'node:test';
import assert from 'node:assert/strict';
import {translationIssues} from '../src/translation-quality.mjs';
import {renderText} from '../src/core.mjs';

test('printed measurement symbols are not translated, converted, or substituted',()=>{
  const a='The film is 30 nm thick.';
  for(const candidate of ['薄膜厚度為 30 mm。','薄膜厚度為 30 奈米。']){
    assert.ok(translationIssues(a,candidate).includes('printed-measurement-changed'),candidate);
  }
  assert.ok(translationIssues(a,'薄膜厚度為 0.03 µm。').includes('number-mismatch'));
  assert.deepEqual(translationIssues(a,'薄膜厚度為 30 nm。'),[]);
});
test('leave a signed tolerance and range attached to their original symbols',()=>{
  const a='The shim is −0.1 ± 0.05 mm and the coating is 30–40 nm.';
  const b='墊片規格為 −0.1 ± 0.05 mm，塗層厚度為 30–40 nm。';
  assert.deepEqual(translationIssues(a,b),[]);
  for(const candidate of [b.replace('±','到'),b.replace('−','+'),b.replace('30–40 nm','30 nm 至 40 nm'),b.replace('mm','nm')]){
    assert.ok(translationIssues(a,candidate).some(issue=>['printed-measurement-changed','number-mismatch'].includes(issue)),candidate);
  }
});
test('model with the wrong symbol is retried with a protected measurement and restores it verbatim',async()=>{
  const source='The film is 30 nm thick.';
  const inputs=[];
  const rendered=await renderText(source,new Map(),async input=>{
    inputs.push(input);
    if(input===source)return '薄膜厚度為 30 mm。';
    const marker=input.match(/QZXMNAB\d+CDXZQ/u)?.[0];
    if(marker)return '薄膜厚度為 '+marker+'。';
    return '薄膜厚度為 30 mm。';
  });
  assert.equal(rendered.text,'薄膜厚度為 30 nm。');
  assert.ok(inputs.length>1);
});

test('comparison operators, complete compound units and superscript quantities stay attached',()=>{
 const pairs=[
  ['The flow rate is 2 mL/min.','流量為 2 mL/min。','2 mL/s'],
  ['The supply current is 10 A.','電源電流為 10 A。','10 mA'],
  ['The pressure is 1.2 × 10⁻⁷ Torr.','壓力為 1.2 × 10⁻⁷ Torr。','1.2 × 10⁻⁷ Pa'],
  ['The layer is 30 nm thick.','膜厚為 30 nm。','30 nm/min'],
  ['The thickness must be ≤ 20 nm.','厚度必須 ≤ 20 nm。','≥ 20 nm']
 ];
 for(const [source,correct,changed] of pairs){
  assert.deepEqual(translationIssues(source,correct),[],source);
  assert.ok(translationIssues(source,correct.replace(/[≤≥]?\s*\d[^。]+/u,' '+changed)).includes('printed-measurement-changed'),changed);
 }
});

test('guarded retry restores an entire compound unit as one literal and translates the clause',async()=>{
 const source='The flow rate is 2 mL/min.';
 let protectedPrompt;
 const rendered=await renderText(source,new Map(),async input=>{
   if(input===source)return '流量為 2 mL/s。';
   const ids=input.match(/QZXMNAB\d+CDXZQ/gu);
   if(ids){protectedPrompt=input;assert.equal(ids.length,1);return '流量為 '+ids[0]+'。';}
   return '流量為 2 mL/s。';
 });
 assert.ok(protectedPrompt);
 assert.doesNotMatch(protectedPrompt,/mL|\/min/u);
 assert.equal(rendered.text,'流量為 2 mL/min。');
});
