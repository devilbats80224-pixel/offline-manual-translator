import {conditionScreen} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
// Source-bound continuation of known closed operational instructions.
// Both independent current owner readings are required; an unmatched
// source/target fragment or wrong control cannot inherit a whole role.
export function sourceBoundReviewedOperationalContinuation(lines,results,i,ownerPresent){
 try{
  if(!Array.isArray(lines)||!Array.isArray(results)||!Number.isSafeInteger(i)||i<0||typeof ownerPresent!=='function'||!ownerPresent(i)||!ownerPresent(i+1))return false;
  const a=lines[i],b=lines[i+1],x=results[i],y=results[i+1];
  if(![a,b,x,y].every(t=>typeof t==='string'&&t.trim()))return false;
  const known=(
   /^\d+(?:\.\d+)+ Contamination - Process only clean wafers in the system\. No photoresist, gold or$/u.test(a)&&b==='copper. If you are not sure about a wafer please ask a staff member.'&&/^\d+(?:\.\d+)+\s*污染[－：:]\s*系統內僅能處理乾淨晶圓。禁止光阻、金或$/u.test(x)&&/^銅。若無法確認晶圓狀況，請詢問工作人員。$/u.test(y)||
   /^\d+(?:\.\d+)+ Chamber Pump Down - Make sure that chamber is pumped down before turning on$/u.test(a)&&b==='the lamps.'&&/^\d+(?:\.\d+)+\s*腔室抽真空[－：:]\s*確認腔室已完成抽真空後才可開啟$/u.test(x)&&y==='燈管。'||
   a==='C. Warning! Do not energize lamps before'&&b==='chamber is pumped down!'&&/^C[。.][ \t]*警告！燈管不得先通電，必須等到$/u.test(x)&&y==='腔室完成抽真空！'||
   /^\d+(?:\.\d+)+ To change the scan length while in the X-Y window, click and drag the cursor over the feature$/u.test(a)&&/^to be scanned\. See Figure \d+, XY Window\.$/u.test(b)&&/^\d+(?:\.\d+)+\s*若要在 X-Y 視窗改變掃描長度，點選並拖曳游標跨越$/u.test(x)&&/^要掃描的特徵。參見圖 \d+（XY 視窗）。$/u.test(y));
  const source=a+' '+b,target=x+y;return !!known&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&ownerPresent(i)&&ownerPresent(i+1);
 }catch{return false;}
}
