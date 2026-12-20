import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWipeActionRelationship} from '../src/wipe-action-roles.mjs';
import {renderText} from '../src/core.mjs';

const context=['Close the vacuum chamber and prepare for the final wipe with an IPA-saturated MiraWIPE™.'];
const fresh='7) Use a fresh IPA-saturated MiraWIPE™ to wipe the upper reflector plate.';
const freshly=fresh.replace('fresh IPA','freshly IPA');
test('the fresh cloth and the freshly IPA-saturated cloth preserve their different qualifiers',async()=>{
 for(const [source,expected] of [
  [fresh,'7) 用沾透 IPA 的全新 MiraWIPE™ 高纖無塵布擦拭上方反射板。'],
  [freshly,'7) 用剛沾透 IPA 的 MiraWIPE™ 高纖無塵布擦拭上方反射板。'],
  ['12. Wipe the top reflector plate with a fresh IPA-saturated MiraWIPE®.',
   '12. 用沾透 IPA 的全新 MiraWIPE® 高纖無塵布擦拭上方反射板。'],
 ]){
  const d=await renderText(source,new Map(),async()=>assert.fail('scoped verified role must not call the model'),{maintenanceContext:true,nativePageLines:[...context,source]});
  assert.equal(d.text,expected);
 }
});
test('wrong target, liquid, wetness, action or missing corroborating final-wipe context cannot borrow the rule',()=>{
 assert.equal(resolveWipeActionRelationship(fresh,[fresh]),null);
 assert.equal(resolveWipeActionRelationship(fresh,['stage the tools for your next cleaning']),null);
 for(const changed of [
  fresh.replace('IPA-saturated','DI water-saturated'), fresh.replace('IPA-saturated','IPA dampened'),
  fresh.replace('upper','underside of the'),fresh.replace('MiraWIPE','MiraSWAB'),
  fresh.replace('to wipe','without wiping'),fresh.replace('Use a fresh','Use a used'),
 ])assert.equal(resolveWipeActionRelationship(changed,context),null);
});
