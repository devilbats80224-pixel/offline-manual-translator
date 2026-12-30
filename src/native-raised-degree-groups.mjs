// Source-only typography/ownership evidence. No native unit is changed,
// no target is supplied, and no reading, placement or memory is approved.
import {graphicSourceBinding,currentGraphicInventory} from './source-graphic-inventory.mjs';
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=(a,max=20000)=>{
 if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length>max)return false;
 for(let i=0;i<a.length;i++){const d=Object.getOwnPropertyDescriptor(a,String(i));if(!d||!Object.hasOwn(d,'value'))return false;}
 return true;
};
const copyDense=a=>{const out=[];for(let i=0;i<a.length;i++)out.push(own(a,String(i)));return out;};
const exact=(a,b)=>{if(!dense(a)||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(own(a,String(i))!==b[i])return false;return true;};
const rawFields=r=>{
 const matrix=own(r,'transform'),text=own(r,'str'),font=own(r,'fontName'),dir=own(r,'dir'),w=own(r,'width'),h=own(r,'height'),eol=own(r,'hasEOL');
 if(typeof text!=='string'||typeof font!=='string'||typeof dir!=='string'||!dense(matrix)||matrix.length!==6||
    !Array.prototype.every.call(matrix,Number.isFinite)||![w,h].every(Number.isFinite)||typeof eol!=='boolean')return null;
 return {text,font,dir,matrix:copyDense(matrix),w,h,eol};
};
const validRun=r=>r&&r.text.trim()&&r.font&&r.dir==='ltr'&&r.w>0&&r.h>0&&r.matrix[0]>0&&r.matrix[3]>0&&r.matrix[1]===0&&r.matrix[2]===0;
const near=(a,b,t=.16)=>Math.abs(a-b)<=t;
const closeAdvance=(a,b)=>near(a.matrix[4]+a.w,b.matrix[4]);
function physicalRole(base,raised,suffix,qualifiedContext=null){
 if(!validRun(base)||!validRun(raised)||raised.text!=='o'||base.eol||raised.eol||base.font!==raised.font||
    base.h<6||base.h>30||raised.h<base.h*.55||raised.h>base.h*.80||
    raised.matrix[5]-base.matrix[5]<base.h*.26||raised.matrix[5]-base.matrix[5]>base.h*.56||
    raised.w>base.h*.60||!near(raised.matrix[0]/base.matrix[0],raised.h/base.h,.07)||!near(raised.matrix[3]/base.matrix[3],raised.h/base.h,.07)||!closeAdvance(base,raised))return null;
 // Explicit written Celsius already exists. The trailing raised glyph is
 // redundant typography, not a second temperature or a new Roman word.
 const written=base.text.match(/(?<![A-Za-z\d])([+-]?\d+(?:\.\d+)?) degrees C$/u);
 if(written&&suffix?.text===''&&suffix.eol)return {role:'redundant-raised-celsius-mark',temperature:written[1],rawCount:2};
 const amount=base.text.match(/(?<![A-Za-z\d])([+-]?\d+(?:\.\d+)?)$/u);
 if(!amount||!/\b(?:temperature|heat(?:ed)?|cool(?:ed)?|cleaned|processed|at|maintain|set|warm)\b/iu.test(base.text.slice(0,-amount[1].length)||qualifiedContext||'')||
    !validRun(suffix)||suffix.font!==base.font||!/^C(?:$|[.,;:!?\s])/u.test(suffix.text)||
    !near(base.matrix[5],suffix.matrix[5])||!near(base.h,suffix.h)||!near(base.matrix[0],suffix.matrix[0])||!near(base.matrix[3],suffix.matrix[3])||
    !closeAdvance(raised,suffix))return null;
 return {role:'raised-celsius-unit',temperature:amount[1],rawCount:3};
}
// Exact existing three-run typography proof, reusable before grouping.
export function readNativeRaisedCelsiusRawRole(base,raised,suffix){
 try{return physicalRole(rawFields(base),rawFields(raised),rawFields(suffix));}catch{return null;}
}
function ownsRun(unit,run){
 if(!unit||own(unit,'text')!==own(unit,'orig')||!dense(own(unit,'boxes')))return false;
 let matches=0;
 for(const b of unit.boxes){
  const runs=own(b,'styleRuns');if(own(b,'noOverlay')!==false||!dense(runs))return false;
  for(const r of runs)if(own(r,'text')===run.text&&own(r,'fontName')===run.font&&own(r,'x')===run.matrix[4]&&own(r,'y')===run.matrix[5]&&own(r,'w')===run.w)matches++;
 }
 return matches===1;
}
const sourceEvidence=new WeakMap();
function rawSnapshot(items){
 if(!dense(items)||items.length>20000)return null;
 const runs=[];let length=0;for(let i=0;i<items.length;i++){const r=rawFields(own(items,String(i)));if(!r||r.text.length>8192||(length+=r.text.length+r.font.length+r.dir.length+128)>1048576)return null;runs.push(r);}return runs;
}
// Called only by native extraction after it has built the exact source
// graph. No fallback inference of a raised symbol from plain text.
export function recordNativeRaisedDegreeGroups(raw,section){
 try{
  const items=own(raw,'items'),units=own(section,'units');
  if(own(own(section,'view'),'rotation')!==0||!dense(items)||!dense(units)||items.length>20000||
     !Array.prototype.some.call(items,r=>own(r,'str')==='o'))return;
  const rows=rawSnapshot(items);if(!rows)return;
  const groups=[],occupied=new Set();
  for(let i=1;i+1<rows.length;i++){
   if(rows[i].text!=='o')continue;
   const [base,raised,suffix]=rows.slice(i-1,i+2);let role=physicalRole(base,raised,suffix);
   const matches=[];for(let j=0;j<units.length;j++){const u=own(units,String(j));if(own(u,'text')==='o'&&ownsRun(u,raised))matches.push(j);}
   if(matches.length!==1)continue;
   const j=matches[0],prior=units[j-1],after=units[j+1];
   // A number may have its own styled SHOW (e.g. bold 390), leaving the
   // preceding temperature phrase in the immediately adjoining raw item.
   // The same actual native owner must independently contain both runs;
   // no cross-owner or detached numeric role is inferred.
   if(!role&&j>0&&/^[+-]?\d+(?:\.\d+)?$/u.test(base.text)&&ownsRun(prior,base)){
    let k=i-2;while(k>=0&&!rows[k].text.trim()&&!rows[k].eol)k--;
    const prev=rows[k],ownerText=own(prior,'text'),gap=prev?base.matrix[4]-(prev.matrix[4]+prev.w):Infinity;
    if(validRun(prev)&&!prev.eol&&ownsRun(prior,prev)&&typeof ownerText==='string'&&ownerText.endsWith(prev.text+' '+base.text)&&/\btemperature(?:\s+\w+){0,3}\s*$/iu.test(prev.text)&&near(prev.matrix[5],base.matrix[5])&&near(prev.h,base.h)&&near(prev.matrix[0],base.matrix[0])&&near(prev.matrix[3],base.matrix[3])&&gap>=0&&gap<=base.h*.5)role=physicalRole(base,raised,suffix,prev.text);
   }
   if(!role)continue;const indices=role.rawCount===3?[j-1,j,j+1]:[j-1,j];
   if(j===0||!ownsRun(prior,base)||!own(prior,'text').endsWith(base.text.match(/(?<![A-Za-z\d])[+-]?\d+(?:\.\d+)?(?: degrees C)?$/u)?.[0]??'\u0000')||
      (role.rawCount===3&&(!ownsRun(after,suffix)||!own(after,'text').startsWith('C')))||
      indices.some(k=>occupied.has(k)))continue;
   indices.forEach(k=>occupied.add(k));
   groups.push(Object.freeze({role:role.role,temperature:role.temperature,raisedOrdinal:j,memberOrdinals:Object.freeze(indices),rawOrdinals:Object.freeze(Array.from({length:role.rawCount},(_,k)=>i-1+k))}));
  }
  if(!groups.length)return;
  const binding=graphicSourceBinding(section,Object.freeze(groups));if(!binding)return;
  sourceEvidence.set(section,{binding,raw,items,refs:copyDense(items),serialized:JSON.stringify(rows)});
 }catch{/* Missing source custody remains ordinary unresolved coverage. */}
}
export function nativeRaisedDegreeGroups(section){
 try{
  const e=sourceEvidence.get(section);if(!e||own(e.raw,'items')!==e.items||!exact(e.items,e.refs))return [];
  const rows=rawSnapshot(e.items);if(!rows||JSON.stringify(rows)!==e.serialized)return [];
  return currentGraphicInventory(e.binding,section)??[];
 }catch{return [];}
}

// Only the real loaded PDF document may present the source proof to coverage.
// No restored/replaced page, swapped document or changed edition inherits it.
const documents=new WeakMap();
export function bindNativeRaisedDegreeDocument(doc){
 const sections=own(doc,'sections'),edition=own(doc,'fileDigest');
 if(!dense(sections,400)||typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition)||!Array.prototype.some.call(sections,s=>sourceEvidence.has(s)))return;
 documents.set(doc,{edition,sections,refs:copyDense(sections)});
}
export function nativeRaisedDegreeGroupsForDocument(doc,pageIndex){
 const b=documents.get(doc);
 if(!b||own(doc,'fileDigest')!==b.edition||own(doc,'sections')!==b.sections||!exact(b.sections,b.refs)||!Number.isSafeInteger(pageIndex)||pageIndex<0||pageIndex>=b.refs.length)return [];
 return nativeRaisedDegreeGroups(b.refs[pageIndex]);
}

// A translated degree symbol or retained unit suffix is a source-owned
// physical reading, not arbitrary English letter exemption. The adjacent
// numeric and procedure members still need their own ordinary quality and
// placement checks. Never grant complete native group or Save authority.
export function currentNativeRaisedCelsiusLiteral(source,section,ordinal,lines){
 try{
  if(typeof source!=='string'||source!=='o'&&!/^C[.,;:]?$/u.test(source)||!Number.isSafeInteger(ordinal)||!Array.isArray(lines)||section?.units?.length!==lines.length||section.units.some((u,i)=>u.orig!==lines[i]||u.text!==lines[i])||lines[ordinal]!==source)return null;
  const groups=nativeRaisedDegreeGroups(section);
  for(const g of groups){
   if(g.role!=='raised-celsius-unit')continue;
   if(g.raisedOrdinal===ordinal&&source==='o')return '°';
   if(g.memberOrdinals.at(-1)===ordinal&&/^C[.,;:]?$/u.test(source))return source;
  }
  return null;
 }catch{return null;}
}
