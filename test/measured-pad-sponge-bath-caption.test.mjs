import test from 'node:test';import assert from 'node:assert/strict';
import {readCleaningCaption} from '../src/supply-labels.mjs';
import {renderText} from '../src/core.mjs';
test('measured DI caption describes only both source tools and exact quantity',async()=>{
 const r=await renderText('Figure 12a: 420 Grit Diamond ScrubPAD™ and UltraSOLV™ Sponge in 1.5-liter DI water.',new Map(),async()=>assert.fail('known caption cannot fall back'));
 assert.equal(r.text,'圖 12a：1.5 公升去離子水中的 420 Grit 鑽石研磨墊（ScrubPAD™）和無塵清潔海綿（UltraSOLV™）。');
 assert.equal(readCleaningCaption('Diamond ScrubPAD and sponge in 2 liter DI water'),'2 公升去離子水中的鑽石研磨墊（ScrubPAD）和海綿。');
});
test('does not guess liquid, measure, role or further action',()=>{
 for(const s of ['Diamond ScrubPAD and sponge in 1 liter water','Diamond ScrubPAD and sponge in 1 liter IPA','Diamond ScrubPAD and sponge in 1 liter DI water for 2 min','Diamond ScrubPAD and sponge in 1 liter DI water, then scrub','Diamond ScrubBELT and sponge in 1 liter DI water','Diamond ScrubPAD and sponge in DI water'])assert.equal(readCleaningCaption(s),null);
});
