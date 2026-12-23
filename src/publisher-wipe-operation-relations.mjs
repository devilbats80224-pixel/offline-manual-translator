// Complete cleaning preparation and final wipe operations. Preserve source
// liquid concentration, device/SKU, stopping conditions and warning force.
const figure=s=>s?'（見圖 '+s+'）':'';
const prep='準備進行最終擦拭程序';
const important='務必確實執行這項重要步驟，以達到最佳機台復機效率與效能。';
const wipePrefix=/^This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance\. (.+)$/iu;
const up=s=>typeof s==='string'?s.toUpperCase():'';
function importantRole(b,ctx){
 let m;
 if((m=b.match(/^CONTINUE TO WIPE ALL OF THE AFFECTED PM AREAS WITHIN THE (AMAT ENDURA®) LID REPEATEDLY, UNTIL ALL (MIRAWIPES®) HAVE BEEN USED AND NO DEPOSITION IS$/u))&&up(ctx.next)==='SEEN ON THE WIPES'&&/^Fig 9:/u.test(ctx.next2??''))return important+'反覆擦拭 '+m[1]+' 上蓋所有受 PM 影響區域，直到使用完所有 '+m[2]+' 高纖無塵布，且不再';
 if((m=b.match(/^CONTINUE TO WIPE ALL OF THE EFFECTED PM AREAS WITHIN THE (TXZ®) CHAMBER REPEATEDLY UNTIL ALL (MIRAWIPES®) AND (ULTRASOLV® SWABS) NO LONGER REMOVE ANY MORE DEPOSITION$/u)))return important+'反覆擦拭 '+m[1]+' Chamber 內所有受 PM 影響區域，直到所有 '+m[2]+' 高纖無塵布及 '+m[3]+' 無塵泡棉清潔棉棒都不再去除沉積物。';
 if((m=b.match(/^Continue to wipe-down all of the affected PM areas on Buffer lid until all (MiraWIPES®) no longer remove any more$/u))&&up(ctx.next)==='DEPOSITION'&&/^Step 14:/u.test(ctx.next2??''))return important+'持續擦拭 Buffer 上蓋所有受 PM 影響區域，直到所有 '+m[1]+' 高纖無塵布都不再去除任何';
 if((m=b.match(/^CONTINUE TO WIPE-DOWN ALL OF THE EFFECTED PM AREAS WITHIN THE ETCH CHAMBER REPEATEDLY UNTIL ALL (MIRAWIPES®) NO LONGER REMOVE ANY MORE$/u))&&up(ctx.next)==='DEPOSITION'&&/^Fig 3:/u.test(ctx.next2??''))return important+'反覆擦拭蝕刻 Chamber 內所有受 PM 影響區域，直到所有 '+m[1]+' 高纖無塵布都不再去除任何';
 if((m=b.match(/^Continue to wipe-down all of the affected PM areas within the VAT valve, repeating until (MiraWIPES®) no longer remove deposition$/u)))return important+'反覆擦拭 VAT 閥內所有受 PM 影響區域，直到 '+m[1]+' 高纖無塵布不再去除沉積物。';
 if((m=b.match(/^Continue to wipe-down all of the effected PM areas within the ETCH Chamber repeatedly until all (MiraWIPES®) no longer remove any more deposition\. Ensure to wipe down all spare parts, including quartz pieces, ceramic rings and chamber shields that are placed back into the (LAM 9600) Metal ETCH Chamber using additional IPA dampened (HT5790S MiraWIPES®)$/u)))return important+'反覆擦拭蝕刻 Chamber 內所有受 PM 影響區域，直到所有 '+m[1]+' 高纖無塵布都不再去除沉積物。務必另外使用 IPA 沾濕的 '+m[3]+' 高纖無塵布，擦拭所有放回 '+m[2]+' 金屬蝕刻 Chamber 的備用零件，包括石英部件、陶瓷環和 Chamber 遮罩。';
 return null;
}
export function readPublisherWipeOperationRelation(t,ctx){
 if(!ctx)return null;let m;
 if((m=t.match(wipePrefix))){const r=importantRole(m[1],ctx);if(r)return r;
  // Actual source ends at all of the, followed by two figure captions. Do
  // not invent the missing object or completion; translate visible words only.
  if(m[1]==='Continue to wipe-down all of the'&&ctx.prev==='IMPORTANT:'&&/^Fig 11a: Current fab wiper after completely wiping chamber$/u.test(ctx.next??'')&&/^Fig 11b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper$/u.test(ctx.next2??''))return important+'繼續擦拭所有';
 }
 const prior=ctx.prev?.match(wipePrefix);
 if(prior){const previousContext={next:t,next2:ctx.next};const r=importantRole(prior[1],previousContext);if(r&&up(t)==='DEPOSITION')return '沉積物。';if(r&&up(t)==='SEEN ON THE WIPES')return '看到擦拭布上有沉積物。';}
 // Keep concentration 100% and exact printed product names in every route.
 const ipa='使用 100% IPA 沾濕 ';
 if((m=t.match(/^Using 100% IPA, dampen the (HT5790S MiraWIPES®) along with the (HT1790 UltraSOLV® Swabs) and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the (TxZ®) Chamber, chamber lid, o’ring grooves and all sealing surfaces[.]?$/u)))return ipa+m[1]+' 高纖無塵布與 '+m[2]+' 無塵泡棉清潔棉棒，徹底且有效地最終擦拭 '+m[3]+' Chamber、Chamber 上蓋、O-ring 溝槽及所有密封面。';
 if((m=t.match(/^Using 100% IPA, dampen the (HT5790S MiraWIPES®) and perform a THOROUGH AND EFFECTIVE FINAL WIPE(?: PROCEDURE|-DOWN) of the entire (LAM 2300) Metal ETCH Chamber, e-chuck, slit valve, pump ports, view ports,? and all associated parts being replaced under (?:the )?hi-vac within the chamber$/u)))return ipa+m[1]+' 高纖無塵布，徹底且有效地最終擦拭整個 '+m[2]+' 金屬蝕刻 Chamber、靜電吸盤（e-chuck）、狹縫閥、抽氣口、視窗及 Chamber 內高真空區域所有要裝回的相關零件。';
 if((m=t.match(/^Using 100% IPA, dampen the (HT5790S MiraWIPES®)(?: and)? perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the ETCH [Cc]hamber, chamber door, slit valve, (?:(turbo transition manifold|turbo tunnel), )?o-ring grooves and all sealing surfaces$/u)))return ipa+m[1]+' 高纖無塵布，徹底且有效地最終擦拭蝕刻 Chamber、Chamber 門、狹縫閥、'+(m[2]?(m[2]==='turbo tunnel'?'渦輪泵通道':'渦輪泵轉接歧管')+'、':'')+'O-ring 溝槽及所有密封面。';
 if((m=t.match(/^Ensure to keep the (ScrubPAD) moist during scrub portion of PM by (?:replacing it|returning) (?:in|to) the container of DI water as necessary$/u)))return '保養刷洗期間務必保持 '+m[1]+' 研磨墊濕潤，視需要放回去離子水容器內。';
 if((m=t.match(/^Ensure to keep the (1350 Diamond ScrubPAD) slightly moist and continue to effectively wipe all parts of the chamber with the (HT4754 UltraSOLV® Sponge) during the Final Polish$/u)))return '最終拋光期間務必保持 '+m[1]+' 鑽石研磨墊稍微濕潤，並繼續使用 '+m[2]+' 無塵清潔海綿有效擦拭 Chamber 所有部位。';
 if((m=t.match(/^After all areas within the chamber are effectively polished take a freshly rinsed out (HT4754 UltraSOLV® Sponge) and wipe-out chamber again preparing for FINAL WIPE PROCEDURE$/u)))return 'Chamber 內所有區域都有效拋光後，取剛沖洗乾淨的 '+m[1]+' 無塵清潔海綿再次擦拭 Chamber，'+prep+'。';
 if((m=t.match(/^After all areas within entire chamber have been effectively cleaned, take freshly rinsed out (UltraSOLV® Sponge) and thoroughly wipe out and prep the chamber for (Final Wipe Procedure|Final IPA Wipe-Down|FINAL IPA WIPE PROCEDURE)(?: \(See Fig (\d+)\))?$/u)))return '整個 Chamber 所有區域都有效清潔後，取剛沖洗乾淨的 '+m[1]+' 無塵清潔海綿，徹底擦拭 Chamber，準備進行最終'+(/IPA/u.test(m[2])?' IPA ':'')+'擦拭程序'+figure(m[3])+'。';
 if((m=t.match(/^After all areas within entire chamber have been effectively cleaned, take (UltraSOLV® 800 Grit Diamond ScrubPAD), and using the same technique, proceed to lightly scrub all areas scrubbed previously$/u)))return '整個 Chamber 所有區域都有效清潔後，取 '+m[1]+' 鑽石研磨墊，使用相同技術繼續輕刷先前所有刷洗過的區域。';
 if((m=t.match(/^Rinse out (UltraSOLV® Sponge) in container of DI water\. As loosened deposition begins to build up within HDP dome, take the LIGHTLY DAMPENED (HT4754 UltraSOLV® Sponge) and wipe the HDP dome free of residue \(See Fig (\d+)\)$/u)))return '在去離子水容器內沖洗 '+m[1]+' 無塵清潔海綿。鬆動的沉積物開始在 HDP 圓頂內累積時，取稍微沾濕的 '+m[2]+' 無塵清潔海綿擦拭 HDP 圓頂，清除殘留物'+figure(m[3])+'。';
 if((m=t.match(/^Rinse out (UltraSOLV® Sponge) in fresh DI water(?:\. Prepare| and prepare) Metal ETCH Chamber for FINAL WIPE PROCEDURE by(?: again,)? wiping all areas of chamber(?: completely)? with dampened (UltraSOLV® Sponge)$/u)))return '在新鮮去離子水內沖洗 '+m[1]+' 無塵清潔海綿，並用沾濕的 '+m[2]+' 無塵清潔海綿'+(/again/u.test(t)?'再次':'徹底')+'擦拭金屬蝕刻 Chamber 所有區域，'+prep+'。';
 if(/^NOTE: INITIAL CLEAN MAY REQUIRE THE USE OF ADDITIONAL PRODUCTS TO EFFECTIV(?:E)?LY CLEAN CHAMBER BACK TO BARE METAL[.]?$/u.test(t))return '注意：初次清潔可能需要使用額外產品，才能將 Chamber 有效清潔至露出裸露金屬表面。';
 if((m=t.match(/^Reduce ETCH Chamber heater settings to (\d+) to (\d+) degrees C$/u)))return '將蝕刻 Chamber 加熱器設定降至 '+m[1]+' 至 '+m[2]+' degrees C。';
 if(/^Reduce ETCH chamber heaters to recommended settings$/u.test(t))return '將蝕刻 Chamber 加熱器降至建議設定值。';
 // A real raised degree mark is a separate native row. Preserve those glyphs
 // and source temperature values rather than inventing a joined unit.
 if(/^Reduce ETCH chamber heater settings to 35$/u.test(t)&&ctx.prev==='Step 2:'&&ctx.next==='o'&&ctx.next2==='C to 40'&&ctx.next3==='o'&&ctx.near?.[ctx.near.indexOf(t)+4]==='C')return '將蝕刻 Chamber 加熱器設定降至 35';
 if(t==='C to 40'&&ctx.prev==='o'&&ctx.prev2==='Reduce ETCH chamber heater settings to 35'&&ctx.prev3==='Step 2:'&&ctx.next==='o'&&ctx.next2==='C'&&ctx.next3==='Step 3:')return 'C 至 40';
 return null;
}
