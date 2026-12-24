import test from 'node:test';import assert from 'node:assert/strict';
import {safeLabels,renderText} from '../src/core.mjs';
import {printedLiteralPolicy,printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
test('shared upload screen and product preserve validated whole URL and exact existing institution label, not malformed or mixed source',()=>{
 for(const x of ['https://example.test/a?part=12','WWW.example.test/path','RIT SMFL','40 nm','-2.50 V','± 0.25 µm','LAM 2300','5500 TXZ']){assert.equal(screenReading(x,x).state,'exact-printed-literal',x);}
 for(const x of ['https://user:pass@example.test','https://<bad>','www.example.test Clean valve','Read https://example.test','LAM 2300 Clean valve','HT999999','UNKNOWN MODEL','PUMP','N'])assert.equal(screenReading(x,x).state,'unchanged-needs-role-review',x);
 assert.equal(safeLabels('https://<bad>'),null);assert.equal(safeLabels('https://user:pass@example.test'),null);
});
test('numeric values, signs, decimals and units remain invariant; reordering is never a clear reading',()=>{
 for(const [s,t] of [['Use 12 nm','使用 12 mm'],['Use -2.50 V','使用 2.50 V'],['Use ± 2.5 V','使用 2.5 V'],['Use 2.50 V','使用 2.5 V'],['Use 2 V and 5 V','使用 2 V']]){assert.equal(screenReading(s,t).state,'quality-screen',s+' / '+t);assert.ok(translationIssues(s,t).length>0);}
 assert.ok(screenReading('Use 2 V and 5 V','使用 5 V 與 2 V').issues.includes('printed-numeric-order-screen'));
 assert.equal(screenReading('Use 2 V and 5 V','使用 2 V 與 5 V').state,'reading-screen-clear');
});

test('typed literal roles preserve unknown part notation without treating it as approved identity',()=>{
 assert.deepEqual(printedLiteralPolicy('HT999999'),{role:'part-number-form',preserve:true,approved:false});
 assert.equal(printedLiteralPolicy('HT4500-LAMHP1',{maintenanceContext:true}).role,'known-context-part');
 for(const x of ['UNVERIFIED TOOL','Clean valve','HT999999 clean valve','LAM 2400','N'])assert.equal(printedLiteralPolicy(x).approved,false);
 assert.equal(printedLiteralPolicy('LAM 2300').approved,true);
 assert.equal(printedLiteralPolicy('RIT SMFL').approved,true);assert.deepEqual(printedLiteralPolicy('N'),{role:'unscoped-symbol',preserve:true,approved:false});
});
test('ordered value/operator/engineering-unit witness and actual generic model rejection',async()=>{
 const proof=printedNumericInvariant('Keep ≤ .25 µm and -2.50 V','保持 ≤ .25 µm 與 -2.50 V');
 assert.deepEqual(proof.expected.values,['.25','-2.50']);assert.deepEqual(proof.expected.operators,['≤.25']);assert.equal(proof.exact,true);
 assert.equal(printedNumericInvariant('Keep ≤ .25 µm','保持 > .25 µm').operatorsMatch,false);
 assert.equal(printedNumericInvariant('Use 2 V and 5 V','使用 5 V 與 2 V').measurementsMatch,false);
 assert.equal(printedNumericInvariant('Use .25 µm','使用 25 µm').valuesMatch,false);
 assert.equal(printedNumericInvariant('Use 1.2E-3 A','使用 1.2E-2 A').valuesMatch,false);
 const source='The sample has 2 V at point one and 5 V at point two.',options={allowSentenceRetry:false,allowInstructionRetry:false};
 const good=await renderText(source,new Map(),()=> '樣品在第一處為 2 V，第二處為 5 V。',options);assert.equal(!!good.untranslated,false);
 const bad=await renderText(source,new Map(),()=> '樣品在第一處為 5 V，第二處為 2 V。',options);assert.equal(bad.untranslated,true);assert.equal(bad.issue,'printed-numeric-order-screen');
 const unknown=await renderText('HT999999',new Map(),()=>{throw Error('identifier must not go to model');},options);assert.equal(unknown.text,'HT999999');assert.equal(unknown.review,true);
});

test('explicit single written-out unit cannot silently change, while its equivalent Chinese unit is allowed',async()=>{
 for(const [s,t] of [['Wait 15 seconds','等待 15 分鐘'],['Wait 1.5 hours','等待 1.5 分鐘']]){assert.equal(printedNumericInvariant(s,t).unitPairsMatch,false);assert.equal(screenReading(s,t).state,'quality-screen');}
 assert.equal(printedNumericInvariant('Wait 15 seconds','等待 15 秒').unitPairsMatch,true);assert.equal(screenReading('Wait 15 seconds','等待 15 秒').state,'reading-screen-clear');assert.equal(screenReading('Wait 15 seconds','等待 15 s').state,'reading-screen-clear');
 const source='The sample remains idle for 15 seconds.',options={allowSentenceRetry:false,allowInstructionRetry:false};const result=await renderText(source,new Map(),()=> '樣品保持閒置 15 分鐘。',options);assert.equal(result.untranslated,true);
});

test('known filename role retains context and mixed URL prose still invokes actual translation path',async()=>{
 const f='LAM 2300 POLY ETCH Wet Scrub PM 20261224.docx';assert.equal(printedLiteralPolicy(f).approved,false);assert.equal(printedLiteralPolicy(f,{maintenanceContext:true}).role,'known-document-reference');assert.equal(printedLiteralPolicy('another file.docx',{maintenanceContext:true}).approved,false);
 let calls=0;await renderText('Read https://example.test before continuing',new Map(),()=>{calls++;return '繼續前閱讀 https://example.test';},{allowSentenceRetry:false,allowInstructionRetry:false});assert.ok(calls>0);
});

test('unitless values cannot acquire an invented unit; unknown single glyph stays unresolved',async()=>{
 for(const t of ['數值是 2 V','數值是 2 秒']){assert.equal(screenReading('The value is 2',t).state,'quality-screen');const r=await renderText('The value is 2',new Map(),()=>t,{allowSentenceRetry:false,allowInstructionRetry:false});assert.equal(r.untranslated,true);}
 for(const t of ['數值是 2','數值是 2 A'])assert.equal(screenReading('The value is 2 V',t).state,'quality-screen');
 const good=await renderText('The value is 2',new Map(),()=> '數值是 2',{allowSentenceRetry:false,allowInstructionRetry:false});assert.equal(!!good.untranslated,false);
 let calls=0;const glyph=await renderText('N',new Map(),()=>{calls++;throw Error('unknown glyph must stay held');});assert.equal(glyph.text,'N');assert.equal(glyph.untranslated,true);assert.equal(glyph.review,true);assert.equal(calls,0);
});
test('strict shared URL refuses normalized malformed authority and control code',()=>{
 for(const s of ['https:///example.test','https:////example.test','https://example.test/a\0b','https://example.test/a\x7fb','www.example.test/a\0b']){assert.equal(printedLiteralPolicy(s).approved,false);assert.equal(safeLabels(s),null);assert.equal(screenReading(s,s).state,'unchanged-needs-role-review');}
});

test('whole structured identifiers retain exact identity while only numerical quantities are ordered',async()=>{
 const s='DO NOT REMOVE THE GUARD PX-82 BEFORE 125 SECONDS.',t='在 125 秒前不可拆下 PX-82 護罩。',w=printedNumericInvariant(s,t);
 assert.deepEqual(w.expected.identifiers,['PX-82']);assert.deepEqual(w.expected.values,['125']);assert.equal(w.exact,true);assert.equal(screenReading(s,t).state,'reading-screen-clear');
 for(const bad of ['在 125 秒前不可拆下 PX-83 護罩。','在 125 秒前不可拆下 px-82 護罩。','在 125 秒前不可拆下護罩。','在 125 秒前不可拆下 PX-82 PX-82 護罩。','在 125 分鐘前不可拆下 PX-82 護罩。']){assert.equal(printedNumericInvariant(s,bad).exact,false);assert.equal(screenReading(s,bad).state,'quality-screen');}
 assert.equal(printedNumericInvariant('Use PX-82 at 5 V and 2 V','使用 PX-82，2 V 與 5 V').exact,false);
 assert.equal(printedNumericInvariant('Use PX-82 and PX-83 at 5 V','使用 PX-83 與 PX-82，5 V').identifiersMatch,false);
 assert.equal(printedLiteralPolicy('PX-82').approved,false);
});

test('structured-looking values cannot be masked when unit evidence is explicit; prior thickness role remains a review warning',()=>{
 for(const s of ['RF-2V and 5 V','RF-2 seconds and 5 s','Use 2V and 5V','Use 2 V and 5 V']){const r=printedNumericInvariant(s,s);assert.deepEqual(r.expected.identifiers,[],s);assert.equal(r.expected.values.length,2,s);}
 assert.equal(printedNumericInvariant('RF-2V and 5 V','使用 5 V 與 RF-2V').exact,false);
 const s='The layer is 30 nm thick on part AB-995.',t='零件 AB-995 上的薄膜厚度為 30 nm。';const r=printedNumericInvariant(s,t);assert.equal(r.identifiersMatch,true);assert.equal(r.valuesMatch,true);assert.equal(r.roleOrderReview,true);assert.equal(r.exact,false);assert.ok(screenReading(s,t).issues.includes('printed-numeric-order-screen'));
});

test('attached uppercase spelled duration is a quantity, never an identifier that can move past other quantities',async()=>{
 const options={allowSentenceRetry:false,allowInstructionRetry:false};
 for(const unit of ['SECONDS','MINUTES','HOURS','MILLISECONDS',' SECONDS',' MINUTES',' HOURS',' MILLISECONDS']){
  const source=`Use RF-2${unit} and 5 s.`,good=`使用 RF-2${unit} 與 5 s。`,bad=`使用 5 s 與 RF-2${unit}。`;
  const proof=printedNumericInvariant(source,good);assert.deepEqual(proof.expected.identifiers,[],source);assert.equal(proof.expected.values.length,2,source);assert.equal(proof.exact,true,source);
  assert.equal(screenReading(source,good).state,'reading-screen-clear',source);assert.ok(screenReading(source,bad).issues.includes('printed-numeric-order-screen'),source);
  const accepted=await renderText(source,new Map(),()=>good,options),rejected=await renderText(source,new Map(),()=>bad,options);assert.equal(!!accepted.untranslated,false,source);assert.equal(rejected.untranslated,true,source);
 }
 const unknown=printedNumericInvariant('Use RF-2SECONDSX and 5 s.','使用 RF-2SECONDSX 與 5 s。');assert.deepEqual(unknown.expected.identifiers,['RF-2SECONDSX']);assert.equal(unknown.exact,true);assert.equal(printedNumericInvariant('Use RF-2SECONDSX and 5 s.','使用 RF-2SECONDSY 與 5 s。').exact,false);
 assert.equal(printedNumericInvariant('Use 2 MPa','使用 2 mPa').exact,false);
});
