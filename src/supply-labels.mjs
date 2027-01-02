import {readPrintedScotchDuration} from './native-typed-role-source.mjs';
import {readPrintedAbrasiveRole} from './printed-abrasive-role.mjs';
export {readPrintedAbrasiveRole} from './printed-abrasive-role.mjs';
import {readMeasuredConsumablePack,readRepeatedPrintedConsumablePack} from './measured-consumable-pack.mjs';
import {readLegacyCountedBomRow} from './pdf-legacy-counted-bom.mjs';
import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {miraWipeComparison,miraWipeComparisonText} from './approved-consumable-brands.mjs';
import {foamtecName,wilshireName} from './semiconductor-names.mjs';
// Descriptions use product function in Taiwan Chinese; part numbers stay unchanged.
// References: Foamtec ScrubPAD, ScrubWRIGHT, UltraSOLV and MiraSWAB maker catalogues.
const variants=[
 [/^(?:(\d+)\s+grit\s+)?diamond\s+scrubpad(?:s)?[®™]?$/iu,'鑽石研磨墊'],
 [/^(?:(\d+)\s+grit\s+)?diamond\s+scrubbelt(?:s)?[®™]?$/iu,'鑽石研磨帶'],
 [/^(?:(\d+)\s+grit\s+)?diamond\s+scrubtip(?:s)?[®™]?$/iu,'鑽石研磨頭'],
 [/^(?:(\d+)\s+grit\s+)?diamond\s+scrubdisk(?:s)?[®™]?$/iu,'鑽石研磨盤'],
 [/^scrubwright[®™]?\s+pen$/iu,'腔室細部清潔研磨筆'],
 [/^ultrasolv[®™]?\s+sponge$/iu,'無塵清潔海綿'],
 [/^ultrasolv[®™]?\s+swabs?$/iu,'無塵泡棉清潔棉棒'],
 [/^ultrasolv[®™]?\s+(?:foam\s+)?wipers?$/iu,'無塵泡棉擦拭片'],
 [/^miraswabs?[®™]?$/iu,'超細纖維無塵清潔棉棒'],
 [/^mirawipes?[®™]?$/iu,'高纖無塵布'],
 [/^cushionpad[®™]?(?:\s+(\d+\s*["”″]\s*[x×]\s*\d+\s*["”″]))?$/iu,'泡棉防護墊'],
 [/^scrubpads?[®™]?$/iu,'清潔研磨墊'],
 [/^scrubbelts?[®™]?$/iu,'清潔研磨帶'],
 [/^scrubtips?[®™]?$/iu,'研磨頭'],
 [/^scrubdisks?[®™]?$/iu,'研磨盤'],
];
// Generic source vocabulary, not an edition/manual lookup. Used only to
// index already authenticated visible glyph shapes.
export function nativeConsumableRoleGlyphs(){return Array.from(new Set(variants.flatMap(([,zh])=>Array.from(zh)))).sort();}
function description(t,sku){
 for(const [re,zh] of variants){
   const m=t.match(re);if(!m)continue;
   const spec=m[1];const name=t.replace(/^\d+\s+grit\s+/iu,'').replace(/\s+\d+\s*["”″].*$/u,'');
   return (/^[0-9]+$/u.test(spec??'')?spec+' Grit ':'')+zh+'（'+name+'）'+(spec&&!/^\d+$/u.test(spec)?' '+spec.replace(/\s*[x×]\s*/iu,' × '):'');
 }
 if(/^ultrasolv[®™]?$/iu.test(t)){
   const type={'HT4754':'無塵清潔海綿','HT1732-5':'無塵泡棉清潔棉棒','HT4790-5':'無塵泡棉擦拭片'}[sku];
   if(type)return type+'（'+t+'）';
 }
 return null;
}
// In consumable cleaning, "load/unload" can describe residues on pads, not wafer motion.
function residueLabel(text){
 const clean=text.match(/^(.+?)\s+loaded with (?:process\s+)?(?:deposition|residue)[.]?$/iu);
 if(clean){
  const tool=description(clean[1]);if(tool)return '沾有沉積物的'+tool;
 }
 const state=text.match(/^unloaded\s+(.+?)[.]?$/iu);
 if(state){
  const tool=description(state[1]);if(tool&&/pad|belt|sponge/iu.test(state[1]))return '已清除沉積物的'+tool;
 }
 const rinsed=text.match(/^(.+?)\s+free of (?:process\s+)?(?:deposition|residue) after rins(?:e|ing) in (DI water|UPW)[.]?$/iu);
 if(rinsed){
  const tool=description(rinsed[1]),liquid=/^DI/iu.test(rinsed[2])?'去離子水（DI Water）':'超純水（UPW）';
  if(tool)return '用'+liquid+'沖洗並清除沉積物後的'+tool;
 }
 const unload=text.match(/^as\s+(?:the\s+)?(.+?)\s+(begins?\s+to\s+load|loads?)\s+up\s+with\s+(?:deposition|process residue),\s+pull\s+(?:(.+?)\s+)?across\s+(?:the\s+)?(lightly\s+)?dampened\s+(.+?)\s+to\s+(?:properly\s+)?unload\s+(?:the\s+)?(.+?)[.]?$/iu);
 if(unload){
  const [,source,state,pulled,lightly,spongeName,unloaded]=unload;
  const pad=source.match(/^(?:([a-z]{1,5}\d[a-z0-9-]*)\s+)?((?:\d+\s+grit\s+)?(?:diamond\s+)?scrub(pad|belt)[®™]?)$/iu);
  const sponge=description(spongeName);
  if(pad&&sponge&&/^ultrasolv[®™]?\s+sponge$/iu.test(spongeName)){
   const [,sku,name,kind]=pad;
   const canonical=x=>x.toLowerCase().replace(/[®™]/gu,'').replace(/\s+/gu,' ').trim();
   const matches=x=>[source,name,'scrub'+kind].some(y=>canonical(y)===canonical(x));
   const tool=description(name,sku?.toUpperCase());
   if(tool&&matches(unloaded)&&(!pulled||/^it$/iu.test(pulled)||matches(pulled))){
    const isPad=/^pad$/iu.test(kind),type=isPad?'研磨墊':'研磨帶';
    const nameWithSku=(sku?sku+' ':'')+tool;
    return nameWithSku+(/^begins?/iu.test(state)?'開始':'')+'沾到沉積物時，把'+type+'在'+(lightly?'稍微':'')+'沾濕的'+sponge+'表面拉過，把'+(isPad?'墊':'帶')+'上的沉積物留在海綿上。';
   }
  }
 }
 return null;
}
// The canonical tagged role uses one name in reading and painting. Brand
// spelling/marks and dimensional notation come from this very source row.
function canonicalListLabel(source,existing){
 const parsed=existing.match(/^(.*?)（([^）]+)）.*$/u);
 if(!parsed)return null;
 const [,zh,printed]=parsed;
 const brand=printed.match(/^((?:UltraSOLV|ScrubWRIGHT)[®™]?)\s+(?:Sponge|Swabs?|(?:Foam )?Wipers?|Pen)$/iu)?.[1]??printed;
 const dimensions=source.match(/\s+(\d+(?:\.\d+)?\s*["”″]\s*[x×]\s*\d+(?:\.\d+)?\s*["”″])$/iu)?.[1];
 return brand+' '+zh+(dimensions?' '+dimensions:'');
}
// A self-contained counted maintenance supply row, not an inference from
// a vendor's default catalog spec or a reference to a tooling procedure.
function diamondScrubTipSupply(source){
 const m=source.trim().match(/^([•●]?\s*\(\d{1,4}\)\s+)([A-Z]{1,8}\d[A-Z0-9]*(?:-[A-Z0-9]+)*)\s+(\d{2,4}\s+grit)\s+(Diamond)\s+(ScrubTIP[®™]?)$/iu);
 if(!m)return null;
 const [,prefix,sku,grade,material,brand]=m;
 const lead=prefix+sku+' '+grade+' 鑽石研磨頭';
 return {full:lead+'（'+material+' '+brand+'）',compact:lead+'（'+brand+'）'};
}
export function resolveDiamondScrubTipSupply(source,reviewedCorrection=null){
 const names=diamondScrubTipSupply(source);
 if(!names)return null;
 // An explicit scoped correction still must carry every source literal and
 // the verified product type. Accept the bracketed short name as equivalent.
 const manual=reviewedCorrection===names.full||reviewedCorrection===names.compact;
 return {draft:{text:manual?reviewedCorrection:names.full,review:false,caution:false},manual};
}
// Closed native supply syntax: printed brand and product role; no SKU
// lookup can add a quantity, substitute a vendor, or conflate alternatives.
function nativeUltraSolvBom(source){
 const m=source.trim().match(/^(?<bullet>[•●]\s*)(?:(?<quantity>\([0-9]{1,4}(?:\s*[-–]\s*[0-9]{1,4})?\)|[0-9]{1,4}[x×])(?<gap>\s+))?(?<sku>[A-Z]{1,8}\d[A-Z0-9]*(?:-[A-Z0-9]+)*)(?:\s+or\s+(?<other>[A-Z]{1,8}\d[A-Z0-9]*(?:-[A-Z0-9]+)*))?(?<separator>\s*:\s*|\s+)(?<brand>UltraSOLV[®™]?)\s+(?<name>Sponge|Swabs?|(?:Foam )?Wipers?)$/iu);
 if(!m)return null;
 const {bullet,quantity,gap,sku,other,separator,brand,name}=m.groups;
 const range=quantity?.match(/^\((\d+)\s*[-–]\s*(\d+)\)$/u);
 const multiplied=Boolean(quantity&&/[x×]$/iu.test(quantity));
 const colon=separator.includes(':');
 if(range&&Number(range[1])>=Number(range[2])||other&&other.toLowerCase()===sku.toLowerCase()||
    !quantity&&!colon||!colon&&!range&&!multiplied&&!other&&!/^Foam Wipers?$/iu.test(name))return null;
 const names=description(brand+' '+name);
 if(!names)return null;
 const lead=bullet+(quantity?quantity+gap:'')+sku+(other?' 或 '+other:'')+separator;
 // Swabs prints no cleanliness qualifier. A tight visual row may use
 // the short foam tool name while full reading retains the approved gloss.
 const shortName=/^Swabs?$/iu.test(name)?'泡棉清潔棒':names.replace(/（[^）]+）$/u,'');
 // Only an explicit multiplied count + one Sponge role has this complete
 // brand-first reading. Keep the separately proved retained-paint cohort unchanged.
 const canonical=multiplied&&!other&&!colon&&/^Sponge$/iu.test(name)?lead+brand+' '+shortName:null;
 return {full:lead+names,compact:lead+shortName+'（'+brand+'）',canonical,retained:other&&range&&/^(?:Foam )?Wipers?$/iu.test(name)?lead+brand+' '+shortName:null};
}
export function resolveNativeUltraSolvBom(source,reviewedCorrection=null){
 const names=nativeUltraSolvBom(source);
 if(!names)return null;
 const manual=reviewedCorrection===names.full||reviewedCorrection===names.compact||typeof names.canonical==='string'&&reviewedCorrection===names.canonical||typeof names.retained==='string'&&reviewedCorrection===names.retained;
 return {draft:{text:manual?reviewedCorrection:names.retained??names.canonical??names.full,review:false,caution:false},manual};
}
export function readRetainedNativeUltraSolvBom(source){return nativeUltraSolvBom(source)?.retained??null;}
export function preferredVerifiedUltraSolvRow(source,translation){
 const names=nativeUltraSolvBom(source);
 if(names&&typeof names.canonical==='string'&&translation===names.canonical)return names.canonical;
 return names&&(translation===names.full||translation===names.compact||translation===names.retained)?names.retained??names.compact:null;
}
// This closed counted BOM label is displayed by function, not by brand.
export function nativeMiraWipeBom(source){
 const row=source.match(/^([•●]\s*\(\d{1,4}\)\s+)([A-Z]{2,8}\d[A-Z0-9]*-[A-Z0-9]+)\s+MiraWIPE®$/u);
 return row?row[1]+row[2]+' 高纖無塵布':null;
}
export function readSupplyLabel(input,exactTerms){
 const t=input.trim();
 const printedAbrasive=readPrintedAbrasiveRole(t);
 if(printedAbrasive)return printedAbrasive;
 const measured=readMeasuredConsumablePack(t);if(measured)return measured;
 const legacyBom=readLegacyCountedBomRow(t);
 if(legacyBom)return legacyBom;
 // Distinct counted attachment roles: hook-faced rounded head goes on
 // the handle; loop-backed foam goes on the head, not on the handle.
 const counted=t.match(/^([•●]\s*\(\d{1,4}\)\s+)(.+)$/u);
 if(counted){
  const [,prefix,body]=counted;
  // Keep the printed inch marker and measured length byte-for-byte.
  // Only a known foam swab and the explicitly printed angle option qualify.
  const sizedSwab=body.match(/^([A-Z]{2,8}\d[A-Z0-9]*(?:-[A-Z0-9]+){1,3})\s+(\d{1,3}(?:\.\d{1,3})?\s*["”″])\s+(UltraSOLV[®™]?[ \t]+Swabs?)( with angle)?$/iu);
  if(sizedSwab){
   const [,sku,length,identity,angled]=sizedSwab;
   return prefix+sku+' '+length+' 無塵泡棉清潔棉棒（'+identity+(angled?'，斜角型':'')+'）';
  }
  if(/^rounded heads? for handle (?:w\/|with\s+)hook$/iu.test(body))
   return prefix+'握柄用圓頭（圓頭帶黏扣鉤面）';
  const foam=body.match(/^(UltraSOLV[®™]?) Foam sets? (?:w\/|with\s+)loop to attach to head$/iu);
  if(foam)return prefix+foam[1]+' 泡棉組（帶黏扣環面，可固定在工具頭）';
  const nestedPad=body.match(/^(\d{2,4}D Grit) (ScrubPAD[®™]?) sets? (?:w\/|with\s+)loop to attach to head$/iu);
  if(nestedPad)return prefix+nestedPad[1]+' '+nestedPad[2]+' 研磨墊組（帶黏扣環面，可固定在工具頭）';
  const nestedWipe=body.match(/^(MiraWIPE[®™]?) sets? (?:w\/|with\s+)loop to attach to head$/iu);
  if(nestedWipe)return prefix+nestedWipe[1]+' 高纖無塵布組（帶黏扣環面，可固定在工具頭）';
  const tip=body.match(/^(\d{2,4}D Grit) (ScrubTIP[®™]?) (?:w\/|with\s+)lollipop head to attach to handle$/iu);
  if(tip)return prefix+tip[1]+' '+tip[2]+' 棒棒糖型研磨頭（裝於握柄）';
  const grip=body.match(/^([A-Z]{2,5}\d{2,5}) (ErgoSCRUB[®™]?) Soft Handle (?:w\/|with\s+)Loop$/iu);
  if(grip)return prefix+grip[1]+' '+grip[2]+' 軟握柄（帶環面）';
 }
 const wipe=nativeMiraWipeBom(t);
 if(wipe)return wipe;
 const native=resolveNativeUltraSolvBom(t);
 if(native)return native.draft.text;
 const tip=diamondScrubTipSupply(t);
 if(tip)return tip.full;
 const grit=t.match(/^(\d{2,4})\s+Diamond\s+Grit$/iu);
 if(grit)return grit[1]+' Grit 鑽石磨粒';
 const residue=residueLabel(t);
 if(residue)return residue;
 const wet=t.match(/^lightly\s+dampen(?:\s+the)?\s+(.+?)\s+with\s+(DI water|IPA|UPW)(?:\s*\(see fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,5})\))?[.]?$/iu);
 if(wet){
   const part=description(wet[1]), liquid={'di water':'去離子水（DI Water）','ipa':'異丙醇（IPA）','upw':'超純水（UPW）'}[wet[2].toLowerCase()];
   if(part)return '用'+liquid+'稍微沾濕'+part+'。'+(wet[3]?'見圖 '+wet[3].split(/\s*(?:&|and|,)\s*/iu).join('、')+'。':'');
 }
 const wall=t.match(/^fig(?:ure)?\.?\s+(\d+[a-z]?)\s*[:：]\s*(scrubbing top portion of(?: the)? chamber walls|wiping degas chamber wall(?: clean)?)[.]?$/iu);
 if(wall){
  const action=/^scrubbing/iu.test(wall[2])?'刷洗腔室內壁上方。':/ clean$/iu.test(wall[2])?'把除氣腔室（Degas Chamber）內壁擦乾淨。':'擦拭除氣腔室（Degas Chamber）內壁。';
  return '圖 '+wall[1]+'：'+action;
 }
 const paired=t.match(/^(CushionPAD[®™]?) and Degas Heater lift ring$/iu);
 if(paired)return description(paired[1])+'與除氣加熱器（Degas Heater）的升降環（Lift Ring）';
 if(/^Degas Heater lift ring$/iu.test(t))return '除氣加熱器（Degas Heater）的升降環（Lift Ring）';

 const caption=t.match(/^fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,4})\s*[:：]\s*remov(?:e|ing)\s+(?:the\s+)?(.+?)[.]?$/iu);
 if(caption){
  const action={
    'degas heater lift ring':'拆下除氣加熱器（Degas Heater）的升降環（Lift Ring）',
    'lift ring':'拆下升降環（Lift Ring）','target':'拆下靶材（Target）',
    'shield':'拆下遮罩（Shield）','process residue':'清除製程殘留物（Process Residue）',
    'process-induced residue':'清除製程殘留物（Process-Induced Residue）','residue':'清除殘留物（Residue）',
  }[caption[2].toLowerCase()];
  if(action)return '圖 '+caption[1].split(/\s*(?:&|and|,)\s*/iu).join('、')+'：'+action;
 }
 const summary=t.match(/^(\d+)\+\s+hours\s+using\s+DI water\s*&\s*IPA\s+with\s+(\d+)\+\s+wipes\s+Recovery time:\s+(\d+)\s+to\s+(\d+)\s+hours\s+Interval:\s+PM Degas Chamber every\s+(\d+)\s+to\s+(\d+)\s+weeks$/iu);
 if(summary)return '作業時間 '+summary[1]+' 小時以上，使用去離子水（DI Water）、異丙醇（IPA）及 '+summary[2]+' 片以上的擦拭布。機台恢復需 '+summary[3]+' 至 '+summary[4]+' 小時。除氣腔室每 '+summary[5]+' 至 '+summary[6]+' 週保養一次。';
 const oldWork=t.match(/^(\d+)\+\s+hours\s+using\s+DI water\s*&\s*IPA\s+with\s+(\d+)\+\s+wipes$/iu);
 if(oldWork)return '作業時間 '+oldWork[1]+' 小時以上，使用去離子水（DI Water）、異丙醇（IPA）及 '+oldWork[2]+' 片以上的擦拭布。';
 const scheduledInterval=t.match(/^Interval:\s+PM Degas Chamber every\s+(\d+)\s+to\s+(\d+)\s+weeks$/iu);
 if(scheduledInterval)return '保養週期：除氣腔室每 '+scheduledInterval[1]+'～'+scheduledInterval[2]+' 週保養一次。';
 const interval=t.match(/^Interval:\s+able to extend chamber PM out\s+(\d+(?:\.\d+)?)x\s+to\s+(\d+(?:\.\d+)?)x\s+current interval$/iu);
 if(interval)return '保養週期：可延長至目前的 '+interval[1]+'～'+interval[2]+' 倍。';
 const scotch=t.match(/^(\*?)(Scotch-Brite[®™]?) is (a registered trademark|a trademark|trademark) of (3M(?: Corporation)?)[.]?$/iu);
 if(scotch)return scotch[1]+scotch[2]+' 是 '+scotch[4]+' 的'+(/^a registered/iu.test(scotch[3])?'註冊':'')+'商標。';
 if(/^\*?Applied Materials® and Endura® are registered trademarks of Applied Materials,? Inc\.?$/iu.test(t))return (t.startsWith('*')?'＊':'')+'Applied Materials® 與 Endura® 均為應用材料公司的註冊商標。';
 const diskPlate=t.match(/^(•\s*\(\d{1,3}\)\s+HT\d{4,8}[A-Z]{0,3}(?:-\d+)? FirmWIPE[®™]?) Disk Foam Plate$/iu);
 if(diskPlate)return diskPlate[1]+' 圓形泡棉板';
 const appNote=t.match(/^(•\s*\(\d{1,3}\)\s+AN-[A-Z0-9]{3,20}) Document Application Note$/iu);
 if(appNote)return appNote[1]+' 應用說明文件';
 const lamKit=t.match(/^(LAM (?:POLY|OXIDE) ETCH PM) Kit$/iu);
 if(lamKit)return lamKit[1]+' 套件';
 const producerKit=t.match(/^(AMAT Producer[®™]?) Heater (PM) Kit$/iu);
 if(producerKit)return producerKit[1]+' 加熱器 '+producerKit[2]+' 套件';
 const enduraTiN=t.match(/^(AMAT ENDURA[®™]? CVD\s*\/\s*PVD TiN) DEPOSITION$/iu);
 if(enduraTiN)return enduraTiN[1]+' 沉積';
 const kit=t.match(/^(AMAT\s+ENDURA[®™*]?)\s+Degas Chamber PM Kit\s+PM Kit P\/N:\s+([A-Z0-9-]+)$/iu);
 if(kit)return kit[1]+' 除氣腔室保養套件，料號：'+kit[2];
 const kitName=t.match(/^(AMAT\s+ENDURA[®™*]?)\s+Degas Chamber PM Kit$/iu);
 if(kitName)return kitName[1]+' 除氣腔室保養套件';
 const kitNumber=t.match(/^PM Kit P\/N:\s+([A-Z]{2,8}\d[A-Z0-9-]{2,22})$/iu);
 if(kitNumber)return '料號：'+kitNumber[1];

 const withTools=t.match(/^(\d+(?:\.\d+)?)\s+hours?\s+using\s+(.+)$/iu);
 if(withTools){
  const recovery=withTools[2].match(/\s+Recovery time\s*:\s*(?:(\d+(?:\.\d+)?)\s*hours?\.?)?$/iu);
  const raw=recovery?withTools[2].slice(0,recovery.index):withTools[2];
  const names=raw.split(/,?\s+and\s+|,\s*/iu).map(x=>description(x));
  if(names.length>1&&names.every(Boolean))return '作業時間 '+withTools[1]+' 小時，使用'+names.join('、')+'。'+(recovery?'機台恢復時間：'+(recovery[1]?recovery[1]+' 小時。':''):'');
 }
 const pairedWipers=t.match(/^(MiraWipes?[®™]?) and (MiraSwabs?[®™]?)$/iu);
 if(pairedWipers)return description(pairedWipers[1])+'與'+description(pairedWipers[2]);
 const and=t.match(/^and\s+(MiraSWABS?|MiraWIPES?)[®™]?$/iu);
 if(and)return '及'+description(and[1]);
 const entries=t.split(/\s+(?=[•●]\s*\()/u);
 if(entries.every(x=>/^[•●]\s*\(/u.test(x))||entries.length===1&&/^\(\d+\)\s/u.test(t)){
  const translated=entries.map(entry=>{
   const repeated=readRepeatedPrintedConsumablePack(entry);
   if(repeated){
    const sku=entry.match(/^.*?\)\s+([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)/iu)?.[1]?.toLowerCase();
    return /^[•●]/u.test(entry)&&exactTerms?.canonicalConsumableKeys?.has(sku)?repeated.tagged:repeated.full;
   }
   const m=entry.match(/^((?:[•●]\s*)?\(\d+\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/iu);
   if(!m)return null;
   const pack=m[3].match(/^(.+?)\s+\((\d+)\s+([A-Za-z®™ ]+)\)$/u);
   const raw=pack?.[1]??m[3];
   // The printed suffix can also state the grade; accept one grade only and
   // never use a catalogue's default grade for an unbulleted printed row.
   const trailing=!pack&&raw.match(/^(Diamond Scrub(?:PAD|BELT)[®™]?),\s+(\d{1,4}) Grit$/iu);
   let name=description(trailing?trailing[2]+' Grit '+trailing[1]:raw,m[2].toUpperCase());
   if(!name&&!pack&&/^Documentation Application Note$/iu.test(raw))name='應用說明文件';
   if(!name)return null;
   const key=m[2].toLowerCase();
   const fixed=exactTerms?.get(key);
   if(/^[•●]/u.test(m[1])&&exactTerms?.canonicalConsumableKeys?.has(key)){
     const canonical=canonicalListLabel(pack?.[1]??m[3],name);
     if(canonical)name=canonical;
   }else if(!trailing&&/^[•●]/u.test(m[1])&&fixed?.endsWith('（'+m[2].toUpperCase()+'）')&&fixed.includes('（'))
     name=name.replace(/^[^（]+(?=（)/u,fixed.slice(0,fixed.indexOf('（')));
   if(!pack)return m[1]+m[2]+' '+name;
   if(/^Mira(?:WIPEs?|SWABs?)[®™]?$/iu.test(pack[3]))return null;
   const kind=pack[3].toLowerCase().replace(/[®™]/gu,'').trim();
   const listed=pack[1].toLowerCase().replace(/[®™]/gu,'').trim();
   if(kind!==listed&&!['swabs','wipers'].some(k=>kind===k&&listed.endsWith(' '+k)))return null;
   if(!/(?:swabs|wipers|wipes)$/u.test(kind))return null;
   // A parenthetical count can be the line total; do not invent a per-pack count.
   return m[1]+m[2]+' '+name+'（'+pack[2]+(/swabs$/u.test(kind)?' 支':' 片')+'）';
  });
  if(translated.every(Boolean))return translated.join(' ');
 }
 if(/^(?:VACC?UM|VACUU?M)\s+CHAMBER\s*[:：]?$/iu.test(t))return '真空腔室（Vacuum Chamber）'+(/[:：]$/u.test(t)?'：':'');
 if(/^VACUUM CHAMBER PRODUCTS\s*[:：]?$/iu.test(t))return '真空腔室清潔耗材：';
 if(/^\(\d+\s+MIRA(?:SWABS|WIPES)[®™]?\)?$/iu.test(t)){
  const m=t.match(/^\((\d+)\s+(MIRA(?:SWABS|WIPES)[®™]?)/iu);
  return '（'+m[1]+(/SWABS/iu.test(m[2])?' 支）':' 片）');
 }
 if(/^swabs$/iu.test(t))return '清潔棉棒';
 const m=t.match(/^wipers\s*\((\d+)\s+wipers\)$/iu);
 if(m)return '擦拭片（'+m[1]+' 片）';
 return description(t);
}
// A figure's clearly named tool, action and target are separate from model prose.
// Scope the grammar to a figure and decline unfamiliar modifiers.
const parts = {
 'degas heater':'除氣加熱器','degas heater assembly':'除氣加熱器總成','heater assembly':'加熱器總成',
 'degas chamber':'除氣腔室','preclean chamber':'預清洗腔室','transfer chamber':'傳送腔室','process chamber':'製程腔室',
 'degas chamber lift ring':'除氣腔室升降環','lift ring':'升降環',
 'slit valve':'狹縫閥','chamber':'腔室','lift ring inserts':'升降環嵌件',
 'hot plate':'加熱盤','hot plate assembly':'加熱盤總成','etch hot plate':'蝕刻加熱盤',
};
const fixedPart=x=>parts[x.toLowerCase()]?parts[x.toLowerCase()]+'（'+x+'）':null;
export const cleaningPart=x=>fixedPart(x.trim().replace(/^(?:the|an?)\s+/iu,''));
export const cleaningLiquid=x=>({'di water':'去離子水（DI Water）',ipa:'異丙醇（IPA）',upw:'超純水（UPW）'})[x.toLowerCase()]??null;
export function cleaningTool(raw){
 const x=raw.trim().replace(/^(?:the|an?)\s+/iu,'');
 const sku=x.match(/^([A-Z]{2,6}\d[A-Z0-9-]*)\s+(.+)$/iu);
 const desc=description(sku?.[2]??x,sku?.[1]?.toUpperCase());
 return desc?(sku?sku[1]+' ':'')+desc:null;
}

function captionTarget(raw){
 const x=raw.replace(/^(?:the|an?)\s+/iu,'').trim();
 const direct=fixedPart(x);
 if(direct)return direct;
 const relation=x.match(/^(?:small portion of|(?:entire )?surface of|(?:all )?of|areas throughout|edges and tight areas throughout|tight (?:areas and )?grooves along (?:the )?top of|top and bottom portion of)\s+(?:the\s+)?(.+)$/iu);
 if(relation){
  const node=fixedPart(relation[1].replace(/ area$/iu,''));
  if(!node)return null;
  const rest=x.slice(0,x.length-relation[1].length).trim().toLowerCase();
  if(rest.startsWith('small portion'))return node+'的一小區域';
  if(rest.startsWith('edges and tight areas'))return node+'各處的邊緣與狹窄區域';
  if(rest.startsWith('tight areas and grooves'))return node+'頂部的狹窄區域與溝槽';
  if(rest.startsWith('tight grooves'))return node+'頂部狹槽';
  if(rest.startsWith('areas throughout'))return node+'各區域';
  if(rest.startsWith('top and bottom'))return node+'區域的上方和下方';
  if(rest.startsWith('entire surface'))return node+'的整個表面';
  if(rest.startsWith('surface'))return node+'的表面';
  return '整個'+node;
 }
 if(/^entire /iu.test(x)){const node=fixedPart(x.slice(7));return node?'整個'+node:null;}
 const inserted=x.match(/^lift ring inserts along (?:the )?edge of (.+)$/iu);
 if(inserted){const node=fixedPart(inserted[1]);if(node)return node+'邊緣的升降環嵌件（lift ring inserts）';}
 return null;
}
// Use only from a recognized figure-address path. A direction-caption and
// an observed residue comparison are different source roles, not general
// maintenance instructions. None of amount, liquid, speed or extra steps
// may be inferred. Keep any printed brand and mark exactly as captured.
// Illustrations only: pair a known tool with an exact pictured action and
// object. Liquid preparation is not interchangeable with actual wiping.
function readFigureWipeFamilies(t){
 const sponge = String.raw`(UltraSOLV[®™]?) Sponge`, wiper=String.raw`(MiraWIPES?[®™]?)`;
 const caption=re=>t.match(new RegExp('^'+re+'$','iu'));
 const S=brand=>brand+' 無塵清潔海綿', W=brand=>brand+' 高纖無塵布';
 const F=brand=>brand+' 泡棉擦拭片';
 if(/^protect the wafer chuck with clean room wipes$/iu.test(t))return '用無塵室擦拭布保護晶圓吸盤。';
 const chamber=caption(String.raw`(wipe|pre-wipe) chamber with `+sponge);
 if(chamber)return (/^pre-/iu.test(chamber[1])?'先':'')+'用 '+S(chamber[2])+'擦拭 Chamber。';
 const residue=caption(String.raw`wipe deposition with `+sponge);
 if(residue)return '用 '+S(residue[1])+'擦除沉積物。';
 const loosened=caption(String.raw`wiping the scrubbed area with a damp `+sponge+String.raw` to remove loosened residue`);
 if(loosened)return '用沾濕的 '+S(loosened[1])+'擦拭刷洗過的區域，清除已鬆脫的殘留物。';
 const preparing=caption(String.raw`lightly dampened `+sponge+String.raw` preparing to wipe chamber`);
 if(preparing)return '準備用稍微沾濕的 '+S(preparing[1])+'擦拭 Chamber。';
 const wiped=caption(String.raw`wiping the scrub areas using the `+sponge);
 if(wiped)return '用 '+S(wiped[1])+'擦拭刷洗過的區域。';
 const vat=caption(String.raw`wipe-down VAT valve using `+sponge);
 if(vat)return '用 '+S(vat[1])+'擦拭 VAT 閥。';
 const vatWiper=caption(wiper+String.raw` wiping VAT valve`);
 if(vatWiper)return '用 '+W(vatWiper[1])+'擦拭 VAT 閥。';
 const process=caption(String.raw`use the `+wiper+String.raw` Wiper to wipe out the process chamber`);
 if(process)return '用 '+W(process[1])+'把製程 Chamber 擦拭乾淨。';
 const first=caption(String.raw`saturate `+wiper+String.raw` with (IPA) for initial wipe down`);
 if(first)return '讓 '+W(first[1])+'吸飽 '+first[2]+'，供第一輪擦拭使用。';
 const last=caption(String.raw`taking remaining `+wiper+String.raw` and performing a final wipe procedure`);
 if(last)return '取用剩下的 '+W(last[1])+'，進行最後一道擦拭。';
 const wet=t.match(/^(applying fresh DI water to|dampen) (UltraSOLV[®™]?) foam wipe( in DI water)?$/iu);
 if(wet&&/^applying/iu.test(wet[1])&&!wet[3])return '將新的去離子水加到 '+F(wet[2])+'上。';
 if(wet&&/^dampen$/iu.test(wet[1])&&wet[3])return '用去離子水沾濕 '+F(wet[2])+'。';
 const heater=caption(String.raw`wiping heater plate with (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? `+wiper+String.raw`) and alcohol`);
 if(heater)return '用 '+W(heater[1])+'搭配酒精擦拭加熱板。';
 const ports=t.match(/^use (UltraSOLV[®™]?) foam swabs? to wipe out deposition from manometer ports$/iu);
 if(ports)return '用 '+ports[1]+' 泡棉清潔棉棒擦除壓力計接孔內的沉積物。';
 const seals=caption(wiper+String.raw` with (IPA) wiping out seals`);
 if(seals)return '用 '+W(seals[1])+'搭配 '+seals[2]+' 擦拭密封件。';
 const tool=caption(String.raw`use `+wiper+String.raw` with (IPA) for final tool wipe down`);
 if(tool)return '用 '+W(tool[1])+'搭配 '+tool[2]+'，對機台做最後一道擦拭。';
 const lid=caption(String.raw`wipe entire chamber with (IPA) (?:&|and) `+wiper+String.raw` just prior to closing chamber lid`);
 if(lid)return '即將關上 Chamber 上蓋前，用 '+lid[1]+' 搭配 '+W(lid[2])+'擦拭整個 Chamber。';
 return null;
}

// Equipment-specific photo roles with closed, source-stated tools, liquids,
// geometry and sequence. The repeated wear captions are content rules, not
// replay of any previous page or document position.
function readProcessFigureRoles(t){
 const wipe=String.raw`(MiraWIPE[®™]?)`, withSource=String.raw`(?:w/\s*|with\s+)`;
 const R=pattern=>t.match(new RegExp('^'+pattern+'$','iu'));
 const W=brand=>brand+' 高纖無塵布', S=brand=>brand+' 無塵清潔海綿', C=brand=>brand+' 無塵清潔棉棒';
 const coater=R(String.raw`wiping areas throughout (Cleantrack) Coater using `+wipe+' '+withSource+'Acetone');
 if(coater)return '用 '+W(coater[2])+'搭配丙酮擦拭 '+coater[1]+' 塗佈機各處。';
 const develop=R('clean off developer residue using '+wipe+' '+withSource+'DI water');
 if(develop)return '用 '+W(develop[1])+'搭配去離子水，清除顯影劑殘留物。';
 const bowl=R('developer residue on bowl assembly easily removed using '+wipe+' '+withSource+'DI water');
 if(bowl)return '用 '+W(bowl[1])+'搭配去離子水，即可輕鬆清除杯槽組件上的顯影劑殘留物。';
 const leftover=R('use '+wipe+' to wipe out remaining areas of developer module');
 if(leftover)return '用 '+W(leftover[1])+'把顯影模組其餘區域擦乾淨。';
 const panel=R(String.raw`use `+wipe+String.raw` to wipe top (?:&|and) back of developer module panel`);
 if(panel)return '用 '+W(panel[1])+'擦拭顯影模組面板的上方與背面。';
 const wear=t.match(/^(MiraWIPE[®™]?|Fab wiper) abrasion analysis after wiping surface with (\d{1,3}(?:\.\d{1,3})?) (?:&|and) (\d{1,3}(?:\.\d{1,3})?) Roughness Avg$/iu);
 if(wear)return '用'+(/^fab wiper$/iu.test(wear[1])?'廠內擦拭布':' '+W(wear[1]))+'擦拭平均粗糙度為 '+wear[2]+' 與 '+wear[3]+' 的表面後，分析擦拭布的磨耗情形。';
 const fold=R('fold '+wipe+' under (MiniMOP) head and rotate head to hold '+wipe+' in place');
 if(fold&&fold[1]===fold[3])return '把 '+W(fold[1])+'折到 '+fold[2]+' 工具頭下方，再轉動工具頭固定布料。';
 const fixed=R(wipe+' lightly dampened with (IPA) firmly in place on (MiniMOP) head');
 if(fixed)return '用 '+fixed[2]+' 稍微沾濕的 '+W(fixed[1])+'已牢牢固定在 '+fixed[3]+' 工具頭上。';
 const oven=R('(MiniMOP) '+withSource+wipe+' cleaning (TEL Cleantrack) (BakeOven)');
 if(oven)return '用裝有 '+W(oven[2])+'的 '+oven[1]+' 清潔 '+oven[3]+' 烘烤爐（'+oven[4]+'）。';
 const swab=t.match(/^lightly dampen (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? UltraSOLV[®™]?) swab with DI water$/iu);
 if(swab)return '用去離子水稍微沾濕 '+C(swab[1])+'。';
 const squeeze=R(String.raw`squeeze (UltraSOLV[®™]?) swab head with `+wipe+' to remove excess solvent');
 if(squeeze)return '用 '+W(squeeze[2])+'擠壓 '+C(squeeze[1])+'頭，去除多餘溶劑。';
 const stack=R('wipe (BakeOven) stack area in a top-down, back-front manner using '+wipe);
 if(stack)return '用 '+W(stack[2])+'，由上往下、由後往前擦拭 '+stack[1]+' 烘烤爐的堆疊區域。';
 const pair=t.match(/^dampen (UltraSOLV[®™]?) sponge and (Diamond ScrubPAD[®™]?) with DI(?: water)?$/iu);
 if(pair)return '用去離子水沾濕 '+S(pair[1])+'與鑽石研磨墊（'+pair[2]+'）。';
 const plate=t.match(/^(UltraSOLV[®™]?) sponge wiping chamber plate (?:&|and) wall$/iu);
 if(plate)return '用 '+S(plate[1])+'擦拭 Chamber 的板件和內壁。';
 const chuck=t.match(/^dampened (UltraSOLV[®™]?) sponge wiping e-chuck$/iu);
 if(chuck)return '用沾濕的 '+S(chuck[1])+'擦拭靜電吸盤（e-chuck）。';
 return null;
}

// This phrase is a resultative (wipe the area free of deposition), not
// an observation that the area was already clear. Require the same figure
// and tool in a uniquely identified nearby instruction.
export function readBoundDepositionRemovalFigure(source,figure,body,lines){
 const norm=x=>x.trim().replace(/\s+/gu,' ');
 const caption=norm(body).match(/^(UltraSOLV[®™]?) sponge wiping area free of deposition[.]?$/iu);
 if(!caption||!Array.isArray(lines))return null;
 const anchored=lines.flatMap((x,i)=>typeof x==='string'&&norm(x)===norm(source)?[i]:[]);
 if(anchored.length!==1)return null;
 const i=anchored[0],nearby=lines.slice(Math.max(0,i-5),i);
 const candidates=nearby.flatMap(text=>{
   if(typeof text!=='string')return [];
   const anchor=norm(text).match(/^As loose deposition begins to build up within the process chamber, take (UltraSOLV[®™]?) Sponge and wipe the area free of deposition \(See Fig\.? (\d{1,3}[a-z]?)\)[.]?$/iu);
   return anchor?.[1]===caption[1]&&anchor[2]===figure?[anchor]:[];
 });
 if(candidates.length!==1)return null;
 // A qualifier can be imperative, passive, or a nominal approval
 // condition. Bind the affected action and substrate, not an unrelated
 // sponge maintenance step or supervisor reference.
 const modality=/\b(?:only|unless|until|do not|should not|must not|may not|not to be|never|avoid|not (?:permitted|allowed|approved)|cannot|forbidden|prohibit(?:ed|ion)?|restrict(?:ed|ion|ions)?|conditional on|subject to|approv(?:al|ed)|permissions?|clearance|sign[- ]?off)\b/iu;
 const action=/\b(?:wip(?:e[sd]?|ing)|remov(?:e[sd]?|al|ing)|clear(?:s|ed|ing|ance)?)\b/iu;
 const residue=/\bdeposition\b/iu;
 const tool=/\b(?:UltraSOLV|sponge)\b/iu;
 const sameStep=/\b(?:this|same|that) (?:step|wipe|wiping|operation|action)\b/iu;
 const directUse=/\b(?:do not|must not|never|avoid)\s+(?:using|use|wipe with)\s+(?:the\s+)?(?:UltraSOLV[®™]?\s+)?sponge\b/iu;
 const conflict=lines.slice(Math.max(0,i-5),i+6).filter((_,offset)=>Math.max(0,i-5)+offset!==i)
    .some(text=>typeof text==='string'&&text.split(/(?<=[.!?;])\s+/u).some(clause=>
      modality.test(clause)&&tool.test(clause)&&(action.test(clause)&&residue.test(clause)||sameStep.test(clause)||directUse.test(clause))));
 const draft='用 '+caption[1]+' 無塵清潔海綿擦除該區域的沉積物。';
 return conflict?{conflict:true,draft}:draft;
}

// Actual figure caption roles can be read without inference only when a
// distinct same-page instruction explicitly names the pictured tool/object
// and the identical printed figure reference. The caption remains a
// description: do not import additional SKU, solvent or operational steps.
export function readBoundMaintenanceFigureCaption(source,figure,body,lines,terms){
 const norm=x=>x.trim().replace(/\s+/gu,' '),sameText=(a,b)=>norm(a)===norm(b);
 if(typeof source!=='string'||typeof body!=='string'||typeof figure!=='string'||!/^\d{1,3}[a-z]?$/iu.test(figure)||!Array.isArray(lines)||lines.length>1200||
  !(terms instanceof Map)||[terms.userKeys,terms.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase()))))return null;
 const original=norm(source).match(/^Fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*:\s*(.+)$/iu);if(!original||original[1].toLowerCase()!==figure.toLowerCase()||!sameText(original[2],body))return null;
 const captions=lines.flatMap((x,i)=>typeof x==='string'&&sameText(x,source)?[i]:[]);
 if(captions.length!==1)return null;const ordinal=captions[0],caption=norm(body);
 const ref=text=>{const matches=[...text.matchAll(/\(See Fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\)/giu)];return matches.length===1&&matches[0][1].toLowerCase()===figure.toLowerCase();};
 const refs=lines.flatMap((line,index)=>typeof line==='string'&&ref(norm(line))?[{text:norm(line),index}]:[]),near=x=>x.index<ordinal&&ordinal-x.index<=12;
 if(/^Using swabs? to remove residue in (?:the )?plug holes[.]?$/iu.test(caption)){
  const anchors=refs.filter(({text})=>{
   const m=text.match(/\b(?:use|using) ([A-Z]{2,6}\d[A-Z0-9-]*) to remove (?:any )?process residue in (?:the )?plug holes\s*\(See Fig(?:ure)?\.?\s+\d{1,3}[a-z]?\)[.]?$/iu);
   if(!m)return false;
   const swabs=[...text.matchAll(/\b([A-Z]{2,6}\d[A-Z0-9-]*)\s+swabs?\b/giu)];
   return swabs.some(q=>q[1]===m[1]);
  });
  if(anchors.length!==1||!near(anchors[0])||lines.some(x=>typeof x==='string'&&/\b(?:do not|never|must not|avoid)\b[^.;!?]{0,80}\b(?:swabs?|plug holes)\b/iu.test(x)&&/\bplug holes\b/iu.test(x)))return null;
  return '使用棉棒去除塞孔中的殘留物。';
 }
 const motor=caption.match(/^(pendulum valve|isolation valve|VAT valve) stepper motor remains in place[.]?$/iu);
 if(motor){
  const name=motor[1].toLowerCase(),names=new Map([['pendulum valve','鐘擺閥'],['isolation valve','隔離閥'],['vat valve','VAT 閥']]);
  const anchors=refs.filter(({text})=>{
   const m=text.match(/^Ensure to leave (?:the )?(pendulum valve|isolation valve|VAT valve) stepper motor attached to (?:the )?valve body for the initial portion of PM procedure \(See Fig(?:ure)?\.?\s+\d{1,3}[a-z]?\)[.]?$/iu);
   return m?.[1].toLowerCase()===name;
  });
  if(anchors.length!==1||!near(anchors[0])||lines.some(x=>typeof x==='string'&&/\b(?:do not leave|remove|detach)\s+(?:the )?(?:pendulum valve|isolation valve|VAT valve) stepper motor\b/iu.test(x)))return null;
  return names.get(name)+'步進馬達仍保留原位。';
 }
 return null;
}

// Exact closed damp-pad caption shared by reading and native Save.
function readDampGradedPadCaption(t){
 const match=t.match(/^(lightly )?dampened (\d{1,4} grit) (diamond ScrubPAD[®™]?)$/iu);
 return match?(match[1]?'稍微':'已')+'沾濕的 '+match[2]+' 鑽石研磨墊（'+match[3]+'）。':null;
}

export function readComparisonFigureCaption(raw){
 const t=raw.trim().replace(/[.]$/u,'').replace(/\s+/gu,' ');
 // Complete maintenance image roles, not generic new instructions.
 if(/^Degas Heater lift ring placed onto protective workstation$/iu.test(t))return '除氣加熱器（Degas Heater）的升降環放在防護工作台上。';
 if(/^Scrubbing Degas Chamber lift ring on workstation$/iu.test(t))return '在工作台上擦洗除氣腔室升降環。';
 // Report what the follow-up wipe picked up; do not turn this image
 // description into a recommendation or a claim about quantity.
 const observedParticles=t.match(/^particles picked up using (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (MiraWIPEs?[®™]?) after completely wiping with current fab wiper$/iu);
 if(observedParticles)return '廠內原有的擦拭布擦完後，再用 '+observedParticles[1]+' '+observedParticles[2]+' 高纖無塵布擦下的微粒。';
 const process=readProcessFigureRoles(t);
 if(process)return process;
 // Paired before/after photographs identify a state, not a new
 // instruction. Keep complete-vs-partial and reported negation explicit.
 const usedStandard=t.match(/^current fab wiper after completely wiping (?:the )?(AMAT HDP Chamber|AMAT Endura|XGEN Chamber)$/iu);
 if(usedStandard)return '擦遍 '+usedStandard[1]+' 後，廠內原有的擦拭布。';
 const slotComparison=t.match(/^slot (NOT )?cleaned with ([1-9]\d{1,3} Grit) (ScrubPAD[®™]?)$/iu);
 if(slotComparison)return (slotComparison[1]?'未用 ':'用 ')+slotComparison[2]+' 研磨墊（'+slotComparison[3]+'）'+(slotComparison[1]?'清潔的槽。':'清潔過的槽。');
 // Maintenance photo roles: keep the pictured order, part, and position.
 const covering=t.match(/^clean room plastic covering (HDP) process chamber$/iu);
 if(covering)return '以無塵室用塑膠膜覆蓋 '+covering[1]+' 製程 Chamber。';
 const coolRing=t.match(/^replacing cool ring in (Degas) chamber$/iu);
 if(coolRing)return '更換 '+coolRing[1]+' Chamber 內的冷卻環。';
 const finalSupplies=t.match(/^(Foamtec International) products used for final wipe procedure$/iu);
 if(finalSupplies)return '最後一道擦拭所用的 '+finalSupplies[1]+' 產品。';
 const beforeRemoval=t.match(/^show the overview of the chamber before remov(?:e|ing) the (RPS) unit$/iu);
 if(beforeRemoval)return '拆下 '+beforeRemoval[1]+' 單元前的 Chamber 全貌。';
 if(/^noted areas of deposition build-up$/iu.test(t))return '圖中標示出沉積物堆積的區域。';
 if(/^continuing scrub\s*[–—-]\s*wipe\s*[–—-]\s*rinse procedure on remaining oxide etch chamber parts$/iu.test(t))
  return '繼續對氧化物蝕刻 Chamber 的其餘零件依序刷洗、擦拭、沖洗。';
 const finalWipe=t.match(/^performing final wipe of (LAM) oxide chamber$/iu);
 if(finalWipe)return '對 '+finalWipe[1]+' 氧化物 Chamber 做最後一道擦拭。';
 const onPad=t.match(/^hot plate placed on top of (Foam CushionPAD[®™]?)$/iu);
 if(onPad)return '熱板已放在 '+onPad[1]+' 緩衝墊上。';
 const buildupPen=t.match(/^tip of (FTPEN-\d{1,3}) scrubbing off buildup from hard to reach areas$/iu);
 if(buildupPen)return '用 '+buildupPen[1]+' 的尖端刷除不易碰到處的堆積物。';
 const pmParts=t.match(/^(LAM (?:POLY|OXIDE) ETCH) chamber with PM parts$/iu);
 if(pmParts)return pmParts[1]+' Chamber 與定期保養用零件。';
 if(/^removing hardware to open top portion of process chamber$/iu.test(t))
  return '拆下相關零件，以便打開製程 Chamber 的上部。';
 const secondHead=t.match(/^(ScrubPAD[®™]?) attached to second rounded head$/iu);
 if(secondHead)return secondHead[1]+' 研磨墊裝在第二個圓頭上。';
 const scrubInsideValve=t.match(/^(ScrubPAD[®™]?) scrubbing inside of (VAT) valve$/iu);
 if(scrubInsideValve)return '用 '+scrubInsideValve[1]+' 研磨墊刷洗 '+scrubInsideValve[2]+' 閥內部。';
 const scrubDeposition=t.match(/^scrub off deposition using (Diamond ScrubPAD[®™]?)$/iu);
 if(scrubDeposition)return '用鑽石研磨墊（'+scrubDeposition[1]+'）刷除沉積物。';
 // Wafer-handling photo labels: retain device and measurement literals;
 // a protection/location label is not a maintenance instruction.
 const photoResist=t.match(/^dry photo resist flakes that need to be cleaned using (MiraWIPE[®™]?)$/iu);
 if(photoResist)return '需用 '+photoResist[1]+' 高纖無塵布清除的乾燥光阻碎片。';
 const gentleChuck=t.match(/^(MiraWIPE[®™]?) gently cleaning top of wafer chuck$/iu);
 if(gentleChuck)return '用 '+gentleChuck[1]+' 高纖無塵布輕輕清潔晶圓吸盤上表面。';
 const transferRobot=t.match(/^(Protective barrier over )?(PRA Robot), wafer transfer system in (BakeOven Stack)$/iu);
 if(transferRobot)return transferRobot[3]+' 內的晶圓傳送系統（'+transferRobot[2]+'）'+(transferRobot[1]?'上方的防護隔板。':'。');
 const absentWIPE=t.match(/^(MiniMOP) (?:w\/out|without) (MiraWIPE[®™]?) cleaning areas visible particles can be seen$/iu);
 if(absentWIPE)return '用 '+absentWIPE[1]+'、未搭配 '+absentWIPE[2]+' 高纖無塵布清潔的區域，仍可見微粒。';
 const inspectContact=t.match(/^LED magnifier inspecting critical wafer contact points on (PRA Robot)$/iu);
 if(inspectContact)return '用 LED 放大鏡檢查 '+inspectContact[1]+' 上的關鍵晶圓接觸點。';
 const cleanContact=t.match(/^(HT\d{4,8}(?:-\d+)? UltraSOLV[®™]? \d{1,2}[”″"]) Swab cleaning wafer contact points on (PRA Robot)$/iu);
 if(cleanContact)return '用 '+cleanContact[1]+' 無塵清潔棉棒清潔 '+cleanContact[2]+' 上的晶圓接觸點。';
 // Bare abrasive captions are separate from steps. Copy the complete
 // printed grade and tool; qualify only the motion/target present in source.
 const dampCaption=readDampGradedPadCaption(t);
 if(dampCaption)return dampCaption;
 const abrasive=t.match(/^(Dampened )?([1-9]\d{1,3}D? Grit) (Diamond ScrubPAD[®™]?)(?: (scrubbing chamber wall|scrubbing decel column|removing build-up on heater coils|gently scrubbing edge of e-chuck|scrubbing bottom of e-chuck|scrubbing area next to stepper motor|removing deposition on outer sealing surface))?$/iu);
 if(abrasive&&(abrasive[4]||abrasive[1])){
  const [,damp,grade,model,description]=abrasive;
  const pad=grade+' 鑽石研磨墊（'+model+'）';
  if(!description)return '已沾濕的 '+pad+'。';
  const label={
   'scrubbing chamber wall':'刷洗 Chamber 內壁',
   'scrubbing decel column':'刷洗減速柱',
   'removing build-up on heater coils':'清除加熱線圈上堆積的沉積物',
   'gently scrubbing edge of e-chuck':'輕輕刷洗靜電吸盤邊緣',
   'scrubbing bottom of e-chuck':'刷洗靜電吸盤底部',
   'scrubbing area next to stepper motor':'刷洗步進馬達旁的區域',
   'removing deposition on outer sealing surface':'清除外側密封面上的沉積物',
  }[description.toLowerCase()];
  return '用'+(damp?'沾濕的':'')+' '+pad+label+'。';
 }
 const heavy=t.match(/^heavy deposition easily removed with ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?)$/iu);
 if(heavy)return '用 '+heavy[1]+' 鑽石研磨墊（'+heavy[2]+'）即可輕鬆去除厚重沉積物。';
 const back=t.match(/^reaching the back of (VAT) valve by reaching through transition manifold and scrubbing with ([1-9]\d{1,3}D Grit) (ScrubPAD[®™]?)$/iu);
 if(back)return '經轉接歧管伸到 '+back[1]+' 閥後方，用 '+back[2]+' 研磨墊（'+back[3]+'）刷洗。';
 const small=t.match(/^(wiping|scrubbing) a small area within (XGEN|LAM ETCH) Chamber$/iu);
 if(small)return (small[1].toLowerCase()==='wiping'?'擦拭':'刷洗')+' '+small[2]+' Chamber 內一小塊區域。';
 // Distinct figure roles: an observation is not a fresh command; keep the
 // explicitly listed motion, sequence, material, grit, and optionality.
 const pullDisk=t.match(/^pull (?:&|and) twist (ScrubDISK[®™]?) across (UltraSOLV[®™]?) sponge$/iu);
 if(pullDisk)return '在 '+pullDisk[2]+' 無塵清潔海綿表面拉動並轉動 '+pullDisk[1]+' 研磨盤。';
 const installedDisk=t.match(/^(ScrubDISK[®™]?) attached to (ErgoSCRUB[®™]?), scrubbing process chamber$/iu);
 if(installedDisk)return installedDisk[1]+' 研磨盤裝在 '+installedDisk[2]+' 握柄上，正在刷洗製程 Chamber。';
 const optionalUnload=t.match(/^unloading ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) as necessary$/iu);
 if(optionalUnload)return '視需要清除 '+optionalUnload[1]+' 鑽石研磨墊（'+optionalUnload[2]+'）上的沉積物。';
 const lastStandard=t.match(/^the last standard fab wiper used to (?:wipe the process chamber|wipe out a chamber)$/iu);
 if(lastStandard)return (t.toLowerCase().endsWith('process chamber')?'擦拭製程 Chamber':'擦拭 Chamber 內部')+'時，最後使用的廠內標準擦拭布。';
 if(/^heavy deposition build-up within pump port$/iu.test(t))return '抽氣口內累積了大量沉積物。';
 const scrubStage=t.match(/^(UltraSOLV[®™]?) sponge wiping metal etch chamber during scrub portion of PM$/iu);
 if(scrubStage)return '保養的刷洗階段，用 '+scrubStage[1]+' 無塵清潔海綿擦拭金屬蝕刻 Chamber。';
 const reaction=t.match(/^DI water from (UltraSOLV[®™]?) sponge reacting with deposition$/iu);
 if(reaction)return reaction[1]+' 無塵清潔海綿中的去離子水正在與沉積物反應。';
 const unloaded=t.match(/^clean, unloaded (Diamond ScrubPAD[®™]?)$/iu);
 if(unloaded)return '已清除沉積物、乾淨的鑽石研磨墊（'+unloaded[1]+'）。';
 const afterInitial=t.match(/^etch chamber following initial wipe with (UltraSOLV[®™]?) sponge$/iu);
 if(afterInitial)return '用 '+afterInitial[1]+' 無塵清潔海綿初次擦拭後的蝕刻 Chamber。';
 const wipe=readFigureWipeFamilies(t);
 if(wipe)return wipe;
 // Source-addressed photo descriptions. Keep observation vs. motion and
 // water vs. IPA separate, and never infer a wet tool from a static label.
 const sponge=t.match(/^(UltraSOLV[®™]?) sponge (wiped away loosened deposition|removing scrubbed deposition from e-chuck|pre-wiping the hot plate|wiping deposition from chamber)$/iu);
 if(sponge){
  const tool=sponge[1]+' 無塵清潔海綿';
  const role=sponge[2].toLowerCase();
  if(role==='wiped away loosened deposition')return '已用 '+tool+'擦掉鬆脫的沉積物。';
  if(role==='removing scrubbed deposition from e-chuck')return '用 '+tool+'擦除靜電吸盤（e-chuck）上已刷鬆的沉積物。';
  if(role==='pre-wiping the hot plate')return '用 '+tool+'先擦拭熱板。';
  return '用 '+tool+'擦除 Chamber 內的沉積物。';
 }
 const swab=t.match(/^(UltraSOLV[®™]?) swabs? (cleaning stepper motor seals|wiping guide pins)$/iu);
 if(swab)return '用 '+swab[1]+' 無塵清潔棉棒'+(swab[2].toLowerCase()==='wiping guide pins'?'擦拭導銷。':'清潔步進馬達的密封件。');
 const immersed=t.match(/^((?:HT\d{4,8}(?:-\d+)? )?UltraSOLV[®™]?) sponge and ((?:Diamond )?ScrubPAD[®™]?) (in DI water|in container of DI water|into container of DI(?: water)?)$/iu);
 if(immersed){
  const pair=immersed[1]+' 無塵清潔海綿和 '+immersed[2]+(/^Diamond /iu.test(immersed[2])?' 鑽石研磨墊':' 研磨墊');
  const role=immersed[3].toLowerCase();
  if(role.startsWith('into '))return '將 '+pair+'放入盛有去離子水的容器。';
  return (role==='in di water'?'放在去離子水中的 ':'放在盛有去離子水的容器中的 ')+pair+'。';
 }
 const aperture=t.match(/^(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraSWAB[®™]?) clearing out openings on heater plate$/iu);
 if(aperture)return '用 '+aperture[1]+' 清潔棉棒清除加熱板開口內的殘留物。';
 const final=t.match(/^(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraWIPE[®™]?) performing final wipe on all chamber parts$/iu);
 if(final)return '用 '+final[1]+' 高纖無塵布最後擦拭一遍 Chamber 的所有零件。';
 const alcohol=t.match(/^(HT\d{4,8}[A-Z]{0,3}(?:-\d+)? (?:Foamtec International )?MiraWIPE[®™]?) with (IPA)$/iu);
 if(alcohol)return '搭配 '+alcohol[2]+' 使用的 '+alcohol[1]+' 高纖無塵布。';
 // Position, placing and a materials list are distinct caption roles.
 // Preserve printed grit and volume exactly; the DI name is standardized.
 const placeBath=t.match(/^placing (UltraSOLV[®™]?) sponge and ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) into DI water$/iu);
 if(placeBath)return '把 '+placeBath[1]+' 無塵清潔海綿與 '+placeBath[2]+' 鑽石研磨墊（'+placeBath[3]+'）放入去離子水。';
 const bathState=t.match(/^(ScrubPAD[®™]?) and (UltraSOLV[®™]?) sponge in container of DI(?: water)?$/iu);
 if(bathState)return '放在盛有去離子水的容器中的 '+bathState[1]+' 研磨墊與 '+bathState[2]+' 無塵清潔海綿。';
 const tools=t.match(/^(Foamtec) products (Diamond ScrubPADS?[®™]?), sponge (?:&|and) DI water$/iu);
 if(tools)return tools[1]+' 產品：鑽石研磨墊（'+tools[2]+'）、海綿及去離子水。';
 const timed=t.match(/^([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?), sponge (?:&|and) ((?:0\.\d{1,3}|[1-9]\d{0,3}(?:\.\d{1,3})?)\s+liters?) DI water Note Time:$/iu);
 if(timed)return timed[1]+' 鑽石研磨墊（'+timed[2]+'）、海綿和去離子水（'+timed[3]+'）。記下時間：';
 if(/^ensure chamber port areas are cleaned$/iu.test(t))return '確認 Chamber 各開口周圍已清潔。';
 const window=t.match(/^(LAM (?:POLY|OXIDE) ETCH) (clean window assembly|window assembly being cleaned on wet bench)$/iu);
 if(window)return /^clean window/iu.test(window[2])?'已清潔的 '+window[1]+' 視窗組件。':'在濕式清洗工作台上清洗 '+window[1]+' 的視窗組件。';
 const along=t.match(/^pull (?:the )?(ScrubPAD[®™]?) across (?:(?:an?|the) )?(damp )?(UltraSOLV[®™]?) sponge$/iu);
 if(along)return '把清潔研磨墊（'+along[1]+'）沿著'+(along[2]?'沾濕的 ':' ')+along[3]+' 無塵清潔海綿'+(along[2]?'表面':'的表面')+'拉過。';
 const wiping=t.match(/^dampened (UltraSOLV[®™]?) sponge wiping off deposition$/iu);
 if(wiping)return '用沾濕的無塵清潔海綿（'+wiping[1]+'）擦除沉積物。';
 // Unloading an abrasive is removal of loaded residue, not detaching a
 // part. The explicit receiving tool and the finished state are exclusive.
 const transfer=t.match(/^unload(?:ing)? (Diamond ScrubPAD[®™]?) onto (UltraSOLV[®™]?) sponge$/iu);
 if(transfer)return '把鑽石研磨墊（'+transfer[1]+'）上的沉積物轉到無塵清潔海綿（'+transfer[2]+'）上。';
 const unloadSponge=t.match(/^unloading the (UltraSOLV[®™]?) sponge with DI(?: water)?$/iu);
 if(unloadSponge)return '用去離子水清除 '+unloadSponge[1]+' 無塵清潔海綿上的沉積物。';
 const unloadPen=t.match(/^unloading the (ScrubWRIGHT[®™]?) pen$/iu);
 if(unloadPen)return '清除 '+unloadPen[1]+' 研磨筆上的沉積物。';
 const dampPad=t.match(/^lightly dampen ([1-9]\d{1,3} Grit) (ScrubPAD[®™]?) (?:w\/\s*|with\s+)(IPA)$/iu);
 if(dampPad)return '用 '+dampPad[3]+' 稍微沾濕 '+dampPad[1]+' '+dampPad[2]+' 研磨墊。';
 const dampSponge=t.match(/^dampen (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? UltraSOLV[®™]?) sponge in DI(?: water)?$/iu);
 if(dampSponge)return '用去離子水沾濕 '+dampSponge[1]+' 無塵清潔海綿。';
 const addAlcohol=t.match(/^applying alcohol to (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraWIPE[®™]?)$/iu);
 if(addAlcohol)return '將酒精加到 '+addAlcohol[1]+' 高纖無塵布上。';
 const attached=t.match(/^(MiraWIPES?[®™]?) attached to (FT\d{3,8}) handle, soaked (?:w\/\s*|with\s+)(IPA)$/iu);
 if(attached)return '裝在 '+attached[2]+' 握柄上、已浸透 '+attached[3]+' 的 '+attached[1]+' 高纖無塵布。';
 const makerBath=t.match(/^(Foamtec International) products in small container of DI(?: water)?$/iu);
 if(makerBath)return '放在盛有去離子水的小容器中的 '+makerBath[1]+' 產品。';
 const fixtureWipe=t.match(/^(PT\d{4,8} FirmWIPE[®™]?) being (put into|pulled out of) place$/iu);
 if(fixtureWipe)return '把 '+fixtureWipe[1]+(/^put/iu.test(fixtureWipe[2])?' 放到位置上。':' 從放置處抽出。');
 // A fixed consumable/tool is only interchangeable within its own pictured
 // operation. Never weaken decontamination targets or infer more liquid.
 const pump=t.match(/^use the (MiraSWABS?[®™]?) to clean residue from holes in pump plate$/iu);
 if(pump)return '用 '+pump[1]+' 超細纖維無塵清潔棉棒清除泵浦板孔內的殘留物。';
 const film=t.match(/^saturated (MiraSWABS?[®™]?) removing film from hard to reach areas throughout hot plate$/iu);
 if(film)return '用浸透的 '+film[1]+' 超細纖維無塵清潔棉棒清除熱板各處不易碰到的薄膜。';
 const dome=t.match(/^(ScrubPAD[®™]?) and (UltraSOLV[®™]?) sponge cleaning HDP dome$/iu);
 if(dome)return '用 '+dome[1]+' 研磨墊和 '+dome[2]+' 無塵清潔海綿清潔 HDP 圓頂。';
 const corners=t.match(/^clean tight corners and edges using the (Diamond ScrubTIP[®™]?)$/iu);
 if(corners)return '用鑽石研磨頭（'+corners[1]+'）清潔狹窄的角落和邊緣。';
 const removable=t.match(/^use (ScrubPAD[®™]?) to clean removable parts$/iu);
 if(removable)return '用 '+removable[1]+' 研磨墊清潔可拆卸的零件。';
 const fold=t.match(/^fold (Diamond ScrubPAD[®™]?) over and scrub a small area$/iu);
 if(fold)return '把鑽石研磨墊（'+fold[1]+'）折起，再刷洗一小塊區域。';
 const liner=t.match(/^lightly dampened ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) scrubbing chamber liner; keep slightly moist with DI water$/iu);
 if(liner)return '用稍微沾濕的 '+liner[1]+' 鑽石研磨墊（'+liner[2]+'）刷洗 Chamber 內襯；用去離子水保持微濕。';
 const pen=t.match(/^(FTPEN-\d{1,2}) scrubbing hard to reach areas and tight corners$/iu);
 if(pen)return '用 '+pen[1]+' 刷洗不易碰到的區域和狹窄角落。';
 const valve=t.match(/^scrub down into the VAT valve using the (Diamond ScrubPAD[®™]?)$/iu);
 if(valve)return '用鑽石研磨墊（'+valve[1]+'）往下刷洗 VAT 閥內部。';
 const polish=t.match(/^use ([1-9]\d{1,3} Grit) (Diamond ScrubTIPS?[®™]?) to polish o-ring grooves$/iu);
 if(polish)return '用 '+polish[1]+' 鑽石研磨頭（'+polish[2]+'）拋磨 O 形環溝槽。';
 const groove=t.match(/^use (UltraSOLV[®™]?) swabs? for o-ring grooves$/iu);
 if(groove)return '用 '+groove[1]+' 無塵清潔棉棒清潔 O 形環溝槽。';
 const clean=t.match(/^clean (?:&|and) unloaded (Diamond ScrubPAD[®™]?)$/iu);
 if(clean)return '乾淨且已去除沉積物的鑽石研磨墊（'+clean[1]+'）。';
 const observation=t.match(/^what the (MiraWIPE[®™]?) was able to remove,? after the standard fab wiper$/iu);
 if(observation)return '先用現場標準擦拭布擦過後，再用高纖無塵布（'+observation[1]+'）去除的殘留物。';
 return null;
}
export function readCleaningCaption(raw){
 const t=raw.trim().replace(/[.]$/u,'').replace(/\s+/gu,' ');
 // The abrasiveness comparison is a grit rating, not plant/agricultural
 // grade or grain diameter. Preserve the relative choice without adding a grade.
 if(/^for a (?:more polished|smoother) finish,? use (?:a|the) higher grit (?:size|number)$/iu.test(t))
   return '若要讓表面更平滑，請使用號數較高的研磨材。';
 if(/^scrubbing the remaining areas of (?:the )?Degas Heater$/iu.test(t))
   return '刷洗除氣加熱器（Degas Heater）剩下的部位';
 // A photo caption names an observed action, not a new maintenance instruction.
 // Unknown components, substances, added qualifications or dwell times miss.
 // Descriptive tool/surface caption, not an instruction or a wetness claim.
 const etchedWipe=t.match(/^(UltraSOLV[®™]?) Sponge wiping(?:\s+down)? (?:the )?(metal|oxide) ETCH Chamber$/iu);
 if(etchedWipe){
  const [,brand,process]=etchedWipe;
  const kind=process.toLowerCase()==='metal'?'金屬蝕刻':'氧化物蝕刻';
  return '圖示為用無塵清潔海綿（'+brand+'）擦拭'+kind+' Chamber。';
 }
 // A dampened sponge names its condition in the photo, not the liquid
 // or a separate instruction to dampen the chamber liner.
 const dampWipe=t.match(/^(lightly )?dampened (UltraSOLV[®™]?) Sponge (?:wiping(?: down)? (?:the |a )?(Chamber liners?|(?:metal|oxide) etch Chamber)|(initial wipe of) (?:the )?Chamber)$/iu);
 if(dampWipe){
  const [,lightly,brand,part,initial]=dampWipe;
  const target=initial?'Chamber':/^metal /iu.test(part)?'金屬蝕刻 Chamber':
   /^oxide /iu.test(part)?'氧化物蝕刻 Chamber':'Chamber 內襯';
  return '圖示為用'+(lightly?'稍微':'')+'沾濕的無塵清潔海綿（'+brand+'）'+(initial?'第一次':'')+'擦拭'+(target.startsWith('Chamber')?' ':'')+target+'。';
 }
 const bathContents=t.match(/^container of DI water with (ScrubPAD[®™]?) and (UltraSOLV[®™]?) sponge$/iu);
 if(bathContents)return '裝有去離子水的容器，裡面放著清潔研磨墊（'+bathContents[1]+'）和無塵清潔海綿（'+bathContents[2]+'）。';
 const rinseInBath=t.match(/^rinsing (UltraSOLV[®™]?) sponge in container of DI water$/iu);
 if(rinseInBath)return '在裝有去離子水的容器裡沖洗無塵清潔海綿（'+rinseInBath[1]+'）。';
 // A measured-bath photo caption describes the pictured state; it does
 // not instruct the reader to immerse, rinse, or scrub anything.
 const bathCaption=t.match(/^(?:(\d{1,4}) grit )?diamond (ScrubPAD[®™]?) (?:&|and) (?:(UltraSOLV[®™]?) )?sponge in (\d{1,4}(?:\.\d{1,3})?)\s*(?:-\s*)?liters? DI water$/iu);
 if(bathCaption){
  const [,grit,pad,brand,volume]=bathCaption;
  return volume+' 公升去離子水中的'+(grit?' '+grit+' Grit ':'')+'鑽石研磨墊（'+pad+'）和'+(brand?'無塵清潔海綿（'+brand+'）':'海綿')+'。';
 }
 const dampPad=readDampGradedPadCaption(t);
 if(dampPad)return dampPad;
 // Use the verified lexical role 晶圓夾盤 (wafer chuck), not a wafer
 // carrier or an assumed vacuum mechanism. DI water and gentle/light
 // qualifiers must each be explicit; no other cleaning action is inferred.
 const chuckWipe=t.match(/^gently wipe (?:the )?wafer chuck surface using (?:a |the )?(MiraWIPE[®™]?) (?:lightly|slightly) dampened with DI water$/iu);
 if(chuckWipe)return '用去離子水稍微沾濕的高纖無塵布（'+chuckWipe[1]+'），輕輕擦拭晶圓夾盤表面。';
 const loose=t.match(/^UltraSOLV®? Sponge wiping loose residue on (?:the )?surface of (?:the )?(.+)$/iu);
 if(loose){const part=cleaningPart(loose[1]);if(part)return '用 UltraSOLV® 清潔海綿擦去'+part+'表面鬆動的殘留物。';}
 // Closed descriptive photo grammar. The role/qualifier boundaries come
 // directly from the source, not model placement or a complete-handbook ID.
 const removal=t.match(/^(dampened |lightly dampened )?(.+?) (wiping (?:off|away)|removing) (loose )?(deposition|residue) from (?:the )?(.+)$/iu);
 if(removal){
  const [,wet,toolSource,action,loose,material,target]=removal;
  const tool=cleaningTool(toolSource);
  const typedChamber=target.match(/^([A-Za-z][A-Za-z0-9-]{1,19}[®™]?) chamber$/iu);
  const part=cleaningPart(target)??(typedChamber&&/[A-Z]/u.test(typedChamber[1])?typedChamber[1]+' 腔室':null);
  if(tool&&part){
   const moisture=wet?(wet.toLowerCase().startsWith('lightly')?'稍微沾濕的':'沾濕的'):'';
   const verb=action.toLowerCase().startsWith('wiping')?'擦去':'去除';
   return '圖示為用'+moisture+tool+'，'+verb+' '+part+(loose?'上已鬆動的':'上的')+
    (material.toLowerCase()==='deposition'?'沉積物。':'殘留物。');
  }
 }
 const current=t.match(/^current fab wiper after completely wiping (?:the )?(.+)$/iu);
 if(current){const part=cleaningPart(current[1]);if(part)return '擦遍'+part+'後，原本使用的晶圓廠擦拭布。';}
 const staged=t.match(/^(.+?) placed onto (?:the )?protective workstation$/iu);
 if(staged){const part=cleaningPart(staged[1]);if(part)return '放在有防護措施的工作台上的'+part+'。';}
 // Only caption form: retain the named consumable and rinse phase.
 // No fluid, timing, additional action, or use/reuse recommendation is inferred.
 const rinsePhase=t.match(/^((?:HT4754 )?UltraSOLV[®™]? Sponge) (before|after) (?:the )?rins(?:e|ing)$/iu);
 if(rinsePhase){
  const tool=cleaningTool(rinsePhase[1]);
  if(tool)return '沖洗'+(rinsePhase[2].toLowerCase()==='before'?'前':'後')+'的'+(tool.startsWith('HT4754 ')?' ':'')+tool;
 }
 const beforeAfter=t.match(/^(.+?) before\s*(?:&|and)\s*after$/iu);
 if(beforeAfter){const part=cleaningPart(beforeAfter[1]);if(part)return part+'處理前後。';}
 // Only a descriptive caption for wetting a recognized tool in an explicitly
 // named liquid. Do not infer fluid, amount, saturation, or a follow-up step.
 const dampening=t.match(/^dampening (.+?) with (DI water|UPW|IPA)$/iu);
 if(dampening){
  const tool=cleaningTool(dampening[1]),fluid=cleaningLiquid(dampening[2]);
  if(tool&&fluid)return '圖示為用'+fluid+'沾濕'+tool+'。';
 }
 const saturated=t.match(/^(DI water|IPA|UPW) saturated (.+?) wiping (?:out|down|throughout) (?:the )?(?:entire )?(.+)$/iu);
 if(saturated){
  const fluid=cleaningLiquid(saturated[1]),tool=cleaningTool(saturated[2]),part=cleaningPart(saturated[3]);
  if(fluid&&tool&&part)return '使用以'+fluid+'浸透的'+tool+'，擦遍'+part+'。';
 }
 const wipe=t.match(/^wiping (?:out|down|throughout) (?:the )?(?:entire )?(.+?) with (.+?) using (DI water|IPA|UPW)$/iu);
 if(wipe){
  const part=cleaningPart(wipe[1]),tool=cleaningTool(wipe[2]),fluid=cleaningLiquid(wipe[3]);
  if(part&&tool&&fluid)return '使用沾有'+fluid+'的'+tool+'，擦遍'+part+'。';
 }
 const vacuum=t.match(/^vacuuming (?:the )?(.+?) with (?:a )?certified fab vacuum$/iu);
 if(vacuum){
  const part=cleaningPart(vacuum[1]);if(part)return '用經晶圓廠認證的吸塵設備清理'+part+'。';
 }
 const edge=t.match(/^scrubbing heavy build[- ]?up along (?:the )?edges of (?:the )?(.+)$/iu);
 if(edge){
  const part=cleaningPart(edge[1]);if(part)return '刷除'+part+'邊緣厚積的沉積物。';
 }
 const freed=t.match(/^deposition pulled off (?:of )?(?:the )?surface of (?:the )?(.+)$/iu);
 if(freed){
  const part=cleaningPart(freed[1]);if(part)return '從'+part+'表面清除的沉積物。';
 }
 const afterUse=t.match(/^(.+?) after (?:completely )?wiping (?:the )?(?:entire )?(.+?) with (DI water|IPA|UPW)$/iu);
 if(afterUse){
  const tool=cleaningTool(afterUse[1].replace(/^single /iu,'')),part=cleaningPart(afterUse[2]),fluid=cleaningLiquid(afterUse[3]);
  if(tool&&part&&fluid)return '以'+fluid+'擦遍'+part+'後的'+(/^single /iu.test(afterUse[1])?'單片':'')+tool+'。';
 }

 const kit=t.match(/^([A-Z]{2,5}\d[A-Z0-9-]*) (CushionPAD[®™]?) and (Degas Heater lift ring)$/iu);
 if(kit)return kit[1]+' '+description(kit[2])+'與'+readSupplyLabel(kit[3]);
 const inCenter=t.match(/^(.+?) in (?:the )?center of (?:the )?(.+)$/iu);
 if(inCenter&&/swab[®™]?$/iu.test(inCenter[1])){
   const tool=description(inCenter[1]),node=fixedPart(inCenter[2]);
   if(tool&&node)return '位於'+node+'中央的'+tool;
 }
 const stage=t.match(/^(.+?) (before|after) scrub with (?:the )?(.+)$/iu);
 if(stage){
   const node=fixedPart(stage[1]),tool=description(stage[3]);
   if(node&&tool&&/scrub(?:pad|belt)[®™]?$/iu.test(stage[3]))
     return '使用'+tool+'擦洗'+(stage[2].toLowerCase()==='before'?'前':'後')+'的'+node;
 }
 const liquid=t.match(/^(Saturating|Lightly dampening) (.+?) with (DI(?: Water)?|IPA|UPW)$/iu);
 if(liquid){
   const tool=description(liquid[2]),fluid={'di':'去離子水（DI）','di water':'去離子水（DI Water）',ipa:'異丙醇（IPA）',upw:'超純水（UPW）'}[liquid[3].toLowerCase()];
   if(tool&&fluid)return '用'+fluid+(liquid[1].toLowerCase()==='saturating'?'浸透':'稍微沾濕')+tool;
 }
 const abrasive=t.match(/^(?:((?:[A-Z]{2,5}\d[A-Z0-9-]* )?.+?)\s+)?(scrubbing|cleaning(?: out)?|wiping(?: down| out)?)\s+(.+)$/iu);
 if(abrasive){
   const [,_tool,verb,region]=abrasive;
   const loc=region.match(/^(.+) on (?:the )?(workstation)$/iu);
   const node=captionTarget(loc?.[1]??region);
   const sku=_tool?.match(/^([A-Z]{2,5}\d[A-Z0-9-]*) (.+)$/iu);
   let tool=_tool&&description(sku?.[2]??_tool,sku?.[1]);
   if(tool&&sku)tool=sku[1]+' '+tool;
   const act=verb.toLowerCase().startsWith('scrub')?'擦洗':verb.toLowerCase().startsWith('clean')?'清潔':'擦拭';
   if(node&&(!_tool||tool))return (loc?'在工作台上':'')+(tool?'用'+tool:'')+act+node;
 }
 return null;
}
// Use the verified product role in the narrow visual row, where a repeated
// English gloss can crowd out the Chinese. Keep source count, SKU, grit,
// shape and any explicitly printed trademark; the reading pane stays full.
export function preferredVerifiedDiamondRow(source,translated){
 const tip=diamondScrubTipSupply(source);
 if(tip)return translated===tip.full||translated===tip.compact?tip.compact:null;
 const m=source.trim().match(/^([•●]\s*\(\d+\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(\d+\s+grit)\s+diamond\s+(scrubpad|scrubbelt)([®™]?)$/iu);
 if(!m)return null;
 const [,prefix,sku,grit,role,mark]=m;
 const name=role.toLowerCase()==='scrubpad'?'研磨墊':'研磨帶';
 const zh=grit+' 鑽石'+name;
 const full=readSupplyLabel(source);
 const canonical=prefix+sku+' Diamond '+role+mark+' '+grit.split(/\s+/u)[0]+' 號鑽石'+name;
 if(translated!==full&&translated!==canonical&&translated!==canonical.replace(/ 號/u,' Grit '))return null;
 const brand=role.toLowerCase()==='scrubpad'?'ScrubPAD':'ScrubBELT';
 return prefix+sku+' '+zh+(mark?'（'+brand+mark+'）':'');
}
export function compactPdfHeading(source,translated){
 const ultra=preferredVerifiedUltraSolvRow(source,translated);
 if(ultra!==null)return ultra;
 const diamond=preferredVerifiedDiamondRow(source,translated);
 if(diamond!==null)return diamond;
 const lexical=compactVerifiedEquipmentLabel(source,translated);
 if(lexical!==null)return lexical;
 if(/^after ScotchBrite®?$/iu.test(source.trim())&&/^用 Scotch-Brite 清潔後/u.test(translated))return 'Scotch-Brite 清潔後';
 if(/^after Diamond ScrubPAD®?$/iu.test(source.trim())&&/^用鑽石研磨墊/u.test(translated))return '鑽石研磨墊刷洗後';
 if(/^oxide etch graphite electrode$/iu.test(source.trim())&&/^氧化物蝕刻用石墨電極/u.test(translated))return '氧化層蝕刻用石墨電極';

 // For a narrow unbulleted BOM row keep the entire count, identifier and
 // brand from this source; only the redundant English generic noun is
 // omitted from the painted form. The bilingual reading remains unchanged.
 const bom=source.trim().match(/^(\(\d+\)\s+[A-Z][A-Z0-9-]*\d[A-Z0-9-]*\s+)(?:(ScrubWRIGHT[®™]?) Pen|(UltraSOLV[®™]?) Sponge)$/iu);
 if(bom&&translated===readSupplyLabel(source))
  return bom[1]+(bom[2]?bom[2]+' 研磨筆':bom[3]+' 無塵清潔海綿');

 const field={'Position':'位置','Stylus Force':'探針力','Contact Speed':'接觸速度'};
 const title=source.trim();
 // The long title stays in the reading view. Remove only its repeated
 // English gloss, never apparatus names, product marks, or quantities.
 if(/^Title: ASML Stepper$/iu.test(title)&&translated==='名稱：ASML 步進式曝光機（Stepper）')
  return '名稱：ASML 步進式曝光機';
 const sponge=title.match(/^(UltraSOLV[®™]?) Sponge$/iu);
 if(sponge&&translated===readSupplyLabel(title))return sponge[1]+' 無塵海綿';
 if(/^DI water$/iu.test(title)&&/^去離子水（DI water）$/iu.test(translated))return '去離子水';
 if(Object.hasOwn(field,title)&&translated===field[title]+'（'+title+'）')return field[title];
 // Keep Chinese material names on the PDF; full brand names remain in
 // the bilingual reading pane. Do not drop numerical specifications.
 const oldWork=title.match(/^(\d+)\+\s+hours\s+using\s+DI water\s*&\s*IPA\s+with\s+(\d+)\+\s+wipes$/iu);
 if(oldWork&&translated===readSupplyLabel(source))return '作業 '+oldWork[1]+' 小時以上，用去離子水、IPA 及 '+oldWork[2]+' 片以上擦拭布。';
 const toolsOnly=title.match(/^(\d+(?:\.\d+)?)\s+hours?\s+using\s+(.+)$/iu);
 if(toolsOnly&&translated===readSupplyLabel(source)&&!/\bRecovery time\b/iu.test(title)){
  const names=toolsOnly[2].split(/,?\s+and\s+|,\s*/iu).map(x=>description(x)?.replace(/（[^）]+）/u,'')
    .replace(/^腔室細部清潔研磨筆$/u,'研磨筆').replace(/^超細纖維無塵清潔棉棒$/u,'清潔棉棒'));
  if(names.length>1&&names.every(Boolean))return '作業 '+toolsOnly[1]+' 小時，用'+names.join('、')+'。';
 }
 const run=source.trim().match(/^(\d+(?:\.\d+)?)\s+hours?\s+using\s+(.+?)\s+Recovery time\s*:\s*(?:(\d+(?:\.\d+)?)\s*hours?\.?)?$/iu);
 if(run&&translated===readSupplyLabel(source)){
   const names=run[2].split(/,?\s+and\s+|,\s*/iu).map(x=>description(x)?.replace(/（[^）]+）/u,'')
     .replace(/^腔室細部清潔研磨筆$/u,'研磨筆').replace(/^超細纖維無塵清潔棉棒$/u,'清潔棉棒'));
   if(names.length>1&&names.every(Boolean))
     return '作業 '+run[1]+' 小時，用'+names.join('、')+'。機台恢復：'+(run[3]?run[3]+' 小時。':'');
 }
 const cleanPair=source.trim().match(/^(MiraWipes?[®™]?) and (MiraSwabs?[®™]?)$/iu);
 if(cleanPair&&translated===readSupplyLabel(source))return cleanPair[1]+' 高纖無塵布與 '+cleanPair[2]+' 棉棒';
 if(/^CushionPAD[®™]? and Degas Heater lift ring$/iu.test(source.trim())&&translated===readSupplyLabel(source))return '泡棉防護墊與除氣加熱器升降環';
 if(/^Degas Heater(?: lift ring)?$/iu.test(source.trim())){
  const shorter=translated.replace(/（(?:Degas Heater|Lift Ring)）\s*/giu,'');
  if(/^(?:除氣加熱器)(?:的?升降環)?$/u.test(shorter)&&shorter!==translated)return shorter.replace('的升降環','升降環');
 }

 if(/^[•●]\s*\(/u.test(source.trim())&&translated===readSupplyLabel(source)){
  const shorter=translated.replace(/（(?:Diamond ScrubPAD|Diamond ScrubBELT|ScrubWRIGHT[®™]? Pen|UltraSOLV(?:[®™]? (?:Sponge|Swabs?|Wipers?))?|MiraSWABS?|MiraWIPES?|CushionPAD)[®™]?）/giu,'');
  if(shorter!==translated)return shorter;
 }
 if(/^Vacuum Chamber Components:$/iu.test(title)&&translated==='真空腔室零組件（Vacuum Chamber Components）：')return '真空腔室零組件：';
 if(!/^(?:VACC?UM|VACUU?M)\s+CHAMBER\s*[:：]?$/iu.test(source.trim()))return null;
 const m=translated.trim().match(/^(真空腔室)（Vacuum Chamber）([:：])?$/iu);
 return m?m[1]+(m[2]?'：':''):null;
}
export const vendorWordmarkCaption=Object.freeze({
  source:'Foamtec International · Wilshire Contamination Control Division · cleaning critical surfaces',
  translation:'豐美國際（'+foamtecName.shortEnglish+'）｜'+wilshireName.chinese+'｜專做關鍵表面清潔',
  lines:Object.freeze(['豐美國際',wilshireName.chinese,'專做關鍵表面清潔']),
  minPointSize:10.5,
});
export function detectVendorWordmark(lines){
 if(!lines.some(x=>/wilshire\s+contaminat[io]on\s+control\s+division/iu.test(x))
    ||!lines.some(x=>/cleaning\s+critical\s+surfaces/iu.test(x)))return null;
 return {...vendorWordmarkCaption};
}

export function findCaptionSpace(anchor,occupied,page,height=20){
 if(!Array.isArray(anchor)||anchor.length!==4||!anchor.every(Number.isFinite)||!Number.isFinite(height)||height<14||height>45)return null;
 const [l,b,r,t]=anchor;
 if(r-l<95||b<page[1]||t>page[3]||l<page[0]||r>page[2])return null;
 if(!occupied.some(q=>q.every((x,i)=>Math.abs(x-anchor[i])<1.2)))return null;
 for(const gap of [4,8,12,16,20]){
   const c=[l,b-gap-height,r,b-gap];
   if(c[1]<page[1]+8)continue;
   if(!occupied.some(q=>Math.min(c[2],q[2])>Math.max(c[0],q[0])&&Math.min(c[3],q[3])>Math.max(c[1],q[1])))return c;
 }
 return null;
}

// Slot-based maintenance grammar: known objects, motions and approved
// translation terms only. Never substitute a different chemical or tool.
export function renderCleaningGrammar(input){
 const t=input.trim().replace(/\.$/u,'');
 // Published comparison narrative, not a quantitative measurement.
 // The first figure (if specified) identifies the evidence; the trailing
 // figure address stays independently intact through the outer caller.
 const wipeCompare=miraWipeComparison(t);
 if(wipeCompare)return miraWipeComparisonText(wipeCompare);
 // DI water preparation, rinsing and dampening are distinct actions.
 const rinseBrand=t.match(/^unload (UltraSOLV[®™]?) as much as possible by placing it in container of DI water and rinse-out thoroughly$/iu);
 if(rinseBrand)return '將 '+rinseBrand[1]+' 放入盛有去離子水的容器中徹底沖洗，盡量洗掉沉積物。';
 const rinseExcess=t.match(/^continue to rinse out sponge in container of DI water, as necessary, to free (UltraSOLV[®™]?) Sponge of excess deposition$/iu);
 if(rinseExcess)return '視需要繼續用容器中的去離子水沖洗 '+rinseExcess[1]+' 無塵清潔海綿，去除多餘沉積物。';
 const rinseThoroughly=t.match(/^when placing (UltraSOLV[®™]?) Sponge in DI water, ensure to rinse-out as much deposition as possible from sponge$/iu);
 if(rinseThoroughly)return '將 '+rinseThoroughly[1]+' 無塵清潔海綿放入去離子水時，務必盡量沖掉海綿上的沉積物。';
 const rinseAfterLoad=t.match(/^as (UltraSOLV[®™]?) Sponge becomes loaded with deposition, return to tub of DI water and rinse out as necessary$/iu);
 if(rinseAfterLoad)return rinseAfterLoad[1]+' 無塵清潔海綿累積沉積物時，放回盛有去離子水的桶中，視需要沖洗。';
 const dipSet=t.match(/^place (HT\d{4,8}(?:-\d+)? UltraSOLV[®™]?) Sponge, (ErgoSCRUB[®™]?) w\/(ScrubDISK[®™]?) and (ScrubPAD[®™]?) in (?:a )?container of DI water to moisten products$/iu);
 if(dipSet)return '將 '+dipSet[1]+' 無塵清潔海綿、裝有 '+dipSet[3]+' 的 '+dipSet[2]+' 及 '+dipSet[4]+' 研磨墊放入盛有去離子水的容器中沾濕。';
 const explicitAbrasive=(sku,grade,pad)=>{
   if(!grade)return sku+' '+pad+' 研磨墊';
   if(/diamond grit$/iu.test(grade))return sku+' '+grade+' '+pad+' 鑽石研磨墊';
   return sku+' '+grade+' 鑽石研磨墊（'+pad+'）';
 };
 const dipPair=t.match(/^place (HT\d{4,8}(?:-\d+)? UltraSOLV[®™]?) Sponge and (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (\d{2,4} (?:Diamond Grit|Grit)) (Diamond ScrubPAD[®™]?|ScrubPAD[®™]?) in (?:a )?container of DI water( to moisten)?$/iu);
 if(dipPair&&(/diamond grit$/iu.test(dipPair[3])!==/^diamond /iu.test(dipPair[4])))
   return '將 '+dipPair[1]+' 無塵清潔海綿與 '+explicitAbrasive(dipPair[2],dipPair[3],dipPair[4])+'放入盛有去離子水的容器中'+(dipPair[5]?'沾濕':'')+'。';
 const stage=t.match(/^properly stage a container of DI water next to the chamber and place a (Foamtec International )?(HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) (?:(\d{2,4} Grit) )?(Diamond ScrubPAD[®™]?|ScrubPAD[®™]?) and (HT\d{4,8}(?:-\d+)? UltraSOLV[®™]?) Sponge into the container$/iu);
 if(stage&&Boolean(stage[3])===/^diamond /iu.test(stage[4]))
   return '在 Chamber 旁妥善放好盛有去離子水的容器，再把 '+(stage[1]??'')+explicitAbrasive(stage[2],stage[3],stage[4])+'與 '+stage[5]+' 無塵清潔海綿放入容器。';
 const finalDecelPrep=t.match(/^when deposition has been removed sufficiently throughout entire decel column, rinse out (UltraSOLV[®™]?) Sponge with fresh DI water and re-wipe the entire decel column in preparation for FINAL WIPE PROCEDURE$/iu);
 if(finalDecelPrep)return '整支減速柱的沉積物已充分去除後，用新的去離子水沖洗 '+finalDecelPrep[1]+' 無塵清潔海綿，再把整支減速柱擦一遍，為最後一道擦拭做準備。';
 const lamRecovery=t.match(/^follow (?:proper|appropriate) tool recovery guidelines as (?:outlined|specified) by (LAM Research Corporation)$/iu);
 if(lamRecovery)return '請依照 '+lamRecovery[1]+' 所列的正確設備復機指引操作。';
 const heaterDeposit=t.match(/^as loosened deposition begins to build up on Degas Heater, take lightly dampened (HT\d{4,8}(?:-\d+)? UltraSOLV[®™]?) Sponge and wipe the Degas Heater free of residue$/iu);
 if(heaterDeposit)return '鬆動的沉積物開始堆積在除氣加熱器上時，用稍微沾濕的 '+heaterDeposit[1]+' 無塵清潔海綿擦掉加熱器上的殘留物。';
 const columnDeposit=t.match(/^as loose deposition begins to build up within the decel column, take (UltraSOLV[®™]?) Sponge and wipe the area free of deposition$/iu);
 if(columnDeposit)return '鬆脫的沉積物開始堆積在減速柱內時，用 '+columnDeposit[1]+' 無塵清潔海綿擦掉該區的沉積物。';
 // Three explicit late-maintenance roles. The maker names and printed
 // supply codes are literals; do not infer other liquids, scopes or order.
 const grooves=t.match(/^dampen the remaining (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraSWABS?[®™]?) with (IPA) and proceed to wipe out all remaining o-rings? grooves$/iu);
 if(grooves)return '用 '+grooves[2]+' 沾濕剩下的 '+grooves[1]+' 超細纖維無塵清潔棉棒，再擦拭所有剩餘的 O 形環溝槽。';
 const recommend=t.match(/^recommend removing and replacing all o-rings throughout (LAM (?:POLY|OXIDE) ETCH Chamber)$/iu);
 if(recommend)return '建議拆下並更換 '+recommend[1]+' 內的所有 O 形環。';
 const reassembly=t.match(/^when finished with complete chamber wipe down, use the remaining (HT\d{4,8}[A-Z]{0,3}(?:-\d+)? MiraWIPES?[®™]?) and wipe down all parts being placed back into chamber$/iu);
 if(reassembly)return '擦拭完整個 Chamber 後，用剩下的 '+reassembly[1]+' 高纖無塵布擦拭所有要裝回 Chamber 的零件。';
 const wet=t.match(/^take all the (LAM (?:POLY|OXIDE) ETCH) parts that are to be cleaned into (Parts Clean Shop) and, using the same technique as described above, proceed to take second (HT\d{4,8}[A-Z]{0,3}(?:-\d+)?) ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) and perform a wet scrub on all parts to be placed back into chamber \(See Fig(?:ure)?s?\.? (\d{1,3}[a-z]?(?:\s*(?:,|&|and)\s*\d{1,3}[a-z]?){1,4})\)$/iu);
 if(wet){
  const [,process,shop,code,grit,pad,figures]=wet;
  return '將所有需要清洗的 '+process+' 零件送到零件清洗區（'+shop+'）。沿用上述方法，取第二片 '+code+' '+grit+' 鑽石研磨墊（'+pad+'），濕刷所有要裝回 Chamber 的零件（見圖 '+figures.split(/\s*(?:,|&|and)\s*/iu).join('、')+'）。';
 }
 const restart=t.match(/^ensure to use additional (MiraWIPES?[®™]?) with (IPA) and wipe down all parts being placed back into (LAM (?:POLY|OXIDE) ETCH Chamber)\. using (LAM)[’']s safety guidelines and procedures bring (LAM (?:POLY|OXIDE) ETCH Chamber) back up to production$/iu);
 if(restart&&restart[3].toLowerCase()===restart[5].toLowerCase())
  return '要裝回 '+restart[3]+' 的零件，務必加用 '+restart[1]+' 高纖無塵布搭配 '+restart[2]+'，全部擦拭一遍。再依照 '+restart[4]+' 的安全規範和程序復機，使 '+restart[5]+' 恢復生產。';
 // Body operations, only under the caller's maintenance context. The exact
 // closed patterns preserve tool roles, the stated state change and order.
 const fresh=t.match(/^(•\s*)?use fresh (MiraSAT[®™]?) wipes to confirm cleanliness$/iu);
 if(fresh)return (fresh[1]??'')+'用新的 '+fresh[2]+' 擦拭布確認是否乾淨。';
 const attach=t.match(/^attach (HT\d{4,8}(?:[A-Z]{1,3}\d{0,2})?(?:-[A-Z0-9]+){1,3}), ([1-9]\d{1,3} Grit) (Diamond ScrubDISK[®™]?) onto (FT\d{3,8} Soft ErgoSCRUB[®™]?)( handle)?$/iu);
 if(attach)return '把 '+attach[1]+'、'+attach[2]+' 的鑽石研磨圓片（'+attach[3]+'）裝到 '+attach[4]+(attach[5]?' 握柄上。':' 上。');
 const processResidue=t.match(/^as loose deposition begins to build up within the process chamber, take (UltraSOLV[®™]?) sponge and wipe the area free of deposition$/iu);
 if(processResidue)return '當鬆脫的沉積物開始堆積在製程 Chamber 內時，用 '+processResidue[1]+' 無塵清潔海綿把該區的沉積物擦掉。';
 const released=t.match(/^as deposition begins to release from chamber areas, remove by taking the dampened (UltraSOLV[®™]?) sponge and wiping the affected area$/iu);
 if(released)return '沉積物開始從 Chamber 表面鬆脫時，用已沾濕的 '+released[1]+' 無塵清潔海綿擦拭受影響區域，去除沉積物。';
 const keepClear=t.match(/^it will be important to keep the (UltraSOLV[®™]?) sponge moist and clear of excess deposition by replacing the sponge (?:into|in) the container of DI water and rinsing clear$/iu);
 if(keepClear)return '將 '+keepClear[1]+' 無塵清潔海綿放回盛有去離子水的容器中沖洗乾淨，讓海綿保持濕潤，避免累積過多沉積物。';
 const direction=t.match(/^pull (ScrubPAD[®™]?) across the (UltraSOLV[®™]?) sponge in one direction to (also )?free (ScrubPAD[®™]?) of deposition$/iu);
 if(direction&&direction[1]===direction[4])
  return '把 '+direction[1]+' 研磨墊沿同一方向拉過 '+direction[2]+' 無塵清潔海綿，'+(direction[3]?'也能':'')+'去除研磨墊上的沉積物。';
 const load=t.match(/^as (Diamond ScrubPAD[®™]?) begins to load up with deposition, pull (?:ScrubPAD[®™]? )?across (UltraSOLV[®™]?) sponge to unload(?: ScrubPAD[®™]?)?$/iu);
 if(load)return '鑽石研磨墊（'+load[1]+'）開始累積沉積物時，把研磨墊拉過 '+load[2]+' 無塵清潔海綿，清除研磨墊上的沉積物。';
 const canUnload=t.match(/^as (UltraSOLV[®™]? ScrubPAD[®™]?) begins to load-up with deposition; it can be cleaned off by dragging across (UltraSOLV[®™]?) sponge in one direction$/iu);
 if(canUnload)return canUnload[1]+' 研磨墊開始累積沉積物時，可沿同一方向把研磨墊拉過 '+canUnload[2]+' 無塵清潔海綿，去除沉積物。';
 const wring=t.match(/^as (UltraSOLV[®™]?) sponge begins to load-up with deposition; it can be rinsed off and rung-out in container of DI water$/iu);
 if(wring)return wring[1]+' 無塵清潔海綿開始累積沉積物時，可放進盛有去離子水的容器中沖洗，再擰掉水分。';
 const optionalRinse=t.match(/^continue to rinse (UltraSOLV[®™]?) sponge as necessary to keep (UltraSOLV[®™]?) sponge slightly moist and free of deposition$/iu);
 if(optionalRinse&&optionalRinse[1]===optionalRinse[2])
  return '視需要繼續沖洗 '+optionalRinse[1]+' 無塵清潔海綿，讓 '+optionalRinse[2]+' 無塵清潔海綿保持微濕且沒有沉積物。';
 const ipaArea=t.match(/^lightly moisten the (HT\d{4,8}[A-Z]{0,3}(?:-[A-Z0-9]+){0,3} UltraSOLV[®™]?) sponge with (IPA) and proceed to wipe the chamber area where the deposition had been removed by ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?)$/iu);
 if(ipaArea)return '用 '+ipaArea[2]+' 稍微沾濕 '+ipaArea[1]+' 無塵清潔海綿，再擦拭 Chamber 內已用 '+ipaArea[3]+' 鑽石研磨墊（'+ipaArea[4]+'）去除沉積物的區域。';
 const nonVacuumSurface=t.match(/^(\d{1,3}[.)]\s+)?use (HT\d{4,8}[A-Z]{0,3}(?:-[A-Z0-9]+){1,3}) (Diamond ScrubPAD[®™]?) on non-vacuum sealing vertical surfaces$/iu);
 if(nonVacuumSurface)return (nonVacuumSurface[1]??'')+'在不屬於真空密封面的垂直表面使用 '+nonVacuumSurface[2]+' 鑽石研磨墊（'+nonVacuumSurface[3]+'）。';
 const walls=t.match(/^(\d{1,3}[.)]\s+)?scrub chamber walls using (HT\d{4,8}(?:[A-Z]{1,3}\d{0,2})?(?:-[A-Z0-9]+){1,3}) (Diamond ScrubPAD[®™]?)$/iu);
 if(walls)return (walls[1]??'')+'使用 '+walls[2]+' 鑽石研磨墊（'+walls[3]+'）刷洗 Chamber 內壁。';
 const until=t.match(/^(\d{1,3}[.)]\s+)?continue wiping until (MiraSAT[®™]?) shows no visible residue$/iu);
 if(until)return (until[1]??'')+'持續擦拭，直到 '+until[2]+' 上看不到殘留物。';
 const beforeDry=t.match(/^before area being scrubbed dries out, take the dampened (UltraSOLV[®™]?) sponge and wipe off deposition from (WxP|WxZ) chamber$/iu);
 if(beforeDry)return '趁刷洗區域還沒乾，用已沾濕的 '+beforeDry[1]+' 無塵清潔海綿擦掉 '+beforeDry[2]+' Chamber 內的沉積物。';
 const cathode=t.match(/^use a dampened ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) and gently scrub off deposition from cathode area\. use (UltraSOLV[®™]?) sponge to wipe area after scrubbing$/iu);
 if(cathode)return '用已沾濕的 '+cathode[1]+' 鑽石研磨墊（'+cathode[2]+'）輕輕刷掉陰極區的沉積物，刷洗後再用 '+cathode[3]+' 無塵清潔海綿擦拭該區。';
 const tactile=t.match(/^when the area feels smooth as compared to when the scrubbing started, stop scrubbing that area and wipe with the dampened (UltraSOLV[®™]?) sponge$/iu);
 if(tactile)return '當該區摸起來比剛開始刷洗時平滑，就停止刷洗該區，再用已沾濕的 '+tactile[1]+' 無塵清潔海綿擦拭。';
 const exception=t.match(/^using the same technique as described above, scrub entire cool ring with the exception of the (wafer picks)$/iu);
 if(exception)return '依前述相同方式刷洗整個冷卻環，但不要刷洗 Wafer Picks。';
 const partNames={'electrode':'電極','outer electrode':'外電極','inner electrode':'內電極','graphite electrode':'石墨電極',shield:'遮罩','lift ring':'升降環'};
 const fluidNames={'di water':'去離子水',upw:'超純水',ipa:'異丙醇（IPA）'};
 // This clause can be a complete PDF list item without a final period.
 // Direction, condition, part/consumable, method, and purpose are fixed slots.
 const accumulated=t.match(/^(?:as|when) loosened deposition begins to (?:build up|accumulate) on (?:the )?(chamber walls?(?: and plate)?), (?:take (?:an? )?(UltraSOLV[®™]? Sponge) and|use (?:an? )?(UltraSOLV[®™]? Sponge) to) wipe the area free of deposition$/iu);
 if(accumulated){
  const [,surface,take,use]=accumulated;
  const reagent=take??use;
  return '當已鬆動的沉積物開始堆積在'+(/and plate/iu.test(surface)?'腔室壁和板面':'腔室壁')+'時，用 '+reagent.replace(/ Sponge$/iu,' 無塵清潔海綿')+'擦掉該區域的沉積物。';
 }
 // Bounded two-clause cleaning workflow. Here “unload” takes a named
 // abrasive, not a wafer; the rinse and deposit removal have separate objects.
 const repeatScrub=t.match(/^repeat steps (\d{1,3})\s*(?:[-–—]|\bto\b)\s*(\d{1,3}), scrubbing the remaining areas of (?:the )?chamber (plate\s*(?:&|and)\s*wall|wall|plate) assembly\.\s+rinse (?:the )?(UltraSOLV[®™]? Sponge) and unload (?:the )?((\d{1,4}) grit (Diamond ScrubPAD[®™]?)) as (?:necessary|needed)$/iu);
 if(repeatScrub){
  const [,start,end,surface,sponge,,grit,pad]=repeatScrub;
  if(+start>0&&+start<=+end&&+grit>0){
   const area=/wall/iu.test(surface)?(/plate/iu.test(surface)?'腔室板與內壁總成':'腔室內壁總成'):'腔室板總成';
   return '重做步驟 '+start+'～'+end+'，刷洗'+area+'其餘區域。視需要沖洗 '+sponge.replace(/ Sponge$/iu,' 無塵清潔海綿')+'，並清除 '+grit+' Grit 鑽石研磨墊（'+pad+'）上的沉積物。';
  }
 }
 const normalized=x=>x.toLowerCase().replace(/\s+/gu,' ').trim();
 const part=x=>partNames[normalized(x)]??description(x);
 const fluid=x=>fluidNames[normalized(x)];
 const oldMethod=readPrintedScotchDuration(t);if(oldMethod)return oldMethod;
 if(/^recovery time:\s*varies with particle issues$/iu.test(t))return '復機時間：依微粒狀況而定。';
 if(/^lam 2300 oxide etch graphite electrode pm kit$/iu.test(t))return 'Lam 2300 氧化層蝕刻石墨電極保養套件';
 if(/^pm kit p\/n:$/iu.test(t))return '保養套件料號：';
 const printedKit=t.match(/^PM Kit P\/N:\s+((?:[A-Z]{2,8})\d[A-Z0-9-]{2,22}(?:\s+[–-]\s+[A-Z][A-Z0-9-]{2,18})?)$/iu);
 if(printedKit)return '料號：'+printedKit[1];
 const timedDome=t.match(/^to pm the (AMAT CENTURA[®™]? \d{2,4}MM HDP) dome in a timely and effective manner using (Foamtec)['’]s PM kit, while reducing tool downtime, improving tool recovery and particle performance[.]?$/iu);
 if(timedDome)return '使用 Foamtec PM 套件，及時且有效地保養 '+timedDome[1]+' 圓頂，同時縮短停機時間、改善復機狀況及微粒控制。';
 const timedPlate=t.match(/^to effectively pm the (LAM) oxide etch hot plate in a timely manner, while improving tool recovery and reducing particle problems associated with trying to clean with Scotch-?Brite[®™]?[.]?$/iu);
 if(timedPlate)return '及時且有效地保養 '+timedPlate[1]+' 氧化物蝕刻設備的熱板，同時改善復機狀況，並減少嘗試用 Scotch-Brite 清潔時遇到的微粒問題。';
 const plateCadence=t.match(/^interval:\s*pm hot plate on every (LAM) oxide etch pm every two weeks[.]?$/iu);
 if(plateCadence)return '保養週期：'+plateCadence[1]+' 氧化物蝕刻設備每兩週保養一次，每次都保養熱板。';
 if(/^interval:\s*pm graphite electrode on every lam oxide etch pm every two weeks$/iu.test(t))
   return '保養週期：每兩週保養一次 Lam 氧化層蝕刻機，每次都保養石墨電極。';
 if(/^recovery time:\s*improved recovery time with particle reduction$/iu.test(t))return '復機時間：微粒減少，有助縮短復機時間。';
 const goal=t.match(/^to effectively pm the (LAM OXIDE ETCH) graphite electrode in a timely manner, while helping to improve tool recovery and reduce particle problems(?: associated with trying to clean with ScotchBrite®?)?$/iu);
 if(goal)return '加快 Lam 氧化層蝕刻機石墨電極的保養，改善復機情況，並減少'+(/ScotchBrite/iu.test(t)?'用 Scotch-Brite 清潔時遇到的':'')+'微粒問題。';
 if(/^associated with trying to clean with ScotchBrite®?$/iu.test(t))return '指使用 Scotch-Brite 清潔時遇到的微粒問題。';
 const faster=t.match(/^<\s*(\d{1,3}) minutes using diamond scrubpads®?\s*&\s*DI water able to remove much more deposition buildup with diamond scrubpads®?$/iu);
 if(faster)return '用鑽石研磨墊和去離子水清潔，耗時少於 '+faster[1]+' 分鐘；可刷除更多累積的沉積物。';
 if(/^each grit diamond scrubpad®?\s+will provide a finer polished look to the electrode, helping return the electrode back to a newer condition$/iu.test(t))
   return '依序換用較細的鑽石研磨墊，能把電極表面磨得更細緻，外觀更接近新品。';
 const deeper=t.match(/^the (UltraSOLV®?\s+Foam Wiper) is an important step to help remove loose particles that are deep within the outer electrode$/iu);
 if(deeper)return '用'+description(deeper[1])+'擦拭這一步很重要，有助去除外電極深處的鬆散微粒。';
 if(/^to ensure best recovery results, recommend using foamtec international wcc cleaning technique for remainder of lam 2300 oxide etch chamber pm$/iu.test(t))
   return '為了改善復機結果，Foamtec International WCC 建議用該公司的清潔方法，完成 Lam 2300 氧化層蝕刻腔室其餘保養項目。';
 if(/^•\s*use IPA with MiraWIPES®?\s+and MiraSWABS®?\s+and wipe down remaining chamber parts and chamber body$/iu.test(t))
   return '• 用異丙醇（IPA）搭配 MiraWIPES® 高纖無塵布和 MiraSWABS® 清潔棒，擦拭其餘腔室零件和腔體。';
 if(/^•\s*follow application note for cleaning hot plate assembly$/iu.test(t))
   return '• 加熱盤總成依另一份應用說明清潔。';
 if(/^outer electrode in ultrasonic sink$/iu.test(t))return '外電極放在超音波清洗槽。';
 const header=t.match(/^LAM\s+2300\s+EXELAN\s+GRAPHITE ELECTRODE PM PROCEDURE(?:\s*\(CONT[’']?D\))?\s*:\s*$/iu);
 if(header)return 'Lam 2300 Exelan 石墨電極保養流程'+(/\(CONT/iu.test(t)?'（續）':'')+'：';
 const film=t.match(/^View [“"]How to[”"] instructional videos on (https?:\/\/(?:www\.)?foamtecintlwcc\.com\/[A-Za-z\d/._-]+)$/iu);
 if(film)return 'Foamtec 操作教學影片：'+film[1];
 const moisten=t.match(/^take (\d{1,4}) grit diamond scrubpad®?\s+and moisten with (DI water|UPW)$/iu);
 if(moisten)return '取 '+moisten[1]+' Grit 鑽石研磨墊，用'+fluid(moisten[2])+'沾濕。';
 const ultrasound=t.match(/^place the (outer electrode|inner electrode|electrode) in ultrasonic sink to help rinse the part effectively$/iu);
 if(ultrasound)return '把'+partNames[normalized(ultrasound[1])]+'放進超音波清洗槽，有助把零件沖洗乾淨。';
 const scrubbed=t.match(/^a completely scrubbed (outer electrode|inner electrode|electrode)$/iu);
 if(scrubbed)return '已刷洗完成的'+partNames[normalized(scrubbed[1])]+'。';
 const loose=t.match(/^after completely scrubbing the (outer electrode|inner electrode|electrode), take the (HT\d{4,8}(?:-\d+)?)(\s+UltraSOLV®?\s+Foam Wiper) and pull across the entire electrode to help remove any loosely embedded deposition within the electrode$/iu);
 if(loose)return partNames[normalized(loose[1])]+'刷洗完成後，用 '+loose[2]+' UltraSOLV® 泡棉擦拭片擦過整個電極，帶走附著不牢的沉積物。';
 const soaked=t.match(/^particles removed by (UltraSOLV®?\s+Foam Wiper) after soaking in ultrasonic sink$/iu);
 if(soaked)return '在超音波清洗槽浸洗後，用'+description(soaked[1])+'擦下的微粒。';
 const afterBake=t.match(/^after baking the inner and outer electrode in (?:the )?oven and prior to placing back into (LAM OXIDE ETCH) Chamber, wipe the graphite on the backside of the electrode with the remaining dry (.+)$/iu);
 if(afterBake){
  const tool=description(afterBake[2]);
  if(tool&&/wipers?$/iu.test(afterBake[2]))return '內、外電極烘乾後、裝回 Lam 氧化層蝕刻腔室前，用剩下的乾燥'+tool+'擦拭電極背面的石墨表面。';
 }
 const backside=t.match(/^wiping graphite on (?:the )?backside of (?:the )?electrode with dry (.+)$/iu);
 if(backside){
  const tool=description(backside[1]);
  if(tool&&/wipers?$/iu.test(backside[1]))return '用乾燥的'+tool+'擦拭電極背面的石墨表面。';
 }
 const processReturn=t.match(/^using (LAM) approved procedures, return (?:the )?graphite electrode back into (?:the )?(LAM OXIDE ETCH) Chamber and return (?:the )?tool back to production$/iu)
   ??t.match(/^using (LAM) approved procedures, return (?:the )?graphite electrode back to (?:the )?(LAM OXIDE ETCH) Chamber and return (?:the )?tool back to production$/iu);
 if(processReturn)return '依 Lam 核准的程序，把石墨電極裝回 Lam 氧化層蝕刻腔室，讓機台恢復生產。';
 const approvedRemoval=t.match(/^using proper procedures and safety guidelines(?: and|,)? remove (LAM OXIDE ETCH) graphite electrode from (?:the )?etch chamber and prepare for PM$/iu);
 if(approvedRemoval)return '按正確作業程序及安全規範，從蝕刻腔室拆下 Lam 氧化層蝕刻用石墨電極，準備保養。';
 const repeat=t.match(/^after (completely )?scrubbing (?:the )?entire front side of (?:the )?(.+?) with (?:the )?(\d{1,4} grit diamond scrubpad[®™]?), using the same technique described above, repeat steps (\d{1,3})(\s*[-–—]\s*)(\d{1,3}) using (?:the )?(\d{1,4} grit diamond scrubpad[®™]?)$/iu);
 if(repeat&&Number(repeat[4])<=Number(repeat[6])){
  const what=partNames[normalized(repeat[2])];
  // Follow the printed order: original grade, step range, next grade.
  // Preserve both printed product identities; never turn Grit into a
  // different unit or omit the registered tool name from the reading.
  const displayGrade=printed=>{const grade=printed.match(/^(\d{1,4}) grit (diamond scrubpad[®™]?)$/iu);return grade&&Number(grade[1])>0?grade[1]+' Grit 鑽石研磨墊（'+grade[2]+'）':null;};
  const first=displayGrade(repeat[3]),last=displayGrade(repeat[7]);
  if(what&&first&&last)return '使用 '+first+'將'+what+'整個正面'+(repeat[1]?'完全':'')+'刷洗後，依上述相同技法重複步驟 '+repeat[4]+repeat[5]+repeat[6]+'，此時改用 '+last+'。';
 }
 const wiper=t.match(/^pulling (?:the )?(.+?) across (?:the )?(.+)$/iu);
 if(wiper&&/wipers?$/iu.test(wiper[1])){
  const tool=description(wiper[1]),what=partNames[normalized(wiper[2])];
  if(tool&&what)return '用'+tool+'擦過'+what+'。';
 }
 const pairedRinse=t.match(/^in conjunction with using (?:the )?((?:(?:\d{1,4}\s+)?grit\s+)?diamond scrubpad[®™]?), continue to rinse off (?:the )?(.+?) with (DI water|UPW)$/iu);
 if(pairedRinse){
  const tool=description(pairedRinse[1].replace(/^grit\s+/iu,'')),what=partNames[normalized(pairedRinse[2])];
  if(tool&&what)return '用'+tool.replace(/（[^）]+）$/u,'')+'刷洗時，持續用'+fluid(pairedRinse[3])+'沖洗'+what+'。';
 }
 const residueRinse=t.match(/^continue to rinse off (?:the )?((?:\d{1,4}\s+grit\s+|grit\s+)?diamond scrubpad[®™]?) as it loads up with deposition$/iu);
 if(residueRinse){
  const tool=description(residueRinse[1].replace(/^grit\s+/iu,''));
  if(tool)return tool+'沾上沉積物時，持續把墊上的沉積物沖掉。';
 }
 const surface=t.match(/^(continue to scrub (?:the )?entire front side of (?:the )?)?(.+?) with (?:the )?(\d{1,4}) grit diamond scrubpad[®™]?$/iu);
 if(surface?.[1]){
  const what=partNames[normalized(surface[2])];
  if(what)return '繼續用 '+surface[3]+' Grit 鑽石研磨墊刷洗整個'+what+'正面。';
 }
 const top=t.match(/^(\d{1,4}) grit diamond scrubpad[®™]? cleaning off top of (?:the )?(.+)$/iu);
 if(top){
  const what=partNames[normalized(top[2])];
  if(what)return '用 '+top[1]+' Grit 鑽石研磨墊清潔'+what+'上表面。';
 }
 const bake=t.match(/^place (?:the )?(.+?) in (?:the )?oven and bake out moisture to help reduce outgassing$/iu);
 if(bake){
  const what=partNames[normalized(bake[1])];
  if(what)return '把'+what+'放進烘箱，烘除水分以減少逸氣。';
 }
 const bench=t.match(/^(?:place\s+)?(?:the\s+)?(.+?)\s+(?:onto|on)\s+(?:(?:a|the)\s+)?wet clean (?:workbench|bench)$/iu);
 if(bench){
  const what=partNames[normalized(bench[1])];
  if(what)return /^place\b/iu.test(t)?'把'+what+'放到濕式清洗工作台。':what+'放在濕式清洗工作台上。';
 }
 const rinse=t.match(/^(continue to\s+)?rins(?:e|ing)\s+(?:off\s+)?(?:the\s+)?(.+?)\s+with\s+(DI water|UPW)$/iu);
 if(rinse){
  const what=part(rinse[2]);
  if(what)return (rinse[1]?'繼續':'')+'用'+fluid(rinse[3])+'沖洗'+what+'。';
 }
 const dirty=t.match(/^(?:the\s+)?(.+?)\s+loaded up with\s+(?:process\s+)?(?:deposition|residue)$/iu);
 if(dirty&&/scrub(?:pad|belt)/iu.test(dirty[1])){
  const what=description(dirty[1]);
  if(what)return what+'上沾有沉積物。';
 }
 const limit=t.match(/^do not use more than\s+([1-9]\d{0,2})\s+(.+)$/iu);
 if(limit){
  const what=description(limit[2]);
  const count=/foam wipers?$/iu.test(limit[2])?'片':/\bswabs?$/iu.test(limit[2])?'支':null;
  if(what&&count)return what+'不得超過 '+limit[1]+' '+count+'。';
 }
 const wetScrub=t.match(/^moisten the top of the (.+?) with (DI water|UPW) and scrub off the deposition from the (.+)$/iu);
 if(wetScrub&&normalized(wetScrub[1])===normalized(wetScrub[3])){
  const what=partNames[normalized(wetScrub[1])];
  if(what)return '先用'+fluid(wetScrub[2])+'沾濕'+what+'上表面，再刷除'+what+'上的沉積物。';
 }
 return null;
}

// Visual-only compact names for counted parts of the same list. Long
// approved reading remains intact. All printed counts, SKU, dimensions,
// product marks remain exact; a repeat of the same mark inside the count may be visually elided.
export function compactVerifiedCountedBomDisplay(source,target){
 const m=source.trim().match(/^([•●]\s*\(\d+\)\s+[A-Z][A-Z0-9-]*\d[A-Z0-9-]*\s+)(.+)$/u);if(!m)return null;
 const [,prefix,description]=m,verified=readSupplyLabel(source);
 let x,full,compact;
 if((x=description.match(/^(CushionPAD[®™]?) (\d+(?:\.\d+)?[”"] X \d+(?:\.\d+)?[”"])$/u))){full=x[1]+' 泡棉防護墊 '+x[2];compact=x[1]+' 防護墊 '+x[2];}
 else if((x=description.match(/^(ScrubWRIGHT[®™]?) PEN$/u))){full=x[1]+' 腔室細部清潔研磨筆';compact=x[1]+' 研磨筆';}
 else if((x=description.match(/^(UltraSOLV[®™]?) Sponge$/u))){full=x[1]+' 無塵清潔海綿';compact=x[1]+' 無塵海綿';}
 else if((x=description.match(/^(UltraSOLV[®™]?) Swabs$/u))){full=x[1]+' 無塵泡棉清潔棉棒';compact=x[1]+' 無塵棉棒';}
 else if((x=description.match(/^(MiraSWABS[®™]?) \((\d+) (MiraSWABS[®™]?)\)$/u))&&x[1]===x[3]){full=x[1]+' 超細纖維無塵清潔棉棒（'+x[2]+' 支 '+x[3]+'）';compact=x[1]+' 無塵棉棒（'+x[2]+' 支）';}
 else if((x=description.match(/^(MiraWIPES[®™]?) \((\d+) (MiraWIPES[®™]?)\)$/u))&&x[1]===x[3]){full=x[1]+' 高纖無塵布（'+x[2]+' 片 '+x[3]+'）';compact=x[1]+' 高纖無塵布（'+x[2]+' 片）';}
 else if((x=description.match(/^(UltraSOLV[®™]?) Wipers \((\d+) wipers\)$/u))){full=x[1]+' 無塵泡棉擦拭片（'+x[2]+' 片）';compact=x[1]+' 泡棉擦拭片（'+x[2]+' 片）';}
 return compact&&(target===verified||target===prefix+full)?prefix+compact:null;
}
