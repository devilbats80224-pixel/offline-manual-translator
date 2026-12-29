import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readMaintenanceMethodContinuation} from '../src/maintenance-method-continuation.mjs';
const terms=parseGlossary(defaultTerms('fab'));
test('complete independently composed shared method and consumable clauses bypass unavailable model while retaining exact roles',async()=>{
 for(const [source,pattern] of [
 ['Repeat the same process to clean the isolation valve.',/重複.*隔離閥/u],
 ['Continue to scrub remaining areas of Oxide Etch Chamber using the same technique described in steps 4 and 6.',/步驟 4 與 6.*氧化層蝕刻.*其餘/u],
 ['Using the same technique, wipe the inside of the process chamber with UltraSOLV® Sponge.',/相同手法.*UltraSOLV® Sponge.*製程 Chamber內部/u],
 ['When cleaning of the Degas Heater is complete, move on to scrubbing the lower region of the Degas Chamber walls using the same technique.',/加熱器.*後.*內壁.*下方/u],
 ['When finished with the scrub portion of PM, replace DI water with fresh DI water and rinse out UltraSOLV® Sponge in fresh DI water.',/去離子水.*新的去離子水.*沖洗.*UltraSOLV® Sponge/u],
 ['Replace the small bucket of DI water with fresh DI water and proceed to rinse out HT4754 UltraSOLV® Sponge to prepare the isolation valve for the Final IPA Wipe Procedure.',/去離子水.*沖洗.*HT4754.*隔離閥.*IPA/u],
 ['Replace the container with fresh DI water after completing half of Oxide Etch Chamber scrub.',/氧化層蝕刻.*一半.*後.*去離子水/u],
 ['MiraWIPES® and MiraSWABS™ are the key steps for defect reduction and improving tool recovery.',/高纖無塵布.*MiraWIPES®.*清潔棒.*MiraSWABS™.*減少缺陷.*復機/u]
 ]){
  let calls=0;const r=await renderText(source,terms,async()=>{calls++;throw Error('no model')},{maintenanceContext:true});
  assert.match(r.text,pattern,source);assert.equal(r.untranslated,false);assert.equal(r.verifiedProcedure,false);assert.equal(calls,0);
 }
});
test('unknown source roles, qualifiers, missing fragments and altered direction are not silently supplied',()=>{
 for(const source of [
 'Repeat the same process to clean the pump port tomorrow.',
 'Continue to scrub remaining areas of unknown Chamber using the same technique described in steps 4 and 6.',
 'Using same technique, wipe the outside of the VAT valve with HT4754 UltraSOLV® Sponge.',
 'When cleaning of the Degas Heater is incomplete, move on to scrubbing the upper region of the Degas Chamber walls using the same technique.',
 'Replace the container with fresh IPA after completing half of Oxide Etch Chamber scrub.',
 'Replace DI water with fresh DI water and',
 'MiraWIPES® are not the key step for defect reduction and improved tool recovery.'
 ])assert.equal(readMaintenanceMethodContinuation(source),null,source);
});
