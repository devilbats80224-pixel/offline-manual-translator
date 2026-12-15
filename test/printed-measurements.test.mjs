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
