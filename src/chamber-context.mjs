import {detectCorrectionScope} from './translation-memory.mjs';
import {approvedBrandTerm,verifiedConsumableMaterialList} from './approved-consumable-brands.mjs';
import {cleaningLiquid} from './supply-labels.mjs';
import {semiconductorNames} from './semiconductor-names.mjs';

const degas='fab:amat-endura-degas',preclean='fab:amat-endura-preclean';
export const chamberContexts=Object.freeze([
 Object.freeze({scope:degas,machine:'AMAT Endura PVD',module:'除氣腔室（Degas Chamber）',
  role:'鍍膜前先把晶圓上的水分等揮發物去除；不把除氣翻成去氧化層。',
  boundary:'同一腔室的保養手冊可能提到加熱器、升降環與清潔耗材；清零件和處理晶圓不是同一件事。',
  source:'Applied Materials 的除濕／除氣專利',
  url:'https://patents.google.com/patent/US20150204606A1/en'}),
 Object.freeze({scope:preclean,machine:'AMAT Endura PVD',module:'預清洗腔室（Preclean Chamber）',
  role:'鍍膜前先去除晶圓表面自然形成的氧化層；不是除氣腔室的乾燥步驟。',
  boundary:'某些構型會用電漿處理晶圓；線圈、氣體、功率及配方必須照原文，不從其他版本或除氣程序推入。',
  source:'Applied Materials 官方 Endura PVD',
  url:'https://www.appliedmaterials.com/eu/en/product-library/endura-pvd.html'}),
]);
const byScope=new Map(chamberContexts.map(row=>[row.scope,row]));
// A model mention, filename or mixed-module handbook alone is not enough.
export function detectDocumentChamber(sections,profile){
 const scope=detectCorrectionScope(sections,profile);
 if(!byScope.has(scope))return null;
 for(const s of sections){
   const local=detectCorrectionScope([s],profile);
   if(local.includes(':')&&local!==scope)return null;
   if(s.units.slice(0,35).map(x=>x.text.normalize('NFKC')).some(text=>text.split(/\n/u).some(line=>{
    const m=line.trim().match(/^(?:(?:AMAT|Applied Materials)[®™*]?\s+)?Endura[®™*]*(?:\s+PVD)?\s+(Degas|Preclean|Transfer|Buffer)\s+Chamber\b/iu);
    return m&&scope!=='fab:amat-endura-'+m[1].toLowerCase();
   })))return null;
 }
 return byScope.get(scope);
}
// Machine context disambiguates a clause; it never supplies a missing action,
// a liquid, a tool choice or a process setting.
export function chamberProcessWording(source,scope){
 const clean=source.trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
 if(scope===degas){
  const cleaning=degasMaintenanceWording(clean);
  if(cleaning)return cleaning;
 }
 if(scope===degas&&/^heat the (?:wafer|substrate) to remove adsorbed moisture before deposition$/iu.test(clean)){
  const noun=/^heat the wafer\b/iu.test(clean)?'晶圓':'基板';
  return '鍍膜前，先加熱'+noun+'，把吸附在上面的水分去除。';
 }
 if(scope===preclean&&/^remove native oxide from the (?:wafer|substrate) surface before deposition$/iu.test(clean)){
  const noun=/from the wafer\b/iu.test(clean)?'晶圓':'基板';
  return '鍍膜前，先把'+noun+'表面自然形成的氧化層去除。';
 }
 return null;
}

// Only resolve complete, attributed maintenance clauses from this chamber.
// Figure numbers are parsed separately; they never change a tool or action.
const degasMaintenance=[
 [/^lightly dampening (?:the )?scrubbelt®?\s+with di water$/iu,'用去離子水稍微沾濕 ScrubBELT® 研磨帶。'],

 [/^continue to use ultrasolv®?\s+sponge to unload 360 grit diamond scrubbelt®?\s*, but use mirawipe®?\s+dampened with di water to wipe off the deposition from this detailed work done on degas heater$/iu,'繼續用 UltraSOLV® 海綿清掉 360 號鑽石研磨帶上的沉積物；加熱器上的沉積物，則用去離子水沾濕 MiraWIPE® 高纖無塵布擦掉。'],
 [/^as this step is performed more frequently, the pm will become easier$/iu,'之後每次保養都做這一步，往後清起來會更容易。'],
 [/^mirawipes®?\s+and miraswabs®?\s+are the key steps for defect reduction and improved tool recovery$/iu,'用 MiraWIPES® 高纖無塵布與 MiraSWABS® 清潔棒擦拭，是減少缺陷、改善復機的關鍵步驟。'],
 [/^(?:note:\s*)?never allow the tip of the vacuum to rub any portion of the chamber$/iu,'切勿讓吸塵器吸嘴摩擦腔室任何部位。'],
 [/^close (?:the )?degas chamber and bring it back to production using amat[’']s recommended recovery procedure$/iu,'關閉除氣腔室，依 AMAT 建議的復機流程恢復生產。'],

 [/^figure below shows how much more deposition the foamtec international mirawipe®? can remove from a critical surface compared to the standard fab wiper, making the mirawipe®? final wipe procedure the most critical step of the pm procedure$/iu,'下圖比較：比起現場一般擦拭布，Foamtec MiraWIPE® 能從關鍵表面擦掉更多沉積物。因此，用 MiraWIPE® 做最後一道擦拭，是這次保養最重要的步驟。'],
 [/^during final wipe procedure of pm, use ht1511fc miraswabs®? saturated with ipa and wipe deposition out of all the hard to reach areas, concentrating on the grooves on the top of the heater assembly$/iu,'保養的最後一道擦拭：用浸透異丙醇（IPA）的 HT1511FC MiraSWABS® 清潔棒，擦掉難以觸及處的沉積物，重點是加熱器總成上方的溝槽。'],
 [/^place an ipa saturated mirawipe®? underneath the heater, then remove the ht4536dw-1 scrubbelt®? from the ftpen-1 scrubwright™? pen and using the pen as a tool on top of the mirawipe®?, wipe underneath the degas heater the best you can$/iu,'把浸透異丙醇（IPA）的 MiraWIPE® 放到加熱器下方。從 FTPEN-1 ScrubWRIGHT™ 清潔筆拆下 HT4536DW-1 研磨帶，再用筆身帶動擦拭布，盡量擦拭除氣加熱器下方。'],

 [/^replace (?:the )?degas chamber cool ring by following amat[’']s recommended cool ring replacement procedure$/iu,'依照 AMAT 建議的冷卻環更換程序，更換除氣腔室的冷卻環。'],

 [/^ensure to concentrate on removing the heavy build[ -]?up along the edges of the degas heater$/iu,'重點刷除除氣加熱器邊緣厚積的沉積物。'],
 [/^ensure to target all areas within (?:the )?chamber above (?:the )?heater assembly$/iu,'務必清潔加熱器總成上方的所有腔室區域。'],
 [/^ensure to reach into the slit valve and scrub the top and bottom areas of this region$/iu,'要伸進狹縫閥（Slit Valve），刷洗這個區域的上、下兩側。'],
 [/^(?:pull scrubpad across|scrubpad pulled across) (?:the )?ultrasolv®? sponge$/iu,'把研磨墊沿著 UltraSOLV® 海綿表面拉過。'],
 [/^complete initial scrub of degas heater and chamber with \(1\) 360 grit diamond scrubpad$/iu,'使用 1 片 360 Grit 鑽石研磨墊完成除氣加熱器及腔室的初次刷洗。'],
 [/^process build[ -]?up on the edge of (?:the )?heater missed during initial scrub of degas chamber$/iu,'加熱器邊緣在除氣腔室第一次刷洗時漏掉的製程沉積物。'],
 [/^second 360 grit diamond scrubpad scrubbing build[ -]?up missed on initial scrub of degas chamber$/iu,'用第二片 360 號鑽石研磨墊，刷除第一次刷洗除氣腔室時漏掉的沉積物。'],
 [/^continue using the scrubwright™? pen and clean all of the tight grooves along the top of (?:the )?degas heater assembly$/iu,'繼續用 ScrubWRIGHT™ 清潔筆，清潔除氣加熱器總成上方所有狹窄的溝槽。'],
 [/^particles picked up using ht5790s mirawipes®? after completely wiping with current fab wiper$/iu,'先用現場原有的擦拭布擦完，再用 HT5790S MiraWIPES® 擦下的微粒。'],
 [/^place (?:the )?lift ring on (?:the )?protective workstation in preparation for lift ring scrub$/iu,'把升降環放到防護工作台上，準備刷洗。'],
 [/^degas heater lift ring placed onto (?:the )?protective workstation$/iu,'除氣加熱器的升降環放在防護工作台上。'],
 [/^\(2\+\) years of process build[ -]?up on (?:the )?lift ring$/iu,'升降環上累積 2+ 年的製程沉積物。'],
 [/^ftpen-1 guiding a saturated mirawipe®? beneath (?:the )?degas heater$/iu,'用 FTPEN-1 筆身帶動浸濕的 MiraWIPE®，擦拭除氣加熱器下方。'],
 [/^replacing (?:the )?lift ring back into (?:the )?degas chamber \(1st & 3rd generation shown\)$/iu,'把升降環裝回除氣腔室（圖示為第 1 代與第 3 代）。'],
 [/^aligning to degas heater lift ring using amat[’']s alignment fixture \(1st & 3rd generation shown\)$/iu,'用 AMAT 對位治具校正除氣加熱器升降環的位置（圖示為第 1 代與第 3 代）。'],
 [/^particles removed by using ht4790 ultrasolv®? foam wiper on surface of (?:the )?heater assembly$/iu,'用 HT4790 UltraSOLV® 泡棉擦拭片從加熱器總成表面擦下的微粒。'],
];
function degasMaintenanceWording(source){
 // Match the repeated holder and cloth explicitly; no brand, liquid or
 // alternate belt may be imported from a nearby instruction.
 const underHeater=source.match(/^place an IPA[ -]saturated (MiraWIPE[®™]?) underneath (?:the )?heater, then remove (?:the )?(HT4536DW-1) (ScrubBELT[®™]?) from (?:the )?(FTPEN-1) and using (?:the )?\4 as a tool on top of (?:the )?\1, wipe underneath (?:the )?(Degas Heater) the best you can$/iu);
 if(underHeater)return '將浸透異丙醇（IPA）的 '+underHeater[1]+' 高纖無塵布放在加熱器下方，從 '+underHeater[4]+' 拆下 '+underHeater[2]+' 研磨帶（'+underHeater[3]+'），再用 '+underHeater[4]+' 壓在布上帶動擦拭，盡量擦拭除氣加熱器下方。';
 for(const [pattern,translation] of degasMaintenance)if(pattern.test(source))return translation;
 return null;
}

// Closed equipment list under the native component-field key. Do not supply
// a part description from another field or infer a pump type from "Turbo".
const componentLabels=new Map([
 ['chamber','Chamber'],['pump port','抽氣口'],['turbo tunnel','Turbo 通道'],['slit valve','狹縫閥'],
]);
export function readChamberComponentField(source,nativePageLines){
 if(!Array.isArray(nativePageLines))return null;
 const norm=value=>typeof value==='string'?value.trim().replace(/\s+/gu,' ').toLowerCase():'';
 const lines=nativePageLines.map(norm),row=norm(source);
 const key=/^(?:vacuum|process) chamber components\s*:$/u;
 const keys=lines.flatMap((s,i)=>key.test(s)?[i]:[]);
 if(keys.length!==1||lines[keys[0]+1]!==row||lines.filter(s=>s===row).length!==1)return null;
 const tail=row.match(/(?:\s*\.){3,6}$/u);
 const names=(tail?row.slice(0,tail.index):row).split(/\s*,\s*/u);
 if(names.length<2||names.length>componentLabels.size||new Set(names).size!==names.length||
    names.some(x=>!componentLabels.has(x)))return null;
 return names.map(x=>componentLabels.get(x)).join('、')+(tail?'……':'');
}

// A typed field is page-local, not a reusable source-only text-cache entry.
export function resolveChamberComponentDraft(source,nativePageLines,reviewedCorrection=null){
 const canonical=readChamberComponentField(source,nativePageLines);
 if(!canonical)return null;
 const listKey=x=>x.replace(/\s+/gu,'').replace(/[,，；;]/gu,'、').replace(/(?:\.{3,6}|…{1,2})$/u,'……');
 // Match the entire list, not a substring: every approved physical name,
 // printed ordering and the source's continuation marker must survive.
 const manual=typeof reviewedCorrection==='string'&&listKey(reviewedCorrection)===listKey(canonical);
 return {draft:{text:manual?reviewedCorrection:canonical,review:false,caution:false},manual};
}


// A method comparison lists materials, not commands for their use. An
// unknown item or qualifier makes the entire row fall through normally.
function cleaningMethodMaterials(row){
 const parts=row.trim().replace(/\s+/gu,' ').replace(/,?\s+and\s+([^,]+)$/iu,',$1').split(/\s*,\s*/u);
 if(parts.length<2||parts.length>8||new Set(parts.map(x=>x.toLowerCase())).size!==parts.length)return null;
 const translated=parts.map(part=>{
  const brand=approvedBrandTerm(part);
  if(brand)return brand+' 清潔用品';
  const liquid=cleaningLiquid(part);
  if(liquid)return liquid;
  if(/^wipers?$/iu.test(part))return '擦拭布';
  if(/^MiraWIPEs?[®™]?$/iu.test(part))return part+' 高纖無塵布';
  const products=part.match(/^(Foamtec) products?$/iu);
  return products?products[1]+' 產品':null;
 });
 return translated.every(Boolean)?translated.join('、'):null;
}
export function resolveChamberMethodDraft(source,nativePageLines,reviewedCorrection=null){
 if(typeof source!=='string'||!Array.isArray(nativePageLines)||nativePageLines.length>260)return null;
 const norm=x=>typeof x==='string'?x.trim().replace(/\s+/gu,' '):'';
 const lines=nativePageLines.map(norm),row=norm(source);
 const markers=kind=>new RegExp('^'+kind+' (?:procedure|method)\\s*:$','iu');
 const indices=kind=>lines.flatMap((s,i)=>markers(kind).test(s)?[i]:[]);
 const old=indices('old'),fresh=indices('new');
 if(old.length!==1||fresh.length!==1||fresh[0]!==old[0]+2||
   !lines.slice(0,old[0]).some(x=>/\bchamber\b/iu.test(x)&&/\b(?:PM|cleaning|maintenance)\b/iu.test(x)))return null;
 const oldRow=lines[old[0]+1],newRow=lines[fresh[0]+1];
 if(typeof newRow!=='string'||(row!==oldRow&&row!==newRow)||lines.filter(s=>s.toLowerCase()===row.toLowerCase()).length!==1)return null;
 const oldText=cleaningMethodMaterials(oldRow),newText=cleaningMethodMaterials(newRow);
 if(!oldText||!newText)return null;
 // Only a fully recognized paired method reaches here. For exact printed
 // material lists, use the same canonical reading and trademark spelling as
 // the ordinary translator and the bounded native compositor.
 const canonical=verifiedConsumableMaterialList(source)?.full??(row===oldRow?oldText:newText);
 const listKey=x=>x.trim().replace(/\s+/gu,'').replace(/[,，；;]/gu,'、');
 const manual=typeof reviewedCorrection==='string'&&listKey(reviewedCorrection)===listKey(canonical);
 return {draft:{text:manual?reviewedCorrection:canonical,review:false,caution:false},manual};
}


// Reading keeps the complete labels. If an original one-line box is narrow,
// omit only Chinese scaffolding added to a brand and the duplicate English
// word "Water"; retain DI and IPA abbreviations and every named material.
export function compactChamberMethodField(source,translation,nativePageLines){
 const canonical=resolveChamberMethodDraft(source,nativePageLines)?.draft.text;
 if(!canonical||canonical!==translation)return null;
 const concise=canonical.replace(/(Scotch-Brite[®™]?) 清潔用品(?=、|$)/gu,'$1')
  .replace(/去離子水（DI Water）/gu,'去離子水（DI）');
 return concise===canonical?null:concise;
}


// This is a proposed evaluation procedure, not a verified test result. It
// must describe one machine, a printed PM range, and the same complete method.
export function resolveChamberEvaluationDraft(source,nativePageLines,reviewedCorrection=null){
 if(typeof source!=='string'||!Array.isArray(nativePageLines)||nativePageLines.length>260)return null;
 const norm=x=>typeof x==='string'?x.trim().replace(/\s+/gu,' '):'';
 const lines=nativePageLines.map(norm),row=norm(source);
 const role=/^(?:evaluation|assessment)\s*:/iu;
 const i=lines.indexOf(row);
 if(i<1||lines.lastIndexOf(row)!==i||lines.filter(s=>role.test(s)).length!==1||
    !/^before$/iu.test(lines[i+1]??'')||!/^after$/iu.test(lines[i+2]??'')||
    !lines.slice(0,i).some(x=>/\bchamber\b/iu.test(x)&&/\b(?:PM|cleaning|maintenance)\b/iu.test(x)))return null;
 const m=row.match(/^(?:evaluation|assessment)\s*:\s*(?:it is )?important to use (?:the )?(?:entire|full) (?:([A-Za-z][A-Za-z0-9-]{1,24}[®™]?) )?cleaning (?:technique|method) (?:on a round of|across|over) ([1-9]\d?)( ?[-–] ?)([1-9]\d?) (?:PM[’']?s|preventive maintenance (?:cycles|rounds)) on (?:the )?same (?:tool|machine) to effectively meet (?:the following objectives|the objectives below)\.?$/iu);
 if(!m||Number(m[2])>=Number(m[4]))return null;
 const [,brand,a,separator,b]=m;
 if(brand&&!/[®™]$/u.test(brand)&&!semiconductorNames.some(x=>x.shortEnglish?.split(' ')[0].toLowerCase()===brand.toLowerCase()))return null;
 const canonical='評估：重點是在同一台機台的 '+a+separator+b+' 次預防保養中都採用完整的'+(brand?' '+brand+' ':'')+'清潔法，以有效達到下列目標。';
 // The shared scoped correction may change punctuation, but it must not
 // edit the printed range, brand, scope, or intended (not observed) action.
 const key=x=>x.trim().replace(/[，。；：]/gu,'');
 const manual=typeof reviewedCorrection==='string'&&key(reviewedCorrection)===key(canonical);
 return {draft:{text:manual?reviewedCorrection:canonical,review:false,caution:false},manual};
}
