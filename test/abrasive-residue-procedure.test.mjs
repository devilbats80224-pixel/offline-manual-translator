import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText, glossarySeed, parseGlossary} from '../src/core.mjs';

const cases=[
 ['Using the HT7000-1, 220 Grit Diamond ScrubPAD® and the HT8200 UltraSOLV® sponge, continue to remove deposition from the affected area of the cover. Use the same method as described above.',
  /HT7000-1 220 Grit 鑽石研磨墊（ScrubPAD®）.*HT8200 無塵清潔海綿（UltraSOLV®）.*依照上述方法繼續清除外蓋受影響區域的沉積物/u],
 ['To remove deposition from remaining hard-to-reach areas (such as the o-ring grooves and holes), use the HT6000-11 500 Grit Diamond ScrubTIP® to reach these areas. Unload the ScrubTIP® as needed, using the same method as described above to unload the ScrubPADS.',
  /HT6000-11 500 Grit 鑽石研磨頭（ScrubTIP®）.*O 型環溝槽和孔洞.*視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（ScrubTIP®）上的沉積物/u],
 ['For flatter surfaces, apply the HT7001-1 400 Grit Diamond ScrubDISK® or the HT7002-1 1200 Grit Diamond ScrubDISK® to the FT101 ErgoSCRUB®. Dampen the ScrubDISK® with DI water and scrub the affected area. Unload excess deposition from the ScrubDISK®, using the same method as the ScrubPADS described above.',
  /HT7001-1 400 Grit 鑽石研磨片（ScrubDISK®）或 HT7002-1 1200 Grit 鑽石研磨片（ScrubDISK®）裝到 FT101 ErgoSCRUB®.*用去離子水沾濕研磨片（ScrubDISK®），再刷洗受影響的區域.*清除研磨片（ScrubDISK®）上多餘的沉積物/u]
];
const options={maintenanceContext:true};
test('recognized abrasive maintenance translates whole procedures and preserves printed tool data without model inference',async()=>{
 for(const [input,output] of cases){
   let attempts=0;
   const draft=await renderText(input,parseGlossary(glossarySeed),async()=>{attempts++;return '';},options);
   assert.equal(draft.verifiedProcedure,true);
   assert.equal(draft.untranslated,undefined);
   assert.match(draft.text,output);
   assert.equal(attempts,0);
 }
});
test('a PDF paragraph break after mounting does not omit the rest of the operation',async()=>{
 const [mount,clean]=cases[2][0].split(/(?<=\.) (?=Dampen)/u);
 for(const [source,anchor] of [[mount,/FT101 ErgoSCRUB® 手柄/u],[clean,/去離子水.*研磨片.*多餘的沉積物/u]]){
  const r=await renderText(source,parseGlossary(glossarySeed),async()=>'',options);
  assert.equal(r.verifiedProcedure,true);
  assert.match(r.text,anchor);
 }
});
test('unsupported chemistry, wrong tool type, added prohibition and missing tooling do not qualify as verified procedure',async()=>{
 for(const source of [
   cases[2][0].replace('DI water','solvent'),
   cases[1][0].replaceAll('ScrubTIP®','ScrubDISK®'),
   'Do not '+cases[0][0],
   cases[2][0].replace('the FT101 ErgoSCRUB®','an unknown carrier'),
 ]){
  const draft=await renderText(source,parseGlossary(glossarySeed),async()=>'',options);
  assert.notEqual(draft.verifiedProcedure,true);
  assert.equal(draft.untranslated,true);
 }
});
