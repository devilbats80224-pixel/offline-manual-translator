// Closed printed pad/chamber cleaning instructions: distinguish saturated,
// slightly damp and dry steps, retain exact recipe/interval and supply IDs.
const choice=x=>x.replace(/ or (?:the |an )?/u,' 或 ').replace(/ and /u,' 與 ');
export function readPublisherPadCleaning(t,ctx){
 if(!ctx)return null;let m;
 if((m=t.match(/^Keep fluid from the heater well by stuffing the area with (\d+-\d+) balled-up (HT\d+ or HT\d+) wipers$/u)))return '以 '+m[1]+' 團 '+choice(m[2])+' 無塵擦拭布填塞加熱器凹槽，避免液體進入。';
 if((m=t.match(/^Wipe the inside of the chamber using an (H2O) dampened (HT\d+) sponge$/u)))return '使用 '+m[1]+' 沾濕的 '+m[2]+' 海綿擦拭腔室內部。';
 if((m=t.match(/^Use several DI dampened (HT\d+ or HT\d+) wipers to line the inside of the slit valve and pump port$/u)))return '使用數片以去離子水沾濕的 '+choice(m[1])+' 無塵擦拭布，鋪在狹縫閥及抽氣口內部。';
 if(t==='Dampen wipers by immersing them repeatedly in a container of DI water and squeezing them while submersed to make sure they are thoroughly wet. It is critical to thoroughly squeeze the water from the wipers before rolling and inserting them into the slit valve and pump port')return '將擦拭布反覆浸入盛有去離子水的容器，並在水中擰擠，確保布完全沾濕。捲起並塞入狹縫閥與抽氣口前，務必充分擠出擦拭布內的水分。';
 if((m=t.match(/^Alternate between scouring the chamber with the (HT\d+[A-Z0-9-]* or the HT\d+[A-Z0-9-]*) \(slitted\) ScrubPAD and remove abrasion build-up with sponge$/u)))return '交替使用 '+choice(m[1])+'（後者有狹縫）ScrubPAD 研磨墊刷洗腔室，並使用海綿清除研磨產生的堆積物。';
 if((m=t.match(/^To clear ScrubPAD of sludge, wipe the pad lightly in one direction, with an (HT\d+) Sponge \(See Fig (\d+, \d+ & \d+)\)$/u)))return '為清除 ScrubPAD 研磨墊上的泥狀殘留物，使用 '+m[1]+' 海綿沿單一方向輕擦研磨墊（見圖 '+m[2]+'）。';
 if((m=t.match(/^Remove the dampened (UltraSOLV®) Wipers from the slit valve\. Use a cleaned (HT\d+[A-Z0-9-]* or an HT\d+[A-Z0-9-]*) ScrubPAD to remove the hardened deposit from the slit valve$/u)))return '從狹縫閥取出沾濕的 '+m[1]+' 無塵擦拭布。使用已清潔的 '+choice(m[2])+' ScrubPAD 研磨墊去除狹縫閥上的硬化沉積物。';
 if((m=t.match(/^See Step (\d+) for ScrubPAD cleaning procedures\. The ScrubPAD can be manipulated for easier cleaning of the surface\. Continue to alternate between scrubbing with the ScrubPAD and wiping with the Sponge until yellowish deposit is removed\. After scrubbing thoroughly, clean both areas with the Sponge$/u)))return 'ScrubPAD 研磨墊的清潔程序請見步驟 '+m[1]+'。可調整研磨墊形狀以便清潔表面。持續交替使用研磨墊刷洗與海綿擦拭，直到去除淡黃色沉積物。徹底刷洗後，以海綿清潔兩處區域。';
 if((m=t.match(/^The slit valve should be cleaned with DI dampened wipers followed by IPA until no contamination is visible on the wiper\. Several IPA dampened (HT\d+) swabs should be used to clean the hard-to-reach areas until no contaminant is visible on the swab$/u)))return '狹縫閥應先用去離子水沾濕的擦拭布清潔，再用 IPA 沾濕的擦拭布，直到布上看不到汙染物。使用數支 IPA 沾濕的 '+m[1]+' 棉棒清潔難以觸及的區域，直到棉棒上看不到汙染物。';
 const quartz='Step 10: Immerse the quartz window in DI water for 10-15 minutes and then use the';
 const quartzTail='HT4512P-10 ScrubPAD to lightly scrub the deposits off the part. Clean the quartz port by folding an HT4536DS-10 ScrubPAD in half and pull it back and forth through the opening. Be sure to clean both the upper and lower surface. Use an HT1700 Swab to remove any loose contamination generated in the scrubbing step';
 if(t===quartz&&ctx.next===quartzTail)return '步驟 10：將石英視窗浸泡在去離子水中 10-15 minutes，接著使用';
 if(t===quartzTail&&ctx.prev===quartz)return 'HT4512P-10 ScrubPAD 研磨墊輕刷，去除零件上的沉積物。將 HT4536DS-10 ScrubPAD 研磨墊對折，從石英端口開口來回拉動以清潔端口。務必清潔上下表面。使用 HT1700 棉棒清除刷洗時產生的鬆脫汙染物。';
 if((m=t.match(/^For (\d+) wafer PM procedures the cleaning time can be reduced by using the (HT\d+[A-Z0-9-]*) Diamond ScrubPAD to scrub the hard to remove residue from perimeter of the slit valve, lid and view port\. For (\d+) wafer PM procedures the (HT\d+[A-Z0-9-]*) ScrubPAD may be substituted for the (HT\d+[A-Z0-9-]*) ScrubPAD$/u)))return '在 '+m[1]+' 片晶圓週期的 PM 中，使用 '+m[2]+' 鑽石研磨墊（ScrubPAD）刷除狹縫閥、上蓋及觀察窗周邊難以去除的殘留物，可縮短清潔時間。在 '+m[3]+' 片晶圓週期的 PM 中，可使用 '+m[4]+' ScrubPAD 研磨墊代替 '+m[5]+' ScrubPAD 研磨墊。';
 if((m=t.match(/^Step (\d+): To final clean the chamber, lid and sealing surfaces use (HT\d+ or HT\d+) wipes\.$/u)))return '步驟 '+m[1]+'：使用 '+choice(m[2])+' 無塵擦拭布對腔室、上蓋及密封面做最終清潔。';
 if((m=t.match(/^First use (\d+ to \d+) wipers dampened with DI water and then follow with IPA dampened Wipers until there is no contamination left on the wipe$/u)))return '先使用 '+m[1].replace(' to ',' 至 ')+' 片以去離子水沾濕的擦拭布，接著使用 IPA 沾濕的擦拭布，直到布上沒有殘留汙染物。';
 if((m=t.match(/^The IPA step should consume (\d+-\d+) wipers\. To reduce recovery time, use the (HT\d+ and HT\d+) swabs wetted with IPA to clean the corners, crevices, view port opening and o-ring grooves$/u)))return 'IPA 步驟應使用 '+m[1]+' 片擦拭布。為縮短復機時間，使用 IPA 沾濕的 '+choice(m[2])+' 棉棒清潔角落、縫隙、觀察窗開口及 O-ring 溝槽。';
 if((m=t.match(/^Step (\d+): Minimize the possibility of system leaks by thoroughly cleaning all o-ring grooves\.$/u)))return '步驟 '+m[1]+'：徹底清潔所有 O-ring 溝槽，以盡量降低系統洩漏的可能性。';
 if(t==='For in-chamber Heater-assembly cleaning, please employ the following steps:')return '若需清潔腔室內的加熱器組件，請依下列步驟操作：';
 const step13='Step 13: Use an HT4512P-10 ScrubPAD to clean the perimeter in 10% sections. Make sure to',step13Tail='use a clean section of the pad on each new section to be scrubbed as the residue transferred will clog the pad';
 if(t===step13&&ctx.next===step13Tail)return '步驟 13：使用 HT4512P-10 ScrubPAD 研磨墊，每次以周邊的 10% 為一區進行清潔。務必';
 if(t===step13Tail&&ctx.prev===step13)return '每刷洗一個新區域，都使用研磨墊的乾淨部分，因為轉移的殘留物會堵塞研磨墊。';
 if(t==='As this is a dry procedure, it is not recommended to follow the normal procedure of using a dampened wiper to clean the ScrubPAD')return '由於此為乾式程序，不建議依一般程序以沾濕的擦拭布清潔 ScrubPAD 研磨墊。';
 const step15='Step 15: Clean the corner and vertical wall of the perimeter with a very slightly dampened',step15Tail='HT1700 or HT1790 swab until no visible contamination transfers to the swab. This may take 5-10 swabs*. Follow with several dry swabs to remove any residual IPA';
 if(t===step15&&ctx.next===step15Tail)return '步驟 15：清潔周邊角落與垂直壁面，使用極微量液體沾濕的';
 if(t===step15Tail&&ctx.prev===step15)return 'HT1700 或 HT1790 棉棒，直到棉棒上看不到轉移的汙染物。可能需要 5-10 支棉棒*。接著以數支乾棉棒清除殘留 IPA。';
 if((m=t.match(/^\* As build-up tends to remain trapped in the corner, it is recommended to use (\d+-\d+) (HT\d+) swabs, slightly dampened in IPA, to ensure the corner is completely cleaned$/u)))return '* 因堆積物容易卡在角落，建議使用 '+m[1]+' 支微量 IPA 沾濕的 '+m[2]+' 棉棒，確保角落完全清潔。';
 return null;
}
