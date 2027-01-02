// Reusable complete cleaning clauses verified against Foamtec's Endura Degas
// maintenance note, p.3. These are independently written maintenance templates;
// a similar clause cannot change the confirmed part, material or restriction.
export function readVerifiedCleaningClause(value){
 const input=value.normalize('NFC').trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
 // Only when this complete sequence names the same Chamber twice (case may vary).
 // The readiness threshold is not proof of total removal and the final wipe
 // is a later procedure, not an extra instruction in this step.
 const refresh=input.match(/^when deposition has been sufficiently removed throughout (?:the )?entire (?<first>[\w®™–-]+(?: [\w®™–-]+){1,9} Chamber), rinse(?: out)? (?:the )?(?<sponge>UltraSOLV[®™]?) sponge with fresh (?<liquid>DI water|water) and re-?wipe (?:the )?entire (?<second>[\w®™–-]+(?: [\w®™–-]+){1,9} Chamber) in preparation for (?:the )?final wipe procedure\s*\(see fig(?:ure)?s?\.?\s+(?<one>\d{1,4}[a-z]?)\s*(?:&|and)\s*(?<two>\d{1,4}[a-z]?)\)$/iu);
 if(refresh){
  const {first,second,sponge,liquid,one,two}=refresh.groups;
  if(first.toLowerCase()!==second.toLowerCase()||!/[®™]/u.test(first)||one.toLowerCase()===two.toLowerCase())return null;
  const fluid=/^DI\b/iu.test(liquid)?'去離子水':'水';
  return '等整個 '+first+' 的沉積物都已充分去除後，用新的'+fluid+'沖洗無塵清潔海綿（'+sponge+'），再把整個 '+second+' 擦拭一遍，為後續最後擦拭作業做準備（見圖 '+one+' 和 '+two+'）。';
 }
 // A complete, present-tense wipe instruction has one surface, one typed
 // liquid and one explicitly dampened cleaning sponge. Do not borrow a
 // liquid, grade or action from nearby instructions or another line.
 const affectedWipe=input.match(/^wipe(?:\s*-\s*|\s+)down the affected chamber area using (?:a|the) (DI(?:\s+|-)water|water)(?:\s+|-)dampened (?:(UltraSOLV[®™]?) (HT ?\d{3,6}(?:-[A-Z0-9]{1,6})?)|(HT ?\d{3,6}(?:-[A-Z0-9]{1,6})?) (UltraSOLV[®™]?)) sponge$/iu);
 if(affectedWipe){
  const [,liquid,brandFirst,partSecond,partFirst,brandSecond]=affectedWipe;
  const brand=brandFirst??brandSecond,part=partSecond??partFirst;
  return '用'+(/^DI/iu.test(liquid)?'去離子水':'水')+'沾濕的無塵清潔海綿（'+brand+' '+part+'）擦拭腔室受影響的區域。';
 }
 // Keep the interior (not only an affected patch), the dampened sponge,
 // and the reason for the wipe. Abrasive pads loading up is not machine
 // loading, an additional rinse, or a direction to saturate the sponge.
 const inside=input.match(/^thoroughly wipe(?:\s*-\s*|\s+)down (?:the )?inside of the chamber using (?:a|the) (DI(?:\s+|-)water|water)(?:\s+|-)dampened (UltraSOLV[®™]?) (HT ?\d{3,6}(?:-[A-Z0-9]{1,6})?) sponge[.]\s+this (?:will be|is) necessary to remove (?:any )?flaking or large deposits that would unnecessarily load up (?:the )?ScrubPADs$/iu);
 if(inside){
  const [,liquid,brand,part]=inside;
  return '用'+(/^DI/iu.test(liquid)?'去離子水':'水')+'沾濕的無塵清潔海綿（'+brand+' '+part+'）把 Chamber 內部擦拭乾淨。這一步有必要，可去除剝落或大塊的沉積物，免得研磨墊沾上過多沉積物。';
 }
 // Treat this complete native wipe as one action and purpose; the source
 // only says dampened. A nearby bath does not establish the liquid here.
 const fullSurface=input.match(/^(?:using (?:a|the) dampened (?<brand1>UltraSOLV[®™]?) sponge, (?:proceed to )?wipe(?:\s*-\s*|\s+)down|use (?:a|the) dampened (?<brand2>UltraSOLV[®™]?) sponge to wipe(?:\s*-\s*|\s+)down) all areas (?:throughout|of) (?:the )?(?<kind>metal|oxide) ETCH chamber, slit valve,? and turbo flange(?:, as this will remove| to remove) (?:any )?flakes and gross deposition build[- ]?up\s*\(see fig(?:ure)?\.?\s+(?<fig>\d{1,4}[a-z]?)\)$/iu);
 if(fullSurface){
  const {brand1,brand2,kind,fig}=fullSurface.groups;
  const type=kind.toLowerCase()==='metal'?'金屬蝕刻':'氧化物蝕刻';
  return '用已沾濕的無塵清潔海綿（'+(brand1??brand2)+'）擦拭'+type+' Chamber、狹縫閥和 Turbo 法蘭的所有區域，清除剝落物及大量堆積的沉積物（見圖 '+fig+'）。';
 }
 // Preserve the stated safety guidance and the same whole etch chamber.
 // Venting this vacuum chamber is not a purge or a specified gas/method.
 const shutdown=input.match(/^(?:using (?:the )?(?<using>proper|approved) procedures and safety guidelines,? (?:properly )?shut\s*down|follow (?:the )?(?<follow>proper|approved) procedures and safety guidelines to shut\s*down) and vent (?:the )?entire (?<process>metal|oxide) ETCH Chamber$/iu);
 if(shutdown){
  const {using,follow,process}=shutdown.groups;
  const kind=process.toLowerCase()==='metal'?'金屬蝕刻':'氧化物蝕刻';
  return '依照'+((using??follow).toLowerCase()==='approved'?'核准的':'正確的')+'操作程序及安全規範，將整個'+kind+' Chamber 停機並解除真空。';
 }
 const waste=input.match(/^(?:stage a hazardous waste bag next to chamber allowing easy access for rinsing out|place a hazardous waste bag beside the chamber so the) (HT4754) UltraSOLV®? sponge and diamond ScrubPAD (?:with DI water|can be rinsed with DI water)$/iu);
 if(waste)return '先把危害廢棄物袋放在腔室旁、容易拿取的地方，方便用去離子水沖洗 '+waste[1]+' UltraSOLV® 海綿和鑽石研磨墊。';
 const seal=input.match(/^(?:take (HT1732) UltraSOLV®? swab and place into center hole of Degas Heater Assembly to help prevent any moisture from entering into the Degas Heater|insert the (HT1732) UltraSOLV®? swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater)\s*\(see fig(?:ure)?\.? (\d{1,2}[a-z]?)\)$/iu);
 if(seal)return '把 '+(seal[1]??seal[2])+' UltraSOLV® 拭子插入除氣加熱器總成的中央孔，避免水分進入加熱器（見圖 '+seal[3]+'）。';
 // The second clause is a check on the same two tools, not a conditional
 // or a new action. Preserve both explicit DI references and its figure.
 const damp=input.match(/^using DI water, lightly dampen UltraSOLV®? sponge and (HT4536D) (360) grit diamond ScrubPAD(?:\.\s+ensure|,\s+ensuring) items are only lightly dampened and not dripping with DI water\.?\s*\(see fig(?:ure)?\.?\s+(\d{1,2}[a-z]?)\)$/iu);
 if(damp)return '用去離子水稍微沾濕 UltraSOLV® 海綿和 '+damp[1]+' '+damp[2]+' Grit 鑽石研磨墊。兩樣都只要微濕，不可滴水（見圖 '+damp[3]+'）。';
 // Do not infer which surface the wipe touches, or whether the cloth is
 // merely damp. All slots are anchored and unrecognized qualifiers fall back.
 const residue = input.match(/^as loosened (?:deposition|residue) (?:builds up|accumulates) on (?:the )?(degas heater), (?:take|use) (?:a )?lightly dampened (HT4754) (UltraSOLV®?) sponge (?:and|to) wipe (?:the )?(degas heater) (?:free|clean) of residue$/iu);
 if(residue)return '除氣加熱器（'+residue[1]+'）上若累積了鬆動的沉積物，用微濕的 '+residue[2]+' '+residue[3]+' 海綿墊擦掉加熱器上的殘留物。';
 const extra = input.match(/^if (?:the )?lift ring has not been removed and cleaned before, (?:then )?it will require an (?:additional|extra) (360) grit diamond (ScrubPAD®?) to (?:effectively )?remove (?:the )?process build[- ]?up$/iu);
 if(extra)return '若升降環（Lift Ring）從未拆下清潔，就需額外使用 '+extra[1]+' Grit 鑽石研磨墊（'+extra[2]+'），才能'+(/effectively/iu.test(input)?'有效':'')+'清除製程堆積物。';
 const final = input.match(/^(?:the use of|using) (HT5790S) (MiraWIPES®?) and (HT1511FC) (MiraSWABS®?) during (?:the )?final wipe (?:procedure|step) is (?:a )?critical (?:step )?(?:to|for) effectively remov(?:e|ing) particles?$/iu);
 if(final)return '最後擦拭時，用 '+final[1]+' '+final[2]+' 高纖無塵布搭配 '+final[3]+' '+final[4]+' 拭子，是有效去除微粒的關鍵。';
 const microfiber = input.match(/^the microfiber characteristic of (?:the )?(MiraWIPE®?) will appear not to absorb DI water\. DI water must be worked into the tight microfiber in order to saturate it\. this characteristic is what makes (?:the )?(MiraWIPE®?) more effective in removing particles$/iu);
 if(microfiber)return microfiber[1]+' 高纖無塵布的超細纖維很密，一開始看起來不太吸去離子水。要讓去離子水滲進纖維，直到整塊布完全浸透。也因為纖維這麼密，'+microfiber[2]+' 高纖無塵布去除微粒的效果較好。';
 const groove = input.match(/^during (?:the )?final wipe(?: procedure)? of preventive maintenance, use (HT1511FC) (MiraSWABS®?) saturated with IPA (?:and|to) wipe deposition out of (?:all the )?hard[- ]to[- ]reach areas, (?:concentrating|focusing) on the grooves on (?:the )?top of (?:the )?heater assembly$/iu);
 if(groove)return '做定期保養的最後擦拭時，用浸透異丙醇（IPA）的 '+groove[1]+' '+groove[2]+' 拭子擦掉難以碰到的部位裡的沉積物，特別是加熱器總成上方的凹槽。';
 const rinse = input.match(/^rinse(?: out)? (?:the )?(HT4754) (UltraSOLV®?) sponge with DI water and wipe (?:the )?(?:entire|whole) chamber (?:in preparation for inspection step|before inspection)\. one (HT4536D) (360) grit diamond (ScrubPAD®?) (?:should be able to complete|should be enough for) the initial degas heater and chamber scrub$/iu);
 if(rinse)return '先用去離子水沖洗 '+rinse[1]+' '+rinse[2]+' 海綿墊，再把整個腔室擦過，準備檢查。初次刷洗除氣加熱器和腔室時，一片 '+rinse[3]+' '+rinse[4]+' Grit 鑽石研磨墊（'+rinse[5]+'）應該就夠了。';
 // Both options use DI water. Preserve the alternative, full immersion,
 // light contact, printed abrasive grade, ID and product mark.
 const quartz = input.match(/^(?:submerge (?:the )?quartz piece entirely|fully submerge (?:the )?quartz piece) in DI water or place (?:it )?under (?:a )?(?:constant|steady) flow of DI water\. (?:using (HT4513PD-10-1) (1350) grit (Diamond ScrubPAD[®™]?), proceed to lightly remove deposition from (?:the )?quartz piece|use (HT4513PD-10-1) (1350) grit (Diamond ScrubPAD[®™]?) to gently remove deposits from (?:the )?quartz piece)$/iu);
 if(quartz)return '將石英零件完全浸在去離子水中，或置於持續流動的去離子水下。用 '+(quartz[1]??quartz[4])+' '+(quartz[2]??quartz[5])+' Grit 鑽石研磨墊（'+(quartz[3]??quartz[6])+'）輕輕刷掉石英零件上的沉積物。';
 const paired = input.match(/^important to use (MiraWIPES®?) along with the (MiraSWABS®?) as the swabs will pull loose deposition out on top of the heater assembly$/iu);
 if(paired)return '請把 '+paired[1]+' 高纖無塵布和 '+paired[2]+' 拭子搭配使用。拭子會把鬆動的沉積物帶到加熱器總成上方。';
 return null;
}

// Keep object, method, instrument and direction in explicit, closed slots.
export function readVerifiedSingleDirectionWipe(source,scoped){
 if(!scoped)return null;
 const m=source.trim().match(/^to clear (ScrubPAD®?) of sludge, wipe lightly, in one direction, with (?:an? )?(HT4754 UltraSOLV®? Sponge|HT4790-5 UltraSOLV®? Wiper)[.]?$/iu);
 if(!m)return null;
 const fields=m[2].match(/^(HT4754|HT4790-5) (UltraSOLV®?) (Sponge|Wiper)$/u);
 if(!fields || (fields[1]==='HT4754')!==(fields[3]==='Sponge'))return null;
 return '用 '+fields[1]+' '+fields[2]+' '+(fields[3]==='Sponge'?'清潔海綿':'擦拭片')+'沿單一方向輕擦，清除 '+m[1]+' 研磨墊上的泥狀殘留物。';
}
