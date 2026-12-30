// Publisher figure caption roles retain printed figure/size/SKU and brand.
// Exact split fragments require their own adjacent source text. Unreadable
// OCR fragments or incomplete visual source are never guessed here.
const fig=/^Fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?)*)\s*:\s*(.+)$/iu;
const num=s=>s.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、');
const full=new Map([
 ['Unloading the UltraSOLV® Sponge with DI water','用去離子水清除 UltraSOLV® 無塵清潔海綿上的沉積物。'],
 ['Placing UltraSOLV® Sponge and Diamond Grit ScrubPAD in fresh DI water','將 UltraSOLV® 無塵清潔海綿及 Diamond Grit ScrubPAD 鑽石研磨墊放入新鮮去離子水。'],
 ['FT1301 filled with 12oz. of DI water and products staged next to HDP dome','FT1301 裝有 12oz. 去離子水，用品備置在 HDP 圓頂旁。'],
 ['What MiraSWAB® was able to remove from hard to reach areas throughout HDP process chamber','MiraSWAB® 超細纖維無塵清潔棉棒從 HDP 製程 Chamber 各處難以觸及位置所清除的物質。'],
 ['Degas Heater with cool ring removed and to be placed on CushionPAD, shown placed on top of fab wipes','已拆下冷卻環的 Degas Heater，準備放在 CushionPAD 泡棉防護墊上；圖中放置於無塵室擦拭布上。'],
 ['Scrubbing Degas Chamber cool ring on workstation','在工作台上刷洗 Degas Chamber 的冷卻環。'],
 ['Aligning cool ring to Degas Heater using AMAT’s alignment fixture','使用 AMAT 的對準治具將冷卻環與 Degas Heater 對準。'],
 ['UltraSOLV® Foam Wiper folded in ¼’s with IPA','使用 IPA 的 UltraSOLV® 無塵泡棉擦拭片，折成 ¼。'],
 ['Remove Process Kits from Chambers','從各 Chamber 拆下製程套件。'],
 ['DO NOT SCRUB raised outer lip','不得刷洗凸起的外唇緣。'],
 ['Linear MiraWIPE® sponge place on the inlet of the RPS, using air gun to blow the MiraWIPE® sponge to another end.','將 Linear MiraWIPE® 條形清潔海綿置於 RPS 入口，使用氣槍將 MiraWIPE® 清潔海綿吹送到另一端。'],
 ['MiraWIPE® w/string cleaning. Same technique using Linear MiraWIPE® sponge.','使用帶繩的 MiraWIPE® 高纖無塵布清潔，技術與使用 Linear MiraWIPE® 條形清潔海綿相同。'],
 ['MiraWIPE® clean and blow manifold area','使用 MiraWIPE® 高纖無塵布清潔歧管區域，並吹淨該區域。'],
 ['Products used for TxZ® Super Clean','TxZ® 深度清潔所使用的產品。'],
 ['Quantum–X™ Process Chamber after scrub portion of PM','Quantum–X™ 製程 Chamber 完成 PM 刷洗步驟後。'],
 ['Placing HT4375B-1 Foam Plate in bottom of chamber','將 HT4375B-1 泡棉板放入 Chamber 底部。'],
 ['Remove shower head and ceramic ring','拆下噴淋頭及陶瓷環。'],
 ['UltraSOLV® Sponge, ScrubPAD and small amount of DI water','UltraSOLV® 無塵清潔海綿、ScrubPAD 研磨墊及少量去離子水。'],
 ['Clean chamber liner after UltraSOLV® Sponge','使用 UltraSOLV® 無塵清潔海綿後潔淨的 Chamber 內襯。'],
 ['Clean heater plate coils after gentle scrub and wipe','輕柔刷洗及擦拭後潔淨的加熱板線圈。'],
 ['HT5790S Foamtec International MiraWIPE®','HT5790S Foamtec International MiraWIPE® 高纖無塵布。'],
 ['UltraSOLV® Foam Wipes attached to head','UltraSOLV® 無塵泡棉擦拭片固定於工具頭。'],
 ['MiraWIPE lightly dampened with IPA with MiniMOP Handle','將 MiraWIPE 高纖無塵布用 IPA 稍微沾濕，搭配 MiniMOP 握柄使用。'],
]);
const split=new Map([
 ['Clean room tape protecting areas around dome and HDP',['nozzle','無塵室膠帶保護圓頂周圍及 HDP','噴嘴。']],
 ['(2+) years of process buildup on cool',['ring','累積 (2+) 年製程沉積物的冷卻','環。']],
 ['Quantum® X Process',['Chamber','Quantum® X 製程','Chamber（腔室）。']],
 ['Scrub an approximately 9” X 9”',['area','刷洗約 9” X 9” 的','區域。']],
 ['XGEN Chamber prepped for wet scrub',['PM','XGEN Chamber 已準備進行濕式刷洗','保養（PM）。']],
 ['Foam CushionPAD to be placed on flat work',['area','將 Foam CushionPAD 泡棉防護墊放在平坦作業','區域。']],
 ['What the MiraWIPE® was able to remove, AFTER the standard fab',['wiper','MiraWIPE® 高纖無塵布在標準無塵室','擦拭布擦拭後仍能清除的物質。']],
 ['Use 800 Grit Diamond ScrubPAD to clean chamber walls and bottom. It may help to fold the',['ScrubPAD in half','使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）清潔 Chamber 內壁及底部。可將','ScrubPAD 研磨墊對折，以利清潔。']],
 ['PT4369 FirmWIPE® protecting turbo',['pump','PT4369 FirmWIPE® 擦拭布保護渦輪','泵。']],
 ['Turbo pump seal, “DO NOT SCRUB” unless replacing turbo',['pump','渦輪泵密封件「不得刷洗」，除非要更換渦輪','泵。']],
]);
const compare='Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE';
const comparisonTail='the most CRITICAL STEP of the PM procedure (See Fig 8a & 8b)';
const closedEChuckFigure=Object.freeze({head:'Fig 11: Diamond ScrubPAD removing',middle:'deposition from bottom of e-',last:'chuck',following:'Fig 12: UltraSOLV® Sponge removing scrubbed deposition from e-chuck'});
// These are ONE complete caption, not three independent complete readings.
export function readPublisherSplitCaptionRole(lines,first){
 const {head,middle,last,following}=closedEChuckFigure;
 if(!Array.isArray(lines)||!Number.isSafeInteger(first)||first<0||lines[first]!==head||lines[first+1]!==middle||lines[first+2]!==last||lines[first+3]!==following)return null;
 const targets=[0,1,2].map(i=>{const k=first+i;return readPublisherFigureRelation(lines[k],{prev:lines[k-1],prev2:lines[k-2],next:lines[k+1],next2:lines[k+2],next3:lines[k+3]});});
 if(targets.some(t=>typeof t!=='string')||!targets[1].endsWith('（e-')||targets[2]!=='chuck）')return null;
 return Object.freeze({members:Object.freeze([first,first+1,first+2]),following:first+3,source:[head,middle,last].join(' '),targets:Object.freeze(targets)});
}
export function readPublisherFigureRelation(t,ctx){
 if(!ctx)return null;
 // In a real rotated figure, diamond grit describes the immediately
 // following ScrubPAD® material (not a grade number or separate tool).
 if(t==='diamond grit'&&ctx.prev==='Foamtec’s'&&ctx.next==='ScrubPAD®'&&
   (ctx.next2==='andand'&&ctx.next3==='UltraSORB®'||ctx.next2==='and'&&ctx.next3==='and'&&ctx.near?.[ctx.near.indexOf(t)+4]==='UltraSORB®'))return '鑽石磨料';
 const caption=t.match(fig);
 // A caption describes the final wipe. The independently printed
 // preceding instruction and matching figure identify the solvent/tool;
 // never import its other steps or infer a different pictured material.
 if(caption&&/^\d{1,3}[a-z]?$/iu.test(caption[1])&&/^Taking remaining MiraWIPES® and performing a FINAL WIPE PROCEDURE using IPA[.]?$/iu.test(caption[2])){
  const anchor=ctx.prev?.match(/\bsaturate a (MiraWIPES®) with IPA and perform a FINAL WIPE PROCEDURE of the [^()]+ \(See Fig (\d{1,3}[a-z]?)\)[.]?$/iu);
  if(anchor&&anchor[2]===caption[1])return '圖 '+caption[1]+'：取用剩餘的 '+anchor[1]+' 高纖無塵布，以異丙醇（IPA）進行最終擦拭。';
 }

 if(caption){const p='圖 '+num(caption[1])+'：',body=caption[2];if(body==='MiraWIPE® Clean gas inlet cover and install. N2 gun to blow dry the inlet cover'&&ctx.prev==='Fig 10: MiraWIPE® w/string cleaning. Same technique using Linear MiraWIPE® sponge.'&&ctx.prev2==='Utilize lightly dampened MiraWIPE® w/DI water to clean the RPS gas inlet cover. Utilize an N2 gun to blow dry the inlet cover before installing.')return p+'使用 MiraWIPE® 高纖無塵布清潔氣體入口蓋，以 N2 氣槍吹乾入口蓋後再安裝。';if(full.has(body))return p+full.get(body);const pair=split.get(body);if(pair&&ctx.next===pair[0])return p+pair[1];}
 const prev=ctx.prev?.match(fig),tail=prev&&split.get(prev[2]);if(tail&&t===tail[0])return tail[2];
 if(t===compare&&ctx.next===comparisonTail)return '下圖顯示，相較於標準無塵室擦拭布，Foamtec International MiraWIPE® 高纖無塵布能從關鍵表面清除更多沉積物，因此 MiraWIPE® 高纖無塵布最終擦拭程序是';
 if(t===comparisonTail&&ctx.prev===compare)return 'PM 程序最關鍵的步驟（見圖 8a、8b）。';
 // A compound label split at the exact extracted e-/chuck boundary.
 // Keep both original pieces and the source figure boundary; visual review
 // still proves all glyphs and placement in the real document.
 const {head,middle,last,following}=closedEChuckFigure;
 if(t===head&&ctx.next===middle&&ctx.next2===last&&ctx.next3===following)return '圖 11：Diamond ScrubPAD 鑽石研磨墊清除';
 if(t===middle&&ctx.prev===head&&ctx.next===last&&ctx.next2===following)return '靜電吸盤底部的沉積物（e-';
 if(t===last&&ctx.prev===middle&&ctx.prev2===head&&ctx.next===following)return 'chuck）';
 return null;
}
