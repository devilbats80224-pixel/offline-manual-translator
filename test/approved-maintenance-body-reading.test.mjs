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
  ['2. Scrub chamber walls using HT9874D-10-1 Diamond ScrubPAD™.','2. 使用 HT9874D-10-1 鑽石研磨墊（Diamond ScrubPAD™）刷洗 Chamber 內壁。'],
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
