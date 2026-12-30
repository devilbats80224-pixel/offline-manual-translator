// Source-bound liquid and procedure cautions. Preserve exact chemical formula,
// recommendation vs requirement, personal/property risk and the original dose.
const abrasiveGrade=x=>x.replace(/(?<![\w])([0-9]{1,4}) Grit(?= Diamond ScrubPAD$)/u,'$1 號');
const figure=x=>x?'（見圖 '+x+'）':'';
const warning='(WARNING: USE OF OXIDIZERS SUCH AS HYDROGEN PEROXIDE (H2O2) IN PARTS CLEANING WILL INCREASE THE RISK OF FIRES AND/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE!)';
const warningZh='（警告：零件清潔時使用雙氧水（H2O2）等氧化劑會增加火災及／或有害化學煙霧釋放的風險，可能導致人員受傷及財產損失！）';
const danger='USE OF H2O2 CAUSES A VARIETY OF ENVIRONMENTAL, HEALTH, AND SAFETY CONCERNS.';
export function readPublisherLiquidWarningRelation(t,ctx){if(!ctx)return null;let m;
 if(t===warning)return warningZh;
 // Printed H202 uses a zero instead of letter O; only the same source
 // warning explicitly spelling hydrogen peroxide authorizes that meaning.
 if(t==='8 hours, H202, ScotchBrite™'&&ctx.next===', DI water 300+ wipes and IPA'&&ctx.next2===warning)return '8 小時、雙氧水（原文 H202）、ScotchBrite™';
 if(t===', DI water 300+ wipes and IPA'&&ctx.prev==='8 hours, H202, ScotchBrite™'&&ctx.next===warning)return '、去離子水、300+ 片擦拭布及 IPA';
 if(t==='8 hours, H202, ScotchBrite®, DI water 300+ wipes and IPA '+warning)return '8 小時、雙氧水（原文 H202）、ScotchBrite®、去離子水、300+ 片擦拭布及 IPA '+warningZh;
 if(t==='Note: Use of H2O2 causes a variety of environmental, health, and safety concerns. It can cause prolonged pump down times.')return '注意：使用雙氧水（H2O2）會造成多種環境、健康及安全疑慮，並可能延長抽真空時間。';
 if(t===danger&&ctx.prev==='DANGER:'&&/^CAN CAUSE PROLONGED PUMP DOWN TIMES/u.test(ctx.next??''))return '使用雙氧水（H2O2）會造成多種環境、健康及安全疑慮。';
 if(t==='CAN CAUSE PROLONGED PUMP DOWN TIMES AND HIGH VOLTAGE ARCING. BREATHING APPARATUS AND FULL ACID PPE IS RECOMMENDED WHILE SCRUBBING WITH H2O2. SCRUBBING PHOSPHORUS WHILE USING H2O2 INCREASES THE RISK OF FIRES AND/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE'&&ctx.prev===danger&&ctx.prev2==='DANGER:')return '可能延長抽真空時間並造成高壓電弧。使用雙氧水（H2O2）刷洗時，建議佩戴呼吸防護設備及完整耐酸個人防護裝備。使用雙氧水（H2O2）刷洗磷時會增加火災及／或有害化學煙霧釋放的風險，可能導致人員受傷及財產損失。';
 if((m=t.match(/^When entire chamber scrub is completed with (360 Grit Diamond ScrubPAD), moisten (1350 Grit Diamond ScrubPAD)$/u)))return '使用 '+abrasiveGrade(m[1])+' 鑽石研磨墊完成整個腔室的刷洗後，沾濕 '+abrasiveGrade(m[2])+' 鑽石研磨墊。';
 if((m=t.match(/^If available, recommend using clean room tape to tape up ports around HDP dome and HDP nozzle to prevent DI water from accumulating in those areas \(See Fig (2)\)$/u)))return '如有可用的無塵室膠帶，建議封貼 HDP 圓頂及 HDP 噴嘴周圍的孔口，避免去離子水在這些區域積聚'+figure(m[1])+'。';
 if((m=t.match(/^Using a DI water dampened (HT4536D-10, 360 Grit Diamond ScrubPAD) scrub an approximately (6”x6”) area within the lid\. Scrub this area until deposition is effectively removed$/u)))return '使用去離子水沾濕的 '+abrasiveGrade(m[1])+' 鑽石研磨墊，刷洗上蓋內約 '+m[2]+' 的區域，直到有效去除該區域的沉積物。';
 if((m=t.match(/^Using a DI water dampened (HT4528D-10 ScrubPAD), scrub a (5”x5”) area within the Metal Etch Chamber$/u)))return '使用去離子水沾濕的 '+m[1]+' 研磨墊，刷洗金屬蝕刻腔室內 '+m[2]+' 的區域。';
 if((m=t.match(/^Standard cleanroom polyester wipers and (\*?Scotch-Brite™)$/u)))return '標準無塵室聚酯纖維擦拭布及 '+m[1];
 if(/^If the baffle and ceramic rings need to be cleaned in place, the following procedure should be used[.]?$/iu.test(t))return '若擋板及陶瓷環需原位清潔，應使用下列程序。';
 if((m=t.match(/^Prior to closing the chamber, take the remaining (MiraWIPES®) dampened with IPA, and re-wipe all areas within the process chamber and any parts that need to be returned to the chamber$/u)))return '關閉腔室前，取剩餘且以 IPA 沾濕的 '+m[1]+' 高纖無塵布，再次擦拭製程腔室內所有區域及所有需裝回腔室的零件。';
 if((m=t.match(/^Lightly dampen the (HT4580D-10-1 800 Grit Diamond ScrubPAD) with IPA and scrub an approximate (9”x 9”) area within the (TxZ®) Chamber \(See Fig (2 & 3)\)$/u)))return '使用 IPA 稍微沾濕 '+abrasiveGrade(m[1])+' 鑽石研磨墊，刷洗 '+m[3]+' 腔室內約 '+m[2]+' 的區域'+figure(m[4])+'。';
 if((m=t.match(/^Lightly dampen the (HT4536D 360 Grit Diamond ScrubPAD) with DI water and proceed to gently scrub off the buildup on top of the hot plate \(See Fig (5 & 6)\)$/u)))return '使用去離子水稍微沾濕 '+abrasiveGrade(m[1])+' 鑽石研磨墊，繼續輕柔刷除加熱板頂面上的累積物'+figure(m[2])+'。';
 if(/^Wipe chamber body using standard fab wipers & IPA$/u.test(t))return '使用一般無塵室擦拭布及 IPA 擦拭腔室本體。';
 if(/^Wipe chamber body using standard fab wipers with DI water, Final wipe with IPA$/u.test(t))return '使用沾有去離子水的一般無塵室擦拭布擦拭腔室本體，最終使用 IPA 擦拭。';
 if((m=t.match(/^When entire chamber scrub is complete, use the same technique described above and use remaining (HT1511FC MiraSWABS®) and (HT5790S MiraWIPES®) with alcohol and perform a complete chamber wipe down \(See Fig (27 & 28)\)$/u)))return '整個腔室刷洗完成後，依照上述相同技術，使用剩餘的 '+m[1]+' 超細纖維清潔棉棒與 '+m[2]+' 高纖無塵布及酒精，完整擦拭腔室'+figure(m[3])+'。';
 // Role grammar for optional tape cleanup and dry-gas moisture removal.
 // No document, page, or full original-sentence lookup. The two source
 // fragments qualify only when their adjacent action/gas roles agree.
 const tapePattern=new RegExp(['^(?:You )?[Mm]ay need to use ','(\\d{1,4} Grit Diamond ScrubPAD)',' to remove (?:any )?excess ','clean[ -]?room tape',' from (?:the )?edges? of (?:the )?process chamber[.]?$'].join(''),'u');
 if((m=t.match(tapePattern)))return '可能需要使用 '+abrasiveGrade(m[1])+' 鑽石研磨墊，去除製程腔室邊緣多餘的無塵室膠帶。';
 const gasRole='Using clean(?:,| and)? dry (N2),',removalRole=['[Bb]low out ','moisture ','from (?:the )?tight corners and (?:the )?edges of (?:the )?chamber[.]?'].join('');
 const gasPattern=new RegExp('^'+gasRole+'$','u'),removalPattern=new RegExp('^'+removalRole+'$','u');
 if(gasPattern.test(t)&&removalPattern.test(ctx.next??''))return '使用潔淨乾燥的 N2，';
 if(removalPattern.test(t)&&gasPattern.test(ctx.prev??''))return '吹除腔室狹窄角落及邊緣的水分。';
 if(new RegExp('^'+gasRole+' '+removalRole+'$','u').test(t))return '使用潔淨乾燥的 N2，吹除腔室狹窄角落及邊緣的水分。';
 if((m=t.match(/^If available, recommend using clean dry air or N2 to blow out moisture from tight corners and edges that you are not able to effectively reach with (MiraWIPES®) \(See Fig (15)\)$/u)))return '如有可用氣源，建議使用潔淨乾燥空氣或 N2 氮氣，吹除 '+m[1]+' 高纖無塵布無法有效觸及的狹窄角落及邊緣上的水分'+figure(m[2])+'。';
 if((m=t.match(/^Take an (HT5790S MiraWIPE®) and wipe down Metal ETCH Chamber ENTIRELY prior to closing and placing under hi-vac$/u)))return '關閉金屬蝕刻腔室並置於高真空狀態前，取 '+m[1]+' 高纖無塵布完整擦拭整個腔室。';
 if((m=t.match(/^Just prior to closing chamber lid, effectively wipe out entire chamber one last time using a fresh (MiraWIPE®) with IPA \(See Fig (24)\)$/u)))return '即將關閉腔室上蓋前，使用新的 '+m[1]+' 高纖無塵布及 IPA，最後一次有效擦拭整個腔室'+figure(m[2])+'。';
 if((m=t.match(/^Prior to closing chamber, use a clean (MiraWIPE®) dampen with IPA and perform a final, complete chamber wipe-down \(Fig (33)\)$/u)))return '關閉腔室前，使用以 IPA 沾濕的潔淨 '+m[1]+' 高纖無塵布，最後完整擦拭腔室'+figure(m[2])+'。';
 if(/^Note: Use of polyester wipers in any wafer environment is not recommended[.]$/u.test(t))return '注意：不建議在任何晶圓環境使用聚酯纖維擦拭布。';
 if(/^CHAMBER, CHAMBER WALLS, VIEW PORT, PUMP PORT \. \. \. \.$/u.test(t))return '腔室、腔室壁面、視窗、抽氣口……';
 if(/^CHAMBER, CHAMBER WALLS, CHAMBER DOOR, PUMP PORT$/u.test(t))return '腔室、腔室壁面、腔室門、抽氣口';
 return null;
}

// The exact reviewed split warning has a printed trademark spelling rather
// than a generic catalogue alias. It is only usable in its complete source
// neighborhood. The generic brand gate must not authorize a different target.
export const publisherPrintedWarningBrandSource=source=>source==='8 hours, H202, ScotchBrite™';
export function publisherPrintedWarningBrandTarget(source,context){
 try{
  const lines=context?.nativePageLines,i=context?.sourceOrdinal;
  if(!publisherPrintedWarningBrandSource(source)||!Array.isArray(lines)||!Number.isSafeInteger(i)||i<0||lines[i]!==source||lines.filter(x=>x===source).length!==1||lines[i+1]!==', DI water 300+ wipes and IPA'||lines[i+2]!==warning)return null;
  return readPublisherLiquidWarningRelation(source,{next:lines[i+1],next2:lines[i+2]});
 }catch{return null;}
}
