// Actual abrasive maintenance sentences: preserve source quantity, abrasive
// grade, brand, cleaning liquid and destination. Closed forms select the
// printed operation; unbound target/component or broken OCR does not match.
const fig=x=>x?'（見圖 '+x.replace(/^(?:See )?Fig /iu,'')+'）':'';
const sponge=x=>x+' 無塵清潔海綿';
const wipe=x=>x+' 高纖無塵布';
const pad=x=>'鑽石研磨墊（'+x+'）';
const target=new Map([
 ['DPS® Chamber','DPS® 腔室'],['DPS Chamber','DPS 腔室'],['HDP chamber surface','HDP 腔室表面'],
 ['HDP Dome','HDP 圓頂'],['HDP dome','HDP 圓頂'],['Oxide ETCH Chamber liner','氧化物蝕刻腔室內襯'],
 ['Oxide ETCH Chamber liners','氧化物蝕刻腔室內襯'],['VAT valve','VAT 閥'],
 ['WxP chamber wall','WxP 腔室壁面'],['WxP chamber','WxP 腔室'],['XGEN Chamber','XGEN 腔室'],
 ['chamber','腔室'],['chamber liner','腔室內襯'],['hot plate','加熱板'],
]);
export function readPublisherAbrasiveOperations(t,ctx){
 if(!ctx)return null;let m;
 if((m=t.match(/^Moisten the (HT\d+[A-Z0-9-]*) (\d+ Grit) Diamond (ScrubPAD®?) with DI water and proceed to scrub a (\d+” [Xx] \d+”) area within the (.+)$/u))&&target.has(m[5]))return '以去離子水沾濕 '+m[1]+' '+m[2]+' '+pad(m[3])+'，接著刷洗 '+target.get(m[5])+'內 '+m[4]+' 的區域。';
 if((m=t.match(/^Again using DI water in (FT\d+) container, moisten (HT\d+[A-Z0-9-]*) (\d+ Grit) Diamond (ScrubPAD) and begin to scrub a (\d+” [Xx] \d+”) area around (HDP Dome)$/u)))return '再次使用 '+m[1]+' 容器中的去離子水沾濕 '+m[2]+' '+m[3]+' '+pad(m[4])+'，開始刷洗 '+target.get(m[6])+'周圍 '+m[5]+' 的區域。';
 if((m=t.match(/^(\d+ Grit) Diamond (ScrubPAD[®™]?) will be more effective if kept slightly moist with DI water$/u)))return m[1]+' '+pad(m[2])+'若以去離子水保持微濕，效果會更好。';
 if((m=t.match(/^(\d+ GRIT) DIAMOND (ScrubPAD[®™]?) WILL BE MORE EFFECTIVE IF KEPT MOIST THROUGHOUT SCRUB PROCEDURE$/u)))return m[1]+' '+pad(m[2])+'在整個刷洗過程保持濕潤可提升效果。';
 if((m=t.match(/^Using DI water in (FT\d+) container, moisten (HT\d+[A-Z0-9-]*) (UltraSOLV®) Sponge and begin to wipe out (HDP dome) to remove any flakes or loose deposition$/u)))return '以 '+m[1]+' 容器中的去離子水沾濕 '+m[2]+' '+sponge(m[3])+'，開始擦拭 '+target.get(m[4])+'，清除剝落物或鬆脫沉積物。';
 if((m=t.match(/^THROUGHOUT DOME SCRUB, ENSURE TO CONTINOUSLY RINSE OUT (HT\d+[A-Z0-9-]*) (UltraSOLV®) SPONGE IN CONTAINER OF DI WATER \((Fig \d+ & \d+)\)$/u)))return '整個圓頂刷洗過程中，務必持續在裝有去離子水的容器中沖洗 '+m[1]+' '+sponge(m[2])+fig(m[3])+'。';
 if((m=t.match(/^Rinse (?:the )?(UltraSOLV®) Sponge (?:with|in) DI [Ww]ater (as sponge begins to load up with deposition|to remove as much deposition as possible from sponge)(?: \((See Fig \d+ & \d+)\))?\.?$/u)))return (m[2].startsWith('as')?'海綿開始累積沉積物時，以去離子水沖洗 ':'以去離子水沖洗 ')+sponge(m[1])+(m[2].startsWith('to')?'，盡可能清除海綿上的沉積物':'')+fig(m[3])+'。';
 if((m=t.match(/^Using the lightly dampened (UltraSOLV®) Sponge,? pre-wipe the entire (hot plate) to remove any flaking or loose buildup \((See Fig \d+)\)$/u)))return '使用稍微沾濕的 '+sponge(m[1])+'預先擦拭整個 '+target.get(m[2])+'，清除剝落物或鬆脫堆積物'+fig(m[3])+'。';
 if((m=t.match(/^Using the lightly dampened (UltraSOLV®) Sponge wipe away the buildup as it becomes loose on top of the (hot plate) \((See Fig \d+)\)$/u)))return '當 '+target.get(m[2])+'上的堆積物鬆脫時，使用稍微沾濕的 '+sponge(m[1])+'擦除堆積物'+fig(m[3])+'。';
 if((m=t.match(/^Use the lightly dampened (UltraSOLV®) Sponge and wipe (Oxide ETCH Chamber liners) \((See Fig \d+)\)$/u)))return '使用稍微沾濕的 '+sponge(m[1])+'擦拭 '+target.get(m[2])+fig(m[3])+'。';
 if((m=t.match(/^Use a lightly dampened (\d+ Grit) Diamond (ScrubPAD) and scrub off deposition from (Oxide ETCH Chamber liner)\. It is important to keep area a little moist with DI water \((See Fig \d+ & \d+)\)$/u)))return '使用稍微沾濕的 '+m[1]+' '+pad(m[2])+'刷除 '+target.get(m[3])+'的沉積物。務必以去離子水保持區域微濕'+fig(m[4])+'。';
 if((m=t.match(/^Before oxide deposition has a chance to dry back onto the (chamber liner), use lightly dampened (UltraSOLV®) Sponge and wipe deposition from chamber liner \((See Fig \d+ & \d+)\)$/u)))return '在氧化物沉積物再次乾固於 '+target.get(m[1])+'前，使用稍微沾濕的 '+sponge(m[2])+' 擦除內襯上的沉積物'+fig(m[3])+'。';
 if((m=t.match(/^Use an (\d+ Grit) Diamond (ScrubPAD) to polish all vacuum sealed areas throughout (WxP chamber)$/u)))return '使用 '+m[1]+' '+pad(m[2])+'拋光整個 '+target.get(m[3])+'的所有真空密封區域。';
 if((m=t.match(/^Take (\d+ Grit) Diamond (ScrubPAD) and polish all vacuum sealed areas on buffer lid$/u)))return '使用 '+m[1]+' '+pad(m[2])+'拋光緩衝腔室上蓋的所有真空密封區域。';
 if((m=t.match(/^Dampen the (\d+ Grit) Diamond (ScrubPAD) with DI water and begin to scrub the inside of the (VAT valve), concentrating on the heavy buildup deep in the back of the valve \((See fig \d+ & \d+)\)$/u)))return '以去離子水沾濕 '+m[1]+' '+pad(m[2])+'，開始刷洗 '+target.get(m[3])+'內部，重點清潔閥體後方深處的大量堆積物'+fig(m[4])+'。';
 if((m=t.match(/^Dampen the (HT\d+[A-Z0-9-]*) (UltraSOLV®) Sponge in DI water and ring-out excess water from sponge \((see Fig \d+)\)$/u)))return '以去離子水沾濕 '+m[1]+' '+sponge(m[2])+'，擰掉海綿中多餘的水分'+fig(m[3])+'。';
 if((m=t.match(/^Take moistened (HT\d+[A-Z0-9-]*) (UltraSOLV®) Sponge and wipe out VAT valve as necessary to remove deposition during scrub process$/u)))return '刷洗過程中，視需要以沾濕的 '+m[1]+' '+sponge(m[2])+'擦拭 VAT 閥，清除沉積物。';
 if((m=t.match(/^Take the (UltraSOLV®) Sponge from the DI water and wring out most of the water\.$/u)))return '從去離子水中取出 '+sponge(m[1])+' 並擰掉大部分水分。';
 if((m=t.match(/^When scrub portion of PM is complete, replace DI water with fresh DI water and rinse-out (UltraSOLV®) Sponge in fresh DI water$/u)))return '完成 PM 刷洗階段後，更換成乾淨的去離子水，並以新換的去離子水沖洗 '+sponge(m[1])+'。';
 if((m=t.match(/^Dampen (HT\d+[A-Z0-9-]*) (MiraWIPE®) and effectively wipe down all sealing surfaces within the VAT valve$/u)))return '沾濕 '+m[1]+' '+wipe(m[2])+'，確實擦拭 VAT 閥內所有密封表面。';
 if((m=t.match(/^Take an? (HT\d+[A-Z0-9-]*) (MiraWIPE®) and saturate with (DI water|IPA)$/u)))return '取用 '+m[1]+' '+wipe(m[2])+'並以'+(m[3]==='IPA'?' IPA':'去離子水')+'浸透。';
 if((m=t.match(/^In preparation for (DPS Chamber) Final Wipe, take an? (HT\d+[A-Z0-9-]*) (MiraWIPE®) and saturate with DI water$/u)))return '為 '+target.get(m[1])+'的最終擦拭作準備，取用 '+m[2]+' '+wipe(m[3])+'並以去離子水浸透。';
 if((m=t.match(/^Take a second (MiraWIPE®) and saturate with IPA and repeat step (\d+) using the IPA saturated (MiraWIPE®)$/u)))return '取用第二張 '+wipe(m[1])+'並以 IPA 浸透，使用浸透 IPA 的 '+wipe(m[3])+'重複步驟 '+m[2]+'。';
 if((m=t.match(/^Saturate the (HT\d+[A-Z0-9-]*) (MiraWIPE®) with IPA and proceed to wipe out all areas of the (DPS® Chamber)$/u)))return '以 IPA 浸透 '+m[1]+' '+wipe(m[2])+'，接著擦拭 '+target.get(m[3])+'的所有區域。';
 if((m=t.match(/^When the cool ring has been properly reinstalled in the (Degas Chamber), perform a final wipe using an IPA saturated (MiraWIPE®)$/u)))return '冷卻環已正確裝回 Degas 腔室後，以浸透 IPA 的 '+wipe(m[2])+'進行最終擦拭。';
 if((m=t.match(/^Replace with a new dampened (MiraWIPE®) as necessary$/u)))return '視需要換上新的沾濕 '+wipe(m[1])+'。';
 if((m=t.match(/^Apply IPA to (MiraWIPE®) and effectively wipe out stepper motor seals \((See Fig \d+)\)$/u)))return '以 IPA 沾濕 '+wipe(m[1])+'，確實擦拭步進馬達密封件'+fig(m[2])+'。';
 if((m=t.match(/^Finish Developer Module clean by gently wiping wafer chuck surface in back to front motion using (MiraWIPE) lightly dampened with DI water$/u)))return '使用以去離子水稍微沾濕的 '+wipe(m[1])+'，由後往前輕輕擦拭晶圓吸盤表面，完成顯影機模組清潔。';
 if((m=t.match(/^Developer residue will easily be removed using (MiraWIPE) lightly dampened w\/DI water$/u)))return '使用以去離子水稍微沾濕的 '+wipe(m[1])+'，即可輕易去除顯影液殘留物。';
 if((m=t.match(/^Continue using (MiraWIPE) lightly dampened with DI water to wipe out remainder of Developer module in a Top-Down & Back-Front manner$/u)))return '繼續使用以去離子水稍微沾濕的 '+wipe(m[1])+'，由上往下、由後往前擦拭顯影機模組的其餘區域。';
 if((m=t.match(/^Continue to wipe front portion of Developer module using (MiraWIPE) lightly dampened with DI water\. (MiraWIPE) will not leave excess water droplets on surface$/u)))return '繼續使用以去離子水稍微沾濕的 '+wipe(m[1])+' 擦拭顯影機模組前部。'+wipe(m[2])+'不會在表面留下過多水滴。';
 if((m=t.match(/^Continue wiping all surfaces throughout Cleantrack Coater using (MiraWIPE) lightly dampened with acetone, including backside of door panel$/u)))return '繼續使用以丙酮稍微沾濕的 '+wipe(m[1])+'擦拭 Cleantrack 塗佈機的所有表面，包括門板背面。';
 if((m=t.match(/^Extend wafer Pick-Up Arm and carefully clean end-effectors using (MiraWIPE) lightly dampened with DI Water$/u)))return '伸出晶圓拾取手臂，使用以去離子水稍微沾濕的 '+wipe(m[1])+'小心清潔末端執行器。';
 if((m=t.match(/^Pull-Test to confirm (MiraWIPE) held firmly in place on (MiniMOP) Head$/u)))return '執行拉力測試，確認 '+wipe(m[1])+'已牢固固定在 '+m[2]+' 擦拭頭上。';
 return null;
}
