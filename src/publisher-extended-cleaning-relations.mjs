// Full printed maintenance clauses. Capture source IDs/grades and explicitly
// preserve movement, equipment, material, moisture, and negative instructions.
const fig=s=>'（見圖 '+s+'）';
export function readPublisherExtendedCleaning(t,ctx){
 if(!ctx)return null;let m;
 if((m=t.match(/^Ensure to remove the corner access plates around the (DPS®) Chamber \(See Fig (\d+)\)$/u)))return '務必拆下 '+m[1]+' 腔室周圍的角落檢修板'+fig(m[2])+'。';
 if((m=t.match(/^Ensure to align the cool ring in accordance with (AMAT)’s recommendation, using the Degas Chamber cool ring alignment fixture \(See Fig (\d+ & \d+)\)$/u)))return '務必依照 '+m[1]+' 的建議，使用 Degas 腔室冷卻環對位治具，對準冷卻環'+fig(m[2])+'。';
 if((m=t.match(/^ENSURE TO ROTATE THE (\d+ GRIT) (ScrubBELT™) AROUND THE (ScrubWRIGHT™) PEN AS YOU SCRUB TO PREVENT STRAINING A SINGLE AREA ON THE ScrubBELT™ CAUSING IT TO WEAR AND BREAK\.$/u)))return '刷洗時務必繞著 '+m[3]+' 研磨筆轉動 '+m[1]+' '+m[2]+' 研磨帶，避免 ScrubBELT™ 單一區域持續受力而磨損及斷裂。';
 if((m=t.match(/^Ensure to effectively wipe down the entire buffer region using the (Foamtec HT\d+[A-Z0-9-]* MiraWIPES®)$/u)))return '務必使用 '+m[1]+' 高纖無塵布，有效擦拭整個 Buffer 區域。';
 if(t==='ENSURE TO REVIEW APPLIED MATERIALS®* CHAMBER WET SCRUCLEAN DOCUMENT PRIOR TO PERFORMING CHAMBER PM')return '執行腔室 PM 前，務必先查閱 APPLIED MATERIALS®* 的腔室濕式刷洗清潔文件。';
 if((m=t.match(/^Ensure to concentrate on the heavy deposition areas that are not covered by the chamber liners, such as the sides of the e-chuck \(See Fig (\d+)\)$/u)))return '務必集中清潔腔室襯板未覆蓋且有大量沉積物的區域，例如靜電吸盤側面'+fig(m[1])+'。';
 if((m=t.match(/^Using the (HT\d+[A-Z0-9-]* MiraSWABS®) saturated with IPA effectively wipe out all the hard to reach areas, including all o-ring areas throughout the (DPS®) Chamber \(See Fig (\d+)\)$/u)))return '使用浸透 IPA 的 '+m[1]+' 無塵清潔棉棒，有效擦拭 '+m[2]+' 腔室內所有難以觸及的區域，包括所有 O-ring 區域'+fig(m[3])+'。';
 if((m=t.match(/^Using the (FTPEN-\d+) with (ScrubBELT®) concentrate on removing the o-ring stain around the edge of HDP dome \(See Fig (\d+ & \d+)\)$/u)))return '使用 '+m[1]+' 搭配 '+m[2]+' 研磨帶，集中去除 HDP 圓頂邊緣的 O-ring 汙漬'+fig(m[3])+'。';
 if((m=t.match(/^Using the same technique as described above in steps (\d+ – \d+), take the (HT\d+ ScrubPAD) and (HT\d+[A-Z0-9-]* \d+ Diamond Grit ScrubTIP®), and roughen all of the chamber surface areas that were scrubbed earlier with the (\d+ Grit) Diamond (ScrubPAD) & (ScrubTIPS®)$/u)))return '使用上述步驟 '+m[1]+' 的相同技術，取用 '+m[2]+' 研磨墊及 '+m[3]+' 鑽石研磨頭，將先前以 '+m[4]+' 鑽石研磨墊（'+m[5]+'）及研磨頭（'+m[6]+'）刷洗過的所有腔室表面粗化。';
 if(t==='Using the same technique as described above, (SCRUB – WIPE – RINSE) clean all portions of Metal ETCH Chamber that are required; slit valve, pump ports, view ports, e-chuck, door mount….')return '使用上述相同技術（刷洗、擦拭、沖洗），清潔金屬蝕刻腔室內所有需要清潔的部位，包括狹縫閥、抽氣口、觀察窗、靜電吸盤、門座等。';
 if((m=t.match(/^Use the (HT\d+[A-Z0-9-]* ScrubPAD) to clean the chamber lid and the opposing sealing surface in the same manner\. Do not scrub the showerhead if left in place during the clean\. Use the (HT\d+[A-Z0-9-]* ScrubPAD) for stubborn deposits and to reduce cleaning time on the lid and opposing sealing surface$/u)))return '使用 '+m[1]+' 研磨墊，以相同方式清潔腔室上蓋及相對的密封面。若清潔時未拆下氣體分流板，不得刷洗氣體分流板。使用 '+m[2]+' 研磨墊去除頑固沉積物，並縮短上蓋與相對密封面的清潔時間。';
 if((m=t.match(/^Use the (HT\d+[A-Z0-9-]* ScrubTIP®) (\d+ Grit) Diamond to polish out any scratches in the o-ring grove and to remove deposition from other hard to reach areas \(See Fig (\d+)\)$/u)))return '使用 '+m[1]+' '+m[2]+' 鑽石研磨頭，研磨去除 O-ring 溝槽內的刮痕，並清除其他難以觸及區域的沉積物'+fig(m[3])+'。';
 if(t==='Use the MiraWIPE® wipers to perform the final wipe of the chamber before installing new shields')return '安裝新 Shield 遮罩前，使用 MiraWIPE® 高纖無塵布對腔室進行最終擦拭。';
 if((m=t.match(/^In order to effectively reach into the holes around the (DPS®) Chamber, roll up the (\d+ Grit) Diamond (ScrubPAD)\. Insert the rolled up ScrubPAD and continue to twist while pulling the ScrubPAD in and out of the hole\. This will help remove the accumulated deposition from within the holes \(See Fig (\d+)\)$/u)))return '為有效伸入 '+m[1]+' 腔室周圍的孔洞，捲起 '+m[2]+' 鑽石研磨墊（'+m[3]+'）。將捲起的 ScrubPAD 研磨墊插入孔內，一邊持續轉動、一邊來回抽動研磨墊，以利去除孔內累積的沉積物'+fig(m[4])+'。';
 if((m=t.match(/^• \(1\) (HT\d+[A-Z0-9-]* \d+ Grit Diamond Grit ScrubTIP®)$/u)))return '• (1) '+m[1]+' 鑽石研磨頭';
 if((m=t.match(/^• \(1\) (HT\d+[A-Z0-9-]* \d+ Grit ScrubTIP®) Swab$/u)))return '• (1) '+m[1]+' 研磨棉棒';
 if((m=t.match(/^• \(1\) (HT\d+[A-Z0-9-]* \d+ Grit) Diamond (ScrubPAD\*\*)$/u)))return '• (1) '+m[1]+' 鑽石研磨墊（'+m[2]+'）';
 if((m=t.match(/^• \(1\) (HT\d+[A-Z0-9-]* MiraWIPES®) \((\d+) wipes\)$/u)))return '• (1) '+m[1]+' 高纖無塵布（'+m[2]+' 片）';
 return null;
}
