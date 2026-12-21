import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';

test('typed chuck caption retains gentle wiping, light DI moisture and approved equipment name',async()=>{
 const caption='Figure 27b: Gently wipe the wafer chuck surface using a MiraWIPE™ slightly dampened with DI water.';
 const r=await renderText(caption,new Map(),async()=>assert.fail('closed caption must not fall back'));
 assert.equal(r.text,'圖 27b：用去離子水稍微沾濕的高纖無塵布（MiraWIPE™），輕輕擦拭晶圓夾盤表面。');
 assert.equal(r.review,false);
});
test('guard refuses alternate fluids/tools/targets, added actions, timing, or an unspecified cleaning target',()=>{
 for(const s of [
  'Gently wipe the wafer carrier surface using a MiraWIPE lightly dampened with DI water',
  'Gently wipe the wafer chuck surface using a MiraWIPE lightly dampened with IPA',
  'Gently wipe the wafer chuck surface using a MiraSWAB lightly dampened with DI water',
  'Gently wipe and rinse wafer chuck surface using a MiraWIPE lightly dampened with DI water',
  'Gently wipe wafer chuck surface using a MiraWIPE lightly dampened with DI water for 20 s',
  'Clean and clear the surface using a MiraWIPE lightly dampened with DI water',
  'Gently wipe wafer chuck surface using a MiraWIPE saturated with DI water',
 ])assert.equal(readCleaningCaption(s),null);
});
