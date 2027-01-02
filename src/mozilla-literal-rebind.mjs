// Do not convert physical values. Restore the original printed spelling only
// for a complete, ordered, one-to-one list of independently identical units
// and values (including signs). All other target text remains exactly model output.
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const variants=Object.freeze({mm:['mm','毫米','公釐'],cm:['cm','厘米','公分'],nm:['nm','奈米','納米'],kPa:['kPa','千帕'],Pa:['Pa','帕'],MPa:['MPa','兆帕'],V:['V','伏特'],mV:['mV','毫伏'], '°C':['°C','° C','攝氏度','攝氏'], '°F':['°F','° F','華氏度','華氏']});
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const quantity='([-+−]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+))([ \\t]*)';
const sourcePattern=new RegExp('(?<![A-Za-z0-9._+−-])'+quantity+'('+Object.keys(variants).sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![A-Za-z0-9])','gu');
const targetPattern=new RegExp('(?<![A-Za-z0-9._+−-])'+quantity+'('+Object.values(variants).flat().sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![A-Za-z0-9])','gu');
export function rebindMozillaPrintedUnits(source,target){
 if(typeof source!=='string'||typeof target!=='string')return target;
 const a=[...source.matchAll(sourcePattern)],b=[...target.matchAll(targetPattern)];if(!a.length||a.length!==b.length)return target;
 if(a.some((x,i)=>x[1]!==b[i][1]||!variants[x[3]]?.includes(b[i][3])))return target;
 let result=target;for(let i=b.length-1;i>=0;i--)result=result.slice(0,b[i].index)+a[i][0]+result.slice(b[i].index+b[i][0].length);
 return printedNumericInvariant(source,result).exact?result:target;
}
