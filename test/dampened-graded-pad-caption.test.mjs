import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';
test('keeps grit, tool and existing moisture without guessing a liquid',async()=>{
 const r=await renderText('Figure 31b: Lightly dampened 420 Grit Diamond ScrubPAD®.',new Map(),async()=>assert.fail('known caption should not fall back'));
 assert.equal(r.text,'圖 31b：稍微沾濕的 420 Grit 鑽石研磨墊（Diamond ScrubPAD®）。');
});
test('does not merge tools or infer grit, action or chemistry',()=>{
 for(const s of ['Dampened Diamond ScrubPAD','Dampened 420 Grit Diamond ScrubBELT','Dampened 420 Grit Diamond ScrubPAD with IPA','Dampened 420 Grit Diamond ScrubPAD wiping the surface'])assert.equal(readCleaningCaption(s),null);
});
