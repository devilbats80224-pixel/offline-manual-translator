// Check only the already accepted text and the exact original paint box.
// Geometry/boundary evidence is deliberately independent of translation quality.
const tokens=/[A-Z]{1,10}-\d[A-Z\d-]*|[A-Z]{1,8}\d[A-Z\d-]*|\d+(?:\.\d+)?(?:[.)](?=\s))?|°[CF]?|[≥≤±%µμ]|[A-Z]{2,}(?: [A-Z]{2,})*/gu;
const critical=s=>(s.match(tokens)??[]).sort().join('\u0000');
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isInteger)&&b[2]>b[0]&&b[3]>b[1];
export function canRetryBlankRaster({source,translation,sourceUnit,candidateUnit,sourceBox,candidateBox,before,background,verifiedSpan,isolated,attempt}){
 if(attempt!==0||verifiedSpan!==true||!isolated||!sourceUnit||candidateUnit!==sourceUnit||!rect(sourceBox)||!rect(candidateBox)||
  sourceBox.some((n,i)=>n!==candidateBox[i])||!/[\p{Script=Han}]/u.test(translation)||source===translation||
  critical(source)!==critical(translation))return false;
 const pixels=(sourceBox[2]-sourceBox[0])*(sourceBox[3]-sourceBox[1]);
 if(pixels<12||pixels>180_000||before?.length!==pixels*4||background?.length!==pixels*4)return false;
 let visibleInk=0;
 for(let i=0;i<background.length;i+=4){
  if(background[i]!==255||background[i+1]!==255||background[i+2]!==255||background[i+3]!==255||before[i+3]!==255)return false;
  if(Math.min(before[i],before[i+1],before[i+2])<160)visibleInk++;
 }
 return visibleInk>=6;
}
