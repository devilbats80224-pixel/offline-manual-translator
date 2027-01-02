// Shared VAT valve and sealing/port cleaning roles from intact printed
// instructions: never substitute a valve component, direction, liquid,
// abrasive grade or source-marked part number.
const f=x=>x?'（見圖 '+x+'）':'';
const S=x=>x+' 無塵清潔海綿',W=x=>x+' 高纖無塵布',A=x=>x+' 無塵泡棉擦拭布',Q=x=>x+' 無塵清潔棉棒';
const P=x=>x+' 鑽石研磨墊',T=x=>x+' 鑽石研磨頭';
export function readPublisherVatMaintenance(t,ctx){
 if(!ctx)return null;let m;
 // A complete manufacturer and series designation is not financial VAT.
 // Restrict In-Place to the actual PM title and retain printed series.
 if((m=t.match(/^(VAT Series [1-9]\d{0,2}) Pendulum Valve In-Place$/iu))&&
    /^VACUUM CHAMBER PM TECHNIQUE$/iu.test(ctx.prev??'')&&/^OBJECTIVE:$/iu.test(ctx.next??''))
  return m[1]+' 鐘擺閥原位保養';
 if((m=t.match(/^(VAT Series [1-9]\d{0,2}) Pendulum Valve$/iu))&&
    /^Vacuum Chamber Components:$/iu.test(ctx.prev??''))
  return m[1]+' 鐘擺閥';
 // A complete valve-maintenance product heading, not a financial VAT token
 // or an arbitrary short phrase from a different document.
 if((m=t.match(/^VAT Valve (PM|Preventive Maintenance) Kit(:)?$/iu))&&
  (ctx.prev==='Vacuum Chamber Products:'||/^PM Kit P\/N: [A-Za-z0-9-]+$/u.test(ctx.next??''))&&
  (ctx.near??[]).some(v=>/\b(?:vacuum chamber|etch|pendulum valve|PM Kit P\/N)\b/iu.test(v)))
  return 'VAT 閥 '+(/^PM$/iu.test(m[1])?'PM':'預防保養')+' 套件'+(m[2]?'：':'');
 if(t==='SPECIAL TASKS (VAT VALVE, TIGHT CORNERS, O-RING GROOVES, MANOMETERS & REMOVABLE PARTS):')return '特殊作業（VAT 閥、狹窄角落、O-ring 溝槽、壓力計及可拆卸零件）：';
 if(t==='REMOVABLE PARTS (SLIT VALVE DOORS, END PORT & END PORT WINDOW):')return '可拆卸零件（狹縫閥門、端口及端口視窗）：';
 if((m=t.match(/^Remove slit valve doors and place in container with DI water to soak \(See Fig (\d+[a-z]?)\s*\)$/u)))return '拆下狹縫閥門，放進盛有去離子水的容器浸泡'+f(m[1])+'。';
 if((m=t.match(/^Thoroughly moisten all areas within chamber with DI water using (HT\d+[A-Z0-9-]* UltraSOLV®) Sponge; including slit valves, chamber walls, vat valve and chamber lid$/u)))return '使用 '+S(m[1])+' 以去離子水徹底沾濕腔室內所有區域，包括狹縫閥、腔室壁面、VAT 閥及腔室上蓋。';
 if(t==='Allow Metal ETCH chamber to soak with DI water for one hour')return '讓金屬蝕刻腔室以去離子水浸泡一小時。';
 if((m=t.match(/^Soak and ring out the (UltraSOLV®) Sponge and proceed to wipe down all areas throughout Metal ETCH chamber \(this will remove flakes and gross buildup\)\.$/u)))return '浸泡並擰擠 '+S(m[1])+'，接著擦拭金屬蝕刻腔室所有區域（以去除碎屑及大量堆積物）。';
 if((m=t.match(/^Recommend cleaning VAT valve after chamber clean, as (UltraSOLV®) (\d+ Grit) Diamond (ScrubPAD) will be softer, more flexible and easier to work with after cleaning ETCH chamber$/u)))return '建議在腔室清潔後再清潔 VAT 閥，因清潔蝕刻腔室後 '+m[1]+' '+m[2]+' 鑽石研磨墊（'+m[3]+'）會變得較柔軟、更有彈性且較易操作。';
 if((m=t.match(/^Take a DI water dampened (HT\d+[A-Z0-9-]* UltraSOLV®) Sponge and proceed to reach into VAT valve from top and bottom to thoroughly wipe out the VAT valve \(See Fig (\d+)\)$/u)))return '使用去離子水沾濕的 '+S(m[1])+'，從上方與下方伸入 VAT 閥，徹底擦拭閥體'+f(m[2])+'。';
 if((m=t.match(/^Using modified extender tool, slide (UltraSOLV®) Sponge down into VAT valve to wipe areas not able to reach previously$/u)))return '使用改良的延伸工具，將 '+S(m[1])+' 向下滑入 VAT 閥，以擦拭先前無法觸及的區域。';
 if((m=t.match(/^Using the dampened (UltraSOLV®) (\d+ Grit) Diamond (ScrubPAD) and the modified extender tool, slide the ScrubPAD into the VAT valve to effectively clean down into the valve \(See Fig (\d+)\)$/u)))return '使用沾濕的 '+m[1]+' '+m[2]+' 鑽石研磨墊（'+m[3]+'）及改良的延伸工具，將研磨墊滑入 VAT 閥，有效清潔閥內深處'+f(m[4])+'。';
 if(t==='Use ScrubPAD after cleaning chamber as pad will soften & be easier to use in VAT')return '清潔腔室後再使用 ScrubPAD 研磨墊，因研磨墊會變軟，在 VAT 閥內較容易操作。';
 if(t==='Repeat sequence as necessary to remove as much deposition as possible')return '視需要重複上述順序，盡可能去除沉積物。';
 if((m=t.match(/^In order to clean the tight corners and seals within the VAT valve still not reachable, moisten the (\d+ Grit) Diamond (ScrubTIP®) and scrub the affected areas \(See Fig (\d+)\)$/u)))return '為清潔 VAT 閥內仍無法觸及的狹窄角落及密封部位，沾濕 '+m[1]+' 鑽石研磨頭（'+m[2]+'）並刷洗受影響的區域'+f(m[3])+'。';
 if((m=t.match(/^Using the (UltraSOLV®) Foam Swabs in the same manner as the (UltraSOLV®) Sponge, wipe out the loosened deposition in the tight corners and seals within the VAT valve$/u)))return '以與 '+S(m[2])+' 相同的方式使用 '+Q(m[1])+'，擦除 VAT 閥內狹窄角落與密封部位的鬆脫沉積物。';
 if((m=t.match(/^Take (UltraSOLV®) (\d+ Grit) Diamond (ScrubPAD) to perform final scrub and wipe out thoroughly using freshly rinsed (UltraSOLV®) Sponge$/u)))return '取用 '+m[1]+' '+m[2]+' 鑽石研磨墊（'+m[3]+'）進行最終刷洗，並使用剛沖洗乾淨的 '+S(m[4])+' 徹底擦拭。';
 if((m=t.match(/^Dampen the (\d+ Grit) Diamond and (\d+ Grit) Diamond (ScrubTIPS®) with DI water and proceed to scrub all hard to reach tight corners and edges \(See Fig (\d+ & \d+)\)$/u)))return '以去離子水沾濕 '+m[1]+' 與 '+m[2]+' 鑽石研磨頭（'+m[3]+'），接著刷洗所有難以觸及的狹窄角落及邊緣'+f(m[4])+'。';
 if((m=t.match(/^(\d+ Grit) Diamond (ScrubTIP®) cleaning track on bottom of Chamber$/u)))return m[1]+' 鑽石研磨頭（'+m[2]+'）清潔腔室底部軌道。';
 if((m=t.match(/^In all areas the (UltraSOLV®) Sponge may not reach, use the (UltraSOLV®) Swabs in the same manner as the (UltraSOLV®) Sponge and wipe out the loosened deposition in the tight corners and edges$/u)))return '在 '+S(m[1])+' 無法觸及的所有區域，採用與 '+S(m[3])+' 相同的方法使用 '+Q(m[2])+'，擦除狹窄角落及邊緣的鬆脫沉積物。';
 if((m=t.match(/^For o-ring grooves, use (\d+ Grit) Diamond (ScrubTIPS®) provided \(See Fig (\d+)\)$/u)))return 'O-ring 溝槽使用所提供的 '+m[1]+' 鑽石研磨頭（'+m[2]+'）'+f(m[3])+'。';
 if((m=t.match(/^Follow o-ring groove with similar size (UltraSOLV®) Swabs for wipe-down$/u)))return '後續沿 O-ring 溝槽使用大小相近的 '+Q(m[1])+' 進行擦拭。';
 if((m=t.match(/^Use dampened (\d+ Grit) Diamond (ScrubTIP®) to reach into manometer plumbing and remove buildup within manometer ports \(See Fig (\d+ & \d+)\)$/u)))return '使用沾濕的 '+m[1]+' 鑽石研磨頭（'+m[2]+'）伸入壓力計管路，清除壓力計端口內的堆積物'+f(m[3])+'。';
 if((m=t.match(/^Use (UltraSOLV®) Swab to remove loosened deposition from within manometer \(See Fig (\d+)\)$/u)))return '使用 '+Q(m[1])+' 清除壓力計內鬆脫的沉積物'+f(m[2])+'。';
 if((m=t.match(/^On a designated work bench, wipe down parts with DI water dampened (UltraSOLV®) Sponge$/u)))return '在指定工作台上，使用去離子水沾濕的 '+S(m[1])+' 擦拭零件。';
 if((m=t.match(/^Use dampened (UltraSOLV®) (\d+ Grit) Diamond (ScrubPAD) to remove deposition buildup on affected areas \(See Fig (\d+ & \d+)\)$/u)))return '使用沾濕的 '+m[1]+' '+m[2]+' 鑽石研磨墊（'+m[3]+'）去除受影響區域的沉積物堆積'+f(m[4])+'。';
 if((m=t.match(/^Use associated (ScrubTIP®) to scrub tight corners, edges and o-ring grooves$/u)))return '使用對應的 '+m[1]+' 研磨頭刷洗狹窄角落、邊緣及 O-ring 溝槽。';
 if((m=t.match(/^Use (UltraSOLV®) Sponge and (UltraSOLV®) Swabs to remove loosened deposition from associated areas \(See Fig (\d+ & \d+)\)$/u)))return '使用 '+S(m[1])+' 及 '+Q(m[2])+' 去除相關區域的鬆脫沉積物'+f(m[3])+'。';
 if((m=t.match(/^Working from highest point down; proceed to effectively wipe out entire Metal ETCH chamber, refolding (MiraWIPE®) to expose fresh side of (MiraWIPE®)$/u)))return '從最高處向下操作；徹底擦拭整個金屬蝕刻腔室，重新摺疊 '+W(m[1])+' 以露出 '+W(m[2])+' 的乾淨面。';
 if(t==='Ensure all PM procedures have been completed and checked off to the point of preparation for tool recovery')return '確認所有 PM 程序已完成並逐項勾核，直到準備機台復機的階段。';
 if(t==='Must perform Foamtec International’s LAM Metal ETCH Chamber Cleaning Technique to ensure the Metal ETCH Chamber does not contaminate the VAT')return '必須採用 Foamtec International 的 LAM 金屬蝕刻腔室清潔技術，確保金屬蝕刻腔室不會污染 VAT 閥。';
 if((m=t.match(/^In order to protect turbo pump during the VAT valve PM, take the (PT\d+ FirmWIPE®) Disk and properly place over pump \(See Fig (\d+ & \d+)\)$/u)))return '為保護 VAT 閥保養期間的渦輪分子幫浦，取用 '+m[1]+' 圓片，正確放在幫浦上方'+f(m[2])+'。';
 if((m=t.match(/^REACH INTO VAT VALVE AND REMOVE (PT\d+ FIRMWIPE®) DISK THAT WAS PUT INTO PLACE TO PROTECT THE TURBO PUMP \(SEE FIG (\d+)\)$/u)))return '伸入 VAT 閥，取出原先放置以保護渦輪分子幫浦的 '+m[1]+' 圓片'+f(m[2])+'。';
 if((m=t.match(/^Take the second (FT\d+) handle and attach another circular head and attach a set of (\d+ Grit) Diamond (ScrubPADs) to the circular head \(See Fig (\d+)\)$/u)))return '取第二支 '+m[1]+' 握柄，裝上另一個圓形頭，並將一組 '+m[2]+' 鑽石研磨墊（'+m[3]+'）裝在圓形頭上'+f(m[4])+'。';
 if((m=t.match(/^Alternate between using both handles; scrubbing the deposition with the (ScrubPAD) while wiping the loose deposition off with the (UltraSOLV®) Foam Wipe$/u)))return '交替使用兩支握柄；使用 '+m[1]+' 研磨墊刷洗沉積物，同時以 '+A(m[2])+' 擦除鬆脫沉積物。';
 if((m=t.match(/^Continue to moisten the (ScrubPAD) and (UltraSOLV®) Foam Wipes with DI water, as necessary, to help scrub and remove the deposition from the VAT valve$/u)))return '視需要持續以去離子水沾濕 '+m[1]+' 研磨墊及 '+A(m[2])+'，以利刷洗及清除 VAT 閥中的沉積物。';
 if((m=t.match(/^Having sufficiently cleaned the deep areas within the VAT valve, remove the circular head with the (\d+ Grit) Diamond (ScrubPAD) and insert the (\d+ Grit) Diamond (ScrubTIP®) on the (FT\d+) handle \(See Fig (\d+ & \d+)\)$/u)))return 'VAT 閥內部深處清潔充分後，拆下裝有 '+m[1]+' 鑽石研磨墊（'+m[2]+'）的圓形頭，將 '+m[3]+' 鑽石研磨頭（'+m[4]+'）裝到 '+m[5]+' 握柄上'+f(m[6])+'。';
 if((m=t.match(/^Finish scrubbing the rest of the VAT valve using the (\d+ Grit) Diamond (ScrubTIP®), reaching the tight areas throughout the valve, using the same technique described above \(See Fig (\d+)\)$/u)))return '使用上述相同技術，利用 '+m[1]+' 鑽石研磨頭（'+m[2]+'）觸及閥內狹窄區域，完成 VAT 閥其餘區域的刷洗'+f(m[3])+'。';
 if((m=t.match(/^REMEMBER TO USE THE HANDLE WITH THE (UltraSOLV®) FOAM WIPES TO REMOVE DEPOSITION FROM THE VAT VALVE, AS NECESSARY$/u)))return '務必視需要使用裝有 '+A(m[1])+' 的握柄，清除 VAT 閥內的沉積物。';
 if((m=t.match(/^Take (HT\d+[A-Z0-9-]* UltraSOLV®) Swabs and dampen with IPA\. Proceed to wipe the stepper motor seals free of vacuum grease \(See Fig (\d+)\)$/u)))return '取用 '+Q(m[1])+' 並以 IPA 沾濕，接著擦除步進馬達密封件上的真空油脂'+f(m[2])+'。';
 if((m=t.match(/^Take (HT\d+[A-Z0-9-]*), (\d+”) (UltraSOLV®) Swab and dampen with IPA and proceed to wipe guide pins as much as possible \(See Fig (\d+)\)$/u)))return '取用 '+m[1]+'、'+m[2]+' '+Q(m[3])+' 並以 IPA 沾濕，接著盡可能擦拭導引銷'+f(m[4])+'。';
 if((m=t.match(/^Dampen (MiraWIPES®) attached to (FT\d+) handle with IPA \(See Fig (\d+)\)$/u)))return '以 IPA 沾濕裝在 '+m[2]+' 握柄上的 '+W(m[1])+f(m[3])+'。';
 if((m=t.match(/^Dampen the (HT\d+[A-Z0-9-]* UltraSOLV®) Swabs with IPA and wipe all edges and tight corners throughout VAT valve\. Replace (UltraSOLV®) Swab as necessary and repeat process$/u)))return '以 IPA 沾濕 '+Q(m[1])+'，擦拭整個 VAT 閥的所有邊緣及狹窄角落。視需要更換 '+Q(m[2])+' 並重複操作。';
 if((m=t.match(/^Ensure to take an (HT\d+[A-Z0-9-]* MiraWIPE®) and dampen w\/IPA and wipe down all parts being placed back into VAT valve$/u)))return '務必取用 '+W(m[1])+'，以 IPA 沾濕並擦拭所有將放回 VAT 閥的零件。';
 const important=['THIS PORTION OF THE CLEAN IS CRITICAL FOR AN EFFECTIVE TOOL RECOVERY. AS','FINAL IPA WIPE NEARS COMPLETION, USE MORE AND MORE FRESH MIRAWIPES® TO REDUCE CHANCES OF INTRODUCING PARTICLES BACK','INTO THE CHAMBER'];
 if(t===important[0]&&ctx.next===important[1]&&ctx.next2===important[2])return '此清潔階段對有效復機至關重要。';
 if(t===important[1]&&ctx.prev===important[0]&&ctx.next===important[2])return '最終 IPA 擦拭接近完成時，使用更多新的 MIRAWIPES® 高纖無塵布，以降低將微粒再次帶入';
 if(t===important[2]&&ctx.prev===important[1]&&ctx.prev2===important[0])return '腔室的機率。';
 return null;
}
