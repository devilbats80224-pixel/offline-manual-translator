import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';

const fixture='Use a dampened UltraSOLV™ Sponge to wipe down all areas of the Oxide ETCH Chamber, slit valve, and turbo flange to remove flakes and gross deposition buildup (See Figure 16b).';
test('scoped maintenance route translates the whole wipe and does not invent the liquid',async()=>{
 const draft=await renderText(fixture,new Map(),async()=>assert.fail('verified complete clause should not require model'),{maintenanceContext:true});
 assert.equal(draft.text,'用已沾濕的無塵清潔海綿（UltraSOLV™）擦拭氧化物蝕刻 Chamber、狹縫閥和 Turbo 法蘭的所有區域，清除剝落物及大量堆積的沉積物（見圖 16b）。');
 assert.ok(!/去離子水|IPA|浸透|快速/.test(draft.text));
});
test('do not substitute surface, cleaning carrier, action, degree or residue based on a similar sentence',()=>{
 for(const different of [
  fixture.replace('slit valve','gate valve'),fixture.replace('Sponge','Wiper'),fixture.replace('dampened','soaked'),
  fixture.replace('all areas','the outer edge'),fixture.replace('turbo flange','pump'),fixture.replace('flakes','particles'),
  fixture.replace('to remove','without removing'),
 ])assert.equal(readVerifiedCleaningClause(different),null);
});
