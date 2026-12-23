// Complete, source-bound equipment prep and final wipe roles. Exact printed
// parts, tools, liquid and figure numbers are retained; no unknown action
// inference, no partial match, no generic meaning of cleaning/wiping.
const equipment=new Map([
 ['AMAT CENTURA®* HDP CHAMBER','AMAT CENTURA®* HDP Chamber'],
 ['AMAT HIGH CURRENT DECEL COLUMN','AMAT 高電流減速柱'],
 ['AMAT PRODUCER® CHAMBER','AMAT Producer® Chamber'],
 ['AMAT QUANTUM® X PROCESS CHAMBER','AMAT Quantum® X 製程 Chamber'],
 ['AMAT QUANTUM–X™ PROCESS CHAMBER','AMAT Quantum–X™ 製程 Chamber'],
 ['LAM 2300 EXELAN FLEX CHAMBER','LAM 2300 Exelan Flex Chamber'],
 ['LAM 2300 METAL ETCH CHAMBER','LAM 2300 金屬蝕刻 Chamber'],
 ['LAM2300 METAL ETCH CHAMBER','LAM2300 金屬蝕刻 Chamber'],
 ['LAM 4520 CHAMBER','LAM 4520 Chamber'],['TEL RIE-PC','TEL RIE-PC'],['WXP CHAMBER','WxP Chamber'],
]);
const purposes=new Map([['DOME SCRUB PM','Dome 刷洗保養'],['WET CLEAN','濕式清潔'],['HEATER CLEAN','加熱器清潔'],['THE CHAMBER SCRUB','Chamber 刷洗'],['PM','保養（PM）']]);
const literalCase=(source,template)=>{const token=/[A-Za-z0-9]+(?:[-/–][A-Za-z0-9]+)*[®™*]*/gu,orig=source.match(token)??[];let ok=true;const out=template.replace(token,v=>{if(['Chamber','PM','Dome'].includes(v))return v;const matches=[...new Set(orig.filter(x=>x.toUpperCase()===v.toUpperCase()))];if(matches.length!==1){ok=false;return v;}return matches[0];});return ok?out:null;};
const figure=s=>s?'（見圖 '+s.replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、')+'）':'';
const prefix='依正確程序及安全規範，';
function figures(t){const m=t.match(/^(.*?)(?:\s*\(See Fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,)\s*\d+[a-z]?){0,8})\))?[.]?$/iu);return m?[m[1].replace(/[.]$/u,''),figure(m[2])]:null;}
export function readPublisherPrepRelation(t,ctx){
 if(!ctx)return null;
 let m;
 if((m=t.match(/^Using proper procedures and safety guidelines,? (.+)$/iu))){
  const pair=figures(m[1]);if(!pair)return null;const [b,fig]=pair;
  if((m=b.match(/^(shutdown and prepare|shutdown, vent and prep|(?:properly )?prepare) (.+?) for (Dome Scrub PM|wet clean|Heater clean|the chamber scrub|PM)$/iu))){const e=equipment.get(m[2].toUpperCase()),p=purposes.get(m[3].toUpperCase());if(!e||!p)return null;const name=literalCase(m[2],e);if(!name)return null;const action=/^shutdown, vent/iu.test(m[1])?'停機、破真空並準備 ': /^shutdown/iu.test(m[1])?'停機並準備 ':'準備 ';return prefix+action+name+' 進行'+p+fig+'。';}
  if((m=b.match(/^remove (AMAT DPS®) Chamber from ETCH tool and stage for proper wet clean$/iu)))return prefix+'從蝕刻機台拆下 '+m[1]+' Chamber，妥善備置以進行濕式清潔'+fig+'。';
  if((m=b.match(/^remove (Degas Heater) Cool ring from heater assembly and place on top of (HT9423 CushionPAD)$/iu)))return prefix+'從加熱器組件拆下 '+m[1]+' 冷卻環，放在 '+m[2]+' 泡棉防護墊上'+fig+'。';
  if(/^remove Process Kit from the Chambers$/iu.test(b))return prefix+'從各 Chamber 取出製程套件'+fig+'。';
  if((m=b.match(/^remove associated parts from (LAM) ETCH chamber$/iu)))return prefix+'從 '+m[1]+' 蝕刻 Chamber 拆下相關零件'+fig+'。';
  if((m=b.match(/^remove (LAM) OXIDE ETCH Hot Plate from ETCH Chamber and prepare for PM$/iu)))return prefix+'從蝕刻 Chamber 拆下 '+m[1]+' 氧化物蝕刻加熱板，準備進行保養（PM）'+fig+'。';
  if((m=b.match(/^properly prepare (LAM 9400) POLY ETCH Chamber and (Foamtec International) products for wet scrub PM$/iu)))return prefix+'妥善準備 '+m[1]+' 多晶矽蝕刻 Chamber 與 '+m[2]+' 產品，進行濕式刷洗保養（PM）'+fig+'。';
  if((m=b.match(/^prepare (AMAT XGEN 300) Poly Chamber for wet scrub \(See Fig 1\) o Remove pumping plate o Lift pin o Heater assembly o Manometer assembly$/u)))return prefix+'準備 '+m[1]+' 多晶矽 Chamber 進行濕式刷洗（見圖 1）。拆下：抽氣板、升降銷、加熱器組件及壓力計組件。';
 }
 const pair=figures(t);if(!pair)return null;const [b,fig]=pair;
 if((m=b.match(/^Ensure to wipe down all (o-ring grooves, pump ports, slit valves and spare parts|shields and spare parts|spare parts|parts, o-rings and o-ring grooves) (?:that are )?placed back (into|on) the (HDP Chamber|TxZ® Chamber|buffer lid|LAM 9600 Metal ETCH chamber|chamber|VAT valve)(?: using (additional )?(IPA dampened )?(HT5790S MiraWIPES®))?$/iu))){
  const parts={'o-ring grooves, pump ports, slit valves and spare parts':'O-ring 溝槽、抽氣口、狹縫閥及備用零件','shields and spare parts':'遮罩及備用零件','spare parts':'備用零件','parts, o-rings and o-ring grooves':'零件、O-ring 及 O-ring 溝槽'}[m[1].toLowerCase()];
  const loc=m[3],name=/^buffer lid$/iu.test(loc)?'Buffer 上蓋':/^VAT valve$/iu.test(loc)?'VAT 閥':/^LAM 9600 Metal ETCH chamber$/iu.test(loc)?loc.match(/^LAM 9600/iu)[0]+' 金屬蝕刻 Chamber':loc.replace(/chamber$/iu,'Chamber');
  // Only the observed phrasing: wipe all components returned onto/into
  // their original named location; preserve extra wipes and IPA dampening.
  const material=m[6]?'使用'+(m[4]?'額外的':'')+(m[5]?' IPA 沾濕的 ':' ') +m[6]+' 高纖無塵布，':'';
  const group=m[1].toLowerCase();
  if(group==='spare parts'&&/^LAM 9600 Metal ETCH chamber$/iu.test(loc)&&/^into$/iu.test(m[2])&&m[4]&&m[5]&&m[6])return '所有要放回 '+loc.match(/^LAM 9600/iu)[0]+' 金屬蝕刻腔室的備用零件，務必另外使用以 IPA 沾濕的 '+m[6]+' 高纖無塵布擦拭'+fig+'。';
  if(group==='o-ring grooves, pump ports, slit valves and spare parts')return '務必'+material+'擦拭 '+name+' 內所有 O-ring 溝槽、抽氣口及狹縫閥，以及所有放回 Chamber 的備用零件'+fig+'。';
  if(group==='parts, o-rings and o-ring grooves')return '務必'+material+'擦拭放回 '+name+' 內的所有零件及 O-ring，並擦拭所有 O-ring 溝槽'+fig+'。';
  return '務必'+material+'擦拭所有放回 '+name+(/^on$/iu.test(m[2])?' 的':' 內的')+parts+fig+'。';
 }
 if((m=b.match(/^Ensure to WIPE the scrubbed area with the (UltraSOLV® Sponge) to keep area moist and to remove deposition buildup from chamber body\. Do not allow deposition to dry out before wiping with (UltraSOLV® Sponge)$/iu)))return '務必使用 '+m[1]+' 無塵清潔海綿擦拭已刷洗區域，保持區域濕潤並清除 Chamber 本體的沉積物。使用 '+m[2]+' 無塵清潔海綿擦拭前，不得讓沉積物乾燥'+fig+'。';
 if((m=b.match(/^Ensure to wipe chamber with a freshly rinsed out (UltraSOLV® Sponge) to prep the chamber for FINAL IPA WIPE-DOWN$/iu)))return '務必使用剛沖洗乾淨的 '+m[1]+' 無塵清潔海綿擦拭 Chamber，準備進行最終 IPA 擦拭'+fig+'。';
 return null;
}
