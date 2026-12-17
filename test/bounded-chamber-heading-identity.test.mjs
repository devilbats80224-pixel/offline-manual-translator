import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {renderScopedChamberTitle} from '../src/maintenance-title-roles.mjs';
const scope={documentMaintenanceContext:true};
test('complete PM role headings keep named equipment and exact dimensions',async()=>{
 const rows=[
 ['LAM 2300 PRECLEAN CHAMBER PM KIT','LAM 2300 預清洗腔室預防保養套件'],
 ['TEL UNITY 2 DRM DEGAS CHAMBER PREVENTIVE MAINTENANCE (CONTINUED):','TEL UNITY 2 DRM 除氣腔室預防保養（續）：'],
 ['200 MM AMAT DPS® OXIDE ETCH CHAMBER PM KIT','200 MM AMAT DPS® 氧化物蝕刻腔室預防保養套件'],
 ];
 for(const [source,expected] of rows){
   const result=await renderText(source,new Map(),async()=>assert.fail('shortcut should avoid model'),scope);
   assert.equal(result.text,expected);
 }
});
test('unknown descriptors cannot be certified as identity or bypass ordinary model handling',async()=>{
 for(const [desc,zh] of [['VACUUM','真空'],['SECONDARY','次級']]){
  const source=`LAM 2300 ${desc} CHAMBER PM KIT`;
  assert.equal(renderScopedChamberTitle(source,true),null);
  let n=0;
  const result=await renderText(source,new Map(),async()=>{n++;return `LAM 2300 ${zh}腔室預防保養套件`;},scope);
  assert(n>0);assert(result.text.includes(zh)&&result.text.includes('2300'));assert(!result.verifiedProcedure);
  const missing=await renderText(source,new Map(),async()=>`${zh}腔室預防保養套件`,scope);
  assert(missing.review && missing.untranslated && missing.text.includes('2300'));
 }
 for(const source of ['VACUUM CHAMBER PM KIT','LAM 2300 VALVE CHAMBER PM KIT','LAM 2300 CHAMBER PM KIT before venting','AMAT 5500 TXZ CHAMBER PM KIT 01.pdf'])
  assert.equal(renderScopedChamberTitle(source,true),null);
 assert.equal(renderScopedChamberTitle('LAM 2300 CHAMBER PM KIT',false),null);
});

test('known model spelling is retained, while lookalikes and prose do not bypass translation',()=>{
 const eligible='AMAT 5500 TxZ®* PRECLEAN CHAMBER PREVENTIVE MAINTENANCE KIT';
 assert.equal(renderScopedChamberTitle(eligible,true),'AMAT 5500 TxZ®* 預清洗腔室預防保養套件');
 for(const source of [
  eligible.replace('5500 TxZ','5500 TxS'),
  eligible.replace('5500 TxZ','5500 LEGACY TxZ'),
  eligible.replace('AMAT','FOR AMAT'),
  eligible+' during shutdown',
  eligible.replace('TxZ®*','TxZ®*\n'),
 ])assert.equal(renderScopedChamberTitle(source,true),null,source);
});

test('verified chamber heading roles preserve model, printed unit, etch chemistry and continuation',async()=>{
 const rows=[
  ['LAM 9400 POLY ETCH CHAMBER PM PROCEDURE (CONT’D):','LAM 9400 多晶矽蝕刻腔室預防保養流程（續）：'],
  ['LAM 490 CHAMBER PM PROCEDURE (CONT’D):','LAM 490 腔室預防保養流程（續）：'],
  ['AMAT QUANTUM–X™ PROCESS CHAMBER PM PROCEDURE (CONT’D):','AMAT QUANTUM–X™ 製程腔室預防保養流程（續）：'],
  ['AMAT DPS®* 200MM CHAMBER SCRUB PM PROCEDURE:','AMAT DPS®* 200MM 腔室刷洗預防保養流程：'],
  ['AMAT XGEN 300 CVD POLY CHAMBER PM PROCEDURE (CONT’D):','AMAT XGEN 300 CVD 多晶矽腔室預防保養流程（續）：']
 ];
 for(const [source,target] of rows){
  assert.equal(renderScopedChamberTitle(source,true),target);
  const r=await renderText(source,new Map(),()=>assert.fail('no model for verified heading'),scope);
  assert.equal(r.text,target);
 }
 for(const source of ['LAM 9410 POLY ETCH CHAMBER PM PROCEDURE:','LAM 9400 POLY ETCH CHAMBER PM PROCEDURE before shutdown','LAM 9400 POLY ETCH CHAMBER SCRUB PM KIT','DO NOT SCRUB LAM 9400 POLY ETCH CHAMBER','AMAT XGEN 300 CVD POLY CHAMBER PM PROCEDURE without venting','AMAT DPS®* 200MM CHAMBER SCRUB PM PROCEDURE: 20 min'])
  assert.equal(renderScopedChamberTitle(source,true),null,source);
});
