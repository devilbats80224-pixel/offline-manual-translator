// Printed Cleantrack coater/developer/oven roles. Keep chemical choice,
// direction, wafer-contact points and brand/part identity exact.
const W=x=>x+' 高纖無塵布',S=x=>x+' 無塵清潔海綿';
export function readPublisherCoaterCleaning(t,ctx){
 if(!ctx)return null;let m;
 if(t==='Standard Fab Wiper saturated with IPA, Methanol, Acetone or DI Water depending on area of equipment cleaned. Attach Standard Wipe to Extended “Grabber” tool in order to reach deep into Bake Oven area')return '一般廠內無塵擦拭布依清潔設備的部位，浸透 IPA、甲醇、丙酮或去離子水。將一般擦拭布固定於延長夾取工具（Grabber），以便深入烘烤爐內部。';
 if((m=t.match(/^(HT\d+[A-Z0-9-]* MiraWIPE) Lightly Dampened w\/DI water can eliminate the use of IPA for TEL Cleantrack PM, greatly reducing VOC Levels across the fab\. Superior MiraWIPE characteristics effectively remove Coater\/Developer Fluid and Baked on Photo Resist\.$/u)))return '以少量去離子水沾濕的 '+W(m[1])+' 可讓 TEL Cleantrack PM 不需使用 IPA，大幅降低廠內 VOC 濃度。MiraWIPE 高纖無塵布的優良特性能有效清除塗佈／顯影液及烘烤後附著的光阻。';
 if(t==='COATER – DEVELOPER – BAKE OVEN - WAFER HANDLER:')return '塗佈機、顯影機、烘烤爐及晶圓搬運裝置：';
 if((m=t.match(/^Carefully remove Coater Nozzles and place over folded (HT\d+[A-Z0-9-]* MiraWIPE) and carefully rinse Nozzle Head with acetone\. Repeat for each nozzle in Coater assembly$/u)))return '小心拆下塗佈機噴嘴，放在摺疊好的 '+W(m[1])+' 上，再以丙酮小心沖洗噴嘴頭。對塗佈機組件內的每個噴嘴重複此操作。';
 if((m=t.match(/^Take single (HT\d+[A-Z0-9-]* MiraWIPE), quarter fold and following proper safety and PPE protocols \(acid gloves\) lightly dampen MiraWIPE with Acetone$/u)))return '取一片 '+W(m[1])+'，摺成四分之一大小，遵循適當安全及 PPE 個人防護規範（耐酸手套），以少量丙酮沾濕 MiraWIPE 高纖無塵布。';
 if(t==='Carefully move Coater Dispense Arm and gently clean top of wafer chuck')return '小心移動塗佈機供液臂，輕柔清潔晶圓吸盤頂面。';
 if((m=t.match(/^Perform all other maintenance task required to complete PM in Coater and carefully close Coater Module\. Repeat steps (\d+ – \d+) on remaining Coater Modules$/u)))return '完成塗佈機 PM 所需的其他所有維護作業，並小心關閉塗佈模組。對其餘塗佈模組重複步驟 '+m[1]+'。';
 if(t==='On clean work surface, take MiraWIPE lightly dampened w/DI water and clean off all developer residue from bowl')return '在乾淨的工作面上，取用少量去離子水沾濕的 MiraWIPE 高纖無塵布，清除顯影槽內所有顯影液殘留物。';
 if((m=t.match(/^For areas in Developer with heavy residue, use (GS\d+ Green Sahara) Foam Sponge dampened with DI water to gently scrub off heavy residue buildup, then follow with (HT\d+[A-Z0-9-]* MiraWIPE) lightly dampened with DI water$/u)))return '顯影機內殘留物較多的區域，使用去離子水沾濕的 '+S(m[1])+' 輕刷去除大量堆積的殘留物，再用少量去離子水沾濕的 '+W(m[2])+' 擦拭。';
 if(t==='Demonstration using standard polyester wipes with DI water compared to using MiraWIPE with DI water')return '示範以去離子水搭配一般聚酯纖維擦拭布，與搭配 MiraWIPE 高纖無塵布的效果比較。';
 if(t==='Carefully place protective barrier over PRA Robot, wafer transfer system in BakeOven Stack in preparation for BakeOven PM')return '準備 BakeOven PM 時，小心在烘烤爐堆疊中的 PRA 機械手臂（晶圓搬運系統）上放置防護屏障。';
 if((m=t.match(/^Place MiraWIPE Lightly Dampened with DI Water over (FT\d+[A-Z] MiniMOP) Head, then gently rotate MiniMOP Head down to clamp bottom portion of MiraWIPE to MiniMOP$/u)))return '將少量去離子水沾濕的 '+W('MiraWIPE')+' 覆蓋 '+m[1]+' 清潔拖把頭，接著輕輕向下轉動 MiniMOP 拖把頭，將 MiraWIPE 高纖無塵布的底部夾在 MiniMOP 上。';
 if(t==='Carefully begin general wipe inside TEL Cleantrack BakeOven reaching as much of Hot-Plate and Cool-Arm as possible. Replace MiraWIPE lightly dampened with DI Water as necessary')return '小心開始一般擦拭 TEL Cleantrack 烘烤爐內部，盡可能擦拭加熱板與冷卻臂。視需要更換少量去離子水沾濕的 MiraWIPE 高纖無塵布。';
 if(t==='Remove MiraWIPE covering MiniMOP Head and proceed to Inspect & Wipe areas visible particles can be seen')return '取下覆蓋 MiniMOP 拖把頭的 MiraWIPE 高纖無塵布，接著檢查並擦拭可見微粒的區域。';
 if((m=t.match(/^Place Head of (HT\d+ UltraSOLV \d+”) Swab on top of MiraWIPE and lightly dampen with DI Water, then squeeze swab head with MiraWIPE\. Use dampened (HT\d+ UltraSOLV) Swab to Directly Remove any Visible Particles from BakeOven areas$/u)))return '將 '+m[1]+' 無塵清潔棉棒頭放在 MiraWIPE 高纖無塵布上，以少量去離子水沾濕，再用 MiraWIPE 高纖無塵布擠壓棉棒頭。使用沾濕的 '+m[2]+' 無塵清潔棉棒直接去除烘烤爐區域所有可見微粒。';
 if(t==='Perform final Inspection & Clean of BakeOven using MiraWIPE and UltraSOLV Swab as necessary')return '對烘烤爐進行最終檢查與清潔，視需要使用 MiraWIPE 高纖無塵布及 UltraSOLV 無塵清潔棉棒。';
 if((m=t.match(/^Use same procedures described above to lightly dampen (\d+pk) of MiraWIPE with DI Water$/u)))return '使用上述相同程序，以少量去離子水沾濕 '+m[1]+' 包裝的 MiraWIPE 高纖無塵布。';
 if(t==='Starting with Top-to-Down, Back-to-Front manner, carefully wipe all areas of BakeOven Stack using MiraWIPE lightly dampened with DI Water. Refold and Replace MiraWIPE as necessary')return '依由上到下、由後往前的順序，使用少量去離子水沾濕的 MiraWIPE 高纖無塵布小心擦拭烘烤爐堆疊所有區域。視需要重新摺疊及更換 MiraWIPE 高纖無塵布。';
 if((m=t.match(/^Following same procedure as above; Lightly Dampen (HT\d+ UltraSOLV \d+”) Swab with DI Water and proceed to carefully clean critical wafer contact points on PRA end-effectors$/u)))return '依照上述相同程序，以少量去離子水沾濕 '+m[1]+' 無塵清潔棉棒，接著小心清潔 PRA 末端執行器上的關鍵晶圓接觸點。';
 if((m=t.match(/^Following proper procedures and techniques, only (\d+ to \d+) MiraWIPE are required to clean exterior of (TEL Lithius Cleantrack) using DI Water only$/u)))return '遵循適當的程序與技術，只需 '+m[1].replace(' to ',' 至 ')+' 片 MiraWIPE 高纖無塵布，僅以去離子水即可清潔 '+m[2]+' 的外部。';
 return null;
}
