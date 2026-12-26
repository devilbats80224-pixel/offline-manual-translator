// Complete, independently recognized text in one original image owner. A
// nearby unrelated label is never borrowed as sentence context. No paint or
// learning permission is created by the reading result.
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';

const clean=s=>s.trim().replace(/\s+/gu,' ');
const rect=r=>r&&['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.w>0&&r.h>0;
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const contained=(b,f)=>b[0]>=f[0]-1&&b[1]>=f[1]-1&&b[2]<=f[2]+1&&b[3]<=f[3]+1;
const valid=x=>x?.kind==='label'&&!x.readingOnly&&!x.sourceGroupedObservation&&!x.bulkImageSourceHeld&&x.confidence>=82&&typeof x.text==='string'&&x.text.length<=500&&!/[\uFFFD\uFFFC]/u.test(x.text)&&rect(x.rect)&&box(x.box)&&box(x.figure)&&contained(x.box,x.figure);
const sameFigure=(a,b)=>a.figure.every((v,i)=>v===b.figure[i]);
const contiguous=(a,b)=>{
 const x=a.rect,y=b.rect,h=Math.max(x.h,y.h),g=y.y-(x.y+x.h);
 return y.y>x.y&&g>=-0.15*h&&g<=1.4*h&&Math.abs(x.x-y.x)<=Math.max(4,h*1.15)&&Math.min(x.x+x.w,y.x+y.w)-Math.max(x.x,y.x)>=Math.min(x.w,y.w)*.55;
};
// Closed grammatical forms, not edition/page-specific sentences. Device
// names are preserved as printed and never inferred from neighboring text.
export function readClosedOcrMeaning(rows){
 const a=rows.map(clean);
 if(a.length===2){
  const m=a[0].match(/^TO PM THE ((?:AMAT|LAM|TEL|KLA|ASML) [A-Z0-9®™/ -]{2,75}) CHAMBER IN AN? (?:EFFECTIVE AND TIMELY|TIMELY AND EFFECTIVE) MANNER,? WHILE$/u);
  if(m&&/^IMPROVING PARTICLE PERFORMANCE, TOOL RECOVERY AND MAXIMIZ(?:E|ING) TOOL UP[- ]?TIME$/u.test(a[1]))return ['及時且有效地保養 '+m[1]+' Chamber，','同時改善粒子表現與機台復機效率，並最大化機台運行時間。'];
 }
 if(a.length===3){
  const m=a[0].match(/^THE USE OF (HT5790S MiraWIPES[®™]?) DURING (?:THE )?FINAL WIPE PORTION OF$/u);
  const end=a[2].match(/^PARTICLE DEFECTS FROM ((?:LAM|AMAT|TEL) [0-9]{3,5}) METAL ETCH$/u);
  if(m&&end&&/^PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOV(?:E|ING)$/u.test(a[1]))return ['在最終擦拭程序中使用 '+m[1]+' 高纖無塵布，','是有效去除','該 '+end[1]+' 金屬蝕刻設備粒子缺陷的關鍵步驟。'];
 }
 return null;
}
export function prepareOwnedOcrContextReadings(labels,{current=()=>true,overridden=()=>false}={}){
 const result=new Map();
 if(!Array.isArray(labels)||labels.length>1500||!current())return result;
 const refs=labels.slice(),state=JSON.stringify(labels.map(x=>[x.text,x.kind,x.rect,x.box,x.figure,x.confidence,x.readingOnly,x.sourceGroupedObservation,x.bulkImageSourceHeld]));
 const live=()=>{try{return current()&&labels.length===refs.length&&refs.every((x,i)=>labels[i]===x)&&state===JSON.stringify(labels.map(x=>[x.text,x.kind,x.rect,x.box,x.figure,x.confidence,x.readingOnly,x.sourceGroupedObservation,x.bulkImageSourceHeld]));}catch{return false;}};
 const candidates=labels.filter(valid).sort((a,b)=>a.rect.y-b.rect.y||a.rect.x-b.rect.x),proposals=[];
 for(let i=0;i<candidates.length;i++)for(let n=2;n<=4;n++){
  const members=candidates.slice(i,i+n);
  if(members.length!==n||members.some(x=>overridden(x)||!sameFigure(x,members[0]))||members.slice(1).some((x,k)=>!contiguous(members[k],x)))continue;
  const sources=members.map(x=>clean(x.text));
  if(new Set(sources).size!==n||sources.some(s=>labels.filter(x=>typeof x?.text==='string'&&clean(x.text)===s).length!==1))continue;
  // A competing line within this vertical band means columns or a duplicate
  // recognition; do not create a whole-source relationship in that case.
  const lo=members[0].rect.y,hi=members.at(-1).rect.y+members.at(-1).rect.h;
  if(labels.some(x=>!members.includes(x)&&rect(x.rect)&&x.rect.y<hi&&x.rect.y+x.rect.h>lo&&Math.min(x.rect.x+x.rect.w,members[0].rect.x+members[0].rect.w)-Math.max(x.rect.x,members[0].rect.x)>0))continue;
  const targets=readClosedOcrMeaning(sources);if(!targets)continue;
  const source=sources.join(' '),target=targets.join('');
  if(targets.some(t=>typeof t!=='string'||!/\p{Script=Han}/u.test(t))||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!acceptsApprovedBrandText(source,target)||!live())continue;
  proposals.push({members,targets});
 }
 // No overlapping source ranges can compete for one reading.
 for(const p of proposals){
  if(proposals.some(q=>q!==p&&q.members.some(x=>p.members.includes(x))))continue;
  for(let i=0;i<p.members.length;i++)result.set(p.members[i],Object.freeze({text:p.targets[i],current:()=>live()&&p.members.every(x=>!overridden(x)),readingOnly:true,automaticStore:false,paintAuthority:false}));
 }
 return live()?result:new Map();
}
