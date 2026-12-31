import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,untranslatedParagraphs,verifySavedProcedure} from '../src/core.mjs';

test('maintenance labels use the complete object and action before the model or term-only fallback',async()=>{
 const model=async()=>{throw new Error('known maintenance heading unexpectedly went to model');};
 for(const [source,zh] of [
  [['DEGAS CHAMBER','HEATER LIFT RING','CLEANING PROCEDURE:'].join(' '),'除氣腔室加熱器升降環的清潔步驟：'],
  ['Vacuum Chamber Door Cleaning Procedure:','真空腔室門的清潔步驟：'],
  ['Load Lock Chamber Shield Removal Procedure','裝卸載鎖腔護罩的拆卸步驟'],
  ['Cleaning procedure for the preclean chamber lid:','預清潔腔室上蓋的清潔步驟：'],
 ]) {
  const r=await renderText(source,new Map(),model,{documentMaintenanceContext:true});
  assert.equal(r.text,zh,source);
  assert.equal(r.untranslated??false,false);
 }
});

test('headings do not guess unfamiliar parts or change conditional prose',async()=>{
 const model=async()=>null;
 for(const original of ['unknown baffle Cleaning Procedure:','Vacuum Chamber Door Cleaning Procedure: only if cool','AX-800']){
  const r=await renderText(original,new Map(),model,{documentMaintenanceContext:true});
  assert.notEqual(r.verifiedProcedure,true);
 }
});

test('a styled all-caps action heading is a coverage gap when unchanged or partially translated',()=>{
 const title='VACUUM CHAMBER DOOR CLEANING PROCEDURE:';
 const s={lines:[title,title,title,'AX-800','MiraWIPES®'],result:[title,'真空腔室門 CLEANING PROCEDURE:','真空腔室門的清潔步驟：','AX-800','MiraWIPES®']};
 assert.deepEqual(untranslatedParagraphs([s]),[{section:1,unit:1},{section:1,unit:2}]);
});

test('verified Lam 9600 metal etch headings keep the process and the observed cleanup variant',async()=>{
 const noModel=async()=>{throw new Error('verified Lam heading reached fallback');};
 const base='LAM 9600 METAL ETCH';
 for(const [s,zh] of [
  [base,'LAM 9600 金屬蝕刻'],
  [base+' PM PROCEDURE:', 'LAM 9600 金屬蝕刻預防保養流程：'],
  [base+' SUPER CLEAN PM PROCEDURE (CONT’D):', 'LAM 9600 金屬蝕刻深度清潔保養流程（續）：'],
 ])assert.equal((await renderText(s,new Map(),noModel,{documentMaintenanceContext:true})).text,zh,s);
 for(const prefix of ['LAM 9600','Lam 9600','lam 9600','LaM 9600']){
  const s=prefix+' METAL ETCH SUPER CLEAN PM PROCEDURE (CONT’D):';
  const zh=prefix+' 金屬蝕刻深度清潔保養流程（續）：';
  const r=await renderText(s,new Map(),noModel,{documentMaintenanceContext:true});
  assert.equal(r.text,zh);
  assert.equal(r.verifiedProcedure,true);
  assert.equal(await verifySavedProcedure(s,zh,new Map(),{documentMaintenanceContext:true}),true);
  if(prefix!=='LAM 9600')assert.equal(await verifySavedProcedure(s,zh.replace(prefix,'LAM 9600'),new Map(),{documentMaintenanceContext:true}),false);
  if(prefix!=='Lam 9600')assert.equal(await verifySavedProcedure(s,zh.replace(prefix,'Lam 9600'),new Map(),{documentMaintenanceContext:true}),false);
 }
 for(const s of [
  'LAM 9600 OXIDE ETCH SUPER CLEAN PM PROCEDURE (CONT’D):',
  'LAM 9600 PTX METAL ETCH PM PROCEDURE:',
  'LAM 9600 METAL ETCH SUPER CLEAN PM PROCEDURE: DO NOT START',
  'ETCH PM PROCEDURE:',
 ]) {
  const actual=await renderText(s,new Map(),async()=>null,{documentMaintenanceContext:true});
  assert.doesNotMatch(actual.text,/金屬蝕刻/u,s);
 }
});

test('AMAT and TEL source model IDs stay identities, while their full maintenance titles translate',async()=>{
 const noModel=async()=>{throw new Error('known model label was unnecessarily sent to the model');};
 for(const [source,zh] of [
   ['AMAT WxP','AMAT WxP'],
   ['AMAT WxZ / WxP','AMAT WxZ / WxP'],
   ['AMAT WXZ/WXP CHAMBER PM PROCEDURE (CONT’D):','AMAT WXZ/WXP 腔室預防保養流程（續）：'],
   ['TFT-LCD G5 TEL RIE-PC CHAMBER','TFT-LCD G5 TEL RIE-PC 腔室'],
   ['TFT-LCD G5 TEL RIE-PC CHAMBER PLATE & WALL CLEAN PM PROCEDURE:','TFT-LCD G5 TEL RIE-PC 腔室板與內壁的清潔保養流程：'],
 ]) assert.equal((await renderText(source,new Map(),noModel,{documentMaintenanceContext:true})).text,zh,source);
 for(const s of ['AMAT WxP enable the load lock','AMAT WxP2','TEL RIE-PC PLUS CHAMBER PLATE & WALL CLEAN PM PROCEDURE:','AMAT WXZ/WXP CHAMBER PM PROCEDURE: only if cool']){
  const r=await renderText(s,new Map(),async()=>null,{documentMaintenanceContext:true});
  assert.notEqual(r.verifiedProcedure,true,s);
 }
});

test('timely PM purpose translates all named benefits or lets the engine see the entire clause',async()=>{
 const opts={documentMaintenanceContext:true}, fail=async()=>{throw new Error('complete known purpose went to model');};
 const examples=[
 ['To effectively PM the AMAT WxZ/WxP chamber in a timely manner, while improving tool performance and reducing hazardous waste.',
  '有效且及時地完成 AMAT WxZ/WxP 腔室的預防保養，同時改善機台效能、減少有害廢棄物。'],
 ['To effectively PM the TFT-LCD G5 TEL RIE-PC chamber in a timely manner, while helping to minimize particle issues and improve tool recovery.',
  '有效且及時地完成 TFT-LCD G5 TEL RIE-PC 腔室的預防保養，同時減少微粒問題、改善機台復機狀況。'],
 ];
 for(const [source,zh] of examples)assert.equal((await renderText(source,new Map(),fail,opts)).text,zh);
 for(const suffix of [' and turn off the alarm',' unless the chamber is hot',' and reduce toxic vapor']){
  const source=examples[0][0].slice(0,-1)+suffix+'.';
  const r=await renderText(source,new Map(),async()=>null,opts);
  assert.notEqual(r.verifiedProcedure,true,source);
 }
});

test('semiconductor Recipe screens use 配方 and distinguish deposition from saving',async()=>{
 const opts={documentMaintenanceContext:true};
 const fail=async()=>{throw new Error('known complete recipe navigation was sent to the model');};
 const s='Go to the Recipe screen and select the cleaning process appropriate for the material you plan to deposit. For example Si O2 CLEAN.';
 assert.equal((await renderText('7. '+s,new Map(),fail)).text,
  '7. 進入配方畫面（Recipe），依接下來要沉積的材料選擇適用的清潔程序，例如 Si O2 CLEAN。');
 for(const other of [s.replace('select','run'),s.replace('deposit','remove'),s.replace('For example','Do not select')]){
  assert.notEqual((await renderText(other,new Map(),async()=>null,opts)).verifiedProcedure,true);
 }
});

test('four native maintenance title families retain model, component and printed continuation',async()=>{
 const {readMaintenanceHeading}=await import('../src/maintenance-headings.mjs');
 const rows=[
  ['AMAT HIGH CURRENT IMPLANT DECEL COLUMN PM PROCEDURE:','AMAT 高電流離子植入機減速柱定期保養流程：'],
  ['AMAT HIGH CURRENT IMPLANT DECEL COLUMN PM PROCEDURE (CONT’D):','AMAT 高電流離子植入機減速柱定期保養流程（續）：'],
  ['*AMAT PRODUCER® SE SCHEDULED PM (RPS CLEAN PORTION):','*AMAT PRODUCER® SE 定期保養（RPS 清潔部分）：'],
  ['LAM 2300 OXIDE ETCH HOT PLATE PM KIT','LAM 2300 氧化層蝕刻熱板定期保養套件'],
  ['LAM 9600 METAL ETCH VAT VALVE PM PROCEDURE:','LAM 9600 金屬蝕刻機 VAT 閥定期保養流程：'],
 ];
 for(const [raw,zh] of rows)assert.equal(readMaintenanceHeading(raw),zh);
 for(const raw of [rows[0][0].replace('DECEL','ACCEL'),rows[1][0].replace('CONT’D','DRAFT'),rows[2][0].replace('RPS CLEAN','TRANSFER CLEAN'),rows[3][0].replace('HOT PLATE','OUTER ELECTRODE'),rows[4][0].replace('VAT VALVE','BUFFER VALVE')])assert.equal(readMaintenanceHeading(raw),null);
});


test('complete preventive maintenance heading has no untranslated procedure suffix',async()=>{
 const {readMaintenanceHeading,hasUntranslatedMaintenanceHeading}=await import('../src/maintenance-headings.mjs');
 const {renderText}=await import('../src/core.mjs');
 const source='Preventive maintenance procedure';
 assert.equal(readMaintenanceHeading(source),'預防保養流程');
 assert.equal(readMaintenanceHeading(source+':'),'預防保養流程：');
 assert.equal(readMaintenanceHeading(source+' after venting'),null);
 assert.equal(hasUntranslatedMaintenanceHeading(source,'預防保養（Preventive maintenance） procedure'),true);
 const result=await renderText(source,new Map(),()=>assert.fail('unexpected model call'),{nativePageLines:[source],maintenanceContext:true});
 assert.equal(result.text,'預防保養流程');assert.equal(hasUntranslatedMaintenanceHeading(source,result.text),false);
});
test('complete generic chamber PM heading does not leave untranslated procedure words',async()=>{
 const {readMaintenanceHeading}=await import('../src/maintenance-headings.mjs');
 for(const [source,target]of [['VACUUM CHAMBER PM PROCEDURE:','真空腔室預防保養流程：'],['Process Chamber PM Procedure (CONT’D):','製程腔室預防保養流程（續）：']])assert.equal(readMaintenanceHeading(source),target);
 assert.equal(readMaintenanceHeading('VACUUM CHAMBER PM PROCEDURE after venting'),null);
});
