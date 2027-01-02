import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';

const example='Fully submerge the quartz piece in DI water or place it under a steady flow of DI water. Use HT4513PD-10-1 1350 grit Diamond ScrubPAD to gently remove deposits from the quartz piece.';
const reading='將石英零件完全浸在去離子水中，或置於持續流動的去離子水下。用 HT4513PD-10-1 1350 Grit 鑽石研磨墊（Diamond ScrubPAD）輕輕刷掉石英零件上的沉積物。';

test('verified quartz procedure applies a complete local reading before the model', async()=>{
 assert.equal(readVerifiedCleaningClause(example),reading);
 const result=await renderText(example,new Map(),()=>assert.fail('should not ask model to retranslate the verified procedure'));
 assert.equal(result.text,reading);
 assert.equal(result.verifiedProcedure,true);
 assert.equal(Boolean(result.review),false);
});
test('quartz clause does not silently change liquid, alternative, item, intensity or extra instructions',()=>{
 for(const fromTo of [['DI water','water'],['or place','and place'],['1350 grit','360 grit'],['HT4513PD-10-1','HT4754'],['gently remove','aggressively remove'],['deposits from the quartz piece','deposits from the wafer']]){
  assert.equal(readVerifiedCleaningClause(example.replace(...fromTo)),null);
 }
 assert.equal(readVerifiedCleaningClause(example+' Then bake it.'),null);
});
