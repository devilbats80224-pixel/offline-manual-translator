// One exact adjacent five-run Celsius range, not five separate words or
// a native paint licence. Every number and both raised degree glyphs
// must be governed by the same current original source line.
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const near=(a,b,t=.16)=>Math.abs(a-b)<=t;
function raw(item){
 const text=own(item,'str'),font=own(item,'fontName'),m=own(item,'transform'),w=own(item,'width'),h=own(item,'height'),eol=own(item,'hasEOL');
 if(typeof text!=='string'||!text.trim()||typeof font!=='string'||!font||own(item,'dir')!=='ltr'||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[3]<=0||m[1]!==0||m[2]!==0||!Number.isFinite(w)||w<=0||!Number.isFinite(h)||h<=0||typeof eol!=='boolean')return null;
 return {text,font,m,w,h,eol};
}
const baseEqual=(a,b)=>near(a.m[5],b.m[5])&&near(a.h,b.h)&&near(a.m[0],b.m[0])&&near(a.m[3],b.m[3]);
const raised=(a,b)=>b.text==='o'&&a.h>=6&&a.h<=30&&b.h>=a.h*.55&&b.h<=a.h*.8&&b.m[5]-a.m[5]>=a.h*.26&&b.m[5]-a.m[5]<=a.h*.56&&b.w<=a.h*.6&&near(b.m[0]/a.m[0],b.h/a.h,.07)&&near(b.m[3]/a.m[3],b.h/a.h,.07);
export function nativeTemperatureRangeSource(items){
 try{
  if(!Array.isArray(items)||items.length!==5||new Set(items).size!==5)return null;const runs=items.map(raw);if(runs.some(r=>!r))return null;
  const [a,b,c,d,e]=runs;
  const first=a.text.match(/^(.*?)([+-]?\d+(?:\.\d+)?)$/u),middle=c.text.match(/^C\s+to\s+([+-]?\d+(?:\.\d+)?)$/u);
  if(!first||!middle||!/^C[.,;:!?]?$/u.test(e.text)||!/(?:\btemperature\b|\bthermal\b|\bheater settings?\b|\bheat(?:ed|ing)?\b|\bcool(?:ed|ing)?\b)/iu.test(first[1])||!/(?:\b(?:reduce|lower|set|maintain|increase|raise|heat|cool|adjust|bring|keep|operate|hold)\b)/iu.test(first[1])||!/[\s]$/u.test(first[1])||runs.some((r,i)=>r.font!==a.font||i<4&&r.eol||i>0&&!near(runs[i-1].m[4]+runs[i-1].w,r.m[4]))||!baseEqual(a,c)||!baseEqual(a,e)||!raised(a,b)||!raised(c,d)||!near(b.h,d.h)||!near(b.m[5],d.m[5]))return null;
  return Object.freeze({role:'source-only-native-celsius-temperature-range',source:a.text+'°'+c.text+'°'+e.text,temperatures:Object.freeze([first[2],middle[1]]),rawCount:5});
 }catch{return null;}
}
