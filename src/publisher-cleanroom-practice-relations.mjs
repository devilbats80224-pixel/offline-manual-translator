// Bounded reusable source grammar for printed cleaning instructions, exact
// product identities, safety and section labels. Split phrases require their
// source neighbor; ambiguous damaged OCR fragments do not match.
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const headers={
 'Required Materials and Equipment':'所需材料與設備','Chamber Body Cleaning':'腔室本體清潔',
 'Gas Box Cleaning':'氣體盒清潔','MCA Heater Cleaning':'MCA 加熱器清潔',
 'Quality Control':'品質管制','Waste Disposal':'廢棄物處理','Notes':'注意事項','Reticle Data':'光罩資料',
};
export function readPublisherCleanroomPractice(t,ctx){
 if(!ctx)return null;let m;
 if((m=t.match(/^(\d+(?:\.\d+)*)\s+(.+)$/u))&&Object.hasOwn(headers,m[2]))return m[1]+' '+headers[m[2]];
 if((m=t.match(/^Step\s*(\d+):$/u)))return '步驟 '+m[1]+'：';
 if((m=t.match(/^(\d+) of (\d+)$/u))&&Number(m[1])<=Number(m[2])&&ctx.prev==='Page #'&&ctx.next==='Last Reviewed/Update Date')return '第 '+m[1]+' 頁，共 '+m[2]+' 頁';
 if((m=t.match(/^(?:(\d+) )?(\*?Producer®) is a registered trademark of (Applied Materials, Inc\.)$/u)))return (m[1]?m[1]+' ':'')+m[2]+' 為 '+m[3]+' 的註冊商標。';
 // Exact printed legal attribution for the independently verified
 // manufacturer trademarks. The company name and mark remain literal;
 // arbitrary claims about foreign marks or owners never match.
 if((m=t.match(/^(\*(?:DPS®|Endura®|Quantum®|Applied Materials®)) is a registered trademark of (Applied Materials, Inc\.)$/u)))return m[1]+' 為 '+m[2]+' 的註冊商標。';
 if((m=t.match(/^(\*Centura®) and (Applied Materials®) are registered trademarks of (Applied Materials, Inc\.)$/u)))return m[1]+' 及 '+m[2]+' 為 '+m[3]+' 的註冊商標。';
 // Exact independently reviewed printed singular legal attribution. Keep
 // the existing Producer variants; no new entity, punctuation or role.
 if((m=t.match(/^(\*Centura®) is a registered trademark of (Applied Materials, Inc\.)$/u))&&boundedSourceSHA256(t)==='994a1fdd1b4bf4e160975cb8e4fdb24b97c8a8cdcbb080e464b7ea0f507e242c')return m[1]+' 為 '+m[2]+' 的註冊商標。';
 if((m=t.match(/^(\*?(?:Endura®|Quantum®|Producer®)) and (Applied Materials®) are registered trademarks of (Applied Materials, Inc\.)$/u)))return m[1]+' 與 '+m[2]+' 為 '+m[3]+' 的註冊商標。';
 if(t==='• Adhere to Lock-Out/Tag-Out (LOTO) procedures.')return '• 遵守上鎖／掛牌（LOTO）程序。';
 if(t==='• Wear appropriate PPE (gloves, goggles, cleanroom garments).')return '• 穿戴適當的個人防護裝備（PPE），包括手套、護目鏡及無塵衣。';
 if(t==='• Follow all cleanroom entry and chemical handling protocols.')return '• 遵守所有無塵室進入及化學品處理規範。';
 if((m=t.match(/^([a-z]|\d+)\. Fill (?:the )?(Foamtec) Pail with (\d+[-–]\d+ inches) of DI [Ww]ater\.$/u)))return m[1]+'. 在 '+m[2]+' 水桶中加入 '+m[3]+' 深的去離子水。';
 if((m=t.match(/^\d+\. Use (HT\d+[A-Z0-9-]*) (UltraSOLV®) Sponge to wipe the chamber interior\.$/u)))return t.match(/^\d+\./u)[0]+' 使用 '+m[1]+' '+m[2]+' 無塵清潔海綿擦拭腔室內部。';
 if((m=t.match(/^(\d+\.) Use (HT\d+[A-Z0-9-]*) on vacuum sealing surfaces\.$/u)))return m[1]+' 在真空密封表面使用 '+m[2]+'。';
 if((m=t.match(/^(\d+\.) Attach (HT\d+[A-Z0-9-]*) Diamond (ScrubDISK®) to the (ErgoSCRUB®) Handle\.$/u)))return m[1]+' 將 '+m[2]+' 鑽石研磨盤（'+m[3]+'）安裝到 '+m[4]+' 握柄上。';
 if((m=t.match(/^(\d+\.) Wrap (HT\d+[A-Z0-9-]*) Diamond (ScrubBELT®) around (FTPEN)\.$/u)))return m[1]+' 將 '+m[2]+' 鑽石研磨帶（'+m[3]+'）套在 '+m[4]+' 周圍。';
 if(t==='2. Place the UltraSOLV® Sponge, 360 and 800 Grit Diamond ScrubPADs into the pail to saturate.')return '2. 將 UltraSOLV® 無塵清潔海綿及 360 與 800 Grit 鑽石研磨墊（Diamond ScrubPADs）放入桶內充分浸濕。';
 if((m=t.match(/^(\d+\.) Wipe cleaned (MCA) surfaces using (HT\d+[A-Z0-9-]*) (MiraSAT™) until no residue remains\.$/u)))return m[1]+' 使用 '+m[3]+' '+m[4]+' 擦拭布擦拭已清潔的 '+m[2]+' 表面，直到沒有殘留物。';
 if((m=t.match(/^(\d+\.) Wring sponge periodically; allow DI water to become dirty as part of gross cleaning\.$/u)))return m[1]+' 定期擰擠海綿；粗清潔過程中允許去離子水逐漸變髒。';
 if((m=t.match(/^(\d+\.) Clean bottom of the Gas Box using circular motion with DI-saturated sponge\.$/u)))return m[1]+' 使用浸透去離子水的海綿，以畫圓方式清潔氣體盒底部。';
 if((m=t.match(/^(HT\d+[A-Z0-9-]*) (UltraSOLV®) Sponge (FTPEN-\d+) (ScrubWRIGHT®) Pen (HT\d+[A-Z0-9-]*) Diamond (ScrubBELT®) (\d+ Grit)$/u)))return m[1]+' '+m[2]+' 無塵清潔海綿；'+m[3]+' '+m[4]+' 研磨筆身；'+m[5]+' 鑽石研磨帶（'+m[6]+'）'+m[7];
 if((m=t.match(/^For cleaning vacuum sealing surfaces, use the (HT\d+[A-Z0-9-]*) Diamond (ScrubPAD®), which is designed for delicate sealing areas\.$/u)))return '清潔真空密封表面時，使用 '+m[1]+' 鑽石研磨墊（'+m[2]+'），它專為精密密封區域設計。';
 if(t==='There is no need to clean the ScrubBELT during use.')return '使用過程中不需要清潔 ScrubBELT 研磨帶。';
 if(t==='DI H2O is the desired solvent for this wet clean.')return '此次濕式清潔建議使用去離子水（DI H2O）作為溶劑。';
 if((m=t.match(/^• A container that can hold a minimum of (\d+ liter) of DI water$/u)))return '• 容量至少可容納 '+m[1]+' 去離子水的容器。';
 if((m=t.match(/^• \((\d+)\) (HT\d+[A-Z0-9-]*) OR (HT\d+[A-Z0-9-]*) (\d+ Grit) Diamond (ScrubPAD), \(slit - optional\)$/u)))return '• （'+m[1]+'）'+m[2]+' 或 '+m[3]+' '+m[4]+' 鑽石研磨墊（'+m[5]+'，開槽為選配）。';
 if((m=t.match(/^Use IPA dampened \(but not saturated\) (HT\d+[A-Z0-9-]*) swabs to clean o-ring grooves\.$/u)))return '使用以 IPA 沾濕（但未浸透）的 '+m[1]+' 無塵棉棒清潔 O-ring 溝槽。';
 if((m=t.match(/^Continue use of (HT\d+[A-Z0-9-]*) swabs until contamination is no longer visible on swab\.$/u)))return '繼續使用 '+m[1]+' 無塵棉棒，直到棉棒上不再可見污染物。';
 if((m=t.match(/^Step (\d+): Vacuum the perimeter of the heater chuck$/u)))return '步驟 '+m[1]+'：對加熱器承載盤周邊進行吸塵。';
 if((m=t.match(/^Now perform steps (\d+) thru (\d+) on the other Chamber Heater\.$/u)))return '接著對另一個腔室加熱器執行步驟 '+m[1]+' 至 '+m[2]+'。';
 if((m=t.match(/^Interval: PM Degas Chamber every (\d+ days) \(~(\d+) wafers\)$/u)))return '週期：Degas 腔室每 '+m[1]+' 保養一次（約 '+m[2]+' 片晶圓）。';
 if((m=t.match(/^Use (?:proper procedures|same procedures described above) to lightly dampen (25pk|HT\d+[A-Z0-9-]*) (MiraWIPE) with DI Water$/u)))return (t.includes('same procedures')?'使用上述相同程序':'使用正確程序')+'，以去離子水稍微沾濕 '+m[1]+' '+m[2]+' 高纖無塵布。';
 const splits=[
 ['2. Place the UltraSOLV® Sponge, 360 and 800 Grit Diamond ScrubPADs into the pail to','saturate.','2. 將 UltraSOLV® 無塵清潔海綿及 360 與 800 Grit 鑽石研磨墊（ScrubPADs）放進桶中，','使其完全浸透。'],
 ['4. Blow air through Gas Box holes while partially covering with MiraSAT™ wipes to trap','ejected contaminants.','4. 吹氣通過氣體盒的孔洞，同時以 MiraSAT™ 擦拭布部分覆蓋，以捕捉','吹出的污染物。'],
 ['• Dispose of used wipes, belts, and pads according to cleanroom hazardous waste','protocols.','• 使用過的擦拭布、研磨帶與研磨墊須依無塵室有害廢棄物','處理規範丟棄。'],
 ['b. Open products, and place the HT4754 UltraSOLV Sponge, HT4536D-10-1, and the','HT4580D-10-1 inside the pail with the DI Water.','b. 打開產品包裝，將 HT4754 UltraSOLV 無塵清潔海綿、HT4536D-10-1 及','HT4580D-10-1 放進裝有去離子水的桶中。'],
 ['c. Once they are fully saturated and prior to use, wring out the DI Water from the','products into the pail. This will reduce or eliminate any dripping or added water to the area being cleaned.','c. 產品完全浸透後、使用前，將產品中的去離子水','擰擠回桶中。這可減少或避免滴水或增加清潔區域的水分。'],
 ['4.2 Chamber Cleaning: Use the 360 Grit Diamond ScrubPAD® (HT4536D-10-1) along with','the UltraSOLV® Sponge (HT4754) to clean the body of the chamber.','4.2 腔室清潔：使用 360 Grit 鑽石研磨墊（ScrubPAD®，HT4536D-10-1），搭配','UltraSOLV® 無塵清潔海綿（HT4754）清潔腔室本體。'],
 ['2. Initial Setup: Position two large MiraWIPES® around the ESC to capture any','particles that may fall into the chamber during ESC cleaning. Avoid using polyester wipers in wafer environments.','2. 初始準備：在 ESC 周圍放置兩張大型 MiraWIPES® 高纖無塵布，以捕捉','清潔 ESC 時可能掉落至腔室的微粒。晶圓環境應避免使用聚酯纖維擦拭布。'],
 ['2. Moistening & Folding Wipes: Lightly dampen 4 MiraSAT® Wipes with IPA for','enhanced cleaning efficiency. Fold the MiraSAT® in half to form a triangle, then fold in half again.','2. 擦拭布沾濕與摺疊：以 IPA 稍微沾濕 4 張 MiraSAT® 擦拭布，以','提升清潔效率。將 MiraSAT® 對摺成三角形，再對摺一次。'],
 ['3. Placement: Position the four double-folded MiraSAT® around the edge of the ESC,','fully covering its top edge. Add more IPA to the groove area.','3. 放置：在 ESC 邊緣周圍放置四張對摺兩次的 MiraSAT® 擦拭布，','完全覆蓋其上緣。向溝槽區域添加更多 IPA。'],
 ['4. ESC Cover Placement: Once MiraSATS® are saturated with IPA, place the ESC','cover over the ESC ensuring full contact. It should fit semi-tightly.','4. ESC 蓋板放置：MiraSATS® 擦拭布完全浸透 IPA 後，將 ESC','蓋板放在 ESC 上方，確認完全接觸。蓋合應略緊。'],
 ['5. Deposition Removal: After 45 mins to 1 hour, remove the ESC cover and use the 4','MiraSATS® to clean any loosened deposition from the ESC.','5. 去除沉積物：45 mins 至 1 hour 後移除 ESC 蓋板，使用這 4 張','MiraSATS® 擦拭布清除 ESC 上鬆脫的沉積物。'],
 ['7. ScrubBELT® Assembly: Locate the RED identifier inside the ScrubBELT® and insert','the tip of the ScrubWRIGHT™. Stretch the ScrubBELT® until it fits over the ScrubWRIGHT™ for a perfect fit.','7. ScrubBELT® 研磨帶組裝：找到 ScrubBELT® 內側的紅色識別標記，並插入','ScrubWRIGHT™ 尖端。拉伸 ScrubBELT®，直至緊密套合於 ScrubWRIGHT™。'],
 ['8. Corner and Tight Areas Cleaning: Utilize the ScrubWRIGHT™ with the 800 Grit','Diamond ScrubBELT® to clean corners, tight areas, and the edge around the ESC.','8. 轉角與狹窄區域清潔：使用 ScrubWRIGHT™ 搭配 800 Grit','鑽石研磨帶（Diamond ScrubBELT®）清潔 ESC 周圍的轉角、狹窄區域及邊緣。'],
 ['1. Load Lock Area Cleaning: Wipe down the load lock area with a MiraSAT® using HPM','wiping techniques, top-to-bottom, back-to-front.','1. 裝載鎖區域清潔：使用 MiraSAT® 擦拭布，採用 HPM','擦拭技術，由上往下、由後往前。'],
 ['2. Final Wipedown: Use the Black PolyCHECK® Wiper as a “GO/NO-GO” test around','the load lock chamber, then use a MiraSAT® as a final wipe.','2. 最終擦拭：使用 Black PolyCHECK® 擦拭布，在','裝載鎖腔室周圍進行合格／不合格（GO/NO-GO）檢查，接著使用 MiraSAT® 擦拭布完成最終擦拭。'],
 ];
 for(const [a,b,x,y] of splits){if(t===a&&ctx.next===b)return x;if(t===b&&ctx.prev===a)return y;}
 return null;
}
