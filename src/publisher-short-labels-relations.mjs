// Closed semantic labels from equipment manuals; no fragment completion by
// guessing, no generic Load/Unload outside the actual workpiece context.
const names=new Map([
 ['TO WET CLEAN AMAT CENTURA®* 200MM HDP DOME','濕式清潔 AMAT CENTURA®* 200MM HDP 圓頂'],
 ['APPLIED MATERIALS®* 200MM HDP CHAMBER','APPLIED MATERIALS®* 200MM HDP 腔室'],
 ['PROCESS INDUCED RESIDUE FROM HDP/CVD PROCESS','HDP/CVD 製程產生的殘留物'],
 ['Interval: 30,000 wafers','間隔：30,000 片晶圓'],
 ['TUNGSTEN AND OXIDE SLURRY CLEAN','鎢與氧化物研磨液清潔'],
 ['CMP EQUIPMENT','CMP 設備'],
 ['Why risk the dangers of using Scotch-Brite™?','為何要承擔使用 Scotch-Brite™ 清潔用品的風險？'],
 ['Scotch-Brite™* Residual','Scotch-Brite™* 清潔用品殘留物'],
 ['Diamond ScrubPAD Residual','Diamond ScrubPAD 鑽石研磨墊殘留物'],
 ['TUNGSTEN SLURRY CLEAN:','鎢研磨液清潔：'],
 ['Clean CMP Part','已清潔的 CMP 零件'],
 ['OXIDE SLURRY CLEAN:','氧化物研磨液清潔：'],
 ['LEXAN PANEL CLEAN:','LEXAN 面板清潔：'],
 ['CMP Lexan Panel Coated With Slurry','覆有研磨液的 CMP Lexan 面板'],
 ['Clean Lexan Panel','已清潔的 Lexan 面板'],
 ['AMAT ENDURA® Degas Chamber PM','AMAT ENDURA® Degas 腔室保養'],
 ['AMAT ENDURA®* DEGAS CHAMBER PM (CONT’D):','AMAT ENDURA®* Degas 腔室保養（續）：'],
 ['MUST USE HT5790S MiraWIPES','務必使用 HT5790S MiraWIPES 高纖無塵布'],
 ['CHAMBER, COMPONENTS SURFACES','腔室及零件表面'],
 ['AMAT P5000 CVD CHAMBER','AMAT P5000 CVD 腔室'],
 ['MiraWIPE® Wiper','MiraWIPE® 高纖無塵布'],
 ['HT1700 and HT1701','HT1700 及 HT1701'],
 ['APPLICATION NOTE *AMAT PRODUCER®','應用說明 *AMAT PRODUCER®'],
 ['*AMAT Producer® SE - RPS:','*AMAT Producer® SE－遠端電漿源（RPS）：'],
 ['*AMAT Producer® – Schedule PM:','*AMAT Producer®－排定保養：'],
 ['Remove the top cover from the RPS unit.','拆下 RPS 裝置的上蓋。'],
 ['• FTPEN-1: ScrubWRIGHT® Pen','• FTPEN-1：ScrubWRIGHT® 清潔研磨筆'],
 ['• DI Water (Cleanroom grade)','• 去離子水（無塵室等級）'],
 ['IMPLANT AMAT QUANTUM®* X','離子植入設備 AMAT QUANTUM®* X'],
 ['CHAMBER, EXIT AND ENTRY PORTS','腔室、出口及入口孔'],
 ['Cleanroom wipers and ScotchBrite®','無塵室擦拭布及 ScotchBrite® 清潔用品'],
 ['BUFFER LID','Buffer 上蓋'],
 ['AMAT XGEN 300 CVD POLY CHAMBER FINAL WIPE:','AMAT XGEN 300 CVD 多晶矽腔室最終擦拭：'],
 ['LAM 490 AUTO ETCH CHAMBER','LAM 490 AUTO 蝕刻腔室'],
 ['PROCESS CHAMBER AND CERAMIC RING','製程腔室及陶瓷環'],
 ['LAM 2300 EXELAN FLEX OXIDE ETCH CHAMBER','LAM 2300 EXELAN FLEX 氧化物蝕刻腔室'],
 ['CHAMBER, CHAMBER LINERS AND ASSOCIATED PARTS','腔室、腔室內襯及相關零件'],
 ['CHAMBER CLEAN:','腔室清潔：'],
 ['CHAMBER PM: HEAVY DEPOSITION','腔室保養：厚重沉積物'],
 ['CHAMBER, SLIT VALVE, CHUCK AND PARTS','腔室、狹縫閥、吸盤及零件'],
 ['LAM 4520 Oxide ETCH Chamber','LAM 4520 氧化物蝕刻腔室'],
 ['CHAMBER, WAFER CHUCK PARTS','腔室及晶圓吸盤零件'],
 ['CHAMBER BODY AND ASSOCIATED PARTS','腔室本體及相關零件'],
 ['wiping corners and o-ring grooves w/IPA','使用 IPA 擦拭角落及 O-ring 溝槽'],
 ['wiping isolation valve o-ring','擦拭隔離閥 O-ring'],
 ['Scotch-Brite®, IPA, and wipers','Scotch-Brite® 清潔用品、IPA 及擦拭布'],
 ['SUPER CLEAN-2','深度清潔（SUPER CLEAN-2）'],
 ['Step 43: Close and seal chamber lid','步驟 43：關閉並密封腔室上蓋'],
 ['LAM 9600 PTX METAL ETCH CHAMBER CLEAN','LAM 9600 PTX 金屬蝕刻腔室清潔'],
 ['← Reticle Pre-Alignment Marks','← 光罩預對準標記'],
 ['← Reticle Alignment Marks','← 光罩對準標記'],
 ['Defining a Batch and Running a Stepper Job','定義批次並執行步進式曝光機作業'],
 ['FEM (Focus/ Exposure Matrix)','FEM（焦點／曝光矩陣）'],
 ['KLA P-7 Contact Profiler','KLA P-7 接觸式輪廓儀'],
 ['Users must have cleanroom access.','使用者必須具有無塵室進入權限。'],
 ['KLA Tencor P7 Stylus Profilometer Manual','KLA Tencor P7 探針式輪廓儀手冊'],
 ['P5000 PE-CVD SOP','P5000 PE-CVD 標準作業程序（SOP）'],
 ['Load lock pump down','真空裝載室抽真空'],
 ['Chamber A pump down','腔室 A 抽真空'],
 ['Select Put Offline for Maintenance.','選擇 Put Offline for Maintenance（切換離線以進行保養）。'],
 ['COATER/DEVELOPER/BAKEOVEN/WAFER HANDLER','塗佈機／顯影機／烘箱／晶圓搬送裝置'],
 ['COATER/DEVELOPER/BAKE-OVEN/WAFER HANDLER','塗佈機／顯影機／烘箱／晶圓搬送裝置'],
 ['• 1x FTPEN-1 ScrubWRIGHT™ PEN','• 1x FTPEN-1 ScrubWRIGHT™ 清潔研磨筆'],
 ['TEL UNITY 2 DRM CHAMBER','TEL UNITY 2 DRM 腔室'],
 ['CHAMBER WALL','腔室壁面'],
 ['CHAMBER PLATE & WALL ASSEMBLY PM','腔室板件及壁面總成保養'],
 ['CHAMBER REGION','腔室區域'],
 ['CHAMBER CATHODE','腔室陰極'],
 ['Stepper Training','步進式曝光機訓練'],
 ['Choosing a Stepper','選擇步進式曝光機'],
 ['ASML PM Mark','ASML PM 標記'],
 ['Focus Issues','焦點問題'],
 ['KLA Tencor P15 Step Profilometer','KLA Tencor P15 階差輪廓儀'],
 ['Stylus XY','探針 XY'],
 ['Wafer Layout','晶圓配置圖'],
 ['Select Optical and Global Alignment.','選擇 Optical and Global Alignment（光學與全域對準）。'],
 ['Click Selection. A new screen will open.','點選 Selection（選取）。將開啟新畫面。'],
]);
export function readPublisherShortLabelRelation(t,ctx){if(!ctx)return null;let m;
 // Deep clean is a named preventive-maintenance process on this actual
 // equipment cover, not a general adjective or an unrelated brand name.
 if(t==='SUPER CLEAN'&&ctx.prev2==='VACUUM CHAMBER PM TECHNIQUE'&&ctx.next==='OBJECTIVE:'&&
    /^(?:LAM \d{3,5} (?:METAL|OXIDE|POLY) ETCH|AMAT \d{3,5} TXZ[®™*]* CHAMBER)$/iu.test(ctx.prev??'')&&
    (ctx.next2??'').replace(/\*/gu,'').toUpperCase().startsWith('TO PM THE '+ctx.prev.replace(/\*/gu,'').toUpperCase()+' '))
  return '深度清潔';

 if(t==='BEFORE'&&ctx.prev==='AFTER'&&ctx.prev2==='Diamond Grit ScrubPAD'&&ctx.prev3==='CMP POLISHING HEAD CLEAN:')return '清潔前';
 if((m=t.match(/^(QUANTUM® X|QUANTUM–X™) PROCESS CHAMBER (BEFORE|AFTER)$/u))){const counterpart=m[1]+' PROCESS CHAMBER '+(m[2]==='BEFORE'?'AFTER':'BEFORE');if((m[2]==='BEFORE'?ctx.next:ctx.prev)===counterpart)return m[1]+' 製程腔室（清潔'+(m[2]==='BEFORE'?'前':'後')+'）';}
 if(names.has(t))return names.get(t);
 if((m=t.match(/^(Scotch[-]?Brite[®™]\*?)$/u)))return m[1]+' 清潔用品';
 if((m=t.match(/^Depth of Focus (± \d+\.\d+ μm)$/u)))return '焦深 '+m[1];
 if((m=t.match(/^• (Sampling Rate|Speed|Pressure): (.+)$/u))&&{'Sampling Rate':'1 – 2000 Hz',Speed:'2 – 25000 μm/sec',Pressure:'0.5 – 2 mg'}[m[1]]===m[2])return '• '+{'Sampling Rate':'取樣率',Speed:'速度',Pressure:'壓力'}[m[1]]+'：'+m[2];
 if(t==='ScrubCLEAN® Gently Removing CMP Slurry'&&ctx.prev==='CMP Lexan Panel Coated With Slurry'&&ctx.prev2==='FS206 ScrubCLEAN® Sponge'&&ctx.next==='Clean Lexan Panel')return 'ScrubCLEAN® 清潔海綿輕柔去除 CMP 研磨液';
 if(t==='Vacuum inside of the chamber'&&ctx.prev==='Step 1:'&&ctx.prev2==='www.foamtecintlwcc.com AMAT 5500 TXZ®* CHAMBER PM PROCEDURE:'&&ctx.next==='Step 2:'&&/^Keep fluid from the heater well/u.test(ctx.next2??''))return '使用吸塵設備抽除腔室內殘留物';
 if(t==='Re-Issue for Chamber A only'&&ctx.prev==='Rev/Date'&&ctx.prev2==='Originator')return '僅針對腔室 A 重新發行本文件';
 if(t==='Overview'&&ctx.prev==='Stepper Training')return '概覽';
 if(t==='History'&&ctx.near?.includes('Overview'))return '歷史';
 if(t==='Resolution'&&ctx.next==='k1 = 0.8 k1 = 0.6')return '解析度';
 if(t==='Purpose'&&ctx.prev==='KLA P-7 Contact Profiler'&&/^Standard operating procedure for the KLA P-7 Contact Profiler/u.test(ctx.next??''))return '目的';
 if(t==='Scope'&&ctx.prev?.startsWith('heights where the feature width is smaller than 2 μm'))return '適用範圍';
 if(t==='Unload'&&ctx.next==='Load'&&ctx.next2==='Reticle'&&/Start-Up \(Full\)/u.test(ctx.prev??''))return '卸載（Unload）';
 if(t==='Load'&&ctx.prev==='Unload'&&ctx.next==='Reticle'&&/Start-Up \(Full\)/u.test(ctx.prev2??''))return '裝載（Load）';
 if(t==='unload your sample.'&&ctx.prev)return '卸下樣品。';
 if(t==='Never clean before Tool Recovery:'&&ctx.prev==='Old Procedure:'&&ctx.next==='Extended recovery time out')return '復機前不進行清潔：';
 if(t==='ErgoSCRUB® w/'&&ctx.prev==='NOTE:'&&ctx.next==='ScrubDISK® may be used if desired')return 'ErgoSCRUB® 搭配';
 if(t==='ScrubDISK® may be used if desired'&&ctx.prev==='ErgoSCRUB® w/'&&ctx.prev2==='NOTE:')return 'ScrubDISK® 研磨盤，可視需要使用。';
 if(t==='Fig 10 & 11: Lightly dampening'&&ctx.next==='ScrubBELT® with DI'&&ctx.next2==='water')return '圖 10 & 11：稍微沾濕';
 if(t==='ScrubBELT® with DI'&&ctx.prev==='Fig 10 & 11: Lightly dampening'&&ctx.next==='water')return 'ScrubBELT® 研磨帶（使用去離子';
 if(t==='water'&&ctx.prev==='ScrubBELT® with DI'&&ctx.prev2==='Fig 10 & 11: Lightly dampening')return '水）';
 if(t==='CushionPAD will'&&ctx.prev==='NOTE:'&&ctx.next==='replace excess use of wipers as shown here')return 'CushionPAD 防護墊將';
 if(t==='replace excess use of wipers as shown here'&&ctx.prev==='CushionPAD will'&&ctx.prev2==='NOTE:')return '替代此處所示過量使用的擦拭布。';
 if(t==='Dampen UltraSOLV® ScrubPAD with a'&&ctx.next==='squeeze bottle.'&&/^For the best results, allow poly build-up/u.test(ctx.prev??''))return '將 UltraSOLV® ScrubPAD 研磨墊沾濕（使用';
 if(t==='squeeze bottle.'&&ctx.prev==='Dampen UltraSOLV® ScrubPAD with a'&&/^For the best results, allow poly build-up/u.test(ctx.prev2??''))return '擠壓瓶）。';
 if(t==='HARP™* HEATER'&&ctx.prev==='AMAT PRODUCER®'&&ctx.next==='ASSEMBLY PM')return 'HARP™* 加熱器';
 if(t==='ASSEMBLY PM'&&ctx.prev==='HARP™* HEATER'&&ctx.prev2==='AMAT PRODUCER®')return '總成保養';
 // Original PDF shows the small raised 'o' tightly between 390 and C:
 // exact source-bound degree symbol, not a letter to translate as a word.
 if(t==='6.9.1 The standard chamber temperature is 390'&&ctx.next==='o'&&ctx.next2==='C. Warning! Do not energize lamps before'&&ctx.next3==='chamber is pumped down!')return '6.9.1 標準腔室溫度為 390';
 if(t==='o'&&ctx.prev==='6.9.1 The standard chamber temperature is 390'&&ctx.next==='C. Warning! Do not energize lamps before'&&ctx.next2==='chamber is pumped down!')return '°';
 if(t==='C. Warning! Do not energize lamps before'&&ctx.prev==='o'&&ctx.prev2==='6.9.1 The standard chamber temperature is 390'&&ctx.next==='chamber is pumped down!')return 'C。警告！燈管不得先通電，必須等到';

 if(t==='6.9.3 Change the lamp temperature to 390'&&ctx.next==='o'&&ctx.next2==='C, select = and start the chamber heating.')return '6.9.3 將燈管溫度改為 390';
 if(t==='C, select = and start the chamber heating.'&&ctx.prev==='o'&&ctx.prev2==='6.9.3 Change the lamp temperature to 390')return 'C，選取 = 並開始加熱腔室。';
 if(t==='chamber is pumped down!'&&ctx.prev==='C. Warning! Do not energize lamps before'&&ctx.prev2==='o'&&ctx.prev3==='6.9.1 The standard chamber temperature is 390')return '腔室完成抽真空！';
 return null;
}

// A before/after photo pair is a cleaning state only when the original
// same-page pair is unique and a nearby actual cleaning procedure or a
// complete PM cover + consumables field identifies the comparison.
// Damaged glyphs, multiple pairs, time order and unrelated installation
// remain untouched. This is lexical reading, not image ownership/paint.
export function readPublisherCleanComparisonRole(source,lines){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.some(s=>typeof s!=='string'))return null;
 const rows=lines.map(x=>x.trim().replace(/\s+/gu,' ')),t=source.trim().replace(/\s+/gu,' ');
 const hits=rows.flatMap((x,i)=>x===t?[i]:[]);if(hits.length!==1)return null;const at=hits[0];
 if(t==='PROCESSED INDUCED RESIDUE'&&rows[at-1]==='Vacuum Chamber Process Residue:'&&rows[at+1]==='Vacuum Chamber Components:')return '製程產生的殘留物';
 // The actual TxZ ESC comparison has a damaged native After ligature.
 // Admit Before only when the unique paired caption and the publisher's
 // wet-clean/ESC procedure and method comparison all coexist on this page.
 if(t==='Before'&&rows[at+1]==='A�er'&&rows[at+2]==='Current Method'&&rows[at+3]==='Foamtec HPM Method'&&rows.filter(x=>x==='A�er').length===1&&rows.some(x=>/^to Wet Clean AMAT PVD TxZ Chamber$/u.test(x))&&rows.some(x=>/^4\.5 ESC Cleaning\(Con.nued\): Once the Electrosta.c Chuck \(ESC\) has been thoroughly$/u.test(x)))return '清潔前';
 if(!/^(?:before|after)$/iu.test(t))return null;
 const allBefore=rows.flatMap((x,i)=>/^before$/iu.test(x)?[i]:[]),allAfter=rows.flatMap((x,i)=>/^after$/iu.test(x)?[i]:[]);
 if(allBefore.length!==1||allAfter.length!==1||Math.abs(allBefore[0]-allAfter[0])!==1)return null;
 const start=Math.min(allBefore[0],allAfter[0]),prior=rows.slice(Math.max(0,start-4),start);
 const local=prior.some(x=>/\b(?:clean(?:ed|ing)?|scrub(?:bed|bing)?)\b/iu.test(x)&&/\b(?:chamber|outlet|component|part|panel|exterior|polishing|slurry|residue)\b/iu.test(x));
 const cover=rows.some(x=>x==='VACUUM CHAMBER PM TECHNIQUE')&&rows.some(x=>/^TO (?:EFFECTIVELY PM|PM) THE\b/iu.test(x))&&prior.some(x=>/^•\s*\(\d+\)\s+HT\d/iu.test(x)||/^•\s*\(\d+\)\s+FT\d/iu.test(x));
 if(!local&&!cover)return null;
 return /^before$/iu.test(t)?'清潔前':'清潔後';
}
