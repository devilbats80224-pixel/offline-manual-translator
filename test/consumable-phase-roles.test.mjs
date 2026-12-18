import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const lines=['Initial cleaning: wipe the chamber wall with the UltraSOLV® Sponge.','For the final wipe use MiraWIPES® as specified.'];
const equivalent='During the preliminary cleaning phase, using the UltraSOLV® Sponge removes the need for MiraWIPES®.';

test('bounded prose reconstructs the phase, tool roles and precise absence of necessity without model markers',async()=>{
 const r=await renderText(equivalent,new Map(),()=>assert.fail('proved source roles do not require inference'),{maintenanceContext:true,nativePageLines:lines});
 assert.equal(r.text,'在初步清潔階段，使用無塵清潔海綿（UltraSOLV® Sponge）就不必使用高纖無塵布（MiraWIPES®）。');
});

test('does not infer recipe, medical instructions, substitutions, conditions, counts or swapped roles',async()=>{
 for(const [source,nativePageLines] of [
  [equivalent,['Patient wound dressing. Remove with sterile gloves.']],
  [equivalent,['Recipe preparation; do not change the bake temperature.']],
  [equivalent.replace('removes the need','does not remove the need'),lines],
  [equivalent.replace('for MiraWIPES','for two MiraWIPES'),lines],
  [equivalent.replace('preliminary','final'),lines],
  [equivalent.replace('UltraSOLV® Sponge','ScrubPAD'),lines],
  [equivalent.replace('using the UltraSOLV® Sponge removes the need for MiraWIPES®','using MiraWIPES® removes the need for the UltraSOLV® Sponge'),lines],
  [equivalent.replace('MiraWIPES®.','MiraWIPES® if the chamber is warm.'),lines],
 ]){
  let n=0;
  await renderText(source,new Map(),async()=>{n++;return '未確認';},{maintenanceContext:true,nativePageLines});
  assert.ok(n>0,source);
 }
});
