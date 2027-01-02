import test from 'node:test';import assert from 'node:assert/strict';
import {projectCurrentExactRetainedOperationalCorrection as correct} from '../src/current-exact-retained-operational-correction.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {readApprovedDomainRelation,canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
const rows=[
  [
    "foamtec-06",
    4,
    5,
    "Using the HT4536D-10, 360 Grit Diamond ScrubPAD and the HT4754 UltraSOLV® sponge, continue to remove deposition from affected area of the lid. Using the same method as described above",
    "用 HT4536D-10 360 號鑽石研磨墊（ScrubPAD）和 HT4754 無塵清潔海綿（UltraSOLV®），依照上述方法繼續清除上蓋受影響區域的沉積物。",
    "用 HT4536D-10 360 Grit 鑽石研磨墊（ScrubPAD）和 HT4754 無塵清潔海綿（UltraSOLV®），依照上述方法繼續清除上蓋受影響區域的沉積物。",
    "grit|ScrubPAD"
  ],
  [
    "foamtec-06",
    4,
    7,
    "In order to remove deposition from the remaining hard to reach areas, (such as the o-ring grooves and holes) use the HT174980D-5 800 Grit Diamond ScrubTIP®, to effectively reach these areas. Unload the ScrubTIP® as necessary, using the same method as described above to unload the ScrubPADS",
    "用 HT174980D-5 800 號鑽石研磨頭（ScrubTIP®）清除剩下難以觸及處的沉積物，例如 O 型環溝槽和孔洞。視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（ScrubTIP®）上的沉積物。",
    "用 HT174980D-5 800 Grit 鑽石研磨頭（ScrubTIP®）清除剩下難以觸及處的沉積物，例如 O 型環溝槽和孔洞。視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（ScrubTIP®）上的沉積物。",
    "grit|ScrubTIP"
  ],
  [
    "foamtec-06",
    4,
    9,
    "For the flatter surfaces, apply the HT4580DC3-1 800 Grit Diamond ScrubDISK®, or the HT4513PDC3-1 1350 Grit Diamond ScrubDISK® to the FT901 ErgoSCRUB®.",
    "清潔較平坦的表面時，把 HT4580DC3-1 800 號鑽石研磨片（ScrubDISK®）或 HT4513PDC3-1 1350 號鑽石研磨片（ScrubDISK®）裝到 FT901 ErgoSCRUB® 手柄上。",
    "清潔較平坦的表面時，把 HT4580DC3-1 800 Grit 鑽石研磨片（ScrubDISK®）或 HT4513PDC3-1 1350 Grit 鑽石研磨片（ScrubDISK®）裝到 FT901 ErgoSCRUB® 手柄上。",
    "grit|ScrubDISK"
  ],
  [
    "foamtec-06",
    4,
    12,
    "1350 Diamond Grit",
    "1350 號鑽石",
    "1350 Grit 鑽石磨粒",
    "grit|diamond"
  ],
  [
    "foamtec-06",
    4,
    13,
    "800 Diamond Grit",
    "800 號鑽石",
    "800 Grit 鑽石磨粒",
    "grit|diamond"
  ],
  [
    "foamtec-12",
    4,
    10,
    "Be sure to keep the area moist. The water will evaporate quickly and leave behind Aluminum Fluoride residue due to the temperature of the Heater.",
    "務必保持該區域的濕潤。水會迅速蒸發,並因加熱器溫度而殘留於氟化鋁殘留物。",
    "務必保持該區域濕潤。受加熱器溫度影響，水會迅速蒸發並留下氟化鋁殘留物。",
    "heater|aluminum fluoride|water"
  ],
  [
    "foamtec-27",
    6,
    14,
    "Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® Final IPA Wipe the most CRITICAL STEP of the PM procedure (See Fig 14a & 14b)",
    "下圖顯示，相較於廠內標準擦拭布，豐美國際 MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 搭配 IPA 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",
    "下圖顯示，相較於廠內標準擦拭布，豐美國際 MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 搭配異丙醇（IPA） 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",
    "ipa"
  ],
  [
    "foamtec-27",
    6,
    16,
    "Ensure to remove gloves and replace with a fresh set prior to FINAL WIPE PROCEDURE",
    "務必在最終清除程序之前,先脫下手套,並更換新套",
    "進行最終擦拭程序前，務必脫下手套並更換一副新手套。",
    "gloves|final wipe"
  ],
  [
    "foamtec-34",
    4,
    13,
    "Ensure to wipe chamber with a freshly rinsed out UltraSOLV® Sponge to prep the chamber for FINAL IPA WIPE-DOWN",
    "務必使用剛沖洗乾淨的 UltraSOLV® Sponge 無塵清潔海綿擦拭腔室，準備進行最終 IPA 擦拭。",
    "務必使用剛沖洗乾淨的 UltraSOLV® Sponge 無塵清潔海綿擦拭腔室，準備進行最終異丙醇（IPA）擦拭。",
    "ipa"
  ],
  [
    "amat-p5000-rit-teos",
    1,
    1,
    "Title: P5000 Chamber A - TEOS",
    "名稱：P5000 Chamber A - TEOS",
    "名稱：P5000 腔室 A - TEOS",
    "chamber"
  ],
  [
    "amat-p5000-rit-teos",
    1,
    5,
    "Approved by:",
    "經以下文件核准:",
    "核准者：",
    "approved"
  ],
  [
    "amat-p5000-rit-teos",
    1,
    17,
    "General Description - The P5000 is a load locked system with 4 process chambers.",
    "設備概述：P5000 採用 Load Lock，配有 4 個製程腔室。",
    "設備概述：P5000 採用真空裝載室（Load Lock），配有 4 個製程腔室。",
    "load lock|chamber"
  ],
  [
    "amat-p5000-rit-teos",
    1,
    19,
    "SAFETY PRECAUTIONS",
    "安全調查",
    "安全注意事項",
    "safety precautions|safety"
  ]
];
test('actual prior six provisional exact source readings correct only identified old targets',()=>{
 for(const [id,p,i,s,old,want,key] of rows){assert.equal(correct(s,old),want,id+' '+p+':'+i);assert.equal(projectRequiredTerminology(s,old),want);assert.equal(correct(s+' X',old),old);assert.equal(correct(s,old+' X'),old+' X');assert.equal(correct(s,old,{userKeys:new Set([key.split('|')[0]])}),old);}
});
