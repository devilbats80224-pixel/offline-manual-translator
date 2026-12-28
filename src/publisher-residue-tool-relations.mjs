// Publisher cleaning-tool roles: unload abrasive debris, not wafer unloading.
// Preserve explicit direction, wear, replacement material, source identifiers,
// liquid and figures. Closed full clauses prevent unrelated word senses.
const fig=x=>x?'（見圖 '+x+'）':'';
const residueToolReflowSource=/^Moisten the (360 Grit Diamond ScrubPAD) in container of DI water and re-scrub all areas of the decel column using the same technique described above \(UNLOAD (ScrubPAD) AS NECESSARY\), concentrating on the areas of heavier deposition buildup and hard to reach areas throughout the decel column[.] \(See Fig (11)\)$/u;
export const isPublisherResidueToolReflowSource=source=>typeof source==='string'&&residueToolReflowSource.test(source);
export function readPublisherResidueToolRelation(t,ctx){if(!ctx)return null;let m;
 if((m=t.match(/^Unload the (360 Grit Diamond ScrubPAD) as needed by wiping onto the (HT4754 UltraSOLV® Sponge) in ONE direction \(See Fig (1, 2 & 3)\)$/u)))return '視需要將 '+m[1]+' 鑽石研磨墊朝單一方向擦過 '+m[2]+' 無塵清潔海綿，以去除研磨墊附著的沉積物'+fig(m[3])+'。';
 if(/^EXAMPLE ABOVE SHOWS ScrubPAD LOADED WITH A DARKER DEPOSITION\. ScrubPAD WILL NOT APPEAR AS LOADED WITH DEPOSITION, BUT THE UNLOADING PROCESS IS A CRITICAL STEP THAT MUST BE FOLLOWED$/u.test(t))return '上方範例顯示 ScrubPAD 研磨墊附著較深色的沉積物。ScrubPAD 研磨墊未必看起來附著這麼多沉積物，但清除研磨墊上沉積物仍是務必執行的重要步驟。';
 if((m=t.match(/^When (280 Grit Diamond ScrubPAD) appears to have worn down by not effectively removing deposition, replace (ScrubPAD) with the second (280 Grit Diamond ScrubPAD), and continue scrubbing using the same technique as described above$/u)))return '當 '+m[1]+' 鑽石研磨墊看起來已磨耗，無法有效去除沉積物時，請將 '+m[2]+' 研磨墊更換成第二片 '+m[3]+' 鑽石研磨墊，再使用上述相同技術繼續刷洗。';
 if((m=t.match(/^WHEN (ScrubBELT®) APPEARS WORN NEAR EDGE OF (FTPEN-1), ROTATE THE (ScrubBELT®) APPROXIMATELY (¼ INCH) TO EXPOSE A NEW AREA WITHIN (ScrubBELT®)$/u)))return '當 '+m[1]+' 研磨帶靠近 '+m[2]+' 邊緣處出現磨耗時，將 '+m[3]+' 研磨帶轉動約 '+m[4]+'，使 '+m[5]+' 研磨帶露出新的未使用區域。';
 if((m=t.match(/^Note: When the (ScrubBELT®) \((HT4580DW-1)\) appears worn near edge of the (ScrubWRIGHT® Pen), rotate the (ScrubBELT®) approximately (¼ inch) to expose an unused area[.]$/u)))return '注意：當 '+m[1]+' 研磨帶（'+m[2]+'）靠近 '+m[3]+' 清潔研磨筆邊緣處出現磨耗時，將 '+m[4]+' 研磨帶轉動約 '+m[5]+'，露出尚未使用的區域。';
 if((m=t.match(/^Only light pressure is required for effective cleaning\. When the (ScrubBELT®) appears worn near edge of (ScrubWRIGHT™), rotate the (ScrubBELT®) approximately (¼ inch) to expose an unused area[.]$/u)))return '有效清潔只需施加輕微壓力。當 '+m[1]+' 研磨帶靠近 '+m[2]+' 邊緣處出現磨耗時，將 '+m[3]+' 研磨帶轉動約 '+m[4]+'，露出尚未使用的區域。';
 if((m=t.match(/^Take lightly dampened (UltraSOLV® Foam Wipe) and pull across the HDP dome in one direction$/u)))return '取稍微沾濕的 '+m[1]+' 無塵泡棉擦拭片，朝單一方向擦過 HDP 圓頂。';
 if((m=t.match(/^Fold an (UltraSOLV® Foam Wiper) into quarters, apply IPA to one side and pull the Foam Wiper across one entire section of ceramic decel column[.] \(See Fig (15)\)$/u)))return '將 '+m[1]+' 無塵泡棉擦拭片折成四等分，在其中一面沾上 IPA，再用泡棉擦拭片擦過陶瓷減速柱的整個區段'+fig(m[2])+'。';
 if((m=t.match(/^Unload the (ScrubWRIGHT™ Pen) on the (UltraSOLV® Sponge) in the same manner as the (Diamond ScrubPAD)[.] \(See Fig\. (13)\)$/u)))return '依照 '+m[3]+' 鑽石研磨墊相同的方式，在 '+m[2]+' 無塵清潔海綿上清除 '+m[1]+' 清潔研磨筆附著的沉積物'+fig(m[4])+'。';
 if((m=t.match(/^As the (HT4754 UltraSOLV® Sponge) accumulates debris from wiping surfaces and unloading Diamond Pads or Disks, periodically wring the sponge out in the DI water pail[.]$/u)))return '當 '+m[1]+' 無塵清潔海綿因擦拭表面及清除鑽石研磨墊或研磨盤上的碎屑而累積碎屑時，定期在去離子水桶內擰擠海綿，將累積的碎屑擠出。';
 if((m=t.match(/^Simultaneously, use the (UltraSOLV® Sponge) to wipe both the gas box surface and to unload debris from the (Diamond ScrubDISK®) during cleaning\. This ensures consistent abrasive performance and prevents residue buildup[.]$/u)))return '清潔時，同時使用 '+m[1]+' 無塵清潔海綿擦拭氣體箱表面，並清除 '+m[2]+' 鑽石研磨盤附著的碎屑。此舉可保持研磨性能一致，並防止殘留物累積。';
 if((m=t.match(/^In order to remove deposition from remaining hard to reach areas \(such as view port & slit valve\), use the (HT179080D 800 Grit Diamond ScrubTIP®) to effectively reach these areas \(See Fig (10)\) Unload (ScrubTIP®) as necessary using same method as described above$/u)))return '為去除其餘難以觸及區域（如視窗及狹縫閥）的沉積物，使用 '+m[1]+' 鑽石研磨頭有效觸及這些區域'+fig(m[2])+'。視需要依照上述相同方法清除 '+m[3]+' 研磨頭附著的沉積物。';
 if((m=t.match(/^Unload (UltraSOLV®) as much as possible by placing it in container of DI water and RINSE-OUT thoroughly\. Repeat step (7) and (8) as necessary[.] \(See Fig (7 & 8)\)$/u))&&ctx.prev==='Step 8:'&&ctx.prev2==='AMAT WXP BUFFER ANNUAL PM PROCEDURE (CONT’D):'&&ctx.next==='SLOTTED AREAS ON BUFFER LID:')return '將 '+m[1]+' 無塵清潔海綿放入去離子水容器內徹底沖洗，盡可能清除海綿附著的沉積物。視需要重複步驟 '+m[2]+' 和 '+m[3]+fig(m[4])+'。';
 if((m=t.match(/^When (HT4580D 800 Grit Diamond ScrubPAD) appears worn, replace with second (HT4580D ScrubPAD) and continue chamber scrub$/u)))return '當 '+m[1]+' 鑽石研磨墊出現磨耗時，更換為第二片 '+m[2]+' 研磨墊，繼續刷洗腔室。';
 if((m=t.match(/^Replace (HT4536D 360 Grit Diamond ScrubPAD) with a new one when ScrubPAD appears worn \(expect to use three on chamber, one for e-chuck and door assembly\)$/u)))return '當 ScrubPAD 研磨墊出現磨耗時，更換新的 '+m[1]+' 鑽石研磨墊（預計腔室需使用三片，靜電吸盤（e-chuck）及門總成共使用一片）。';
 if(/^BECAUSE POLYMER IN LAM POLY ETCH CHAMBER IS NOT VERY THICK, DO NOT EXPECT SCRUBPAD AND SPONGE TO APPEAR LOADED WITH DEPOSITION, BUT IT IS STILL IMPORTANT TO UNLOAD SCRUBPAD AND SPONGE ACCORDINGLY$/u.test(t))return '由於 LAM 多晶矽蝕刻腔室中的聚合物並不很厚，SCRUBPAD 研磨墊及海綿看起來未必會附著大量沉積物，但仍務必依程序清除 SCRUBPAD 研磨墊及海綿上附著的沉積物。';
 if((m=t.match(/^To help unload (ScrubPAD) and (UltraSOLV® Sponge) of deposition, continually return them back into container of DI water as necessary \(See Fig (1 & 2)\)$/u)))return '為利清除 '+m[1]+' 研磨墊及 '+m[2]+' 無塵清潔海綿附著的沉積物，視需要反覆將兩者放回去離子水容器內'+fig(m[3])+'。';
 if((m=t.match(/^It will also be effective to unload the (ScrubPAD) of deposition by pulling across the (UltraSOLV® Sponge) in one direction \(See Fig (3, 4 & 5)\)$/u)))return '將 '+m[1]+' 研磨墊朝單一方向擦過 '+m[2]+' 無塵清潔海綿，也能有效清除研磨墊附著的沉積物'+fig(m[3])+'。';
 if((m=t.match(/^When (Diamond ScrubPAD) and (ScrubTIP®) become worn, replace with second set of (ScrubPAD) and (ScrubTIP®) within PM Kit$/u)))return '當 '+m[1]+' 鑽石研磨墊及 '+m[2]+' 研磨頭磨耗時，使用保養套件內第二組 '+m[3]+' 研磨墊及 '+m[4]+' 研磨頭更換。';
 if((m=t.match(residueToolReflowSource)))return '在去離子水容器內沾濕 '+m[1]+' 鑽石研磨墊，使用上述相同技術重新刷洗減速柱所有區域（視需要清除 '+m[2]+' 研磨墊附著的沉積物），著重於減速柱上沉積物累積較多及難以觸及的區域'+fig(m[3])+'。';
 if((m=t.match(/^Cover the ESC to prevent scratching\. Lightly scrub the upper ceramic areas with the (HT4540A-10 UltraSOLV® ScrubPAD) to remove residue\. Occasionally wipe scrubbed areas with (HT4754 UltraSOLV® Sponge) to remove loosened residue\. The same sponge can also be used to “unload” the (ScrubPAD) for maximum effectiveness[.] \(See steps (3 & 4)\)$/u)))return '覆蓋 ESC 以防刮傷。使用 '+m[1]+' 研磨墊輕刷上方陶瓷區域，去除殘留物。不時使用 '+m[2]+' 無塵清潔海綿擦拭已刷洗的區域，清除鬆動的殘留物。同一海綿也可用來清除 '+m[3]+' 研磨墊附著的沉積物，以獲得最佳清潔效果（見步驟 '+m[4]+'）。';
 // Same complete printed component procedure in two manuals; one source
 // page splits its final word. The split requires exact adjacent row evidence.
 const pedestal='Move the pedestal to process position to access areas below and around the ESC. Using a fresh UltraSOLV® ScrubPAD, lightly scrub the vertical walls of the pedestal to remove excess residue. As build-up is loosened, follow with Sponge wipe for maximum effectiveness. Remember to unload the UltraSOLV® ScrubPAD frequently to increase cleaning efficiency';
 const pt='將基座移至製程位置，以便觸及 ESC 下方及周圍區域。使用新的 UltraSOLV® ScrubPAD 研磨墊輕刷基座垂直壁面，清除多餘殘留物。累積物鬆動後，用海綿擦拭以獲得最佳清潔效果。務必經常清除 UltraSOLV® ScrubPAD 研磨墊附著的沉積物，以提高清潔效率。';
 if(t===pedestal+' (See steps 3 & 4) Repeat above for remaining pedestal areas.')return pt+'（見步驟 3 & 4）對基座其餘區域重複上述操作。';
 if(t===pedestal+'. Repeat above for remaining pedestal'&&ctx.prev==='Step 4:'&&ctx.next==='areas'&&ctx.next2==='NOTE:')return pt+'對基座其餘';
 if(t==='areas'&&ctx.prev===pedestal+'. Repeat above for remaining pedestal'&&ctx.prev2==='Step 4:'&&ctx.next==='NOTE:')return '區域重複上述操作。';
 // Explicit 800 grit context is on the immediately preceding source row.
 if(t==='ScrubPAD®, lightly dampened with IPA or DI Water, to scrub around the ESC. Use the UltraSOLV® Sponge to unload deposition from the ScrubPAD®.'&&ctx.prev==='6. Detailed Cleaning: For areas needing further cleaning, use the 800 Grit Diamond'&&/^7\. ScrubBELT® Assembly:/u.test(ctx.next??''))return 'ScrubPAD® 研磨墊（使用 IPA 或去離子水稍微沾濕），刷洗 ESC 周圍。使用 UltraSOLV® 無塵清潔海綿清除 ScrubPAD® 研磨墊附著的沉積物。';
 if(t==='6. Detailed Cleaning: For areas needing further cleaning, use the 800 Grit Diamond'&&ctx.next==='ScrubPAD®, lightly dampened with IPA or DI Water, to scrub around the ESC. Use the UltraSOLV® Sponge to unload deposition from the ScrubPAD®.'&&/^7\. ScrubBELT® Assembly:/u.test(ctx.next2??''))return '6. 細部清潔：需要進一步清潔的區域，使用 800 Grit 鑽石';
 return null;
}

// Bind an already committed independently approved target to the current
// closed relation. A known equally correct wording is not a reason to
// retranslate the paragraph or substitute a different string at paint.
export function resolvePublisherResidueToolCommittedTarget(source,ctx,committed){
 const canonical=readPublisherResidueToolRelation(source,ctx);
 if(typeof canonical!=='string'||typeof committed!=='string'||!committed)return null;
 if(committed===canonical)return Object.freeze({canonical,target:committed,variant:false});
 // Exact full publisher clause only: 清潔研磨墊 and 研磨墊 denote the
 // same explicitly named ScrubPAD here. Never normalize across arbitrary
 // text, erase operations, or accept an unreviewed candidate from QA alone.
 if(!isPublisherResidueToolReflowSource(source))return null;
 const phrase='視需要清除 ScrubPAD 研磨墊附著的沉積物',i=canonical.indexOf(phrase);
 if(i<0||canonical.indexOf(phrase,i+phrase.length)>=0)return null;
 const reviewed=canonical.slice(0,i)+phrase.replace('ScrubPAD 研磨墊','ScrubPAD 清潔研磨墊')+canonical.slice(i+phrase.length);
 return committed===reviewed?Object.freeze({canonical,target:committed,variant:true}):null;
}
