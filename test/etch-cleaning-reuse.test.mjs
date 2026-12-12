import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {renderCleaningProcedure} from '../src/cleaning-context.mjs';
const terms=parseGlossary(defaultTerms('fab'));
test('reuses a sourced vacuum-after-scrubbing action without model calls',async()=>{
 const x=await renderText('Vacuum the scrubbed areas to ensure final removal of loosened particles.',terms,()=>assert.fail('known maintenance phrase called the model'));
 assert.equal(x.text,'把刷過的區域吸塵，清掉已刷鬆的微粒。');
 assert.equal(x.verifiedProcedure,true);
});
test('keeps explicitly named direction, material and waste destination separate',()=>{
 assert.equal(renderCleaningProcedure('To clear ScrubPAD of sludge, wipe lightly, in one direction, with an UltraSOLV Sponge'),
  '把研磨墊在無塵清潔海綿上往同一方向輕輕擦，清掉墊上沾到的泥狀殘渣。');
 assert.equal(renderCleaningProcedure('Unload the UltraSOLV Sponge by rinsing out with DI water and wringing out into a HazMat container'),
  '用去離子水（DI Water）沖掉無塵清潔海綿上的殘渣，再擰乾海綿，讓擰出的液體流進有害廢棄物容器。');
 assert.equal(renderCleaningProcedure('Vacuum the scrubbed areas unless the specimen is wet'),null);
 assert.equal(renderCleaningProcedure('To clear ScrubPAD of sludge, wipe lightly, in one direction, with a cotton cloth'),null);
 assert.equal(renderCleaningProcedure('Unload the UltraSOLV Sponge by rinsing out with IPA and wringing out into a HazMat container'),null);
});
