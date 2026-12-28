// Exact physical line membership for a bounded actual transcript, never paint authority.
// An arbitrary per-line show count cannot describe fragmented PDF glyph operators.
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>rect(a)&&a[0]>=b[0]-.25&&a[1]>=b[1]-.25&&a[2]<=b[2]+.25&&a[3]<=b[3]+.25;
export function matchBoundedNativeLineShows(rows,scope,original,{microIdentity=false,ligatureFi=false}={}){
 try{
  if(!Array.isArray(rows)||rows.length<1||rows.length>6000||!rect(scope)||typeof original!=='string'||original.length>16000)return null;
  const source=normal(original),identity=microIdentity?compileNativeMicroUnitIdentity(original):null;
  if(!source.length||microIdentity&&!identity)return null;
  const exact=s=>identity?identity.exact(s):s===source,prefix=s=>identity?identity.prefix(s):source.startsWith(s),matches=[];
  for(const [start,first] of rows.entries()){
   if(typeof first?.text!=='string'||!normal(first.text)||!first.eligible||!inside(first.bounds,scope))continue;
   let reading='',selected=[];
   for(let n=start;n<rows.length;n++){
    const r=rows[n];if(typeof r?.text!=='string')return null;
    const part=ligatureFi?normal(r.text).replace(/\uFB01/gu,'fi'):normal(r.text);if(!part)continue;
    if(!r.eligible||!inside(r.bounds,scope))break;
    reading+=part;selected.push(n);
    if(exact(reading)){matches.push(Object.freeze(selected));break;}
    if(!prefix(reading))break;
   }
  }
  return Object.freeze(matches);
 }catch{return null;}
}

export function matchRecoveredPhysicalLineShows(rows,scope,original,options={}){
 if(typeof original!=='string'||original.length>300||normal(original).length<2)return null;
 return matchBoundedNativeLineShows(rows,scope,original,options);
}
