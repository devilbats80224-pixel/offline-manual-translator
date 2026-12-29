import {miraWipeComparison,miraWipeComparisonText} from './approved-consumable-brands.mjs';
// Source-derived repeated document labels, materials and complete operations.
// Do not translate file names, device identifiers, or broken OCR marks here.
const hit=(s,re)=>typeof s==='string'&&re.test(s);
// A vendor name alone says nothing about physical wiping versus disk erasure.
const physicalMaintenanceClue=/\b(?:chambers?|metal etch|plasma etch|deposition|MiraWIPES?|MiraSWABS?|UltraSOLV|ScrubPAD|ScrubDISK|e-chuck|slit valve|DI water|quartz cleaning|chamber lid|process hardware|decel column)\b/iu;
const physicalOperationClue=/\b(?:wipe|wiped|wipe-down|wiping|scrub(?:bing)?|clean(?:ing)?|recovery|vent|maintenance|PM|dampen(?:ed|ing)?|saturate(?:d)?|rinse|use)\b/iu;
// A digital storage or software operation is a meaningful competing
// technical role, not an unrelated dictionary sense. Do not accept a
// physical heading when the actual local clauses contain both roles.
const digitalObject=/\b(?:controller firmware|firmware|control software|software|backup files?|data|files?|filesystem|hard drive|USB drive|disk image|disk|SSD|storage medium)\b/iu;
const digitalAction=/\b(?:reload|erase|wipe|restore|recovery|reinstall|recover|backup|format|delete|flash|reflash|update|clone)\b/iu;
const headingBridge=/^(?:IMPORTANT NOTE\s*:?|NOTE\s*:?|Step\s+\d+\s*:?|This Document For Reference Only|www\.[^\s]+|[^\s].*\.docx?)$/iu;
function physicalHeadingContext(t,ctx){
 if(!ctx)return false;
 const at=ctx.near.indexOf(t);
 if(at<0)return false;
 const before=ctx.near.slice(0,at).reverse().find(x=>!headingBridge.test(x));
 const after=ctx.near.slice(at+1).find(x=>!headingBridge.test(x));
 const local=[...ctx.near.slice(0,at),...ctx.near.slice(at+1)];
 const physical=[before,after].some(x=>typeof x==='string'&&physicalMaintenanceClue.test(x)&&physicalOperationClue.test(x));
 const digital=local.some(x=>digitalObject.test(x)&&digitalAction.test(x));
 return physical&&!digital;
}
const figurePrefix='(?:Fig(?:ure)?\\.?\\s+(\\d+[a-z]?)\\s*:\\s*)?';
const formatFigures=s=>s.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、');
const comparison=/^Figure below shows how much more deposition the (Foamtec International) (MiraWIPE[®™]?) can remove from a critical surface compared to the standard fab wiper, making the (MiraWIPE[®™]?) FINAL WIPE PROCEDURE the most CRITICAL$/iu;
const comparisonEnd=/^STEP of the PM procedure \(See Fig\.? (\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?)*)\)$/iu;
export function readRepeatedMaintenanceRelation(t,ctx){
 let m;
 // Administrative labels are meanings; their actual values remain literals.
 if((m=t.match(/^Revision\s*:\s*([A-Z0-9][A-Z0-9.-]{0,12})$/iu)))return '版次：'+m[1];
 if(/^Revision\s+#$/iu.test(t))return '版次 #';
 if((m=t.match(/^Rev\s+(\d+)\s+([A-Z]{2,6})\s+(\d{1,2}\/\d{1,2}\/\d{4})$/u)))return '版次 '+m[1]+'　'+m[2]+'　'+m[3];
 if(/^Yale University Cleanroom$/iu.test(t))return '耶魯大學無塵室（Yale University Cleanroom）';
 if((m=t.match(/^(KLA P-\d+) Contact Profiler SOP$/iu)))return m[1]+' 接觸式輪廓儀標準作業程序（SOP）';
 if((m=t.match(/^Title:\s*(P\d{3,5} Chamber [A-Z] - TEOS)$/iu)))return '名稱：'+m[1];
 if((m=t.match(/^(\*\s*)?(Producer[®™]?) is a registered trademark of (Applied Materials, Inc\.)$/iu)))
  return (m[1]?'* ':'')+m[2]+' 是 '+m[3]+'（應用材料）的註冊商標。';
 if((m=t.match(/^(\*\s*)?(TEL OXS[®™]?) is a registered trademark of (Tokyo Electron Limited)\.?$/iu)))
  return (m[1]?'* ':'')+m[2]+' 是 '+m[3]+'（東京威力科創）的註冊商標。';
 if(/^DEFINITIONS:?$/iu.test(t))return '名詞定義'+(t.endsWith(':')?'：':'');
 if(/^REVISION RECORD:?$/iu.test(t))return '版本修訂紀錄'+(t.endsWith(':')?'：':'');
 if(/^DANGER\s*:\s*$/iu.test(t))return '危險：';
 if(/^Click Exit when finished\.$/iu.test(t))return '完成後，點選 Exit（離開）。';
 const maintenancePage=physicalHeadingContext(t,ctx);
 if(/^TOOL RECOVERY:$/iu.test(t)&&maintenancePage)return '機台復機：';
 if(/^FINAL WIPE PROCEDURE:$/iu.test(t)&&maintenancePage)return '最終擦拭程序：';
 if(/^Vacuum Chamber Details$/iu.test(t))return '真空 Chamber 詳細資料';
 if(/^4\.0 Cleaning Process$/iu.test(t))return '4.0 清潔流程';
 if(/^PROCESS CHAMBER CLEAN$/iu.test(t))return '製程 Chamber 清潔';
 if((m=t.match(/^(TEL Lithius Clean Track) [–-] (COATER|DEVELOPER|BAKE OVEN STACK|PRA ROBOT HANDLER) PM \(cont\):$/iu))){
  const name={'coater':'塗佈模組','developer':'顯影模組','bake oven stack':'烘烤爐堆疊模組','pra robot handler':'PRA 機器人搬送模組'}[m[2].toLowerCase()];
  return m[1]+' '+name+'保養（續）：';
 }
 if(/^DI water, IPA$/iu.test(t))return '去離子水、異丙醇（IPA）';
 if(/^DI water, IPA \(only\)$/iu.test(t))return '僅限去離子水、異丙醇（IPA）';
 if(/^Diamond Grit ScrubPAD$/iu.test(t))return '鑽石研磨墊（ScrubPAD）';
 if((m=t.match(/^With (UltraSOLV[®™]?) Sponge, dampen and moisten a (\d+(?:\.\d+)?[”″"]) to (\d+(?:\.\d+)?[”″"]) scrubbing area within the chamber[.]?$/iu)))
  return '用 '+m[1]+' 無塵清潔海綿沾濕 Chamber 內 '+m[2]+' 至 '+m[3]+' 的刷洗區域。';
 if(/^As water becomes filled with deposition, recommend disposing dirty DI water in appropriate hazardous waste collection tank and replacing with fresh DI water[.]?$/iu.test(t))
  return '水中累積沉積物時，建議將受污染的去離子水倒入適當的有害廢液收集槽，再換上新的去離子水。';
 if((m=t.match(/^Stage a small container of DI water inside a large plastic bag next to process chamber[.]?$/iu)))
  return '將一小容器去離子水放入大型塑膠袋內，備置於製程 Chamber 旁。';
 if((m=t.match(/^Take dampened (UltraSOLV[®™]?) Sponge and wipe out the process chamber, removing any loose deposition or flakes\. Continue to re-moisten the (UltraSOLV[®™]?) Sponge in container of DI water as necessary[.]?$/iu)))
  return '用已沾濕的 '+m[1]+' 無塵清潔海綿擦拭製程 Chamber，清除鬆動的沉積物或碎屑。視需要繼續在去離子水容器內重新沾濕 '+m[2]+' 無塵清潔海綿。';
 if((m=t.match(/^As (ScrubDISK[®™]?) loads up with deposition, pull and twist (ScrubDISK[®™]?) across (UltraSOLV[®™]?) Sponge to unload (ScrubDISK[®™]?) \(See Fig\.? (\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?)*)\) and then rinse (UltraSOLV[®™]?) Sponge as in step (\d+)[.]?$/iu))){
  return m[1]+' 研磨圓片沾上沉積物時，將 '+m[2]+' 研磨圓片沿 '+m[3]+' 無塵清潔海綿的表面拉動並旋轉，清掉 '+m[4]+' 上的沉積物（見圖 '+formatFigures(m[5])+'），再依步驟 '+m[7]+' 沖洗 '+m[6]+' 無塵清潔海綿。';
 }
 if((m=t.match(/^Return (UltraSOLV[®™]?) Sponge and (Diamond ScrubPAD[®™]?) to container of DI water periodically to help keep products moist[.]?$/iu)))
  return '定期將 '+m[1]+' 無塵清潔海綿與鑽石研磨墊（'+m[2]+'）放回去離子水容器，以維持兩者濕潤。';
 if(/^ENSURE NOT TO PUT EXCESSIVE DI WATER ON CHAMBER BODY, JUST ENOUGH TO KEEP SCRUBBED AREA MOIST[.]?$/iu.test(t))
  return '切勿在 Chamber 本體上使用過多去離子水，只需讓刷洗區域保持濕潤。';
 if((m=t.match(/^Continue to repeat process throughout entire chamber until all deposition is removed\. It is important to keep the (ScrubPAD[®™]?) and chamber moist with DI water during clean[.]?$/iu)))
  return '繼續重複此流程，直到整個 Chamber 的沉積物全部清除。清潔期間，務必使用去離子水讓 '+m[1]+' 研磨墊與 Chamber 保持濕潤。';
 if((m=t.match(/^Wipe down all shields and spare parts using additional IPA dampened (HT\d+[A-Z0-9-]*) (MiraWIPES?[®™]?) before replacing into chamber[.]?$/iu)))
  return '將所有遮罩及備用零件裝回 Chamber 前，另用異丙醇（IPA）沾濕的 '+m[1]+' '+m[2]+' 高纖無塵布全部擦拭一遍。';
 if((m=t.match(/^THE USE OF (HT\d+[A-Z0-9-]*) (MiraWIPES?[®™]?) DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLES?[.]?$/iu)))
  return '在程序最後一道擦拭中使用 '+m[1]+' '+m[2]+' 高纖無塵布，是有效去除微粒的關鍵步驟。';
 const wholeComparison=t.match(/^Figure below shows how much more deposition the Foamtec International (MiraWIPE[®™]?) can remove from a critical surface compared to the standard fab wiper, making the (MiraWIPE[®™]?) FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure \(See Fig\.? (\d+[a-z]?) & (\d+[a-z]?)\)$/iu);
 if(wholeComparison&&ctx?.prev==='NOTE:'&&wholeComparison[3]!==wholeComparison[4]&&ctx.next?.startsWith('Fig '+wholeComparison[3]+':')&&ctx.next2?.startsWith('Fig '+wholeComparison[4]+':')&&/fab wiper/iu.test(ctx.next)&&/MiraWIPES?/iu.test(ctx.next2)){
  const relation=miraWipeComparison(t.replace(/ \(See Fig\.? \d+[a-z]? & \d+[a-z]?\)$/iu,''));
  if(relation)return miraWipeComparisonText({...relation,maker:'豐美國際'}).replace(/。$/u,'')+'（見圖 '+wholeComparison[3]+'、'+wholeComparison[4]+'）。';
 }
 if((m=t.match(/^THE USE OF THE (HT\d+[A-Z0-9-]* UltraSOLV[®™]?) FOAM WIPER WILL GREATLY REDUCE BACKSIDE PARTICLE PROBLEMS \(SEE FIG (\d+[a-z]?)\)$/iu))&&ctx?.prev==='NOTE:'&&ctx.next?.includes(m[1])&&ctx.next2?.startsWith('Fig '+m[2]+':')&&ctx.next2.includes(m[1]))return '使用 '+m[1]+' 泡棉擦拭布可大幅減少背面微粒問題（見圖 '+m[2]+'）。';
 if((m=t.match(comparison))&&hit(ctx?.next,comparisonEnd))
  return '下圖顯示，與廠內一般擦拭布相比，豐美泰克國際（'+m[1]+'）的 '+m[2]+' 高纖無塵布能從關鍵表面清除更多沉積物，因此使用 '+m[3]+' 高纖無塵布進行最後一道擦拭，是最重要的';
 if((m=t.match(comparisonEnd))&&hit(ctx?.prev,comparison))
  return '保養步驟（見圖 '+formatFigures(m[1])+'）。';
 if((m=t.match(new RegExp('^'+figurePrefix+'Loaded (Diamond ScrubPAD[®™]?)$','iu')))&&m[1]&&
  hit(ctx?.prev,/^Fig(?:ure)?\.?\s+\d+[a-z]?:\s*Clean & unloaded Diamond ScrubPAD[®™]?$/iu)&&
  hit(ctx?.prev2,/^Fig(?:ure)?\.?\s+\d+[a-z]?:\s*Unloading Diamond ScrubPAD[®™]? onto UltraSOLV[®™]? Sponge$/iu))
  return '圖 '+m[1]+'：已沾上殘留物的鑽石研磨墊（'+m[2]+'）。';
 if(/^EXCESSIVE VOC SOLVENT USED ON PHOTO CLEANTRACK PM CAN LEAD TO PROCESS ISSUES CAUSED BY HAZE ON STEPPER\/SCANNER LENS - IMPACTING YIELD[.]?$/iu.test(t))
  return 'PHOTO CLEANTRACK 保養時使用過量 VOC 溶劑，可能因步進式曝光機／掃描式曝光機鏡頭產生霧狀污染而引發製程問題，影響良率。';
 if(/^USE OF HYDROGEN PEROXIDE \(H2O2\) CAUSES A VARIETY OF ENVIRONMENTAL, HEALTH, AND SAFETY CONCERNS\. CAN CAUSE PROLONGED PUMP DOWN TIMES AND HIGH VOLTAGE ARCING\. BREATHING APPARATUS AND FULL ACID PPE IS RECOMMENDED WHILE SCRUBBING WITH H2O2\. SCRUBBING WHILE USING H2O2 INCREASES THE RISK OF FIRES AND\/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE[.]?$/iu.test(t))
  return '使用雙氧水（H2O2）會引發多種環境、健康及安全疑慮，可能使抽真空時間延長並產生高壓電弧。使用 H2O2 刷洗時，建議配戴呼吸防護裝備及完整耐酸個人防護用品（PPE）。使用 H2O2 刷洗會增加火災及／或釋出危險化學煙霧的風險，可能造成人員受傷及財物損害。';
 return null;
}
