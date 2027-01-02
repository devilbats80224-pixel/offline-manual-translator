// Complete maintenance repetition roles. Preserve original step range,
// abrasive material/grade, explicit wetness/negation, and source targets.
const steps=s=>s.replace(/\s*(?:through|thru)\s*/iu,' 至 ');
const equipment=new Map([
 ['DPS® Chamber','DPS® Chamber'],['HDP dome','HDP 圓頂'],['decel column','減速柱'],
 ['Quantum® X process chamber','Quantum® X 製程 Chamber'],['Quantum–X™ process chamber','Quantum–X™ 製程 Chamber'],
 ['XGEN Poly Chamber','XGEN 多晶矽 Chamber'],['LAM ETCH Hot Plate','LAM 蝕刻加熱板'],['LAM POLY ETCH Chamber','LAM 多晶矽蝕刻 Chamber'],
 ['Metal ETCH Chamber','金屬蝕刻 Chamber'],['LAM 4520 Oxide ETCH Chamber','LAM 4520 氧化物蝕刻腔體'],['LAM 2300 Oxide ETCH parts','LAM 2300 氧化物蝕刻零件'],
]);
const tool=s=>{const m=s.match(/^(\d+ Grit) Diamond (ScrubPAD|ScrubDISK)([®™]?)(?: (&) (ScrubBELT[®™]?))?$/u);if(!m)return null;const [,grade,shape,mark,and,belt]=m;return grade+' 鑽石'+(shape==='ScrubPAD'?'研磨墊':'研磨盤')+'（Diamond '+shape+mark+'）'+(and?' 與研磨帶（'+belt+'）':'');};
export function readPublisherRepeatRelation(t,ctx){
 if(!ctx)return null;
 let m;
 if((m=t.match(/^Repeat steps (\d+\s*(?:[-–]|through|thru)\s*\d+), scrubbing the remaining areas of the (.+?), (?:ensuring to rinse(?: out)?|rinsing) (UltraSOLV® Sponge) and (?:unload|unloading) (.+?),? as necessary[.]?$/u))){const name=equipment.get(m[2]),pad=tool(m[4].replace(/,$/u,''));if(name&&pad)return '重複步驟 '+steps(m[1])+'，刷洗 '+name+' 其餘區域，視需要沖洗 '+m[3]+' 無塵清潔海綿，並清除 '+pad+' 上沾附的沉積物。';}
 if((m=t.match(/^Repeat steps (\d+\s*(?:[-–]|through|thru)\s*\d+), scrubbing the remaining areas of the (.+?) as much as possible\. Rinse out (?:the )?(UltraSOLV® Sponge) and unload (.+?)(?: onto the (UltraSOLV® Sponge))? as necessary[.]?$/u))){const name=equipment.get(m[2]),pad=tool(m[4]);if(name&&pad)return '重複步驟 '+steps(m[1])+'，盡可能刷洗 '+name+' 其餘區域。視需要沖洗 '+m[3]+' 無塵清潔海綿，並'+(m[5]?'將 '+pad+' 上沾附的沉積物卸除至 '+m[5]+' 無塵清潔海綿上。':'清除 '+pad+' 上沾附的沉積物。');}
 if((m=t.match(/^Continue to perform steps (\d+\s*(?:[-–]|through|thru)\s*\d+) until the outer ring of the Heater has been completely scrubbed ensuring to rinse (UltraSOLV® Sponge) and unload (\d+ Diamond Grit ScrubPAD) as necessary[.]?$/u)))return '繼續執行步驟 '+steps(m[1])+'，直到加熱器外環完全刷洗乾淨，並視需要沖洗 '+m[2]+' 無塵清潔海綿，以及清除 '+m[3]+' 研磨墊上沾附的沉積物。';
 if((m=t.match(/^Continue to repeat steps (\d+\s*(?:[-–]|through|thru)\s*\d+) using the remaining (UltraSOLV® Foam Wipers), remembering to pull the foam wiper across the dome in one direction effectively wiping all areas throughout HDP dome$/u)))return '繼續使用剩餘的 '+m[2]+' 無塵泡棉擦拭片重複步驟 '+steps(m[1])+'，記得以同一方向拉動泡棉擦拭片掠過圓頂，有效擦拭 HDP 圓頂的所有區域。';
 if((m=t.match(/^Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps (\d+\s*(?:[-–]|through|thru)\s*\d+) for the remainder of the (LAM 2300 Oxide ETCH parts) \(See Fig (\d+), (\d+) & (\d+)\)$/u))&&/^Step \d+:$/u.test(ctx.next??''))return '持續重複步驟 '+steps(m[1])+' 所述的刷洗、擦拭、沖洗程序，處理 '+equipment.get(m[2])+'其餘區域（見圖 '+m[3]+'、'+m[4]+'、'+m[5]+'）。';
 if((m=t.match(/^Continue to repeat this SCRUB – WIPE – RINSE procedure outlined in steps (\d+\s*(?:[-–]|through|thru)\s*\d+) for the remainder of the (Metal ETCH Chamber|LAM 4520 Oxide ETCH Chamber|LAM 2300 Oxide ETCH parts)(?:\. (?:The )?KEY POINT is (?:to )?not (?:to )?let the wet deposition dry onto the chamber wall| \(See Fig (\d+), (\d+))?$/u))){const name=equipment.get(m[2]);if(!name)return null;const neg=/KEY POINT/u.test(t),fig=m[3]?'（見圖 '+m[3]+'、'+m[4]+'）':'';if(m[3]&&!/^Step \d+:$/u.test(ctx.next??''))return null;return '持續重複步驟 '+steps(m[1])+' 所述的刷洗、擦拭、沖洗程序，處理 '+name+' 其餘區域'+fig+'。'+(neg?'重點是不得讓濕潤的沉積物乾在腔室內壁上。':'');}
 if(/^Continue to repeat process throughout entire chamber, slit valves and turbo transition manifold until all deposition is removed\. It is important to keep the ScrubPAD and chamber moist with DI water during clean$/u.test(t))return '繼續在整個 Chamber、狹縫閥及渦輪泵轉接歧管重複此程序，直到所有沉積物都清除。清潔期間務必用去離子水（DI water）保持 ScrubPAD 研磨墊與 Chamber 濕潤。';
 if((m=t.match(/^Continue to repeat process until (UltraSOLV® Sponge) will no longer remove deposition \(See Fig (\d+)\)$/u)))return '繼續重複此程序，直到 '+m[1]+' 無塵清潔海綿不再去除沉積物（見圖 '+m[2]+'）。';
 if(/^Continue to repeat process throughout entire chamber until all deposition is removed \(see notes for Special Cleaning Tasks\)$/u.test(t))return '在整個 Chamber 繼續重複此程序，直到所有沉積物都清除（參見特殊清潔作業注意事項）。';
 if(/^Continue to repeat this sequence until entire Metal ETCH chamber is effectively wiped out$/u.test(t))return '繼續重複此順序，直到整個金屬蝕刻 Chamber 都有效擦拭乾淨。';
 if((m=t.match(/^Repeat steps (\d+\s*(?:[-–]|through|thru)\s*\d+) until entire (chamber|WxP chamber) has been effectively cleaned[.]?$/u)))return '重複步驟 '+steps(m[1])+'，直到整個 '+m[2].replace(/chamber$/u,'Chamber')+' 確實清潔乾淨。';
 if((m=t.match(/^Repeat steps (\d+\s*(?:[-–]|through|thru)\s*\d+), using the (HT4528D ScrubPAD) and the (HT179028D ScrubTIP®) where necessary, until all deposition is removed$/u)))return '重複步驟 '+steps(m[1])+'，視需要使用 '+m[2]+' 研磨墊及 '+m[3]+' 研磨頭，直到所有沉積物都清除。';
 return null;
}
