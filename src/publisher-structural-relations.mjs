// Source section labels and bounded split objectives. Names/identifiers are
// read from the printed source; descriptive equipment words stay Chinese.
const headers=new Map([
 ['AMAT 5500 TXZ®* CHAMBER','AMAT 5500 TXZ®* 腔室'],
 ['AMAT Quantum® X Process Chamber','AMAT Quantum® X 製程腔室'],
 ['METAL ETCH CHAMBER, VAT VALVE, CHAMBER LID AND CHAMBER PARTS','金屬蝕刻腔室、VAT 閥、腔室上蓋及腔室零件'],
 ['METAL ETCH CHAMBER AND CHAMBER LID','金屬蝕刻腔室及腔室上蓋'],
 ['METAL ETCH CHAMBER CLEAN:','金屬蝕刻腔室清潔：'],
 ['METAL ETCH CHAMBER PM PROCEDURE (CONT’D):','金屬蝕刻腔室保養程序（續）：'],
 ['Standard Operating Procedure (SOP) for Preventive Maintenance Cleaning Procedure for AMAT PVD TxZ Chamber','AMAT PVD TxZ 腔室預防性保養清潔標準作業程序（SOP）'],
 ['Standard Operating Procedure (SOP) for Preventive Maintenance and Wet Cleaning of TEL OXS® Modules Objective','TEL OXS® 模組預防性保養及濕式清潔標準作業程序（SOP）目的'],
]);
const telParts={'COATER':'塗佈機','DEVELOPER':'顯影機','BAKE OVEN STACK':'烘箱堆疊模組','PRA ROBOT HANDLER':'PRA 機械手臂搬送模組'};
export function readPublisherStructuralRelation(t,ctx){if(!ctx)return null;let m;
 if(headers.has(t))return headers.get(t);
 // Benefits of a maintenance method, never employee compensation/welfare.
 if(/^BENEFITS:?$/iu.test(t)&&/^New Procedure:$/iu.test(ctx.prev2??'')&&
  /\b(?:chamber|ScrubPAD|ScrubBELT|UltraSOLV|MiraWIPES?|DI water|IPA)\b/iu.test(ctx.prev??'')&&
  /\b(?:remove|reduce|improve|eliminate)\b/iu.test((ctx.next??'')+' '+(ctx.next2??''))&&
  /\b(?:by[- ]products?|deposition|residue|particles?|tool recovery|chamber|contamination)\b/iu.test((ctx.next??'')+' '+(ctx.next2??'')))
  return '優點'+(t.endsWith(':')?'：':'');
 // Preserve the positive/negative distinction in old/new in-place cleaning
 // capability fields, scoped to an independently neighboring equipment row.
 if((m=t.match(/^Currently (NOT ABLE to|UNABLE to|CANNOT|ABLE to|CAN) effectively clean in place[.]?$/iu))&&
  /^(?:Old|New) Procedure:$/iu.test(ctx.prev??'')&&(ctx.near??[]).some(v=>/\b(?:vacuum chamber|pendulum valve|VAT valve|etch(?:ing)? (?:tool|chamber)|PM kit)\b/iu.test(v)))
  return '目前'+(/^(?:NOT ABLE|UNABLE|CANNOT)/iu.test(m[1])?'無法':'可以')+'有效進行原位清潔。';
 if((m=t.match(/^(www\.foamtecintlwcc\.com )?(AMAT 5500 TXZ®\*) CHAMBER PM PROCEDURE( \(CONT’D\))?:$/u)))return (m[1]??'')+m[2]+' 腔室保養程序'+(m[3]?'（續）':'')+'：';
 if((m=t.match(/^(AMAT 5500 TXZ®\*) CHAMBER SUPER CLEAN PM PROCEDURE(:)?$/u)))return m[1]+' 腔室深度清潔保養程序'+(m[2]?'：':'');
 if(t==='Metal Etch Chamber – Pre-Clean'&&ctx.next==='Metal Etch Chamber – Post-Clean')return '金屬蝕刻腔室－清潔前';
 if(t==='Metal Etch Chamber – Post-Clean'&&ctx.prev==='Metal Etch Chamber – Pre-Clean')return '金屬蝕刻腔室－清潔後';
 if(t==='METAL ETCH CHAMBER AFTER'&&ctx.prev==='METAL ETCH CHAMBER BEFORE')return '金屬蝕刻腔室清潔後';
 if(t==='COMPLETED DEGAS CHAMBER SCRUB'&&/^Close Degas Chamber and bring it back to production using AMAT[’']s recommended recovery procedure$/iu.test(ctx.prev??'')&&/^\*Endura[®™]? is a registered trademark of Applied Materials, Inc\.$/iu.test(ctx.next??''))return 'Degas 腔室刷洗完成';
 if((m=t.match(/^(TEL Lithius Clean Track) – (COATER|DEVELOPER|BAKE OVEN STACK|PRA ROBOT HANDLER) PM:$/u)))return m[1]+'－'+telParts[m[2]]+'保養：';
 if((m=t.match(/^(TEL Lithius Cleantrack) (Developer PM|BakeOven Stack PM|Exterior Clean) uses (MiraWIPE) lightly dampened with DI Water only\. Please view video link on how to properly lightly dampen (25pk) (MiraWIPE) with DI Water[.]$/u))){const task={'Developer PM':'顯影機保養','BakeOven Stack PM':'烘箱堆疊模組保養','Exterior Clean':'外部清潔'}[m[2]];return m[1]+' '+task+'只使用去離子水稍微沾濕的 '+m[3]+' 高纖無塵布。請觀看影片連結，了解如何正確使用去離子水將 '+m[4]+' '+m[5]+' 高纖無塵布稍微沾濕。';}
 if(/^TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM DEGAS CHAMBER$/u.test(t))return '有效清除 Degas 腔室內造成粒子缺陷的微粒。';
 if((m=t.match(/^TO EFFECTIVELY REMOVE THE DEPOSITION ON THE EDGE OF THE (APPLIED MATERIALS®\* PRODUCER®) HEATER ASSEMBLY IN A TIMELY MANNER IMPROVING WAFER UNIFORMITY$/u)))return '及時有效去除 '+m[1]+' 加熱器總成邊緣的沉積物，以改善晶圓均勻性。';
 if(t==='AMAT QUANTUM® X HIGH CURRENT PROCESSED INDUCED RESIDUE PROCESS CHAMBER'&&ctx.prev==='Vacuum Chamber Components:'&&ctx.next==='Old Procedure:')return 'AMAT QUANTUM® X 高電流製程腔室的製程殘留物。';
 const objective='TO EFFECTIVELY REMOVE POLYMER ON ESC AND OXIDE RESIDUES ON CHAMBER WALL IN A TIMELY MANNER WHILE MINIMIZING PARTICLE ISSUES AND IMPROVING TOOL';
 if(t===objective&&ctx.prev==='OBJECTIVE:'&&ctx.next==='PERFORMANCE'&&ctx.next2==='Vacuum Chamber:')return '及時有效去除 ESC 上的聚合物與腔室壁面上的氧化物殘留，並盡量減少粒子問題及提升機台';
 if(t==='PERFORMANCE'&&ctx.prev===objective&&ctx.prev2==='OBJECTIVE:'&&ctx.next==='Vacuum Chamber:')return '效能。';
 const profiler='Standard operating procedure for the KLA P-7 Contact Profiler. The KLA P-7 is a stylus contact profiler capable of measuring up to 150 mm scan lengths and sub- 10 nm step heights. The stylus has a 2 μm tip radius and 60° bevel. This system is ideal for measuring thin film step heights, surface roughness, and etch depths. It is not ideal for exceptionally soft substrates (as the stylus may damage the sample), step heights over 440 μm (as this will damage the stylus), and step';
 const tail='heights where the feature width is smaller than 2 μm (as the stylus will not fit into the feature).';
 if(t===profiler&&ctx.prev==='Purpose'&&ctx.next===tail&&ctx.next2==='Scope')return 'KLA P-7 接觸式輪廓儀標準作業程序。KLA P-7 是探針接觸式輪廓儀，可測量最長 150 mm 的掃描長度及低於 10 nm 的階差高度。探針尖端半徑為 2 μm、倒角為 60°。此系統適合測量薄膜階差高度、表面粗糙度及蝕刻深度。不建議用於極軟基材（探針可能損壞樣品）、超過 440 μm 的階差高度（會損壞探針），以及';
 if(t===tail&&ctx.prev===profiler&&ctx.prev2==='Purpose'&&ctx.next==='Scope')return '特徵寬度小於 2 μm 的階差高度（探針無法進入該特徵）。';
 return null;
}
