import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';

test('known maintenance clause goes directly to the preview without the model',async()=>{
 const never=async()=>assert.fail('a complete known source clause should not run the model');
 const x=await renderText('As loosened residue builds up on the Degas Heater, use a lightly dampened HT4754 UltraSOLV Sponge to wipe the Degas Heater clean of residue.',new Map(),never);
 assert.equal(x.verifiedProcedure,true);
 assert.match(x.text,/除氣加熱器.*微濕.*HT4754.*擦掉.*殘留物/u);
 const y=await renderText('If the lift ring has not been removed and cleaned before, it will require an extra 360 grit diamond ScrubPAD to remove the process buildup.',new Map(),never);
 assert.match(y.text,/若.*從未拆下清潔.*額外.*360.*清除.*堆積物/u);
 assert.equal(y.verifiedProcedure,true);
});
test('do not drop a changed grit, location, fluid instruction, or unrelated tool',()=>{
 const exact='If the lift ring has not been removed and cleaned before, it will require an extra 360 grit diamond ScrubPAD to remove the process buildup';
 assert.equal(readVerifiedCleaningClause(exact.replace('360','800')),null);
 assert.equal(readVerifiedCleaningClause(exact.replace('lift ring','wafer')),null);
 assert.equal(readVerifiedCleaningClause(exact.replace('has not','has')),null);
 assert.equal(readVerifiedCleaningClause(exact+'; keep the pad dry'),null);
 const wipe='As loosened residue builds up on the Degas Heater, use a lightly dampened HT4754 UltraSOLV Sponge to wipe the Degas Heater clean of residue';
 assert.equal(readVerifiedCleaningClause(wipe.replace('HT4754','HT5790S')),null);
 assert.equal(readVerifiedCleaningClause(wipe.replace('lightly dampened','fully soaked')),null);
 assert.equal(readVerifiedCleaningClause(wipe.replace('wipe the Degas Heater','wipe the wafer')),null);
});

test('paired finishing tools and fully wet microfiber retain their exact roles',()=>{
 const paired='Using HT5790S MiraWIPES and HT1511FC MiraSWABS during the final wipe step is critical for effectively removing particles.';
 assert.match(readVerifiedCleaningClause(paired),/HT5790S.*高纖無塵布搭配 HT1511FC.*拭子.*微粒/u);
 assert.equal(readVerifiedCleaningClause(paired.replace('HT1511FC','HT1732')),null);
 const wet='The microfiber characteristic of MiraWIPE will appear not to absorb DI water. DI water must be worked into the tight microfiber in order to saturate it. This characteristic is what makes MiraWIPE more effective in removing particles.';
 assert.match(readVerifiedCleaningClause(wet),/看起來不太吸去離子水.*直到整塊布完全浸透.*去除微粒/u);
 assert.equal(readVerifiedCleaningClause(wet.replace('DI water must','IPA must')),null);
 assert.equal(readVerifiedCleaningClause(wet.replace('in order to saturate it','without saturating it')),null);
});

test('the final wipe templates keep the saturated tool and surface separate',()=>{
 const groove='During the final wipe of preventive maintenance, use HT1511FC MiraSWABS saturated with IPA to wipe deposition out of hard-to-reach areas, focusing on the grooves on top of the heater assembly.';
 assert.match(readVerifiedCleaningClause(groove),/浸透異丙醇.*HT1511FC.*拭子.*擦掉.*加熱器總成上方.*凹槽/u);
 assert.equal(readVerifiedCleaningClause(groove.replace('IPA','DI water')),null);
 assert.equal(readVerifiedCleaningClause(groove.replace('top','bottom')),null);
 const rinse='Rinse the HT4754 UltraSOLV sponge with DI water and wipe the whole chamber before inspection. One HT4536D 360 grit diamond ScrubPAD should be enough for the initial Degas Heater and chamber scrub.';
 assert.match(readVerifiedCleaningClause(rinse),/去離子水沖洗.*海綿墊.*整個腔室.*一片.*360.*應該就夠/u);
 assert.equal(readVerifiedCleaningClause(rinse.replace('should be enough','must always be enough')),null);
 assert.equal(readVerifiedCleaningClause(rinse.replace('360 grit','800 grit')),null);
});

test('paired wiper and swab explanation identifies the swab without adding a new operation',()=>{
 const x='Important to use MiraWIPES along with the MiraSWABS as the swabs will pull loose deposition out on top of the heater assembly.';
 assert.match(readVerifiedCleaningClause(x),/高纖無塵布.*拭子搭配使用。拭子會把鬆動的沉積物帶到加熱器總成上方。$/u);
 assert.equal(readVerifiedCleaningClause(x.replace('as the swabs','as the wipes')),null);
});

test('cross-manual pad and sponge cleaning keep the two roles, conditions and source figures',async()=>{
 const pad='When ScrubPAD loads up with residue, pull across UltraSOLV® Sponge to unload ScrubPAD to maintain its function and efficiency (See Fig 4 & 5).';
 const sponge='As UltraSOLV® Sponge becomes loaded with residue, rinse it in a container of DI water (See Fig 6).';
 const verified=async()=>assert.fail('verified maintenance grammar unexpectedly used the model');
 const p=await renderText(pad,new Map(),verified,{documentMaintenanceContext:true});
 assert.match(p.text,/研磨墊.*沾滿殘留物.*拉過.*海綿.*清掉墊上的殘留物.*維持.*圖 4、5/u);
 const s=await renderText(sponge,new Map(),verified,{documentMaintenanceContext:true});
 assert.match(s.text,/海綿.*沾滿殘留物.*裝有去離子水的容器.*沖洗.*圖 6/u);
 for(const original of [pad.replace('across UltraSOLV® Sponge','across the wafer'),sponge.replace('DI water','IPA'),sponge.replace('rinse it','dry it')]){
  const r=await renderText(original,new Map(),async()=>null,{documentMaintenanceContext:true});
  assert.notEqual(r.verifiedProcedure,true);
 }
});

test('a punctuation/connector change does not discard the prep limit or the figure reference',async()=>{
 const start='Using DI water, lightly dampen UltraSOLV Sponge and HT4536D 360 grit diamond ScrubPAD';
 const limit='items are only lightly dampened and not dripping with DI water';
 const baseline=start+'. Ensure '+limit+' (see figure 12b).';
 const variant=start+', ensuring '+limit+'. (see Fig.\n12b).';
 const expected=readVerifiedCleaningClause(baseline);
 assert.match(expected,/用去離子水稍微沾濕.*海綿.*HT4536D 360 Grit.*只要微濕，不可滴水.*見圖 12b/u);
 const row=await renderText(variant,new Map(),async()=>assert.fail('no inference is needed for verified wording'),{documentMaintenanceContext:true});
 assert.equal(row.verifiedProcedure,true);
 assert.equal(row.text,expected);
});

test('similar words do not override independent actions, exact consumables, liquids or the wetness condition',()=>{
 const sample='Using DI water, lightly dampen UltraSOLV Sponge and HT4536D 360 grit diamond ScrubPAD, ensuring items are only lightly dampened and not dripping with DI water (see Fig. 12b).';
 for(const [from,to] of [
  [', ensuring','; only if'],['not dripping','dripping'],['only lightly dampened','fully soaked'],
  ['Using DI water','Using IPA'],['with DI water','with IPA'],['HT4536D','HT4536DW'],
  ['360','800'],['and HT4536D','or HT4536D'],['Fig. 12b','Fig. 12b and replace the heater'],
 ]){
  assert.equal(readVerifiedCleaningClause(sample.replace(from,to)),null,from);
 }
});
