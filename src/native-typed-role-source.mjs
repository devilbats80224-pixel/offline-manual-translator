// Closed deterministic original source roles only. This is a reading
// contract, not a generic unknown-scope procedure or native paint plan.
import {readMeasuredLargeWiperPack} from './measured-consumable-pack.mjs';
import {approvedBrandTerm} from './approved-consumable-brands.mjs';
export function readVerifiedDiskUnloadRelation(source){
 const m=typeof source==='string'&&source.match(/^as (ScrubDISK[®™]?) loads up with deposition, pull (?:&|and) twist (ScrubDISK[®™]?) across dampened (UltraSOLV[®™]?) Sponge to unload (ScrubDISK[®™]?)$/iu);
 return m&&m[1]===m[2]&&m[2]===m[4]?m[1]+' 研磨盤積上沉積物時，將 '+m[2]+' 研磨盤在沾濕的 '+m[3]+' 無塵清潔海綿表面拉動並轉動，以清除 '+m[4]+' 研磨盤上的沉積物。':null;
}
export function readPrintedScotchDuration(source){
 const m=typeof source==='string'&&source.match(/^(\d{1,3}\+)\s+hours? using (ScotchBrite®?)\s*&\s*DI water$/iu);
 const brand=m&&approvedBrandTerm(m[2]);return brand?'耗時 '+m[1]+' 小時，使用 '+brand+' 和去離子水清潔。':null;
}
function readTypedDiskUnload(t){
 const direct=readVerifiedDiskUnloadRelation(t.replace(/[.]$/u,''));if(direct)return direct;
 const m=t.match(/^(.+?)\s+\(\s*(?:see|refer to)\s+fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:,\s*(?:&|and)|&|and|,|[-–])\s*\d+[a-z]?)*)\s*\)[.!]?$/iu);
 const body=m&&readVerifiedDiskUnloadRelation(m[1].replace(/[.]$/u,''));if(!body)return null;
 const figures=m[2].replace(/\s*(?:,\s*(?:&|and)|&|and|,)\s*/giu,'、').replace(/\s*[-–]\s*/gu,'～');
 return body.replace(/[。.]$/u,'')+'（見圖 '+figures+'）。';
}
// Complete printed BOM/tool/heading roles. These are not generic
// procedural sentences; their distinct native occurrence is re-proved.
function measuredWipersAndSolvent(t){
 const m=t.match(/^([1-9]\d{0,3}(?:\.\d{1,3})?) packs? of ([1-9]\d{0,2}(?:\.\d{1,3})?[”″"])\s*([x×])\s*([1-9]\d{0,2}(?:\.\d{1,3})?[”″"]) wipers? \(([1-9]\d{0,3})\/pk\),\s*([1-9]\d{0,3}(?:\.\d{1,3})?) (?:liters?|litres?) of solvent$/iu);
 return m?m[1]+' 包 '+m[2]+' '+m[3]+' '+m[4]+' 擦拭布（'+m[5]+'/包），'+m[6]+' 公升溶劑':null;
}
function threeRollInstrumentLabel(t){
 const m=t.match(/^(ErgoSafe[®™]?) Handle,\s*([1-9]\d{0,2}(?:\.\d{1,3})?[”″"]) (3) Roll Mill Tool w\s*\/\s*Hook\s*(\*)?$/iu);
 return m?m[1]+' 握柄，'+m[2]+' '+m[3]+' 輥研磨機工具（附鉤）'+(m[4]?' '+m[4]:''):null;
}
function threeRollCleaningHeading(t){
 const m=t.match(/^three[- ]roll[- ]mill cleaning procedure(?:\s*\(cont[’']d\))?:$/iu);
 return m?'三輥研磨機清潔程序'+(/\(/u.test(t)?'（續）':'')+'：':null;
}
export function readNativeTypedRole(source){
 if(typeof source!=='string'||source.length>420||/[\u0000-\u001f\u007f\ufffd]/u.test(source))return null;
 const t=source.trim().replace(/\s+/gu,' ');
 for(const [role,read] of [['measured-wipers-solvent-bom',measuredWipersAndSolvent],['three-roll-mill-tool-label',threeRollInstrumentLabel],['three-roll-mill-cleaning-heading',threeRollCleaningHeading]]){
  const target=read(t);if(target!==null)return Object.freeze({role,target,occurrenceOnly:true});
 }
 for(const [role,read] of [['measured-large-wiper-bom',readMeasuredLargeWiperPack],['scrubdisk-unload-operation',readTypedDiskUnload],['scotch-duration-label',readPrintedScotchDuration]]){
  const target=read(t);if(target!==null)return Object.freeze({role,target});
 }
 return null;
}
