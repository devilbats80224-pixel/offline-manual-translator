import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderCleaningGrammar} from '../src/supply-labels.mjs';
const step='Repeat steps 4 to 9, scrubbing the remaining areas of the chamber wall assembly.';
const care='Rinse the UltraSOLV® Sponge and unload the 360 Grit Diamond ScrubPAD as needed';
test('repeat and consumable maintenance preserve range, target, separate objects, and conditional scope',()=>{
 assert.equal(renderCleaningGrammar(step+' '+care),'重做步驟 4～9，刷洗腔室內壁總成其餘區域。視需要沖洗 UltraSOLV® 無塵清潔海綿，並清除 360 Grit 鑽石研磨墊（Diamond ScrubPAD）上的沉積物。');
 for(const s of [step.replace('4 to 9','9 to 4')+' '+care,step.replace('scrubbing','rinsing')+' '+care,step+' Do not '+care,step+' '+care.replace('Diamond ScrubPAD','wafer'),step+' '+care.replace('as needed','before use'),step+' '+care.replace('and unload','to unload'),step+' '+care+' with IPA',step+' '+care.replace('Rinse','Never rinse'),step+' '+care.replace('UltraSOLV® Sponge','UltraSOLV® Swab')])assert.equal(renderCleaningGrammar(s),null,s);
});
