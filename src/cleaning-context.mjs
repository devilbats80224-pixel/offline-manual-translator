import {cleaningPart,cleaningLiquid,cleaningTool} from './supply-labels.mjs';

// A shortcut is valid only when each role can be translated without guessing.
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const numberWords={one:'一',two:'兩',three:'三',four:'四',five:'五',six:'六',seven:'七',eight:'八',nine:'九',ten:'十'};
export function renderCleaningProcedure(input){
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
