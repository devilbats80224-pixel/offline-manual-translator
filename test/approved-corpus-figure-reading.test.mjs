import test from 'node:test';
import assert from 'node:assert/strict';
import {glossarySeed,parseGlossary,renderText} from '../src/core.mjs';
import {hasUntranslatedMaintenanceHeading} from '../src/maintenance-headings.mjs';

const terms=parseGlossary(glossarySeed);
const resolve=source=>renderText(source,terms,async input=>input,{maintenanceContext:true});

test('explicit figure roles preserve directional object, observed order, and printed figure IDs without a model',async()=>{
 const pull='Figure 42b: Pull the ScrubPAD™ across the UltraSOLV® Sponge';
 const observed='Fig. 17c: What the MiraWIPE™ was able to remove after the standard fab wiper';
 for(const [source,want] of [[pull,'圖 42b：把清潔研磨墊（ScrubPAD™）沿著 UltraSOLV® 無塵清潔海綿的表面拉過。'],
  [observed,'圖 17c：先用現場標準擦拭布擦過後，再用高纖無塵布（MiraWIPE™）去除的殘留物。']]){
  const actual=await renderText(source,terms,()=>{throw new Error('source-verified caption must not go to inference');},{maintenanceContext:true});
  assert.equal(actual.text,want);
  assert.equal(actual.untranslated??false,false);
  assert.equal(actual.review,false);
 }
});

test('closed caption roles do not spill into reversed, negated, modified or unnumbered prose',async()=>{
 for(const source of [
  'Figure 42b: Pull the UltraSOLV® Sponge across the ScrubPAD™',
  'Figure 42b: Do not pull the ScrubPAD™ across the UltraSOLV® Sponge',
  'Figure 42b: Pull the ScrubPAD™ across the UltraSOLV® Sponge twice',
  'Fig. 17c: What the MiraWIPE™ was unable to remove after the standard fab wiper',
  'Fig. 17c: What the MiraWIPE™ was able to remove before the standard fab wiper',
  'Pull the ScrubPAD™ across the UltraSOLV® Sponge',
 ]){
  const result=await resolve(source);
  assert.doesNotMatch(result.text,/沿著 UltraSOLV® 無塵清潔海綿的表面拉過|去除的殘留物。/u);
 }
});

test('closed AMAT etch PM continuation preserves vendor and heading punctuation, not a fabricated model or process',async()=>{
 const continuation="AMAT ETCH PM PROCEDURE (CONT'D):";
 for(const [source,want] of [[continuation,'AMAT 蝕刻機定期保養流程（續）：'],['AMAT ETCH PM PROCEDURE','AMAT 蝕刻機定期保養流程']]){
  const actual=await renderText(source,terms,()=>{throw new Error('verified heading must not go to inference');});
  assert.equal(actual.text,want);
  assert.equal(hasUntranslatedMaintenanceHeading(source,source),true);
  assert.equal(hasUntranslatedMaintenanceHeading(source,want),false);
 }
 assert.equal(hasUntranslatedMaintenanceHeading(continuation,'AMAT 蝕刻機定期保養流程：'),true);
 for(const source of ['AMAT OXIDE ETCH PM PROCEDURE (CONT’D):','AMAT ETCH PM PROCEDURE (CONT’D): Do not restart.']){
  const actual=await resolve(source);
  assert.notEqual(actual.text,'AMAT 蝕刻機定期保養流程（續）：');
 }
});
