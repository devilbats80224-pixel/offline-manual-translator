// Recovered exact physical line membership, never a paint grant. The
// Existing complete-group raw custody bounds the entire source to 332
// operands; no separate arbitrary line/group length limit. Intervening
// blank transcript entries are not selected. Stops only on exact prefix,
// foreign/ineligible geometry or the bounded actual transcript end.
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>rect(a)&&a[0]>=b[0]-.25&&a[1]>=b[1]-.25&&a[2]<=b[2]+.25&&a[3]<=b[3]+.25;
export function matchRecoveredPhysicalLineShows(rows,scope,original,{microIdentity=false}={}){
 try{
  if(!Array.isArray(rows)||rows.length<1||rows.length>6000||!rect(scope)||typeof original!=='string'||original.length>300)return null;
  const source=normal(original),identity=microIdentity?compileNativeMicroUnitIdentity(original):null;
  if(source.length<2||microIdentity&&!identity)return null;
  const exact=s=>identity?identity.exact(s):s===source,prefix=s=>identity?identity.prefix(s):source.startsWith(s),matches=[];
  for(const [start,first] of rows.entries()){
   if(typeof first?.text!=='string'||!normal(first.text)||!first.eligible||!inside(first.bounds,scope))continue;
   let reading='',selected=[];
   for(let n=start;n<rows.length;n++){
    const r=rows[n];if(typeof r?.text!=='string')return null;
    const part=normal(r.text);if(!part)continue;
    if(!r.eligible||!inside(r.bounds,scope))break;
    reading+=part;selected.push(n);
    if(exact(reading)){matches.push(Object.freeze(selected));break;}
    if(!prefix(reading))break;
   }
  }
  return Object.freeze(matches);
 }catch{return null;}
}
