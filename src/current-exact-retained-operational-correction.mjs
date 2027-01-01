// Current exact-source ordinary reading corrections. The previous captured
// target remains immutable evidence. No generalized translation, lookup,
// private model admission, paint, semantic approval or native Save authority.
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {approvedEtchEquipmentTerm,acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
const recovery=/^Never clean before Tool Recovery:$/u;
const repeatedChamber=/^With DI water saturated MiraWIPE® proceed to wipe down the entire ([A-Z][A-Z0-9-]{1,20}[®™]) Chamber, that includes all areas throughout the chamber walls and all areas outside of the \1 Chamber, including top and bottom of \1 Chamber \(See Fig (\d+) & (\d+)\)$/u;
const repeatedBelt=/^WHEN USING THE ([A-Z][A-Z0-9-]+), ENSURE TO ROTATE THE (ScrubBELT[®™]) AROUND THE PEN AS NECESSARY TO KEEP A FRESH PORTION OF THE \2 AVAILABLE AT THE TIP OF THE FTPEN\. THIS IS THE AREA YOU ARE USING WHEN GENTLY SCRUBBING ANY DETAILED AREAS$/u;
const etchSource=/\b(?:remove\b[^.;!?]{1,160}\bChamber\s+from|placing\s+back\s+into\b[^.;!?]{1,160})\s+ETCH tool\b/iu;
// Four exact wrong readings identified in previously retained actual before/after
// pages. The fragmented emphasis rows stay exact and preserve their joint meaning;
// the step/caption use the same unambiguous retract, not extend/retract.
const exactRetrospective=new Map([
 ['When entire chamber scrub is completed with 360 Grit Diamond ScrubPAD, moisten 1350 Grit Diamond ScrubPAD',['使用 360 號 Diamond ScrubPAD 鑽石研磨墊完成整個腔室的刷洗後，沾濕 1350 號 Diamond ScrubPAD 鑽石研磨墊。','使用 360 Grit Diamond ScrubPAD 鑽石研磨墊完成整個腔室的刷洗後，沾濕 1350 Grit Diamond ScrubPAD 鑽石研磨墊。',/\b(?:grit|abrasive|ScrubPAD)\b/iu]],
 ['Fig 3: Sealing ring pin retracted',['圖 3：密封環針伸縮','圖 3：密封環銷已縮回。',/\b(?:sealing ring|pin|retract)\b/iu]],
 ['Fig 2: Sealing ring pin extended',['圖 2：密封環針延伸','圖 2：密封環銷已伸出。',/\b(?:sealing ring|pin|extend)\b/iu]],
 ['Must perform Foamtec International’s LAM Metal ETCH Chamber Cleaning Technique to ensure the Metal ETCH Chamber does not contaminate the VAT valve',['必須採用 Foamtec International 的 LAM 金屬蝕刻腔室清潔技術，以確保金屬蝕刻腔室不會污染 VAT 閥門。','必須採用豐美國際（Foamtec International）的 LAM 金屬蝕刻腔室清潔技術，以確保金屬蝕刻腔室不會污染 VAT 閥門。',/\b(?:Foamtec|chamber)\b/iu]],

 ["Using 100% IPA (DI water optional), dampen the HT5790S MiraWIPES® and perform a THOROUGH AND EFFECTIVELY WIPEDOWN of the HDP Chamber",["使用 100% IPA（也可選用去離子水）沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地擦拭 HDP 腔室。","使用 100% 異丙醇（IPA）（也可選用去離子水）沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地擦拭 HDP 腔室。",/\b(?:IPA|chamber|MiraWIPES|wipe)\b/iu]],
 ["Ensure to wipe down all o-ring grooves, pump ports, slit valves and spare parts placed back into the HDP Chamber using additional HT5790S MiraWIPES®",["務必使用額外的 HT5790S MiraWIPES® 高纖無塵布，擦拭 HDP Chamber 內所有 O-ring 溝槽、抽氣口及狹縫閥，以及所有放回 Chamber 的備用零件。","務必使用額外的 HT5790S MiraWIPES® 高纖無塵布，擦拭 HDP 腔室內所有 O-ring 溝槽、抽氣口及狹縫閥，以及所有放回腔室的備用零件。",/\b(?:chamber|MiraWIPES|wipe|O-ring)\b/iu]],
 ["Plastic bag inside basket",["裡面的塑膠袋","籃子內的塑膠袋",/\b(?:plastic bag|basket)\b/iu]],
 ["Repeat steps 5 – 10, scrubbing the remaining areas of the Degas Heater, ensuring to rinse UltraSOLV® Sponge and unload 360 Grit Diamond ScrubPAD as necessary",["重複步驟 5～10，刷洗除氣加熱器（Degas Heater）剩下的部位。視需要沖洗無塵清潔海綿（UltraSOLV® Sponge），並清掉沾在360 號鑽石研磨墊（Diamond ScrubPAD）上的沉積物。","重複步驟 5～10，刷洗除氣加熱器（Degas Heater）剩下的部位。視需要沖洗無塵清潔海綿（UltraSOLV® Sponge），並清掉沾在 360 Grit 鑽石研磨墊（Diamond ScrubPAD）上的沉積物。",/\b(?:grit|ScrubPAD|UltraSOLV|heater)\b/iu]],
 ["Close Process Chambers and bring tool back to production using AMAT’s recommended recovery procedure.",["關閉製程室,並使用 AMAT 建議的復原程序,將工具恢復生產。","關閉製程腔室，依照 AMAT 建議的復機程序將機台恢復生產。",/\b(?:chambers?|tool|recovery|production|AMAT)\b/iu]],
 ["a. All robotic movements are initialized.",["一。所有機器人動作均已初始化。","a. 初始化所有機器人動作。",/\b(?:robotic|movements|initialized)\b/iu]],
 ["Ensure to effectively wipe down the entire buffer region using the Foamtec HT5790S MiraWIPES®",["務必使用 Foamtec HT5790S MiraWIPES® 高纖無塵布，有效擦拭整個 Buffer 區域。","務必使用豐美國際 HT5790S MiraWIPES® 高纖無塵布，有效擦拭整個緩衝區。",/\b(?:buffer|foamtec|MiraWIPES)\b/iu]],
 ["When entire buffer PM is completed and just before the buffer lid is closed, perform one last FINAL WIPE of all critical areas and vacuum sealing surfaces with the HT5790S MiraWIPES®",["Buffer 全部 PM 完成後，在關閉 Buffer 上蓋前，使用 HT5790S MiraWIPES® 高纖無塵布對所有關鍵區域及真空密封表面進行最後一次擦拭。","緩衝腔全部保養完成後，在關閉緩衝腔上蓋前，使用 HT5790S MiraWIPES® 高纖無塵布對所有關鍵區域及真空密封表面進行最後一次擦拭。",/\b(?:buffer|MiraWIPES)\b/iu]],
 ["Take 140 Grit Diamond ScrubPAD and moisten with DI water",["取 140 號鑽石研磨墊，用去離子水沾濕。","取 140 Grit 鑽石研磨墊，用去離子水沾濕。",/\b(?:grit|ScrubPAD)\b/iu]],
 ["Fig 2 & 3: 140 Grit Diamond ScrubPAD cleaning off top of electrode",["圖 2、3：用 140 號鑽石研磨墊清潔電極上表面。","圖 2、3：用 140 Grit 鑽石研磨墊清潔電極上表面。",/\b(?:grit|ScrubPAD)\b/iu]],
 ["PM PROCEDURE USING FOAMTEC'S PM KIT (CONT’D):",["使用 FOAMTEC 保養套件的保養程序（續）：","使用豐美國際保養套件的保養程序（續）：",/\b(?:foamtec|PM kit)\b/iu]],
 ["Using the HT4536D-10, 360 Grit Diamond ScrubPAD and the HT4754 UltraSOLV® sponge, continue to remove deposition from affected area of the lid. Using the same method as described above",["用 HT4536D-10 360 號鑽石研磨墊（ScrubPAD）和 HT4754 無塵清潔海綿（UltraSOLV®），依照上述方法繼續清除上蓋受影響區域的沉積物。","用 HT4536D-10 360 Grit 鑽石研磨墊（ScrubPAD）和 HT4754 無塵清潔海綿（UltraSOLV®），依照上述方法繼續清除上蓋受影響區域的沉積物。",/\b(?:grit|ScrubPAD)\b/iu]],
 ["In order to remove deposition from the remaining hard to reach areas, (such as the o-ring grooves and holes) use the HT174980D-5 800 Grit Diamond ScrubTIP®, to effectively reach these areas. Unload the ScrubTIP® as necessary, using the same method as described above to unload the ScrubPADS",["用 HT174980D-5 800 號鑽石研磨頭（ScrubTIP®）清除剩下難以觸及處的沉積物，例如 O 型環溝槽和孔洞。視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（ScrubTIP®）上的沉積物。","用 HT174980D-5 800 Grit 鑽石研磨頭（ScrubTIP®）清除剩下難以觸及處的沉積物，例如 O 型環溝槽和孔洞。視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（ScrubTIP®）上的沉積物。",/\b(?:grit|ScrubTIP)\b/iu]],
 ["For the flatter surfaces, apply the HT4580DC3-1 800 Grit Diamond ScrubDISK®, or the HT4513PDC3-1 1350 Grit Diamond ScrubDISK® to the FT901 ErgoSCRUB®.",["清潔較平坦的表面時，把 HT4580DC3-1 800 號鑽石研磨片（ScrubDISK®）或 HT4513PDC3-1 1350 號鑽石研磨片（ScrubDISK®）裝到 FT901 ErgoSCRUB® 手柄上。","清潔較平坦的表面時，把 HT4580DC3-1 800 Grit 鑽石研磨片（ScrubDISK®）或 HT4513PDC3-1 1350 Grit 鑽石研磨片（ScrubDISK®）裝到 FT901 ErgoSCRUB® 手柄上。",/\b(?:grit|ScrubDISK)\b/iu]],
 ["1350 Diamond Grit",["1350 號鑽石","1350 Grit 鑽石磨粒",/\b(?:grit|diamond)\b/iu]],
 ["800 Diamond Grit",["800 號鑽石","800 Grit 鑽石磨粒",/\b(?:grit|diamond)\b/iu]],
 ["Be sure to keep the area moist. The water will evaporate quickly and leave behind Aluminum Fluoride residue due to the temperature of the Heater.",["務必保持該區域的濕潤。水會迅速蒸發,並因加熱器溫度而殘留於氟化鋁殘留物。","務必保持該區域濕潤。受加熱器溫度影響，水會迅速蒸發並留下氟化鋁殘留物。",/\b(?:heater|aluminum fluoride|water)\b/iu]],
 ["Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® Final IPA Wipe the most CRITICAL STEP of the PM procedure (See Fig 14a & 14b)",["下圖顯示，相較於廠內標準擦拭布，豐美國際 MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 搭配 IPA 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。","下圖顯示，相較於廠內標準擦拭布，豐美國際 MiraWIPE® 高纖無塵布能從關鍵表面去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 搭配異丙醇（IPA） 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",/\b(?:ipa)\b/iu]],
 ["Ensure to remove gloves and replace with a fresh set prior to FINAL WIPE PROCEDURE",["務必在最終清除程序之前,先脫下手套,並更換新套","進行最終擦拭程序前，務必脫下手套並更換一副新手套。",/\b(?:gloves|final wipe)\b/iu]],
 ["Ensure to wipe chamber with a freshly rinsed out UltraSOLV® Sponge to prep the chamber for FINAL IPA WIPE-DOWN",["務必使用剛沖洗乾淨的 UltraSOLV® Sponge 無塵清潔海綿擦拭腔室，準備進行最終 IPA 擦拭。","務必使用剛沖洗乾淨的 UltraSOLV® Sponge 無塵清潔海綿擦拭腔室，準備進行最終異丙醇（IPA）擦拭。",/\b(?:ipa)\b/iu]],
 ["Title: P5000 Chamber A - TEOS",["名稱：P5000 Chamber A - TEOS","名稱：P5000 腔室 A - TEOS",/\b(?:chamber)\b/iu]],
 ["Approved by:",["經以下文件核准:","核准者：",/\b(?:approved)\b/iu]],
 ["General Description - The P5000 is a load locked system with 4 process chambers.",["設備概述：P5000 採用 Load Lock，配有 4 個製程腔室。","設備概述：P5000 採用真空裝載室（Load Lock），配有 4 個製程腔室。",/\b(?:load lock|chamber)\b/iu]],
 ["SAFETY PRECAUTIONS",["安全調查","安全注意事項",/\b(?:safety precautions|safety)\b/iu]],
 ['Ensure to wipe down all spare parts placed back into the LAM 9600 Metal ETCH chamber using additional IPA dampened HT5790S MiraWIPES®',[['務必擦拭所有要裝回 LAM 9600 金屬蝕刻腔室的備用零件；另使用以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布。','務必使用額外的 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布，擦拭所有放回 LAM 9600 金屬蝕刻 Chamber 內的備用零件。'],'務必將所有要裝回 LAM 9600 金屬蝕刻腔室的備用零件，用額外以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布擦拭乾淨。',/\b(?:wipe|spare parts|IPA|chamber|LAM 9600|HT5790S|MiraWIPES)\b/iu]],

 ["Take a second MiraWIPE® and saturate with IPA and repeat step 21 using the IPA saturated MiraWIPE®",["取用第二張 MiraWIPE® 高纖無塵布並以 IPA 浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。","取用第二張 MiraWIPE® 高纖無塵布並以異丙醇（IPA）浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。",/\b(?:ipa)\b/iu]],
 ["Saturate the HT5790S MiraWIPE® with IPA and proceed to wipe out all areas of the DPS® Chamber",["以 IPA 浸透 HT5790S MiraWIPE® 高纖無塵布，接著擦拭 DPS® 腔室的所有區域。","以異丙醇（IPA）浸透 HT5790S MiraWIPE® 高纖無塵布，接著擦拭 DPS® 腔室的所有區域。",/\b(?:ipa)\b/iu]],
 ["May need to use 280 Grit Diamond ScrubPAD to remove any excess clean room tape from edge of process chamber",["可能需要使用 280 號 Diamond ScrubPAD 鑽石研磨墊，去除製程腔室邊緣多餘的無塵室膠帶。","可能需要使用 280 Grit 鑽石研磨墊（Diamond ScrubPAD），去除製程腔室邊緣多餘的無塵室膠帶。",/\b(?:grit|ScrubPAD)\b/iu]],
 ["Once scrubbing all the process buildup throughout HDP dome is complete and the chamber cover has been removed, saturate the HT5790S MiraWIPE® with IPA and perform a complete chamber wipe down",["完成 HDP 圓頂各處所有製程堆積物的刷洗並拆下腔室蓋後，以 IPA 浸透 HT5790S MiraWIPE® 高纖無塵布，徹底擦拭整個腔室。","完成 HDP 圓頂各處所有製程堆積物的刷洗並拆下腔室蓋後，以異丙醇（IPA）浸透 HT5790S MiraWIPE® 高纖無塵布，徹底擦拭整個腔室。",/\b(?:ipa)\b/iu]],
 ["2. Place the UltraSOLV® Sponge, 360 and 800 Grit Diamond ScrubPADs into the pail to saturate.",["2. 將 UltraSOLV® 海綿及 360 號和 800 號 Diamond ScrubPADs 放入桶內充分浸濕。","2. 將 UltraSOLV® 無塵清潔海綿及 360 與 800 Grit 鑽石研磨墊（Diamond ScrubPADs）放入桶內充分浸濕。",/\b(?:grit|ScrubPAD|UltraSOLV)\b/iu]],
 ["6.4 Gas Box Cleaning",["6.4 氣體箱清潔","6.4 氣體盒清潔",/\b(?:gas box)\b/iu]],
 ["2. Clean bottom of the Gas Box using circular motion with DI-saturated sponge.",["2. 使用浸透去離子水的海綿，以畫圓方式清潔氣體箱底部。","2. 使用浸透去離子水的海綿，以畫圓方式清潔氣體盒底部。",/\b(?:gas box)\b/iu]],
 ["4. Blow air through Gas Box holes while partially covering with MiraSAT™ wipes to trap",["4. 吹氣通過氣體箱的孔洞，同時以 MiraSAT™ 擦拭布部分覆蓋，以捕捉","4. 吹氣通過氣體盒的孔洞，同時以 MiraSAT™ 擦拭布部分覆蓋，以捕捉",/\b(?:gas box)\b/iu]],
 ["Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire Quantum–X Process Chamber, including o-ring grooves and all vacuum sealing surfaces",["使用 IPA 沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地最終擦拭整個 Quantum–X 製程腔室，包括 O-ring 溝槽及所有真空密封面。","使用異丙醇（IPA）沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地最終擦拭整個 Quantum–X 製程腔室，包括 O-ring 溝槽及所有真空密封面。",/\b(?:ipa)\b/iu]],
 ["Fig 12 shows how much more deposition the Foamtec International HT5790S MiraWIPE® can remove from the Quantum–X™ process chamber as compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure (See Fig 14a & 14b)",["圖 12 顯示，相較於廠內標準擦拭布，豐美國際 HT5790S MiraWIPE® 高纖無塵布能從 Quantum–X™ 製程 Chamber 去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。","圖 12 顯示，相較於廠內標準擦拭布，豐美國際 HT5790S MiraWIPE® 高纖無塵布能從 Quantum–X™ 製程腔室去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",/\b(?:chamber|foamtec international)\b/iu]],

 ["APPLIED MATERIALS® XGEN 300 CVD POLY PROCESS INDUCED RESIDUE CHAMBER BODY",["APPLIED MATERIALS® XGEN 300 CVD 多晶矽製程造成的腔室本體殘留物","APPLIED MATERIALS® XGEN 300 CVD\n多晶矽製程所產生的殘留物\n腔室本體",/\b(?:chamber body|poly process|residue)\b/iu]],
 ["Recovery time: 24 hours + conditioning",["恢復時間:24 小時+體能訓練","復機時間：24 小時＋腔室預處理（conditioning）。",/\b(?:conditioning|recovery time|recovery)\b/iu]],
 ["PM Kit P/N: HT4500 – XGEN3",["料號：HT4500 – XGEN3","PM 套件料號：HT4500 – XGEN3",/\b(?:PM Kit|P\/N|PM)\b/iu]],
 ["Fig 4 & 5: Placing HT6635B-1 Foam Plug in channel",["圖 4、5：將 HT6635B-1 泡棉插頭放入通道中","圖 4、5：將 HT6635B-1 泡棉塞放入通道中",/\b(?:foam plug|channel)\b/iu]],
 ["Place HT6635B-1 Foam Plug in pressure gauge channel for protection (See Fig 4 & 5)",["將 HT6635B-1 泡棉插拔式壓力表通道放置於保護中（見圖 4、5）。","將 HT6635B-1 泡棉塞放入壓力計通道內，以提供保護（見圖4、5）。",/\b(?:foam plug|pressure gauge|channel)\b/iu]],
 ["INSIDE RIM OUTSIDE RIM INTERIOR",["林內側外側的內側","內側輪緣\n外側輪緣\n內部",/\b(?:rim|interior)\b/iu]],
 ["Fig 14: Area where deposition may be built-up",["圖 14：可建立沉積區域","圖14：沉積物可能堆積的區域。",/\b(?:deposition|built-up)\b/iu]],
 ["THIS STEP COMPLETELY ELIMINATES THE USE OF WIPERS NEEDED DURING THE SCRUB PORTION OF SUPER CLEAN",["此步步利利,在超級清潔的磨利部中,利於磨利的磨利度中,達到所有的清潔度","此步驟可完全省去深度清潔（SUPER CLEAN）刷洗階段所需使用的擦拭布。",/\b(?:wipers|super clean|scrub)\b/iu]],
 ["∑ (8) HT5790S-25 MiraWIPE® 25pk ∑ (1) GS4854 Green Sahara Foam Sponge ∑ (1) HT1716 UltraSOLV Foam Swab, 12” ∑ (1) FT812C MiniMOP w/18\" Handle ∑ (6) FS750 UltraMOP III Head for MiniMOP ∑ (1) FT30 Tool LED Magnifier Light",["∑ (8) HT5790S-25 MiraWIPE® 高纖無塵布 25pk ∑ (1) GS4854 Green Sahara 泡棉海綿 ∑ (1) HT1716 UltraSOLV 泡棉棉棒，12” ∑ (1) FT812C MiniMOP 拖把，附 18\" 握把 ∑ (6) FS750 UltraMOP III MiniMOP 拖把頭 ∑ (1) FT30 Tool LED 放大照明燈","• (8) HT5790S-25 MiraWIPE® 高纖無塵布 25pk\n• (1) GS4854 Green Sahara 泡棉海綿\n• (1) HT1716 UltraSOLV 泡棉清潔棉棒，12”\n• (1) FT812C MiniMOP 小型拖把，附 18\" 握把\n• (6) FS750 UltraMOP III MiniMOP 拖把頭\n• (1) FT30 LED 照明放大鏡",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Fig 4: TEL Lithius Track PRA Robert Handler",["圖 4：TEL Lithius Track PRA Robert Handler 搬送機。","圖 4：TEL Lithius Track PRA 晶圓搬運機械手臂。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Carefully remove Developer Bowl assembly from Developer module",["仔細移除開發人員碗組件從開發人員模組中","小心將顯影槽總成自顯影模組取出。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Fig 15: Developer residue on bowl assembly",["圖 15：開發商在碗組裝上的殘留物","圖 15：顯影槽總成上的顯影液殘留物。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Fig 16: Developer residue on bowl assembly easily removed using MiraWIPE w/DI water",["圖 16：用 MiraWIPE 高纖無塵布搭配去離子水，即可輕鬆清除杯槽組件上的顯影劑殘留物。","圖 16：用 MiraWIPE 高纖無塵布搭配去離子水，即可輕鬆清除顯影槽總成上的顯影液殘留物。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Continue to wipe top and back portion of Developer Module panel",["繼續擦除開發人員模組面板的頂部和背面部分","繼續擦拭顯影模組面板的頂部與背面。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Carefully replace Developer Bowl assembly back into place within Developer",["在開發者內部,仔細地將開發商碗組裝重新更換","小心將顯影槽總成裝回顯影模組原位。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Return Developer Module back to normal operating condition and repeat",["將開發人員模組返回正常運作狀態並重複","將顯影模組恢復至正常運作狀態，並重複",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["1 – 9 for remaining Developer Modules",["1 – 9 用於剩餘的開發人員模組","1–9，以處理其餘顯影模組。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Fig 23: Carefully replace Bowl assembly back within Developer",["圖 23：在開發商內部仔細更換碗組裝","圖 23：小心將顯影槽總成裝回顯影模組原位。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ["Fig 24: Gently wipe wafer chuck surface using MiraWIPE lightly dampened with DI water",["圖 24：用去離子水稍微沾濕的高纖無塵布（MiraWIPE），輕輕擦拭晶圓夾盤表面。","圖 24：用去離子水稍微沾濕的 MiraWIPE 高纖無塵布，輕輕擦拭晶圓吸盤表面。",/\b(?:developer|bowl|wafer chuck|PRA|Robert Handler|MiraWIPE|Foam Sponge|Foam Swab|MiniMOP|UltraMOP|FT30)\b/iu]],
 ['Simultaneously, use the UltraSOLV® Sponge to wipe both the gas box surface and to unload debris from the Diamond ScrubDISK® during cleaning. This ensures consistent abrasive performance and prevents residue buildup.',['清潔時，同時使用 UltraSOLV® Sponge 無塵清潔海綿擦拭氣體箱表面，並清除 Diamond ScrubDISK® 鑽石研磨盤附著的碎屑。此舉可保持研磨性能一致，並防止殘留物累積。','清潔時，同時使用 UltraSOLV® Sponge 無塵清潔海綿擦拭氣體盒表面，並清除 Diamond ScrubDISK® 鑽石研磨盤附著的碎屑。此舉可保持研磨性能一致，並防止殘留物累積。',/\b(?:gas box|UltraSOLV|ScrubDISK)\b/iu]],
 ['The use of the UltraSOLV® Sponge eliminates the need for MiraWIPES® during the gross cleaning phase.',['在粗清潔階段，使用無塵清潔海綿（UltraSOLV® Sponge）就不必使用高纖無塵布（MiraWIPES®）。','在粗清潔階段，使用 UltraSOLV® 無塵清潔海綿即可省去 MiraWIPES® 高纖無塵布。',/\b(?:UltraSOLV|Sponge|MiraWIPES|gross cleaning)\b/iu]],
 ['Final Wipedown: Use Black PolyCHECK Wiper (HT5291K) as a “GO/NOGO” test around the load lock chamber, then use a MiraSAT® as a final wipe.',['最終擦拭：使用 Black PolyCHECK 擦拭布（HT5291K）在負載鎖定腔室周圍進行「GO/NOGO」（合格／不合格）檢查，再使用 MiraSAT® 進行最後擦拭。','最終擦拭：使用黑色 PolyCHECK 擦拭布（HT5291K）在裝卸載鎖腔周圍進行「GO/NOGO」測試，再使用 MiraSAT® 進行最後擦拭。',/\b(?:load lock|chamber|PolyCHECK|MiraSAT)\b/iu]],
 ['are the KEY STEPS for DEFECT REDUCTION and',['是減少性向和化度的最大步法','是關鍵步驟，可減少缺陷並',/\b(?:defect reduction|key steps?)\b/iu]],
 ['IMPROVED TOOL RECOVERY',['改善機台恢復','改善機台復機。',/\b(?:tool recovery|recovery)\b/iu]],
 ['Actuate pendulum valve stepper motor to retract guide pins (See Fig 27)',['啟動鐘擺閥步進馬達以伸縮導引針（見圖 27）。','啟動擺動式閥門步進馬達，將導引銷縮回（見圖 27）。',/\b(?:pendulum valve|stepper motor|retract|guide pins?)\b/iu]],
 ['Fig 27: Pendulum valve guide pins retracted',['圖 27：鐘擺閥導引針已伸縮','圖 27：擺動式閥門導引銷已縮回。',/\b(?:pendulum valve|retract(?:ed)?|guide pins?)\b/iu]]
]);
export function currentExactRetainedOperationalSource(source){return typeof source==='string'&&(recovery.test(source)||repeatedChamber.test(source)||repeatedBelt.test(source)||etchSource.test(source)||exactRetrospective.has(source));}
function custom(terms,re){return terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&re.test(k));}
export function projectCurrentExactRetainedOperationalCorrection(source,target,terms=null){
 if(typeof source!=='string'||typeof target!=='string')return target;
 let next=target;const chamber=source.match(repeatedChamber),belt=source.match(repeatedBelt),retrospective=exactRetrospective.get(source);
 // Safety-critical closed negative temporal heading, not a recollection of
 // whether cleaning happened. Only replace the exact erroneous old reading.
 if(retrospective&&(Array.isArray(retrospective[0])?retrospective[0].includes(target):target===retrospective[0])&&!custom(terms,retrospective[2]))next=retrospective[1];
 else if(recovery.test(source)&&['過去未曾清潔。機台復機：','復機前不進行清潔：'].includes(target)&&!custom(terms,/\b(?:clean|recovery|tool recovery)\b/iu))next='機台復機前切勿清潔：';
 else if(chamber&&!custom(terms,/\b(?:chamber|DPS|MiraWIPE)\b/iu)){
  const [_,model,a,b]=chamber,old='包含其頂部與底部（見圖 '+a+'、'+b+'）。';
  if(target.endsWith(old)&&target.split(model).length===3&&target.includes(model+' 腔室'))next=target.slice(0,-old.length)+'包含 '+model+' 腔室頂部與底部（見圖 '+a+'、'+b+'）。';
 }else if(belt&&!custom(terms,/\b(?:ScrubBELT|FTPEN)\b/iu)){
  const [_,sku,brand]=belt,old='未使用的研磨帶部位。';
  if(target.includes(sku)&&target.split(brand).length===2&&target.split(old).length===2)next=target.replace(old,'未使用的 '+brand+' 研磨帶部位。');
 }else if(etchSource.test(source)&&!acceptsApprovedEtchText(source,target)&&!/\bChamber\b/iu.test(target)&&!custom(terms,/\betch(?:ing)?\s+(?:tool|equipment|machine)s?\b/iu)&&[...source.matchAll(/\bETCH tool\b/giu)].length===1&&target.split('蝕刻機台').length===2&&approvedEtchEquipmentTerm('ETCH tool')==='蝕刻設備')next=target.replace('蝕刻機台','蝕刻設備');
 // Generic printed-grade normalization belongs in the shared terminology
 // projector. This exact-recovery route must not rewrite a different source
 // or independently edited target as if the prior captured pair matched.
 if(next===target)return target;
 const oldIssues=new Set(translationIssues(source,target,true));
 if(!printedNumericInvariant(source,next).exact||!admitsDomainSentence(source,next)||!exactBrandOrder(source,next)||!conditionScreen(source,next)||translationIssues(source,next,true).some(i=>!oldIssues.has(i)))return target;
 return next;
}
