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
