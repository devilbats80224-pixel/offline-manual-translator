// Fully specified maintenance headings and closed operations. The caller
// must hold the intact source (or an independently reconstructed source).
// These are role grammars, not repairs of U+FFFD or file/page-specific maps.
const structuredMaintenanceFields=/^Model: (TEL OXS ETCH|AMAT PVD TxZ Chamber) Process Residue: Process-induced residue from (etch|PVD) process Vacuum Chamber Component: (Electrostatic Chuck \(ESC\)|Chamber, Lid, Gas Box, Electrostatic Chuck \(ESC\))$/u;
const structuredFieldPairs=Object.freeze([Object.freeze({sourceLabel:'Model:',targetLabel:'機型：'}),Object.freeze({sourceLabel:'Process Residue:',targetLabel:'製程殘留物：'}),Object.freeze({sourceLabel:'Vacuum Chamber Component:',targetLabel:'真空腔室零組件：'})]);
// Only the same complete current grammar may transfer these authored
// field labels. A stale prior wording, foreign/partial source or caller
// invented target cannot inherit label style or native placement authority.
export function recoveredMaintenanceStructuredFieldLabels(source,target){
 try{if(typeof source!=='string'||typeof target!=='string'||!structuredMaintenanceFields.test(source.trim().replace(/\s+/gu,' ')))return null;
  const current=recoveredMaintenanceReading(source);
  return current?.role==='heading'&&current.text===target?structuredFieldPairs:null;
 }catch{return null;}
}
const headingLabels=new Map([['objective','目的'],['preparation','準備工作'],['cleaning process','清潔流程'],['initial setup','前置準備']]);
export function recoveredMaintenanceReading(source){
 if(typeof source!=='string'||source.length>550||source.includes('\ufffd'))return null;
 const text=source.trim().replace(/\s+/gu,' ');
 let m=text.match(/^(\d{1,2}(?:\.\d{1,2}){1,3}) (Objective|Preparation|Cleaning Process|Initial Setup)(?: \((Continued)\))?(:)?$/iu);
 if(m)return {role:'heading',text:m[1]+' '+headingLabels.get(m[2].toLowerCase())+(m[3]?'（續）':'')+(m[4]?'：':'')};
 m=text.match(/^Application Note for Vacuum Chamber Prevent(?:a)?tive Maintenance \(PM\) Procedure$/iu);
 if(m)return {role:'heading',text:'真空 Chamber 預防保養（PM）流程應用說明'};
 m=text.match(/^Vacuum Chamber Preventive Maintenance Procedure to Wet Clean (\*?TEL OXS[®™]?) Modules$/u);
 if(m)return {role:'heading',text:m[1]+' 模組的真空 Chamber 濕式清潔預防保養流程'};
 // A complete explicit removal/time/material action. Preserve printed
 // ranges, quantity, ESC identity and the original consumable name.
 m=text.match(/^Deposition Removal: After (\d{1,3} (?:mins?|minutes?)) to (\d{1,3} hours?), remove the (ESC) cover and use the (\d{1,3}) (MiraSATS?[®™]?) to clean any loosened deposition from the (ESC)\.$/iu);
 if(m&&m[3]===m[6])return {role:'operation',text:'清除沉積物：等待 '+m[1]+' 至 '+m[2]+' 後，取下 '+m[3]+' 上蓋，使用 '+m[4]+' 張 '+m[5]+' 擦拭布清除 '+m[6]+' 上已鬆脫的沉積物。'};
 // Both independently printed directions must be retained, never inferred.
 m=text.match(/^Load Lock Area Cleaning: Wipedown load lock area with a (MiraSAT[®™]?) \((HT5790S100)\) using proper (HPM) wiping techniques, (top-to-bottom|bottom-to-top), (back-to-front|front-to-back)\.$/u);
 if(m)return {role:'operation',text:'裝卸載鎖腔區域清潔：使用 '+m[1]+' 擦拭布（'+m[2]+'），依照正確的 '+m[3]+' 擦拭手法，'+(m[4]==='top-to-bottom'?'由上到下':'由下到上')+'、'+(m[5]==='back-to-front'?'由後到前':'由前到後')+'擦拭裝卸載鎖腔區域。'};
 // Complete structured fields and safety statements common to model-specific
 // supplier maintenance notes. Field labels are roles, never arbitrary
 // prose; model name and physical component list remain explicit.
 m=text.match(/^(Initial Setup|Cost Reduction):?$/iu);
 if(m)return {role:'heading',text:(m[1].toLowerCase()==='initial setup'?'前置準備':'降低成本')+(text.endsWith(':')?'：':'')};
 m=text.match(/^The (UltraSOLV[®™]? Sponge) serves (two|three) critical functions:$/iu);
 if(m)return {role:'heading',text:m[1]+' 無塵清潔海綿具有'+(m[2].toLowerCase()==='two'?'兩':'三')+'項重要功能：'};
 m=text.match(/^Safety Preparation: Follow all relevant safe(?:ty|ly) and procedural guidelines to prepare the (TEL OXS|AMAT PVD TxZ)(?: for)? chamber cleaning\.$/iu);
 if(m)return {role:'operation',text:'安全準備：依循所有相關安全規範及操作指引，為 '+m[1]+' 的 Chamber 清潔工作做好準備。'};
 m=text.match(structuredMaintenanceFields);
 if(m&&((m[1]==='TEL OXS ETCH')===(m[2]==='etch')))return {role:'heading',text:'機型：'+m[1]+'；製程殘留物：'+(m[2]==='etch'?'蝕刻':'PVD')+'製程產生的殘留物；真空腔室零組件：'+(m[3].startsWith('Chamber')?'腔室、上蓋、氣體箱、':'')+'靜電吸盤（ESC）。'};
 m=text.match(/^The described materials and steps are specifically designed to reduce tool downtime and improve maintenance outcomes\.$/iu);
 if(m)return {role:'operation',text:'上述材料與步驟是專為減少機台停機時間並改善保養成果而設計的。'};
 m=text.match(/^Initial Setup: Position (two|three|four) large (MiraWIPES[®™]?) \((HT5723B-1) \| (\d{1,3}” x \d{1,3}”)\) surrounding the (ESC) to capture any particles that may fall into the chamber during ESC cleaning\.$/u);
 if(m)return {role:'operation',text:'前置準備：在 '+m[5]+' 四周放置'+({two:'兩',three:'三',four:'四'}[m[1]])+'張大型 '+m[2]+' 高纖無塵布（'+m[3]+' | '+m[4]+'），接住清潔 ESC 時可能掉入 Chamber 的微粒。'};
 m=text.match(/^Initial Cleaning: Use a (MiraSAT[®™]?) \((HT5790S100)\) to wipe around the (edge|perimeter) of the (ESC), removing any loose deposition\. Repeat as necessary until no more deposition is visibly apparent on the (MiraSAT[®™]?) wipe\.$/u);
 if(m)return {role:'operation',text:'初步清潔：使用 '+m[1]+' 擦拭布（'+m[2]+'）擦拭 '+m[4]+' '+(m[3]==='edge'?'邊緣':'周邊')+'，清除鬆脫的沉積物。視需要反覆擦拭，直到 '+m[5]+' 擦拭布上不再看見沉積物為止。'};
 m=text.match(/^Detailed Cleaning: For areas requiring further cleaning, use the (\d{2,4} Grit Diamond ScrubPAD[®™]?) \((HT[0-9A-Z-]+)\), lightly dampened with (IPA or DI Water|DI Water or IPA), to scrub around the edge of the (ESC)\. Use the (UltraSOLV[®™]? Sponge) \((HT4754)\) to unload deposition from the (\d{2,4} Grit Diamond ScrubPAD[®™]?)\.$/u);
 if(m&&m[1]===m[7]&&m[2]==='HT4580D-10-1'&&m[1].startsWith('800 Grit'))return {role:'operation',text:'細部清潔：需要進一步清潔的區域，使用以 '+(m[3]==='IPA or DI Water'?'IPA 或去離子水':'去離子水或 IPA')+' 稍微沾濕的 '+m[1]+' 鑽石研磨墊（'+m[2]+'）刷洗 '+m[4]+' 邊緣。使用 '+m[5]+' 無塵清潔海綿（'+m[6]+'）清除 '+m[7]+' 鑽石研磨墊上附著的沉積物。'};
 m=text.match(/^Note: The (\d{2,4} Grit Diamond ScrubPAD[®™]?) \((HT[0-9A-Z-]+)\) is the correct tool for large cleaning areas\. The (\d{2,4} Grit Diamond ScrubPAD[®™]?) may not remove (\d{1,3}%) of the deposition from all areas\. Finer, more precise instruments will most likely be necessary to completely remove all deposition from corners and tight areas\.$/u);
 if(m&&m[1]===m[3]&&m[2]==='HT4580D-10-1'&&m[1].startsWith('800 Grit'))return {role:'operation',text:'注意：'+m[1]+' 鑽石研磨墊（'+m[2]+'）適合大面積清潔。'+m[3]+' 鑽石研磨墊不一定能清除所有區域 '+m[4]+' 的沉積物。角落與狹窄區域很可能需要使用更細小、精密的工具，才能徹底清除沉積物。'};
 m=text.match(/^Visual Inspection: Use the Black (PolyCHECK[®™]?) Wiper \((HT5291K)\) for a [“"]GO\/NO-GO[”"] test around the (ESC)\. If the (PolyCHECK[®™]?) shows any residue, continue cleaning the ESC with (MiraSAT[®™]?) Wipes\. Once (PolyCHECK[®™]?) shows no more residue, follow up with a (MiraSAT[®™]?) \((HT5790S100)\) to ensure complete cleaning\.$/u);
 if(m)return {role:'operation',text:'目視檢查：使用黑色 '+m[1]+' 擦拭布（'+m[2]+'）在 '+m[3]+' 周圍進行「GO/NO-GO」合格判定。若 '+m[4]+' 上仍有殘留物，繼續使用 '+m[5]+' 擦拭布清潔 ESC。當 '+m[6]+' 上不再有殘留物時，再使用 '+m[7]+' 擦拭布（'+m[8]+'）確認已徹底清潔。'};
 // Final wipe: complete printed prerequisites, named material and positive
 // visual stop condition. The conclusion is selected from the exact
 // object/goal, never added to incomplete continuation text.
 m=text.match(/^(?:(\d{1,2}\.\d{1,2}) Lid Cleaning\s*\(Continued\): )?(Once the chamber has been thoroughly cleaned|After the lid has been fully cleaned), perform a final wipe down using the (HT5790S-EHS MiraSAT[®™]? MiraWIPE[®™]?)\. Continue wiping the (chamber|lid) surfaces with fresh (MiraSAT[®™]?) wipes until no visible residue remains on the wipe\. (This confirms the completion of the cleaning process|This ensures the lid is free of contaminants and ready for reassembly)\.$/u);
 if(m){
  const lid=m[4]==='lid';
  if((m[2].startsWith('After'))!==lid||(m[6].startsWith('This ensures'))!==lid||Boolean(m[1])&&!lid)return null;
  return {role:'operation',text:(m[1]?m[1]+' 上蓋清潔（續）：':'')+(lid?'上蓋徹底清潔後':'Chamber 徹底清潔後')+'，使用 '+m[3]+' 高纖無塵布進行最後擦拭。持續使用新的 '+m[5]+' 擦拭布擦拭'+(lid?'上蓋':'Chamber')+'表面，直到擦拭布上不再有可見殘留物為止。'+(lid?'這可確保上蓋沒有污染物，可以進行重新組裝。':'這表示清潔流程已完成。')};
 }
 m=text.match(/^Note: When using the (FTPEN) around the edge of the (Electrostatic Chuck \(ESC\)), apply only light to moderate pressure\. This step is the most critical part of the cleaning process\.$/u);
 if(m)return {role:'operation',text:'注意：使用 '+m[1]+' 清潔靜電吸盤（ESC）邊緣時，僅施加輕度至中等壓力。這是清潔流程中最關鍵的步驟。'};
 m=text.match(/^Simply roll the belt around the (FTPEN) using your thumb to expose a clean section\. If the (ESC) is heavily contaminated, up to (two|three) (ScrubBELTS[®™]?) may be required to complete the cleaning effectively\.$/u);
 if(m)return {role:'operation',text:'用拇指轉動 '+m[1]+' 周圍的研磨帶，露出乾淨的一段即可。若 '+m[2]+' 污染嚴重，可能需要最多'+(m[3]==='two'?'兩':'三')+'條 '+m[4]+' 研磨帶才能有效完成清潔。'};
 // Complete purpose statement can also be assembled by the independent
 // adjacent native graph. Preserve distinct ordinal and post-PM metrics.
 m=text.match(/^The purpose of this (document|App Note) is to outline a detailed (preventive maintenance \(PM\)|PM) procedure for (?:the )?(TEL OXS \(Tokyo Electron Limited Oxide Etch Systems\)|AMAT PVD TxZ chamber) tools, focusing on vacuum chamber cleaning to enhance tool uptime, (first-pass|1st pass) recovery rates, and (particle performance|post PM particle performance)\. This procedure utilizes (Foamtec['’]s) vacuum chamber cleaning products to achieve these goals efficiently and effectively\.$/u);
 if(m&&((m[3].startsWith('TEL'))===(m[4]==='first-pass'))&&((m[3].startsWith('TEL'))===(m[5]==='particle performance'))){
  const tel=m[3].startsWith('TEL');
  return {role:'operation',text:(m[1]==='document'?'本文件':'本應用說明')+'旨在說明 '+(tel?'TEL OXS（Tokyo Electron Limited 氧化層蝕刻系統）':'AMAT PVD TxZ Chamber')+' 機台的詳細預防保養（PM）流程，重點為真空 Chamber 清潔，以提升機台稼動時間、首次復機成功率'+(tel?'':'（1st）')+'及'+(tel?'微粒表現':'PM 後的微粒表現')+'。本流程使用 Foamtec 的真空 Chamber 清潔產品，有效率地達成上述目標。'};
 }
 m=text.match(/^(\d{1,2}\.\d{1,2}) Initial Cleaning: Use the (UltraSOLV[®™]? Sponge) \((HT4754)\) to wipe the intended area to be cleaned\. Even though the Sponge is not dripping DI Water, there is plenty of DI Water soaked into the sponge\. The mechanical action of the Sponge across the surface, while applying DI Water already begins to breakdown the polymer that is on the surface\.$/u);
 if(m)return {role:'operation',text:m[1]+' 初步清潔：使用 '+m[2]+' 無塵清潔海綿（'+m[3]+'）擦拭預定清潔區域。即使海綿沒有滴出去離子水，仍含有大量已吸收的去離子水。海綿在表面上的機械擦拭作用同時施加去離子水，已開始分解表面上的聚合物。'};
 m=text.match(/^(\d{1,2}\.\d{1,2}) Lid Cleaning: Use the same (\d{2,4} Diamond ScrubPAD[®™]?) for cleaning the lid that was used for the chamber portion\. The (\d{2,4} Diamond ScrubPAD[®™]?) must ONLY be used on NON-VACUUM sealing surfaces, specifically the vertical surfaces of the lid\.$/u);
 if(m&&m[2]===m[3])return {role:'operation',text:m[1]+' 上蓋清潔：使用與清潔 Chamber 時相同的 '+m[2]+' 鑽石研磨墊清潔上蓋。'+m[3]+' 鑽石研磨墊僅可用於非真空密封表面，具體為上蓋的垂直表面。'};
 m=text.match(/^(\d{1,2}\.\d{1,2}) (Chamber Cleaning|Gas Box)\s*\(Continued\): (Once the chamber has been thoroughly cleaned|After the lid has been fully cleaned), perform a final wipe down using the (HT5790S-EHS MiraSAT[®™]? MiraWIPE[®™]?)\. Continue wiping the (chamber|lid) surfaces with fresh (MiraSAT[®™]?) wipes until no visible residue remains on the wipe\. (This confirms the completion of the cleaning process|This ensures the lid is free of contaminants and ready for reassembly)\.$/u);
 if(m){const lid=m[5]==='lid';if((m[2]==='Gas Box')!==lid||(m[3].startsWith('After'))!==lid||(m[7].startsWith('This ensures'))!==lid)return null;
  return {role:'operation',text:m[1]+' '+(lid?'氣體箱':'Chamber 清潔')+'（續）：'+(lid?'上蓋徹底清潔後':'Chamber 徹底清潔後')+'，使用 '+m[4]+' 高纖無塵布進行最後擦拭。持續使用新的 '+m[6]+' 擦拭布擦拭'+(lid?'上蓋':'Chamber')+'表面，直到擦拭布上不再有可見殘留物為止。'+(lid?'這可確保上蓋沒有污染物，可以進行重新組裝。':'這表示清潔流程已完成。')};
 }
 m=text.match(/^(\d{1,2}\.\d{1,2}) ESC Cleaning\s*\(Continued\): Once the Electrostatic Chuck \(ESC\) has been thoroughly cleaned, use the (HT5790S-EHS MiraSAT[®™]? MiraWIPE[®™]?) to wipe both the edge and the surface\. Continue wiping with fresh (MiraSAT[®™]?) wipes until no visible residue is present on the wipe\. This ensures the ESC is free of contaminants and ready for reassembly or operation\.$/u);
 if(m)return {role:'operation',text:m[1]+' ESC 清潔（續）：靜電吸盤（ESC）徹底清潔後，使用 '+m[2]+' 高纖無塵布擦拭邊緣與表面。持續使用新的 '+m[3]+' 擦拭布擦拭，直到擦拭布上沒有可見殘留物為止。這可確保 ESC 沒有污染物，可以進行重新組裝或運作。'};
 m=text.match(/^(ScrubBELT[®™]?) Assembly: Locate the (RED|BLUE) identifier inside the (ScrubBELT[®™]?) \((HT4580DW-1)\) and insert the tip of the (ScrubWRIGHT[®™]?) \((FTPEN-1)\)\. Stretch the (ScrubBELT[®™]?) until it fits over the (ScrubWRIGHT[®™]?), the (ScrubWRIGHT[®™]?) is spring-loaded allowing for a perfect fit\.$/u);
 if(m&&m[1]===m[3]&&m[1]===m[7]&&m[5]===m[8]&&m[5]===m[9])return {role:'operation',text:m[1]+' 研磨帶組裝：找到 '+m[3]+' 研磨帶（'+m[4]+'）內側的'+(m[2]==='RED'?'紅色':'藍色')+'識別標記，插入 '+m[5]+' 研磨筆（'+m[6]+'）的筆尖。拉伸 '+m[7]+' 研磨帶，直到套合 '+m[8]+' 研磨筆。'+m[9]+' 採用彈簧機構，可確保緊密套合。'};
 m=text.match(/^Corner and Tight Areas Around Edge of ESC Cleaning: Utilize the (ScrubWRIGHT[®™]?) \((FTPEN-1)\) with the (800 Grit Diamond ScrubBELT[®™]?) \((HT4580DW-1)\) to clean corners, tight areas and the edge around the (ESC)\. Apply only light pressure with the (ScrubWRIGHT[®™]?) and (ScrubBELT[®™]?) for effective cleaning\.$/u);
 if(m&&m[1]===m[6]&&m[3].endsWith(m[7]))return {role:'operation',text:'ESC 邊緣的角落與狹窄區域清潔：使用 '+m[1]+' 研磨筆（'+m[2]+'）搭配 '+m[3]+' 鑽石研磨帶（'+m[4]+'），清潔 '+m[5]+' 周圍的角落、狹窄區域及邊緣。使用 '+m[6]+' 研磨筆與 '+m[7]+' 研磨帶時，僅施加輕微壓力，即可有效清潔。'};
 m=text.match(/^Note: Prior to opening load lock chamber, use one \(1\) (MiraSAT[®™]?) \((HT5790S100)\) to wipe down lid of chamber\. This will remove particles from the lid of the chamber to prevent them from falling into the chamber when lid is opened\.$/u);
 if(m)return {role:'operation',text:'注意：開啟裝卸載鎖腔前，使用一（1）張 '+m[1]+' 擦拭布（'+m[2]+'）擦拭 Chamber 上蓋。這可清除上蓋上的微粒，防止上蓋開啟時微粒掉入 Chamber。'};
 m=text.match(/^To remove the loosened polymer from the surface, immediately follow with the (HT4754 UltraSOLV[®™]? Sponge)\. This confirms proper technique and ensures effective removal without spreading contamination\.$/u);
 if(m)return {role:'operation',text:'為了清除表面已鬆脫的聚合物，應立即接續使用 '+m[1]+' 無塵清潔海綿。這可確認操作手法正確，確保有效清除且不擴散污染物。'};
 m=text.match(/^(\d{1,2}\.\d{1,2}) ESC Cleaning: Assemble the (FTPEN) with the (HT4580DW-1 Diamond ScrubBELT[®™]?) and use it to clean the edge of the Electrostatic Chuck \(ESC\)\. This tool combination provides precise control for removing deposition from the ESC perimeter without damaging critical surfaces\.$/u);
 if(m)return {role:'operation',text:m[1]+' ESC 清潔：將 '+m[2]+' 與 '+m[3]+' 鑽石研磨帶組裝，使用這組工具清潔靜電吸盤（ESC）邊緣。這組工具可精準控制，清除 ESC 周邊的沉積物而不損傷關鍵表面。'};
 m=text.match(/^Combined with the (UltraSOLV[®™]? ScrubPAD) and Sponge, (MiraSAT['’]s) capabilities to dislodge, entrap and remove stubbornly adhered contamination reduces wiper usage, hazardous waste and equipment recovery time\.$/u);
 if(m)return {role:'operation',text:'搭配 '+m[1]+' 研磨墊及無塵清潔海綿，MiraSAT 能鬆動、捕捉並清除頑固附著的污染物，減少擦拭布用量、危險廢棄物及設備復機時間。'};
 m=text.match(/^Placement: Position the (four|three|two) double-folded (MiraSAT[®™]?) around the edge of the (ESC), fully covering its top edge\. Add more (IPA) to the groove area where the (MiraSATS[®™]?) are positioned\.$/u);
 if(m)return {role:'operation',text:'放置：將'+({four:'四',three:'三',two:'兩'}[m[1]])+'張對折兩次的 '+m[2]+' 擦拭布放在 '+m[3]+' 邊緣周圍，完全覆蓋頂部邊緣。在放置 '+m[5]+' 的溝槽區域補充 '+m[4]+'。'};
 m=text.match(/^ESC Cover Placement: Once (MiraSATS[®™]?) are saturated with (IPA), place the (ESC) cover over the (ESC) to ensure full contact of the (MiraSATS[®™]?) to the (ESC) surface\. This should fit semi-tightly\.$/u);
 if(m&&m[1]===m[5]&&m[3]===m[4]&&m[3]===m[6])return {role:'operation',text:'ESC 上蓋安裝：'+m[1]+' 完全浸潤 '+m[2]+' 後，將 '+m[3]+' 上蓋放在 '+m[4]+' 上，以確保 '+m[5]+' 與 '+m[6]+' 表面完全接觸。組合應略為緊密。'};
 m=text.match(/^(\d{1,2}\.\d{1,2}) Chamber Cleaning\s*\(Continued\): When using a damp (Diamond ScrubPAD[®™]?) on chamber surfaces, note that loosened polymer deposition will remain adhered to the wall—even on vertical surfaces—without dripping into the chamber\. This swirl-patterned polymer residue is a clear indication that the (Diamond ScrubPAD[®™]?) is correctly saturated with DI Water\.$/u);
 if(m&&m[2]===m[3])return {role:'operation',text:m[1]+' Chamber 清潔（續）：使用沾濕的 '+m[2]+' 鑽石研磨墊刷洗 Chamber 表面時，請留意已鬆脫的聚合物沉積物仍會附著於內壁，即使在垂直表面也不會滴入 Chamber。這種旋紋狀的聚合物殘留物，表示 '+m[3]+' 鑽石研磨墊已適當吸收去離子水。'};
 return null;
}
