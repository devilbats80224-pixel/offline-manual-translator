import assert from 'node:assert/strict';
import test from 'node:test';
import * as wrap from '../src/layout-report.mjs';

test('PDF wraps complete printed measurements without changing characters or spaces',()=>{
 for(const literal of ['440 μm','440 µm','440\u00a0μm','24–48 h','12 ± 0.5 V','−7.2e−5 mTorr','3 N · m','400 nm','25 ° C','+5 s','1,000 mA']){
  const text='保留'+literal+'數值';
  const atoms=wrap.pdfWrapAtoms(text);
  assert.equal(atoms.join(''),text);
  assert.ok(atoms.includes(literal),JSON.stringify(atoms));
 }
});

test('visual emphasis cannot split a literal, and already non-breaking spans still work',()=>{
 assert.deepEqual(wrap.pdfWrapAtoms('值為 440 μm。',['440','μm']),['值','為',' ','440 μm','。']);
 assert.deepEqual(wrap.pdfWrapAtoms('切換 440 μm 設定',['切換 440']),['切換 440 μm',' ','設','定']);
 assert.deepEqual(wrap.pdfWrapAtoms('ABS-12 440 μm',['ABS-12']),['ABS-12',' ','440 μm']);
});

test('literal moves intact to the next line; it is rejected if no line can hold it',()=>{
 const atoms=wrap.pdfWrapAtoms('高度差 440 μm');
 assert.equal(wrap.estimatedLines(atoms,7,s=>s.length),2);
 assert.equal(wrap.estimatedLines(atoms,5,s=>s.length),null);
 assert.ok(!wrap.pdfWrapAtoms('零件 HT-440 μm').includes('440 μm'));
 assert.ok(!wrap.pdfWrapAtoms('零件 HT_440 μm').includes('440 μm'));
 assert.ok(!wrap.pdfWrapAtoms('440\nμm 不合寫法').includes('440\nμm'));
});
