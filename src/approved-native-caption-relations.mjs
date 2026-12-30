// Reusable complete caption and UI reading roles. Keep actual addresses,
// product identity, printed dimensions and action/modal distinctions.
const hit=(s,re)=>typeof s==='string'&&re.test(s);
const fig=/^Fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?)*)\s*:\s*(.+)$/iu;
const refs=s=>s.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、');
const bareSponge=/^UltraSOLV[®™]? Sponge$/iu;
const afterSponge=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*UltraSOLV[®™]? Sponge AFTER rinse$/iu;
const afterSpongeFragment=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*UltraSOLV[®™]? Sponge AFTER$/iu;
const loadedSpongeFragment=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Loaded UltraSOLV[®™]?$/iu;
const unloadedSpongeFragment=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Un-loaded, rinsed-$/iu;
const unloadPadBefore=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Unloaded ScrubPAD[®™]?$/iu;
const preciseReticleStart=/^(\d+(?:\.\d+)+) Remove the box by lifting straight up (\d+(?:\.\d+)? cm), tilting the front up and moving it away$/iu;
const preciseReticleTail=/^from the stepper at a (\d+(?:\.\d+)? degree) angle\. Always support the reticle box on the bottom to prevent reticles from falling out\.$/iu;
const cleanSupport=/\b(?:rinse(?:d|s|ing)?(?: out)?|unload(?:ed|ing)?|remove(?:d|s|ing)? deposition|deposition from)\b/iu;
const opticalRole=/\b(?:reticle|stepper|lithograph|exposure|wafer)\b/iu;

export function readApprovedNativeCaptionRelation(t,ctx){
 let m;
 // Complete printed maintenance operations. Preserve the precise action,
 // SKU, material/grit, optional fold and mandatory full wipe sequence.
 if((m=t.match(/^(\d+)\. Scrub chamber walls using (HT[0-9A-Z-]+) (Diamond ScrubPAD[®™]?)\.$/iu)))
  return m[1]+'. 使用 '+m[2]+' 鑽石研磨墊（'+m[3]+'）刷洗腔室壁。';
 if((m=t.match(/^Fig(?:ure)?\.? (\d+): Use (\d+ Grit) (Diamond ScrubPAD[®™]?) to clean chamber walls and bottom\. It may help to fold the (ScrubPAD[®™]?) in half\.?$/iu)))
  return '圖 '+m[1]+'：使用 '+m[2]+' 鑽石研磨墊（'+m[3]+'）清潔腔室內壁及底部。可將 '+m[4]+' 研磨墊對折，以利清潔。';
 if((m=t.match(/^MUST FOLLOW ENTIRE FOAMTEC INTERNATIONAL FINAL WIPE PROCEDURE WITH (HT[0-9A-Z-]+) (MiraWIPES[®™]?) IN ORDER TO HELP WITH AN EFFECTIVE TOOL RECOVERY\.$/iu)))
  return '為有助於機台有效復機，務必使用 '+m[1]+' '+m[2]+' 高纖無塵布，完整遵循豐美國際的最終擦拭程序。';
 // Keep the explicit before/after and conditional-not sequence, including
 // the printed misspelling of passivation; do not infer a new chemistry.
 if((m=t.match(/^Note: After the etch process is complete you must perform a dump rinse before a resist strip\. If the dump rinse is not performed you will have a difficult time removing the photo resist from your wafers\. Wet passavation for (\d+) inch wafers can be programmed into your process\.$/iu)))
  return '注意：蝕刻製程完成後，必須在去除光阻前先進行排放式沖洗。若未進行排放式沖洗，就難以去除晶圓上的光阻。'+m[1]+' 英吋晶圓的濕式鈍化可編入製程程式。';
 if((m=t.match(preciseReticleStart))&&hit(ctx?.next,preciseReticleTail))
  return m[1]+' 將光罩盒垂直提高 '+m[2]+'，讓前端向上傾斜，再';
 if((m=t.match(preciseReticleTail))&&hit(ctx?.prev,preciseReticleStart))
  return '以 '+m[1]+' 的角度移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。';
 if((m=t.match(/^(\d+(?:\.\d+)+) This document provides the operating procedures for the (Tencor) profilometer\.$/iu)))
  return m[1]+' 本文件提供 '+m[2]+' 輪廓儀的操作程序。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Wafer\/Sample (\d+(?:\.\d+)+) (Tencor) Profilometer$/iu)))
  return m[1]+' 晶圓／樣品　'+m[2]+' '+m[3]+' 輪廓儀';
 if((m=t.match(/^(\d+(?:\.\d+)+) Go to the (Recipe Editor) window\. See Figure (\d+), Recipe Editor\.$/iu)))
  return m[1]+' 進入 '+m[2]+'（配方編輯器）視窗。見圖 '+m[3]+'：配方編輯器。';
 if((m=t.match(/^(\d+(?:\.\d+)+) From the (Scan|XY) window, click the (Recipe|Cancel) button\. See Figure (\d+), (Scan|XY) Window\.$/iu))&&m[2].toLowerCase()===m[5].toLowerCase()){
  const display=x=>x.toLowerCase()==='scan'?'掃描':x.toLowerCase()==='recipe'?'配方':x.toLowerCase()==='cancel'?'取消':'XY';
  return m[1]+' 在 '+m[2]+'（'+display(m[2])+'）視窗中，點選 '+m[3]+'（'+display(m[3])+'）按鈕。見圖 '+m[4]+'：'+display(m[5])+'視窗。';
 }
 if(/^The right hand side of the screen shows the position of the stylus\/camera on the chuck\.$/iu.test(t))
  return '畫面右側顯示觸針／相機在 Chuck 上的位置。';
 if(/^The stylus will lower, and the scan will begin\.$/iu.test(t))
  return '觸針將下降，掃描隨即開始。';
 if(/^Resolution$/iu.test(t)&&ctx?.near.some(x=>x!==t&&opticalRole.test(x)))
  return '解析度';
 if(/^AMAT ETCHERS$/iu.test(t))return 'AMAT 蝕刻機';
 if((m=t.match(/^(AMAT \d{3,5} TXZ[®™]?\*?) CHAMBER SUPER CLEAN PM PROCEDURE \(CONT[’']?D\):$/iu)))
  return m[1]+' Chamber 深度清潔（SUPER CLEAN）保養流程（續）：';
 if((m=t.match(/^(LAM\s*\d{3,5}) METAL ETCH CHAMBER PM KIT$/iu)))
  return m[1]+' 金屬蝕刻 Chamber 保養套件';
 if((m=t.match(/^TO EFFECTIVELY PM THE (LAM\s+\d{3,5}) METAL ETCH CHAMBER IN A TIMELY MANNER, WHILE IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE$/iu)))
  return '及時且有效地完成 '+m[1]+' 金屬蝕刻 Chamber 的保養，同時改善機台復機與微粒表現。';
 if((m=t.match(/^(\d+(?:\.\d+)?) HOURS?, (Foamtec) PM Kit with DI water$/iu)))
  return m[1]+' 小時，使用豐美國際保養套件搭配去離子水。';
 if((m=t.match(/^(UltraSOLV[®™]?) (ScrubPAD[®™]?)$/iu)))
  return m[1]+' 清潔研磨墊（'+m[2]+'）';
 if((m=t.match(/^Remove (DPS[®™]?) chamber from ETCH tool and replace with a clean (DPS[®™]?) chamber\. Use (\d+) to (\d+) wipes with DI water and IPA to wipe out the lower ETCH chamber and ASP chamber[.]?$/iu)))
  return '從蝕刻設備拆下 '+m[1]+' Chamber，換上乾淨的 '+m[2]+' Chamber。用 '+m[3]+' 至 '+m[4]+' 片擦拭布搭配去離子水及異丙醇（IPA），擦拭蝕刻 Chamber 下部及 ASP Chamber。';
 if((m=t.match(/^(HT\d+[A-Z0-9-]*) (MiraWIPES?[®™]?) HIGH ABRASION RESISTANCE PREVENTS SCRATCH DEFECTS COMING FROM WAFER-HANDLING SYSTEM, CAUSED BY LINT FIBER EXCURSIONS RELEASED FROM USING STANDARD FAB WIPES - IMPACTING YIELD[.]?$/iu)))
  return m[1]+' '+m[2]+' 高纖無塵布具有高耐磨性，可避免一般晶圓廠擦拭布釋出的絨毛纖維在晶圓搬送系統中造成刮傷缺陷，以免影響良率。';
 // Only the unique connected continuation receives the missing noun or verb.
 if(/^Stack$/iu.test(t)&&hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*TEL Lithius Cleantrack BakeOven$/iu))return '堆疊模組。';
 if(/^Sponge$/iu.test(t)&&hit(ctx?.prev,loadedSpongeFragment)&&hit(ctx?.next,unloadedSpongeFragment)&&hit(ctx?.next2,/^out UltraSOLV[®™]? Sponge$/iu))return '無塵清潔海綿。';
 if((m=t.match(/^out (UltraSOLV[®™]?) Sponge$/iu))&&hit(ctx?.prev,unloadedSpongeFragment)&&hit(ctx?.prev2,/^Sponge$/iu)&&hit(ctx?.prev3,loadedSpongeFragment))
  return m[1]+' 無塵清潔海綿。';
 if(/^rinse$/iu.test(t)&&hit(ctx?.prev,afterSpongeFragment)&&hit(ctx?.prev2,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Loaded UltraSOLV[®™]? Sponge$/iu))return '沖洗後。';

 const scrubComplete=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Chamber Scrub Complete$/iu;
 const scrubPrep=/^After (?![^,]{0,100}\b(?:not|never|without|avoid)\b)(?=[^,]{1,100}\bchamber\b)[^,]{1,100}\bcleaned,\s*(?:take|use) (?:freshly )?rinsed(?: out)? UltraSOLV[®™]? Sponge and (?:thoroughly )?wipe(?: out)? and prep(?:are)? (?:the )?chamber for FINAL IPA WIPE(?: PROCEDURE)? \(See Fig\.?\s+\d+[a-z]?\)$/iu;
 const scrubTools=/^Diamond ScrubPAD[®™]? (?:&|and) UltraSOLV[®™]? Sponge (?:are )?ONLY (?:the )?products (?:used for|for) (?:the )?scrub portion of PM\. Note time:(?: (?:[01]?\d|2[0-3]):[0-5]\d)?$/iu;
 const measuredScrub=t.match(/^Diamond (ScrubPAD[®™]?) (?:&|and) (UltraSOLV[®™]?) Sponge (?:are )?ONLY (?:the )?products (?:used for|for) (?:the )?scrub portion of PM\. Note time: ((?:[01]?\d|2[0-3]):[0-5]\d)$/iu);
 if(measuredScrub)return 'PM 刷洗階段僅使用鑽石研磨墊（Diamond '+measuredScrub[1]+'）與 '+measuredScrub[2]+' 無塵清潔海綿。請注意所需時間：'+measuredScrub[3];
 const unloaded=/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Clean, unloaded Diamond ScrubPAD[®™]?$/iu;
 const followingScrubComplete=hit(ctx?.next,scrubComplete)&&hit(ctx?.next2,scrubTools)&&hit(ctx?.prev2,unloaded)&&hit(ctx?.prev3,scrubPrep);
 const wholeScrubComplete=hit(ctx?.next2,scrubComplete)&&hit(ctx?.next3,scrubTools)&&hit(ctx?.prev,unloaded)&&hit(ctx?.prev2,scrubPrep);
 if((m=t.match(/^onto (UltraSOLV[®™]?) Sponge$/iu))&&hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Unloading technique$/iu)&&(hit(ctx?.next,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Loaded Diamond ScrubPAD[®™]?$/iu)||followingScrubComplete)&&hit(ctx?.prev2,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Clean, unloaded Diamond ScrubPAD[®™]?$/iu))
  return '至 '+m[1]+' 無塵清潔海綿上。';
 const f=t.match(fig);
 if(!f)return null;
 const p='圖 '+refs(f[1])+'：',b=f[2];
 if(/^Unloading technique$/iu.test(b)&&
  hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Clean, unloaded Diamond ScrubPAD[®™]?$/iu)&&
  hit(ctx?.next,/^onto UltraSOLV[®™]? Sponge$/iu)&&
  (hit(ctx?.next2,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Loaded Diamond ScrubPAD[®™]?$/iu)||wholeScrubComplete))
  return p+'卸除研磨墊上沾附的殘留物';
 if((m=b.match(/^Loaded (Diamond ScrubPAD[®™]?)$/iu))){
  const comparison=hit(ctx?.prev,/^onto UltraSOLV[®™]? Sponge$/iu)&&
   hit(ctx?.prev2,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Unloading technique$/iu)&&
   hit(ctx?.prev3,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Clean, unloaded Diamond ScrubPAD[®™]?$/iu)&&
   hit(ctx?.next,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Diamond ScrubPAD[®™]? removing deposition from ETCH Chamber$/iu);
  const explicitOperation=hit(ctx?.next,/^Step \d+:$/iu)&&typeof ctx?.next2==='string'&&ctx.next2.match(/^To help unload ScrubPAD and UltraSOLV[®™]? Sponge of deposition, continually return them back into container of DI water as necessary\. It will also be effective to un-load the ScrubPAD of deposition by pulling across the UltraSOLV[®™]? Sponge in one direction \(See Fig\.? (\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?)*)\)$/iu);
  if(comparison||explicitOperation&&explicitOperation[1].match(/\d+[a-z]?/giu)?.includes(f[1]))
   return p+'已沾附沉積物的鑽石研磨墊（'+m[1]+'）。';
 }
 if((m=b.match(/^(TEL Lithius Track) Developer$/iu)))return p+m[1]+' 顯影模組。';
 if((m=b.match(/^(TEL Lithius Track) Coaters, may also be (BARC) \(Bottom Anti Reflective Coater\)$/iu)))
  return p+m[1]+' 塗佈模組，也可能是 '+m[2]+'（底部抗反射塗佈機）。';
 if((m=b.match(/^(TEL Lithius Track) BakeOven Stack [–-] Hot Plate, Cool Arm, Lid$/iu)))
  return p+m[1]+' 烘烤爐堆疊模組：加熱盤、冷卻臂、上蓋。';
 if((m=b.match(/^(TEL Lithius Cleantrack) BakeOven Stack [–-] (PRA Robot Handler)$/iu)))
  return p+m[1]+' 烘烤爐堆疊模組－PRA 機器人搬送模組。';
 if((m=b.match(/^(TEL Lithius Cleantrack) BakeOven$/iu)))
  return p+m[1]+' 烘烤爐'+(ctx?.next==='Stack'?'':'。');
 if((m=b.match(/^(TEL Lithius Track|TEL Lithius Cleantrack)$/iu)))return p+m[1];
 if((m=b.match(/^Current fab wiper after completely wiping (?:the )?(HDP dome|(?:AMAT )?TxZ[®™]?|LAM(?: \d{3,5})?)$/iu))){
  const obj=/^HDP dome$/iu.test(m[1])?'HDP 圓頂':m[1];
  return p+'擦遍 '+obj+' 後，原本使用的廠內擦拭布。';
 }
 if((m=b.match(/^(Degas Heater) (cool ring|lift ring) placed onto protective workstation$/iu)))
  return p+m[1]+' 的'+(/^cool/iu.test(m[2])?'冷卻環':'升降環')+'放在防護工作台上。';
 if((m=b.match(/^Standard fab wipers placed underneath (Degas Heater)$/iu)))
  return p+'放在 '+m[1]+' 下方的廠內一般擦拭布。';
 if((m=b.match(/^(UltraSOLV[®™]?) Sponge used to wipe out loosened deposition$/iu)))
  return p+'使用 '+m[1]+' 無塵清潔海綿擦除鬆動的沉積物。';
 if((m=b.match(/^(UltraSOLV[®™]?) Sponge wiping Metal ETCH Chamber, (\d+(?:\.\d+)?%) of deposition removed$/iu)))
  return p+'用 '+m[1]+' 無塵清潔海綿擦拭金屬蝕刻 Chamber，已去除 '+m[2]+' 的沉積物。';
 if((m=b.match(/^(ScrubDISK[®™]?) loaded with deposition$/iu)))
  return p+'沾附沉積物的 '+m[1]+' 研磨圓片。';
 if((m=b.match(/^Unloaded (ScrubDISK[®™]?)$/iu))&&
  hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Pull & twist ScrubDISK[®™]? across UltraSOLV[®™]? Sponge$/iu)&&
  hit(ctx?.prev2,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*ScrubDISK[®™]? loaded with deposition$/iu))
  return p+'已清除所沾附沉積物的 '+m[1]+' 研磨圓片。';
 if(/^Loaded-up$/iu.test(b)&&hit(ctx?.next,bareSponge)&&(hit(ctx?.next2,afterSponge)||hit(ctx?.prev,afterSponge)))
  return p+'已沾附沉積物的';
 if((m=b.match(/^Loaded (UltraSOLV[®™]?) Sponge$/iu))&&
  (hit(ctx?.next,afterSponge)||hit(ctx?.next,afterSpongeFragment)&&hit(ctx?.next2,/^rinse$/iu))&&
  (hit(ctx?.prev,unloadPadBefore)||hit(ctx?.prev,cleanSupport)))
  return p+'已沾附沉積物的 '+m[1]+' 無塵清潔海綿。';
 if((m=b.match(/^Loaded (UltraSOLV[®™]?)$/iu))&&hit(ctx?.next,/^Sponge$/iu)&&hit(ctx?.next2,unloadedSpongeFragment)&&hit(ctx?.next3,/^out UltraSOLV[®™]? Sponge$/iu)&&hit(ctx?.prev,cleanSupport))
  return p+'已沾附沉積物的 '+m[1];
 if(/^Un-loaded, rinsed-$/iu.test(b)&&hit(ctx?.prev,/^Sponge$/iu)&&hit(ctx?.prev2,loadedSpongeFragment)&&hit(ctx?.next,/^out UltraSOLV[®™]? Sponge$/iu))
  return p+'已卸除殘留物並沖洗乾淨的';
 if((m=b.match(/^(UltraSOLV[®™]?) Sponge AFTER$/iu))&&hit(ctx?.next,/^rinse$/iu)&&hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?\s*:\s*Loaded UltraSOLV[®™]? Sponge$/iu))
  return p+m[1]+' 無塵清潔海綿';
 if((m=b.match(/^(\d+ Grit) (Diamond ScrubTIP[®™]?) used to scrub out deposition from within holes throughout (DPS[®™]?)$/iu)))
  return p+'使用 '+m[1]+' 鑽石研磨頭（'+m[2]+'）刷除 '+m[3]+' 各處孔洞內的沉積物。';
 if((m=b.match(/^(\d+ Grit) (Diamond ScrubTIP[®™]?) used to effectively clean view port$/iu)))
  return p+'使用 '+m[1]+' 鑽石研磨頭（'+m[2]+'）有效清潔觀察窗。';
 if((m=b.match(/^(Foamtec International) products staged for source chamber clean$/iu)))
  return p+'為清潔 Source Chamber 備妥的豐美泰克國際（'+m[1]+'）用品。';
 if((m=b.match(/^(Foamtec International) (UltraSOLV[®™]?) Sponge pre-wiping decel column[.]?$/iu)))
  return p+'使用豐美泰克國際（'+m[1]+'）的 '+m[2]+' 無塵清潔海綿預先擦拭減速柱。';
 if(/^Process buildup on (?:the )?edge of Heater$/iu.test(b))
  return p+'加熱器邊緣的製程沉積物。';
 if(/^Process buildup on the edge of heater missed during initial scrub of Degas Chamber$/iu.test(b))
  return p+'Degas Chamber 初次刷洗時漏掉的加熱器邊緣製程沉積物。';
 if((m=b.match(/^(Diamond ScrubPAD[®™]?) scrubbing off remaining deposition from (DPS) Chamber$/iu)))
  return p+'用鑽石研磨墊（'+m[1]+'）刷除 '+m[2]+' Chamber 上剩下的沉積物。';
 return null;
}
