import {translationIssues} from '../../src/translation-quality.mjs';
// Fictional instructions solely for offline model comparison. Never manual data.
export const examples=Object.freeze([
 {id:'negation',source:'Do not rotate the orange alignment knob until the indicator turns green.',reference:'指示燈變綠之前，不得旋轉橘色校準旋鈕。',required:[/不[得可]|禁止|勿/u,/旋轉|轉動/u,/橘|橙/u,/校準|對準/u,/旋鈕/u,/指示燈/u,/綠/u,/之前|直到|待/u]},
 {id:'condition',source:'If the seal is torn, replace it before restarting the test fixture.',reference:'若密封件破損，須先更換，再重新啟動測試治具。',required:[/若|如果|如有|倘/u,/密封/u,/破損|破裂|撕裂/u,/更換|替換/u,/重新啟動|重啟/u,/治具|夾具|測試裝置/u,/之前|再|先/u]},
 {id:'numbers',source:'Wait 7 minutes, then verify that the gap is 0.35 mm, not 0.53 mm.',reference:'等待 7 分鐘，然後確認間隙為 0.35 mm，而不是 0.53 mm。',required:[/等待|等候/u,/分鐘/u,/確認|驗證|核對/u,/間隙|間距/u,/而非|不是|而不/u],literals:['0.35','0.53']},
 {id:'sequence',source:'Wipe the blue plate, scrub the stained region, then wipe the plate again.',reference:'擦拭藍色板件，刷洗有污漬的區域，然後再次擦拭板件。',required:[/擦拭|擦/u,/藍/u,/板/u,/刷洗|刷/u,/污漬|污垢|斑/u,/再|再次/u],ordered:[/擦/u,/刷/u,/擦/u]},
 {id:'technical-domain',source:'Remove photoresist from the sample without scratching the wafer.',reference:'移除樣品上的光阻，不得刮傷晶圓。',required:[/去除|移除|清除/u,/光阻/u,/樣品/u,/不|勿|避免/u,/刮傷|刮擦|划傷|劃傷/u,/晶圓/u]},
 {id:'identifier',source:'Connect cable ZX-104 to port Q-17 only after the power indicator is off.',reference:'電源指示燈熄滅後，才可將 ZX-104 纜線接到 Q-17 連接埠。',required:[/接/u,/纜線|電纜|線/u,/連接埠|接口|端口/u,/電源/u,/指示燈/u,/熄滅|關閉/u,/之後|後|才/u],literals:['ZX-104','Q-17']},
 {id:'mandatory',source:'Both screws must be installed; the cover must not be left loose.',reference:'必須裝上兩顆螺絲；外蓋不得鬆動。',required:[/兩|二|2/u,/螺絲|螺釘/u,/必須|務必|須/u,/裝/u,/蓋/u,/不[得可]|勿|禁止/u,/鬆/u]},
 {id:'control-state',source:'After inspection, set the test controller to BYPASS only if the sample is dry.',reference:'檢查後，僅在樣品乾燥時才將測試控制器設為 BYPASS。',required:[/檢查|檢驗/u,/控制器/u,/設定|設為|設置|切換/u,/僅|只有|才/u,/樣品/u,/乾燥|乾/u],literals:['BYPASS']}
]);
export function score(example,target){
 const text=typeof target==='string'?target.trim():'';
 const issues=translationIssues(example.source,text,true);
 const missing=example.required.flatMap((pattern,i)=>pattern.test(text)?[]:[i]);
 const missingLiterals=(example.literals??[]).filter(literal=>!text.includes(literal));
 let cursor=0, sequence=true;
 for(const rule of example.ordered??[]){const m=rule.exec(text.slice(cursor));if(!m){sequence=false;break;}cursor+=m.index+m[0].length;}
 const numericTokens=value=>value.normalize('NFKC').match(/\d+(?:\.\d+)?/gu)??[];
 const orderedNumbers=JSON.stringify(numericTokens(example.source))===JSON.stringify(numericTokens(text));
 const han=/\p{Script=Han}/u.test(text), unchanged=text===example.source;
 const screenPassed=han&&!unchanged&&!issues.length&&!missing.length&&!missingLiterals.length&&sequence&&orderedNumbers;
 return {screenPassed,han,unchanged,issues,missing,missingLiterals,sequence,orderedNumbers,semanticApproval:false};
}
