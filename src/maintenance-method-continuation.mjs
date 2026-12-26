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
 return null;
}
