// Fully specified maintenance headings and closed operations. The caller
// must hold the intact source (or an independently reconstructed source).
// These are role grammars, not repairs of U+FFFD or file/page-specific maps.
const headingLabels=new Map([['objective','目的'],['preparation','準備工作'],['cleaning process','清潔流程'],['initial setup','前置準備']]);
export function recoveredMaintenanceReading(source){
 if(typeof source!=='string'||source.length>550||source.includes('\ufffd'))return null;
 const text=source.trim().replace(/\s+/gu,' ');
 let m=text.match(/^(\d{1,2}(?:\.\d{1,2}){1,3}) (Objective|Preparation|Cleaning Process|Initial Setup)(?: \((Continued)\))?(:)?$/iu);
 if(m)return {role:'heading',text:m[1]+' '+headingLabels.get(m[2].toLowerCase())+(m[3]?'（續）':'')+(m[4]?'：':'')};
 m=text.match(/^Application Note for Vacuum Chamber Prevent(?:a)?tive Maintenance \(PM\) Procedure$/iu);
 if(m)return {role:'heading',text:'真空 Chamber 預防保養（PM）流程應用說明'};
 m=text.match(/^Vacuum Chamber Preventive Maintenance Procedure to Wet Clean (\*?TEL OXS[®™]?) Modules$/u);
 if(m)return {role:'heading',text:m[1]+' 模組的真空 Chamber 濕式清潔預防保養流程'};
 // A complete explicit removal/time/material action. Preserve printed
 // ranges, quantity, ESC identity and the original consumable name.
 m=text.match(/^Deposition Removal: After (\d{1,3} (?:mins?|minutes?)) to (\d{1,3} hours?), remove the (ESC) cover and use the (\d{1,3}) (MiraSATS?[®™]?) to clean any loosened deposition from the (ESC)\.$/iu);
 if(m&&m[3]===m[6])return {role:'operation',text:'清除沉積物：等待 '+m[1]+' 至 '+m[2]+' 後，取下 '+m[3]+' 上蓋，使用 '+m[4]+' 張 '+m[5]+' 擦拭布清除 '+m[6]+' 上已鬆脫的沉積物。'};
 // Both independently printed directions must be retained, never inferred.
 m=text.match(/^Load Lock Area Cleaning: Wipedown load lock area with a (MiraSAT[®™]?) \((HT5790S100)\) using proper (HPM) wiping techniques, (top-to-bottom|bottom-to-top), (back-to-front|front-to-back)\.$/u);
 if(m)return {role:'operation',text:'裝卸載鎖腔區域清潔：使用 '+m[1]+' 擦拭布（'+m[2]+'），依照正確的 '+m[3]+' 擦拭手法，'+(m[4]==='top-to-bottom'?'由上到下':'由下到上')+'、'+(m[5]==='back-to-front'?'由後到前':'由前到後')+'擦拭裝卸載鎖腔區域。'};
 return null;
}
