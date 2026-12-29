// Exact physical line membership for a bounded actual transcript, never paint authority.
// An arbitrary per-line show count cannot describe fragmented PDF glyph operators.
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>rect(a)&&a[0]>=b[0]-.25&&a[1]>=b[1]-.25&&a[2]<=b[2]+.25&&a[3]<=b[3]+.25;
export function matchBoundedNativeLineShows(rows,scope,original,{microIdentity=false,ligatureFi=false,onRefusal}={}){
 const refuse=(code,value=null,detail=null)=>{try{onRefusal?.(code,detail);}catch{}return value;};
 try{
  if(!Array.isArray(rows)||rows.length<1||rows.length>6000||!rect(scope)||typeof original!=='string'||original.length>16000)return refuse('m1');
  const source=normal(original),identity=microIdentity?compileNativeMicroUnitIdentity(original):null;
  if(!source.length||microIdentity&&!identity)return refuse('m2');
  const exact=s=>identity?identity.exact(s):s===source,prefix=s=>identity?identity.prefix(s):source.startsWith(s),matches=[];let eligibleStart=false,insideStart=false,prefixStart=false,firstMask=0,continuationMask=0;
  // Diagnostic flags only. Never use these comparisons as admission.
  const observe=typeof onRefusal==='function',compat=observe?source.normalize('NFKC'):null;
  const detail=s=>{if(!observe)return 0;try{return compat.startsWith(s.normalize('NFKC'))?1:s.startsWith(source)&&s.length>source.length?2:4;}catch{return 4;}};
  for(const [start,first] of rows.entries()){
   if(typeof first?.text!=='string'||!normal(first.text)||!first.eligible)continue;
   eligibleStart=true;if(!inside(first.bounds,scope))continue;insideStart=true;
   let reading='',selected=[],progressed=false,ended=true;
   for(let n=start;n<rows.length;n++){
    const r=rows[n];if(typeof r?.text!=='string')return refuse('m3');
    const part=ligatureFi?normal(r.text).replace(/\uFB01/gu,'fi'):normal(r.text);if(!part)continue;
    if(!r.eligible){if(progressed)continuationMask|=8;ended=false;break;}
    if(!inside(r.bounds,scope)){if(progressed)continuationMask|=16;ended=false;break;}
    reading+=part;selected.push(n);
    if(exact(reading)){matches.push(Object.freeze(selected));ended=false;break;}
    if(!prefix(reading)){if(progressed)continuationMask|=32|detail(reading);else firstMask|=detail(reading);ended=false;break;}prefixStart=true;progressed=true;
   }
   if(progressed&&ended)continuationMask|=64;
  }
  const result=Object.freeze(matches);
  const code=!eligibleStart?'m4':!insideStart?'m5':!prefixStart?'m6':'m7',mask=code==='m6'?firstMask:code==='m7'?continuationMask:0;
  return result.length?result:refuse(code,result,mask?'n'+mask.toString(16).padStart(2,'0'):null);
 }catch{return refuse('m8');}
}

export function matchRecoveredPhysicalLineShows(rows,scope,original,options={}){
 if(typeof original!=='string'||original.length>300||normal(original).length<2){try{options.onRefusal?.('m9');}catch{}return null;}
 return matchBoundedNativeLineShows(rows,scope,original,options);
}
