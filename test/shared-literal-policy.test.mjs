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

test('written electrical units are exact dimensions at generic model, upload and changed-repeat boundaries',async()=>{
 const source='Set the bias to 5 volts.',good='將偏壓設為 5 V。',goodZh='將偏壓設為 5 伏特。',bad='將偏壓設為 5 安培。',options={allowSentenceRetry:false,allowInstructionRetry:false};
 for(const t of [good,goodZh]){assert.equal(printedNumericInvariant(source,t).exact,true);assert.equal(screenReading(source,t).state,'reading-screen-clear');const r=await renderText(source,new Map(),()=>t,options);assert.equal(!!r.untranslated,false);}
 for(const t of [bad,'將偏壓設為 5。','將偏壓設為 5 V 和 5 A。','將偏壓設為 6 V。']){assert.equal(printedNumericInvariant(source,t).exact,false);assert.equal(screenReading(source,t).state,'quality-screen');const r=await renderText(source,new Map(),()=>t,options);assert.equal(r.untranslated,true);}
 const {revalidateChangedRepeatBody}=await import('../src/repeat-cache.mjs');const section={p:1,label:'PDF 第 1 頁',units:[{text:source,orig:source,boxes:[]}]};
 const old={label:section.label,lines:[source],result:[bad],unresolved:[false]};assert.equal(await revalidateChangedRepeatBody({section,cached:old,terms:new Map(),context:{nativePageLines:[source]},current:()=>true,hasConflict:()=>false}),null);
});

test('exact engineering unit families preserve one dimension, value and order; no quantity or unit inference',async()=>{
 const roles=[
  ['volts','伏特','安培'],['amperes','A','V'],['amps','安培','瓦特'],['watts','W','A'],['ohms','Ω','Hz'],['hertz','赫茲','伏特'],['kilovolts','kV','V'],['millivolts','mV','V'],
  ['pascals','帕斯卡','psi'],['pounds per square inch','psi','Pa'],['torr','Torr','mTorr'],['bars','bar','Pa'],
  ['degrees Celsius','°C','°F'],['degrees Fahrenheit','華氏度','攝氏度'],['millimeters','mm','cm'],['micrometers','微米','奈米'],['nanometers','nm','mm'],['inches','英吋','cm'],
  ['standard cubic centimeters per minute','sccm','slm'],['standard liters per minute','標準公升每分鐘','sccm'],['seconds','秒','分鐘'],['percent','%','秒'],
  ['milliliters','毫升','公升'],['kilograms','公斤','毫克'],['revolutions per minute','rpm','sccm'],['ounces','盎司','kg']
 ];
 const options={allowSentenceRetry:false,allowInstructionRetry:false};
 for(const [en,correct,wrong] of roles){const s=`The reference value is 5 ${en}.`,yes=`參考值為 5 ${correct}。`,no=`參考值為 5 ${wrong}。`;const r=printedNumericInvariant(s,yes);assert.equal(r.exact,true,en);assert.ok(r.expected.unitPairs.length,en);assert.equal(screenReading(s,yes).state,'reading-screen-clear',en);assert.equal(!!(await renderText(s,new Map(),()=>yes,options)).untranslated,false,en);assert.equal(printedNumericInvariant(s,no).exact,false,en);assert.ok(screenReading(s,no).issues.includes('printed-numeric-order-screen'),en);assert.equal((await renderText(s,new Map(),()=>no,options)).untranslated,true,en);}
 for(const [s,t] of [['Use 5 MPa','使用 5 mPa'],['Use 5 kV','使用 5 V'],['Use 5 V and 2 A','使用 2 A 與 5 V'],['Use 5 gallons','使用 5 公升'],['Use 5 barrels','使用 5 gallons'],['Use 5 psi','使用 5 Pa'],['Use 5 slm','使用 5 sccm']])assert.equal(printedNumericInvariant(s,t).exact,false,s);
 assert.equal(printedNumericInvariant('Use 5 percent','使用百分之 5').exact,true);
 assert.equal(printedNumericInvariant('Use 5 PSI','使用 5 SLM').exact,false);
 assert.equal(printedNumericInvariant('Use 5 SCCM','使用 5 SLM').exact,false);
 assert.equal(printedNumericInvariant('Use 5 PSI','使用 5 PSI').exact,true);
 assert.equal(printedNumericInvariant('Use 5 gallons','使用 5 gallons').unresolvedUnitRole,true);
 assert.equal(screenReading('Use 5 gallons','使用 5 gallons').state,'quality-screen');
 assert.deepEqual(printedNumericInvariant('There are 2 in the chamber','腔室內有 2 個').expected.unitPairs,[]);
 assert.deepEqual(printedNumericInvariant('The sample is 2 in wide','試片寬為 2 in').expected.unitPairs,[['2','in']]);
});

test('compound units retain full denominator and dimensional exponent; ambiguous customary volume is not unitless',async()=>{
 const options={allowSentenceRetry:false,allowInstructionRetry:false};
 const cases=[['5 volts per centimeter','5 V/cm','5 伏特','5 V/mm'],['5 milliliters per minute','5 mL/min','5 毫升','5 mL/s'],['5 watts per square centimeter','5 W/cm²','5 瓦特','5 W/cm³'],['5 amps per square centimeter','5 A/cm²','5 安培','5 A/mm²'],['5 pascals per second','5 Pa/s','5 帕斯卡','5 Pa/min'],['5 micrometers per second','5 µm/s','5 微米','5 µm/min'],['5 VOLTS PER CENTIMETER','5 V/cm','5 伏特','5 V/mm'],['5 WATTS PER SQUARE CENTIMETER','5 W/cm²','5 瓦特','5 W/cm³'],['5 newton meters','5 N·m','5 N','5 J'],['5 pound-force inches','5 lbf·in','5 英吋','5 lbf·ft']];
 for(const [en,yes,no,wrong] of cases){const source=`The reference value is ${en}.`,good=`參考值為 ${yes}。`;assert.equal(printedNumericInvariant(source,good).exact,true,en);assert.equal(screenReading(source,good).state,'reading-screen-clear',en);assert.equal(!!(await renderText(source,new Map(),()=>good,options)).untranslated,false,en);for(const x of [no,wrong]){const bad=`參考值為 ${x}。`;assert.equal(printedNumericInvariant(source,bad).exact,false,en);assert.equal(screenReading(source,bad).state,'quality-screen',en);assert.equal((await renderText(source,new Map(),()=>bad,options)).untranslated,true,en);}}
 for(const [s,t] of [['Use 5 fluid ounces','使用 5'],['Use 5 fluid ounces','使用 5 毫升'],['Use 5 fl oz','使用 5'],['Use 每平方未知單位 5 V','使用 5 V'],['Use 每widget 5 V','使用 5 V'],['Use 5 volts per widget','使用 5 V'],['Use 5 widgets per batch','使用 5'],['Use 5 per second','使用 5'],['Use 5 未知單位／公分','使用 5'],['Use 5 W/cm²/s','使用 5 W/cm²'],['Use 5 volts per','使用 5 V']])assert.equal(printedNumericInvariant(s,t).exact,false,s);
 assert.equal(printedNumericInvariant('Use 5 fluid ounces','使用 5 fluid ounces').unresolvedUnitRole,true);
 assert.equal(printedNumericInvariant('Use 5 watts per square centimeter','使用每平方公分 5 瓦特').exact,true);
 assert.equal(printedNumericInvariant('Use 5 volts per centimeter','使用 5 伏特／公分').exact,true);assert.equal(printedNumericInvariant('Use 5 volts per centimeter and 2 amps','使用 2 A 與 5 V/cm').exact,false);assert.equal(printedNumericInvariant('Use 5 volts per centimeter and 2 amps','使用 5 V/cm 與 2 A').exact,true);
 assert.equal(printedNumericInvariant('Use 5 watts per square centimeter','使用 5 W/cm^2').exact,true);assert.equal(printedNumericInvariant('Use 5 watts per square centimeter','使用 5 W/cm^4').exact,false);
 assert.equal(printedNumericInvariant('Use 5 psi','使用 5 psi').exact,true);assert.equal(printedNumericInvariant('Use 5 standard cubic centimeters per minute','使用 5 sccm').exact,true);
 assert.equal(printedNumericInvariant('There are 2 in the chamber','腔室內有 2 個').exact,true);assert.equal(printedNumericInvariant('Use 5 per cent','使用 5%').exact,true);assert.equal(printedNumericInvariant('Use 5/10 of the available sample','使用 5/10 樣品').exact,true);
});

test('only measured compound exponent is structural; bare label digits never disappear',async()=>{
 const source='Use label cm2.',changed='使用標籤 cm3。',options={allowSentenceRetry:false,allowInstructionRetry:false};assert.equal(printedNumericInvariant(source,changed).exact,false);assert.ok(screenReading(source,changed).issues.includes('printed-numeric-order-screen'));assert.equal((await renderText(source,new Map(),()=>changed,options)).untranslated,true);
 assert.equal(printedNumericInvariant('Use 5 watts per square centimeter','使用 5 W/cm²').exact,true);assert.equal(printedNumericInvariant('Use 5 cm²','使用 5 cm³').exact,false);
});

test('standalone printed Page n of m retains original numeric order and never uses external inference or learning',async()=>{
 const {verifySavedProcedure,verifyAutomaticRelation}=await import('../src/core.mjs');
 let calls=0;const provider=()=>{calls++;throw Error('printed page label must not request a model');};
 const options={allowSentenceRetry:false,allowInstructionRetry:false,documentScope:'fab:synthetic'};
 for(const [source,expected] of [
  ['Page 1 of 11','第 1 頁，共 11 頁'],['page 7 of 7','第 7 頁，共 7 頁'],
  [' PAGE 02 OF 007 ','第 02 頁，共 007 頁'],['Page 9999 of 9999','第 9999 頁，共 9999 頁']
 ]){
  assert.equal(safeLabels(source),expected);
  const r=await renderText(source,new Map(),provider,options);
  assert.equal(r.text,expected);assert.equal(r.untranslated,undefined);assert.equal(!!r.verifiedProcedure,false);
  assert.equal(printedNumericInvariant(source,expected).exact,true);assert.deepEqual(translationIssues(source,expected),[]);
  assert.equal(screenReading(source,expected).state,'reading-screen-clear');
  assert.equal(await verifySavedProcedure(source,expected,new Map(),options),false);
  assert.equal(await verifyAutomaticRelation(source,expected,new Map(),options),false);
 }
 assert.equal(calls,0);
 for(const source of ['Page 0 of 7','Page 9 of 7','Page 1 of 0','Page -1 of 7','Page +1 of 7','Page 1.5 of 7','Page 1 of 10000','Page 1e2 of 100','Page 1 of 7 V','Page 1 of 7 mm','See Page 1 of 7','Read Page 1 of 7 before use','Page 1 of 7: Clean valve','1. Page 1 of 7','Page 1 of 7 — REV A','Page 1 of 7\n','Page\n1 of 7','Page 1 of 7\0','https://example.test/Page1of7']){
  if(source.startsWith('https://'))assert.notEqual(safeLabels(source),'第 1 頁，共 7 頁');
  else assert.equal(safeLabels(source),null);
 }
 assert.equal(printedNumericInvariant('Page 1 of 7','共 7 頁，第 1 頁').exact,false);
 assert.equal(printedNumericInvariant('Page 1 of 7','第 1 頁，共 8 頁').exact,false);
});

test('figure range separators preserve inclusive endpoints without interpreting dash as a signed figure number',()=>{
 const s='Fig 55 - 58: Scrubbing Degas Chamber lift ring on workstation',t='圖 55～58：在工作台上擦洗除氣腔室升降環（Degas Chamber lift ring）';
 assert.equal(printedNumericInvariant(s,t).exact,true);
 for(const bad of [t.replace('55～58','55～59'),t.replace('55～58','55、58'),t.replace('55～58','58～55')])assert.equal(printedNumericInvariant(s,bad).exact,false);
 assert.equal(printedNumericInvariant('Use -58 V','使用 58 V').exact,false);
});
test('the two printed inch dimensions stay bound to their source units',async()=>{
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const s='Using lightly dampened 360 Grit Diamond ScrubPAD scrub an approximate 4” x 4” portion of Degas Heater (See Fig 8 & 9)',t='用稍微沾濕的 360 Grit 鑽石研磨墊（Diamond ScrubPAD）刷洗除氣加熱器（Degas Heater）上約 4 × 4 英吋的範圍（見圖 8、9）。';
 const projected=projectRequiredTerminology(s,t);
 assert.equal(projected,t.replace('4 × 4 英吋','4” x 4”'));assert.equal(printedNumericInvariant(s,projected).exact,true);
 for(const change of ['4 × 4','4 × 4 mm','4” x 5”','4” x 4'])assert.equal(printedNumericInvariant(s,projected.replace('4” x 4”',change)).exact,false);
 assert.equal(projectRequiredTerminology(s,t.replace('4 × 4','4 × 5')),t.replace('4 × 4','4 × 5'));
});
test('enumerated wafer/sample inventory is not an ambiguous engineering unit',()=>{
 const source='4.1 Wafer/Sample 4.2 Tencor Profilometer',target='4.1 晶圓／樣品　4.2 Tencor 輪廓儀';
 assert.equal(printedNumericInvariant(source,target).exact,true);
 assert.equal(printedNumericInvariant(source,target.replace('4.2','4.3')).exact,false);
 assert.equal(printedNumericInvariant(source,target.replace('晶圓／樣品','m/s')).exact,false);
 assert.equal(printedNumericInvariant('4.1 unknown/compound','4.1 unknown/compound').exact,false);
});

test('printed equipment inventory accepts both established Traditional Chinese profilometer terms without treating slash as a unit',()=>{
 const s='4.1 Wafer/Sample 4.2 Tencor Profilometer';
 assert.equal(printedNumericInvariant(s,'4.1 晶圓／樣品 4.2 Tencor 表面輪廓儀').exact,true);
 assert.equal(printedNumericInvariant(s,'4.1 晶圓／樣品 4.3 Tencor 表面輪廓儀').exact,false);
 assert.equal(printedNumericInvariant(s,'4.1 晶圓／樣品 4.2 Tencor 表面分析儀').exact,false);
});
