// Closed maintenance-summary roles from complete printed publisher clauses.
// No arbitrary equipment-name inference, no invented objective/continuation.
// A split line is bound only to its unique adjacent source row and heading.
const equipment=new Map([
 ['AMAT DPS® CHAMBER','AMAT DPS® Chamber'],['AMAT WXZ/WXP CHAMBER','AMAT WxZ/WxP Chamber'],
 ['AMAT ENDURA® CVD / PVD LID','AMAT ENDURA® CVD / PVD 上蓋'],
 ['APPLIED MATERIALS®* ENDURA® PVD DEGAS CHAMBER 1ST GENERATION HEATER','APPLIED MATERIALS®* ENDURA® PVD 除氣腔室第 1 代加熱器'],
 ['APPLIED MATERIALS®* ENDURA® PVD DEGAS CHAMBER 3RD GENERATION HEATER','APPLIED MATERIALS®* ENDURA® PVD 除氣腔室第 3 代加熱器'],
 ['AMAT ETCH','AMAT 蝕刻設備'],['APPLIED MATERIALS®* QUANTUM® X PROCESS CHAMBER','APPLIED MATERIALS®* QUANTUM® X 製程 Chamber'],
 ['AMAT 5500 TXZ®','AMAT 5500 TxZ®'],['APPLIED MATERIALS QUANTUM – X™ PROCESS CHAMBER','APPLIED MATERIALS QUANTUM – X™ 製程 Chamber'],
 ['APPLIED MATERIALS®* XGEN CVD POLY CHAMBER','APPLIED MATERIALS®* XGEN CVD 多晶矽 Chamber'],
 ['LAM 490 CHAMBER','LAM 490 Chamber'],['LAM 2300 EXELAN FLEX OXIDE ETCH CHAMBER','LAM 2300 EXELAN FLEX 氧化物蝕刻 Chamber'],
 ['LAM OXIDE ETCH GRAPHITE ELECTRODE','LAM 氧化物蝕刻石墨電極'],['LAM OXIDE ETCH HOT PLATE','LAM 氧化物蝕刻加熱板'],
 ['LAM 2300 METAL ETCH CHAMBER','LAM 2300 金屬蝕刻 Chamber'],['LAM 4520 OXIDE ETCH CHAMBER','LAM 4520 氧化物蝕刻 Chamber'],
 ['LAM 9400 POLY ETCH CHAMBER, AND THE ASSOCIATED PARTS,','LAM 9400 多晶矽蝕刻 Chamber 及相關零件'],
 ['LAM 9600 METAL ETCH','LAM 9600 金屬蝕刻設備'],['VAT SERIES 65 PENDULUM VALVE','VAT SERIES 65 擺動閥'],
 ['METAL ETCH CHAMBER','金屬蝕刻 Chamber'],['TFT-LCD G5 TEL RIE-PC CHAMBER','TFT-LCD G5 TEL RIE-PC Chamber'],
]);
const complete=new Map([
 ['WHILE HELPING TO MINIMIZE PARTICLE ISSUES, IMPROVE TOOL PERFORMANCE AND REDUCE HAZARDOUS WASTE','並有助減少粒子問題、提升機台效能及減少有害廢棄物。'],
 ['WHILE IMPROVING TOOL RECOVERY AND EXTENDING THE MEAN TIME BETWEEN CLEANS (MTBC)','並改善機台復機效率、延長平均清潔間隔（MTBC）。'],
 ['WHILE IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE','並改善機台復機效率與粒子表現。'],
 ['WHILE IMPROVING TOOL PERFORMANCE AND REDUCING PARTICLE DEFECTS','並提升機台效能、減少粒子缺陷。'],
 ['WHILE HELPING TO IMPROVE TOOL RECOVERY AND REDUCE PARTICLE PROBLEMS ASSOCIATED WITH TRYING TO CLEAN WITH SCOTCHBRITE','並有助改善機台復機效率、減少使用 SCOTCHBRITE 清潔相關的粒子問題。'],
 ['WHILE IMPROVING TOOL RECOVERY AND REDUCING PARTICLE PROBLEMS ASSOCIATED WITH TRYING TO CLEAN WITH SCOTCHBRITE','並改善機台復機效率、減少使用 SCOTCHBRITE 清潔相關的粒子問題。'],
 ['TO IMPROVE PARTICLE PERFORMANCE, REDUCE PM RECOVERY TIME AND MAXIMIZE TOOL UP-TIME','以改善粒子表現、縮短 PM 復機時間並最大化機台運行時間。'],
 ['WHILE MOUNTED IN PLACE, MINIMIZING EQUIPMENT DOWN TIME AND IMPROVING TOOL PERFORMANCE','保持安裝原位，減少設備停機時間並提升機台效能。'],
]);
const split=new Map([
 ['WHILE SHOWING A SIGNIFICANT REDUCTION IN COST/PM BY ELIMINATING THE NEED FOR OUTSOURCED PART',['CLEANING VENDORS','並大幅降低每次 PM 的成本，免去委託外部零件','清潔廠商的需求。']],
 ['WHILE IMPROVING TOOL RECOVERY, PARTICLE PERFORMANCE, ELIMINATING',['THE USE OF H2O2, AND REDUCING HAZARDOUS WASTE','並改善機台復機效率及粒子表現，免用','H2O2（雙氧水），並減少有害廢棄物。']],
 ['WHILE IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND',['MINIMIZING TOOL DOWNTIME','並改善粒子表現、機台復機效率，並','縮短機台停機時間。']],
 ['WHILE MAINTAINING THE WAFER THINNESS, THE WAFER RS NON-UNIFORMITIES WITHIN SPECIFICATIONS AND IMPROVING',['TOOL PERFORMANCE','並讓晶圓厚度與晶圓 Rs 不均勻性維持在規格內，並提升','機台效能。']],
 ['WHILE IMPROVING TOOL RECOVERY AND PARTICLE',['PERFORMANCE','並改善機台復機效率及粒子','表現。']],
 ['WHILE',['IMPROVING TOOL RECOVERY AND PARTICLE PERFORMANCE','並','改善機台復機效率及粒子表現。']],
 ['WHILE MINIMIZING PARTICLE ISSUES, REDUCING HAZARDOUS WASTE',['AND IMPROVING TOOL PERFORMANCE','並減少粒子問題及有害廢棄物，','並提升機台效能。']],
]);
const up=s=>typeof s==='string'?s.toUpperCase():'';
function objective(t){const m=t?.match(/^TO EFFECTIVELY PM THE (.+?) IN A TIMELY(?: AND EFFECTIVE)? MANNER,? (.+)$/u);if(!m)return null;const template=equipment.get(m[1].toUpperCase());if(!template)return null;
 // The equipment map selects meaning only. Original identifiers and marks
 // carry their actual case; Chamber is the chosen domain display word.
 const token=/[A-Za-z0-9]+(?:[-/][A-Za-z0-9]+)*[®™*]*/gu,sourceTokens=m[1].match(token)??[];let ambiguous=false;
 const name=template.replace(token,v=>{if(v==='Chamber')return v;
  if(/^[13]$/u.test(v)&&sourceTokens.some(x=>up(x)===v+(v==='1'?'ST':'RD')))return v;
  const matches=[...new Set(sourceTokens.filter(x=>up(x)===up(v)))];if(matches.length!==1){ambiguous=true;return v;}return matches[0];});
 return ambiguous?null:{name,tail:m[2].toUpperCase()};
}
export function readPublisherPmSummaryRelation(t,ctx){
 if(!ctx)return null;
 let m;
 // The real maintenance cover uses a complete equipment-generation title.
 // Preserve the printed model and ordinal, and require its own objective.
 if((m=t.match(/^(AMAT ENDURA[®™*]* PVD) DEGAS CHAMBER ([1-9]\d?)(ST|ND|RD|TH) GENERATION HEATER$/iu))&&
    /^VACUUM CHAMBER PM TECHNIQUE$/iu.test(ctx.prev??'')&&/^OBJECTIVE:$/iu.test(ctx.next??'')&&
    (ctx.next2??'').toUpperCase().includes('ENDURA® PVD DEGAS CHAMBER '+m[2]+m[3].toUpperCase()+' GENERATION HEATER')){
  const n=Number(m[2]),v=n%100>=11&&n%100<=13?'TH':({1:'ST',2:'ND',3:'RD'}[n%10]??'TH');
  if(m[3].toUpperCase()===v)return m[1]+' 除氣腔室第 '+m[2]+' 代加熱器';
 }
 // A printed bullet wraps the material/component compound onto the next
 // physical row. Preserve its order and translate both halves only when
 // the exact neighboring material and component are independently present.
 const graphite='• FOLLOW APPLICATION NOTE FOR CLEANING OF GRAPHITE';
 if(t===graphite&&ctx.next==='ELECTRODE')return '• 依照應用說明清潔石墨';
 if(t==='ELECTRODE'&&ctx.prev===graphite)return '電極。';
 // Complete PM evaluation recommendation repeated in independently reviewed
 // maintenance editions. The preceding original cleaning note establishes
 // preventive-maintenance (not project-management) context. Preserve the
 // printed increasing range and recommendation (not a mandatory action).
 if((m=t.match(/^RECOMMEND: PERFORM A ROUND OF ([1-9]\d?)([-–])([1-9]\d?) PM[’']S ON SAME TOOL TO ESTABLISH SUFFICIENT DATA FOR EVALUATION$/u))&&
    Number(m[1])<Number(m[3])&&/^NOTE: INITIAL CLEAN MAY REQUIRE THE USE OF ADDITIONAL PRODUCTS TO EFFECTIVELY CLEAN CHAMBER BACK TO BARE METAL[.]?$/u.test(ctx.prev??''))
  return '建議：在同一台機台上執行一輪 '+m[1]+m[2]+m[3]+' 次 PM，以建立足夠的評估資料。';
 if((m=t.match(/^(AMAT DPS®\*) (\d+MM) CHAMBER SCRUB$/u))&&up(ctx.prev)==='VACUUM CHAMBER PM TECHNIQUE'&&up(ctx.next)==='OBJECTIVE:')return m[1]+' '+m[2]+' Chamber 刷洗保養';
 const o=objective(t);
 if(o&&up(ctx.prev)==='OBJECTIVE:'){
  const tail=complete.get(o.tail),parts=split.get(o.tail),prefix='及時且有效地保養 '+o.name+'，';
  if(tail&&up(ctx.next)==='VACUUM CHAMBER:')return prefix+tail;
  if(parts&&up(ctx.next)===parts[0]&&up(ctx.next2)==='VACUUM CHAMBER:')return prefix+parts[1];
 }
 const prior=objective(ctx.prev);
 if(prior&&up(ctx.prev2)==='OBJECTIVE:'){
  const parts=split.get(prior.tail);if(parts&&up(t)===parts[0]&&up(ctx.next)==='VACUUM CHAMBER:')return parts[2];
 }
 if((m=t.match(/^(AMAT) METAL ETCH METAL ETCH DEPOSITION (DPS®) CHAMBER$/u))&&up(ctx.prev)==='VACUUM CHAMBER COMPONENTS:'&&up(ctx.prev2)==='VACUUM CHAMBER PROCESS RESIDUE:'&&up(ctx.prev3)==='VACUUM CHAMBER:')return m[1]+' 金屬蝕刻　金屬蝕刻沉積物　'+m[2]+' Chamber';
 if((m=t.match(/^PROBLEM: (DPS) CHAMBER SENT TO OFF SITE TO BE CLEANED BY OUTSOURCED PARTS CLEANING VENDOR$/u))&&up(ctx.next)==='NEW PROCEDURE:')return '問題：將 '+m[1]+' Chamber 送往廠外，委託外部零件清潔廠商清洗。';
 if((m=t.match(/^SOLUTION: (DPS) CHAMBER EASILY CLEANED ON SITE BY CUSTOMER USING (FOAMTEC INTERNATIONAL)[’']S PM TECHNIQUE SAVING LARGE COSTS$/u))&&up(ctx.next)==='VACUUM CHAMBER PRODUCTS:')return '解決方案：客戶使用 '+m[2]+' 的 PM 技術，即可在現場輕鬆清潔 '+m[1]+' Chamber，大幅節省成本。';
 return null;
}
