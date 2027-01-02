// Shared, compositional maintenance readings. Match the complete printed
// clause, not a document or filename. Unknown objects, qualifiers and
// unfinished clauses stay on the ordinary whole-source path.
const norm=s=>s.trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
const parts=new Map([['pump port','幫浦接口'],['isolation valve','隔離閥'],['vat valve','VAT 閥'],['process chamber','製程 Chamber']]);
const chamber=(raw)=>{
 const key=raw.toLowerCase().replace(/®$/u,'');
 if(key==='degas')return '除氣';
 if(key==='metal etch')return '金屬蝕刻';
 if(key==='oxide etch')return '氧化層蝕刻';
 if(key==='poly etch')return '多晶矽蝕刻';
 if(key==='process')return '製程';
 if(/^TxZ®?$/iu.test(raw))return raw;
 return null;
};
const sponge=raw=>'無塵清潔海綿（'+raw+'）';
export function readMaintenanceMethodContinuation(source){
 if(typeof source!=='string'||source.length>500||source.includes('\ufffd'))return null;
 const t=norm(source);
 // Shared supplier outcome, not a cleaning command. Preserve both named
 // consumables, including a printed trademark, and their stated purpose.
 let m=t.match(/^(MiraWIPES[®™]?)(?: and (MiraSWABS[®™]?))? are the key steps? for defect reduction and improv(?:e|ed|ing) tool recovery$/iu);
 if(m)return '使用高纖無塵布（'+m[1]+'）'+(m[2]?'及清潔棒（'+m[2]+'）':'')+'，是減少缺陷並改善復機的關鍵步驟。';
 m=t.match(/^Repeat the same process to clean the (pump port|isolation valve|VAT valve|process chamber)$/iu);
 if(m)return '重複相同的清潔流程，清潔'+parts.get(m[1].toLowerCase())+'。';
 // The printed prior-step numbers are the reference, not a new decision.
 m=t.match(/^Continue to scrub remaining areas of (TxZ[®™]?|Degas|Metal Etch|Oxide Etch|Poly Etch|Process) Chamber using (?:the )?same technique described in steps? (\d{1,3})( & | and )(\d{1,3})$/iu);
 if(m){const c=chamber(m[1]);if(c)return '依照步驟 '+m[2]+' 與 '+m[4]+' 所述的相同手法，繼續刷洗'+c+' Chamber 的其餘區域。';}
 m=t.match(/^Using (?:the )?same technique, wipe the inside of the (VAT valve|isolation valve|process chamber) with (?:the )?((?:HT4754 )?UltraSOLV[®™]? Sponge)$/iu);
 if(m)return '沿用相同手法，使用'+sponge(m[2])+'擦拭'+parts.get(m[1].toLowerCase())+'內部。';
 m=t.match(/^When cleaning of the (Degas) Heater is complete, move on to scrubbing the (upper|lower) region of the (Degas) Chamber walls using (?:the )?same technique$/iu);
 if(m)return '完成'+chamber(m[1])+'加熱器的清潔後，使用相同手法，接著刷洗'+chamber(m[3])+' Chamber 內壁的'+(m[2].toLowerCase()==='upper'?'上方':'下方')+'區域。';
 // Refreshing DI water and rinsing the sponge are separate actions. Never
 // replace the liquid with an unspecified solvent or infer a missing item.
 m=t.match(/^When finished with (?:the )?scrub portion of PM, replace DI water with fresh DI water and rinse[- ]out (UltraSOLV[®™]? Sponge) in fresh DI water$/iu);
 if(m)return '完成保養的刷洗階段後，將去離子水換成新的去離子水，再用新的去離子水沖洗'+sponge(m[1])+'。';
 m=t.match(/^Replace (?:the )?(small bucket) of DI water with fresh DI water and proceed to rinse out (HT4754 UltraSOLV[®™]? Sponge) to prep(?:are)? the (VAT valve|isolation valve) for (?:the )?Final IPA Wipe Procedure$/iu);
 if(m)return '將小桶中的去離子水換成新的去離子水，接著沖洗'+sponge(m[2])+'，為'+parts.get(m[3].toLowerCase())+'的最終 IPA 擦拭流程做好準備。';
 m=t.match(/^Replace (?:the )?container with fresh DI water after completing half of (Metal Etch|Oxide Etch|Poly Etch) Chamber scrub$/iu);
 if(m)return '完成'+chamber(m[1])+' Chamber 一半的刷洗工作後，將容器中的水換成新的去離子水。';
 // Exact quantitative supplier summary. All materials/amounts are
 // independently named, in printed order; an unknown item is not dropped.
 m=t.match(/^(\d{1,3})(\+)? hours using DI water (?:&|and) IPA with (\d{1,4})(\+)? wipes$/iu);
 if(m)return '作業時間 '+m[1]+' 小時'+(m[2]?'以上':'')+'，使用去離子水（DI Water）、異丙醇（IPA）及 '+m[3]+' 片'+(m[4]?'以上':'')+'的擦拭布。';
 m=t.match(/^(\d{1,3})(\+)? hours, (one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}) techs?, using (ScotchBrite[®™]?), DI water, (\d{1,4})(\+)? wipes (?:&|and) IPA$/iu);
 if(m){const count=new Map([['one','一'],['two','兩'],['three','三'],['four','四'],['five','五'],['six','六'],['seven','七'],['eight','八'],['nine','九'],['ten','十']]).get(m[3].toLowerCase())??m[3];return m[1]+' 小時'+(m[2]?'以上':'')+'、'+count+'名技術員，使用 '+m[4]+' 研磨布、去離子水、'+m[5]+' 片'+(m[6]?'以上':'')+'擦拭布及異丙醇（IPA）。';}
 // Completed hard-to-reach wipe -> saturate a named wiper -> final wipe
 // on the named component, preserving the exact figure reference.
 m=t.match(/^When wiping hard to reach areas with (MiraSWABS?[®™]?) is complete, saturate (a )?(MiraWIPES?[®™]?) with IPA and perform a FINAL WIPE PROCEDURE of the (hot plate|cool ring|process chamber|VAT valve) \(See Fig (\d{1,3}[a-z]?)\)$/iu);
 if(m){const obj=new Map([['hot plate','加熱板'],['cool ring','冷卻環'],['process chamber','製程腔室'],['vat valve','VAT 閥門']]).get(m[4].toLowerCase());if(obj)return '完成使用 '+m[1]+' 無塵棉棒擦拭難以觸及的區域後，用異丙醇（IPA）充分浸濕'+(m[2]?'一片 ':' ')+m[3]+' 高纖無塵布，執行'+obj+'最終擦拭程序（見圖 '+m[5]+'）。';}
 // Incomplete or partial native fragments cannot match the closed pair of
 // successive operations. Preserve same technique and explicit later end.
 m=t.match(/^When finished with (turbo pump chamber|process chamber|isolation valve), wipe down with (HT\d+[A-Z]? MiraWIPES?[®™]?) and IPA, using same technique\. Return to other end of (process chamber|turbo pump chamber) to perform FINAL WIPE PROCEDURE$/iu);
 if(m){const obj=new Map([['turbo pump chamber','渦輪幫浦腔室'],['process chamber','製程腔室'],['isolation valve','隔離閥']]);return '完成'+obj.get(m[1].toLowerCase())+'的作業後，沿用相同手法，使用 '+m[2]+' 高纖無塵布與異丙醇（IPA）擦拭。回到'+obj.get(m[3].toLowerCase())+'另一端執行最終擦拭程序。';}
 // A prior named wiper missed a real narrow area; the next operation uses
 // a different actual swab and must reach those areas and normally missed
 // sites. A passive omission is not a prohibition or absolute inability.
 m=t.match(/^Use (HT\d+[A-Z]? UltraSOLV[®™]? Foam Swabs), dampened with IPA, and swab out all the tight areas that were not reached with the (HT\d+[A-Z]? MiraWIPES?[®™]?)\. This is very critical as you will need to reach all areas not normally wiped with a standard fab wiper$/iu);
 if(m)return '用異丙醇（IPA）沾濕 '+m[1].replace(/ Foam Swabs$/iu,' 泡棉棉棒')+'，擦拭 '+m[2]+' 高纖無塵布未觸及的所有狹窄區域。這一步非常重要，因為必須觸及一般晶圓廠擦拭布平時未擦拭的所有區域。';
 return null;
}
