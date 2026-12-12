import {cleaningPart,cleaningLiquid,cleaningTool} from './supply-labels.mjs';

// A shortcut is valid only when each role can be translated without guessing.
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const numberWords={one:'一',two:'兩',three:'三',four:'四',five:'五',six:'六',seven:'七',eight:'八',nine:'九',ten:'十'};
function renderConsumablePreparation(source){
 const figure=source.match(/\s*\(see fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,5})\)$/iu);
 const input=figure?source.slice(0,figure.index).trimEnd():source;
 const suffix=figure?'見圖 '+figure[1].split(/\s*(?:&|and|,)\s*/iu).join('、')+'。':'';
 let m=input.match(/^continue (?:to rinse|rinsing) (.+?) with (DI water|UPW) as (?:the )?sponge begins? to load up with (deposition|residue)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),liquid=cleaningLiquid(m[2]);
   if(tool&&liquid&&/\bsponge$/iu.test(m[1]))
     return tool+'開始沾附'+(/^deposition$/iu.test(m[3])?'沉積物':'殘留物')+'時，繼續用'+liquid+'沖洗。'+suffix;
 }
 m=input.match(/^take (.+?) and lightly dampen with (DI water|IPA|UPW)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),liquid=cleaningLiquid(m[2]);
   if(tool&&liquid)return '取'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'，用'+liquid+'稍微沾濕。'+suffix;
 }
 m=input.match(/^using (?:an? |the )?lightly dampened (.+?),?\s+wipe (.+)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),part=cleaningPart(m[2]);
   if(tool&&part)return '用稍微沾濕的'+tool+'擦拭'+part+(suffix?'（'+suffix.slice(0,-1)+'）':'')+'。';
 }
 m=input.match(/^(?:after scrubbing (?:the )?(.+?)|once scrubbing off buildup throughout (?:the )?(.+?) is complete),\s*(saturate|soak)\s+(?:the )?(one |a single )?(.+?)\s+(?:with|in)\s+(DI water|IPA|UPW)\s+and\s+(?:do|perform)\s+an?\s+(initial|final)\s+wipe(?:\s+down)?(?:\s+of\s+(?:the )?(.+))?$/iu);
 if(m){
   const target=m[1]??m[2],part=cleaningPart(target),material=cleaningTool(m[5]),liquid=cleaningLiquid(m[6]);
   if(part&&material&&liquid&&(!m[8]||same(target,m[8]))){
     const wipe=/^initial$/iu.test(m[7])?'再初步擦拭'+part:'再對'+part+'做最後一道擦拭';
     return part+'擦洗完畢後，用'+liquid+'浸透'+(m[4]?'一片':'')+material+'，'+wipe+'。'+suffix;
   }
 }
 return null;
}

// Public guide for the same rules used below, written as reusable patterns,
// not copied sentences or machine-specific operating requirements.
export const cleaningPhraseGuide=Object.freeze([
 ['耗材微濕','以原文指定的液體稍微沾濕指定耗材；不把微濕改成浸透。'],
 ['擦拭與沖洗','用微濕的耗材擦拭指定部件；海綿沾附沉積物或殘留物時，依原文繼續沖洗。'],
 ['先刷洗再擦拭','刷洗完指定部件後，依原文液體浸透擦拭布。初步擦拭和最後一道擦拭分開處理。'],
 ['全腔擦拭','保留先吸塵或先刷洗的前提，以及指定的耗材和完整擦拭範圍。'],
 ['升降環嵌件','從本段讀出嵌件數量、部位及清潔工具，不沿用別份手冊的數量。'],
 ['裝回前準備','若原文指定先擰乾海綿或先用合規設備清理腔室，譯文不得顛倒前後。'],
]);
export function renderCleaningProcedure(input){
 const preparation=renderConsumablePreparation(input);
 if(preparation)return preparation;
 let rinse=input.match(/^rinse out (?:the )?(.+?) with (DI water|IPA|UPW) and wipe (?:the )?entire (.+?) in preparation for (?:the )?inspection(?: step)?$/iu);
 if(rinse){
  const tool=cleaningTool(rinse[1]),fluid=cleaningLiquid(rinse[2]),part=cleaningPart(rinse[3]);
  if(tool&&fluid&&part&&/sponge$/iu.test(rinse[1])){
   const noun=/^chamber$/iu.test(rinse[3])?'腔室':part;
   return '先用'+fluid+'把'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'沖乾淨，再把整個'+noun+'擦一遍，準備檢查。';
  }
 }
 let m=input.match(/^after vacuuming (?:the )?(.+?), perform a complete wipe of the chamber using additional (DI water|IPA|UPW) saturated (.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]),fluid=cleaningLiquid(m[2]),tool=cleaningTool(m[3]);
  if(part&&/chamber$/iu.test(m[1])&&fluid&&tool)return part+'吸塵完成後，再取以'+fluid+'浸透的'+tool+'，將整個腔室擦拭一遍。';
  return null;
 }
 m=input.match(/^when (?:the )?entire (.+?) has been scrubbed, saturate (a single )?(.+?) with (DI water|IPA|UPW) and wipe (?:throughout )?(?:the )?entire (.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]),tool=cleaningTool(m[3]),fluid=cleaningLiquid(m[4]);
  if(part&&/chamber$/iu.test(m[1])&&tool&&fluid&&same(m[1],m[5]))
   return part+'整個刷洗完畢後，用'+fluid+'浸透'+(m[2]?'一片':'')+tool+'，將'+part+'擦拭一遍。';
  return null;
 }
 m=input.match(/^when (?:the )?scrub of (?:the )?(.+?) is complete, saturate (?:the )?(.+?) with (DI water|IPA|UPW) and perform a complete (.+?) wipe down$/iu);
 if(m){
  const part=cleaningPart(/^lift ring$/iu.test(m[1])?'Lift Ring':m[1]),tool=cleaningTool(m[2]),fluid=cleaningLiquid(m[3]);
  if(part&&tool&&fluid&&same(m[1],m[4]))
   return part+'刷洗完畢後，用'+fluid+'浸透'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'，將'+part+'完整擦拭一遍。';
  return null;
 }
 m=input.match(/^once scrubbing all the process buildup throughout (?:the )?(.+?) is complete, saturate (?:the )?(.+?) with (DI water|IPA|UPW) and perform a complete chamber wipe down$/iu);
 if(m){
  const part=cleaningPart(m[1]),tool=cleaningTool(m[2]),fluid=cleaningLiquid(m[3]);
  if(part&&/chamber$/iu.test(m[1])&&tool&&fluid)
   return part+'各處的製程沉積物刷除後，以'+fluid+'浸透'+tool+'，將整個腔室擦拭一遍。';
  return null;
 }
 m=input.match(/^use (.+?) to clean the ([a-z]+|\d+) lift ring inserts along (?:the )?edge of (?:the )?(.+)$/iu);
 if(m){
  const tool=cleaningTool(m[1]),part=cleaningPart(m[3]);
  const qty=numberWords[m[2].toLowerCase()]??(/^\d+$/u.test(m[2])?m[2]:null);
  if(tool&&part&&/heater assembly$/iu.test(m[3])&&qty)return '用'+tool+'清潔'+part+'邊緣的'+qty+'個升降環嵌件。';
  return null;
 }
 m=input.match(/^(?:ensure to )?(?:wring|ring) as much moisture as possible out of (?:the )?sponge before continuing to wipe (?:the )?(.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]);
  if(part&&/heater$/iu.test(m[1]))return '繼續擦拭'+part+'前，務必將海綿擰乾，盡量去除水分。';
  return null;
 }
 m=input.match(/^(?:prior to|before) placing the clean lift ring back into (?:the )?(.+?), vacuum out (?:the )?(.+?) using a certified fab vacuum$/iu);
 if(m){
  const part=cleaningPart(m[1]);
  if(part&&same(m[1],m[2])&&/chamber$/iu.test(m[1]))return '將清潔後的升降環（Lift Ring）裝回'+part+'前，先用經晶圓廠認證的吸塵設備清理腔室。';
  return null;
 }
 return null;
}
