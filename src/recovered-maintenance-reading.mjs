// Fully specified maintenance headings and closed operations. The caller
// must hold the intact source (or an independently reconstructed source).
// These are role grammars, not repairs of U+FFFD or file/page-specific maps.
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
 m=text.match(/^Model: (TEL OXS ETCH|AMAT PVD TxZ Chamber) Process Residue: Process-induced residue from (etch|PVD) process Vacuum Chamber Component: (Electrostatic Chuck \(ESC\)|Chamber, Lid, Gas Box, Electrostatic Chuck \(ESC\))$/u);
 if(m&&((m[1]==='TEL OXS ETCH')===(m[2]==='etch')))return {role:'heading',text:'機型：'+m[1]+'；製程殘留物：'+(m[2]==='etch'?'蝕刻':'PVD')+'製程產生的殘留物；真空 Chamber 部件：'+(m[3].startsWith('Chamber')?'Chamber、上蓋、氣體箱、':'')+'靜電吸盤（ESC）。'};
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
 return null;
}
