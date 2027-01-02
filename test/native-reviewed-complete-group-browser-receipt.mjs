// Test-only independent Node verification of the actual Chromium source-fit
// receipt. No private source/paint/Save authority is minted by this reader.
import {createHash} from 'node:crypto';
const H=s=>createHash('sha256').update(s).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),finite=Number.isFinite;
function fields(value,names){
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==names.length)return null;
 const result={};for(const name of names){const d=Object.getOwnPropertyDescriptor(value,name);if(!d||!Object.hasOwn(d,'value'))return null;result[name]=d.value;}return result;
}
function dense(value,max){
 if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype||value.length>max||Reflect.ownKeys(value).length!==value.length+1)return null;
 const out=[];for(let i=0;i<value.length;i++){const d=Object.getOwnPropertyDescriptor(value,String(i));if(!d||!Object.hasOwn(d,'value'))return null;out.push(d.value);}return out;
}
const index=(n,limit)=>Number.isSafeInteger(n)&&n>=0&&n<=limit;
export function verifyReviewedCompleteGroupBrowserReceipt(browser,{wire,faceSHAs,plan,emphasis,target}={}){
 try{
  const b=fields(browser,['stage','wire','workerSourceWire','rows','faceSHAs','calls','pixelRuns','sourceOnly','paintAuthority','physicalAcceptance','fontAuthority']);
  if(!b||b.stage!=='browser-signed-fit-proved'||b.sourceOnly!==true||b.paintAuthority!==false||b.fontAuthority!==false||b.physicalAcceptance!=='held'||typeof target!=='string'||!target.length||H(target)!==wire?.targetSHA||!same(b.wire,wire)||!same(b.workerSourceWire,wire))return false;
  const faces=dense(b.faceSHAs,2),rows=dense(b.rows,plan?.lines?.length??0),segments=emphasis?.segments;
  if(!faces||faces.length!==2||!same(faces,faceSHAs)||faces.some(h=>typeof h!=='string'||!(/^[a-f0-9]{64}$/u.test(h)))||new Set(faces).size!==2||!rows||rows.length!==plan?.lines?.length||rows.length!==plan?.scopes?.length||!Array.isArray(segments)||!segments.length||!Number.isSafeInteger(b.calls)||b.calls<1||!Number.isSafeInteger(b.pixelRuns)||b.pixelRuns<1||b.calls<b.pixelRuns)return false;
  let offset=0;const all=[];
  for(let i=0;i<rows.length;i++){
   const r=fields(rows[i],['line','used','scope','start','end','sha','runs']),scope=dense(r?.scope,4),l=plan.lines[i],q=plan.scopes[i];
   if(!r||!scope||!same(scope,q)||r.line!==i||typeof r.used!=='boolean'||!index(r.start,target.length)||!index(r.end,target.length)||r.start!==offset||r.end<r.start||r.used!==(r.end>r.start)||r.sha!==H(target.slice(r.start,r.end)))return false;
   const runs=dense(r.runs,r.end-r.start);if(!runs||r.used!==Boolean(runs.length))return false;
   let next=r.start;const occupied=[];
   for(const value of runs){
    const a=fields(value,['start','end','bold','sha','x','y','size','width','carrier']);
    if(!a||!index(a.start,target.length)||!index(a.end,target.length)||a.start!==next||a.end<=a.start||a.end>r.end||typeof a.bold!=='boolean'||a.sha!==H(target.slice(a.start,a.end))||!segments.some(s=>s.bold===a.bold&&s.start<=a.start&&s.end>=a.end)||![a.x,a.y,a.size,a.width,a.carrier].every(finite)||a.size<=0||a.width<=0||a.carrier<=0||a.x<q[0]||a.x+Math.max(a.width,a.carrier)>q[2]||a.y-a.size*.2<q[1]||a.y+a.size*.9>q[3])return false;
    const box=[a.x,a.y-a.size*.2,a.x+Math.max(a.width,a.carrier),a.y+a.size*.9];if(occupied.some(o=>box[0]<o[2]&&o[0]<box[2]&&box[1]<o[3]&&o[1]<box[3]))return false;occupied.push(box);next=a.end;all.push(a);
   }
   if(next!==r.end)return false;offset=r.end;
  }
  if(offset!==target.length||!all.length||all.length!==b.pixelRuns||all[0].start!==0||all.at(-1).end!==target.length||all.some((a,i)=>i&&a.start!==all[i-1].end))return false;
  const bold=[];for(const r of all.filter(a=>a.bold)){const prior=bold.at(-1);if(prior?.[1]===r.start)prior[1]=r.end;else bold.push([r.start,r.end]);}
  return all.some(a=>a.bold===false)&&all.some(a=>a.bold===true)&&same(bold.map(([start,end])=>[start,end,H(target.slice(start,end))]),emphasis.mapped.map(r=>[r.start,r.end,r.targetSHA]));
 }catch{return false;}
}
