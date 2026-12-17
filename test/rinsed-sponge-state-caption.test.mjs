import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const body='UltraSOLV® Sponge free of deposition after rinse in DI water';
test('same manufacturer figure usage across two editions names deposit-free state, not another action',async()=>{
 for(const id of ['84','103']){
  const r=await renderText('Fig '+id+': '+body,new Map(),()=>{throw Error('no model expected');});
  assert.equal(r.text,'圖 '+id+'：用去離子水沖洗後，無塵清潔海綿（UltraSOLV® Sponge）已無沉積物。');
 }
});
test('changed action, polarity, solvent or added procedural condition cannot reuse the state caption',async()=>{
 for(const changed of [
  body.replace('free of deposition','not free of deposition'),
  body.replace('DI water','IPA'),
  body.replace('after','before'),
  'Transfer the UltraSOLV® Sponge after rinse in DI water',
  'Rinse the UltraSOLV® Sponge in DI water to remove deposition',
  body+' for an additional 5 seconds',
  body.replace('UltraSOLV® Sponge','substrate')
 ]){
  let calls=0;
  const r=await renderText('Fig 84: '+changed,new Map(),async()=>{calls++;return '';});
  assert.doesNotMatch(r.text,/海綿（UltraSOLV® Sponge）已無沉積物/u);
  assert.ok(calls>0||r.review);
 }
});
