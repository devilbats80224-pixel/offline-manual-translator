import {miraWipeMaterialRoleConflict} from '../src/approved-consumable-brands.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence,guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {glossarySeed,parseGlossary,renderText} from '../src/core.mjs';
import {renderCleaningGrammar} from '../src/supply-labels.mjs';
const terms=parseGlossary(glossarySeed);

test('repeated maintenance body roles preserve typed parts, load versus unload, rinse versus wring and explicit direction',async()=>{
 const rows=[
  ['• Use fresh MiraSAT™ wipes to confirm cleanliness.','• 用新的 MiraSAT™ 擦拭布確認是否乾淨。'],
  ['Attach HT9871DC3-10, 400 Grit Diamond ScrubDISK™ onto FT987 Soft ErgoSCRUB™.','把 HT9871DC3-10、400 Grit 的鑽石研磨圓片（Diamond ScrubDISK™）裝到 FT987 Soft ErgoSCRUB™ 上。'],
  ['Attach HT9871DC3-10, 400 Grit Diamond ScrubDISK™ onto FT987 Soft ErgoSCRUB™ handle','把 HT9871DC3-10、400 Grit 的鑽石研磨圓片（Diamond ScrubDISK™）裝到 FT987 Soft ErgoSCRUB™ 握柄上。'],
  ['As loose deposition begins to build up within the process chamber, take UltraSOLV™ Sponge and wipe the area free of deposition (See Fig 7)','當鬆脫的沉積物開始堆積在製程 Chamber 內時，用 UltraSOLV™ 無塵清潔海綿把該區的沉積物擦掉（見圖 7）。'],
  ['As deposition begins to release from chamber areas, remove by taking the dampened UltraSOLV™ Sponge and wiping the affected area (See Fig 7)','沉積物開始從 Chamber 表面鬆脫時，用已沾濕的 UltraSOLV™ 無塵清潔海綿擦拭受影響區域，去除沉積物（見圖 7）。'],
  ['It will be important to keep the UltraSOLV™ Sponge moist and clear of excess deposition by replacing the sponge into the container of DI water and rinsing clear (See Fig 7)','將 UltraSOLV™ 無塵清潔海綿放回盛有去離子水的容器中沖洗乾淨，讓海綿保持濕潤，避免累積過多沉積物（見圖 7）。'],
  ['Pull ScrubPAD™ across the UltraSOLV™ Sponge in one direction to also free ScrubPAD™ of deposition (See Fig 7, 8 & 9)','把 ScrubPAD™ 研磨墊沿同一方向拉過 UltraSOLV™ 無塵清潔海綿，也能去除研磨墊上的沉積物（見圖 7、8、9）。'],
  ['As Diamond ScrubPAD™ begins to load up with deposition, pull across UltraSOLV™ Sponge to unload ScrubPAD™ (See Fig 7 & 8)','鑽石研磨墊（Diamond ScrubPAD™）開始累積沉積物時，把研磨墊拉過 UltraSOLV™ 無塵清潔海綿，清除研磨墊上的沉積物（見圖 7、8）。'],
  ['As UltraSOLV™ ScrubPAD begins to load-up with deposition; it can be cleaned off by dragging across UltraSOLV™ Sponge in one direction (See Fig 7 & 8)','UltraSOLV™ ScrubPAD 研磨墊開始累積沉積物時，可沿同一方向把研磨墊拉過 UltraSOLV™ 無塵清潔海綿，去除沉積物（見圖 7、8）。'],
  ['As UltraSOLV™ Sponge begins to load-up with deposition; it can be rinsed off and rung-out in container of DI water (See Fig 7)','UltraSOLV™ 無塵清潔海綿開始累積沉積物時，可放進盛有去離子水的容器中沖洗，再擰掉水分（見圖 7）。'],
  ['Continue to rinse UltraSOLV™ Sponge as necessary to keep UltraSOLV™ Sponge slightly moist and free of deposition (See Fig 7 & 8)','視需要繼續沖洗 UltraSOLV™ 無塵清潔海綿，讓 UltraSOLV™ 無塵清潔海綿保持微濕且沒有沉積物（見圖 7、8）。'],
  ['Lightly moisten the HT9874 UltraSOLV™ Sponge with IPA and proceed to wipe the chamber area where the deposition had been removed by 400 Grit Diamond ScrubPAD™ (See Fig 7)','用 IPA 稍微沾濕 HT9874 UltraSOLV™ 無塵清潔海綿，再擦拭 Chamber 內已用 400 Grit 鑽石研磨墊（Diamond ScrubPAD™）去除沉積物的區域（見圖 7）。'],
  ['1. Use HT9871D-10 Diamond ScrubPAD™ on non-vacuum sealing vertical surfaces.','1. 在不屬於真空密封面的垂直表面使用 HT9871D-10 鑽石研磨墊（Diamond ScrubPAD™）。'],
 ];
 for(const [s,want] of rows){
  const r=await renderText(s,terms,()=>{throw Error('source-proven repeated body role used inference');},{maintenanceContext:true,documentMaintenanceContext:true});
  assert.equal(r.text,want,s);assert.equal(r.review,false,s);
 }
});
test('closed repeated body roles reject wrong liquid, reversal, missing direction, polarity, part and procedure qualifiers',()=>{
 for(const s of [
  'Attach FT987 Soft ErgoSCRUB™ onto HT9871DC3-10, 400 Grit Diamond ScrubDISK™',
  'Pull UltraSOLV Sponge across ScrubPAD in one direction to free ScrubPAD of deposition',
  'Pull ScrubPAD across the UltraSOLV Sponge in two directions to free ScrubPAD of deposition',
  'As Diamond ScrubPAD begins to load up with deposition, pull across UltraSOLV Sponge to load ScrubPAD',
  'As UltraSOLV Sponge begins to load-up with deposition; it can be rinsed off and rung-out in container of tap water',
  'Lightly moisten the HT9874 UltraSOLV Sponge with acetone and proceed to wipe the chamber area where the deposition had been removed by 400 Grit Diamond ScrubPAD',
  '1. Use HT9871D-10 Diamond ScrubPAD on vacuum sealing vertical surfaces',
  '1. Do not use HT9871D-10 Diamond ScrubPAD on non-vacuum sealing vertical surfaces',
 ])assert.equal(renderCleaningGrammar(s),null,s);
});
test('machine label and 3M credit keep exact printed model and registered status distinctions',async()=>{
 for(const [s,want] of [
  ['AMAT Producer® SE RPS Unit','AMAT Producer® SE RPS 模組'],
  ['*Scotch-Brite™ is trademark of 3M','*Scotch-Brite™ 是 3M 的商標。'],
  ['*Scotch-Brite™ is a registered trademark of 3M Corporation.','*Scotch-Brite™ 是 3M Corporation 的註冊商標。'],
 ]){
  const r=await renderText(s,terms,()=>{throw Error('exact machine or credit called inference');});
  assert.equal(r.text,want);assert.equal(r.review,false);
 }
});

test('remaining reviewed procedure roles preserve visual stop conditions, exact pad and safety exclusion',async()=>{
 for(const [s,want] of [
  ['2. Scrub chamber walls using HT9874D-10-1 Diamond ScrubPAD™.','2. 使用 HT9874D-10-1 鑽石研磨墊（Diamond ScrubPAD™）刷洗腔室壁。'],
  ['5. Continue wiping until MiraSAT™ shows no visible residue.','5. 持續擦拭，直到 MiraSAT™ 上看不到殘留物。'],
  ['Before area being scrubbed dries out, take the dampened UltraSOLV™ Sponge and wipe off deposition from WxP chamber (See Fig 9)','趁刷洗區域還沒乾，用已沾濕的 UltraSOLV™ 無塵清潔海綿擦掉 WxP Chamber 內的沉積物（見圖 9）。'],
  ['Use a dampened 600 Grit Diamond ScrubPAD™ and gently scrub off deposition from cathode area. Use UltraSOLV™ Sponge to wipe area after scrubbing (See Fig 9)','用已沾濕的 600 Grit 鑽石研磨墊（Diamond ScrubPAD™）輕輕刷掉陰極區的沉積物，刷洗後再用 UltraSOLV™ 無塵清潔海綿擦拭該區（見圖 9）。'],
  ['When the area feels smooth as compared to when the scrubbing started, stop scrubbing that area and wipe with the dampened UltraSOLV™ Sponge. (See Fig. 9)','當該區摸起來比剛開始刷洗時平滑，就停止刷洗該區，再用已沾濕的 UltraSOLV™ 無塵清潔海綿擦拭（見圖 9）。'],
  ['Using the same technique as described above, scrub entire cool ring with the exception of the wafer picks (See Fig 9, 10 & 11)','依前述相同方式刷洗整個冷卻環，但不要刷洗 Wafer Picks（見圖 9、10、11）。'],
 ]){
  const a=await renderText(s,terms,()=>{throw new Error('known procedure role used inference');},{maintenanceContext:true});
  assert.equal(a.text,want,s);assert.equal(a.review,false);
 }
 const nearMisses=[
  '5. Continue wiping until MiraSAT™ shows visible residue.',
  'After area being scrubbed dries out, take the dampened UltraSOLV Sponge and wipe off deposition from WxP chamber',
  'Use a dampened 600 Grit Diamond ScrubPAD and gently scrub off deposition from cathode area. Use UltraSOLV Sponge to wipe area before scrubbing',
  'When the area feels rough as compared to when the scrubbing started, stop scrubbing that area and wipe with the dampened UltraSOLV Sponge',
  'Using the same technique as described above, scrub entire cool ring, including the wafer picks',
 ];
 for(const s of nearMisses)assert.equal(renderCleaningGrammar(s),null,s);
});

test('verified maintenance purposes retain their different target, downtime and cadence',async()=>{
 const cases=[
  ["TO PM THE AMAT CENTURA® 200MM HDP DOME IN A TIMELY AND EFFECTIVE MANNER USING FOAMTEC'S PM KIT, WHILE REDUCING TOOL DOWNTIME, IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE",'使用 Foamtec PM 套件，及時且有效地保養 AMAT CENTURA® 200MM HDP 圓頂，同時縮短停機時間、改善復機狀況及微粒控制。'],
  ['TO EFFECTIVELY PM THE LAM OXIDE ETCH HOT PLATE IN A TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY AND REDUCING PARTICLE PROBLEMS ASSOCIATED WITH TRYING TO CLEAN WITH SCOTCHBRITE','及時且有效地保養 LAM 氧化物蝕刻設備的熱板，同時改善復機狀況，並減少嘗試用 Scotch-Brite 清潔時遇到的微粒問題。'],
  ['Interval: PM Hot Plate on every LAM OXIDE ETCH PM every two weeks','保養週期：LAM 氧化物蝕刻設備每兩週保養一次，每次都保養熱板。'],
 ];
 for(const [source,expected] of cases){
  const r=await renderText(source,terms,()=>{throw new Error('unexpected inference');},{maintenanceContext:true});
  assert.equal(r.text,expected);assert.equal(r.review,false);
 }
});

test('parts list assigns each hook and loop to the printed physical part and leaves Grit unchanged',async()=>{
 const cases=[
  ['• (2) Rounded heads for handle w/hook','• (2) 握柄用圓頭（圓頭帶黏扣鉤面）'],
  ['• (2) UltraSOLV® Foam sets w/loop to attach to head','• (2) UltraSOLV® 泡棉組（帶黏扣環面，可固定在工具頭）'],
  ['• (2) 280D Grit ScrubPAD sets w/loop to attach to head','• (2) 280D Grit ScrubPAD 研磨墊組（帶黏扣環面，可固定在工具頭）'],
  ['• (2) MiraWIPE® sets w/loop to attach to head','• (2) MiraWIPE® 高纖無塵布組（帶黏扣環面，可固定在工具頭）'],
  ['• (2) 280D Grit ScrubTIP® w/lollipop head to attach to handle','• (2) 280D Grit ScrubTIP® 棒棒糖型研磨頭（裝於握柄）'],
 ];
 for(const [source,expected] of cases)
   assert.equal((await renderText(source,terms,()=>{throw new Error('unexpected inference');},{maintenanceContext:true})).text,expected);
 for(const source of ['• (2) Rounded heads for handle without hook','• (2) UltraSOLV® Foam sets w/hook to attach to head',
  '• (2) 280D Grit ScrubTIP® w/lollipop head to attach to electrode']){
  let calls=0;await renderText(source,terms,async x=>{calls++;return x;},{maintenanceContext:true});assert.ok(calls>0);
 }
});

test('DI sponge rinse, tool dampening and staging remain separate in all printed forms',()=>{
 const cases=[
 ['Unload UltraSOLV® as much as possible by placing it in container of DI water and RINSE-OUT thoroughly','將 UltraSOLV® 放入盛有去離子水的容器中徹底沖洗，盡量洗掉沉積物。'],
 ['Continue to rinse out sponge in container of DI water, as necessary, to free UltraSOLV® Sponge of excess deposition','視需要繼續用容器中的去離子水沖洗 UltraSOLV® 無塵清潔海綿，去除多餘沉積物。'],
 ['When placing UltraSOLV® Sponge in DI water, ensure to RINSE-OUT as much deposition as possible from sponge','將 UltraSOLV® 無塵清潔海綿放入去離子水時，務必盡量沖掉海綿上的沉積物。'],
 ['As UltraSOLV® Sponge becomes loaded with deposition, return to tub of DI water and rinse out as necessary','UltraSOLV® 無塵清潔海綿累積沉積物時，放回盛有去離子水的桶中，視需要沖洗。'],
 ['Place HT4754 UltraSOLV® Sponge, ErgoSCRUB® w/ScrubDISK® and ScrubPAD in container of DI water to moisten products','將 HT4754 UltraSOLV® 無塵清潔海綿、裝有 ScrubDISK® 的 ErgoSCRUB® 及 ScrubPAD 研磨墊放入盛有去離子水的容器中沾濕。'],
 ['Place HT4754 UltraSOLV® Sponge and HT4536D 360 Diamond Grit ScrubPAD in a container of DI water','將 HT4754 UltraSOLV® 無塵清潔海綿與 HT4536D 360 Diamond Grit ScrubPAD 鑽石研磨墊放入盛有去離子水的容器中。'],
 ['Place HT4754 UltraSOLV® Sponge and HT4580D-1 800 Grit Diamond ScrubPAD in container of DI water to moisten','將 HT4754 UltraSOLV® 無塵清潔海綿與 HT4580D-1 800 Grit 鑽石研磨墊（Diamond ScrubPAD）放入盛有去離子水的容器中沾濕。'],
 ['Properly stage a container of DI water next to the chamber and place a Foamtec International HT4580D ScrubPAD and HT4754 UltraSOLV® Sponge into the container','在 Chamber 旁妥善放好盛有去離子水的容器，再把 Foamtec International HT4580D ScrubPAD 研磨墊與 HT4754 UltraSOLV® 無塵清潔海綿放入容器。'],
 ['Properly stage a container of DI water next to the chamber and place a HT4536D 360 Grit Diamond ScrubPAD and HT4754 UltraSOLV® Sponge into the container','在 Chamber 旁妥善放好盛有去離子水的容器，再把 HT4536D 360 Grit 鑽石研磨墊（Diamond ScrubPAD）與 HT4754 UltraSOLV® 無塵清潔海綿放入容器。'],
 ];
 for(const [src,want] of cases)assert.equal(renderCleaningGrammar(src),want);
 for(const src of [cases[0][0].replace('DI water','IPA'),cases[1][0].replace('Continue','Do not continue'),cases[4][0].replace('w/ScrubDISK®','w/ScrubPAD®'),cases[5][0].replace('and HT4536D','then HT4536D'),cases[8][0].replace('next to the chamber','inside the chamber'),cases[8][0].replace('DI water','0.5 L of DI water')])assert.equal(renderCleaningGrammar(src),null);
});

test('fresh DI final-wipe prep, OEM recovery reference and loosening deposits remain distinct',()=>{
 for(const [src,want] of [
  ['When deposition has been removed sufficiently throughout entire decel column, rinse out UltraSOLV® Sponge with fresh DI water and re-wipe the entire decel column in preparation for FINAL WIPE PROCEDURE','整支減速柱的沉積物已充分去除後，用新的去離子水沖洗 UltraSOLV® 無塵清潔海綿，再把整支減速柱擦一遍，為最後一道擦拭做準備。'],
  ['Follow proper Tool Recovery guidelines as outlined by LAM Research Corporation','請依照 LAM Research Corporation 所列的正確設備復機指引操作。'],
  ['As loosened deposition begins to build up on Degas Heater, take lightly dampened HT4754 UltraSOLV® Sponge and wipe the Degas Heater free of residue','鬆動的沉積物開始堆積在除氣加熱器上時，用稍微沾濕的 HT4754 UltraSOLV® 無塵清潔海綿擦掉加熱器上的殘留物。'],
  ['As loose deposition begins to build up within the decel column, take UltraSOLV® Sponge and wipe the area free of deposition','鬆脫的沉積物開始堆積在減速柱內時，用 UltraSOLV® 無塵清潔海綿擦掉該區的沉積物。'],
 ])assert.equal(renderCleaningGrammar(src),want);
 for(const src of ['Follow proper Tool Recovery guidelines as outlined by another contractor','As loose deposition begins to build up within the gas column, take UltraSOLV® Sponge and wipe the area free of deposition',
  'As loosened deposition begins to build up on Degas Heater, take dry HT4754 UltraSOLV® Sponge and wipe the Degas Heater free of residue'])assert.equal(renderCleaningGrammar(src),null);
});

test('comparisons preserve the shown surface, wipe identity and optional IPA without inventing a measured result',async()=>{
 const ordinary='Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure';
 const named='Fig 12 shows how much more deposition the Foamtec International HT5790S MiraWIPE® can remove from the Quantum–X™ process chamber as compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure';
 for(const [raw,want] of [
  [ordinary+' (See Fig 6a & 6b)','下圖顯示，相較於廠內標準擦拭布，Foamtec International MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 6a、6b）。'],
  [named+' (See Fig 14a & 14b)','圖 12 顯示，相較於廠內標準擦拭布，Foamtec International HT5790S MiraWIPE® 高纖無塵布能從 Quantum–X™ 製程 Chamber 去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。'],
  [ordinary.replace('FINAL WIPE PROCEDURE','Final IPA Wipe')+' (See Fig 22a & 22b)','下圖顯示，相較於廠內標準擦拭布，Foamtec International MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 搭配 異丙醇（IPA） 進行最終擦拭，是保養中最關鍵的步驟（見圖 22a、22b）。'],
 ]){
   const r=await renderText(raw,terms,()=>{throw new Error('unexpected inference');},{maintenanceContext:true});assert.equal(r.text,want);assert.equal(r.review,false);
 }
 for(const raw of [ordinary.replace('more deposition','less deposition'),ordinary.replace('standard fab wiper','only approved wiper'),ordinary.replace('FINAL WIPE PROCEDURE','Final DI Wipe'),named.replace('HT5790S MiraWIPE®','HT5790S MiraSWAB®'),ordinary.replace('the most CRITICAL STEP','an optional step')])assert.equal(renderCleaningGrammar(raw),null);
});

test('complete approved comparison and string/sponge roles preserve contextual meanings without global substitution',async()=>{
 const source='Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL IPA WIPE PROCEDURE the most CRITICAL STEP of the PM procedure';
 const r=await renderText(source,terms,()=>{throw Error('no inference')},{maintenanceContext:true});
 assert.equal((r.text.match(/高纖無塵布/gu)??[]).length,2);
 assert.match(r.text,/相較於廠內標準擦拭布.*去除更多沉積物.*搭配 異丙醇（IPA）.*最關鍵的步驟/u);
 for(const role of ['高纖無塵布','超細纖維無塵布','超細纖維無塵擦拭布','高纖維無塵布']){
  const selected=r.text.replace(/高纖無塵布/gu,role);assert.equal(miraWipeMaterialRoleConflict(source,selected),false);assert.ok(admitsDomainSentence(source,selected));
 }
 for(const wrong of [r.text.replace(/MiraWIPE® 高纖無塵布(?=[^M]*$)/u,'MiraWIPE®'),r.text.replace('高纖無塵布','清潔海綿'),r.text.replace('高纖無塵布','牽引工具'),r.text.replace('高纖無塵布','大學'),r.text.replace('MiraWIPE®','MiraWIPE™'),r.text+' MiraWIPE® 高纖無塵布',r.text+' 清潔海綿',r.text+' 另用高纖無塵布清潔。',r.text.replace('MiraWIPE® 高纖無塵布','非高纖無塵布（MiraWIPE®）'),r.text.replace('MiraWIPE® 高纖無塵布','MiraWIPE® 高纖無塵布不適用')]){
  assert.equal(miraWipeMaterialRoleConflict(source,wrong),true);assert.ok(translationIssues(source,wrong,true).includes('mirawipe-material-role'));assert.equal(admitsDomainSentence(source,wrong),false);assert.equal(guardDomainSenseDraft(source,{text:wrong,review:false,verifiedProcedure:true}).untranslated,true);
 }
 const withNotation=r.text.replace(/MiraWIPE® 高纖無塵布/gu,'超細纖維無塵布（MiraWIPE®）');
 assert.equal(miraWipeMaterialRoleConflict(source,withNotation),false);
 const mixed='MiraWIPE® w/string cleaning. Same technique using Linear MiraWIPE® sponge.';
 const correct='使用帶繩的 MiraWIPE® 高纖無塵布清潔，技術與使用 Linear MiraWIPE® 條形清潔海綿相同。';
 assert.equal(miraWipeMaterialRoleConflict(mixed,correct),false);
 assert.equal(miraWipeMaterialRoleConflict('Fig 10: '+mixed,'圖 10：'+correct),false);
 assert.equal(miraWipeMaterialRoleConflict('Fig 10: '+mixed,'圖 11：'+correct),true);
 assert.equal(miraWipeMaterialRoleConflict(mixed,correct+' 並應再清潔。'),true);
 assert.equal(miraWipeMaterialRoleConflict(mixed,correct.replace('條形清潔海綿','高纖無塵布')),true);
 assert.equal(miraWipeMaterialRoleConflict(mixed,correct.replace('Linear ','')),true);
 assert.equal(miraWipeMaterialRoleConflict(mixed,correct.replace('帶繩','')),true);
 assert.equal(miraWipeMaterialRoleConflict('MiraWIPE® is a trademark.','MiraWIPE® 是商標。'),false);
 assert.equal(miraWipeMaterialRoleConflict('(3) WP171-A MiraWIPES® (12 MiraWIPES®)','(3) WP171-A 高纖無塵布（MiraWIPES®）（12 片）'),false);
 assert.equal(miraWipeMaterialRoleConflict('Yale University Cleanroom','耶魯大學無塵室'),false);
 assert.ok(admitsDomainSentence('Yale University Cleanroom','耶魯大學無塵室'));
});
