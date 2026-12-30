// Shared complete authored supplier/abrasive roles. Never rewrite a logo,
// manufacturer token inside a product ID, or an unrelated numeric string.
const title=/^Standard Operating Procedure \(SOP\) for Preventive Maintenance and Wet Cleaning of (TEL OXS[®™]?) Modules$/u;
const objective=/^To provide a detailed preventive maintenance \(PM\) procedure for Tokyo Electron Limited Oxide Etch Systems \(TEL OXS\) tools, focusing on vacuum chamber cleaning to enhance tool uptime, first-pass recovery rates, and particle performance using Foamtec's vacuum chamber cleaning products\.$/iu;
const table=/^Model: (TEL OXS ETCH) Process Residue: Process-induced residue from etch process Vacuum Chamber Component: Electrostatic Chuck \(ESC\) FoamTec PM Kit Components:$/iu;
const abrasive=/^Place (HT\d{4,8}(?:-\d+)? UltraSOLV[®™]?) Sponge and (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (\d{2,4}) Diamond Grit (ScrubPAD[®™]?) in a container of DI water\. \(See Fig\.? (\d+)\)$/iu;
const materialList=/^Foamtec products,\s*DI water,\s*(MiraWIPES?[®™]?)\s*,?\s+and\s+IPA$/iu;
const finalWipe=/^THE USE OF (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraWIPES[®™]?) DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM IMPLANT DECEL COLUMN$/u;
const normal=x=>typeof x==='string'?x.trim().replace(/\s+/gu,' '):'';
export function readReviewedSupplierMaintenanceRole(source,lines=[]){
 const t=normal(source),m=t.match(abrasive);
 if(m)return '將 '+m[1]+' 無塵清潔海綿及 '+m[2]+' '+m[3]+' Grit 鑽石研磨墊（Diamond '+m[4]+'）放入盛有去離子水的容器中（見圖 '+m[5]+'）。';
 const list=t.match(materialList);if(list)return '豐美國際產品、去離子水、'+list[1]+' 高纖無塵布、異丙醇（IPA）';
 const h=t.match(title);if(h)return h[1]+' 模組預防性保養及濕式清潔標準作業程序（SOP）';
 if(objective.test(t))return '本文件旨在提供 Tokyo Electron Limited 氧化層蝕刻系統（TEL OXS）機台的詳細預防性保養（PM）程序，重點為使用豐美國際的真空腔室清潔產品清潔真空腔室，以提升機台稼動時間、首次復機成功率及微粒表現。';
 const row=t.match(table);if(row)return '機型：'+row[1]+'\n製程殘留物：蝕刻製程產生的殘留物\n真空腔室部件：靜電吸盤（ESC）\n豐美國際保養套件零組件：';
 if(t==='Objective'&&Array.isArray(lines)){const i=lines.indexOf(source);if(i>0&&lines.lastIndexOf(source)===i&&title.test(normal(lines[i-1]))&&objective.test(normal(lines[i+1])))return '目的';}
 const w=t.match(finalWipe);if(w&&Array.isArray(lines)){const i=lines.indexOf(source);if(i>0&&lines.lastIndexOf(source)===i&&/^IMPORTANT NOTE:?$/u.test(normal(lines[i-1]))&&/^NOTE:$/u.test(normal(lines[i+1])))return '在最終擦拭程序中使用 '+w[1]+' 高纖無塵布，是有效去除植入設備減速柱上微粒缺陷的關鍵步驟。';}
 return null;
}
// Called by the current terminology projector only where no user override
// applies. These exact whole roles have no out-of-context word substitution.
export function projectReviewedSupplierMaintenanceRole(source,target,{lines=[]}={}){
 const exact=readReviewedSupplierMaintenanceRole(source,lines);
 if(!exact||typeof target!=='string')return target;
 // Current original material identity and authorial sentence must match;
 // only the exact retained generic legacy target forms are amended.
 const list=normal(source).match(materialList);
 if(list&&target==='Foamtec 產品、去離子水、'+list[1]+' 高纖無塵布、異丙醇（IPA）')return exact;
 if(abrasive.test(normal(source))&&/\b\d+ Diamond Grit ScrubPAD\b/u.test(target)&&/鑽石研磨墊放入盛有去離子水的容器中/u.test(target))return exact;
 if(objective.test(normal(source))&&target.includes('使用 Foamtec 真空腔室清潔產品'))return exact;
 if(table.test(normal(source))&&target.includes('FoamTec PM 套件部件：')&&target.includes('靜電吸盤（ESC）'))return exact;
 return target;
}
